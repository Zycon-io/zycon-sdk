"""counters: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Counters(Area):
    ROUTES = {
        "list": ("GET", "/api/data/counters"),
        "create": ("POST", "/api/data/counters"),
        "get": ("GET", "/api/data/counters/{name}"),
        "update": ("PUT", "/api/data/counters/{name}"),
        "delete": ("DELETE", "/api/data/counters/{name}"),
        "duplicate": ("POST", "/api/data/counters/{name}/duplicate"),
        "reset": ("POST", "/api/data/counters/{name}/reset"),
        "reset_delta": ("POST", "/api/data/counters/{name}/reset-delta"),
        "reset_log": ("GET", "/api/data/counters/{name}/reset-log"),
        "set_baseline": ("POST", "/api/data/counters/{name}/set-baseline"),
        "set_value": ("POST", "/api/data/counters/{name}/set-value"),
    }

    def list(self, **kw):
        """GET /api/data/counters"""
        return self._call("GET", "/api/data/counters", {}, kw)

    def create(self, **kw):
        """POST /api/data/counters"""
        return self._call("POST", "/api/data/counters", {}, kw)

    def get(self, name, **kw):
        """GET /api/data/counters/{name}"""
        return self._call("GET", "/api/data/counters/{name}", {"name": name}, kw)

    def update(self, name, **kw):
        """PUT /api/data/counters/{name}"""
        return self._call("PUT", "/api/data/counters/{name}", {"name": name}, kw)

    def delete(self, name, **kw):
        """DELETE /api/data/counters/{name}"""
        return self._call("DELETE", "/api/data/counters/{name}", {"name": name}, kw)

    def duplicate(self, name, **kw):
        """POST /api/data/counters/{name}/duplicate"""
        return self._call("POST", "/api/data/counters/{name}/duplicate", {"name": name}, kw)

    def reset(self, name, **kw):
        """POST /api/data/counters/{name}/reset"""
        return self._call("POST", "/api/data/counters/{name}/reset", {"name": name}, kw)

    def reset_delta(self, name, **kw):
        """POST /api/data/counters/{name}/reset-delta"""
        return self._call("POST", "/api/data/counters/{name}/reset-delta", {"name": name}, kw)

    def reset_log(self, name, **kw):
        """GET /api/data/counters/{name}/reset-log"""
        return self._call("GET", "/api/data/counters/{name}/reset-log", {"name": name}, kw)

    def set_baseline(self, name, **kw):
        """POST /api/data/counters/{name}/set-baseline"""
        return self._call("POST", "/api/data/counters/{name}/set-baseline", {"name": name}, kw)

    def set_value(self, name, **kw):
        """POST /api/data/counters/{name}/set-value"""
        return self._call("POST", "/api/data/counters/{name}/set-value", {"name": name}, kw)
