"""users: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Users(Area):
    ROUTES = {
        "audit": ("GET", "/api/auth/audit"),
        "roles": ("GET", "/api/auth/roles"),
        "list": ("GET", "/api/auth/users"),
    }

    def audit(self, **kw):
        """GET /api/auth/audit"""
        return self._call("GET", "/api/auth/audit", {}, kw)

    def roles(self, **kw):
        """GET /api/auth/roles"""
        return self._call("GET", "/api/auth/roles", {}, kw)

    def list(self, **kw):
        """GET /api/auth/users"""
        return self._call("GET", "/api/auth/users", {}, kw)
