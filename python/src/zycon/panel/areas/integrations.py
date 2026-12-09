"""integrations: generated from spec/panel-ops.json by tools/gen_panel.py: do not edit."""
from .._area import Area


class Integrations(Area):
    ROUTES = {
        "capabilities": ("GET", "/api/data/integrations/capabilities"),
        "config_export": ("GET", "/api/data/integrations/config/export"),
        "config_apply": ("POST", "/api/data/integrations/config/apply"),
        "log": ("GET", "/api/data/integrations/log"),
        "openapi": ("GET", "/api/data/integrations/openapi.json"),
        "rest_log": ("GET", "/api/data/integrations/rest/log"),
        "rest_test": ("POST", "/api/data/integrations/rest/test"),
        "traffic": ("GET", "/api/data/integrations/traffic"),
        "gateway_certificate": ("GET", "/api/data/certificato-gateway"),
        "points": ("GET", "/api/data/integrations/points"),
        "create_point": ("POST", "/api/data/integrations/points"),
        "update_point": ("PUT", "/api/data/integrations/points/{pid}"),
        "delete_point": ("DELETE", "/api/data/integrations/points/{pid}"),
        "set_point_channel": ("POST", "/api/data/integrations/points/{pid}/channels/{channel}"),
        "set_plc_address": ("PUT", "/api/data/integrations/points/{pid}/channels/plc/address"),
        "bulk_points": ("POST", "/api/data/integrations/points/bulk"),
        "bulk_channels": ("POST", "/api/data/integrations/points/channels/bulk"),
        "subscriptions": ("GET", "/api/data/integrations/subscriptions"),
        "create_subscription": ("POST", "/api/data/integrations/subscriptions"),
        "delete_subscription": ("DELETE", "/api/data/integrations/subscriptions/{sid}"),
        "disable_subscription": ("POST", "/api/data/integrations/subscriptions/{sid}/disable"),
        "enable_subscription": ("POST", "/api/data/integrations/subscriptions/{sid}/enable"),
        "subscription_log": ("GET", "/api/data/integrations/subscriptions/{sid}/log"),
        "test_subscription": ("POST", "/api/data/integrations/subscriptions/{sid}/test"),
        "ai_config": ("GET", "/api/mcp/config"),
        "gateway_certificate_names": ("GET", "/api/data/certificato-gateway/nomi"),
    }

    def capabilities(self, **kw):
        """GET /api/data/integrations/capabilities"""
        return self._call("GET", "/api/data/integrations/capabilities", {}, kw)

    def config_export(self, **kw):
        """GET /api/data/integrations/config/export"""
        return self._call("GET", "/api/data/integrations/config/export", {}, kw)

    def config_apply(self, **kw):
        """POST /api/data/integrations/config/apply"""
        return self._call("POST", "/api/data/integrations/config/apply", {}, kw)

    def log(self, **kw):
        """GET /api/data/integrations/log"""
        return self._call("GET", "/api/data/integrations/log", {}, kw)

    def openapi(self, **kw):
        """GET /api/data/integrations/openapi.json"""
        return self._call("GET", "/api/data/integrations/openapi.json", {}, kw)

    def rest_log(self, **kw):
        """GET /api/data/integrations/rest/log"""
        return self._call("GET", "/api/data/integrations/rest/log", {}, kw)

    def rest_test(self, **kw):
        """POST /api/data/integrations/rest/test"""
        return self._call("POST", "/api/data/integrations/rest/test", {}, kw)

    def traffic(self, **kw):
        """GET /api/data/integrations/traffic"""
        return self._call("GET", "/api/data/integrations/traffic", {}, kw)

    def gateway_certificate(self, **kw):
        """GET /api/data/certificato-gateway"""
        return self._call("GET", "/api/data/certificato-gateway", {}, kw, raw=True)

    def points(self, **kw):
        """GET /api/data/integrations/points"""
        return self._call("GET", "/api/data/integrations/points", {}, kw)

    def create_point(self, **kw):
        """POST /api/data/integrations/points"""
        return self._call("POST", "/api/data/integrations/points", {}, kw)

    def update_point(self, pid, **kw):
        """PUT /api/data/integrations/points/{pid}"""
        return self._call("PUT", "/api/data/integrations/points/{pid}", {"pid": pid}, kw)

    def delete_point(self, pid, **kw):
        """DELETE /api/data/integrations/points/{pid}"""
        return self._call("DELETE", "/api/data/integrations/points/{pid}", {"pid": pid}, kw)

    def set_point_channel(self, pid, channel, **kw):
        """POST /api/data/integrations/points/{pid}/channels/{channel}"""
        return self._call("POST", "/api/data/integrations/points/{pid}/channels/{channel}", {"pid": pid, "channel": channel}, kw)

    def set_plc_address(self, pid, **kw):
        """PUT /api/data/integrations/points/{pid}/channels/plc/address"""
        return self._call("PUT", "/api/data/integrations/points/{pid}/channels/plc/address", {"pid": pid}, kw)

    def bulk_points(self, **kw):
        """POST /api/data/integrations/points/bulk"""
        return self._call("POST", "/api/data/integrations/points/bulk", {}, kw)

    def bulk_channels(self, **kw):
        """POST /api/data/integrations/points/channels/bulk"""
        return self._call("POST", "/api/data/integrations/points/channels/bulk", {}, kw)

    def subscriptions(self, **kw):
        """GET /api/data/integrations/subscriptions"""
        return self._call("GET", "/api/data/integrations/subscriptions", {}, kw)

    def create_subscription(self, **kw):
        """POST /api/data/integrations/subscriptions"""
        return self._call("POST", "/api/data/integrations/subscriptions", {}, kw)

    def delete_subscription(self, sid, **kw):
        """DELETE /api/data/integrations/subscriptions/{sid}"""
        return self._call("DELETE", "/api/data/integrations/subscriptions/{sid}", {"sid": sid}, kw)

    def disable_subscription(self, sid, **kw):
        """POST /api/data/integrations/subscriptions/{sid}/disable"""
        return self._call("POST", "/api/data/integrations/subscriptions/{sid}/disable", {"sid": sid}, kw)

    def enable_subscription(self, sid, **kw):
        """POST /api/data/integrations/subscriptions/{sid}/enable"""
        return self._call("POST", "/api/data/integrations/subscriptions/{sid}/enable", {"sid": sid}, kw)

    def subscription_log(self, sid, **kw):
        """GET /api/data/integrations/subscriptions/{sid}/log"""
        return self._call("GET", "/api/data/integrations/subscriptions/{sid}/log", {"sid": sid}, kw)

    def test_subscription(self, sid, **kw):
        """POST /api/data/integrations/subscriptions/{sid}/test"""
        return self._call("POST", "/api/data/integrations/subscriptions/{sid}/test", {"sid": sid}, kw)

    def ai_config(self, **kw):
        """GET /api/mcp/config"""
        return self._call("GET", "/api/mcp/config", {}, kw)

    def gateway_certificate_names(self, **kw):
        """GET /api/data/certificato-gateway/nomi"""
        return self._call("GET", "/api/data/certificato-gateway/nomi", {}, kw)
