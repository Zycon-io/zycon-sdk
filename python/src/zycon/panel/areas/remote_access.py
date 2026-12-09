"""remote_access: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class RemoteAccess(Area):
    ROUTES = {
        "status": ("GET", "/api/data/reti/tunnel/status"),
        "tunnels": ("GET", "/api/data/reti/tunnels"),
    }

    def status(self, **kw):
        """GET /api/data/reti/tunnel/status"""
        return self._call("GET", "/api/data/reti/tunnel/status", {}, kw)

    def tunnels(self, **kw):
        """GET /api/data/reti/tunnels"""
        return self._call("GET", "/api/data/reti/tunnels", {}, kw)
