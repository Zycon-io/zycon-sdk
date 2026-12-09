# System and backup

Gateway status, memory and SD card, health and statistics, clock, reboot;
backups.

**Needs:** capability `pannello`; a user with *Settings* (*Dashboard* for
the status).

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

st = p.system.status()
print("disk used:", st["disk"]["use_percent"], "%")
print("storage:", p.system.storage_status()["memoria"]["stato"])
for dest in p.backup.destinations()["destinazioni"]:
    print(dest["nome"], "available" if dest["disponibile"] else dest["perche"])
print(p.backup.copies())
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
const st = await p.system.status();
console.log("disk used:", st.disk.use_percent, "%");
console.log((await p.backup.destinations()).destinazioni.map((d) => d.nome));
```

```python
# hardware only: really reboots the gateway
import zycon
zycon.Gateway(GATEWAY_URL, TOKEN).panel.system.reboot()
```

- More readings: `health`, `stats`, `stats_history`, `boots`, `watchdog`,
  `logs`, `timezones`; the clock is set with `set_time`.
- `prepare_storage` (formats the SD card) wants the confirmation word in the
  body, as in the panel: a deliberate second step.
- **Services and plugins are read, not commanded**: starting, stopping or
  restarting a system service or a plugin is done by a person from the
  panel (`NeverWithKey`). From code: `p.plugin.status()`,
  `p.plugin.service()`, and for third-party plugins
  `p.third_party.service_status("<plugin>")`, `service_logs`, `version`.
- **Restoring a backup is never with a key**: it would bring back revoked
  keys and old passwords. A person does it from the panel. Creating,
  downloading and listing backups is allowed.
