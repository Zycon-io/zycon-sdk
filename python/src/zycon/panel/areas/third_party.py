"""third_party: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class ThirdParty(Area):
    ROUTES = {
        "service_status": ("GET", "/api/data/terze-parti/{plugin}/service/status"),
        "service_logs": ("GET", "/api/data/terze-parti/{plugin}/service/logs"),
        "version": ("GET", "/api/data/terze-parti/{plugin}/version"),
    }

    def service_status(self, plugin, **kw):
        """GET /api/data/terze-parti/{plugin}/service/status"""
        return self._call("GET", "/api/data/terze-parti/{plugin}/service/status", {"plugin": plugin}, kw)

    def service_logs(self, plugin, **kw):
        """GET /api/data/terze-parti/{plugin}/service/logs"""
        return self._call("GET", "/api/data/terze-parti/{plugin}/service/logs", {"plugin": plugin}, kw)

    def version(self, plugin, **kw):
        """GET /api/data/terze-parti/{plugin}/version"""
        return self._call("GET", "/api/data/terze-parti/{plugin}/version", {"plugin": plugin}, kw)
