# Dati e sorgenti

Collegare una macchina: si crea la **sorgente** (cosa leggere e come), i suoi
**segnali** (quali grandezze), e si decide dove mandarli (**instradamento**).

**Serve:** capacità `pannello`; un utente con *Sorgenti: gestione* per
scrivere, *Sorgenti: lettura* per leggere.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

sid = p.sources.create(body={"name": "PLC linea 1", "protocol": "modbus_tcp",
                             "connection": {"host": "10.255.0.5", "port": 502, "unit_id": 1}})["id"]
try:
    prova = p.sources.test(sid)              # la risposta dice cosa e' successo, non solleva
    print("connessione:", prova["ok"], prova.get("reason"))
    gid = p.signals.create(body={"key": "linea1.temp", "name": "Temperatura forno",
                                 "type": "number", "provenance": "acquired",
                                 "source_id": sid, "unit": "°C",
                                 "address_spec": {"fc": 3, "address": 0}})["id"]
    p.routing.set_signal(gid, body={"kinds": ["cloud"]})   # anche verso il cloud
    print([s["key"] for s in p.signals.list()["signals"]])
    p.signals.delete(gid)
finally:
    p.sources.delete(sid)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const { id: sid } = await p.sources.create({ body: { name: "PLC linea 1", protocol: "modbus_tcp",
  connection: { host: "10.255.0.5", port: 502, unit_id: 1 } } });
try {
  const prova = await p.sources.test(sid);
  console.log("connessione:", prova.ok, prova.reason);
  const { id: gid } = await p.signals.create({ body: { key: "linea1.temp", name: "Temperatura forno",
    type: "number", provenance: "acquired", source_id: sid, unit: "°C",
    address_spec: { fc: 3, address: 0 } } });
  await p.routing.setSignal(gid, { body: { kinds: ["cloud"] } });
  console.log((await p.signals.list()).signals.map((s) => s.key));
  await p.signals.delete(gid);
} finally {
  await p.sources.delete(sid);
}
```

- I protocolli disponibili li elenca `p.sources.protocols()`; per OPC-UA
  `p.sources.browse(sid)` sfoglia il server.
- `p.sources.test_draft(body=...)` prova una sorgente **prima** di
  salvarla, con `protocol` e `connection` come in `create`.
- Una prova di connessione fallita **non** è un errore dell'SDK: torna
  `{"ok": false, "reason": ...}`.

**Errori tipici:** `MissingCapability` → all'utente della chiave manca
*Sorgenti: gestione*;
`BadRequest` → campo mancante o protocollo sconosciuto (il messaggio dice quale).
