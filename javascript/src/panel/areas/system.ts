// system: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const SYSTEM_ROUTES = {
  status: ["GET", "/api/data/reti/system/status"],
  logs: ["GET", "/api/data/reti/system/logs"],
  timezones: ["GET", "/api/data/reti/system/fusi"],
  setTime: ["PUT", "/api/data/reti/system/time"],
  reboot: ["POST", "/api/data/reti/system/reboot"],
  storageStatus: ["GET", "/api/data/reti/storage/status"],
  storageCard: ["GET", "/api/data/reti/storage/scheda"],
  prepareStorage: ["POST", "/api/data/reti/storage/prepara"],
  demoStatus: ["GET", "/api/data/demo/status"],
  boots: ["GET", "/api/data/reti/system/boots"],
  health: ["GET", "/api/data/reti/system/health"],
  stats: ["GET", "/api/data/reti/system/stats"],
  statsHistory: ["GET", "/api/data/reti/system/stats/history"],
  watchdog: ["GET", "/api/data/reti/system/watchdog"],
} as const;

export function system(c: PanelCall) {
  return {
    /** GET /api/data/reti/system/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/reti/system/status", {}, opts),
    /** GET /api/data/reti/system/logs */
    logs: (opts?: CallOptions) => c("GET", "/api/data/reti/system/logs", {}, opts),
    /** GET /api/data/reti/system/fusi */
    timezones: (opts?: CallOptions) => c("GET", "/api/data/reti/system/fusi", {}, opts),
    /** PUT /api/data/reti/system/time */
    setTime: (opts?: CallOptions) => c("PUT", "/api/data/reti/system/time", {}, opts),
    /** POST /api/data/reti/system/reboot */
    reboot: (opts?: CallOptions) => c("POST", "/api/data/reti/system/reboot", {}, opts),
    /** GET /api/data/reti/storage/status */
    storageStatus: (opts?: CallOptions) => c("GET", "/api/data/reti/storage/status", {}, opts),
    /** GET /api/data/reti/storage/scheda */
    storageCard: (opts?: CallOptions) => c("GET", "/api/data/reti/storage/scheda", {}, opts),
    /** POST /api/data/reti/storage/prepara */
    prepareStorage: (opts?: CallOptions) => c("POST", "/api/data/reti/storage/prepara", {}, opts),
    /** GET /api/data/demo/status */
    demoStatus: (opts?: CallOptions) => c("GET", "/api/data/demo/status", {}, opts),
    /** GET /api/data/reti/system/boots */
    boots: (opts?: CallOptions) => c("GET", "/api/data/reti/system/boots", {}, opts),
    /** GET /api/data/reti/system/health */
    health: (opts?: CallOptions) => c("GET", "/api/data/reti/system/health", {}, opts),
    /** GET /api/data/reti/system/stats */
    stats: (opts?: CallOptions) => c("GET", "/api/data/reti/system/stats", {}, opts),
    /** GET /api/data/reti/system/stats/history */
    statsHistory: (opts?: CallOptions) => c("GET", "/api/data/reti/system/stats/history", {}, opts),
    /** GET /api/data/reti/system/watchdog */
    watchdog: (opts?: CallOptions) => c("GET", "/api/data/reti/system/watchdog", {}, opts),
  };
}
