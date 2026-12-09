"""sources: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Sources(Area):
    ROUTES = {
        "list": ("GET", "/api/data/sources"),
        "create": ("POST", "/api/data/sources"),
        "update": ("PUT", "/api/data/sources/{sid}"),
        "delete": ("DELETE", "/api/data/sources/{sid}"),
        "duplicate": ("POST", "/api/data/sources/{sid}/duplicate"),
        "test": ("POST", "/api/data/sources/{sid}/test"),
        "browse": ("GET", "/api/data/sources/{sid}/browse"),
        "probe_address": ("POST", "/api/data/sources/{sid}/probe-address"),
        "protocols": ("GET", "/api/data/sources/protocols"),
        "reload": ("POST", "/api/data/sources/reload"),
        "serial_ports": ("GET", "/api/data/sources/serial-ports"),
        "register_catalog": ("GET", "/api/data/registers/catalog"),
        "test_draft": ("POST", "/api/data/sources/test"),
    }

    def list(self, **kw):
        """GET /api/data/sources"""
        return self._call("GET", "/api/data/sources", {}, kw)

    def create(self, **kw):
        """POST /api/data/sources"""
        return self._call("POST", "/api/data/sources", {}, kw)

    def update(self, sid, **kw):
        """PUT /api/data/sources/{sid}"""
        return self._call("PUT", "/api/data/sources/{sid}", {"sid": sid}, kw)

    def delete(self, sid, **kw):
        """DELETE /api/data/sources/{sid}"""
        return self._call("DELETE", "/api/data/sources/{sid}", {"sid": sid}, kw)

    def duplicate(self, sid, **kw):
        """POST /api/data/sources/{sid}/duplicate"""
        return self._call("POST", "/api/data/sources/{sid}/duplicate", {"sid": sid}, kw)

    def test(self, sid, **kw):
        """POST /api/data/sources/{sid}/test"""
        return self._call("POST", "/api/data/sources/{sid}/test", {"sid": sid}, kw)

    def browse(self, sid, **kw):
        """GET /api/data/sources/{sid}/browse"""
        return self._call("GET", "/api/data/sources/{sid}/browse", {"sid": sid}, kw)

    def probe_address(self, sid, **kw):
        """POST /api/data/sources/{sid}/probe-address"""
        return self._call("POST", "/api/data/sources/{sid}/probe-address", {"sid": sid}, kw)

    def protocols(self, **kw):
        """GET /api/data/sources/protocols"""
        return self._call("GET", "/api/data/sources/protocols", {}, kw)

    def reload(self, **kw):
        """POST /api/data/sources/reload"""
        return self._call("POST", "/api/data/sources/reload", {}, kw)

    def serial_ports(self, **kw):
        """GET /api/data/sources/serial-ports"""
        return self._call("GET", "/api/data/sources/serial-ports", {}, kw)

    def register_catalog(self, **kw):
        """GET /api/data/registers/catalog"""
        return self._call("GET", "/api/data/registers/catalog", {}, kw)

    def test_draft(self, **kw):
        """POST /api/data/sources/test"""
        return self._call("POST", "/api/data/sources/test", {}, kw)
