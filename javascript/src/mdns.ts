/**
 * DNS messages for mDNS (RFC 6762 / RFC 1035), only what discovery needs:
 * build a query, read the answer, authority and additional records.
 * Compressed names (RFC 1035 §4.1.4) are followed; a pointer loop or a
 * pointer past the end is a malformed packet, never an endless loop. So is
 * a name over 255 bytes (RFC 1035 §3.1), which pointers would otherwise let
 * a 9 kB packet expand into megabytes, and a label type other than plain or
 * pointer.
 *
 * Anyone on the network can send these packets: every failure here is
 * `MalformedPacket`. A label holding a dot cannot be written back as a
 * dotted name, so a record with one is skipped.
 */
export const A = 1, PTR = 12, TXT = 16, AAAA = 28, SRV = 33;
const CLASS_IN = 1, CLASS_MASK = 0x7fff;   // top bit: cache-flush / QU

export class MalformedPacket extends Error {}

export interface DnsRecord { name: string; type: number; ttl: number; data: any }

const enc = new TextEncoder(), dec = new TextDecoder();
const MAX_NAME = 255;

/** The wire form of `name`, or null if it cannot be one. */
function encodeName(name: string): number[] | null {
  const out: number[] = [];
  for (const label of name.replace(/\.$/, "").split(".")) {
    const raw = enc.encode(label);
    if (raw.length === 0 || raw.length > 63) return null;
    out.push(raw.length, ...raw);
  }
  return out.length + 1 > MAX_NAME ? null : [...out, 0];
}

/** A standard query (flags 0) for `[name, type]` questions. A name that
 *  cannot be encoded (it came from the network) is left out, and so is
 *  every question past `maxSize` bytes: one packet, no IP fragments. */
export function buildQuery(questions: [string, number][], id = 0, maxSize = 1400): Uint8Array {
  const body: number[] = [];
  let q = 0;
  for (const [n, t] of questions) {
    const name = encodeName(n);
    if (name === null) continue;
    if (12 + body.length + name.length + 4 > maxSize) break;
    body.push(...name, t >> 8, t & 255, 0, CLASS_IN);
    q++;
  }
  return new Uint8Array([id >> 8, id & 255, 0, 0, q >> 8, q & 255, 0, 0, 0, 0, 0, 0, ...body]);
}

/** `[name, offset after the name where it started]`; the name is null if
 *  a label holds a dot. */
export function readName(d: Uint8Array, off: number): [string | null, number] {
  const labels: string[] = [];
  let end = -1, jumps = 0, size = 1, usable = true;
  for (;;) {
    if (off >= d.length) throw new MalformedPacket("name runs past the end");
    const n = d[off];
    if ((n & 0xc0) === 0xc0) {
      if (off + 1 >= d.length || jumps > 32) throw new MalformedPacket("bad compression pointer");
      if (end < 0) end = off + 2;
      off = ((n & 0x3f) << 8) | d[off + 1];
      jumps++;
      continue;
    }
    if (n & 0xc0) throw new MalformedPacket("unknown label type");
    if (n === 0) return [usable ? labels.join(".") : null, end >= 0 ? end : off + 1];
    size += 1 + n;
    if (size > MAX_NAME || off + 1 + n > d.length) {
      throw new MalformedPacket("name over 255 bytes or past the end");
    }
    const label = dec.decode(d.subarray(off + 1, off + 1 + n));
    usable &&= !label.includes(".");
    labels.push(label);
    off += 1 + n;
  }
}

function ipv6(raw: Uint8Array): string {
  const g = Array.from({ length: 8 }, (_, i) => (raw[2 * i] << 8) | raw[2 * i + 1]);
  let best = -1, len = 0;
  for (let i = 0; i < 8; i++) {
    let j = i;
    while (j < 8 && g[j] === 0) j++;
    if (j - i > len && j - i > 1) { best = i; len = j - i; }
  }
  const hex = g.map((x) => x.toString(16));
  if (best < 0) return hex.join(":");
  return `${hex.slice(0, best).join(":")}::${hex.slice(best + len).join(":")}`;
}

function rdata(d: Uint8Array, off: number, type: number, len: number): any {
  const raw = d.subarray(off, off + len);
  if (type === PTR) return readName(d, off)[0];
  if (type === SRV) {
    if (len < 7) throw new MalformedPacket("SRV record too short");   // fixed fields + a name
    const target = readName(d, off + 6)[0];
    return target === null ? null : { port: (raw[4] << 8) | raw[5], target };
  }
  if (type === TXT) {
    const items: string[] = [];
    for (let i = 0; i < raw.length; i += 1 + raw[i]) items.push(dec.decode(raw.subarray(i + 1, i + 1 + raw[i])));
    return items;
  }
  if (type === A && len === 4) return Array.from(raw).join(".");
  if (type === AAAA && len === 16) return ipv6(raw);
  return raw;
}

/** Every resource record of the message (questions skipped), names lower-case. */
export function parse(d: Uint8Array): DnsRecord[] {
  if (d.length < 12) throw new MalformedPacket("shorter than a DNS header");
  const u16 = (o: number) => (d[o] << 8) | d[o + 1];
  let off = 12;
  for (let i = 0; i < u16(4); i++) off = readName(d, off)[1] + 4;
  const out: DnsRecord[] = [];
  for (let i = 0, n = u16(6) + u16(8) + u16(10); i < n; i++) {
    const [name, after] = readName(d, off);
    off = after;
    if (off + 10 > d.length) throw new MalformedPacket("record header past the end");
    const type = u16(off), cls = u16(off + 2), len = u16(off + 8);
    const ttl = ((d[off + 4] << 24) >>> 0) + ((d[off + 5] << 16) | (d[off + 6] << 8) | d[off + 7]);
    off += 10;
    if (off + len > d.length) throw new MalformedPacket("record data past the end");
    const data = (cls & CLASS_MASK) === CLASS_IN ? rdata(d, off, type, len) : null;
    if (name !== null && data !== null) out.push({ name: name.toLowerCase(), type, ttl, data });
    off += len;
  }
  return out;
}
