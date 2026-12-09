// Webhook verification against a signature computed the way the gateway
// computes it (hmac sha256 hexdigest of the raw body), here with node:crypto,
// independently of the SDK's Web Crypto code.
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";

import * as z from "../dist/esm/index.js";

const SECRET = "s3cret";
const BODY = JSON.stringify({ type: "alarm_raise", subject: "A12", payload: { sev: 2 }, ts: 1.5 });
const SIG = createHmac("sha256", SECRET).update(BODY).digest("hex");

test("a correctly signed delivery parses (string, bytes and Headers)", async () => {
  const ev = await z.parseWebhook(SECRET, BODY, { "x-zycon-signature": SIG,
                                                  "X-ZyCon-Idempotency-Key": "k1" });
  assert.deepEqual([ev.type, ev.subject, ev.payload, ev.idempotencyKey],
                   ["alarm_raise", "A12", { sev: 2 }, "k1"]);
  const buf = Buffer.from(BODY);
  const ev2 = await z.parseWebhook(SECRET, buf, new Headers({ "X-ZyCon-Signature": SIG }));
  assert.equal(ev2.subject, "A12");
});

for (const [label, headers] of [["none", {}], ["empty", { "X-ZyCon-Signature": "" }],
                                ["one digit off", { "X-ZyCon-Signature": SIG.slice(0, -1) + "0" }]]) {
  test(`signature ${label} is refused`, async () => {
    await assert.rejects(z.parseWebhook(SECRET, BODY, headers), z.InvalidSignature);
  });
}

test("the wrong secret is refused, the right one accepted", async () => {
  assert.equal(await z.verifySignature("other", BODY, SIG), false);
  assert.equal(await z.verifySignature(SECRET, BODY, SIG), true);
});

test("a tampered body is refused", async () => {
  assert.equal(await z.verifySignature(SECRET, BODY.replace("A12", "A13"), SIG), false);
});

test("without a global Web Crypto (early Node 18) the node:crypto fallback signs the same", async () => {
  const desc = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  Object.defineProperty(globalThis, "crypto", { value: undefined, configurable: true });
  try {
    assert.equal(globalThis.crypto, undefined);
    assert.equal(await z.sign(SECRET, BODY), SIG);
  } finally {
    if (desc) Object.defineProperty(globalThis, "crypto", desc);
    else delete globalThis.crypto;          // Node 18: inherited, not own
  }
});
