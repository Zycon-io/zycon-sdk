// updates: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const UPDATES_ROUTES = {
  status: ["GET", "/api/data/reti/ota/status"],
  settings: ["GET", "/api/data/reti/ota/settings"],
  check: ["POST", "/api/data/reti/ota/check"],
  download: ["POST", "/api/data/reti/ota/download"],
  updateApp: ["POST", "/api/data/reti/ota/update"],
  updateOs: ["POST", "/api/data/reti/ota/os-update"],
  verifyPackage: ["POST", "/api/data/reti/ota/verify"],
  applyPackage: ["POST", "/api/data/reti/ota/apply"],
} as const;

export function updates(c: PanelCall) {
  return {
    /** GET /api/data/reti/ota/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/reti/ota/status", {}, opts),
    /** GET /api/data/reti/ota/settings */
    settings: (opts?: CallOptions) => c("GET", "/api/data/reti/ota/settings", {}, opts),
    /** POST /api/data/reti/ota/check */
    check: (opts?: CallOptions) => c("POST", "/api/data/reti/ota/check", {}, opts),
    /** POST /api/data/reti/ota/download */
    download: (opts?: CallOptions) => c("POST", "/api/data/reti/ota/download", {}, opts),
    /** POST /api/data/reti/ota/update */
    updateApp: (opts?: CallOptions) => c("POST", "/api/data/reti/ota/update", {}, opts),
    /** POST /api/data/reti/ota/os-update */
    updateOs: (opts?: CallOptions) => c("POST", "/api/data/reti/ota/os-update", {}, opts),
    /** POST /api/data/reti/ota/verify */
    verifyPackage: (opts?: CallOptions) => c("POST", "/api/data/reti/ota/verify", {}, opts),
    /** POST /api/data/reti/ota/apply */
    applyPackage: (opts?: CallOptions) => c("POST", "/api/data/reti/ota/apply", {}, opts),
  };
}
