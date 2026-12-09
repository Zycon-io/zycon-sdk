// energy: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const ENERGY_ROUTES = {
  demandSeries: ["GET", "/api/data/energia/demand-series"],
  heatmap: ["GET", "/api/data/energia/heatmap"],
  history: ["GET", "/api/data/energia/history"],
  integrated: ["GET", "/api/data/energia/integrated"],
  kpis: ["GET", "/api/data/energia/kpis"],
  periodicSummary: ["GET", "/api/data/energia/periodic-summary"],
  pfDiagnostics: ["GET", "/api/data/energia/pf-diagnostics"],
  timeSlots: ["GET", "/api/data/energia/time-slots"],
  record: ["GET", "/api/data/energia/record"],
  setRecord: ["PUT", "/api/data/energia/record"],
  deleteRecord: ["DELETE", "/api/data/energia/record"],
  qualityCompliance: ["GET", "/api/data/energia/quality/compliance"],
  qualityHarmonics: ["GET", "/api/data/energia/quality/harmonics"],
  qualityInsights: ["GET", "/api/data/energia/quality/insights"],
  qualityOverview: ["GET", "/api/data/energia/quality/overview"],
  qualityScore: ["GET", "/api/data/energia/quality/score"],
  qualityThdTrend: ["GET", "/api/data/energia/quality/thd-trend"],
  qualityThresholds: ["GET", "/api/data/energia/quality/thresholds"],
  setQualityThresholds: ["PUT", "/api/data/energia/quality/thresholds"],
  qualityUnbalanceLosses: ["GET", "/api/data/energia/quality/unbalance-losses"],
  qualityUnbalanceVoltage: ["GET", "/api/data/energia/quality/unbalance-voltage"],
  live: ["GET", "/api/data/energia/live"],
} as const;

export function energy(c: PanelCall) {
  return {
    /** GET /api/data/energia/demand-series */
    demandSeries: (opts?: CallOptions) => c("GET", "/api/data/energia/demand-series", {}, opts),
    /** GET /api/data/energia/heatmap */
    heatmap: (opts?: CallOptions) => c("GET", "/api/data/energia/heatmap", {}, opts),
    /** GET /api/data/energia/history */
    history: (opts?: CallOptions) => c("GET", "/api/data/energia/history", {}, opts),
    /** GET /api/data/energia/integrated */
    integrated: (opts?: CallOptions) => c("GET", "/api/data/energia/integrated", {}, opts),
    /** GET /api/data/energia/kpis */
    kpis: (opts?: CallOptions) => c("GET", "/api/data/energia/kpis", {}, opts),
    /** GET /api/data/energia/periodic-summary */
    periodicSummary: (opts?: CallOptions) => c("GET", "/api/data/energia/periodic-summary", {}, opts),
    /** GET /api/data/energia/pf-diagnostics */
    pfDiagnostics: (opts?: CallOptions) => c("GET", "/api/data/energia/pf-diagnostics", {}, opts),
    /** GET /api/data/energia/time-slots */
    timeSlots: (opts?: CallOptions) => c("GET", "/api/data/energia/time-slots", {}, opts),
    /** GET /api/data/energia/record */
    record: (opts?: CallOptions) => c("GET", "/api/data/energia/record", {}, opts),
    /** PUT /api/data/energia/record */
    setRecord: (opts?: CallOptions) => c("PUT", "/api/data/energia/record", {}, opts),
    /** DELETE /api/data/energia/record */
    deleteRecord: (opts?: CallOptions) => c("DELETE", "/api/data/energia/record", {}, opts),
    /** GET /api/data/energia/quality/compliance */
    qualityCompliance: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/compliance", {}, opts),
    /** GET /api/data/energia/quality/harmonics */
    qualityHarmonics: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/harmonics", {}, opts),
    /** GET /api/data/energia/quality/insights */
    qualityInsights: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/insights", {}, opts),
    /** GET /api/data/energia/quality/overview */
    qualityOverview: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/overview", {}, opts),
    /** GET /api/data/energia/quality/score */
    qualityScore: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/score", {}, opts),
    /** GET /api/data/energia/quality/thd-trend */
    qualityThdTrend: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/thd-trend", {}, opts),
    /** GET /api/data/energia/quality/thresholds */
    qualityThresholds: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/thresholds", {}, opts),
    /** PUT /api/data/energia/quality/thresholds */
    setQualityThresholds: (opts?: CallOptions) => c("PUT", "/api/data/energia/quality/thresholds", {}, opts),
    /** GET /api/data/energia/quality/unbalance-losses */
    qualityUnbalanceLosses: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/unbalance-losses", {}, opts),
    /** GET /api/data/energia/quality/unbalance-voltage */
    qualityUnbalanceVoltage: (opts?: CallOptions) => c("GET", "/api/data/energia/quality/unbalance-voltage", {}, opts),
    /** GET /api/data/energia/live */
    live: (opts?: CallOptions) => c("GET", "/api/data/energia/live", {}, opts),
  };
}
