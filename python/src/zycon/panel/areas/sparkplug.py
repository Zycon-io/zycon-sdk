"""sparkplug: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Sparkplug(Area):
    ROUTES = {
        "status": ("GET", "/api/data/integrations/sparkplug/status"),
        "config": ("GET", "/api/data/integrations/sparkplug/config"),
        "protocols": ("GET", "/api/data/integrations/sparkplug/protocols"),
        "audit": ("GET", "/api/data/integrations/sparkplug/audit"),
        "points": ("GET", "/api/data/integrations/sparkplug/points"),
        "servers": ("GET", "/api/data/integrations/sparkplug/servers"),
        "test_server": ("POST", "/api/data/integrations/sparkplug/servers/{sid}/test"),
        "reload": ("POST", "/api/data/integrations/sparkplug/reload"),
    }

    def status(self, **kw):
        """GET /api/data/integrations/sparkplug/status"""
        return self._call("GET", "/api/data/integrations/sparkplug/status", {}, kw)

    def config(self, **kw):
        """GET /api/data/integrations/sparkplug/config"""
        return self._call("GET", "/api/data/integrations/sparkplug/config", {}, kw)

    def protocols(self, **kw):
        """GET /api/data/integrations/sparkplug/protocols"""
        return self._call("GET", "/api/data/integrations/sparkplug/protocols", {}, kw)

    def audit(self, **kw):
        """GET /api/data/integrations/sparkplug/audit"""
        return self._call("GET", "/api/data/integrations/sparkplug/audit", {}, kw)

    def points(self, **kw):
        """GET /api/data/integrations/sparkplug/points"""
        return self._call("GET", "/api/data/integrations/sparkplug/points", {}, kw)

    def servers(self, **kw):
        """GET /api/data/integrations/sparkplug/servers"""
        return self._call("GET", "/api/data/integrations/sparkplug/servers", {}, kw)

    def test_server(self, sid, **kw):
        """POST /api/data/integrations/sparkplug/servers/{sid}/test"""
        return self._call("POST", "/api/data/integrations/sparkplug/servers/{sid}/test", {"sid": sid}, kw)

    def reload(self, **kw):
        """POST /api/data/integrations/sparkplug/reload"""
        return self._call("POST", "/api/data/integrations/sparkplug/reload", {}, kw)
