"""network: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Network(Area):
    ROUTES = {
        "overview": ("GET", "/api/data/reti/overview"),
        "status": ("GET", "/api/data/reti/network/status"),
        "faults": ("GET", "/api/data/reti/guasti"),
        "config": ("GET", "/api/data/reti/network/config"),
        "set_config": ("PUT", "/api/data/reti/network/config"),
        "dirty": ("GET", "/api/data/reti/network/dirty"),
        "diff": ("GET", "/api/data/reti/network/diff"),
        "watchdog": ("GET", "/api/data/reti/network/apply/watchdog"),
        "discard": ("POST", "/api/data/reti/network/discard"),
        "firewall_rules": ("GET", "/api/data/reti/network/firewall/rules"),
        "firewall_counters": ("GET", "/api/data/reti/network/firewall/counters"),
        "forwarding_counters": ("GET", "/api/data/reti/firewall/counters"),
        "conntrack": ("GET", "/api/data/reti/conntrack"),
        "diag": ("GET", "/api/data/reti/network/diag"),
        "diag_audit": ("GET", "/api/data/reti/network/diag/audit"),
        "bandwidth": ("GET", "/api/data/reti/network/diag/bandwidth"),
        "neighbors": ("GET", "/api/data/reti/network/diag/neighbors"),
        "ping": ("POST", "/api/data/reti/network/diag/ping"),
        "traceroute": ("POST", "/api/data/reti/network/diag/traceroute"),
        "mtr": ("POST", "/api/data/reti/network/diag/mtr"),
        "diag_connections": ("GET", "/api/data/reti/network/diag/connections"),
        "diag_conntrack": ("GET", "/api/data/reti/network/diag/conntrack"),
        "diag_dns": ("GET", "/api/data/reti/network/diag/dns"),
        "diag_firewall": ("GET", "/api/data/reti/network/diag/firewall"),
        "diag_ntp": ("GET", "/api/data/reti/network/diag/ntp"),
        "diag_port_forwarding": ("GET", "/api/data/reti/network/diag/port-forwarding"),
        "diag_ruleset": ("GET", "/api/data/reti/network/diag/ruleset"),
        "diag_traffic": ("GET", "/api/data/reti/network/diag/traffic"),
        "diag_vpn_audit": ("GET", "/api/data/reti/network/diag/vpn-audit"),
        "diag_wireguard": ("GET", "/api/data/reti/network/diag/wireguard"),
    }

    def overview(self, **kw):
        """GET /api/data/reti/overview"""
        return self._call("GET", "/api/data/reti/overview", {}, kw)

    def status(self, **kw):
        """GET /api/data/reti/network/status"""
        return self._call("GET", "/api/data/reti/network/status", {}, kw)

    def faults(self, **kw):
        """GET /api/data/reti/guasti"""
        return self._call("GET", "/api/data/reti/guasti", {}, kw)

    def config(self, **kw):
        """GET /api/data/reti/network/config"""
        return self._call("GET", "/api/data/reti/network/config", {}, kw)

    def set_config(self, **kw):
        """PUT /api/data/reti/network/config"""
        return self._call("PUT", "/api/data/reti/network/config", {}, kw)

    def dirty(self, **kw):
        """GET /api/data/reti/network/dirty"""
        return self._call("GET", "/api/data/reti/network/dirty", {}, kw)

    def diff(self, **kw):
        """GET /api/data/reti/network/diff"""
        return self._call("GET", "/api/data/reti/network/diff", {}, kw)

    def watchdog(self, **kw):
        """GET /api/data/reti/network/apply/watchdog"""
        return self._call("GET", "/api/data/reti/network/apply/watchdog", {}, kw)

    def discard(self, **kw):
        """POST /api/data/reti/network/discard"""
        return self._call("POST", "/api/data/reti/network/discard", {}, kw)

    def firewall_rules(self, **kw):
        """GET /api/data/reti/network/firewall/rules"""
        return self._call("GET", "/api/data/reti/network/firewall/rules", {}, kw)

    def firewall_counters(self, **kw):
        """GET /api/data/reti/network/firewall/counters"""
        return self._call("GET", "/api/data/reti/network/firewall/counters", {}, kw)

    def forwarding_counters(self, **kw):
        """GET /api/data/reti/firewall/counters"""
        return self._call("GET", "/api/data/reti/firewall/counters", {}, kw)

    def conntrack(self, **kw):
        """GET /api/data/reti/conntrack"""
        return self._call("GET", "/api/data/reti/conntrack", {}, kw)

    def diag(self, **kw):
        """GET /api/data/reti/network/diag"""
        return self._call("GET", "/api/data/reti/network/diag", {}, kw)

    def diag_audit(self, **kw):
        """GET /api/data/reti/network/diag/audit"""
        return self._call("GET", "/api/data/reti/network/diag/audit", {}, kw)

    def bandwidth(self, **kw):
        """GET /api/data/reti/network/diag/bandwidth"""
        return self._call("GET", "/api/data/reti/network/diag/bandwidth", {}, kw)

    def neighbors(self, **kw):
        """GET /api/data/reti/network/diag/neighbors"""
        return self._call("GET", "/api/data/reti/network/diag/neighbors", {}, kw)

    def ping(self, **kw):
        """POST /api/data/reti/network/diag/ping"""
        return self._call("POST", "/api/data/reti/network/diag/ping", {}, kw)

    def traceroute(self, **kw):
        """POST /api/data/reti/network/diag/traceroute"""
        return self._call("POST", "/api/data/reti/network/diag/traceroute", {}, kw)

    def mtr(self, **kw):
        """POST /api/data/reti/network/diag/mtr"""
        return self._call("POST", "/api/data/reti/network/diag/mtr", {}, kw)

    def diag_connections(self, **kw):
        """GET /api/data/reti/network/diag/connections"""
        return self._call("GET", "/api/data/reti/network/diag/connections", {}, kw)

    def diag_conntrack(self, **kw):
        """GET /api/data/reti/network/diag/conntrack"""
        return self._call("GET", "/api/data/reti/network/diag/conntrack", {}, kw)

    def diag_dns(self, **kw):
        """GET /api/data/reti/network/diag/dns"""
        return self._call("GET", "/api/data/reti/network/diag/dns", {}, kw)

    def diag_firewall(self, **kw):
        """GET /api/data/reti/network/diag/firewall"""
        return self._call("GET", "/api/data/reti/network/diag/firewall", {}, kw)

    def diag_ntp(self, **kw):
        """GET /api/data/reti/network/diag/ntp"""
        return self._call("GET", "/api/data/reti/network/diag/ntp", {}, kw)

    def diag_port_forwarding(self, **kw):
        """GET /api/data/reti/network/diag/port-forwarding"""
        return self._call("GET", "/api/data/reti/network/diag/port-forwarding", {}, kw)

    def diag_ruleset(self, **kw):
        """GET /api/data/reti/network/diag/ruleset"""
        return self._call("GET", "/api/data/reti/network/diag/ruleset", {}, kw)

    def diag_traffic(self, **kw):
        """GET /api/data/reti/network/diag/traffic"""
        return self._call("GET", "/api/data/reti/network/diag/traffic", {}, kw)

    def diag_vpn_audit(self, **kw):
        """GET /api/data/reti/network/diag/vpn-audit"""
        return self._call("GET", "/api/data/reti/network/diag/vpn-audit", {}, kw)

    def diag_wireguard(self, **kw):
        """GET /api/data/reti/network/diag/wireguard"""
        return self._call("GET", "/api/data/reti/network/diag/wireguard", {}, kw)
