/**
 * One call to a panel route (`/api/...`) with a key. Panel routes answer
 * lists, CSV, archives and PEM files, not only JSON objects, and take raw
 * bodies and uploads: the answer is decoded JSON of any shape, `null` for
 * an empty one, or the bytes (`raw`, or an answer that is not JSON).
 * Refusals are classified like everywhere else, never returned as data.
 */
import { FetchLike, send } from "../call.js";
import { InvalidResponse, Unreachable, errorFor } from "../errors.js";
import { panelErrorFor } from "../errors_panel.js";
import type { CallOptions } from "./call.js";

function queryString(q: CallOptions["query"]): string {
  if (!q) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    if (v === undefined || v === null) continue;
    for (const one of Array.isArray(v) ? v : [v]) sp.append(k, String(one));
  }
  const s = sp.toString();
  return s ? "?" + s : "";
}

function bodyOf(o: CallOptions): { headers: Record<string, string>; body?: any } {
  if (o.fields || o.files) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(o.fields ?? {})) fd.append(k, v);
    for (const [k, [name, data, type]] of Object.entries(o.files ?? {})) {
      const blob = data instanceof Blob ? data : new Blob([data as any], { type: type ?? "application/octet-stream" });
      fd.append(k, blob, name);
    }
    return { headers: {}, body: fd };          // fetch sets the boundary
  }
  if (o.data !== undefined) {
    return { headers: { "Content-Type": o.contentType ?? "application/octet-stream" }, body: o.data };
  }
  if (o.body !== undefined) {
    return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(o.body) };
  }
  return { headers: {} };
}

function json(bytes: Uint8Array): { ok: boolean; value?: any } {
  try {
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false };
  }
}

export async function panelRequest(fetchFn: FetchLike, base: string, token: string,
                                   timeoutMs: number, method: string, path: string,
                                   o: CallOptions = {}): Promise<any> {
  const { headers, body } = bodyOf(o);
  const res = await send(fetchFn, method, base + path + queryString(o.query), {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json, */*", ...headers },
    body, signal: o.signal,
  }, timeoutMs);
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await res.arrayBuffer());
  } catch (e) {
    throw new Unreachable(`${method} ${path}: ${(e as Error)?.message ?? e}`);
  }
  if (res.status >= 400) {
    const d = json(bytes);
    const obj = d.ok && d.value && typeof d.value === "object" && !Array.isArray(d.value) ? d.value : null;
    const text = `gateway answered ${res.status}` + (obj?.error ? `: ${obj.error}` : "");
    throw panelErrorFor(res.status, obj, text) ?? errorFor(res.status, obj, res.headers.get("Retry-After"))
      ?? new InvalidResponse(`${method} ${path}: gateway answered ${res.status}`, res.status, obj);
  }
  if (o.raw) return bytes;
  if (bytes.length === 0) return null;
  const ctype = res.headers.get("Content-Type") ?? "";
  if (ctype.includes("json") || !ctype) {
    const d = json(bytes);
    if (d.ok) return d.value;
  }
  return bytes;
}
