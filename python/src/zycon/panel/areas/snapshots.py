"""snapshots: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Snapshots(Area):
    ROUTES = {
        "list": ("GET", "/api/data/integrations/istantanee"),
        "create": ("POST", "/api/data/integrations/istantanee"),
        "preview": ("POST", "/api/data/integrations/istantanee/anteprima"),
        "usage": ("GET", "/api/data/integrations/istantanee/uso"),
        "get": ("GET", "/api/data/integrations/istantanee/{pid}"),
        "update": ("PUT", "/api/data/integrations/istantanee/{pid}"),
        "delete": ("DELETE", "/api/data/integrations/istantanee/{pid}"),
        "enable": ("POST", "/api/data/integrations/istantanee/{pid}/accendi"),
        "disable": ("POST", "/api/data/integrations/istantanee/{pid}/spegni"),
        "last": ("GET", "/api/data/integrations/istantanee/{pid}/ultimo"),
        "routes": ("GET", "/api/data/integrations/istantanee/{pid}/dove-va"),
        "set_routes": ("PUT", "/api/data/integrations/istantanee/{pid}/dove-va"),
    }

    def list(self, **kw):
        """GET /api/data/integrations/istantanee"""
        return self._call("GET", "/api/data/integrations/istantanee", {}, kw)

    def create(self, **kw):
        """POST /api/data/integrations/istantanee"""
        return self._call("POST", "/api/data/integrations/istantanee", {}, kw)

    def preview(self, **kw):
        """POST /api/data/integrations/istantanee/anteprima"""
        return self._call("POST", "/api/data/integrations/istantanee/anteprima", {}, kw)

    def usage(self, **kw):
        """GET /api/data/integrations/istantanee/uso"""
        return self._call("GET", "/api/data/integrations/istantanee/uso", {}, kw)

    def get(self, pid, **kw):
        """GET /api/data/integrations/istantanee/{pid}"""
        return self._call("GET", "/api/data/integrations/istantanee/{pid}", {"pid": pid}, kw)

    def update(self, pid, **kw):
        """PUT /api/data/integrations/istantanee/{pid}"""
        return self._call("PUT", "/api/data/integrations/istantanee/{pid}", {"pid": pid}, kw)

    def delete(self, pid, **kw):
        """DELETE /api/data/integrations/istantanee/{pid}"""
        return self._call("DELETE", "/api/data/integrations/istantanee/{pid}", {"pid": pid}, kw)

    def enable(self, pid, **kw):
        """POST /api/data/integrations/istantanee/{pid}/accendi"""
        return self._call("POST", "/api/data/integrations/istantanee/{pid}/accendi", {"pid": pid}, kw)

    def disable(self, pid, **kw):
        """POST /api/data/integrations/istantanee/{pid}/spegni"""
        return self._call("POST", "/api/data/integrations/istantanee/{pid}/spegni", {"pid": pid}, kw)

    def last(self, pid, **kw):
        """GET /api/data/integrations/istantanee/{pid}/ultimo"""
        return self._call("GET", "/api/data/integrations/istantanee/{pid}/ultimo", {"pid": pid}, kw)

    def routes(self, pid, **kw):
        """GET /api/data/integrations/istantanee/{pid}/dove-va"""
        return self._call("GET", "/api/data/integrations/istantanee/{pid}/dove-va", {"pid": pid}, kw)

    def set_routes(self, pid, **kw):
        """PUT /api/data/integrations/istantanee/{pid}/dove-va"""
        return self._call("PUT", "/api/data/integrations/istantanee/{pid}/dove-va", {"pid": pid}, kw)
