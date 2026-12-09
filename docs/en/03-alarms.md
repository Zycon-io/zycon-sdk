# Alarms

Read alarms, acknowledge, shelve them, and open maintenance windows in which
a machine must stay quiet.

**Needs:** capability `pannello`; a user with *Alarms: view* and, to act,
*Alarms: acknowledge*. Maintenance windows need *Settings*.

```python
import time
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

s = p.alarms.statistics()
print("active:", s["active"], "by severity:", s["active_by_severity"])
for a in p.alarms.list()["alarms"]:
    print(a)
print(p.alarms.ack_all())                 # acknowledges every active alarm

sid = p.sources.create(body={"name": "Press 3", "protocol": "modbus_tcp",
                             "connection": {"host": "10.255.0.6"}})["id"]
now = time.time()
w = p.alarms.create_window(body={"scope": "source", "ref_id": sid, "reason": "die change",
                                 "starts_at": now, "ends_at": now + 3600})
p.alarms.revoke_window(w["id"])
p.sources.delete(sid)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const s = await p.alarms.statistics();
console.log("active:", s.active, s.active_by_severity);
console.log(await p.alarms.ackAll());

const { id: sid } = await p.sources.create({ body: { name: "Press 3", protocol: "modbus_tcp",
  connection: { host: "10.255.0.6" } } });
const now = Date.now() / 1000;
const w = await p.alarms.createWindow({ body: { scope: "source", ref_id: sid,
  reason: "die change", starts_at: now, ends_at: now + 3600 } });
await p.alarms.revokeWindow(w.id);
await p.sources.delete(sid);
```

- One alarm: `ack(id)`, `resolve(id)`, `shelve(id, body=...)`,
  `unshelve(id)`; many: `bulk(body=...)`.
- Who would be told if a rule's alarm fired:
  `recipients(query={"severity": "crit", "rule_id": rid})` (read only).
- To be **told** when an alarm fires, a webhook beats polling: see
  [Integrations](10-integrations.md).
