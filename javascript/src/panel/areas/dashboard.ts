// dashboard: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const DASHBOARD_ROUTES = {
  analyses: ["GET", "/api/data/analisi/saved"],
  saveAnalyses: ["PUT", "/api/data/analisi/saved"],
  dashboardPresets: ["GET", "/api/data/presets/dashboards"],
  sourcePresets: ["GET", "/api/data/presets/sources"],
  summary: ["GET", "/api/data/report/summary"],
  summaryCsv: ["GET", "/api/data/report/summary.csv"],
} as const;

export function dashboard(c: PanelCall) {
  return {
    /** GET /api/data/analisi/saved */
    analyses: (opts?: CallOptions) => c("GET", "/api/data/analisi/saved", {}, opts),
    /** PUT /api/data/analisi/saved */
    saveAnalyses: (opts?: CallOptions) => c("PUT", "/api/data/analisi/saved", {}, opts),
    /** GET /api/data/presets/dashboards */
    dashboardPresets: (opts?: CallOptions) => c("GET", "/api/data/presets/dashboards", {}, opts),
    /** GET /api/data/presets/sources */
    sourcePresets: (opts?: CallOptions) => c("GET", "/api/data/presets/sources", {}, opts),
    /** GET /api/data/report/summary */
    summary: (opts?: CallOptions) => c("GET", "/api/data/report/summary", {}, opts),
    /** GET /api/data/report/summary.csv */
    summaryCsv: (opts?: CallOptions) => c("GET", "/api/data/report/summary.csv", {}, opts, true),
  };
}
