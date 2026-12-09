"""system: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class System(Area):
    ROUTES = {
        "status": ("GET", "/api/data/reti/system/status"),
        "logs": ("GET", "/api/data/reti/system/logs"),
        "timezones": ("GET", "/api/data/reti/system/fusi"),
        "set_time": ("PUT", "/api/data/reti/system/time"),
        "reboot": ("POST", "/api/data/reti/system/reboot"),
        "storage_status": ("GET", "/api/data/reti/storage/status"),
        "storage_card": ("GET", "/api/data/reti/storage/scheda"),
        "prepare_storage": ("POST", "/api/data/reti/storage/prepara"),
        "demo_status": ("GET", "/api/data/demo/status"),
        "boots": ("GET", "/api/data/reti/system/boots"),
        "health": ("GET", "/api/data/reti/system/health"),
        "stats": ("GET", "/api/data/reti/system/stats"),
        "stats_history": ("GET", "/api/data/reti/system/stats/history"),
        "watchdog": ("GET", "/api/data/reti/system/watchdog"),
    }

    def status(self, **kw):
        """GET /api/data/reti/system/status"""
        return self._call("GET", "/api/data/reti/system/status", {}, kw)

    def logs(self, **kw):
        """GET /api/data/reti/system/logs"""
        return self._call("GET", "/api/data/reti/system/logs", {}, kw)

    def timezones(self, **kw):
        """GET /api/data/reti/system/fusi"""
        return self._call("GET", "/api/data/reti/system/fusi", {}, kw)

    def set_time(self, **kw):
        """PUT /api/data/reti/system/time"""
        return self._call("PUT", "/api/data/reti/system/time", {}, kw)

    def reboot(self, **kw):
        """POST /api/data/reti/system/reboot"""
        return self._call("POST", "/api/data/reti/system/reboot", {}, kw)

    def storage_status(self, **kw):
        """GET /api/data/reti/storage/status"""
        return self._call("GET", "/api/data/reti/storage/status", {}, kw)

    def storage_card(self, **kw):
        """GET /api/data/reti/storage/scheda"""
        return self._call("GET", "/api/data/reti/storage/scheda", {}, kw)

    def prepare_storage(self, **kw):
        """POST /api/data/reti/storage/prepara"""
        return self._call("POST", "/api/data/reti/storage/prepara", {}, kw)

    def demo_status(self, **kw):
        """GET /api/data/demo/status"""
        return self._call("GET", "/api/data/demo/status", {}, kw)

    def boots(self, **kw):
        """GET /api/data/reti/system/boots"""
        return self._call("GET", "/api/data/reti/system/boots", {}, kw)

    def health(self, **kw):
        """GET /api/data/reti/system/health"""
        return self._call("GET", "/api/data/reti/system/health", {}, kw)

    def stats(self, **kw):
        """GET /api/data/reti/system/stats"""
        return self._call("GET", "/api/data/reti/system/stats", {}, kw)

    def stats_history(self, **kw):
        """GET /api/data/reti/system/stats/history"""
        return self._call("GET", "/api/data/reti/system/stats/history", {}, kw)

    def watchdog(self, **kw):
        """GET /api/data/reti/system/watchdog"""
        return self._call("GET", "/api/data/reti/system/watchdog", {}, kw)
