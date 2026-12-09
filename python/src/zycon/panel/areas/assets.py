"""assets: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Assets(Area):
    ROUTES = {
        "list": ("GET", "/api/data/assets"),
        "create": ("POST", "/api/data/assets"),
        "get": ("GET", "/api/data/assets/{aid}"),
        "update": ("PUT", "/api/data/assets/{aid}"),
        "delete": ("DELETE", "/api/data/assets/{aid}"),
    }

    def list(self, **kw):
        """GET /api/data/assets"""
        return self._call("GET", "/api/data/assets", {}, kw)

    def create(self, **kw):
        """POST /api/data/assets"""
        return self._call("POST", "/api/data/assets", {}, kw)

    def get(self, aid, **kw):
        """GET /api/data/assets/{aid}"""
        return self._call("GET", "/api/data/assets/{aid}", {"aid": aid}, kw)

    def update(self, aid, **kw):
        """PUT /api/data/assets/{aid}"""
        return self._call("PUT", "/api/data/assets/{aid}", {"aid": aid}, kw)

    def delete(self, aid, **kw):
        """DELETE /api/data/assets/{aid}"""
        return self._call("DELETE", "/api/data/assets/{aid}", {"aid": aid}, kw)
