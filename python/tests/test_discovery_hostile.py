"""mDNS answers from someone who is not a gateway: anyone on the network
can send them. None of them may end `discover()` with an exception, nor
pile up memory; the real gateway answering next to them is still found."""
import socket
import struct

import pytest

import zycon.discovery as d
from zycon import mdns_packet as m
from zycon.mdns_records import RecordStore
from test_discovery import HOST, SERVICE, label, packet, response, rr


def test_an_srv_shorter_than_its_fixed_fields_is_malformed():
    with pytest.raises(m.MalformedPacket):
        m.parse(response(rr(HOST, m.SRV, b"\x00\x00")))


def test_a_name_over_255_bytes_is_malformed():
    # amplification: 2200 labels reached through a pointer
    # by every record, a 9 kB packet expanding to megabytes of names
    block = b"\x01a" * 2200 + b"\x00"
    pkt = struct.pack("!HHHHHH", 0, 0x8400, 0, 300, 0, 0) + block + \
        (b"\xc0\x0c" + struct.pack("!HHIH", 1, 1, 1, 0)) * 300
    with pytest.raises(m.MalformedPacket):
        m.parse(pkt)


def test_a_reserved_label_type_is_malformed():
    with pytest.raises(m.MalformedPacket):
        m.parse(response(rr(b"\x41" + b"x" * 65 + b"\x00", m.A, bytes(4))))


def test_a_label_with_a_dot_skips_only_its_record():
    bad = label("a.", "_zycon", "_tcp", "local") + b"\x00"
    recs = m.parse(response(rr(SERVICE, m.PTR, bad), rr(HOST, m.A, bytes([10, 0, 0, 1]))))
    assert [r["type"] for r in recs] == [m.A]


def test_a_query_leaves_out_what_cannot_be_encoded():
    q = m.build_query([("a..b.local", m.SRV), ("x" * 64 + ".local", m.SRV),
                       (".".join(["x" * 63] * 4) + ".local", m.SRV), ("ok.local", m.A)])
    assert struct.unpack("!H", q[4:6])[0] == 1 and b"\x02ok\x05local\x00" in q


def test_a_query_never_exceeds_one_packet():
    q = m.build_query([(f"{i:060d}.local", m.A) for i in range(100)])
    per_question = 1 + 60 + 1 + 5 + 1 + 4               # labels, root, type, class
    assert len(q) <= 1400 and struct.unpack("!H", q[4:6])[0] == (1400 - 12) // per_question


def test_repeated_records_are_stored_once():
    store = RecordStore()
    for _ in range(1000):
        store.add(m.parse(packet()))
    # the gateway's PTR, SRV, TXT, A and the printer's A: not its PTR nor SRV
    assert len(store.records()) == 5


def test_records_and_instances_are_bounded():
    store = RecordStore(max_records=50, max_instances=3)
    for i in range(100):
        store.add([{"name": "_zycon._tcp.local", "type": m.PTR, "ttl": 1,
                    "data": f"i{i}._zycon._tcp.local"},
                   {"name": f"h{i}.local", "type": m.A, "ttl": 1, "data": f"10.0.0.{i}"}])
    recs = store.records()
    assert len(recs) == 50 and sum(r["type"] == m.PTR for r in recs) == 3


@pytest.fixture
def loopback(monkeypatch):
    """`discover()` with its two sockets replaced by one on 127.0.0.1, so
    that the test, not the network, decides what arrives."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.bind(("127.0.0.1", 0))
    monkeypatch.setattr(d, "_multicast_socket", lambda: None)
    monkeypatch.setattr(d, "_unicast_socket", lambda: s)
    out = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    yield lambda pkt: out.sendto(pkt, s.getsockname())
    out.close()


def test_discover_survives_every_hostile_packet_and_finds_the_gateway(loopback):
    bad_label = label("a.", "_zycon", "_tcp", "local") + b"\x00"
    for pkt in (response(rr(HOST, m.SRV, b"\x00\x00")),           # short SRV
                response(rr(SERVICE, m.PTR, bad_label)),           # unencodable name
                struct.pack("!HHHHHH", 0, 0x8400, 0, 300, 0, 0) + b"\x01a" * 2200 + b"\x00",
                b"\x00" * 5, b"\xff" * 300):
        loopback(pkt)
    loopback(packet())
    [gw] = d.discover(timeout=0.5)
    assert gw.instance == "zycon-4718edd63124"
