// The panel layer: paths, options, answers of every shape, refusals.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfirmationRequired, Gateway, MissingCapability, NeverWithKey,
         ZoneRequired } from "../dist/esm/index.js";

// A fetch that keeps the request body as it was sent (FormData, bytes, text).
function fake(routes) {
  const calls = [];
  const fn = async (url, init = {}) => {
    const key = `${init.method || "GET"} ${new URL(url).pathname}`;
    calls.push({ url, init });
    if (!(key in routes)) throw new Error(`unexpected ${key}`);
    const [status, body, headers] = routes[key];
    const payload = body instanceof Uint8Array || typeof body === "string" ? body : JSON.stringify(body);
    return new Response(payload, { status, headers: headers ?? { "Content-Type": "application/json" } });
  };
  return [new Gateway("http://gw", { token: "tok", fetch: fn }), calls];
}

test("typed call encodes path params and sends the JSON body", async () => {
  // `/` and `#` would split the path or cut it: only an encoded name survives
  const [g, c] = fake({ "PUT /api/data/counters/Pezzi%2F1%20%C2%B7%20%23a": [200, { ok: true }] });
  assert.deepEqual(await g.panel.counters.update("Pezzi/1 · #a", { body: { unit: "pz" } }), { ok: true });
  assert.equal(c[0].init.body, JSON.stringify({ unit: "pz" }));
  assert.equal(c[0].init.headers.Authorization, "Bearer tok");
});

test("a list answer is returned as a list", async () => {
  const [g] = fake({ "GET /api/data/sources": [200, [{ id: 1 }, { id: 2 }]] });
  assert.deepEqual(await g.panel.sources.list(), [{ id: 1 }, { id: 2 }]);
});

test("query arrays repeat the key; raw body goes as bytes", async () => {
  const [g, c] = fake({ "POST /api/data/backup/manifesto": [200, { ok: true }] });
  const data = new TextEncoder().encode("ZYBAK");
  await g.panel.backup.manifest({ data, query: { sezione: ["dati", "rete"] } });
  assert.ok(c[0].url.endsWith("?sezione=dati&sezione=rete"));
  assert.equal(c[0].init.body, data);
  assert.equal(c[0].init.headers["Content-Type"], "application/octet-stream");
});

test("raw operations return bytes even for JSON-looking content", async () => {
  const [g] = fake({ "POST /api/data/backup/archivio": [200, '{"looks":"json"}'] });
  const out = await g.panel.backup.createArchive();
  assert.ok(out instanceof Uint8Array);
  assert.equal(new TextDecoder().decode(out), '{"looks":"json"}');
});

test("multipart upload carries the file and the field", async () => {
  const [g, c] = fake({ "POST /api/data/reti/ota/verify": [200, { ok: true }] });
  await g.panel.updates.verifyPackage({ fields: { manifest: "eyJ.x.y" },
                                        files: { artifact: ["p.zip", new Uint8Array([80, 75, 3, 4])] } });
  const fd = c[0].init.body;
  assert.ok(fd instanceof FormData);
  assert.equal(fd.get("manifest"), "eyJ.x.y");
  assert.equal(fd.get("artifact").name, "p.zip");
  assert.deepEqual([...new Uint8Array(await fd.get("artifact").arrayBuffer())], [80, 75, 3, 4]);
});

test("an empty answer is null", async () => {
  const [g] = fake({ "DELETE /api/data/assets/3": [200, ""] });
  assert.equal(await g.panel.assets.delete(3), null);
});

test("panel refusals have their own error, still MissingCapability", async () => {
  for (const [body, cls, attr, value] of [
    [{ error: "zone_required", zone: "rete" }, ZoneRequired, "zone", "rete"],
    [{ error: "never_with_key", motivo: "conia credenziali" }, NeverWithKey, "reason", "conia credenziali"]]) {
    // `zone_required` is what gateways before 2026-11-12 answer; the mapping
    // stays for them. The route is only the vehicle of the refusal.
    const [g] = fake({ "POST /api/data/reti/network/discard": [403, body] });
    const e = await g.panel.network.discard().catch((x) => x);
    assert.ok(e instanceof cls && e instanceof MissingCapability);
    assert.equal(e[attr], value);
  }
});

test("twin: a role without the bit is plain MissingCapability", async () => {
  const [g] = fake({ "POST /api/data/reti/network/discard": [403, { error: "forbidden" }] });
  const e = await g.panel.network.discard().catch((x) => x);
  assert.equal(e.constructor, MissingCapability);
});

test("428 is ConfirmationRequired with the token", async () => {
  const [g] = fake({ "POST /api/data/signals/5/write": [428, { confirm_token: "abc" }] });
  const e = await g.panel.signals.write(5, { body: { value: 1 } }).catch((x) => x);
  assert.ok(e instanceof ConfirmationRequired);
  assert.deepEqual(e.body, { confirm_token: "abc" });
});

test("covers matches concrete paths against this key's routes", async () => {
  const [g] = fake({ "GET /api/v1/pannello": [200, { rotte: [
    { metodo: "GET", rotta: "/api/data/sources/<int:sid>/browse" },
    { metodo: "GET", rotta: "/api/data/signals/<key>/live" }] }] });
  assert.ok(await g.panel.covers("get", "/api/data/sources/12/browse"));
  assert.ok(await g.panel.covers("GET", "/api/data/signals/lam.p/live?x=1"));
  assert.ok(!(await g.panel.covers("GET", "/api/data/sources/abc/browse")));
  assert.ok(!(await g.panel.covers("POST", "/api/data/sources/12/browse")));
});
