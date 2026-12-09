"""db_sink: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class DbSink(Area):
    ROUTES = {
        "config": ("GET", "/api/data/db-sink/config"),
        "set_config": ("PUT", "/api/data/db-sink/config"),
        "health": ("GET", "/api/data/db-sink/health"),
        "history": ("GET", "/api/data/db-sink/history"),
        "export_history": ("GET", "/api/data/db-sink/history/export"),
        "migrate": ("POST", "/api/data/db-sink/migrate"),
        "remote_browse": ("GET", "/api/data/db-sink/remote/browse"),
        "remote_table": ("GET", "/api/data/db-sink/remote/table/{table_name}"),
        "remote_tables": ("GET", "/api/data/db-sink/remote/tables"),
        "service": ("GET", "/api/data/db-sink/service"),
        "control_service": ("POST", "/api/data/db-sink/service"),
        "test": ("POST", "/api/data/db-sink/test"),
        "verify": ("GET", "/api/data/db-sink/verify"),
    }

    def config(self, **kw):
        """GET /api/data/db-sink/config"""
        return self._call("GET", "/api/data/db-sink/config", {}, kw)

    def set_config(self, **kw):
        """PUT /api/data/db-sink/config"""
        return self._call("PUT", "/api/data/db-sink/config", {}, kw)

    def health(self, **kw):
        """GET /api/data/db-sink/health"""
        return self._call("GET", "/api/data/db-sink/health", {}, kw)

    def history(self, **kw):
        """GET /api/data/db-sink/history"""
        return self._call("GET", "/api/data/db-sink/history", {}, kw)

    def export_history(self, **kw):
        """GET /api/data/db-sink/history/export"""
        return self._call("GET", "/api/data/db-sink/history/export", {}, kw, raw=True)

    def migrate(self, **kw):
        """POST /api/data/db-sink/migrate"""
        return self._call("POST", "/api/data/db-sink/migrate", {}, kw)

    def remote_browse(self, **kw):
        """GET /api/data/db-sink/remote/browse"""
        return self._call("GET", "/api/data/db-sink/remote/browse", {}, kw)

    def remote_table(self, table_name, **kw):
        """GET /api/data/db-sink/remote/table/{table_name}"""
        return self._call("GET", "/api/data/db-sink/remote/table/{table_name}", {"table_name": table_name}, kw)

    def remote_tables(self, **kw):
        """GET /api/data/db-sink/remote/tables"""
        return self._call("GET", "/api/data/db-sink/remote/tables", {}, kw)

    def service(self, **kw):
        """GET /api/data/db-sink/service"""
        return self._call("GET", "/api/data/db-sink/service", {}, kw)

    def control_service(self, **kw):
        """POST /api/data/db-sink/service"""
        return self._call("POST", "/api/data/db-sink/service", {}, kw)

    def test(self, **kw):
        """POST /api/data/db-sink/test"""
        return self._call("POST", "/api/data/db-sink/test", {}, kw)

    def verify(self, **kw):
        """GET /api/data/db-sink/verify"""
        return self._call("GET", "/api/data/db-sink/verify", {}, kw)
