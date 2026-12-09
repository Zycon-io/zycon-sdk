"""proposals: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Proposals(Area):
    ROUTES = {
        "list": ("GET", "/api/data/integrations/proposte"),
    }

    def list(self, **kw):
        """GET /api/data/integrations/proposte"""
        return self._call("GET", "/api/data/integrations/proposte", {}, kw)
