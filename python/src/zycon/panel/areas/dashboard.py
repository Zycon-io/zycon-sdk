"""dashboard: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Dashboard(Area):
    ROUTES = {
        "analyses": ("GET", "/api/data/analisi/saved"),
        "save_analyses": ("PUT", "/api/data/analisi/saved"),
        "dashboard_presets": ("GET", "/api/data/presets/dashboards"),
        "source_presets": ("GET", "/api/data/presets/sources"),
        "summary": ("GET", "/api/data/report/summary"),
        "summary_csv": ("GET", "/api/data/report/summary.csv"),
    }

    def analyses(self, **kw):
        """GET /api/data/analisi/saved"""
        return self._call("GET", "/api/data/analisi/saved", {}, kw)

    def save_analyses(self, **kw):
        """PUT /api/data/analisi/saved"""
        return self._call("PUT", "/api/data/analisi/saved", {}, kw)

    def dashboard_presets(self, **kw):
        """GET /api/data/presets/dashboards"""
        return self._call("GET", "/api/data/presets/dashboards", {}, kw)

    def source_presets(self, **kw):
        """GET /api/data/presets/sources"""
        return self._call("GET", "/api/data/presets/sources", {}, kw)

    def summary(self, **kw):
        """GET /api/data/report/summary"""
        return self._call("GET", "/api/data/report/summary", {}, kw)

    def summary_csv(self, **kw):
        """GET /api/data/report/summary.csv"""
        return self._call("GET", "/api/data/report/summary.csv", {}, kw, raw=True)
