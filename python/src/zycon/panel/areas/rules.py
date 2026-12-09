"""rules: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Rules(Area):
    ROUTES = {
        "list": ("GET", "/api/data/rules"),
        "create": ("POST", "/api/data/rules"),
        "update": ("PUT", "/api/data/rules/{rid}"),
        "delete": ("DELETE", "/api/data/rules/{rid}"),
        "duplicate": ("POST", "/api/data/rules/{rid}/duplicate"),
        "bulk": ("POST", "/api/data/rules/bulk"),
        "diagnostics": ("GET", "/api/data/rules/diagnostics"),
        "precision": ("GET", "/api/data/rules/precision"),
        "preview": ("POST", "/api/data/rules/preview"),
        "simulate": ("POST", "/api/data/rules/simulate"),
        "templates": ("GET", "/api/data/rules/templates"),
        "rul": ("GET", "/api/data/rul"),
    }

    def list(self, **kw):
        """GET /api/data/rules"""
        return self._call("GET", "/api/data/rules", {}, kw)

    def create(self, **kw):
        """POST /api/data/rules"""
        return self._call("POST", "/api/data/rules", {}, kw)

    def update(self, rid, **kw):
        """PUT /api/data/rules/{rid}"""
        return self._call("PUT", "/api/data/rules/{rid}", {"rid": rid}, kw)

    def delete(self, rid, **kw):
        """DELETE /api/data/rules/{rid}"""
        return self._call("DELETE", "/api/data/rules/{rid}", {"rid": rid}, kw)

    def duplicate(self, rid, **kw):
        """POST /api/data/rules/{rid}/duplicate"""
        return self._call("POST", "/api/data/rules/{rid}/duplicate", {"rid": rid}, kw)

    def bulk(self, **kw):
        """POST /api/data/rules/bulk"""
        return self._call("POST", "/api/data/rules/bulk", {}, kw)

    def diagnostics(self, **kw):
        """GET /api/data/rules/diagnostics"""
        return self._call("GET", "/api/data/rules/diagnostics", {}, kw)

    def precision(self, **kw):
        """GET /api/data/rules/precision"""
        return self._call("GET", "/api/data/rules/precision", {}, kw)

    def preview(self, **kw):
        """POST /api/data/rules/preview"""
        return self._call("POST", "/api/data/rules/preview", {}, kw)

    def simulate(self, **kw):
        """POST /api/data/rules/simulate"""
        return self._call("POST", "/api/data/rules/simulate", {}, kw)

    def templates(self, **kw):
        """GET /api/data/rules/templates"""
        return self._call("GET", "/api/data/rules/templates", {}, kw)

    def rul(self, **kw):
        """GET /api/data/rul"""
        return self._call("GET", "/api/data/rul", {}, kw)
