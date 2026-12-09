# VPN e accesso remoto

Tunnel WireGuard verso i tuoi impianti e l'accesso remoto dal cloud Zycon.

**Serve:** capacità `pannello`; un utente con *Impostazioni* (*Cruscotto*
per leggere lo stato).

**Da codice si legge, e basta.** VPN, tunnel e accesso remoto decidono chi
entra nel gateway da fuori: configurarli, applicarli, generare le chiavi di
un tunnel, accendere l'accesso remoto o darne il consenso lo fa una persona
dal pannello. Una chiave, qualunque sia il suo utente, riceve `NeverWithKey`
col motivo.

```python
# solo sul ferro: legge lo stato VPN del gateway
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

print(p.vpn.status())
for t in p.vpn.tunnels().get("tunnels", []):
    print(t)
print(p.remote_access.status())
print(p.remote_access.tunnels())
```

```js
// solo sul ferro: legge lo stato VPN del gateway
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
console.log(await p.vpn.status());
console.log(await p.remoteAccess.status());
```

- Letture VPN: `status`, `peers`, `config`, `tunnels`, `tunnels_status`;
  accesso remoto: `status`, `tunnels`.
- Diagnostica WireGuard e registro VPN: `p.network.diag_wireguard()`,
  `p.network.diag_vpn_audit()` (vedi [Rete](05-rete.md)).
