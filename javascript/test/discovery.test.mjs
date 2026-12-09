// The mDNS reader on packets written byte by byte here (not with the SDK's
// own encoder): compressed names, another service's records to ignore,
// repeated records, the cache-flush bit. Same cases as the Python SDK.
import assert from "node:assert/strict";
import { test } from "node:test";

import { assemble, missing } from "../dist/esm/discovered.js";
import { A, AAAA, MalformedPacket, PTR, SRV, TXT, buildQuery, parse } from "../dist/esm/mdns.js";

const bytes = (...parts) => Uint8Array.from(parts.flatMap((p) => [...p]));
const label = (...ps) => bytes(...ps.map((p) => [p.length, ...new TextEncoder().encode(p)]));
const u16 = (n) => [n >> 8, n & 255];
const rr = (name, type, rdata, cls = 0x8001) =>
  bytes(name, [...u16(type), ...u16(cls), 0, 0, 0, 120, ...u16(rdata.length)], rdata);
const response = (...recs) => bytes([0, 0, 0x84, 0, 0, 0, ...u16(recs.length), 0, 0, 0, 0], ...recs);

const SERVICE = bytes(label("_zycon", "_tcp", "local"), [0]);     // at offset 12
const INSTANCE = bytes(label("zycon-4718edd63124"), [0xc0, 0x0c]); // compressed
const HOST = bytes(label("zycon-4718edd63124", "local"), [0]);
const SRV_RD = bytes([0, 0, 0, 0, 0, 80], HOST);
const TXT_RD = bytes([13], new TextEncoder().encode("product=zycon"), [11], new TextEncoder().encode("api=/api/v1"));
const OTHER = bytes(label("_ipp", "_tcp", "local"), [0]);
const PRINTER = bytes(label("printer"), OTHER);
const PRN_HOST = bytes(label("printer", "local"), [0]);

const packet = () => response(
  rr(SERVICE, PTR, INSTANCE, 0x0001), rr(INSTANCE, SRV, SRV_RD), rr(INSTANCE, TXT, TXT_RD),
  rr(HOST, A, [192, 168, 1, 44]),
  // someone else's service, complete with SRV and address: only the PTR filter keeps it out
  rr(OTHER, PTR, PRINTER), rr(PRINTER, SRV, bytes([0, 0, 0, 0, 2, 119], PRN_HOST)),
  rr(PRN_HOST, A, [192, 168, 1, 50]));

test("a full answer becomes one gateway", () => {
  const [gw, ...rest] = assemble(parse(packet()));
  assert.deepEqual(rest, []);
  assert.deepEqual([gw.instance, gw.host, gw.port, gw.addresses, gw.api, gw.url],
    ["zycon-4718edd63124", "zycon-4718edd63124.local", 80, ["192.168.1.44"], "/api/v1", "http://192.168.1.44"]);
  assert.deepEqual(gw.txt, { product: "zycon", api: "/api/v1" });
});

test("a compressed name is read through the pointer", () => {
  assert.ok(parse(packet()).some((r) => r.name === "zycon-4718edd63124._zycon._tcp.local"));
});

test("another service is ignored (twin of the full answer)", () => {
  assert.deepEqual(assemble(parse(packet())).map((g) => g.instance), ["zycon-4718edd63124"]);
});

test("repeated answers give one gateway and one address", () => {
  const gws = assemble([...parse(packet()), ...parse(packet())]);
  assert.equal(gws.length, 1);
  assert.deepEqual(gws[0].addresses, ["192.168.1.44"]);
});

test("a non-standard port and IPv6 only go into the url", () => {
  const v6 = [0xfe, 0x80, ...new Array(13).fill(0), 1];
  const recs = parse(response(rr(SERVICE, PTR, INSTANCE), rr(INSTANCE, SRV, bytes([0, 0, 0, 0, 0x20, 0xfb], HOST)),
    rr(HOST, AAAA, v6)));
  assert.equal(assemble(recs)[0].url, "http://[fe80::1]:8443");
});

test("missing asks for what is not there yet", () => {
  const recs = parse(response(rr(SERVICE, PTR, INSTANCE)));
  const inst = "zycon-4718edd63124._zycon._tcp.local";
  assert.deepEqual(missing(recs), [[inst, SRV], [inst, TXT]]);
  assert.deepEqual(assemble(recs), []);
});

test("a pointer loop is malformed, not endless", () => {
  assert.throws(() => parse(Uint8Array.from([0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0xc0, 0x0c])), MalformedPacket);
});

test("the query asks PTR for the service", () => {
  const q = buildQuery([["_zycon._tcp.local", PTR]]);
  assert.deepEqual([...q.subarray(4, 6)], [0, 1]);
  assert.deepEqual([...q.subarray(12)], [...SERVICE, 0, 12, 0, 1]);
});
