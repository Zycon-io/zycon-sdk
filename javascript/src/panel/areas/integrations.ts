// integrations: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const INTEGRATIONS_ROUTES = {
  capabilities: ["GET", "/api/data/integrations/capabilities"],
  configExport: ["GET", "/api/data/integrations/config/export"],
  configApply: ["POST", "/api/data/integrations/config/apply"],
  log: ["GET", "/api/data/integrations/log"],
  openapi: ["GET", "/api/data/integrations/openapi.json"],
  restLog: ["GET", "/api/data/integrations/rest/log"],
  restTest: ["POST", "/api/data/integrations/rest/test"],
  traffic: ["GET", "/api/data/integrations/traffic"],
  gatewayCertificate: ["GET", "/api/data/certificato-gateway"],
  points: ["GET", "/api/data/integrations/points"],
  createPoint: ["POST", "/api/data/integrations/points"],
  updatePoint: ["PUT", "/api/data/integrations/points/{pid}"],
  deletePoint: ["DELETE", "/api/data/integrations/points/{pid}"],
  setPointChannel: ["POST", "/api/data/integrations/points/{pid}/channels/{channel}"],
  setPlcAddress: ["PUT", "/api/data/integrations/points/{pid}/channels/plc/address"],
  bulkPoints: ["POST", "/api/data/integrations/points/bulk"],
  bulkChannels: ["POST", "/api/data/integrations/points/channels/bulk"],
  subscriptions: ["GET", "/api/data/integrations/subscriptions"],
  createSubscription: ["POST", "/api/data/integrations/subscriptions"],
  deleteSubscription: ["DELETE", "/api/data/integrations/subscriptions/{sid}"],
  disableSubscription: ["POST", "/api/data/integrations/subscriptions/{sid}/disable"],
  enableSubscription: ["POST", "/api/data/integrations/subscriptions/{sid}/enable"],
  subscriptionLog: ["GET", "/api/data/integrations/subscriptions/{sid}/log"],
  testSubscription: ["POST", "/api/data/integrations/subscriptions/{sid}/test"],
  aiConfig: ["GET", "/api/mcp/config"],
  gatewayCertificateNames: ["GET", "/api/data/certificato-gateway/nomi"],
} as const;

export function integrations(c: PanelCall) {
  return {
    /** GET /api/data/integrations/capabilities */
    capabilities: (opts?: CallOptions) => c("GET", "/api/data/integrations/capabilities", {}, opts),
    /** GET /api/data/integrations/config/export */
    configExport: (opts?: CallOptions) => c("GET", "/api/data/integrations/config/export", {}, opts),
    /** POST /api/data/integrations/config/apply */
    configApply: (opts?: CallOptions) => c("POST", "/api/data/integrations/config/apply", {}, opts),
    /** GET /api/data/integrations/log */
    log: (opts?: CallOptions) => c("GET", "/api/data/integrations/log", {}, opts),
    /** GET /api/data/integrations/openapi.json */
    openapi: (opts?: CallOptions) => c("GET", "/api/data/integrations/openapi.json", {}, opts),
    /** GET /api/data/integrations/rest/log */
    restLog: (opts?: CallOptions) => c("GET", "/api/data/integrations/rest/log", {}, opts),
    /** POST /api/data/integrations/rest/test */
    restTest: (opts?: CallOptions) => c("POST", "/api/data/integrations/rest/test", {}, opts),
    /** GET /api/data/integrations/traffic */
    traffic: (opts?: CallOptions) => c("GET", "/api/data/integrations/traffic", {}, opts),
    /** GET /api/data/certificato-gateway */
    gatewayCertificate: (opts?: CallOptions) => c("GET", "/api/data/certificato-gateway", {}, opts, true),
    /** GET /api/data/integrations/points */
    points: (opts?: CallOptions) => c("GET", "/api/data/integrations/points", {}, opts),
    /** POST /api/data/integrations/points */
    createPoint: (opts?: CallOptions) => c("POST", "/api/data/integrations/points", {}, opts),
    /** PUT /api/data/integrations/points/{pid} */
    updatePoint: (pid: Id, opts?: CallOptions) => c("PUT", "/api/data/integrations/points/{pid}", { pid }, opts),
    /** DELETE /api/data/integrations/points/{pid} */
    deletePoint: (pid: Id, opts?: CallOptions) => c("DELETE", "/api/data/integrations/points/{pid}", { pid }, opts),
    /** POST /api/data/integrations/points/{pid}/channels/{channel} */
    setPointChannel: (pid: Id, channel: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/points/{pid}/channels/{channel}", { pid, channel }, opts),
    /** PUT /api/data/integrations/points/{pid}/channels/plc/address */
    setPlcAddress: (pid: Id, opts?: CallOptions) => c("PUT", "/api/data/integrations/points/{pid}/channels/plc/address", { pid }, opts),
    /** POST /api/data/integrations/points/bulk */
    bulkPoints: (opts?: CallOptions) => c("POST", "/api/data/integrations/points/bulk", {}, opts),
    /** POST /api/data/integrations/points/channels/bulk */
    bulkChannels: (opts?: CallOptions) => c("POST", "/api/data/integrations/points/channels/bulk", {}, opts),
    /** GET /api/data/integrations/subscriptions */
    subscriptions: (opts?: CallOptions) => c("GET", "/api/data/integrations/subscriptions", {}, opts),
    /** POST /api/data/integrations/subscriptions */
    createSubscription: (opts?: CallOptions) => c("POST", "/api/data/integrations/subscriptions", {}, opts),
    /** DELETE /api/data/integrations/subscriptions/{sid} */
    deleteSubscription: (sid: Id, opts?: CallOptions) => c("DELETE", "/api/data/integrations/subscriptions/{sid}", { sid }, opts),
    /** POST /api/data/integrations/subscriptions/{sid}/disable */
    disableSubscription: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/subscriptions/{sid}/disable", { sid }, opts),
    /** POST /api/data/integrations/subscriptions/{sid}/enable */
    enableSubscription: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/subscriptions/{sid}/enable", { sid }, opts),
    /** GET /api/data/integrations/subscriptions/{sid}/log */
    subscriptionLog: (sid: Id, opts?: CallOptions) => c("GET", "/api/data/integrations/subscriptions/{sid}/log", { sid }, opts),
    /** POST /api/data/integrations/subscriptions/{sid}/test */
    testSubscription: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/integrations/subscriptions/{sid}/test", { sid }, opts),
    /** GET /api/mcp/config */
    aiConfig: (opts?: CallOptions) => c("GET", "/api/mcp/config", {}, opts),
    /** GET /api/data/certificato-gateway/nomi */
    gatewayCertificateNames: (opts?: CallOptions) => c("GET", "/api/data/certificato-gateway/nomi", {}, opts),
  };
}
