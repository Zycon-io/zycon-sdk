"""notify: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Notify(Area):
    ROUTES = {
        "channels": ("GET", "/api/data/notify/channels"),
        "create_channel": ("POST", "/api/data/notify/channels"),
        "update_channel": ("PUT", "/api/data/notify/channels/{channel_id}"),
        "delete_channel": ("DELETE", "/api/data/notify/channels/{channel_id}"),
        "test_channel": ("POST", "/api/data/notify/channels/{channel_id}/test"),
        "log": ("GET", "/api/data/notify/log"),
    }

    def channels(self, **kw):
        """GET /api/data/notify/channels"""
        return self._call("GET", "/api/data/notify/channels", {}, kw)

    def create_channel(self, **kw):
        """POST /api/data/notify/channels"""
        return self._call("POST", "/api/data/notify/channels", {}, kw)

    def update_channel(self, channel_id, **kw):
        """PUT /api/data/notify/channels/{channel_id}"""
        return self._call("PUT", "/api/data/notify/channels/{channel_id}", {"channel_id": channel_id}, kw)

    def delete_channel(self, channel_id, **kw):
        """DELETE /api/data/notify/channels/{channel_id}"""
        return self._call("DELETE", "/api/data/notify/channels/{channel_id}", {"channel_id": channel_id}, kw)

    def test_channel(self, channel_id, **kw):
        """POST /api/data/notify/channels/{channel_id}/test"""
        return self._call("POST", "/api/data/notify/channels/{channel_id}/test", {"channel_id": channel_id}, kw)

    def log(self, **kw):
        """GET /api/data/notify/log"""
        return self._call("GET", "/api/data/notify/log", {}, kw)
