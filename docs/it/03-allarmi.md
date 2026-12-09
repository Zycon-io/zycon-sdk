# Allarmi

Leggere gli allarmi, riconoscerli, accantonarli, e aprire finestre di
manutenzione in cui una macchina non deve suonare.

**Serve:** capacità `pannello`; un utente con *Allarmi: lettura* e, per
agire, *Allarmi: riconoscimento*. Le finestre di manutenzione vogliono
*Impostazioni*.

```python
import time
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

s = p.alarms.statistics()
print("attivi:", s["active"], "per gravita':", s["active_by_severity"])
for a in p.alarms.list()["alarms"]:
    print(a)
print(p.alarms.ack_all())                 # riconosce tutti quelli attivi

sid = p.sources.create(body={"name": "Pressa 3", "protocol": "modbus_tcp",
                             "connection": {"host": "10.255.0.6"}})["id"]
ora = time.time()
w = p.alarms.create_window(body={"scope": "source", "ref_id": sid, "reason": "cambio stampo",
                                 "starts_at": ora, "ends_at": ora + 3600})
p.alarms.revoke_window(w["id"])
p.sources.delete(sid)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const s = await p.alarms.statistics();
console.log("attivi:", s.active, s.active_by_severity);
console.log(await p.alarms.ackAll());

const { id: sid } = await p.sources.create({ body: { name: "Pressa 3", protocol: "modbus_tcp",
  connection: { host: "10.255.0.6" } } });
const ora = Date.now() / 1000;
const w = await p.alarms.createWindow({ body: { scope: "source", ref_id: sid,
  reason: "cambio stampo", starts_at: ora, ends_at: ora + 3600 } });
await p.alarms.revokeWindow(w.id);
await p.sources.delete(sid);
```

- Un singolo allarme: `ack(id)`, `resolve(id)`, `shelve(id, body=...)`,
  `unshelve(id)`; in blocco: `bulk(body=...)`.
- Chi verrebbe avvisato se scatta un allarme di una regola:
  `recipients(query={"severity": "crit", "rule_id": rid})` (sola lettura).
- Per essere **avvisati** quando un allarme scatta, meglio un webhook che
  interrogare: vedi [Integrazioni](10-integrazioni.md).
