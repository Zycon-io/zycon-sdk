# Integrazioni

Cosa il gateway espone verso fuori: catalogo dei punti, server OPC-UA per gli
SCADA, server Modbus per i PLC, broker Sparkplug, database del cliente,
webhook.

**Serve:** capacità `pannello`; un utente con *Impostazioni*.

**I server li apre una persona.** Creare, configurare, accendere o spegnere
un server (OPC-UA, Modbus, Sparkplug) apre un ingresso all'apparato, e una
chiave non lo fa mai, qualunque sia il suo utente: si fa dal pannello. Da
codice si preparano i punti e i loro canali, e si leggono i server e il loro
stato; chiamare comunque una di quelle rotte dà `NeverWithKey`, col motivo.

I canali di un punto sono `rest`, `opcua`, `broker` e `plc`. Quelli che
passano da un server (`opcua`, `broker`, `plc`) si accendono solo se una
persona quel server l'ha già aperto: altrimenti il gateway risponde «channel
not configured yet».

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

punto = p.integrations.create_point(body={"kind": "read", "name": "Esempio · potenza",
                                          "value_type": "tag_latest", "binding": {}})["id"]
p.integrations.set_point_channel(punto, "rest", body={"enabled": True})   # lo legge l'API REST
print([x["name"] for x in p.integrations.points()["points"]])
print(p.opcua.servers())                                  # i server aperti dal pannello

p.integrations.delete_point(punto)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const { id: punto } = await p.integrations.createPoint({ body: { kind: "read",
  name: "Esempio · potenza", value_type: "tag_latest", binding: {} } });
await p.integrations.setPointChannel(punto, "rest", { body: { enabled: true } });
console.log(await p.opcua.servers());
await p.integrations.deletePoint(punto);
```

## Webhook: farsi chiamare quando succede qualcosa

Il gateway fa un POST al tuo indirizzo, firmato (`X-ZyCon-Signature`, HMAC
SHA-256 del corpo **grezzo**), con ritentativi: verifica sempre la firma e
scarta i doppioni con `idempotency_key`.
La firma dice chi ha mandato una consegna, non quando: conserva le chiavi
già viste in un archivio che sopravvive ai riavvii, così una consegna
rimandata più tardi resta un doppione, e ricevi in `https://`, così non la
si cattura per strada.
L'intestazione con la chiave di idempotenza non è coperta dalla firma: chi
rimanda una consegna catturata può cambiarla. Non affidarti solo a lei —
scarta anche un corpo già visto (stesso corpo, stessa firma) — e rifiuta un
corpo troppo grande prima di verificarlo.

```python
import json
import zycon
segreto = "il-segreto-mostrato-alla-creazione"
corpo = json.dumps({"type": "alarm_raise", "subject": "FORNO_CALDO",
                    "payload": {}, "ts": 1.0}).encode()
intestazioni = {"X-ZyCon-Signature": zycon.events.sign(segreto, corpo),
                "X-ZyCon-Idempotency-Key": "k1"}
ev = zycon.parse_webhook(segreto, corpo, intestazioni)   # InvalidSignature se falsa
print(ev.type, ev.subject, ev.idempotency_key)
```

```js
import { parseWebhook, sign } from "zycon";
const segreto = "il-segreto-mostrato-alla-creazione";
const corpo = JSON.stringify({ type: "alarm_raise", subject: "FORNO_CALDO", payload: {}, ts: 1 });
const ev = await parseWebhook(segreto, corpo, {
  "X-ZyCon-Signature": await sign(segreto, corpo), "X-ZyCon-Idempotency-Key": "k1" });
console.log(ev.type, ev.subject, ev.idempotencyKey);
```

- Una chiave con la capacità `subscribe` si iscrive da sola:
  `gw.subscribe("<punto evento>", "https://...")` (il segreto torna una volta).
- Dal pannello: `p.integrations.subscriptions()`, `create_subscription`,
  `test_subscription`, `subscription_log`.
- Database del cliente: `p.db_sink.*`; canali di notifica: `p.notify.*`.
- Un indirizzo privato o locale per webhook e notifiche è rifiutato
  (`BadRequest`, «blocked by policy») finché una persona non lo permette
  nelle impostazioni d'integrazione.
- Il certificato del gateway, per fidarsi dell'HTTPS:
  `p.integrations.gateway_certificate()` (i byte del PEM) e
  `gateway_certificate_names()` (i nomi che copre).

## Istantanee: un messaggio solo per un fatto della macchina

Un'**istantanea** manda, quando la macchina fa qualcosa (un pezzo, un
ciclo, un fermo), un messaggio solo con i valori che contano di quel
momento, ai webhook o al flusso dal vivo dell'API. Si costruiscono nella
pagina del gateway; da codice si leggono:

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

ist = p.snapshots.list()
print(ist["tetti"])                       # quante istantanee e quanti valori al massimo
for i in ist["istantanee"]:
    print(i)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;
const ist = await p.snapshots.list();
console.log(ist.tetti, ist.istantanee.length);
```

- Di una sola: `get(id)`, l'ultimo scatto `last(id)`, dove va `routes(id)`.
- Ci sono anche `create`, `update`, `preview`, `enable`, `disable`,
  `delete`, `set_routes`: il corpo è quello della pagina.
