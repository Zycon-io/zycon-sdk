// alarms: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const ALARMS_ROUTES = {
  list: ["GET", "/api/data/alarms"],
  statistics: ["GET", "/api/data/alarms/statistics"],
  ack: ["POST", "/api/data/alarms/{aid}/ack"],
  feedback: ["POST", "/api/data/alarms/{aid}/feedback"],
  resolve: ["POST", "/api/data/alarms/{aid}/resolve"],
  shelve: ["POST", "/api/data/alarms/{aid}/shelve"],
  unshelve: ["POST", "/api/data/alarms/{aid}/unshelve"],
  ackAll: ["POST", "/api/data/alarms/ack-all"],
  resolveAll: ["POST", "/api/data/alarms/resolve-all"],
  bulk: ["POST", "/api/data/alarms/bulk"],
  suppressions: ["GET", "/api/data/alarms/suppress"],
  suppress: ["POST", "/api/data/alarms/suppress"],
  revokeSuppression: ["DELETE", "/api/data/alarms/suppress/{sid}"],
  windows: ["GET", "/api/data/alarms/window"],
  createWindow: ["POST", "/api/data/alarms/window"],
  revokeWindow: ["DELETE", "/api/data/alarms/window/{wid}"],
  recipients: ["GET", "/api/data/allarmi/destinatari"],
} as const;

export function alarms(c: PanelCall) {
  return {
    /** GET /api/data/alarms */
    list: (opts?: CallOptions) => c("GET", "/api/data/alarms", {}, opts),
    /** GET /api/data/alarms/statistics */
    statistics: (opts?: CallOptions) => c("GET", "/api/data/alarms/statistics", {}, opts),
    /** POST /api/data/alarms/{aid}/ack */
    ack: (aid: Id, opts?: CallOptions) => c("POST", "/api/data/alarms/{aid}/ack", { aid }, opts),
    /** POST /api/data/alarms/{aid}/feedback */
    feedback: (aid: Id, opts?: CallOptions) => c("POST", "/api/data/alarms/{aid}/feedback", { aid }, opts),
    /** POST /api/data/alarms/{aid}/resolve */
    resolve: (aid: Id, opts?: CallOptions) => c("POST", "/api/data/alarms/{aid}/resolve", { aid }, opts),
    /** POST /api/data/alarms/{aid}/shelve */
    shelve: (aid: Id, opts?: CallOptions) => c("POST", "/api/data/alarms/{aid}/shelve", { aid }, opts),
    /** POST /api/data/alarms/{aid}/unshelve */
    unshelve: (aid: Id, opts?: CallOptions) => c("POST", "/api/data/alarms/{aid}/unshelve", { aid }, opts),
    /** POST /api/data/alarms/ack-all */
    ackAll: (opts?: CallOptions) => c("POST", "/api/data/alarms/ack-all", {}, opts),
    /** POST /api/data/alarms/resolve-all */
    resolveAll: (opts?: CallOptions) => c("POST", "/api/data/alarms/resolve-all", {}, opts),
    /** POST /api/data/alarms/bulk */
    bulk: (opts?: CallOptions) => c("POST", "/api/data/alarms/bulk", {}, opts),
    /** GET /api/data/alarms/suppress */
    suppressions: (opts?: CallOptions) => c("GET", "/api/data/alarms/suppress", {}, opts),
    /** POST /api/data/alarms/suppress */
    suppress: (opts?: CallOptions) => c("POST", "/api/data/alarms/suppress", {}, opts),
    /** DELETE /api/data/alarms/suppress/{sid} */
    revokeSuppression: (sid: Id, opts?: CallOptions) => c("DELETE", "/api/data/alarms/suppress/{sid}", { sid }, opts),
    /** GET /api/data/alarms/window */
    windows: (opts?: CallOptions) => c("GET", "/api/data/alarms/window", {}, opts),
    /** POST /api/data/alarms/window */
    createWindow: (opts?: CallOptions) => c("POST", "/api/data/alarms/window", {}, opts),
    /** DELETE /api/data/alarms/window/{wid} */
    revokeWindow: (wid: Id, opts?: CallOptions) => c("DELETE", "/api/data/alarms/window/{wid}", { wid }, opts),
    /** GET /api/data/allarmi/destinatari */
    recipients: (opts?: CallOptions) => c("GET", "/api/data/allarmi/destinatari", {}, opts),
  };
}
