/** What the gateway says about itself and about the calling key, and what
 *  the config plane answers. */
import { Point, toPoint } from "./models.js";

type Json = Record<string, any>;

/** `whoami`: the calling key's name and capabilities (any valid key). */
export interface KeyIdentity { name: string | null; capabilities: string[]; raw: Json }

export function toKeyIdentity(d: Json): KeyIdentity {
  return { name: d.consumer ?? null, capabilities: [...(d.scope || [])], raw: d };
}

/** `GET /api/v1/`. `channels` says which channels are ON: "not answering"
 *  and "not switched on" are two different diagnoses. */
export interface GatewayInfo {
  contractVersion: string; deviceName: string; channels: Record<string, boolean>;
  keyName: string | null; capabilities: string[]; raw: Json;
}

export function toGatewayInfo(d: Json): GatewayInfo {
  const dev = d.device || {};
  const key = d.your_key || {};
  return { contractVersion: d.contract_version, deviceName: dev.name,
           channels: { ...(dev.channels || {}) }, keyName: key.name ?? null,
           capabilities: [...(key.capabilities || [])], raw: d };
}

/** `GET /api/v1/capabilities`: exposed points plus the closed vocabulary. */
export interface Catalog {
  contractVersion: string; points: Point[]; resourceKinds: string[];
  actions: string[]; eventTypes: string[]; raw: Json;
  /** The point with that name (and `kind`, if given), or null. */
  find(name: string, kind?: string): Point | null;
}

export function toCatalog(d: Json): Catalog {
  const voc = d.vocabulary || {};
  const points = (d.capabilities || []).map(toPoint);
  return {
    contractVersion: d.contract_version, points,
    resourceKinds: [...(voc.resources || [])], actions: [...(voc.actions || [])],
    eventTypes: [...(voc.events || [])], raw: d,
    find: (name, kind) =>
      points.find((p: Point) => p.name === name && (kind === undefined || p.kind === kind)) ?? null,
  };
}

/** `POST /api/v1/config/apply`. `ok: false`: the document failed validation
 *  and NOTHING was written. `dryRun: true`: nothing written, `diff` is what
 *  would be. */
export interface ConfigResult {
  ok: boolean; dryRun: boolean; prune: boolean; diff: Json; errors: unknown[];
  summary: Json | null; raw: Json;
}

export function toConfigResult(d: Json): ConfigResult {
  return { ok: d.ok === true, dryRun: !!d.dry_run, prune: !!d.prune,
           diff: { ...(d.diff || {}) }, errors: [...(d.errors || [])],
           summary: d.summary ?? null, raw: d };
}
