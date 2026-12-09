# Utenti

Elenco delle persone, ruoli e registro delle operazioni.

**Serve:** capacità `pannello`; un utente con *Utenti*.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

for r in p.users.roles():
    print(r["name"], r["permissions"])
print(p.users.list())
for voce in p.users.audit(query={"limit": 5}):
    print(voce["ts"], voce["username"], voce["action"])
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
for (const r of await p.users.roles()) console.log(r.name, r.permissions);
for (const v of await p.users.audit({ query: { limit: 5 } })) console.log(v.username, v.action);
```

- Nel registro le operazioni fatte da una chiave compaiono come
  `consumer:<nome della chiave>`.
- Da codice si legge e basta. **Mai a chiave:** creare persone, cambiarne
  ruolo o password, attivarle, disattivarle o cancellarle (con loro si
  fermano le loro chiavi: deciderlo è decidere chi entra), creare o coniare
  chiavi. Lo fa una persona dal pannello; la chiave riceve `NeverWithKey`.
