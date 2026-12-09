"""backup: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Backup(Area):
    ROUTES = {
        "create_archive": ("POST", "/api/data/backup/archivio"),
        "manifest": ("POST", "/api/data/backup/manifesto"),
        "destinations": ("GET", "/api/data/backup/destinazioni"),
        "copies": ("GET", "/api/data/backup/copie"),
        "deposit_copy": ("POST", "/api/data/backup/copie"),
        "download_copy": ("GET", "/api/data/backup/copie/{nome}"),
        "delete_copy": ("DELETE", "/api/data/backup/copie/{nome}"),
    }

    def create_archive(self, **kw):
        """POST /api/data/backup/archivio"""
        return self._call("POST", "/api/data/backup/archivio", {}, kw, raw=True)

    def manifest(self, **kw):
        """POST /api/data/backup/manifesto"""
        return self._call("POST", "/api/data/backup/manifesto", {}, kw)

    def destinations(self, **kw):
        """GET /api/data/backup/destinazioni"""
        return self._call("GET", "/api/data/backup/destinazioni", {}, kw)

    def copies(self, **kw):
        """GET /api/data/backup/copie"""
        return self._call("GET", "/api/data/backup/copie", {}, kw)

    def deposit_copy(self, **kw):
        """POST /api/data/backup/copie"""
        return self._call("POST", "/api/data/backup/copie", {}, kw)

    def download_copy(self, nome, **kw):
        """GET /api/data/backup/copie/{nome}"""
        return self._call("GET", "/api/data/backup/copie/{nome}", {"nome": nome}, kw, raw=True)

    def delete_copy(self, nome, **kw):
        """DELETE /api/data/backup/copie/{nome}"""
        return self._call("DELETE", "/api/data/backup/copie/{nome}", {"nome": nome}, kw)
