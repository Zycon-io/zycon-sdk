// What the client sends: paths, encoding, header, body.
import assert from "node:assert/strict";
import { test } from "node:test";

import * as z from "../dist/esm/index.js";
import { fakeFetch } from "./fake.mjs";

const NAME = "Laminatore · potenza attiva";
const ENC = "Laminatore%20%C2%B7%20potenza%20attiva";
const READING = { name: NAME, kind: "tag_latest", value: 80.5, quality: "good", ts: 1.5,
                  semantics: { unit: "kW", range: { min: null, max: null },
                               topology: { asset_id: 1, name: "Laminatore" } } };
const make = (routes) => {
  const f = fakeFetch(routes);
  return [new z.Gateway("http://gw/", { token: "tok", fetch: f }), f.calls];
};

test("read encodes the name and sends the token only in the header", async () => {
  const [g, calls] = make({ [`GET /api/v1/resources/tag_latest/${ENC}`]: [200, READING] });
  const r = await g.read("tag_latest", NAME);
  assert.deepEqual([r.value, r.good, r.semantics.unit, r.semantics.asset],
                   [80.5, true, "kW", "Laminatore"]);
  assert.equal(calls[0].url, `http://gw/api/v1/resources/tag_latest/${ENC}`);
  assert.equal(calls[0].headers.Authorization, "Bearer tok");
  assert.ok(!calls[0].url.includes("tok"));
});

test("action without value sends no body", async () => {
  const [g, calls] = make({ "POST /api/v1/actions/reset_counter/c1": [200, { ok: true }] });
  assert.equal((await g.resetCounter("c1")).ok, true);
  assert.equal(calls[0].body, undefined);
});

test("action with value sends it even when falsy", async () => {
  const [g, calls] = make({ "POST /api/v1/actions/write_setpoint/sp": [200, { ok: true }] });
  await g.writeSetpoint("sp", 0);
  assert.deepEqual(calls[0].body, { value: 0 });
});

test("a refused command is an answer, not an error", async () => {
  const [g] = make({ "POST /api/v1/actions/write_setpoint/sp":
                     [409, { ok: false, error: "external access disabled" }] });
  const r = await g.writeSetpoint("sp", 1);
  assert.deepEqual([r.ok, r.error], [false, "external access disabled"]);
});

test("ok must be literally true", async () => {
  const [g] = make({ "POST /api/v1/actions/force_poll/s": [200, { ok: "yes" }] });
  assert.equal((await g.action("force_poll", "s")).ok, false);
});

test("readPoint refuses a command point", async () => {
  const g = new z.Gateway("http://gw", { token: "t", fetch: fakeFetch() });
  await assert.rejects(g.readPoint({ name: "x", kind: "command", type: "reset_counter" }), TypeError);
});

test("info, whoami and catalog.find", async () => {
  const [g] = make({
    "GET /api/v1/": [200, { contract_version: "v1",
      device: { name: "zycon-1", channels: { rest: true, events: false } },
      your_key: { name: "MES", capabilities: ["live", "list"] } }],
    "GET /api/data/integrations/whoami": [200, { consumer: "MES", scope: ["live"] }],
    "GET /api/v1/capabilities": [200, { capabilities: [{ id: 1, name: "A", kind: "read",
      type: "counter", required_scope: "live" }], vocabulary: {} }],
  });
  const i = await g.info();
  assert.deepEqual([i.deviceName, i.channels.events, i.capabilities], ["zycon-1", false, ["live", "list"]]);
  assert.equal((await g.whoami()).name, "MES");
  const c = await g.catalog();
  assert.equal(c.find("A").requiredScope, "live");
  assert.equal(c.find("A", "command"), null);
});
