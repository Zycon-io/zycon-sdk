# zycon — Python SDK for the Zycon gateway

## Guides

One guide per panel area (what the key needs, examples, typical errors):
[italiano](../docs/it/00-da-dove-cominciare.md) · [English](../docs/en/00-getting-started.md).


Connect your own systems (MES, ERP, CMMS, SCADA, scripts) to a Zycon
gateway: read live values and history, send commands, receive events,
manage the configuration as code. It speaks the gateway's integration API
(`/api/v1`). Standard library only: no dependency to install.

## On the gateway, once

1. **Integrazioni esterne** → switch on the channel you need (REST API;
   events for the live stream and webhooks; configuration as code).
2. **Cosa esporre** → choose the points you want to expose. Nothing is
   reachable until it is exposed.
3. **Accessi & token** → create a key with only the capabilities it needs,
   and save it in a file readable only by you.

## Install

```bash
pip install 'git+https://github.com/Zycon-io/zycon-sdk.git#subdirectory=python'
```

## Use

```python
import zycon

gw = zycon.Gateway("https://zycon-4718edd63124.local", token=open("/home/me/.zycon-token").read().strip(),
                   verify="/home/me/gateway.pem")   # see «HTTPS» below

for point in gw.points():                      # what the gateway exposes
    if point.kind == "read":
        r = gw.read_point(point)
        print(r.name, r.value, r.semantics.unit, r.quality)

result = gw.write_setpoint("Forno · temperatura obiettivo", 180)
if not result.ok:                              # refused is an answer, not an exception
    print("refused:", result.error)
```

From the command line, before writing any code:

```bash
export ZYCON_URL=https://zycon-4718edd63124.local ZYCON_VERIFY=$HOME/gateway.pem ZYCON_TOKEN_FILE=~/.zycon-token
zycon whoami                  # who is this key, what can it do
zycon points                  # the exposed points
zycon read tag_latest "Laminatore · potenza attiva"
zycon do reset_counter "Azzera pezzi"
zycon stream                  # live events, one JSON per line
```

## Find the gateway without its IP

Gateways announce themselves with mDNS on the local network. No address
and no key needed:

```python
for g in zycon.discover(timeout=3):
    print(g.instance, g.host)           # zycon-4718edd63124 zycon-4718edd63124.local
gw = zycon.Gateway(f"https://{g.host}", token=..., verify="/home/me/gateway.pem")
```

```bash
zycon discover
```

An mDNS answer can come from anyone on the network: send the key only over
https:// with the gateway's certificate, as above, never to `g.url` (plain
http to whoever answered).

Local network only (mDNS does not cross routers), IPv4. It works next to
avahi or Bonjour already running on the machine; a firewall must let
mDNS (UDP 5353) in, as it does for the system's own `.local` names.

## Capabilities of a key

| capability | allows |
|---|---|
| `list` | `info()`, `points()`, `openapi()` |
| `live` | `read()` of current values, `stream()` |
| `history` | `read("history", ...)` |
| `control` | `action()`, `write_setpoint()`, `reset_counter()` |
| `subscribe` | `subscribe()`, `subscriptions()`, `unsubscribe()` (events channel on) |
| `config` | `export_config()` |
| `config` + `config_apply` | `apply_config()` (dry run included); gateway 1.125.0 or later |

## When something is refused

Each cause has its own exception (all are `zycon.ZyconError`), because the
fix is different:

| exception | HTTP | what to do |
|---|---|---|
| `Unreachable` | — | network, address, TLS |
| `Unauthorized` | 401 | the key is invalid, expired or revoked: mint a new one |
| `ChannelDisabled` | 403 | switch the channel on in «Integrazioni esterne» |
| `MissingCapability` | 403 | give the key the capability it lacks |
| `NotFound` | 404 | expose the point in «Cosa esporre», or check its name |
| `BadRequest` | 400 | resource kind or action not in the vocabulary |
| `Conflict` | 409 | already subscribed to that point, or subscription limit reached |
| `RateLimited` | 429 | calling too fast: wait `retry_after` seconds |

