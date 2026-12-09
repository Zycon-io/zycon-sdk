/**
 * One authenticated JSON call over `fetch`: status and body read verbatim,
 * every failure classified (see `errors.ts`), never a silent empty result.
 * The round trip itself, with its deadline and size limit, is
 * `exchange.ts`.
 *
 * The token travels ONLY in the `Authorization: Bearer` header: the gateway
 * refuses it anywhere else on purpose (a `?token=` ends up in access logs,
 * `Referer` headers and browser history).
 */
import { InvalidResponse, errorFor } from "./errors.js";
import { FetchLike, exchange } from "./exchange.js";

export type { FetchLike } from "./exchange.js";
type Json = Record<string, any>;

/** A JSON answer; panel downloads have their own, larger limit. */
export const MAX_RESPONSE_BYTES = 16 * 1024 * 1024;
export const MAX_DOWNLOAD_BYTES = 256 * 1024 * 1024;

/** Where and how a call goes: one per `Gateway`. */
export interface Target {
  fetchFn: FetchLike; base: string; token: string; timeoutMs: number;
  maxResponseBytes: number; maxDownloadBytes: number;
}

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

/** Throw the error for a failing response (body already decoded). */
export function raiseFor(method: string, path: string, res: Response, d: Json | null): never {
  const err = errorFor(res.status, d, res.headers.get("Retry-After"));
  throw err ?? new InvalidResponse(`${method} ${path}: gateway answered ${res.status}`,
                                   res.status, d);
}

/** `convert(d)`, with an answer whose fields do not have the promised
 *  shape reported as `InvalidResponse`, not as a bare `TypeError`. */
export function model<T>(convert: (d: Json) => T, d: Json, what: string): T {
  try {
    return convert(d);
  } catch (e) {
    throw new InvalidResponse(`${what}: answer without the expected fields (${(e as Error)?.name})`);
  }
}

/** `allowed` lists the error statuses that are a normal ANSWER for this
 *  route (409 refused command, 400 config document that failed validation)
 *  and come back as `{status, body}` instead of throwing. */
export async function call(t: Target, method: string, path: string, body?: unknown,
                           allowed: number[] = []): Promise<{ status: number; body: Json }> {
  const hasBody = body !== undefined;
  const { res, bytes } = await exchange(t.fetchFn, method, t.base + path, {
    headers: headersFor(t.token, hasBody),
    body: hasBody ? JSON.stringify(body) : undefined,
  }, t.timeoutMs, t.maxResponseBytes, t.token);
  const d = decode(new TextDecoder().decode(bytes));
  if (allowed.includes(res.status) && d !== null) return { status: res.status, body: d };
  if (res.status >= 400) raiseFor(method, path, res, d);
  if (d === null) {
    throw new InvalidResponse(`${method} ${path}: body is not a JSON object`, res.status);
  }
  return { status: res.status, body: d };
}
