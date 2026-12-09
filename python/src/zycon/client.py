"""`Gateway`: the client of one Zycon gateway's integration API (/api/v1).

    from zycon import Gateway
    gw = Gateway("https://zycon-4718edd63124.local", token="eyJ...", verify="gateway.pem")
    for p in gw.points():
        print(p.name, p.kind, p.type)
    print(gw.read("tag_latest", "Laminatore · potenza attiva").value)

The base URL is the gateway's address (LAN, or the cloud tunnel address):
the SDK appends the /api/... paths itself. Use https:// and the gateway's
NAME: its certificate covers `<name>` and `<name>.local`, not an IP
address, and over http:// the key crosses the network in clear. Names are URL-encoded here —
real point names contain spaces and «·».

Limits: `timeout` is a deadline for each whole call, body included; an
answer over `max_response_bytes` (panel downloads: `max_download_bytes`)
is refused with `InvalidResponse`. Whoever answers in the gateway's place
cannot hold a call forever nor fill the memory.
"""
from ._call import MAX_DOWNLOAD_BYTES, MAX_RESPONSE_BYTES, call, model
from ._sanitize import check_token, segment as _seg
from .errors import error_for
from .info import Catalog, ConfigResult, GatewayInfo, KeyIdentity
from .models import ActionResult, Reading
from .sse import MAX_EVENT_BYTES
from .streaming import open_events
from . import subscriptions as _subs
from .transport import UrllibTransport

P_ROOT = "/api/v1/"
P_CATALOG = "/api/v1/capabilities"
P_OPENAPI = "/api/v1/openapi.json"
P_RESOURCE = "/api/v1/resources/{kind}/{name}"
P_ACTION = "/api/v1/actions/{action}/{name}"
P_EXPORT = "/api/v1/config/export"
P_APPLY = "/api/v1/config/apply"
P_STREAM = "/api/v1/stream"
P_WHOAMI = "/api/data/integrations/whoami"

_NO_VALUE = object()


class Gateway:
    def __init__(self, url, token, *, timeout=10.0, verify=True, transport=None,
                 max_response_bytes=MAX_RESPONSE_BYTES, max_download_bytes=MAX_DOWNLOAD_BYTES):
        self.url = url.rstrip("/")
        self._token = check_token(token)
        self.timeout = timeout
        self.max_response_bytes = max_response_bytes
        self.max_download_bytes = max_download_bytes
        self._t = transport or UrllibTransport(verify=verify)

    def __repr__(self):
        return f"Gateway({self.url!r})"         # never the key

    def _call(self, method, path, body=None, **kw):
        return call(self._t, self.url, self._token, self.timeout, method, path, body,
                    max_bytes=self.max_response_bytes, **kw)

    def _get(self, path, **kw):
        return self._call("GET", path, **kw)[1]

    def _post(self, path, body, **kw):
        return self._call("POST", path, body, **kw)

    def _delete(self, path):
        return self._call("DELETE", path)[1]

    @property
    def panel(self):
        """Everything the gateway's panel does (`zycon.panel`): needs a key
        with the `pannello` capability, a role and the zones."""
        if getattr(self, "_panel", None) is None:
            from .panel import Panel
            self._panel = Panel(self)
        return self._panel

    # -- discovery ---------------------------------------------------------
    def whoami(self):
        """Name and capabilities of THIS key. Needs only a valid key."""
        return model(KeyIdentity.from_json, self._get(P_WHOAMI), P_WHOAMI)

    def info(self):
        """Contract version, device name, channels that are ON, and what
        this key can do. Needs `list`."""
        return model(GatewayInfo.from_json, self._get(P_ROOT), P_ROOT)

    def catalog(self):
        return model(Catalog.from_json, self._get(P_CATALOG), P_CATALOG)

    def points(self):
        return self.catalog().points

    def openapi(self):
        """The gateway's own OpenAPI 3 document, as a dict."""
        return self._get(P_OPENAPI)

    # -- reading -----------------------------------------------------------
    def read(self, kind, name):
        """The live value of one exposed point. `kind` is its resource kind
        (`Point.type`): `tag_latest`, `counter`, `history`, ... `history`
        needs the `history` capability, every other kind `live`."""
        path = P_RESOURCE.format(kind=_seg(kind), name=_seg(name))
        return model(Reading.from_json, self._get(path), path)

    def read_point(self, point):
        if point.kind != "read":
            raise ValueError(f"{point.name!r} is a {point.kind} point, not a readable one")
        return self.read(point.type, point.name)

    # -- commanding (needs `control`) --------------------------------------
    def action(self, action, name, value=_NO_VALUE):
        """Dispatch one exposed command. A refused command is a normal
        answer (`ActionResult.ok` False, `error` says why), not an
        exception; the target is always the point's own binding on the
        gateway, never something the caller chooses."""
        body = None if value is _NO_VALUE else {"value": value}
        path = P_ACTION.format(action=_seg(action), name=_seg(name))
        return model(ActionResult.from_json, self._post(path, body, allowed=(409,))[1], path)

    def write_setpoint(self, name, value):
        return self.action("write_setpoint", name, value)

    def reset_counter(self, name):
        return self.action("reset_counter", name)

    # -- configuration as code (own channel, needs `config`) ---------------
    def export_config(self):
        return self._get(P_EXPORT)

    def apply_config(self, document, *, dry_run=True, prune=False):
        """Validate and (with `dry_run=False`) apply a configuration
        document. Default is a dry run. The route needs `config` AND
        `config_apply` even for a dry run (`export_config` needs only
        `config`); `prune=True` deletes what the document omits."""
        body = {"document": document, "dry_run": dry_run, "prune": prune}
        status, d = self._post(P_APPLY, body, allowed=(400,))
        if status == 400 and "ok" not in d:
            raise error_for(400, d)
        return model(ConfigResult.from_json, d, P_APPLY)

    # -- webhook subscriptions (events channel, needs `subscribe`) ---------
    def subscriptions(self):
        """This key's own webhook subscriptions."""
        return _subs.list_subscriptions(self._get)

    def subscribe(self, point, url, *, min_interval_s=None):
        """Have the gateway POST `point`'s events to `url`. The answer
        carries `secret` — the only time it is ever shown."""
        return _subs.subscribe(self._post, point, url, min_interval_s)

    def unsubscribe(self, subscription_id):
        _subs.unsubscribe(self._delete, subscription_id)

    # -- live events (events channel, needs `live`) ------------------------
    def stream(self, *, timeout=60.0, max_event_bytes=MAX_EVENT_BYTES):
        """Iterate events as they happen. Only events of points this key's
        consumer is subscribed to arrive. The gateway pings every 15 s, so
        `timeout` (per read) can stay well above that; the call's own
        `timeout` bounds the wait for the stream to open. An event over
        `max_event_bytes` ends the stream with `InvalidResponse`."""
        return open_events(self._t, self.url + P_STREAM, self._token, timeout,
                           connect_timeout=self.timeout, max_event_bytes=max_event_bytes)
