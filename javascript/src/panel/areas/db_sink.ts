// db_sink: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const DB_SINK_ROUTES = {
  config: ["GET", "/api/data/db-sink/config"],
  setConfig: ["PUT", "/api/data/db-sink/config"],
  health: ["GET", "/api/data/db-sink/health"],
  history: ["GET", "/api/data/db-sink/history"],
  exportHistory: ["GET", "/api/data/db-sink/history/export"],
  migrate: ["POST", "/api/data/db-sink/migrate"],
  remoteBrowse: ["GET", "/api/data/db-sink/remote/browse"],
  remoteTable: ["GET", "/api/data/db-sink/remote/table/{table_name}"],
  remoteTables: ["GET", "/api/data/db-sink/remote/tables"],
  service: ["GET", "/api/data/db-sink/service"],
  controlService: ["POST", "/api/data/db-sink/service"],
  test: ["POST", "/api/data/db-sink/test"],
  verify: ["GET", "/api/data/db-sink/verify"],
} as const;

export function dbSink(c: PanelCall) {
  return {
    /** GET /api/data/db-sink/config */
    config: (opts?: CallOptions) => c("GET", "/api/data/db-sink/config", {}, opts),
    /** PUT /api/data/db-sink/config */
    setConfig: (opts?: CallOptions) => c("PUT", "/api/data/db-sink/config", {}, opts),
    /** GET /api/data/db-sink/health */
    health: (opts?: CallOptions) => c("GET", "/api/data/db-sink/health", {}, opts),
    /** GET /api/data/db-sink/history */
    history: (opts?: CallOptions) => c("GET", "/api/data/db-sink/history", {}, opts),
    /** GET /api/data/db-sink/history/export */
    exportHistory: (opts?: CallOptions) => c("GET", "/api/data/db-sink/history/export", {}, opts, true),
    /** POST /api/data/db-sink/migrate */
    migrate: (opts?: CallOptions) => c("POST", "/api/data/db-sink/migrate", {}, opts),
    /** GET /api/data/db-sink/remote/browse */
    remoteBrowse: (opts?: CallOptions) => c("GET", "/api/data/db-sink/remote/browse", {}, opts),
    /** GET /api/data/db-sink/remote/table/{table_name} */
    remoteTable: (table_name: Id, opts?: CallOptions) => c("GET", "/api/data/db-sink/remote/table/{table_name}", { table_name }, opts),
    /** GET /api/data/db-sink/remote/tables */
    remoteTables: (opts?: CallOptions) => c("GET", "/api/data/db-sink/remote/tables", {}, opts),
    /** GET /api/data/db-sink/service */
    service: (opts?: CallOptions) => c("GET", "/api/data/db-sink/service", {}, opts),
    /** POST /api/data/db-sink/service */
    controlService: (opts?: CallOptions) => c("POST", "/api/data/db-sink/service", {}, opts),
    /** POST /api/data/db-sink/test */
    test: (opts?: CallOptions) => c("POST", "/api/data/db-sink/test", {}, opts),
    /** GET /api/data/db-sink/verify */
    verify: (opts?: CallOptions) => c("GET", "/api/data/db-sink/verify", {}, opts),
  };
}
