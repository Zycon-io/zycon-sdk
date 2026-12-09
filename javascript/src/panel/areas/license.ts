// license: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const LICENSE_ROUTES = {
  get: ["GET", "/api/data/license"],
  identity: ["GET", "/api/data/license/identity"],
  install: ["POST", "/api/data/license"],
} as const;

export function license(c: PanelCall) {
  return {
    /** GET /api/data/license */
    get: (opts?: CallOptions) => c("GET", "/api/data/license", {}, opts),
    /** GET /api/data/license/identity */
    identity: (opts?: CallOptions) => c("GET", "/api/data/license/identity", {}, opts),
    /** POST /api/data/license */
    install: (opts?: CallOptions) => c("POST", "/api/data/license", {}, opts),
  };
}
