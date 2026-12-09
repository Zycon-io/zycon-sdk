// mDNS answers from someone who is not a gateway: anyone on the network can
// send them. None of them may reject `discover()` or, through an exception in
// its timer, end the whole process; none may pile up memory; the real gateway
// answering next to them is still found. Same cases as the Python SDK.
import assert from "node:assert/strict";
import dgram from "node:dgram";
import { readFileSync, readdirSync, readlinkSync } from "node:fs";
import { test } from "node:test";

import { discover } from "../dist/esm/discover.js";
import { A, MalformedPacket, PTR, SRV, buildQuery, parse } from "../dist/esm/mdns.js";
import { RecordStore } from "../dist/esm/records.js";

const bytes = (...parts) => Uint8Array.from(parts.flatMap((p) => [...p]));
const label = (...ps) => bytes(...ps.map((p) => [p.length, ...new TextEncoder().encode(p)]));
const u16 = (n) => [n >> 8, n & 255];
const rr = (name, type, rdata, cls = 0x8001) =>
  bytes(name, [...u16(type), ...u16(cls), 0, 0, 0, 120, ...u16(rdata.length)], rdata);
const response = (...recs) => bytes([0, 0, 0x84, 0, 0, 0, ...u16(recs.length), 0, 0, 0, 0], ...recs);

const SERVICE = bytes(label("_zycon", "_tcp", "local"), [0]);
const INSTANCE = bytes(label("zycon-4718edd63124"), [0xc0, 0x0c]);
const HOST = bytes(label("zycon-4718edd63124", "local"), [0]);
const GOOD = response(rr(SERVICE, PTR, INSTANCE, 1), rr(INSTANCE, SRV, bytes([0, 0, 0, 0, 0, 80], HOST)),
                      rr(HOST, A, [192, 168, 1, 44]));
const SHORT_SRV = response(rr(HOST, SRV, [0, 0]));
const BAD_LABEL = response(rr(SERVICE, PTR, bytes(label("a.", "_zycon", "_tcp", "local"), [0])));
// amplification: 2200 labels reached through a pointer by every record
const AMP = bytes([0, 0, 0x84, 0, 0, 0, ...u16(300), 0, 0, 0, 0], ...Array(2200).fill([1, 97]), [0],
                  ...Array(300).fill([0xc0, 12, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0]));

test("an SRV shorter than its fixed fields is malformed", () => {
  assert.throws(() => parse(SHORT_SRV), MalformedPacket);
});

test("a name over 255 bytes is malformed", () => {
  assert.throws(() => parse(AMP), MalformedPacket);
});

test("a reserved label type is malformed", () => {
  assert.throws(() => parse(response(rr(bytes([0x41], Array(65).fill(120), [0]), A, [0, 0, 0, 0]))),
                MalformedPacket);
});

test("a label with a dot skips only its record", () => {
  const recs = parse(response(rr(SERVICE, PTR, bytes(label("a.", "_zycon", "_tcp", "local"), [0])),
                              rr(HOST, A, [10, 0, 0, 1])));
  assert.deepEqual(recs.map((r) => r.type), [A]);
});

test("a query leaves out what cannot be encoded and fits one packet", () => {
  const q = buildQuery([["a..b.local", SRV], ["x".repeat(64) + ".local", SRV],
                        [Array(4).fill("x".repeat(63)).join(".") + ".local", SRV], ["ok.local", A]]);
  assert.equal((q[4] << 8) | q[5], 1);
  const big = buildQuery(Array.from({ length: 100 }, (_, i) => [String(i).padStart(60, "0") + ".local", A]));
  assert.ok(big.length <= 1400);
  assert.equal((big[4] << 8) | big[5], Math.floor((1400 - 12) / (1 + 60 + 1 + 5 + 1 + 4)));
});

test("repeated records are stored once, and records and instances are bounded", () => {
  const store = new RecordStore();
  for (let i = 0; i < 1000; i++) store.add(parse(GOOD));
  assert.equal(store.all().length, 3);
  const small = new RecordStore(50, 3);
  for (let i = 0; i < 100; i++) {
    small.add([{ name: "_zycon._tcp.local", type: PTR, ttl: 1, data: `i${i}._zycon._tcp.local` },
               { name: `h${i}.local`, type: A, ttl: 1, data: `10.0.0.${i}` }]);
  }
  assert.equal(small.all().length, 50);
  assert.equal(small.all().filter((r) => r.type === PTR).length, 3);
});

// This process's own UDP ports, from the socket inodes of its descriptors.
function ownUdpPorts() {
  const inodes = new Set(readdirSync("/proc/self/fd").map((fd) => {
    try { return /^socket:\[(\d+)\]$/.exec(readlinkSync(`/proc/self/fd/${fd}`))?.[1]; } catch { return undefined; }
  }).filter(Boolean));
  return readFileSync("/proc/net/udp", "utf8").split("\n").slice(1)
    .map((l) => l.trim().split(/\s+/)).filter((f) => inodes.has(f[9]))
    .map((f) => parseInt(f[1].split(":")[1], 16));
}

test("discover survives every hostile packet and finds the gateway",
     { skip: process.platform !== "linux" && "reads /proc to find its sockets" }, async () => {
  const running = discover({ timeout: 1500 });
  await new Promise((r) => setTimeout(r, 300));
  const out = dgram.createSocket("udp4");
  for (const port of ownUdpPorts()) {
    for (const pkt of [SHORT_SRV, BAD_LABEL, AMP, new Uint8Array(5), GOOD]) {
      await new Promise((r) => out.send(pkt, port, "127.0.0.1", r));
    }
  }
  out.close();
  const found = await running;
  assert.ok(found.some((g) => g.instance === "zycon-4718edd63124"));
});
