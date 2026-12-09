// fleet: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const FLEET_ROUTES = {
  energy: ["GET", "/api/data/fleet/energy"],
  energyHeatmap: ["GET", "/api/data/fleet/energy/heatmap"],
  energyIntegrated: ["GET", "/api/data/fleet/energy/integrated"],
  energyQuality: ["GET", "/api/data/fleet/energy/quality"],
  energyRanking: ["GET", "/api/data/fleet/energy/ranking"],
  energySummary: ["GET", "/api/data/fleet/energy/summary"],
  energyTimeSlots: ["GET", "/api/data/fleet/energy/time-slots"],
  members: ["GET", "/api/data/fleet/members"],
  overview: ["GET", "/api/data/fleet/overview"],
  realtime: ["GET", "/api/data/fleet/realtime"],
  topology: ["GET", "/api/data/fleet/topology"],
} as const;

export function fleet(c: PanelCall) {
  return {
    /** GET /api/data/fleet/energy */
    energy: (opts?: CallOptions) => c("GET", "/api/data/fleet/energy", {}, opts),
    /** GET /api/data/fleet/energy/heatmap */
    energyHeatmap: (opts?: CallOptions) => c("GET", "/api/data/fleet/energy/heatmap", {}, opts),
    /** GET /api/data/fleet/energy/integrated */
    energyIntegrated: (opts?: CallOptions) => c("GET", "/api/data/fleet/energy/integrated", {}, opts),
    /** GET /api/data/fleet/energy/quality */
    energyQuality: (opts?: CallOptions) => c("GET", "/api/data/fleet/energy/quality", {}, opts),
    /** GET /api/data/fleet/energy/ranking */
    energyRanking: (opts?: CallOptions) => c("GET", "/api/data/fleet/energy/ranking", {}, opts),
    /** GET /api/data/fleet/energy/summary */
    energySummary: (opts?: CallOptions) => c("GET", "/api/data/fleet/energy/summary", {}, opts),
    /** GET /api/data/fleet/energy/time-slots */
    energyTimeSlots: (opts?: CallOptions) => c("GET", "/api/data/fleet/energy/time-slots", {}, opts),
    /** GET /api/data/fleet/members */
    members: (opts?: CallOptions) => c("GET", "/api/data/fleet/members", {}, opts),
    /** GET /api/data/fleet/overview */
    overview: (opts?: CallOptions) => c("GET", "/api/data/fleet/overview", {}, opts),
    /** GET /api/data/fleet/realtime */
    realtime: (opts?: CallOptions) => c("GET", "/api/data/fleet/realtime", {}, opts),
    /** GET /api/data/fleet/topology */
    topology: (opts?: CallOptions) => c("GET", "/api/data/fleet/topology", {}, opts),
  };
}
