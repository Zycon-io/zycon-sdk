// plugin: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const PLUGIN_ROUTES = {
  status: ["GET", "/api/data/plugin/stato"],
  config: ["GET", "/api/data/plugin/config"],
  writable: ["GET", "/api/data/plugin/scrivibile"],
  service: ["GET", "/api/data/plugin/servizio"],
} as const;

export function plugin(c: PanelCall) {
  return {
    /** GET /api/data/plugin/stato */
    status: (opts?: CallOptions) => c("GET", "/api/data/plugin/stato", {}, opts),
    /** GET /api/data/plugin/config */
    config: (opts?: CallOptions) => c("GET", "/api/data/plugin/config", {}, opts),
    /** GET /api/data/plugin/scrivibile */
    writable: (opts?: CallOptions) => c("GET", "/api/data/plugin/scrivibile", {}, opts),
    /** GET /api/data/plugin/servizio */
    service: (opts?: CallOptions) => c("GET", "/api/data/plugin/servizio", {}, opts),
  };
}
