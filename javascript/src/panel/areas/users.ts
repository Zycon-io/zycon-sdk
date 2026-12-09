// users: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const USERS_ROUTES = {
  audit: ["GET", "/api/auth/audit"],
  roles: ["GET", "/api/auth/roles"],
  list: ["GET", "/api/auth/users"],
} as const;

export function users(c: PanelCall) {
  return {
    /** GET /api/auth/audit */
    audit: (opts?: CallOptions) => c("GET", "/api/auth/audit", {}, opts),
    /** GET /api/auth/roles */
    roles: (opts?: CallOptions) => c("GET", "/api/auth/roles", {}, opts),
    /** GET /api/auth/users */
    list: (opts?: CallOptions) => c("GET", "/api/auth/users", {}, opts),
  };
}
