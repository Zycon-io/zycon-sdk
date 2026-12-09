// rules: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const RULES_ROUTES = {
  list: ["GET", "/api/data/rules"],
  create: ["POST", "/api/data/rules"],
  update: ["PUT", "/api/data/rules/{rid}"],
  delete: ["DELETE", "/api/data/rules/{rid}"],
  duplicate: ["POST", "/api/data/rules/{rid}/duplicate"],
  bulk: ["POST", "/api/data/rules/bulk"],
  diagnostics: ["GET", "/api/data/rules/diagnostics"],
  precision: ["GET", "/api/data/rules/precision"],
  preview: ["POST", "/api/data/rules/preview"],
  simulate: ["POST", "/api/data/rules/simulate"],
  templates: ["GET", "/api/data/rules/templates"],
  rul: ["GET", "/api/data/rul"],
} as const;

export function rules(c: PanelCall) {
  return {
    /** GET /api/data/rules */
    list: (opts?: CallOptions) => c("GET", "/api/data/rules", {}, opts),
    /** POST /api/data/rules */
    create: (opts?: CallOptions) => c("POST", "/api/data/rules", {}, opts),
    /** PUT /api/data/rules/{rid} */
    update: (rid: Id, opts?: CallOptions) => c("PUT", "/api/data/rules/{rid}", { rid }, opts),
    /** DELETE /api/data/rules/{rid} */
    delete: (rid: Id, opts?: CallOptions) => c("DELETE", "/api/data/rules/{rid}", { rid }, opts),
    /** POST /api/data/rules/{rid}/duplicate */
    duplicate: (rid: Id, opts?: CallOptions) => c("POST", "/api/data/rules/{rid}/duplicate", { rid }, opts),
    /** POST /api/data/rules/bulk */
    bulk: (opts?: CallOptions) => c("POST", "/api/data/rules/bulk", {}, opts),
    /** GET /api/data/rules/diagnostics */
    diagnostics: (opts?: CallOptions) => c("GET", "/api/data/rules/diagnostics", {}, opts),
    /** GET /api/data/rules/precision */
    precision: (opts?: CallOptions) => c("GET", "/api/data/rules/precision", {}, opts),
    /** POST /api/data/rules/preview */
    preview: (opts?: CallOptions) => c("POST", "/api/data/rules/preview", {}, opts),
    /** POST /api/data/rules/simulate */
    simulate: (opts?: CallOptions) => c("POST", "/api/data/rules/simulate", {}, opts),
    /** GET /api/data/rules/templates */
    templates: (opts?: CallOptions) => c("GET", "/api/data/rules/templates", {}, opts),
    /** GET /api/data/rul */
    rul: (opts?: CallOptions) => c("GET", "/api/data/rul", {}, opts),
  };
}
