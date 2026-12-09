// settings: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const SETTINGS_ROUTES = {
  get: ["GET", "/api/data/settings/{scope}"],
  set: ["PUT", "/api/data/settings/{scope}"],
} as const;

export function settings(c: PanelCall) {
  return {
    /** GET /api/data/settings/{scope} */
    get: (scope: Id, opts?: CallOptions) => c("GET", "/api/data/settings/{scope}", { scope }, opts),
    /** PUT /api/data/settings/{scope} */
    set: (scope: Id, opts?: CallOptions) => c("PUT", "/api/data/settings/{scope}", { scope }, opts),
  };
}
