"""fleet: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Fleet(Area):
    ROUTES = {
        "energy": ("GET", "/api/data/fleet/energy"),
        "energy_heatmap": ("GET", "/api/data/fleet/energy/heatmap"),
        "energy_integrated": ("GET", "/api/data/fleet/energy/integrated"),
        "energy_quality": ("GET", "/api/data/fleet/energy/quality"),
        "energy_ranking": ("GET", "/api/data/fleet/energy/ranking"),
        "energy_summary": ("GET", "/api/data/fleet/energy/summary"),
        "energy_time_slots": ("GET", "/api/data/fleet/energy/time-slots"),
        "members": ("GET", "/api/data/fleet/members"),
        "overview": ("GET", "/api/data/fleet/overview"),
        "realtime": ("GET", "/api/data/fleet/realtime"),
        "topology": ("GET", "/api/data/fleet/topology"),
    }

    def energy(self, **kw):
        """GET /api/data/fleet/energy"""
        return self._call("GET", "/api/data/fleet/energy", {}, kw)

    def energy_heatmap(self, **kw):
        """GET /api/data/fleet/energy/heatmap"""
        return self._call("GET", "/api/data/fleet/energy/heatmap", {}, kw)

    def energy_integrated(self, **kw):
        """GET /api/data/fleet/energy/integrated"""
        return self._call("GET", "/api/data/fleet/energy/integrated", {}, kw)

    def energy_quality(self, **kw):
        """GET /api/data/fleet/energy/quality"""
        return self._call("GET", "/api/data/fleet/energy/quality", {}, kw)

    def energy_ranking(self, **kw):
        """GET /api/data/fleet/energy/ranking"""
        return self._call("GET", "/api/data/fleet/energy/ranking", {}, kw)

    def energy_summary(self, **kw):
        """GET /api/data/fleet/energy/summary"""
        return self._call("GET", "/api/data/fleet/energy/summary", {}, kw)

    def energy_time_slots(self, **kw):
        """GET /api/data/fleet/energy/time-slots"""
        return self._call("GET", "/api/data/fleet/energy/time-slots", {}, kw)

    def members(self, **kw):
        """GET /api/data/fleet/members"""
        return self._call("GET", "/api/data/fleet/members", {}, kw)

    def overview(self, **kw):
        """GET /api/data/fleet/overview"""
        return self._call("GET", "/api/data/fleet/overview", {}, kw)

    def realtime(self, **kw):
        """GET /api/data/fleet/realtime"""
        return self._call("GET", "/api/data/fleet/realtime", {}, kw)

    def topology(self, **kw):
        """GET /api/data/fleet/topology"""
        return self._call("GET", "/api/data/fleet/topology", {}, kw)
