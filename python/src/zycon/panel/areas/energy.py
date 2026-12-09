"""energy: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Energy(Area):
    ROUTES = {
        "demand_series": ("GET", "/api/data/energia/demand-series"),
        "heatmap": ("GET", "/api/data/energia/heatmap"),
        "history": ("GET", "/api/data/energia/history"),
        "integrated": ("GET", "/api/data/energia/integrated"),
        "kpis": ("GET", "/api/data/energia/kpis"),
        "periodic_summary": ("GET", "/api/data/energia/periodic-summary"),
        "pf_diagnostics": ("GET", "/api/data/energia/pf-diagnostics"),
        "time_slots": ("GET", "/api/data/energia/time-slots"),
        "record": ("GET", "/api/data/energia/record"),
        "set_record": ("PUT", "/api/data/energia/record"),
        "delete_record": ("DELETE", "/api/data/energia/record"),
        "quality_compliance": ("GET", "/api/data/energia/quality/compliance"),
        "quality_harmonics": ("GET", "/api/data/energia/quality/harmonics"),
        "quality_insights": ("GET", "/api/data/energia/quality/insights"),
        "quality_overview": ("GET", "/api/data/energia/quality/overview"),
        "quality_score": ("GET", "/api/data/energia/quality/score"),
        "quality_thd_trend": ("GET", "/api/data/energia/quality/thd-trend"),
        "quality_thresholds": ("GET", "/api/data/energia/quality/thresholds"),
        "set_quality_thresholds": ("PUT", "/api/data/energia/quality/thresholds"),
        "quality_unbalance_losses": ("GET", "/api/data/energia/quality/unbalance-losses"),
        "quality_unbalance_voltage": ("GET", "/api/data/energia/quality/unbalance-voltage"),
        "live": ("GET", "/api/data/energia/live"),
    }

    def demand_series(self, **kw):
        """GET /api/data/energia/demand-series"""
        return self._call("GET", "/api/data/energia/demand-series", {}, kw)

    def heatmap(self, **kw):
        """GET /api/data/energia/heatmap"""
        return self._call("GET", "/api/data/energia/heatmap", {}, kw)

    def history(self, **kw):
        """GET /api/data/energia/history"""
        return self._call("GET", "/api/data/energia/history", {}, kw)

    def integrated(self, **kw):
        """GET /api/data/energia/integrated"""
        return self._call("GET", "/api/data/energia/integrated", {}, kw)

    def kpis(self, **kw):
        """GET /api/data/energia/kpis"""
        return self._call("GET", "/api/data/energia/kpis", {}, kw)

    def periodic_summary(self, **kw):
        """GET /api/data/energia/periodic-summary"""
        return self._call("GET", "/api/data/energia/periodic-summary", {}, kw)

    def pf_diagnostics(self, **kw):
        """GET /api/data/energia/pf-diagnostics"""
        return self._call("GET", "/api/data/energia/pf-diagnostics", {}, kw)

    def time_slots(self, **kw):
        """GET /api/data/energia/time-slots"""
        return self._call("GET", "/api/data/energia/time-slots", {}, kw)

    def record(self, **kw):
        """GET /api/data/energia/record"""
        return self._call("GET", "/api/data/energia/record", {}, kw)

    def set_record(self, **kw):
        """PUT /api/data/energia/record"""
        return self._call("PUT", "/api/data/energia/record", {}, kw)

    def delete_record(self, **kw):
        """DELETE /api/data/energia/record"""
        return self._call("DELETE", "/api/data/energia/record", {}, kw)

    def quality_compliance(self, **kw):
        """GET /api/data/energia/quality/compliance"""
        return self._call("GET", "/api/data/energia/quality/compliance", {}, kw)

    def quality_harmonics(self, **kw):
        """GET /api/data/energia/quality/harmonics"""
        return self._call("GET", "/api/data/energia/quality/harmonics", {}, kw)

    def quality_insights(self, **kw):
        """GET /api/data/energia/quality/insights"""
        return self._call("GET", "/api/data/energia/quality/insights", {}, kw)

    def quality_overview(self, **kw):
        """GET /api/data/energia/quality/overview"""
        return self._call("GET", "/api/data/energia/quality/overview", {}, kw)

    def quality_score(self, **kw):
        """GET /api/data/energia/quality/score"""
        return self._call("GET", "/api/data/energia/quality/score", {}, kw)

    def quality_thd_trend(self, **kw):
        """GET /api/data/energia/quality/thd-trend"""
        return self._call("GET", "/api/data/energia/quality/thd-trend", {}, kw)

    def quality_thresholds(self, **kw):
        """GET /api/data/energia/quality/thresholds"""
        return self._call("GET", "/api/data/energia/quality/thresholds", {}, kw)

    def set_quality_thresholds(self, **kw):
        """PUT /api/data/energia/quality/thresholds"""
        return self._call("PUT", "/api/data/energia/quality/thresholds", {}, kw)

    def quality_unbalance_losses(self, **kw):
        """GET /api/data/energia/quality/unbalance-losses"""
        return self._call("GET", "/api/data/energia/quality/unbalance-losses", {}, kw)

    def quality_unbalance_voltage(self, **kw):
        """GET /api/data/energia/quality/unbalance-voltage"""
        return self._call("GET", "/api/data/energia/quality/unbalance-voltage", {}, kw)

    def live(self, **kw):
        """GET /api/data/energia/live"""
        return self._call("GET", "/api/data/energia/live", {}, kw)
