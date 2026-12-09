// What crosses the boundary in either direction: the key never ends up in an
// error message nor in a log of the client, a path parameter never changes
// the route, text from the gateway never drives a terminal, a broken answer
// is always a ZyconError. Same cases as the Python SDK.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { inspect } from "node:util";
import { test } from "node:test";

import * as z from "../dist/esm/index.js";
import { fakeFetch } from "./fake.mjs";

const KEY = "eyJSEGRETO-chiave-vera";
const WHOAMI = "GET /api/data/integrations/whoami";
const gw = (routes = {}, token = "tok") => {
  const f = fakeFetch(routes);
  return [new z.Gateway("http://gw", { token, fetch: f }), f.calls];
};

test("a key read with its newline is trimmed", async () => {
  const [g, calls] = gw({ [WHOAMI]: [200, { consumer: "mes" }] }, KEY + "\n");
  await g.whoami();
  assert.equal(calls[0].headers.Authorization, "Bearer " + KEY);
});

for (const token of [KEY + "\r\nX-Injected: 1", KEY + " x", KEY + "Ā", "", " \n", undefined]) {
  test(`a key with impossible characters is refused without quoting it: ${JSON.stringify(token)}`, () => {
    assert.throws(() => new z.Gateway("http://gw", { token, fetch: fakeFetch() }),
                  (e) => e instanceof TypeError && !e.message.includes(KEY));
  });
}

test("a fetch error never quotes the key", async () => {
  const leaky = async (url, init) => { throw new TypeError(`bad header ${init.headers.Authorization}`); };
  const g = new z.Gateway("http://gw", { token: KEY, fetch: leaky });
  await assert.rejects(g.info(), (e) => e instanceof z.Unreachable && !e.message.includes(KEY));
});

test("the key is in no log nor JSON of the client, in ESM and CommonJS", () => {
  const Cjs = createRequire(import.meta.url)("../dist/cjs/index.js").Gateway;
  for (const G of [z.Gateway, Cjs]) {
    const g = new G("https://zycon-x.local", { token: KEY });
    void g.panel;
    for (const text of [inspect(g, { depth: 5, showHidden: true }), JSON.stringify(g), String(Object.keys(g))]) {
      assert.ok(!text.includes(KEY), text);
    }
  }
});

for (const value of [".", "..", ""]) {
  test(`a path parameter cannot change the route: ${JSON.stringify(value)}`, async () => {
    const [g, calls] = gw();
    await assert.rejects(g.read("tag_latest", value), TypeError);
    await assert.rejects(g.action(value, "x"), TypeError);
    await assert.rejects(g.panel.sources.browse(value), TypeError);
    assert.deepEqual(calls, []);
  });
}

test("a name with dots inside is still a name", async () => {
  const [g] = gw({ "GET /api/v1/resources/tag_latest/a..b":
                   [200, { name: "a..b", kind: "tag_latest", quality: "good", ts: 1 }] });
  assert.equal((await g.read("tag_latest", "a..b")).name, "a..b");
});

test("control characters from the gateway are escaped", async () => {
  const hostile = "forbidden\x1b]0;PWNED\x07\x1b[2J\x9b31m · ok";
  for (const path of ["/api/data/integrations/whoami", "/api/data/sources"]) {
    const [g] = gw({ [`GET ${path}`]: [403, { error: hostile }] });
    const call = path.includes("whoami") ? g.whoami() : g.panel.sources.list();
    await assert.rejects(call, (e) => e instanceof z.MissingCapability
      && e.message === "gateway answered 403: forbidden\\x1b]0;PWNED\\x07\\x1b[2J\\x9b31m · ok"
      && e.body.error === hostile);
  }
});

test("a redirect target is escaped in the message", async () => {
  const f = async () => new Response(null, { status: 302, headers: { Location: "http://x/\x1b[2J" } });
  const g = new z.Gateway("http://gw", { token: "tok", fetch: f });
  await assert.rejects(g.info(), (e) => e instanceof z.InvalidResponse && e.message.includes("\\x1b[2J"));
});

test("an answer without its fields is InvalidResponse", async () => {
  const [g] = gw({ "GET /api/v1/capabilities": [200, { capabilities: { a: 1 } }],
                   "GET /api/v1/subscriptions": [200, { subscriptions: [null] }] });
  await assert.rejects(g.catalog(), z.InvalidResponse);
  await assert.rejects(g.subscriptions(), z.InvalidResponse);
});

test("a stream frame that is not an event is InvalidResponse", async () => {
  const [g] = gw({ "GET /api/v1/stream": [200, "data: [1, 2\n\n", { "Content-Type": "text/event-stream" }] });
  const s = await g.stream();
  await assert.rejects(s[Symbol.asyncIterator]().next(), z.InvalidResponse);
});

for (const sig of ["é".repeat(64), "€", "0".repeat(63) + "é"]) {
  test(`a non-ASCII signature is just wrong: ${sig.slice(-2)}`, async () => {
    assert.equal(await z.verifySignature("s", "{}", sig), false);
    await assert.rejects(z.parseWebhook("s", "{}", { "X-ZyCon-Signature": sig }), z.InvalidSignature);
  });
}
