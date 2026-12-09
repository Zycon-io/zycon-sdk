"""plugin: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Plugin(Area):
    ROUTES = {
        "status": ("GET", "/api/data/plugin/stato"),
        "config": ("GET", "/api/data/plugin/config"),
        "writable": ("GET", "/api/data/plugin/scrivibile"),
        "service": ("GET", "/api/data/plugin/servizio"),
    }

    def status(self, **kw):
        """GET /api/data/plugin/stato"""
        return self._call("GET", "/api/data/plugin/stato", {}, kw)

    def config(self, **kw):
        """GET /api/data/plugin/config"""
        return self._call("GET", "/api/data/plugin/config", {}, kw)

    def writable(self, **kw):
        """GET /api/data/plugin/scrivibile"""
        return self._call("GET", "/api/data/plugin/scrivibile", {}, kw)

    def service(self, **kw):
        """GET /api/data/plugin/servizio"""
        return self._call("GET", "/api/data/plugin/servizio", {}, kw)
