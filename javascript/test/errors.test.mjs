// Each refusal of the gateway becomes ITS error, and next to it a sane
// answer does not (every negation has its twin).
import assert from "node:assert/strict";
import { test } from "node:test";

import * as z from "../dist/esm/index.js";
import { fakeFetch } from "./fake.mjs";

const ROOT = "GET /api/v1/capabilities";
const gw = (status, body, headers) =>
  new z.Gateway("http://gw", { token: "tok", fetch: fakeFetch({ [ROOT]: [status, body, headers] }) });

const cases = [
  [401, { error: "unauthorized" }, z.Unauthorized],
  [403, { error: "unauthorized" }, z.ChannelDisabled],
  [403, { error: "forbidden" }, z.MissingCapability],
  [404, { error: "not found" }, z.NotFound],
  [400, { error: "unknown resource kind" }, z.BadRequest],
  [503, { error: "resources unavailable" }, z.Unavailable],
  [429, { error: "rate_limited" }, z.RateLimited],
  [500, { error: "boom" }, z.InvalidResponse],
];
for (const [status, body, cls] of cases) {
  test(`${status} ${body.error} -> ${cls.name}`, async () => {
    const e = await gw(status, body).catalog().catch((x) => x);
    assert.ok(e instanceof cls, `got ${e?.name}`);
    assert.ok(e instanceof z.ZyconError);
    assert.equal(e.status, status);
    assert.deepEqual(e.body, body);
  });
}

test("twin: 200 returns the catalog", async () => {
  const c = await gw(200, { contract_version: "v1", capabilities: [], vocabulary: {} }).catalog();
  assert.deepEqual([c.points, c.contractVersion], [[], "v1"]);
});

test("429 carries Retry-After in seconds", async () => {
  const e = await gw(429, { error: "rate_limited" }, { "Retry-After": "3" }).catalog().catch((x) => x);
  assert.equal(e.retryAfter, 3);
});

test("403 with an unknown body is missing capability, not channel off", async () => {
  await assert.rejects(gw(403, "<html>").catalog(), z.MissingCapability);
});

test("200 that is not JSON is invalid, not empty", async () => {
  await assert.rejects(gw(200, "<html>").catalog(), z.InvalidResponse);
});

test("no HTTP answer is unreachable", async () => {
  const down = async () => { throw new TypeError("fetch failed"); };
  await assert.rejects(new z.Gateway("http://gw", { token: "t", fetch: down }).catalog(),
                       z.Unreachable);
});

test("a token is required", () => {
  assert.throws(() => new z.Gateway("http://gw", { token: "" }), TypeError);
});
