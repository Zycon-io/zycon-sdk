"""settings: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Settings(Area):
    ROUTES = {
        "get": ("GET", "/api/data/settings/{scope}"),
        "set": ("PUT", "/api/data/settings/{scope}"),
    }

    def get(self, scope, **kw):
        """GET /api/data/settings/{scope}"""
        return self._call("GET", "/api/data/settings/{scope}", {"scope": scope}, kw)

    def set(self, scope, **kw):
        """PUT /api/data/settings/{scope}"""
        return self._call("PUT", "/api/data/settings/{scope}", {"scope": scope}, kw)
