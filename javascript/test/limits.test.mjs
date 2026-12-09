// A server that answers in the gateway's place decides how much and how
// slowly it sends. Real HTTP servers on 127.0.0.1: one dripping a byte at a
// time, one sending without end. A call ends at its deadline and refuses an
// oversized body; a healthy stream is not cut by the call's deadline. Same
// cases as the Python SDK.
import assert from "node:assert/strict";
import http from "node:http";
import { after, test } from "node:test";

import * as z from "../dist/esm/index.js";

const servers = [];
after(() => servers.forEach((s) => { s.closeAllConnections?.(); s.close(); }));

function pump(res) {                      // writes for as long as the client reads
  const chunk = Buffer.alloc(65536, 65);
  const more = () => { while (res.write(chunk)); };
  res.on("drain", more);
  more();
}

const MODES = {
  drip(req, res) {                        // headers, then a byte every 300 ms
    res.writeHead(200, { "Content-Type": "application/json", "Content-Length": "1000" });
    const t = setInterval(() => res.write(" "), 300);
    res.on("close", () => clearInterval(t));
  },
  declaredBig(req, res) {
    res.writeHead(200, { "Content-Type": "application/json", "Content-Length": String(2 ** 40) });
    res.flushHeaders();
  },
  endless(req, res) {                     // no length, no end
    res.writeHead(200, { "Content-Type": "application/octet-stream" });
    pump(res);
  },
  sseLongLine(req, res) {
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    res.write("data: ");
    pump(res);
  },
  sseSlowButAlive(req, res) {             // events further apart than the call timeout
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    res.write("event: endpoint\ndata: /api/v1/stream\n\n");   // the gateway's hello, at once
    let i = 0;
    const t = setInterval(() => {
      res.write(`data: {"type": "t", "subject": "s${i}", "ts": 1}\n\n`);
      if (++i === 2) { clearInterval(t); res.end(); }
    }, 1500);
    res.on("close", () => clearInterval(t));
  },
};

async function url(mode) {
  const srv = http.createServer(MODES[mode]).listen(0, "127.0.0.1");
  await new Promise((r) => srv.on("listening", r));
  servers.push(srv);
  return `http://127.0.0.1:${srv.address().port}`;
}

test("a dripping answer ends at the call deadline", async () => {
  const t0 = Date.now();
  await assert.rejects(new z.Gateway(await url("drip"), { token: "tok", timeoutMs: 1000 }).catalog(),
                       z.Unreachable);
  assert.ok(Date.now() - t0 < 2500);
});

for (const mode of ["declaredBig", "endless"]) {
  test(`an oversized JSON answer is refused (${mode})`, async () => {
    const gw = new z.Gateway(await url(mode), { token: "tok", maxResponseBytes: 1 << 20 });
    await assert.rejects(gw.catalog(), (e) => e instanceof z.InvalidResponse && /limit/.test(e.message));
  });
}

test("a download has its own limit", async () => {
  const gw = new z.Gateway(await url("endless"), { token: "tok", maxResponseBytes: 1 << 10,
                                                   maxDownloadBytes: 1 << 21 });
  await assert.rejects(gw.panel.get("/api/backup/download", { raw: true }),
                       (e) => e instanceof z.InvalidResponse && e.message.includes(String(1 << 21)));
});

test("an endless stream line is refused", async () => {
  const s = await new z.Gateway(await url("sseLongLine"), { token: "tok" }).stream({ maxEventBytes: 1 << 16 });
  await assert.rejects(s[Symbol.asyncIterator]().next(),
                       (e) => e instanceof z.InvalidResponse && /limit/.test(e.message));
  s.close();
});

test("a healthy stream outlives the call deadline", async () => {
  const gw = new z.Gateway(await url("sseSlowButAlive"), { token: "tok", timeoutMs: 1000 });
  const got = [];
  for await (const ev of await gw.stream({ idleTimeoutMs: 5000 })) got.push(ev.subject);
  assert.deepEqual(got, ["s0", "s1"]);
});
