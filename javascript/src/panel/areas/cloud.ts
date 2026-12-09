// cloud: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const CLOUD_ROUTES = {
  config: ["GET", "/api/cloud/config"],
  health: ["GET", "/api/cloud/health"],
  resetQueue: ["POST", "/api/cloud/reset"],
  test: ["POST", "/api/cloud/test"],
  identity: ["GET", "/api/data/reti/cloud/identity"],
  status: ["GET", "/api/data/reti/cloud/status"],
  publicKey: ["GET", "/api/data/reti/identity/pubkey"],
} as const;

export function cloud(c: PanelCall) {
  return {
    /** GET /api/cloud/config */
    config: (opts?: CallOptions) => c("GET", "/api/cloud/config", {}, opts),
    /** GET /api/cloud/health */
    health: (opts?: CallOptions) => c("GET", "/api/cloud/health", {}, opts),
    /** POST /api/cloud/reset */
    resetQueue: (opts?: CallOptions) => c("POST", "/api/cloud/reset", {}, opts),
    /** POST /api/cloud/test */
    test: (opts?: CallOptions) => c("POST", "/api/cloud/test", {}, opts),
    /** GET /api/data/reti/cloud/identity */
    identity: (opts?: CallOptions) => c("GET", "/api/data/reti/cloud/identity", {}, opts),
    /** GET /api/data/reti/cloud/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/reti/cloud/status", {}, opts),
    /** GET /api/data/reti/identity/pubkey */
    publicKey: (opts?: CallOptions) => c("GET", "/api/data/reti/identity/pubkey", {}, opts),
  };
}
