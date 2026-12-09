/**
 * One HTTP round trip with the gateway: request, status, headers AND body,
 * all inside one deadline, with a size limit on the body.
 *
 * Whoever answers in the gateway's place decides how much and how slowly
 * it sends. The deadline therefore covers the body too (the abort stays
 * armed until the last byte is read, not only until the headers), and the
 * body is read chunk by chunk and refused as soon as it passes the limit,
 * declared in `Content-Length` or not.
 *
 * Redirects are never followed: the gateway API never redirects, and a
 * `fetch` that follows one may carry `Authorization` to another address
 * (older runtimes, custom fetches). `redirect: "manual"` hands back the 3xx
 * (an `opaqueredirect` with status 0 in browsers), refused here.
 */
import { InvalidResponse, Unreachable, ZyconError } from "./errors.js";
import { describe, printable } from "./sanitize.js";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;
/** A size limit, or a function choosing it from the response's headers. */
export type MaxBytes = number | ((res: Response) => number);

export function refuseRedirect(method: string, url: string, res: Response): void {
  if (res.type !== "opaqueredirect" && (res.status < 300 || res.status >= 400)) return;
  const where = res.headers.get("Location");
  throw new InvalidResponse(
    `${method} ${url}: gateway answered a redirect${where ? ` towards ${printable(where)}` : ""}; ` +
    "not followed, the key is never sent to another address. Give the SDK the final address.",
    res.status || null);
}

/** The whole body, or `InvalidResponse` as soon as it passes `max` bytes. */
export async function readCapped(res: Response, max: number, what: string): Promise<Uint8Array> {
  const declared = (res.headers.get("Content-Length") ?? "").trim();
  const over = () => new InvalidResponse(`${what}: answer over the ${max}-byte limit`, res.status);
  if (/^\d+$/.test(declared) && Number(declared) > max) {
    await res.body?.cancel().catch(() => undefined);
    throw over();
  }
  if (!res.body) return new Uint8Array(0);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel().catch(() => undefined);
      throw over();
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}

/** `fetch` and the whole body within `timeoutMs`; a failure with no HTTP
 *  answer, or past the deadline, is `Unreachable`. `token` is blanked from
 *  any message the runtime writes. */
export async function exchange(fetchFn: FetchLike, method: string, url: string, init: RequestInit,
                               timeoutMs: number, maxBytes: MaxBytes,
                               token: string): Promise<{ res: Response; bytes: Uint8Array }> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  const outer = init.signal;
  const onAbort = () => ctl.abort();
  outer?.addEventListener("abort", onAbort, { once: true });
  try {
    let res: Response;
    try {
      res = await fetchFn(url, { ...init, method, redirect: "manual", signal: ctl.signal });
    } catch (e) {
      throw new Unreachable(`${method} ${url}: ${describe(e, token)}`);
    }
    refuseRedirect(method, url, res);
    const max = typeof maxBytes === "function" ? maxBytes(res) : maxBytes;
    try {
      return { res, bytes: await readCapped(res, max, `${method} ${url}`) };
    } catch (e) {
      if (e instanceof ZyconError) throw e;
      throw new Unreachable(`${method} ${url}: ${describe(e, token)}`);
    }
  } finally {
    clearTimeout(timer);
    outer?.removeEventListener("abort", onAbort);
  }
}
