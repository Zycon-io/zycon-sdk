/**
 * One authenticated JSON call over `fetch`: status and body read verbatim,
 * every failure classified (see `errors.ts`), never a silent empty result.
 *
 * The token travels ONLY in the `Authorization: Bearer` header: the gateway
 * refuses it anywhere else on purpose (a `?token=` ends up in access logs,
 * `Referer` headers and browser history).
 */
import { InvalidResponse, Unreachable, errorFor } from "./errors.js";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;
type Json = Record<string, any>;

export function decode(text: string): Json | null {
  try {
    const d = JSON.parse(text || "{}");
    return d !== null && typeof d === "object" && !Array.isArray(d) ? d : null;
  } catch {
    return null;
  }
}

export function headersFor(token: string, jsonBody = false,
                           accept = "application/json"): Record<string, string> {
  const h: Record<string, string> = { Authorization: `Bearer ${token}`, Accept: accept };
  if (jsonBody) h["Content-Type"] = "application/json";
  return h;
}

/** Redirects are never followed: the gateway API never redirects, and a
 *  `fetch` that follows one may carry `Authorization` to another address
 *  (older runtimes, custom fetches). `redirect: "manual"` hands back the 3xx
 *  (an `opaqueredirect` with status 0 in browsers), refused here. */
export function refuseRedirect(method: string, url: string, res: Response): void {
  if (res.type !== "opaqueredirect" && (res.status < 300 || res.status >= 400)) return;
  const where = res.headers.get("Location");
  throw new InvalidResponse(
    `${method} ${url}: gateway answered a redirect${where ? ` towards ${where}` : ""}; ` +
    "not followed, the key is never sent to another address. Give the SDK the final address.",
    res.status || null);
}

/** `fetch` with a deadline; a failure with no HTTP answer is `Unreachable`. */
export async function send(fetchFn: FetchLike, method: string, url: string,
                           init: RequestInit, timeoutMs: number): Promise<Response> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  const outer = init.signal;
  if (outer) outer.addEventListener("abort", () => ctl.abort(), { once: true });
  let res: Response;
  try {
    res = await fetchFn(url, { ...init, method, redirect: "manual", signal: ctl.signal });
  } catch (e) {
    throw new Unreachable(`${method} ${url}: ${(e as Error)?.message ?? e}`);
  } finally {
    clearTimeout(timer);
  }
  refuseRedirect(method, url, res);
  return res;
}

/** Throw the error for a failing response (body already decoded). */
export function raiseFor(method: string, path: string, res: Response, d: Json | null): never {
  const err = errorFor(res.status, d, res.headers.get("Retry-After"));
  throw err ?? new InvalidResponse(`${method} ${path}: gateway answered ${res.status}`,
                                   res.status, d);
}

/** `allowed` lists the error statuses that are a normal ANSWER for this
 *  route (409 refused command, 400 config document that failed validation)
 *  and come back as `{status, body}` instead of throwing. */
export async function call(fetchFn: FetchLike, base: string, token: string, timeoutMs: number,
                           method: string, path: string, body?: unknown,
                           allowed: number[] = []): Promise<{ status: number; body: Json }> {
  const hasBody = body !== undefined;
  const res = await send(fetchFn, method, base + path, {
    headers: headersFor(token, hasBody),
    body: hasBody ? JSON.stringify(body) : undefined,
  }, timeoutMs);
  let text: string;
  try {
    text = await res.text();
  } catch (e) {
    throw new Unreachable(`${method} ${path}: ${(e as Error)?.message ?? e}`);
  }
  const d = decode(text);
  if (allowed.includes(res.status) && d !== null) return { status: res.status, body: d };
  if (res.status >= 400) raiseFor(method, path, res, d);
  if (d === null) {
    throw new InvalidResponse(`${method} ${path}: body is not a JSON object`, res.status);
  }
  return { status: res.status, body: d };
}
