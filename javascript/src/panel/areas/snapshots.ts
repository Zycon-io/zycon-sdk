// snapshots: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const SNAPSHOTS_ROUTES = {
  list: ["GET", "/api/data/integrations/istantanee"],
  create: ["POST", "/api/data/integrations/istantanee"],
  preview: ["POST", "/api/data/integrations/istantanee/anteprima"],
  usage: ["GET", "/api/data/integrations/istantanee/uso"],
  get: ["GET", "/api/data/integrations/istantanee/{pid}"],
  update: ["PUT", "/api/data/integrations/istantanee/{pid}"],
  delete: ["DELETE", "/api/data/integrations/istantanee/{pid}"],
  enable: ["POST", "/api/data/integrations/istantanee/{pid}/accendi"],
  disable: ["POST", "/api/data/integrations/istantanee/{pid}/spegni"],
  last: ["GET", "/api/data/integrations/istantanee/{pid}/ultimo"],
  routes: ["GET", "/api/data/integrations/istantanee/{pid}/dove-va"],
  setRoutes: ["PUT", "/api/data/integrations/istantanee/{pid}/dove-va"],
} as const;

export function snapshots(c: PanelCall) {
  return {
    /** GET /api/data/integrations/istantanee */
    list: (opts?: CallOptions) => c("GET", "/api/data/integrations/istantanee", {}, opts),
    /** POST /api/data/integrations/istantanee */
    create: (opts?: CallOptions) => c("POST", "/api/data/integrations/istantanee", {}, opts),
    /** POST /api/data/integrations/istantanee/anteprima */
    preview: (opts?: CallOptions) => c("POST", "/api/data/integrations/istantanee/anteprima", {}, opts),
    /** GET /api/data/integrations/istantanee/uso */
    usage: (opts?: CallOptions) => c("GET", "/api/data/integrations/istantanee/uso", {}, opts),
    /** GET /api/data/integrations/istantanee/{pid} */
    get: (pid: Id, opts?: CallOptions) => c("GET", "/api/data/integrations/istantanee/{pid}", { pid }, opts),
    /** PUT /api/data/integrations/istantanee/{pid} */
    update: (pid: Id, opts?: CallOptions) => c("PUT", "/api/data/integrations/istantanee/{pid}", { pid }, opts),
    /** DELETE /api/data/integrations/istantanee/{pid} */
    delete: (pid: Id, opts?: CallOptions) => c("DELETE", "/api/data/integrations/istantanee/{pid}", { pid }, opts),
    /** POST /api/data/integrations/istantanee/{pid}/accendi */
    enable: (pid: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/istantanee/{pid}/accendi", { pid }, opts),
    /** POST /api/data/integrations/istantanee/{pid}/spegni */
    disable: (pid: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/istantanee/{pid}/spegni", { pid }, opts),
    /** GET /api/data/integrations/istantanee/{pid}/ultimo */
    last: (pid: Id, opts?: CallOptions) => c("GET", "/api/data/integrations/istantanee/{pid}/ultimo", { pid }, opts),
    /** GET /api/data/integrations/istantanee/{pid}/dove-va */
    routes: (pid: Id, opts?: CallOptions) => c("GET", "/api/data/integrations/istantanee/{pid}/dove-va", { pid }, opts),
    /** PUT /api/data/integrations/istantanee/{pid}/dove-va */
    setRoutes: (pid: Id, opts?: CallOptions) => c("PUT", "/api/data/integrations/istantanee/{pid}/dove-va", { pid }, opts),
  };
}
