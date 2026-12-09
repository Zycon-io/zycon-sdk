// Subscriptions: paths, body, secret once and hidden, 409 as Conflict, delete.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Conflict, Gateway, NotFound } from "../dist/esm/index.js";
import { fakeFetch } from "./fake.mjs";

const SUB = { id: 7, point: "Allarme forno", event_type: "alarm_raise",
              url: "https://mes.example/hook", enabled: true, min_interval_s: 0,
              has_secret: true, created_at: 1, last_delivered_at: null, fail_streak: 0 };
const gw = (routes) => {
  const f = fakeFetch(routes);
  return [new Gateway("http://gw", { token: "tok", fetch: f }), f];
};

test("subscribe sends point and url, the secret comes back once and stays hidden", async () => {
  const [g, f] = gw({ "POST /api/v1/subscriptions": [201, { ...SUB, secret: "abc" }] });
  const s = await g.subscribe("Allarme forno", "https://mes.example/hook");
  assert.deepEqual(f.calls[0].body, { point: "Allarme forno", url: "https://mes.example/hook" });
  assert.equal(s.secret, "abc");
  assert.equal(s.eventType, "alarm_raise");
  assert.ok(!JSON.stringify(s).includes("abc"), "secret leaked into JSON");
  assert.ok(!("secret" in s.raw));
});

test("minIntervalS is sent only when given, even when it is 0", async () => {
  const [g, f] = gw({ "POST /api/v1/subscriptions": [201, SUB] });
  await g.subscribe("p", "https://x");
  assert.equal("min_interval_s" in f.calls[0].body, false);
  await g.subscribe("p", "https://x", { minIntervalS: 0 });
  assert.equal(f.calls[1].body.min_interval_s, 0);
});

test("the list never carries a secret", async () => {
  const [g] = gw({ "GET /api/v1/subscriptions": [200, { subscriptions: [SUB] }] });
  const [s] = await g.subscriptions();
  assert.equal(s.id, 7);
  assert.equal(s.secret, undefined);
  assert.equal(s.hasSecret, true);
});

for (const body of [{ error: "already subscribed to this point" },
                    { error: "subscription limit reached", limit: 20 }]) {
  test(`409 ${body.error} is Conflict`, async () => {
    const [g] = gw({ "POST /api/v1/subscriptions": [409, body] });
    await assert.rejects(g.subscribe("p", "https://x"),
                         (e) => e instanceof Conflict && e.body.error === body.error);
  });
}

test("unsubscribe deletes by id; someone else's is NotFound", async () => {
  const [g, f] = gw({ "DELETE /api/v1/subscriptions/7": [200, { deleted: true }],
                      "DELETE /api/v1/subscriptions/8": [404, { error: "not found" }] });
  await g.unsubscribe(7);
  assert.equal(f.calls[0].method, "DELETE");
  await assert.rejects(g.unsubscribe(8), NotFound);
});
