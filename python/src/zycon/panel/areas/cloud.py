"""cloud: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Cloud(Area):
    ROUTES = {
        "config": ("GET", "/api/cloud/config"),
        "health": ("GET", "/api/cloud/health"),
        "reset_queue": ("POST", "/api/cloud/reset"),
        "test": ("POST", "/api/cloud/test"),
        "identity": ("GET", "/api/data/reti/cloud/identity"),
        "status": ("GET", "/api/data/reti/cloud/status"),
        "public_key": ("GET", "/api/data/reti/identity/pubkey"),
    }

    def config(self, **kw):
        """GET /api/cloud/config"""
        return self._call("GET", "/api/cloud/config", {}, kw)

    def health(self, **kw):
        """GET /api/cloud/health"""
        return self._call("GET", "/api/cloud/health", {}, kw)

    def reset_queue(self, **kw):
        """POST /api/cloud/reset"""
        return self._call("POST", "/api/cloud/reset", {}, kw)

    def test(self, **kw):
        """POST /api/cloud/test"""
        return self._call("POST", "/api/cloud/test", {}, kw)

    def identity(self, **kw):
        """GET /api/data/reti/cloud/identity"""
        return self._call("GET", "/api/data/reti/cloud/identity", {}, kw)

    def status(self, **kw):
        """GET /api/data/reti/cloud/status"""
        return self._call("GET", "/api/data/reti/cloud/status", {}, kw)

    def public_key(self, **kw):
        """GET /api/data/reti/identity/pubkey"""
        return self._call("GET", "/api/data/reti/identity/pubkey", {}, kw)
