# Network

LAN, WAN, routes, firewall, port forwarding.

**Needs:** capability `pannello`; a user with *Settings*.

## How it works (measured on the gateway)

1. `set_config` writes the **running** configuration, not yet active. It
   replaces the **whole section**: writing `{"lan": {"ip_address": ...}}`
   erases the LAN's other fields. Read the section, change it, write it back.
2. `dirty` says whether a change is waiting to be applied, and in which
   domains; `diff` shows what would change against the network in force.
3. **A person applies the network from the panel**, never a key: that is
   where it is applied, confirmed within the watchdog's time (for risky
   changes: WAN, static routes, VLANs…) and made permanent. From code you
   prepare the change, and the person finds it ready on the Network page.
4. `discard` throws the unapplied change away and returns to the last saved
   configuration.

A key writes the sections that say how the gateway **goes out and routes**:
`wan`, `lan`, `vlans`, `static_routes`, `policy_rules`, `wan_failover`,
`mss_clamp` (in `lan` and `wan` only addresses, DHCP, DNS, mode; repeating
the value already there passes). The ones that decide **who gets in** — VPN,
port forwarding, firewall, zones — answer `NeverWithKey`.

```python
# hardware only: writes the gateway's running configuration
import zycon
n = zycon.Gateway(GATEWAY_URL, TOKEN).panel.network

assert n.dirty()["dirty"] is False
n.set_config(body={"static_routes": [{"dest": "10.254.254.0/24",
                                      "gw": "192.168.143.254", "dev": "eth0"}]})
print(n.dirty())                               # {"dirty": True, "count": ..., "domains": [...]}
print(n.diff()["diff"])                        # what would change
n.discard()                                    # a person applies it from the panel, if wanted
```

```js
// hardware only: writes the gateway's running configuration
import { Gateway } from "zycon";
const n = new Gateway(GATEWAY_URL, { token: TOKEN }).panel.network;

const lan = (await n.config()).config.lan;      // read the whole section...
lan.dhcp_lease_time = 86400;                     // ...change it...
await n.setConfig({ body: { lan } });            // ...write it back whole
console.log(await n.dirty(), (await n.diff()).diff);
await n.discard();
```

- Diagnostics: `ping`, `traceroute`, `mtr`, `neighbors`, `bandwidth`,
  `conntrack`, and the `diag_*` readings (`diag_dns`, `diag_ntp`,
  `diag_firewall`, `diag_ruleset`, `diag_wireguard`, `diag_traffic`…);
  state: `overview`, `status`, `faults`, `watchdog`. Firewall rules are read
  (`firewall_rules`, `firewall_counters`), not written.

**Typical errors:** `NeverWithKey` → a way-in section in the `set_config`
body (the response body lists which), or a route that applies, confirms or
saves.
