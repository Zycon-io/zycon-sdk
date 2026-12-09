"""Everything the gateway's panel does, from code (gateway 1.127+).

    gw.panel.sources.list()
    gw.panel.network.set_config(body={...})
    gw.panel.get("/api/data/sources")          # any panel route, by path

Needs a key with the `pannello` capability, a panel role (the same
permissions a person has) and, for the dangerous areas, the zone: `rete`
(network, VPN, remote access), `aggiornamenti` (updates), `utenti` (users,
audit), `sistema` (reboot, services, time, storage, backup, licence).
The `pannello` channel must be switched on in «Integrazioni esterne».

Two-step actions stay two calls: `network.apply` returns the watchdog
token that `network.confirm_apply` needs, `system.prepare_storage` wants
the confirmation word, `signals.write` answers 428 (`ConfirmationRequired`)
with a token. Never with a key (a person does it in the panel): minting or
managing keys, passwords, per-user preferences, restoring a backup,
confirming or rejecting proposals — `NeverWithKey`.
"""
import re

from . import _http
from .areas import AREAS

P_ROUTES = "/api/v1/pannello"


def _pattern(rule):
    """A gateway route (`/api/data/sources/<int:sid>`) as a regex."""
    out, pos = "", 0
    for m in re.finditer(r"<(?:(\w+):)?\w+>", rule):
        out += re.escape(rule[pos:m.start()])
        out += {"int": r"\d+", "path": r".+"}.get(m.group(1), r"[^/]+")
        pos = m.end()
    return re.compile("^" + out + re.escape(rule[pos:]) + "$")


class Panel:
    def __init__(self, gateway):
        self._gw = gateway
        self._routes = None
        for name, cls in AREAS.items():
            setattr(self, name, cls(self))

    def request(self, method, path, **options):
        g = self._gw
        limits = (g.max_response_bytes, g.max_download_bytes)
        return _http.request(g._t, g.url, g._token, g.timeout, limits, method, path, **options)

    def get(self, path, **options):
        return self.request("GET", path, **options)

    def post(self, path, body=None, **options):
        return self.request("POST", path, body=body, **options)

    def put(self, path, body=None, **options):
        return self.request("PUT", path, body=body, **options)

    def delete(self, path, **options):
        return self.request("DELETE", path, **options)

    def routes(self, refresh=False):
        """What THIS key can reach: `{ruolo_mask, zone, rotte: [{metodo,
        rotta, permesso, zona}], totale_pannello, mai_a_chiave}`."""
        if self._routes is None or refresh:
            self._routes = self.get(P_ROUTES)
        return self._routes

    def covers(self, method, path):
        """True if this key can call `method path` (a concrete path)."""
        path = path.split("?", 1)[0]
        return any(r["metodo"] == method.upper() and _pattern(r["rotta"]).match(path)
                   for r in self.routes()["rotte"])
