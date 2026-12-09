# Settings

The gateway's settings, by scope (`global`, `dati`, `energia`,
`manutenzione`, `integrations`, …).

**Needs:** capability `pannello`; a user with *Settings*.

A key writes the **plant's** settings: the scopes `energia`, `manutenzione`,
`dati`, `analisi`, and in `global` the alarm timings, the backup
destination, notifications, sources on private networks, language, time
zone and landing page. The ones that open a way in or change whom the
gateway talks to outside the plant — switching a channel on (`*_enabled`),
cloud, fleet, WAN firewall, tunnel, update channel — and the unclassified
ones answer `NeverWithKey`: the response body says which and why. Writing
back the value already in force always passes.

```python
import zycon
s = zycon.Gateway(GATEWAY_URL, TOKEN).panel.settings

data = s.get("dati")
print("raw data kept for", data["retention_raw_days"], "days")
s.set("dati", body={"retention_raw_days": data["retention_raw_days"]})   # writes back the same value
```

```js
import { Gateway } from "zycon";
const s = new Gateway(GATEWAY_URL, { token: TOKEN }).panel.settings;
const data = await s.get("dati");
console.log("raw data kept for", data.retention_raw_days, "days");
await s.set("dati", { body: { retention_raw_days: data.retention_raw_days } });
```

- Shortening retention **deletes** older data: it cannot be undone.
- The `settings` section of a configuration document imported by a key
  follows the same rules: what a key does not write here it does not write
  from there either. A person changes it from the panel.
