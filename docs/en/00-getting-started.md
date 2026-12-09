# Getting started

With the `zycon` SDK your program does from code what a person does from the
gateway's panel: read data, configure sources and rules, follow network,
updates, system. The guides per area are listed at the bottom.

## 1. Switch the channel on

On the gateway, **Integrazioni esterne** (external integrations): every
channel is off from the factory.

| to | channel |
|---|---|
| read values, send commands, browse the catalog | REST |
| live events and webhooks | events |
| configuration as a document | configuration |
| **the whole panel from code** | SDK (in «API REST e SDK») |

## 2. Create the key

**Integrazioni esterne › Chiavi** (keys) → new key. There are two kinds:

- **a person's key**: pick the person. The key does what that person's role
  allows, no more and no less, and follows them: change their role and the
  key changes too, deactivate them and their keys stop as well. It has no
  role of its own and nothing else to choose. It is the key for the panel
  from code (capability `pannello`), the one guides 1 to 11 use.
- **a system's key**: it belongs to nobody; you tick the **capabilities**
  it needs: `list`, `live`, `history`, `control`, `config`,
  `config_apply`, `subscribe`. It is for the integration API (`/api/v1`):
  reads, commands, events, the configuration document.

Whatever user it stands for, a key never reaches some things reserved to a
person in front of the screen: they answer `NeverWithKey` (see below).

The key is shown once: store it in a file only you can read. In these guides
`GATEWAY_URL` is the gateway's address and `TOKEN` the key read from that
file.

Outside a lab, the address is `https://` and the gateway's **name**
(`https://zycon-<id>.local`), with its certificate: download it from the
REST page of «Integrazioni esterne» («Scarica il certificato del gateway»)
and pass it as `verify="gateway.pem"` in Python, `NODE_EXTRA_CA_CERTS` in
Node. The certificate covers the name, not the IP address. Over `http://`
the key crosses the network in clear.

## 3. Install

```bash
pip install 'git+https://github.com/Zycon-io/zycon-sdk.git#subdirectory=python'
```

For JavaScript (Node 18+, browsers, Deno, Bun) see `javascript/README.md`.

## 4. Find the gateway without knowing its IP

The gateway announces itself (mDNS) as `zycon-<id>.local`. Works from Python
and Node, not from a browser.

```python
# hardware only: needs a gateway announcing itself on your network
import zycon
for g in zycon.discover(timeout=3):
    print(g.instance, g.url)
```

```js
// hardware only: needs a gateway announcing itself on your network
import { discover } from "zycon/discover";
for (const g of await discover({ timeout: 3000 })) console.log(g.instance, g.url);
```

Anyone on the network can answer mDNS in the gateway's name: use what you
find to know the name (`g.host`), then connect to `https://<name>` with the
certificate, never send the key to `g.url`.

## 5. First call

```python
import zycon
gw = zycon.Gateway(GATEWAY_URL, TOKEN)
me = gw.whoami()
print("key:", me.name, me.capabilities)
for p in gw.points():
    print(p.name, p.kind, p.type)
r = gw.read("tag_latest", "Laminatore · potenza attiva")
print(r.value, r.semantics.unit, r.quality)
```

```js
import { Gateway } from "zycon";
const gw = new Gateway(GATEWAY_URL, { token: TOKEN });
const me = await gw.whoami();
console.log("key:", me.name, me.capabilities);
for (const p of await gw.points()) console.log(p.name, p.kind, p.type);
const r = await gw.read("tag_latest", "Laminatore · potenza attiva");
console.log(r.value, r.semantics.unit, r.quality);
```

## When something is refused

| error | what to do |
|---|---|
| `Unreachable` | network, address, certificate |
| `Unauthorized` (401) | key expired or revoked: mint a new one |
| `ChannelDisabled` (403) | switch the channel on |
| `MissingCapability` (403) | the key lacks the capability, or the key's user the permission |
| `NeverWithKey` (403) | reserved to a person in front of the screen, never to a key: `e.reason` says why |
| `ZoneRequired` (403) | only with gateways older than 2026-11-12, where keys had zones (`e.zone` says which) |
| `NotFound` (404) | point not exposed, or wrong name |
| `Conflict` (409) | already done, or limit reached |
| `ConfirmationRequired` (428) | the second confirmation step is needed |
| `RateLimited` (429) | too many requests: wait `retry_after` seconds |

**Never with a key**, by design and whatever the key's user: what creates
credentials or opens a way into the device, or changes whom the device
trusts. For example creating or managing keys and people (activating,
deactivating, deleting them too), passwords, restoring a backup, confirming
an assistant's proposals, demo data; applying, confirming and saving the
network, firewall, VPN and tunnels, remote access; creating, configuring,
starting or stopping the OPC-UA, Modbus and Sparkplug servers; starting or
stopping system services and plugins; removing the licence, configuring
cloud and fleet, the update settings; switching a channel on or off. A person does it from the panel.
The gateway answers 403 `NeverWithKey` with the reason, which the SDK puts
in `e.reason`.

## The guides

1. [Data and sources](01-data-and-sources.md)
2. [Rules and counters](02-rules-and-counters.md)
3. [Alarms](03-alarms.md)
4. [Energy](04-energy.md)
5. [Network](05-network.md)
6. [VPN and remote access](06-vpn-and-remote-access.md)
7. [Updates](07-updates.md)
8. [System and backup](08-system-and-backup.md)
9. [Users](09-users.md)
10. [Integrations](10-integrations.md)
11. [Settings](11-settings.md)
