// opcua: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const OPCUA_ROUTES = {
  status: ["GET", "/api/data/reti/opcua/status"],
  config: ["GET", "/api/data/reti/opcua/config"],
  protocols: ["GET", "/api/data/reti/opcua/protocols"],
  audit: ["GET", "/api/data/reti/opcua/audit"],
  points: ["GET", "/api/data/reti/opcua/points"],
  createPoint: ["POST", "/api/data/reti/opcua/points"],
  updatePoint: ["PUT", "/api/data/reti/opcua/points/{pid}"],
  deletePoint: ["DELETE", "/api/data/reti/opcua/points/{pid}"],
  servers: ["GET", "/api/data/reti/opcua/servers"],
  testServer: ["POST", "/api/data/reti/opcua/servers/{sid}/test"],
  reload: ["POST", "/api/data/reti/opcua/reload"],
} as const;

export function opcua(c: PanelCall) {
  return {
    /** GET /api/data/reti/opcua/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/reti/opcua/status", {}, opts),
    /** GET /api/data/reti/opcua/config */
    config: (opts?: CallOptions) => c("GET", "/api/data/reti/opcua/config", {}, opts),
    /** GET /api/data/reti/opcua/protocols */
    protocols: (opts?: CallOptions) => c("GET", "/api/data/reti/opcua/protocols", {}, opts),
    /** GET /api/data/reti/opcua/audit */
    audit: (opts?: CallOptions) => c("GET", "/api/data/reti/opcua/audit", {}, opts),
    /** GET /api/data/reti/opcua/points */
    points: (opts?: CallOptions) => c("GET", "/api/data/reti/opcua/points", {}, opts),
    /** POST /api/data/reti/opcua/points */
    createPoint: (opts?: CallOptions) => c("POST", "/api/data/reti/opcua/points", {}, opts),
    /** PUT /api/data/reti/opcua/points/{pid} */
    updatePoint: (pid: Id, opts?: CallOptions) => c("PUT", "/api/data/reti/opcua/points/{pid}", { pid }, opts),
    /** DELETE /api/data/reti/opcua/points/{pid} */
    deletePoint: (pid: Id, opts?: CallOptions) => c("DELETE", "/api/data/reti/opcua/points/{pid}", { pid }, opts),
    /** GET /api/data/reti/opcua/servers */
    servers: (opts?: CallOptions) => c("GET", "/api/data/reti/opcua/servers", {}, opts),
    /** POST /api/data/reti/opcua/servers/{sid}/test */
    testServer: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/reti/opcua/servers/{sid}/test", { sid }, opts),
    /** POST /api/data/reti/opcua/reload */
    reload: (opts?: CallOptions) => c("POST", "/api/data/reti/opcua/reload", {}, opts),
  };
}
