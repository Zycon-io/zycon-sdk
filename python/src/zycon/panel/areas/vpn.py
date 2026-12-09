"""vpn: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Vpn(Area):
    ROUTES = {
        "status": ("GET", "/api/data/reti/vpn/status"),
        "peers": ("GET", "/api/data/reti/vpn/peers"),
        "config": ("GET", "/api/data/reti/vpn/config"),
        "tunnels": ("GET", "/api/data/reti/network/vpn/tunnels"),
        "tunnels_status": ("GET", "/api/data/reti/network/vpn/status"),
    }

    def status(self, **kw):
        """GET /api/data/reti/vpn/status"""
        return self._call("GET", "/api/data/reti/vpn/status", {}, kw)

    def peers(self, **kw):
        """GET /api/data/reti/vpn/peers"""
        return self._call("GET", "/api/data/reti/vpn/peers", {}, kw)

    def config(self, **kw):
        """GET /api/data/reti/vpn/config"""
        return self._call("GET", "/api/data/reti/vpn/config", {}, kw)

    def tunnels(self, **kw):
        """GET /api/data/reti/network/vpn/tunnels"""
        return self._call("GET", "/api/data/reti/network/vpn/tunnels", {}, kw)

    def tunnels_status(self, **kw):
        """GET /api/data/reti/network/vpn/status"""
        return self._call("GET", "/api/data/reti/network/vpn/status", {}, kw)
