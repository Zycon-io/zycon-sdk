// third_party: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const THIRD_PARTY_ROUTES = {
  serviceStatus: ["GET", "/api/data/terze-parti/{plugin}/service/status"],
  serviceLogs: ["GET", "/api/data/terze-parti/{plugin}/service/logs"],
  version: ["GET", "/api/data/terze-parti/{plugin}/version"],
} as const;

export function thirdParty(c: PanelCall) {
  return {
    /** GET /api/data/terze-parti/{plugin}/service/status */
    serviceStatus: (plugin: Id, opts?: CallOptions) => c("GET", "/api/data/terze-parti/{plugin}/service/status", { plugin }, opts),
    /** GET /api/data/terze-parti/{plugin}/service/logs */
    serviceLogs: (plugin: Id, opts?: CallOptions) => c("GET", "/api/data/terze-parti/{plugin}/service/logs", { plugin }, opts),
    /** GET /api/data/terze-parti/{plugin}/version */
    version: (plugin: Id, opts?: CallOptions) => c("GET", "/api/data/terze-parti/{plugin}/version", { plugin }, opts),
  };
}
