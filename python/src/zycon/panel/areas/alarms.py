"""alarms: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Alarms(Area):
    ROUTES = {
        "list": ("GET", "/api/data/alarms"),
        "statistics": ("GET", "/api/data/alarms/statistics"),
        "ack": ("POST", "/api/data/alarms/{aid}/ack"),
        "feedback": ("POST", "/api/data/alarms/{aid}/feedback"),
        "resolve": ("POST", "/api/data/alarms/{aid}/resolve"),
        "shelve": ("POST", "/api/data/alarms/{aid}/shelve"),
        "unshelve": ("POST", "/api/data/alarms/{aid}/unshelve"),
        "ack_all": ("POST", "/api/data/alarms/ack-all"),
        "resolve_all": ("POST", "/api/data/alarms/resolve-all"),
        "bulk": ("POST", "/api/data/alarms/bulk"),
        "suppressions": ("GET", "/api/data/alarms/suppress"),
        "suppress": ("POST", "/api/data/alarms/suppress"),
        "revoke_suppression": ("DELETE", "/api/data/alarms/suppress/{sid}"),
        "windows": ("GET", "/api/data/alarms/window"),
        "create_window": ("POST", "/api/data/alarms/window"),
        "revoke_window": ("DELETE", "/api/data/alarms/window/{wid}"),
        "recipients": ("GET", "/api/data/allarmi/destinatari"),
    }

    def list(self, **kw):
        """GET /api/data/alarms"""
        return self._call("GET", "/api/data/alarms", {}, kw)

    def statistics(self, **kw):
        """GET /api/data/alarms/statistics"""
        return self._call("GET", "/api/data/alarms/statistics", {}, kw)

    def ack(self, aid, **kw):
        """POST /api/data/alarms/{aid}/ack"""
        return self._call("POST", "/api/data/alarms/{aid}/ack", {"aid": aid}, kw)

    def feedback(self, aid, **kw):
        """POST /api/data/alarms/{aid}/feedback"""
        return self._call("POST", "/api/data/alarms/{aid}/feedback", {"aid": aid}, kw)

    def resolve(self, aid, **kw):
        """POST /api/data/alarms/{aid}/resolve"""
        return self._call("POST", "/api/data/alarms/{aid}/resolve", {"aid": aid}, kw)

    def shelve(self, aid, **kw):
        """POST /api/data/alarms/{aid}/shelve"""
        return self._call("POST", "/api/data/alarms/{aid}/shelve", {"aid": aid}, kw)

    def unshelve(self, aid, **kw):
        """POST /api/data/alarms/{aid}/unshelve"""
        return self._call("POST", "/api/data/alarms/{aid}/unshelve", {"aid": aid}, kw)

    def ack_all(self, **kw):
        """POST /api/data/alarms/ack-all"""
        return self._call("POST", "/api/data/alarms/ack-all", {}, kw)

    def resolve_all(self, **kw):
        """POST /api/data/alarms/resolve-all"""
        return self._call("POST", "/api/data/alarms/resolve-all", {}, kw)

    def bulk(self, **kw):
        """POST /api/data/alarms/bulk"""
        return self._call("POST", "/api/data/alarms/bulk", {}, kw)

    def suppressions(self, **kw):
        """GET /api/data/alarms/suppress"""
        return self._call("GET", "/api/data/alarms/suppress", {}, kw)

    def suppress(self, **kw):
        """POST /api/data/alarms/suppress"""
        return self._call("POST", "/api/data/alarms/suppress", {}, kw)

    def revoke_suppression(self, sid, **kw):
        """DELETE /api/data/alarms/suppress/{sid}"""
        return self._call("DELETE", "/api/data/alarms/suppress/{sid}", {"sid": sid}, kw)

    def windows(self, **kw):
        """GET /api/data/alarms/window"""
        return self._call("GET", "/api/data/alarms/window", {}, kw)

    def create_window(self, **kw):
        """POST /api/data/alarms/window"""
        return self._call("POST", "/api/data/alarms/window", {}, kw)

    def revoke_window(self, wid, **kw):
        """DELETE /api/data/alarms/window/{wid}"""
        return self._call("DELETE", "/api/data/alarms/window/{wid}", {"wid": wid}, kw)

    def recipients(self, **kw):
        """GET /api/data/allarmi/destinatari"""
        return self._call("GET", "/api/data/allarmi/destinatari", {}, kw)
