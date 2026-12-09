// sources: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const SOURCES_ROUTES = {
  list: ["GET", "/api/data/sources"],
  create: ["POST", "/api/data/sources"],
  update: ["PUT", "/api/data/sources/{sid}"],
  delete: ["DELETE", "/api/data/sources/{sid}"],
  duplicate: ["POST", "/api/data/sources/{sid}/duplicate"],
  test: ["POST", "/api/data/sources/{sid}/test"],
  browse: ["GET", "/api/data/sources/{sid}/browse"],
  probeAddress: ["POST", "/api/data/sources/{sid}/probe-address"],
  protocols: ["GET", "/api/data/sources/protocols"],
  reload: ["POST", "/api/data/sources/reload"],
  serialPorts: ["GET", "/api/data/sources/serial-ports"],
  registerCatalog: ["GET", "/api/data/registers/catalog"],
  testDraft: ["POST", "/api/data/sources/test"],
} as const;

export function sources(c: PanelCall) {
  return {
    /** GET /api/data/sources */
    list: (opts?: CallOptions) => c("GET", "/api/data/sources", {}, opts),
    /** POST /api/data/sources */
    create: (opts?: CallOptions) => c("POST", "/api/data/sources", {}, opts),
    /** PUT /api/data/sources/{sid} */
    update: (sid: Id, opts?: CallOptions) => c("PUT", "/api/data/sources/{sid}", { sid }, opts),
    /** DELETE /api/data/sources/{sid} */
    delete: (sid: Id, opts?: CallOptions) => c("DELETE", "/api/data/sources/{sid}", { sid }, opts),
    /** POST /api/data/sources/{sid}/duplicate */
    duplicate: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/sources/{sid}/duplicate", { sid }, opts),
    /** POST /api/data/sources/{sid}/test */
    test: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/sources/{sid}/test", { sid }, opts),
    /** GET /api/data/sources/{sid}/browse */
    browse: (sid: Id, opts?: CallOptions) => c("GET", "/api/data/sources/{sid}/browse", { sid }, opts),
    /** POST /api/data/sources/{sid}/probe-address */
    probeAddress: (sid: Id, opts?: CallOptions) => c("POST", "/api/data/sources/{sid}/probe-address", { sid }, opts),
    /** GET /api/data/sources/protocols */
    protocols: (opts?: CallOptions) => c("GET", "/api/data/sources/protocols", {}, opts),
    /** POST /api/data/sources/reload */
    reload: (opts?: CallOptions) => c("POST", "/api/data/sources/reload", {}, opts),
    /** GET /api/data/sources/serial-ports */
    serialPorts: (opts?: CallOptions) => c("GET", "/api/data/sources/serial-ports", {}, opts),
    /** GET /api/data/registers/catalog */
    registerCatalog: (opts?: CallOptions) => c("GET", "/api/data/registers/catalog", {}, opts),
    /** POST /api/data/sources/test */
    testDraft: (opts?: CallOptions) => c("POST", "/api/data/sources/test", {}, opts),
  };
}
