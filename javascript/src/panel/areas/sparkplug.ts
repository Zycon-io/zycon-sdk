// sparkplug: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const SPARKPLUG_ROUTES = {
  status: ["GET", "/api/data/integrations/sparkplug/status"],
  config: ["GET", "/api/data/integrations/sparkplug/config"],
  protocols: ["GET", "/api/data/integrations/sparkplug/protocols"],
  audit: ["GET", "/api/data/integrations/sparkplug/audit"],
  points: ["GET", "/api/data/integrations/sparkplug/points"],
  servers: ["GET", "/api/data/integrations/sparkplug/servers"],
  testServer: ["POST", "/api/data/integrations/sparkplug/servers/{sid}/test"],
  reload: ["POST", "/api/data/integrations/sparkplug/reload"],
} as const;

export function sparkplug(c: PanelCall) {
  return {
    /** GET /api/data/integrations/sparkplug/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/integrations/sparkplug/status", {}, opts),
    /** GET /api/data/integrations/sparkplug/config */
    config: (opts?: CallOptions) => c("GET", "/api/data/integrations/sparkplug/config", {}, opts),
    /** GET /api/data/integrations/sparkplug/protocols */
    protocols: (opts?: CallOptions) => c("GET", "/api/data/integrations/sparkplug/protocols", {}, opts),
    /** GET /api/data/integrations/sparkplug/audit */
    audit: (opts?: CallOptions) => c("GET", "/api/data/integrations/sparkplug/audit", {}, opts),
    /** GET /api/data/integrations/sparkplug/points */
    points: (opts?: CallOptions) => c("GET", "/api/data/integrations/sparkplug/points", {}, opts),
    /** GET /api/data/integrations/sparkplug/servers */
    servers: (opts?: CallOptions) => c("GET", "/api/data/integrations/sparkplug/servers", {}, opts),
    /** POST /api/data/integrations/sparkplug/servers/{sid}/test */
    testServer: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/sparkplug/servers/{sid}/test", { sid }, opts),
    /** POST /api/data/integrations/sparkplug/reload */
    reload: (opts?: CallOptions) => c("POST", "/api/data/integrations/sparkplug/reload", {}, opts),
  };
}
