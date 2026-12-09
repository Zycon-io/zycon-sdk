// assets: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const ASSETS_ROUTES = {
  list: ["GET", "/api/data/assets"],
  create: ["POST", "/api/data/assets"],
  get: ["GET", "/api/data/assets/{aid}"],
  update: ["PUT", "/api/data/assets/{aid}"],
  delete: ["DELETE", "/api/data/assets/{aid}"],
} as const;

export function assets(c: PanelCall) {
  return {
    /** GET /api/data/assets */
    list: (opts?: CallOptions) => c("GET", "/api/data/assets", {}, opts),
    /** POST /api/data/assets */
    create: (opts?: CallOptions) => c("POST", "/api/data/assets", {}, opts),
    /** GET /api/data/assets/{aid} */
    get: (aid: Id, opts?: CallOptions) => c("GET", "/api/data/assets/{aid}", { aid }, opts),
    /** PUT /api/data/assets/{aid} */
    update: (aid: Id, opts?: CallOptions) => c("PUT", "/api/data/assets/{aid}", { aid }, opts),
    /** DELETE /api/data/assets/{aid} */
    delete: (aid: Id, opts?: CallOptions) => c("DELETE", "/api/data/assets/{aid}", { aid }, opts),
  };
}
