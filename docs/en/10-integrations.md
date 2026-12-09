# Integrations

What the gateway exposes outwards: the catalog of points, an OPC-UA server for
SCADA, a Modbus server for PLCs, a Sparkplug broker, the customer's database,
webhooks.

**Needs:** capability `pannello`; a user with *Settings*.

**A person opens the servers.** Creating, configuring, starting or stopping a
server (OPC-UA, Modbus, Sparkplug) opens a way into the device, and a key
never does that, whatever its user: it is done from the panel. From code you
prepare the points and their channels, and read the servers and their state;
calling one of those routes anyway gives `NeverWithKey`, with the reason.

A point's channels are `rest`, `opcua`, `broker` and `plc`. The ones that go
through a server (`opcua`, `broker`, `plc`) switch on only if a person has
already opened that server: otherwise the gateway answers «channel not
configured yet».

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

point = p.integrations.create_point(body={"kind": "read", "name": "Example · power",
                                          "value_type": "tag_latest", "binding": {}})["id"]
p.integrations.set_point_channel(point, "rest", body={"enabled": True})   # the REST API reads it
print([x["name"] for x in p.integrations.points()["points"]])
print(p.opcua.servers())                                  # the servers opened from the panel

p.integrations.delete_point(point)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const { id: point } = await p.integrations.createPoint({ body: { kind: "read",
  name: "Example · power", value_type: "tag_latest", binding: {} } });
await p.integrations.setPointChannel(point, "rest", { body: { enabled: true } });
console.log(await p.opcua.servers());
await p.integrations.deletePoint(point);
```

## Webhooks: be called when something happens

The gateway POSTs to your address, signed (`X-ZyCon-Signature`, HMAC SHA-256
of the **raw** body), with retries: always check the signature and drop
duplicates by `idempotency_key`.
The signature proves who sent a delivery, not when: keep the keys already
seen in durable storage, so a delivery replayed later is still a duplicate,
and receive on `https://` so it cannot be captured on the way.
The idempotency key header is not covered by the signature: whoever replays
a captured delivery can change it. Do not rely on it alone — also drop a
body already seen (same body, same signature) — and refuse an oversized
body before verifying it.

```python
import json
import zycon
secret = "the-secret-shown-at-creation"
body = json.dumps({"type": "alarm_raise", "subject": "OVEN_HOT",
                   "payload": {}, "ts": 1.0}).encode()
headers = {"X-ZyCon-Signature": zycon.events.sign(secret, body),
           "X-ZyCon-Idempotency-Key": "k1"}
ev = zycon.parse_webhook(secret, body, headers)   # InvalidSignature if forged
print(ev.type, ev.subject, ev.idempotency_key)
```

```js
import { parseWebhook, sign } from "zycon";
const secret = "the-secret-shown-at-creation";
const body = JSON.stringify({ type: "alarm_raise", subject: "OVEN_HOT", payload: {}, ts: 1 });
const ev = await parseWebhook(secret, body, {
  "X-ZyCon-Signature": await sign(secret, body), "X-ZyCon-Idempotency-Key": "k1" });
console.log(ev.type, ev.subject, ev.idempotencyKey);
```

- A key with the `subscribe` capability subscribes by itself:
  `gw.subscribe("<event point>", "https://...")` (the secret comes back once).
- From the panel: `p.integrations.subscriptions()`, `create_subscription`,
  `test_subscription`, `subscription_log`.
- Customer database: `p.db_sink.*`; notification channels: `p.notify.*`.
- A private or local address for webhooks and notifications is refused
  (`BadRequest`, «blocked by policy») until a person allows it in the
  integration settings.
- The gateway's certificate, to trust its HTTPS:
  `p.integrations.gateway_certificate()` (the PEM bytes) and
  `gateway_certificate_names()` (the names it covers).

## Snapshots: one message for one machine event

A **snapshot** (*istantanea*) sends, when the machine does something (a
piece, a cycle, a stop), a single message with the values that matter at
that moment, to webhooks or to the API's live stream. They are built on the
gateway's page; from code you read them:

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

snaps = p.snapshots.list()
print(snaps["tetti"])                     # how many snapshots and values at most
for s in snaps["istantanee"]:
    print(s)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
const snaps = await p.snapshots.list();
console.log(snaps.tetti, snaps.istantanee.length);
```

- One of them: `get(id)`, the last shot `last(id)`, where it goes
  `routes(id)`.
- There are also `create`, `update`, `preview`, `enable`, `disable`,
  `delete`, `set_routes`: the body is the page's.
