// remote_access: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const REMOTE_ACCESS_ROUTES = {
  status: ["GET", "/api/data/reti/tunnel/status"],
  tunnels: ["GET", "/api/data/reti/tunnels"],
} as const;

export function remoteAccess(c: PanelCall) {
  return {
    /** GET /api/data/reti/tunnel/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/reti/tunnel/status", {}, opts),
    /** GET /api/data/reti/tunnels */
    tunnels: (opts?: CallOptions) => c("GET", "/api/data/reti/tunnels", {}, opts),
  };
}
