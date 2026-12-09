/**
 * The shapes the gateway returns. Each keeps the decoded JSON in `raw`, so
 * a field added by a later /v1 release (additive changes never bump the
 * version) is reachable before this SDK learns its name.
 */
type Json = Record<string, any>;

export interface Semantics {
  unit: string | null; min: number | null; max: number | null;
  assetId: number | null; asset: string | null;
  category: string | null; parent: string | null;
}

export function toSemantics(d: Json | null | undefined): Semantics {
  const s = d || {};
  const rng = s.range || {};
  const topo = s.topology || {};
  return { unit: s.unit ?? null, min: rng.min ?? null, max: rng.max ?? null,
           assetId: topo.asset_id ?? null, asset: topo.name ?? null,
           category: topo.category ?? null, parent: topo.parent ?? null };
}

/** One resolved value. `quality`: `good`, `stale` (old for that signal's
 *  cadence) or `bad` (no reading). */
export interface Reading {
  name: string; kind: string; value: unknown; quality: string; ts: number;
  good: boolean; semantics: Semantics; raw: Json;
}

export function toReading(d: Json): Reading {
  return { name: d.name, kind: d.kind, value: d.value ?? null, quality: d.quality,
           ts: d.ts, good: d.quality === "good", semantics: toSemantics(d.semantics), raw: d };
}

/** One catalog entry («Cosa esporre»). `kind`: `read`, `command` or `event`;
 *  `href`/`method` are the ready-made call (null for an event). */
export interface Point {
  id: number; name: string; kind: string; type: string | null;
  dataType: string | null; writable: boolean; enabled: boolean;
  requiredScope: string | null; href: string | null; method: string | null;
  semantics: Semantics; raw: Json;
}

export function toPoint(d: Json): Point {
  return { id: d.id, name: d.name, kind: d.kind, type: d.type ?? null,
           dataType: d.data_type ?? null, writable: !!d.writable, enabled: !!d.enabled,
           requiredScope: d.required_scope ?? null, href: d.href ?? null,
           method: d.method ?? null, semantics: toSemantics(d.semantics), raw: d };
}

/** `ok: false` is NOT a transport error: the command arrived and was
 *  refused; `error` says why. `ok` is true only if the gateway said
 *  literally `true`. */
export interface ActionResult { ok: boolean; error: string | null; raw: Json }

export function toActionResult(d: Json): ActionResult {
  return { ok: d.ok === true, error: d.error ?? null, raw: d };
}
