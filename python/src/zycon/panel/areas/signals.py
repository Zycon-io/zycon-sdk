"""signals: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Signals(Area):
    ROUTES = {
        "list": ("GET", "/api/data/signals"),
        "create": ("POST", "/api/data/signals"),
        "update": ("PUT", "/api/data/signals/{gid}"),
        "delete": ("DELETE", "/api/data/signals/{gid}"),
        "duplicate": ("POST", "/api/data/signals/{gid}/duplicate"),
        "write": ("POST", "/api/data/signals/{sid}/write"),
        "dependents": ("GET", "/api/data/signals/{key}/dependents"),
        "history": ("GET", "/api/data/signals/{key}/history"),
        "live": ("GET", "/api/data/signals/{key}/live"),
        "bulk": ("POST", "/api/data/signals/bulk"),
        "export": ("GET", "/api/data/signals/export"),
        "import_signals": ("POST", "/api/data/signals/import"),
        "export_readings": ("GET", "/api/data/readings/export"),
    }

    def list(self, **kw):
        """GET /api/data/signals"""
        return self._call("GET", "/api/data/signals", {}, kw)

    def create(self, **kw):
        """POST /api/data/signals"""
        return self._call("POST", "/api/data/signals", {}, kw)

    def update(self, gid, **kw):
        """PUT /api/data/signals/{gid}"""
        return self._call("PUT", "/api/data/signals/{gid}", {"gid": gid}, kw)

    def delete(self, gid, **kw):
        """DELETE /api/data/signals/{gid}"""
        return self._call("DELETE", "/api/data/signals/{gid}", {"gid": gid}, kw)

    def duplicate(self, gid, **kw):
        """POST /api/data/signals/{gid}/duplicate"""
        return self._call("POST", "/api/data/signals/{gid}/duplicate", {"gid": gid}, kw)

    def write(self, sid, **kw):
        """POST /api/data/signals/{sid}/write"""
        return self._call("POST", "/api/data/signals/{sid}/write", {"sid": sid}, kw)

    def dependents(self, key, **kw):
        """GET /api/data/signals/{key}/dependents"""
        return self._call("GET", "/api/data/signals/{key}/dependents", {"key": key}, kw)

    def history(self, key, **kw):
        """GET /api/data/signals/{key}/history"""
        return self._call("GET", "/api/data/signals/{key}/history", {"key": key}, kw)

    def live(self, key, **kw):
        """GET /api/data/signals/{key}/live"""
        return self._call("GET", "/api/data/signals/{key}/live", {"key": key}, kw)

    def bulk(self, **kw):
        """POST /api/data/signals/bulk"""
        return self._call("POST", "/api/data/signals/bulk", {}, kw)

    def export(self, **kw):
        """GET /api/data/signals/export"""
        return self._call("GET", "/api/data/signals/export", {}, kw, raw=True)

    def import_signals(self, **kw):
        """POST /api/data/signals/import"""
        return self._call("POST", "/api/data/signals/import", {}, kw)

    def export_readings(self, **kw):
        """GET /api/data/readings/export"""
        return self._call("GET", "/api/data/readings/export", {}, kw, raw=True)
