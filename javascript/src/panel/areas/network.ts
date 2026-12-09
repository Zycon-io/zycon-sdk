// network: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit.
import type { CallOptions, Id, PanelCall } from "../call.js";

export const NETWORK_ROUTES = {
  overview: ["GET", "/api/data/reti/overview"],
  status: ["GET", "/api/data/reti/network/status"],
  faults: ["GET", "/api/data/reti/guasti"],
  config: ["GET", "/api/data/reti/network/config"],
  setConfig: ["PUT", "/api/data/reti/network/config"],
  dirty: ["GET", "/api/data/reti/network/dirty"],
  diff: ["GET", "/api/data/reti/network/diff"],
  watchdog: ["GET", "/api/data/reti/network/apply/watchdog"],
  discard: ["POST", "/api/data/reti/network/discard"],
  firewallRules: ["GET", "/api/data/reti/network/firewall/rules"],
  firewallCounters: ["GET", "/api/data/reti/network/firewall/counters"],
  forwardingCounters: ["GET", "/api/data/reti/firewall/counters"],
  conntrack: ["GET", "/api/data/reti/conntrack"],
  diag: ["GET", "/api/data/reti/network/diag"],
  diagAudit: ["GET", "/api/data/reti/network/diag/audit"],
  bandwidth: ["GET", "/api/data/reti/network/diag/bandwidth"],
  neighbors: ["GET", "/api/data/reti/network/diag/neighbors"],
  ping: ["POST", "/api/data/reti/network/diag/ping"],
  traceroute: ["POST", "/api/data/reti/network/diag/traceroute"],
  mtr: ["POST", "/api/data/reti/network/diag/mtr"],
  diagConnections: ["GET", "/api/data/reti/network/diag/connections"],
  diagConntrack: ["GET", "/api/data/reti/network/diag/conntrack"],
  diagDns: ["GET", "/api/data/reti/network/diag/dns"],
  diagFirewall: ["GET", "/api/data/reti/network/diag/firewall"],
  diagNtp: ["GET", "/api/data/reti/network/diag/ntp"],
  diagPortForwarding: ["GET", "/api/data/reti/network/diag/port-forwarding"],
  diagRuleset: ["GET", "/api/data/reti/network/diag/ruleset"],
  diagTraffic: ["GET", "/api/data/reti/network/diag/traffic"],
  diagVpnAudit: ["GET", "/api/data/reti/network/diag/vpn-audit"],
  diagWireguard: ["GET", "/api/data/reti/network/diag/wireguard"],
} as const;

export function network(c: PanelCall) {
  return {
    /** GET /api/data/reti/overview */
    overview: (opts?: CallOptions) => c("GET", "/api/data/reti/overview", {}, opts),
    /** GET /api/data/reti/network/status */
    status: (opts?: CallOptions) => c("GET", "/api/data/reti/network/status", {}, opts),
    /** GET /api/data/reti/guasti */
    faults: (opts?: CallOptions) => c("GET", "/api/data/reti/guasti", {}, opts),
    /** GET /api/data/reti/network/config */
    config: (opts?: CallOptions) => c("GET", "/api/data/reti/network/config", {}, opts),
    /** PUT /api/data/reti/network/config */
    setConfig: (opts?: CallOptions) => c("PUT", "/api/data/reti/network/config", {}, opts),
    /** GET /api/data/reti/network/dirty */
    dirty: (opts?: CallOptions) => c("GET", "/api/data/reti/network/dirty", {}, opts),
    /** GET /api/data/reti/network/diff */
    diff: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diff", {}, opts),
    /** GET /api/data/reti/network/apply/watchdog */
    watchdog: (opts?: CallOptions) => c("GET", "/api/data/reti/network/apply/watchdog", {}, opts),
    /** POST /api/data/reti/network/discard */
    discard: (opts?: CallOptions) => c("POST", "/api/data/reti/network/discard", {}, opts),
    /** GET /api/data/reti/network/firewall/rules */
    firewallRules: (opts?: CallOptions) => c("GET", "/api/data/reti/network/firewall/rules", {}, opts),
    /** GET /api/data/reti/network/firewall/counters */
    firewallCounters: (opts?: CallOptions) => c("GET", "/api/data/reti/network/firewall/counters", {}, opts),
    /** GET /api/data/reti/firewall/counters */
    forwardingCounters: (opts?: CallOptions) => c("GET", "/api/data/reti/firewall/counters", {}, opts),
    /** GET /api/data/reti/conntrack */
    conntrack: (opts?: CallOptions) => c("GET", "/api/data/reti/conntrack", {}, opts),
    /** GET /api/data/reti/network/diag */
    diag: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag", {}, opts),
    /** GET /api/data/reti/network/diag/audit */
    diagAudit: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/audit", {}, opts),
    /** GET /api/data/reti/network/diag/bandwidth */
    bandwidth: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/bandwidth", {}, opts),
    /** GET /api/data/reti/network/diag/neighbors */
    neighbors: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/neighbors", {}, opts),
    /** POST /api/data/reti/network/diag/ping */
    ping: (opts?: CallOptions) => c("POST", "/api/data/reti/network/diag/ping", {}, opts),
    /** POST /api/data/reti/network/diag/traceroute */
    traceroute: (opts?: CallOptions) => c("POST", "/api/data/reti/network/diag/traceroute", {}, opts),
    /** POST /api/data/reti/network/diag/mtr */
    mtr: (opts?: CallOptions) => c("POST", "/api/data/reti/network/diag/mtr", {}, opts),
    /** GET /api/data/reti/network/diag/connections */
    diagConnections: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/connections", {}, opts),
    /** GET /api/data/reti/network/diag/conntrack */
    diagConntrack: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/conntrack", {}, opts),
    /** GET /api/data/reti/network/diag/dns */
    diagDns: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/dns", {}, opts),
    /** GET /api/data/reti/network/diag/firewall */
    diagFirewall: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/firewall", {}, opts),
    /** GET /api/data/reti/network/diag/ntp */
    diagNtp: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/ntp", {}, opts),
    /** GET /api/data/reti/network/diag/port-forwarding */
    diagPortForwarding: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/port-forwarding", {}, opts),
    /** GET /api/data/reti/network/diag/ruleset */
    diagRuleset: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/ruleset", {}, opts),
    /** GET /api/data/reti/network/diag/traffic */
    diagTraffic: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/traffic", {}, opts),
    /** GET /api/data/reti/network/diag/vpn-audit */
    diagVpnAudit: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/vpn-audit", {}, opts),
    /** GET /api/data/reti/network/diag/wireguard */
    diagWireguard: (opts?: CallOptions) => c("GET", "/api/data/reti/network/diag/wireguard", {}, opts),
  };
}
