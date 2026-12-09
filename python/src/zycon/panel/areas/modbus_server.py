"""modbus_server: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class ModbusServer(Area):
    ROUTES = {
        "status": ("GET", "/api/data/integrations/modbus-server/status"),
        "config": ("GET", "/api/data/integrations/modbus-server/config"),
        "protocols": ("GET", "/api/data/integrations/modbus-server/protocols"),
        "audit": ("GET", "/api/data/integrations/modbus-server/audit"),
        "points": ("GET", "/api/data/integrations/modbus-server/points"),
        "create_point": ("POST", "/api/data/integrations/modbus-server/points"),
        "update_point": ("PUT", "/api/data/integrations/modbus-server/points/{pid}"),
        "delete_point": ("DELETE", "/api/data/integrations/modbus-server/points/{pid}"),
        "servers": ("GET", "/api/data/integrations/modbus-server/servers"),
        "test_server": ("POST", "/api/data/integrations/modbus-server/servers/{sid}/test"),
        "reload": ("POST", "/api/data/integrations/modbus-server/reload"),
    }

    def status(self, **kw):
        """GET /api/data/integrations/modbus-server/status"""
        return self._call("GET", "/api/data/integrations/modbus-server/status", {}, kw)

    def config(self, **kw):
        """GET /api/data/integrations/modbus-server/config"""
        return self._call("GET", "/api/data/integrations/modbus-server/config", {}, kw)

    def protocols(self, **kw):
        """GET /api/data/integrations/modbus-server/protocols"""
        return self._call("GET", "/api/data/integrations/modbus-server/protocols", {}, kw)

    def audit(self, **kw):
        """GET /api/data/integrations/modbus-server/audit"""
        return self._call("GET", "/api/data/integrations/modbus-server/audit", {}, kw)

    def points(self, **kw):
        """GET /api/data/integrations/modbus-server/points"""
        return self._call("GET", "/api/data/integrations/modbus-server/points", {}, kw)

    def create_point(self, **kw):
        """POST /api/data/integrations/modbus-server/points"""
        return self._call("POST", "/api/data/integrations/modbus-server/points", {}, kw)

    def update_point(self, pid, **kw):
        """PUT /api/data/integrations/modbus-server/points/{pid}"""
        return self._call("PUT", "/api/data/integrations/modbus-server/points/{pid}", {"pid": pid}, kw)

    def delete_point(self, pid, **kw):
        """DELETE /api/data/integrations/modbus-server/points/{pid}"""
        return self._call("DELETE", "/api/data/integrations/modbus-server/points/{pid}", {"pid": pid}, kw)

    def servers(self, **kw):
        """GET /api/data/integrations/modbus-server/servers"""
        return self._call("GET", "/api/data/integrations/modbus-server/servers", {}, kw)

    def test_server(self, sid, **kw):
        """POST /api/data/integrations/modbus-server/servers/{sid}/test"""
        return self._call("POST", "/api/data/integrations/modbus-server/servers/{sid}/test", {"sid": sid}, kw)

    def reload(self, **kw):
        """POST /api/data/integrations/modbus-server/reload"""
        return self._call("POST", "/api/data/integrations/modbus-server/reload", {}, kw)
