"""routing: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Routing(Area):
    ROUTES = {
        "get": ("GET", "/api/instradamento"),
        "set_block": ("PUT", "/api/instradamento/blocco"),
        "set_signal": ("PUT", "/api/instradamento/segnale/{sid}"),
        "clear_signal": ("DELETE", "/api/instradamento/segnale/{sid}"),
        "set_source": ("PUT", "/api/instradamento/sorgente/{src}"),
    }

    def get(self, **kw):
        """GET /api/instradamento"""
        return self._call("GET", "/api/instradamento", {}, kw)

    def set_block(self, **kw):
        """PUT /api/instradamento/blocco"""
        return self._call("PUT", "/api/instradamento/blocco", {}, kw)

    def set_signal(self, sid, **kw):
        """PUT /api/instradamento/segnale/{sid}"""
        return self._call("PUT", "/api/instradamento/segnale/{sid}", {"sid": sid}, kw)

    def clear_signal(self, sid, **kw):
        """DELETE /api/instradamento/segnale/{sid}"""
        return self._call("DELETE", "/api/instradamento/segnale/{sid}", {"sid": sid}, kw)

    def set_source(self, src, **kw):
        """PUT /api/instradamento/sorgente/{src}"""
        return self._call("PUT", "/api/instradamento/sorgente/{src}", {"src": src}, kw)
