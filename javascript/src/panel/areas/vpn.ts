// vpn: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const VPN_ROUTES = {
  status: ["GET", "/api/data/reti/vpn/status"],
  peers: ["GET", "/api/data/reti/vpn/peers"],
  config: ["GET", "/api/data/reti/vpn/config"],
  tunnels: ["GET", "/api/data/reti/network/vpn/tunnels"],
  tunnelsStatus: ["GET", "/api/data/reti/network/vpn/status"],
} as const;

export function vpn(c: PanelCall) {
  return {
    /** GET /api/data/reti/vpn/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/reti/vpn/status", {}, opts),
    /** GET /api/data/reti/vpn/peers */
    peers: (opts?: CallOptions) => c("GET", "/api/data/reti/vpn/peers", {}, opts),
    /** GET /api/data/reti/vpn/config */
    config: (opts?: CallOptions) => c("GET", "/api/data/reti/vpn/config", {}, opts),
    /** GET /api/data/reti/network/vpn/tunnels */
    tunnels: (opts?: CallOptions) => c("GET", "/api/data/reti/network/vpn/tunnels", {}, opts),
    /** GET /api/data/reti/network/vpn/status */
    tunnelsStatus: (opts?: CallOptions) => c("GET", "/api/data/reti/network/vpn/status", {}, opts),
  };
}