Limits, so that whoever answers in the gateway's place cannot hold a call
forever nor fill the memory: `timeout` (default 10 s) is a deadline for
the whole call, body included (`Unreachable` past it); an answer over
`max_response_bytes` (16 MiB; panel downloads `max_download_bytes`,
256 MiB) and a stream event over `stream(max_event_bytes=...)` (1 MiB)
are `InvalidResponse`. A path parameter `.`, `..` or empty is refused
with `ValueError`, and so is a key with spaces, line breaks or non-ASCII
characters (surrounding whitespace is trimmed).

## Events

- **Live stream** (`gw.stream()`): immediate, but nothing is kept while you
  are disconnected. See `examples/stream_events.py`.
- **Webhooks**: the gateway POSTs to your URL, queues and retries. Verify
  every delivery with `zycon.parse_webhook(secret, raw_body, headers)` and
  drop duplicates by `event.idempotency_key` (delivery is at-least-once).
  The signature proves who sent a delivery, not when: keep the keys you
  have seen in durable storage, so a delivery replayed later is still a
  duplicate, and receive on https:// so it cannot be captured in transit.
  The idempotency key header is not covered by the signature (a replay can
  change it): drop a body already seen too, and refuse an oversized body
  before verifying it.
  See `examples/webhook_receiver.py`.

  A key with the `subscribe` capability creates its own subscriptions:

  ```python
  s = gw.subscribe("Allarme forno", "https://mes.example/zycon-hook")
  save_secret(s.secret)          # shown only now, never again
  gw.unsubscribe(s.id)
  ```

## HTTPS

From 1.126 the gateway also answers on `https://` with a certificate it
creates itself. Download it once from the panel («Integrazioni esterne»,
REST page, «Scarica il certificato del gateway») and trust exactly that
certificate with `Gateway(url, token, verify="/path/gateway.pem")`. It is
valid for the gateway's name (`zycon-<id>` and `zycon-<id>.local`), not
for an IP address, so the URL uses the name. Over `http://` the key and
the data cross the network in clear: keep it for a lab bench, like
`verify=False`, which disables the check. The SDK never follows a
redirect, so the key is never sent anywhere but the address you give.

## Tests

```bash
python -m venv .venv && .venv/bin/pip install -e '.[test]'
.venv/bin/python -m pytest                       # unit tests
tools/test-versions.sh                           # every Python from 3.8, in containers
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

```python
p = gw.panel
src = p.sources.create(body={"name": "PLC1", "protocol": "modbus_tcp",
                             "connection": {"host": "10.0.0.5"}})
p.signals.create(body={"key": "plc.t", "name": "Temperatura", "type": "number",
                       "provenance": "acquired", "source_id": src["id"],
                       "address_spec": {"fc": 3, "address": 0}})
p.rules.create(body={"name": "Caldo", "expr": "plc.t > 90", "severity": "crit", "code": "HOT"})
p.counters.reset("pezzi")
p.alarms.ack(12)

cfg = p.network.config()                        # network: stage and check...
p.network.set_config(body={...})
print(p.network.dirty(), p.network.diff())
p.network.discard()                             # ...a person applies it from the panel

archive = p.backup.create_archive()             # bytes
p.updates.verify_package(fields={"manifest": jws}, files={"artifact": ("u.zip", data)})
p.get("/api/data/sources")                      # any panel route by path
p.covers("POST", "/api/data/reti/system/reboot")  # can THIS key do it?
```

Areas: `sources`, `signals`, `routing`, `assets`, `rules`, `counters`,
`alarms`, `energy`, `dashboard`, `network`, `vpn`, `remote_access`,
`updates`, `system`, `backup`, `license`, `users`, `cloud`, `integrations`,
`proposals`, `opcua`, `sparkplug`, `modbus_server`, `db_sink`, `notify`,
`plugin`, `third_party`, `fleet`, `snapshots`, `settings`. Every function's docstring is its route;
`p.routes()` lists what this key reaches. Each takes the path parameters,
then `body=`, `query=`, `data=` (raw bytes), `fields=`/`files=`
(multipart), `raw=True` (bytes back).

Two-step actions stay two calls: `system.prepare_storage` wants the
confirmation word (`body={"conferma": ...}`); `signals.write` answers
`ConfirmationRequired` (428) with a token.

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
(`tools/gen_panel.py`), the same table as the JavaScript SDK.
