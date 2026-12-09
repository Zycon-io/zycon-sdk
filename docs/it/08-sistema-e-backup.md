# Sistema e backup

Stato del gateway, memoria e scheda SD, salute e statistiche, ora, riavvio;
copie di sicurezza.

**Serve:** capacità `pannello`; un utente con *Impostazioni* (*Cruscotto*
per lo stato).

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

st = p.system.status()
print("disco usato:", st["disk"]["use_percent"], "%")
print("memoria:", p.system.storage_status()["memoria"]["stato"])
for dest in p.backup.destinations()["destinazioni"]:
    print(dest["nome"], "disponibile" if dest["disponibile"] else dest["perche"])
print(p.backup.copies())
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
const st = await p.system.status();
console.log("disco usato:", st.disk.use_percent, "%");
console.log((await p.backup.destinations()).destinazioni.map((d) => d.nome));
```

```python
# solo sul ferro: riavvia davvero il gateway
import zycon
zycon.Gateway(GATEWAY_URL, TOKEN).panel.system.reboot()
```

- Altre letture: `health`, `stats`, `stats_history`, `boots` (gli avvii),
  `watchdog`, `logs`, `timezones`; l'ora si imposta con `set_time`.
- `prepare_storage` (formatta la scheda SD) vuole la parola di conferma nel
  corpo, come nel pannello: è un secondo passo voluto.
- **Servizi e plugin si leggono, non si comandano**: avviare, fermare o
  riavviare un servizio di sistema o un plugin lo fa una persona dal
  pannello (`NeverWithKey`). Da codice: `p.plugin.status()`,
  `p.plugin.service()`, e per i plugin di terze parti
  `p.third_party.service_status("<plugin>")`, `service_logs`, `version`.
- **Il ripristino di un backup è mai a chiave**: riporterebbe in vita chiavi
  revocate e password vecchie. Lo fa una persona dal pannello. Creare,
  scaricare ed elencare le copie si può.
