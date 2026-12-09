// A redirect never carries the key to another address. Two real HTTP
// servers on 127.0.0.1: the "gateway" redirects every request to the
// "other", which records any Authorization header it receives.
import assert from "node:assert/strict";
import http from "node:http";
import { after, test } from "node:test";

import * as z from "../dist/esm/index.js";

const TOKEN = "chiave-che-non-deve-uscire";
const seen = [];
const servers = [];

async function listen(handler) {
  const srv = http.createServer(handler).listen(0, "127.0.0.1");
  await new Promise((r) => srv.on("listening", r));
  servers.push(srv);
  return srv.address().port;
}

const otherPort = await listen((req, res) => {
  seen.push(req.headers.authorization);
  res.setHeader("Content-Type", "application/json");
  res.end('{"contract_version": "v1"}');
});

async function redirecting(code) {
  const port = await listen((req, res) => {
    res.statusCode = code;
    res.setHeader("Location", `http://localhost:${otherPort}/x`);
    res.end();
  });
  return `http://127.0.0.1:${port}`;
}

after(() => servers.forEach((s) => s.close()));

for (const code of [301, 302, 303, 307, 308]) {
  test(`${code}: refused, the key stays home`, async () => {
    const gw = new z.Gateway(await redirecting(code), { token: TOKEN });
    await assert.rejects(gw.info(), (e) => e instanceof z.InvalidResponse && e.status === code);
    assert.deepEqual(seen, []);
  });
}

test("a redirected POST is refused too", async () => {
  const gw = new z.Gateway(await redirecting(307), { token: TOKEN });
  await assert.rejects(gw.resetCounter("Azzera pezzi"), z.InvalidResponse);
  assert.deepEqual(seen, []);
});

test("a redirected stream is refused too", async () => {
  const gw = new z.Gateway(await redirecting(302), { token: TOKEN });
  await assert.rejects(gw.stream(), z.InvalidResponse);
  assert.deepEqual(seen, []);
});

test("a redirected panel call is refused too", async () => {
  const gw = new z.Gateway(await redirecting(302), { token: TOKEN });
  await assert.rejects(gw.panel.get("/api/system/info"), z.InvalidResponse);
  assert.deepEqual(seen, []);
});
