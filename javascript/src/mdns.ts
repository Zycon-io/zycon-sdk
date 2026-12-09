/**
 * DNS messages for mDNS (RFC 6762 / RFC 1035), only what discovery needs:
 * build a query, read the answer, authority and additional records.
 * Compressed names (RFC 1035 §4.1.4) are followed; a pointer loop or a
 * pointer past the end is a malformed packet, never an endless loop.
 */
export const A = 1, PTR = 12, TXT = 16, AAAA = 28, SRV = 33;
const CLASS_IN = 1, CLASS_MASK = 0x7fff;   // top bit: cache-flush / QU

export class MalformedPacket extends Error {}

export interface DnsRecord { name: string; type: number; ttl: number; data: any }

const enc = new TextEncoder(), dec = new TextDecoder();

function encodeName(name: string): number[] {
  const out: number[] = [];
  for (const label of name.replace(/\.$/, "").split(".")) {
    const raw = enc.encode(label);
    if (raw.length === 0 || raw.length > 63) throw new Error(`bad DNS label in ${name}`);
    out.push(raw.length, ...raw);
  }
  return [...out, 0];
}

/** A standard query (flags 0) for `[name, type]` questions. */
export function buildQuery(questions: [string, number][], id = 0): Uint8Array {
  const body = questions.flatMap(([n, t]) => [...encodeName(n), t >> 8, t & 255, 0, CLASS_IN]);
  const q = questions.length;
  return new Uint8Array([id >> 8, id & 255, 0, 0, q >> 8, q & 255, 0, 0, 0, 0, 0, 0, ...body]);
}

/** `[name, offset after the name where it started]`. */
export function readName(d: Uint8Array, off: number): [string, number] {
  const labels: string[] = [];
  let end = -1, jumps = 0;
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
    if (n === 0) return [labels.join("."), end >= 0 ? end : off + 1];
    labels.push(dec.decode(d.subarray(off + 1, off + 1 + n)));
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
  if (type === SRV) return { port: (raw[4] << 8) | raw[5], target: readName(d, off + 6)[0] };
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
    if ((cls & CLASS_MASK) === CLASS_IN) out.push({ name: name.toLowerCase(), type, ttl, data: rdata(d, off, type, len) });
    off += len;
  }
  return out;
}
