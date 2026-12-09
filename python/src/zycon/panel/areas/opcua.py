"""opcua: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Opcua(Area):
    ROUTES = {
        "status": ("GET", "/api/data/reti/opcua/status"),
        "config": ("GET", "/api/data/reti/opcua/config"),
        "protocols": ("GET", "/api/data/reti/opcua/protocols"),
        "audit": ("GET", "/api/data/reti/opcua/audit"),
        "points": ("GET", "/api/data/reti/opcua/points"),
        "create_point": ("POST", "/api/data/reti/opcua/points"),
        "update_point": ("PUT", "/api/data/reti/opcua/points/{pid}"),
        "delete_point": ("DELETE", "/api/data/reti/opcua/points/{pid}"),
        "servers": ("GET", "/api/data/reti/opcua/servers"),
        "test_server": ("POST", "/api/data/reti/opcua/servers/{sid}/test"),
        "reload": ("POST", "/api/data/reti/opcua/reload"),
    }

    def status(self, **kw):
        """GET /api/data/reti/opcua/status"""
        return self._call("GET", "/api/data/reti/opcua/status", {}, kw)

    def config(self, **kw):
        """GET /api/data/reti/opcua/config"""
        return self._call("GET", "/api/data/reti/opcua/config", {}, kw)

    def protocols(self, **kw):
        """GET /api/data/reti/opcua/protocols"""
        return self._call("GET", "/api/data/reti/opcua/protocols", {}, kw)

    def audit(self, **kw):
        """GET /api/data/reti/opcua/audit"""
        return self._call("GET", "/api/data/reti/opcua/audit", {}, kw)

    def points(self, **kw):
        """GET /api/data/reti/opcua/points"""
        return self._call("GET", "/api/data/reti/opcua/points", {}, kw)

    def create_point(self, **kw):
        """POST /api/data/reti/opcua/points"""
        return self._call("POST", "/api/data/reti/opcua/points", {}, kw)

    def update_point(self, pid, **kw):
        """PUT /api/data/reti/opcua/points/{pid}"""
        return self._call("PUT", "/api/data/reti/opcua/points/{pid}", {"pid": pid}, kw)

    def delete_point(self, pid, **kw):
        """DELETE /api/data/reti/opcua/points/{pid}"""
        return self._call("DELETE", "/api/data/reti/opcua/points/{pid}", {"pid": pid}, kw)

    def servers(self, **kw):
        """GET /api/data/reti/opcua/servers"""
        return self._call("GET", "/api/data/reti/opcua/servers", {}, kw)

    def test_server(self, sid, **kw):
        """POST /api/data/reti/opcua/servers/{sid}/test"""
        return self._call("POST", "/api/data/reti/opcua/servers/{sid}/test", {"sid": sid}, kw)

    def reload(self, **kw):
        """POST /api/data/reti/opcua/reload"""
        return self._call("POST", "/api/data/reti/opcua/reload", {}, kw)
