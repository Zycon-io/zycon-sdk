# zycon — JavaScript / TypeScript SDK for the Zycon gateway

## Guides

One guide per panel area (what the key needs, examples, typical errors):
[italiano](../docs/it/00-da-dove-cominciare.md) · [English](../docs/en/00-getting-started.md).


Connect your own systems (MES, ERP, CMMS, SCADA, web apps, Node-RED) to a
Zycon gateway: read live values and history, send commands, receive
events, manage the configuration as code. It speaks the gateway's
integration API (`/api/v1`) — the same API, errors and names as the Python
SDK in `../python`, in camelCase.

Runs everywhere `fetch` does: Node 18+ (`import` **and** `require`, so
Node-RED works), browsers, Deno, Bun. No runtime dependency; types included.

## On the gateway, once

1. **Integrazioni esterne** → switch on the channel you need.
2. **Cosa esporre** → choose the points to expose.
3. **Accessi & token** → create a key with only the capabilities it needs.

## Install

Until it is published on npm, build a package from this folder and
install that file:

```bash
cd javascript && npm install && npm pack          # -> zycon-0.1.0.tgz
cd /your/project && npm install /path/to/zycon-0.1.0.tgz
```

## Use

```js
import { Gateway } from "zycon";            // or: const { Gateway } = require("zycon");

// NODE_EXTRA_CA_CERTS=gateway.pem node app.js — see «HTTPS» below
const gw = new Gateway("https://zycon-4718edd63124.local", { token: process.env.ZYCON_TOKEN });

for (const point of await gw.points()) {
  if (point.kind === "read") {
    const r = await gw.readPoint(point);
    console.log(r.name, r.value, r.semantics.unit, r.quality);
  }
}

const result = await gw.writeSetpoint("Forno · temperatura obiettivo", 180);
if (!result.ok) console.log("refused:", result.error);   // an answer, not an exception
```

| capability | allows |
|---|---|
| `list` | `info()`, `points()`, `catalog()`, `openapi()` |
| `live` | `read()` of current values, `stream()` |
| `history` | `read("history", ...)` |
| `control` | `action()`, `writeSetpoint()`, `resetCounter()` |
| `config` | `exportConfig()` |
| `config` + `config_apply` | `applyConfig()` (dry run included); gateway 1.125.0 or later |

## Find the gateway without its IP (Node only)

Gateways announce themselves with mDNS on the local network. It needs UDP
multicast, so it is **Node.js only**, from its own entry point: **a browser cannot do it** (there is no mDNS API in
browsers), and `import "zycon"` never loads it, so the main package keeps
working in browsers, Deno and Bun.

```js
import { discover } from "zycon/discover";      // or require("zycon/discover")
import { Gateway } from "zycon";
const found = await discover({ timeout: 3000 });
for (const g of found) console.log(g.instance, g.host);   // zycon-4718edd63124 zycon-4718edd63124.local
const gw = new Gateway(`https://${found[0].host}`, { token });  // NODE_EXTRA_CA_CERTS=gateway.pem
```

An mDNS answer can come from anyone on the network: send the key only over
https:// with the gateway's certificate, never to `g.url` (plain http to
whoever answered).

Local network only (mDNS does not cross routers), IPv4. It works next to
avahi or Bonjour already running on the machine; a firewall must let
mDNS (UDP 5353) in.

## When something is refused

Every error is a `ZyconError` with `status` and `body`; each cause has its
own class because the fix differs:

| error | HTTP | what to do |
|---|---|---|
| `Unreachable` | — | network, address, TLS, timeout |
| `Unauthorized` | 401 | key invalid, expired or revoked: mint a new one |
| `ChannelDisabled` | 403 | switch the channel on in «Integrazioni esterne» |
| `MissingCapability` | 403 | give the key the capability it lacks |
| `NotFound` | 404 | expose the point, or check its name |
| `BadRequest` | 400 | resource kind or action not in the vocabulary |
| `Conflict` | 409 | already subscribed to that point, or subscription limit reached |
| `RateLimited` | 429 | slow down; wait `err.retryAfter` seconds |

Limits, so that whoever answers in the gateway's place cannot hold a call
forever nor fill the memory: `timeoutMs` (default 10 s) is a deadline for
the whole call, body included (`Unreachable` past it); an answer over
`maxResponseBytes` (16 MiB; panel downloads `maxDownloadBytes`, 256 MiB)
and a stream event over `stream({ maxEventBytes })` (1 MiB) are
`InvalidResponse`. A path parameter `.`, `..` or empty is refused with
`TypeError`, and so is a key with spaces, line breaks or non-ASCII
characters (surrounding whitespace is trimmed). The key is kept in a
private field: `console.log(gw)` and `JSON.stringify(gw)` never show it.

A refused COMMAND is not an error: `action()` returns `ok: false` with the reason.

## Events

- **Live stream**: `for await (const ev of await gw.stream()) { ... }`.
  Close it with `stream.close()` or an `AbortSignal` (`gw.stream({ signal })`).
  Nothing is kept while you are disconnected — see `examples/stream_events.mjs`.
- **Webhooks**: verify each delivery on the RAW body with
  `await parseWebhook(secret, rawBody, headers)` and drop duplicates by
  `ev.idempotencyKey` (delivery is at-least-once). The signature proves who
  sent a delivery, not when: keep the keys you have seen in durable storage,
  so a delivery replayed later is still a duplicate, and receive on https://
  so it cannot be captured in transit. The idempotency key header is not
  covered by the signature (a replay can change it): drop a body already
  seen too, and refuse an oversized body before verifying it — see
  `examples/webhook_receiver.mjs`.
- **Subscribing from code** (gateway with the `subscribe` capability, events
  channel on): the key manages its own webhooks.

  ```js
  const sub = await gw.subscribe("Allarme forno", "https://mes.example/zycon");
  saveSecret(sub.secret);            // shown ONCE: never readable again
  await gw.subscriptions();          // this key's own, never a secret
  await gw.unsubscribe(sub.id);
  ```

  `sub.secret` is not enumerable: it stays out of `JSON.stringify` and logs.
  Someone else's subscription answers `NotFound`, like a missing one; the
  gateway refuses loopback targets always, and private ones unless allowed
  on the gateway.

## HTTPS with the gateway's own certificate

From 1.126 the gateway answers on `https://` with a certificate it creates
itself. Download it once from the panel («Integrazioni esterne», REST page,
«Scarica il certificato del gateway»). In Node, trust exactly that
certificate with `NODE_EXTRA_CA_CERTS=/path/gateway.pem node app.js`, or pass
your own `fetch` (e.g. undici with a custom `Agent`) as `new Gateway(url, {
token, fetch })`. In a browser, the user accepts the certificate once. It is
valid for the gateway's name (`zycon-<id>` and `zycon-<id>.local`), not for
an IP address, so the URL uses the name. Over `http://` the key and the
data cross the network in clear: keep it for a lab bench. The SDK never
follows a redirect, so the key is never sent anywhere but the address you give.

