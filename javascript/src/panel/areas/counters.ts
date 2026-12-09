// counters: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const COUNTERS_ROUTES = {
  list: ["GET", "/api/data/counters"],
  create: ["POST", "/api/data/counters"],
  get: ["GET", "/api/data/counters/{name}"],
  update: ["PUT", "/api/data/counters/{name}"],
  delete: ["DELETE", "/api/data/counters/{name}"],
  duplicate: ["POST", "/api/data/counters/{name}/duplicate"],
  reset: ["POST", "/api/data/counters/{name}/reset"],
  resetDelta: ["POST", "/api/data/counters/{name}/reset-delta"],
  resetLog: ["GET", "/api/data/counters/{name}/reset-log"],
  setBaseline: ["POST", "/api/data/counters/{name}/set-baseline"],
  setValue: ["POST", "/api/data/counters/{name}/set-value"],
} as const;

export function counters(c: PanelCall) {
  return {
    /** GET /api/data/counters */
    list: (opts?: CallOptions) => c("GET", "/api/data/counters", {}, opts),
    /** POST /api/data/counters */
    create: (opts?: CallOptions) => c("POST", "/api/data/counters", {}, opts),
    /** GET /api/data/counters/{name} */
    get: (name: Id, opts?: CallOptions) => c("GET", "/api/data/counters/{name}", { name }, opts),
    /** PUT /api/data/counters/{name} */
    update: (name: Id, opts?: CallOptions) => c("PUT", "/api/data/counters/{name}", { name }, opts),
    /** DELETE /api/data/counters/{name} */
    delete: (name: Id, opts?: CallOptions) => c("DELETE", "/api/data/counters/{name}", { name }, opts),
    /** POST /api/data/counters/{name}/duplicate */
    duplicate: (name: Id, opts?: CallOptions) => c("POST", "/api/data/counters/{name}/duplicate", { name }, opts),
    /** POST /api/data/counters/{name}/reset */
    reset: (name: Id, opts?: CallOptions) => c("POST", "/api/data/counters/{name}/reset", { name }, opts),
    /** POST /api/data/counters/{name}/reset-delta */
    resetDelta: (name: Id, opts?: CallOptions) => c("POST", "/api/data/counters/{name}/reset-delta", { name }, opts),
    /** GET /api/data/counters/{name}/reset-log */
    resetLog: (name: Id, opts?: CallOptions) => c("GET", "/api/data/counters/{name}/reset-log", { name }, opts),
    /** POST /api/data/counters/{name}/set-baseline */
    setBaseline: (name: Id, opts?: CallOptions) => c("POST", "/api/data/counters/{name}/set-baseline", { name }, opts),
    /** POST /api/data/counters/{name}/set-value */
    setValue: (name: Id, opts?: CallOptions) => c("POST", "/api/data/counters/{name}/set-value", { name }, opts),
  };
}
