// modbus_server: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const MODBUS_SERVER_ROUTES = {
  status: ["GET", "/api/data/integrations/modbus-server/status"],
  config: ["GET", "/api/data/integrations/modbus-server/config"],
  protocols: ["GET", "/api/data/integrations/modbus-server/protocols"],
  audit: ["GET", "/api/data/integrations/modbus-server/audit"],
  points: ["GET", "/api/data/integrations/modbus-server/points"],
  createPoint: ["POST", "/api/data/integrations/modbus-server/points"],
  updatePoint: ["PUT", "/api/data/integrations/modbus-server/points/{pid}"],
  deletePoint: ["DELETE", "/api/data/integrations/modbus-server/points/{pid}"],
  servers: ["GET", "/api/data/integrations/modbus-server/servers"],
  testServer: ["POST", "/api/data/integrations/modbus-server/servers/{sid}/test"],
  reload: ["POST", "/api/data/integrations/modbus-server/reload"],
} as const;

export function modbusServer(c: PanelCall) {
  return {
    /** GET /api/data/integrations/modbus-server/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/integrations/modbus-server/status", {}, opts),
    /** GET /api/data/integrations/modbus-server/config */
    config: (opts?: CallOptions) => c("GET", "/api/data/integrations/modbus-server/config", {}, opts),
    /** GET /api/data/integrations/modbus-server/protocols */
    protocols: (opts?: CallOptions) => c("GET", "/api/data/integrations/modbus-server/protocols", {}, opts),
    /** GET /api/data/integrations/modbus-server/audit */
    audit: (opts?: CallOptions) => c("GET", "/api/data/integrations/modbus-server/audit", {}, opts),
    /** GET /api/data/integrations/modbus-server/points */
    points: (opts?: CallOptions) => c("GET", "/api/data/integrations/modbus-server/points", {}, opts),
    /** POST /api/data/integrations/modbus-server/points */
    createPoint: (opts?: CallOptions) => c("POST", "/api/data/integrations/modbus-server/points", {}, opts),
    /** PUT /api/data/integrations/modbus-server/points/{pid} */
    updatePoint: (pid: Id, opts?: CallOptions) => c("PUT", "/api/data/integrations/modbus-server/points/{pid}", { pid }, opts),
    /** DELETE /api/data/integrations/modbus-server/points/{pid} */
    deletePoint: (pid: Id, opts?: CallOptions) => c("DELETE", "/api/data/integrations/modbus-server/points/{pid}", { pid }, opts),
    /** GET /api/data/integrations/modbus-server/servers */
    servers: (opts?: CallOptions) => c("GET", "/api/data/integrations/modbus-server/servers", {}, opts),
    /** POST /api/data/integrations/modbus-server/servers/{sid}/test */
    testServer: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/modbus-server/servers/{sid}/test", { sid }, opts),
    /** POST /api/data/integrations/modbus-server/reload */
    reload: (opts?: CallOptions) => c("POST", "/api/data/integrations/modbus-server/reload", {}, opts),
  };
}
