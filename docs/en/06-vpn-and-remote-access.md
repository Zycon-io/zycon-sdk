# VPN and remote access

WireGuard tunnels to your sites, and remote access from the Zycon cloud.

**Needs:** capability `pannello`; a user with *Settings* (*Dashboard* to
read the status).

**From code you read, and that is all.** VPN, tunnels and remote access
decide who gets into the gateway from outside: configuring and applying
them, generating a tunnel's keys, switching remote access on or giving its
consent is done by a person from the panel. A key, whatever its user, gets
`NeverWithKey` with the reason.

```python
# hardware only: reads the gateway's VPN status
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

print(p.vpn.status())
for t in p.vpn.tunnels().get("tunnels", []):
    print(t)
print(p.remote_access.status())
print(p.remote_access.tunnels())
```

```js
// hardware only: reads the gateway's VPN status
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
console.log(await p.vpn.status());
console.log(await p.remoteAccess.status());
```

- VPN readings: `status`, `peers`, `config`, `tunnels`, `tunnels_status`;
  remote access: `status`, `tunnels`.
- WireGuard diagnostics and the VPN log: `p.network.diag_wireguard()`,
  `p.network.diag_vpn_audit()` (see [Network](05-network.md)).
