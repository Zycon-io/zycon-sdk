"""From loose mDNS records to the gateways they describe.

A gateway announces `_zycon._tcp.local` (PTR -> instance), the instance's
SRV (host, port) and TXT (`api=/api/v1`, `product=zycon`), and the host's
A/AAAA. Records arrive in any order, from several packets, possibly
repeated: this module only joins them. Anything that is not under
`_zycon._tcp.local` is ignored.
"""
from dataclasses import dataclass, field

from . import mdns_packet as m

SERVICE = "_zycon._tcp.local"


@dataclass(frozen=True)
class DiscoveredGateway:
    """`url` is the first IPv4 address (else IPv6, else the .local name)
    with the announced port, over plain http: for finding the gateway, not
    for sending it a key. Anyone on the network can answer mDNS in its name,
    so connect with `Gateway(f"https://{host}", token, verify="gateway.pem")`:
    only the real gateway holds the key of that certificate."""
    instance: str
    host: str
    port: int
    addresses: tuple
    api: str
    txt: dict = field(compare=False)
    url: str = ""


def _url(host, port, addresses):
    v4 = [a for a in addresses if ":" not in a]
    where = v4[0] if v4 else (f"[{addresses[0]}]" if addresses else host)
    return f"http://{where}" + ("" if port == 80 else f":{port}")


def _txt(items):
    out = {}
    for item in items:
        key, _, value = item.partition("=")
        out.setdefault(key.lower(), value)
    return out


def missing(records):
    """The `(name, type)` questions still needed to complete what has been
    seen: SRV/TXT of each instance, A/AAAA of each host."""
    by = {(r["name"], r["type"]): r["data"] for r in records}
    asks = []
    for inst in sorted({r["data"].lower() for r in records
                        if r["type"] == m.PTR and r["name"] == SERVICE}):
        if (inst, m.SRV) not in by:
            asks.append((inst, m.SRV))
        if (inst, m.TXT) not in by:
            asks.append((inst, m.TXT))
        srv = by.get((inst, m.SRV))
        if srv and (srv["target"].lower(), m.A) not in by:
            asks.append((srv["target"].lower(), m.A))
    return asks


def assemble(records):
    """The complete gateways in `records` (instance with SRV and at least
    one address or a host name), one per instance, sorted by instance."""
    srv, txt, addrs = {}, {}, {}
    instances = set()
    for r in records:
        if r["type"] == m.PTR and r["name"] == SERVICE:
            instances.add(r["data"].lower())
        elif r["type"] == m.SRV:
            srv[r["name"]] = r["data"]
        elif r["type"] == m.TXT:
            txt[r["name"]] = _txt(r["data"])
        elif r["type"] in (m.A, m.AAAA):
            addrs.setdefault(r["name"], set()).add(r["data"])
    found = []
    for inst in sorted(instances):
        if inst not in srv:
            continue
        host = srv[inst]["target"].lower()
        port = srv[inst]["port"]
        found_addrs = tuple(sorted(addrs.get(host, ()), key=lambda a: (":" in a, a)))
        t = txt.get(inst, {})
        found.append(DiscoveredGateway(
            instance=inst[: -len(SERVICE) - 1] if inst.endswith("." + SERVICE) else inst,
            host=host, port=port, addresses=found_addrs, api=t.get("api", "/api/v1"),
            txt=t, url=_url(host, port, found_addrs)))
    return found
