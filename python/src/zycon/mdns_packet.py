"""DNS messages for mDNS (RFC 6762 / RFC 1035), only what discovery needs:
build a query, read the answer, additional and authority records.

Names may be compressed (RFC 1035 §4.1.4): a two-byte pointer (top bits
11) to an earlier offset. A pointer loop or a pointer past the end is a
malformed packet, never an endless loop. So is a name over 255 bytes
(RFC 1035 §3.1), which pointers would otherwise let a 9 kB packet expand
into megabytes, and a label type other than plain or pointer.

Anyone on the network can send these packets: every failure here is
`MalformedPacket`, never another exception. A label holding a dot cannot be
written back as a dotted name, so a record with one is skipped.
"""
import ipaddress
import struct

A, PTR, TXT, AAAA, SRV = 1, 12, 16, 28, 33
CLASS_IN = 1
_CLASS_MASK = 0x7FFF        # top bit = cache-flush in answers, QU in questions


class MalformedPacket(ValueError):
    pass


MAX_NAME = 255


def encode_name(name):
    out = b""
    for label in name.rstrip(".").split("."):
        raw = label.encode("utf-8")
        if not 0 < len(raw) < 64:
            raise ValueError("bad DNS label")
        out += bytes([len(raw)]) + raw
    if len(out) + 1 > MAX_NAME:
        raise ValueError("DNS name over 255 bytes")
    return out + b"\x00"


def build_query(questions, qid=0, max_size=1400):
    """`questions` is a list of `(name, type)`. Flags 0: a standard query.
    A name that cannot be encoded (it came from the network) is left out,
    and so is every question past `max_size` bytes: one packet, no IP
    fragments."""
    body, count = b"", 0
    for name, rtype in questions:
        try:
            q = encode_name(name) + struct.pack("!HH", rtype, CLASS_IN)
        except ValueError:
            continue
        if 12 + len(body) + len(q) > max_size:
            break
        body, count = body + q, count + 1
    return struct.pack("!HHHHHH", qid, 0, count, 0, 0, 0) + body


def read_name(data, off):
    """`(name, offset after the name in the original position)`; the name
    is None if a label holds a dot."""
    labels, end, jumps, size, usable = [], None, 0, 1, True
    while True:
        if off >= len(data):
            raise MalformedPacket("name runs past the end")
        n = data[off]
        if n & 0xC0 == 0xC0:
            if off + 1 >= len(data) or jumps > 32:
                raise MalformedPacket("bad compression pointer")
            if end is None:
                end = off + 2
            off, jumps = ((n & 0x3F) << 8) | data[off + 1], jumps + 1
            continue
        if n & 0xC0:
            raise MalformedPacket("unknown label type")
        if n == 0:
            return (".".join(labels) if usable else None), (end if end is not None else off + 1)
        size += 1 + n
        if size > MAX_NAME or off + 1 + n > len(data):
            raise MalformedPacket("name over 255 bytes or past the end")
        label = data[off + 1:off + 1 + n].decode("utf-8", "replace")
        usable = usable and "." not in label
        labels.append(label)
        off += 1 + n


def _rdata(data, off, rtype, length):
    raw = data[off:off + length]
    if rtype == PTR:
        return read_name(data, off)[0]
    if rtype == SRV:
        if length < 7:                          # priority, weight, port, a name
            raise MalformedPacket("SRV record too short")
        prio, weight, port = struct.unpack("!HHH", raw[:6])
        target = read_name(data, off + 6)[0]
        return None if target is None else {"port": port, "target": target}
    if rtype == TXT:
        items, i = [], 0
        while i < len(raw):
            items.append(raw[i + 1:i + 1 + raw[i]].decode("utf-8", "replace"))
            i += 1 + raw[i]
        return items
    if rtype == A and length == 4:
        return ".".join(str(b) for b in raw)
    if rtype == AAAA and length == 16:
        return str(ipaddress.IPv6Address(raw))
    return raw


def parse(data):
    """Every resource record in the message, as dicts with lower-case
    `name`, `type`, `ttl`, `data`. Questions are skipped."""
    if len(data) < 12:
        raise MalformedPacket("shorter than a DNS header")
    _id, _flags, qd, an, ns, ar = struct.unpack("!HHHHHH", data[:12])
    off = 12
    for _ in range(qd):
        off = read_name(data, off)[1] + 4
    records = []
    for _ in range(an + ns + ar):
        name, off = read_name(data, off)
        if off + 10 > len(data):
            raise MalformedPacket("record header past the end")
        rtype, rclass, ttl, length = struct.unpack("!HHIH", data[off:off + 10])
        off += 10
        if off + length > len(data):
            raise MalformedPacket("record data past the end")
        rdata = _rdata(data, off, rtype, length) if rclass & _CLASS_MASK == CLASS_IN else None
        if name is not None and rdata is not None:
            records.append({"name": name.lower(), "type": rtype, "ttl": ttl, "data": rdata})
        off += length
    return records
