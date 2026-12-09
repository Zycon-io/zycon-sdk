# Rete

LAN, WAN, rotte, firewall, port forwarding.

**Serve:** capacità `pannello`; un utente con *Impostazioni*.

## Come funziona (misurato sul gateway)

1. `set_config` scrive nella configurazione **in corso**, non ancora attiva.
   Sostituisce la **sezione intera**: scrivere `{"lan": {"ip_address": ...}}`
   cancella gli altri campi della LAN. Leggi la sezione, modificala, riscrivila.
2. `dirty` dice se c'è una modifica non ancora applicata e in quali ambiti;
   `diff` mostra cosa cambierebbe rispetto alla rete in vigore.
3. **Applicare la rete lo fa una persona dal pannello**, mai una chiave:
   è lì che si applica, si conferma entro il tempo del watchdog (per i cambi
   rischiosi: WAN, rotte statiche, VLAN…) e si rende permanente. Da codice
   si prepara la modifica, e la persona la trova pronta nella pagina Rete.
4. `discard` butta via la modifica non applicata e torna all'ultima
   configurazione salvata.

Una chiave scrive le sezioni che dicono come il gateway **esce e instrada**:
`wan`, `lan`, `vlans`, `static_routes`, `policy_rules`, `wan_failover`,
`mss_clamp` (in `lan` e `wan` solo indirizzi, DHCP, DNS, modo; ripetere il
valore che c'è già passa). Quelle che decidono **chi entra** — VPN, port
forwarding, firewall, zone — rispondono `NeverWithKey`.

```python
# solo sul ferro: scrive nella configurazione in corso del gateway
import zycon
n = zycon.Gateway(GATEWAY_URL, TOKEN).panel.network

assert n.dirty()["dirty"] is False
n.set_config(body={"static_routes": [{"dest": "10.254.254.0/24",
                                      "gw": "192.168.143.254", "dev": "eth0"}]})
print(n.dirty())                               # {"dirty": True, "count": ..., "domains": [...]}
print(n.diff()["diff"])                        # cosa cambierebbe
n.discard()                                    # l'applica una persona dal pannello, se la vuole
```

```js
// solo sul ferro: scrive nella configurazione in corso del gateway
import { Gateway } from "zycon";
const n = new Gateway(GATEWAY_URL, { token: TOKEN }).panel.network;

const lan = (await n.config()).config.lan;      // leggi la sezione intera...
lan.dhcp_lease_time = 86400;                     // ...modificala...
await n.setConfig({ body: { lan } });            // ...riscrivila intera
console.log(await n.dirty(), (await n.diff()).diff);
await n.discard();
```

- Diagnostica: `ping`, `traceroute`, `mtr`, `neighbors`, `bandwidth`,
  `conntrack`, e le letture `diag_*` (`diag_dns`, `diag_ntp`,
  `diag_firewall`, `diag_ruleset`, `diag_wireguard`, `diag_traffic`…);
  stato: `overview`, `status`, `faults`, `watchdog`. Le regole del firewall
  si leggono (`firewall_rules`, `firewall_counters`), non si scrivono.

**Errori tipici:** `NeverWithKey` → una sezione d'ingresso nel corpo di
`set_config` (il corpo della risposta elenca quali), o una rotta per
applicare, confermare o salvare.