## Tests

```bash
npm install && npm test                       # build + unit tests (node:test)
```

## The whole panel from code (gateway 1.127+)

Everything a person does in the gateway's panel, a program can do through
`gw.panel`: the same routes the panel uses, with the same permissions.

**On the gateway:** switch the **SDK** channel on («Integrazioni esterne ›
API REST e SDK»), then in «Integrazioni esterne › Chiavi» create **a
person's key**: pick the person, and the key does what that person's role
allows (capability `pannello`), no role or zones of its own. Change the
person's role and the key follows; deactivate the person and their keys
stop. Without the user's permission: `MissingCapability`. A key as an
administrator is as powerful as one: give it to trusted systems, with a
short life. (`ZoneRequired`, `.zone`, only comes from gateways older than
2026-11-12, when keys had their own role and zones.)

```js
const p = gw.panel;
const src = await p.sources.create({ body: { name: "PLC1", protocol: "modbus_tcp",
                                             connection: { host: "10.0.0.5" } } });
await p.signals.create({ body: { key: "plc.t", name: "Temperatura", type: "number",
  provenance: "acquired", source_id: src.id, address_spec: { fc: 3, address: 0 } } });
await p.rules.create({ body: { name: "Caldo", expr: "plc.t > 90", severity: "crit", code: "HOT" } });
await p.counters.reset("pezzi");
await p.alarms.ack(12);

await p.network.setConfig({ body: { /* ... */ } });   // network: stage and check...
console.log(await p.network.dirty(), await p.network.diff());
await p.network.discard();                            // ...a person applies it from the panel

const archive = await p.backup.createArchive();       // Uint8Array
await p.updates.verifyPackage({ fields: { manifest: jws }, files: { artifact: ["u.zip", bytes] } });
await p.get("/api/data/sources");                     // any panel route by path
await p.covers("POST", "/api/data/reti/system/reboot"); // can THIS key do it?
```

Areas: `sources`, `signals`, `routing`, `assets`, `rules`, `counters`,
`alarms`, `energy`, `dashboard`, `network`, `vpn`, `remoteAccess`,
`updates`, `system`, `backup`, `license`, `users`, `cloud`, `integrations`,
`proposals`, `opcua`, `sparkplug`, `modbusServer`, `dbSink`, `notify`,
`plugin`, `thirdParty`, `fleet`, `snapshots`, `settings`. Every function's doc comment is its route;
`p.routes()` lists what this key reaches. Each takes the path parameters,
then `{ body, query, data, contentType, fields, files, raw, signal }`
(`raw: true` returns a `Uint8Array`). Uploads use the runtime's `FormData`.

Two-step actions stay two calls: `system.prepareStorage` wants the
confirmation word (`{ body: { conferma: ... } }`); `signals.write` throws
`ConfirmationRequired` (428) with a token in `.body`.

**Never with a key** (403 `NeverWithKey`, `.reason` says why; a person does
it in the panel), whatever the key's user: creating or managing keys and
minting tokens, creating, activating, deactivating or deleting people,
granting roles, passwords, per-user preferences and layouts, restoring a
backup, confirming or rejecting proposals; applying, confirming and saving
the network, firewall, VPN and tunnels, remote access; creating,
configuring, starting or stopping the OPC-UA, Modbus and Sparkplug servers;
system services and plugins start/stop; removing the licence, cloud and
fleet configuration, update settings. Those functions are not in the SDK.

The typed areas are generated from `spec/panel-ops.json`
(`tools/gen_panel.py`), the same table as the Python SDK.
