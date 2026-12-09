// Config plane: dry run by default, a failed validation is an answer.
// Stream: hello and pings skipped, errors classified, closable.
import assert from "node:assert/strict";
import { test } from "node:test";

import * as z from "../dist/esm/index.js";
import { fakeFetch } from "./fake.mjs";

const gw = (routes) => {
  const f = fakeFetch(routes);
  return [new z.Gateway("http://gw", { token: "tok", fetch: f }), f.calls];
};
const APPLY = "POST /api/v1/config/apply";

test("apply is a dry run by default", async () => {
  const [g, calls] = gw({ [APPLY]: [200, { ok: true, dry_run: true, prune: false,
                                           diff: { assets: { create: 1 } } }] });
  const r = await g.applyConfig({ assets: [] });
  assert.deepEqual(calls[0].body, { document: { assets: [] }, dry_run: true, prune: false });
  assert.deepEqual([r.ok, r.dryRun, r.diff], [true, true, { assets: { create: 1 } }]);
});

test("validation failure is a result with errors", async () => {
  const [g] = gw({ [APPLY]: [400, { ok: false, dry_run: false, prune: false,
                                    errors: ["bad rule"], diff: {} }] });
  const r = await g.applyConfig({}, { dryRun: false });
  assert.deepEqual([r.ok, r.errors], [false, ["bad rule"]]);
});

test("twin: a malformed request 400 throws", async () => {
  const [g] = gw({ [APPLY]: [400, { error: "invalid dry_run" }] });
  await assert.rejects(g.applyConfig({}), z.BadRequest);
});

const SSE = 'event: endpoint\ndata: {"endpoint": "/api/v1/stream"}\n\n' +
  ": ping\n\n" +
  'event: on_change\ndata: {"type": "on_change", "subject": "l.p", ' +
  '"payload": {"value": 2}, "ts": 5}\n\n';

test("stream yields events without hello and pings", async () => {
  const [g, calls] = gw({ "GET /api/v1/stream": [200, SSE] });
  const got = [];
  for await (const e of await g.stream()) got.push([e.type, e.subject, e.payload]);
  assert.deepEqual(got, [["on_change", "l.p", { value: 2 }]]);
  assert.equal(calls[0].headers.Accept, "text/event-stream");
});

test("stream with the events channel off throws ChannelDisabled", async () => {
  const [g] = gw({ "GET /api/v1/stream": [403, { error: "unauthorized" }] });
  await assert.rejects(g.stream(), z.ChannelDisabled);
});

test("close() ends a stream that would otherwise wait forever", async () => {
  const f = async (_url, init) => new Response(new ReadableStream({
    start(c) {
      c.enqueue(new TextEncoder().encode("event: endpoint\ndata: {}\n\n"));
      init.signal.addEventListener("abort", () => c.error(new Error("aborted")));
    },
  }), { status: 200 });
  const s = await new z.Gateway("http://gw", { token: "t", fetch: f }).stream();
  setTimeout(() => s.close(), 50);
  await assert.rejects((async () => { for await (const _ of s) { /* none */ } })());
});
