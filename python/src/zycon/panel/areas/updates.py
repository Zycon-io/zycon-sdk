"""updates: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Updates(Area):
    ROUTES = {
        "status": ("GET", "/api/data/reti/ota/status"),
        "settings": ("GET", "/api/data/reti/ota/settings"),
        "check": ("POST", "/api/data/reti/ota/check"),
        "download": ("POST", "/api/data/reti/ota/download"),
        "update_app": ("POST", "/api/data/reti/ota/update"),
        "update_os": ("POST", "/api/data/reti/ota/os-update"),
        "verify_package": ("POST", "/api/data/reti/ota/verify"),
        "apply_package": ("POST", "/api/data/reti/ota/apply"),
    }

    def status(self, **kw):
        """GET /api/data/reti/ota/status"""
        return self._call("GET", "/api/data/reti/ota/status", {}, kw)

    def settings(self, **kw):
        """GET /api/data/reti/ota/settings"""
        return self._call("GET", "/api/data/reti/ota/settings", {}, kw)

    def check(self, **kw):
        """POST /api/data/reti/ota/check"""
        return self._call("POST", "/api/data/reti/ota/check", {}, kw)

    def download(self, **kw):
        """POST /api/data/reti/ota/download"""
        return self._call("POST", "/api/data/reti/ota/download", {}, kw)

    def update_app(self, **kw):
        """POST /api/data/reti/ota/update"""
        return self._call("POST", "/api/data/reti/ota/update", {}, kw)

    def update_os(self, **kw):
        """POST /api/data/reti/ota/os-update"""
        return self._call("POST", "/api/data/reti/ota/os-update", {}, kw)

    def verify_package(self, **kw):
        """POST /api/data/reti/ota/verify"""
        return self._call("POST", "/api/data/reti/ota/verify", {}, kw)

    def apply_package(self, **kw):
        """POST /api/data/reti/ota/apply"""
        return self._call("POST", "/api/data/reti/ota/apply", {}, kw)
