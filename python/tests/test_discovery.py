"""The mDNS reader on packets written byte by byte here (not with the SDK's
own encoder): compressed names, another service's records to ignore,
repeated records, the cache-flush bit."""
import struct

import pytest

from zycon import mdns_packet as m
from zycon.discovered import assemble, missing


def label(*parts):
    return b"".join(bytes([len(p)]) + p.encode() for p in parts)


def rr(name, rtype, rdata, rclass=0x8001, ttl=120):
    return name + struct.pack("!HHIH", rtype, rclass, ttl, len(rdata)) + rdata


def response(*records):
    return struct.pack("!HHHHHH", 0, 0x8400, 0, len(records), 0, 0) + b"".join(records)


SERVICE = label("_zycon", "_tcp", "local") + b"\x00"          # at offset 12
PTR_TO_SERVICE = b"\xc0\x0c"                                   # pointer to offset 12
INSTANCE = label("zycon-4718edd63124") + PTR_TO_SERVICE        # inst._zycon._tcp.local
HOST = label("zycon-4718edd63124", "local") + b"\x00"
SRV = struct.pack("!HHH", 0, 0, 80) + HOST
TXT = bytes([13]) + b"product=zycon" + bytes([11]) + b"api=/api/v1"
OTHER = label("_ipp", "_tcp", "local") + b"\x00"
PRINTER = label("printer") + OTHER
PRN_HOST = label("printer", "local") + b"\x00"


def packet():
    return response(
        rr(SERVICE, m.PTR, INSTANCE, rclass=0x0001),
        rr(INSTANCE, m.SRV, SRV),
        rr(INSTANCE, m.TXT, TXT),
        rr(HOST, m.A, bytes([192, 168, 1, 44])),
        # someone else's service, complete with its SRV and address: only
        # the PTR filter keeps it out
        rr(OTHER, m.PTR, PRINTER),
        rr(PRINTER, m.SRV, struct.pack("!HHH", 0, 0, 631) + PRN_HOST),
        rr(PRN_HOST, m.A, bytes([192, 168, 1, 50])),
    )


def test_a_full_answer_becomes_one_gateway():
    [gw] = assemble(m.parse(packet()))
    assert (gw.instance, gw.host, gw.port, gw.addresses, gw.api, gw.url) == (
        "zycon-4718edd63124", "zycon-4718edd63124.local", 80, ("192.168.1.44",),
        "/api/v1", "http://192.168.1.44")
    assert gw.txt == {"product": "zycon", "api": "/api/v1"}


def test_a_compressed_name_is_read_through_the_pointer():
    names = {r["name"] for r in m.parse(packet())}
    assert "zycon-4718edd63124._zycon._tcp.local" in names


def test_another_service_is_ignored():
    """Twin of the full answer: the `_ipp._tcp` service is in the same packet
    and produces nothing."""
    gws = assemble(m.parse(packet()))
    assert [g.instance for g in gws] == ["zycon-4718edd63124"]


def test_repeated_answers_give_one_gateway_and_one_address():
    recs = m.parse(packet()) + m.parse(packet())
    [gw] = assemble(recs)
    assert gw.addresses == ("192.168.1.44",)


def test_a_non_standard_port_and_ipv6_only_go_into_the_url():
    srv = struct.pack("!HHH", 0, 0, 8443) + HOST
    v6 = bytes.fromhex("fe800000000000000000000000000001")
    recs = m.parse(response(rr(SERVICE, m.PTR, INSTANCE), rr(INSTANCE, m.SRV, srv),
                            rr(HOST, m.AAAA, v6)))
    assert assemble(recs)[0].url == "http://[fe80::1]:8443"


def test_missing_asks_for_what_is_not_there_yet():
    recs = m.parse(response(rr(SERVICE, m.PTR, INSTANCE)))
    inst = "zycon-4718edd63124._zycon._tcp.local"
    assert missing(recs) == [(inst, m.SRV), (inst, m.TXT)]
    assert assemble(recs) == []          # no SRV yet: not a gateway


def test_a_pointer_loop_is_malformed_not_endless():
    loop = struct.pack("!HHHHHH", 0, 0, 0, 1, 0, 0) + b"\xc0\x0c"
    with pytest.raises(m.MalformedPacket):
        m.parse(loop)


def test_the_query_asks_ptr_for_the_service():
    q = m.build_query([("_zycon._tcp.local", m.PTR)])
    assert q[4:6] == b"\x00\x01" and q.endswith(SERVICE + b"\x00\x0c\x00\x01")
