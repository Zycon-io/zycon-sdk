/**
 * Events: the same record on the live stream and in a webhook delivery,
 * `{type, subject, payload, ts}`.
 *
 * Webhooks are signed: `X-ZyCon-Signature` is the hex HMAC-SHA256 of the
 * RAW body with the subscription's secret. Verify on the raw bytes BEFORE
 * parsing. Delivery is at-least-once: `X-ZyCon-Idempotency-Key` is the same
 * on every retry of one delivery, so a receiver can drop a duplicate. That
 * header is NOT covered by the signature: whoever replays a captured
 * delivery can change it. Drop duplicates by the body too (same body, same
 * signature).
 */
export const SIGNATURE_HEADER = "X-ZyCon-Signature";
export const IDEMPOTENCY_HEADER = "X-ZyCon-Idempotency-Key";

type Json = Record<string, any>;
type Bytes = Uint8Array | ArrayBuffer | string;

export class InvalidSignature extends Error {
  constructor(message: string) { super(message); this.name = "InvalidSignature"; }
}

export interface ZyconEvent {
  type: string; subject: string | null; payload: Json; ts: number | null;
  idempotencyKey: string | null; raw: Json;
}

export function toEvent(d: unknown, idempotencyKey: string | null = null): ZyconEvent {
  if (!d || typeof d !== "object" || !("type" in (d as Json))) {
    throw new TypeError("not an event record");
  }
  const r = d as Json;
  return { type: r.type, subject: r.subject ?? null, payload: { ...(r.payload || {}) },
           ts: r.ts ?? null, idempotencyKey, raw: r };
}

const enc = new TextEncoder();
// A fresh copy on a plain ArrayBuffer: what `crypto.subtle` accepts in
// every runtime (a Node buffer may sit on a shared memory pool).
const asBytes = (b: Bytes): Uint8Array<ArrayBuffer> =>
  typeof b === "string" ? enc.encode(b) : new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b));

async function subtle(): Promise<SubtleCrypto> {
  const c = (globalThis as any).crypto;
  if (c?.subtle) return c.subtle;
  const mod = "node:crypto";                // Node 18: Web Crypto is not global yet
  return (await import(mod)).webcrypto.subtle;
}

/** The signature the gateway puts on `rawBody`. */
export async function sign(secret: string, rawBody: Bytes): Promise<string> {
  const s = await subtle();
  const key = await s.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" },
                                false, ["sign"]);
  const mac = new Uint8Array(await s.sign("HMAC", key, asBytes(rawBody)));
  return Array.from(mac, (x) => x.toString(16).padStart(2, "0")).join("");
}

/** True only if `signature` is the gateway's signature of `rawBody`.
 *  Constant-time comparison; an empty or missing signature is false. */
export async function verifySignature(secret: string, rawBody: Bytes,
                                      signature: string | null | undefined): Promise<boolean> {
  if (!signature || !secret) return false;
  const want = await sign(secret, rawBody);
  const got = signature.trim().toLowerCase();
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ got.charCodeAt(i);
  return diff === 0;
}

function header(headers: Record<string, string | string[] | undefined> | Headers,
                name: string): string | null {
  if (typeof (headers as Headers).get === "function") return (headers as Headers).get(name);
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === name.toLowerCase()) return Array.isArray(v) ? v[0] : v ?? null;
  }
  return null;
}

/** Verify and decode one webhook delivery. Throws `InvalidSignature` if the
 *  signature is missing or wrong, `TypeError`/`SyntaxError` if the body is
 *  not an event record. */
export async function parseWebhook(secret: string, rawBody: Bytes,
    headers: Record<string, string | string[] | undefined> | Headers): Promise<ZyconEvent> {
  if (!(await verifySignature(secret, rawBody, header(headers, SIGNATURE_HEADER)))) {
    throw new InvalidSignature("webhook signature missing or wrong");
  }
  const text = typeof rawBody === "string" ? rawBody : new TextDecoder().decode(asBytes(rawBody));
  return toEvent(JSON.parse(text), header(headers, IDEMPOTENCY_HEADER));
}
