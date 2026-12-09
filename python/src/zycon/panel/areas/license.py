"""license: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class License(Area):
    ROUTES = {
        "get": ("GET", "/api/data/license"),
        "identity": ("GET", "/api/data/license/identity"),
        "install": ("POST", "/api/data/license"),
    }

    def get(self, **kw):
        """GET /api/data/license"""
        return self._call("GET", "/api/data/license", {}, kw)

    def identity(self, **kw):
        """GET /api/data/license/identity"""
        return self._call("GET", "/api/data/license/identity", {}, kw)

    def install(self, **kw):
        """POST /api/data/license"""
        return self._call("POST", "/api/data/license", {}, kw)
