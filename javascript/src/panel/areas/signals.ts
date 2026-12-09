// signals: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const SIGNALS_ROUTES = {
  list: ["GET", "/api/data/signals"],
  create: ["POST", "/api/data/signals"],
  update: ["PUT", "/api/data/signals/{gid}"],
  delete: ["DELETE", "/api/data/signals/{gid}"],
  duplicate: ["POST", "/api/data/signals/{gid}/duplicate"],
  write: ["POST", "/api/data/signals/{sid}/write"],
  dependents: ["GET", "/api/data/signals/{key}/dependents"],
  history: ["GET", "/api/data/signals/{key}/history"],
  live: ["GET", "/api/data/signals/{key}/live"],
  bulk: ["POST", "/api/data/signals/bulk"],
  export: ["GET", "/api/data/signals/export"],
  importSignals: ["POST", "/api/data/signals/import"],
  exportReadings: ["GET", "/api/data/readings/export"],
} as const;

export function signals(c: PanelCall) {
  return {
    /** GET /api/data/signals */
    list: (opts?: CallOptions) => c("GET", "/api/data/signals", {}, opts),
    /** POST /api/data/signals */
    create: (opts?: CallOptions) => c("POST", "/api/data/signals", {}, opts),
    /** PUT /api/data/signals/{gid} */
    update: (gid: Id, opts?: CallOptions) => c("PUT", "/api/data/signals/{gid}", { gid }, opts),
    /** DELETE /api/data/signals/{gid} */
    delete: (gid: Id, opts?: CallOptions) => c("DELETE", "/api/data/signals/{gid}", { gid }, opts),
    /** POST /api/data/signals/{gid}/duplicate */
    duplicate: (gid: Id, opts?: CallOptions) => c("POST", "/api/data/signals/{gid}/duplicate", { gid }, opts),
    /** POST /api/data/signals/{sid}/write */
    write: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/signals/{sid}/write", { sid }, opts),
    /** GET /api/data/signals/{key}/dependents */
    dependents: (key: Id, opts?: CallOptions) => c("GET", "/api/data/signals/{key}/dependents", { key }, opts),
    /** GET /api/data/signals/{key}/history */
    history: (key: Id, opts?: CallOptions) => c("GET", "/api/data/signals/{key}/history", { key }, opts),
    /** GET /api/data/signals/{key}/live */
    live: (key: Id, opts?: CallOptions) => c("GET", "/api/data/signals/{key}/live", { key }, opts),
    /** POST /api/data/signals/bulk */
    bulk: (opts?: CallOptions) => c("POST", "/api/data/signals/bulk", {}, opts),
    /** GET /api/data/signals/export */
    export: (opts?: CallOptions) => c("GET", "/api/data/signals/export", {}, opts, true),
    /** POST /api/data/signals/import */
    importSignals: (opts?: CallOptions) => c("POST", "/api/data/signals/import", {}, opts),
    /** GET /api/data/readings/export */
    exportReadings: (opts?: CallOptions) => c("GET", "/api/data/readings/export", {}, opts, true),
  };
}
