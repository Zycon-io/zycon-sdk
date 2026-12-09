"""`discover()`: find Zycon gateways on the local network, no IP needed.

Two sockets, because one alone fails on common setups (both measured):
  - a socket on UDP 5353 joined to 224.0.0.251, with SO_REUSEADDR/
    SO_REUSEPORT so it coexists with avahi or Bonjour already running on
    this machine (RFC 6762 §15.1: multicast reaches every socket bound to
    5353). The query goes out from 5353 as a normal "QM" query, so the
    gateway answers by MULTICAST — which a host firewall lets in, because
    it already lets in mDNS for the system responder;
  - a socket on an ephemeral port: a "legacy unicast" query (RFC 6762
    §6.7) answered by UNICAST to that port. It works where 5353 cannot be
    bound, but a stateful host firewall drops that answer (it comes from
    the gateway's address, not from 224.0.0.251), so it is the fallback.
Queries are repeated for whatever is still missing (SRV/TXT/A), within
`timeout`. IPv4 only, on the interface of the multicast route.

Whatever arrives comes from anyone on the network: a packet that cannot be
read is dropped, whatever the reason, and never ends the discovery; what
is kept is bounded (`mdns_records.py`).
"""
import select
import socket
import struct
import time

from . import mdns_packet as m
from .discovered import SERVICE, assemble, missing
from .mdns_records import RecordStore

GROUP, PORT = "224.0.0.251", 5353


def _multicast_socket():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
    try:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        if hasattr(socket, "SO_REUSEPORT"):
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEPORT, 1)
        s.bind(("", PORT))
        mreq = struct.pack("4s4s", socket.inet_aton(GROUP), socket.inet_aton("0.0.0.0"))
        s.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)
        s.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 255)
        return s
    except OSError:
        s.close()
        return None


def _unicast_socket():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_UDP)
    s.bind(("", 0))
    s.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 255)
    return s


def _send(socks, questions):
    packet = m.build_query(questions)       # leaves out names it cannot encode
    for s in socks:
        try:
            s.sendto(packet, (GROUP, PORT))
        except OSError:
            pass


def discover(timeout=3.0):
    """The gateways that answered within `timeout` seconds, as a list of
    `DiscoveredGateway` (one per gateway, sorted). An empty list means
    none answered — not an error."""
    socks = [s for s in (_multicast_socket(), _unicast_socket()) if s is not None]
    store, deadline = RecordStore(), time.monotonic() + timeout
    next_ask, asks = 0.0, [(SERVICE, m.PTR)]
    try:
        while True:
            now = time.monotonic()
            if now >= deadline:
                break
            if now >= next_ask and asks:
                _send(socks, asks)
                next_ask = now + max(timeout / 4, 0.2)
            ready, _, _ = select.select(socks, [], [], min(0.1, deadline - now))
            for s in ready:
                try:
                    store.add(m.parse(s.recv(9000)))
                except Exception:               # one bad packet, never the end
                    continue
            asks = [(SERVICE, m.PTR)] + missing(store.records())
    finally:
        for s in socks:
            s.close()
    return assemble(store.records())
