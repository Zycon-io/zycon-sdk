# Users

People, roles and the audit log.

**Needs:** capability `pannello`; a user with *Users*.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

for r in p.users.roles():
    print(r["name"], r["permissions"])
print(p.users.list())
for entry in p.users.audit(query={"limit": 5}):
    print(entry["ts"], entry["username"], entry["action"])
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
for (const r of await p.users.roles()) console.log(r.name, r.permissions);
for (const v of await p.users.audit({ query: { limit: 5 } })) console.log(v.username, v.action);
```

- In the log, actions done by a key show as `consumer:<key name>`.
- From code you only read. **Never with a key:** creating people, changing
  their role or password, activating, deactivating or deleting them (their
  keys stop with them: deciding that is deciding who gets in), creating or
  minting keys. A person does it from the panel; the key gets
  `NeverWithKey`.
