# Da dove cominciare

Con l'SDK `zycon` un tuo programma fa da codice quello che una persona fa
dal pannello del gateway: leggere i dati, configurare sorgenti e regole,
seguire rete, aggiornamenti, sistema. Le guide per area sono elencate in
fondo.

## 1. Accendi il canale

Sul gateway, **Integrazioni esterne**: ogni canale è spento di fabbrica.

| per | canale |
|---|---|
| leggere valori, comandi, catalogo | REST |
| eventi in diretta e webhook | eventi |
| configurazione come documento | configurazione |
| **tutto il pannello da codice** | SDK (in «API REST e SDK») |

## 2. Crea la chiave

**Integrazioni esterne › Chiavi** → nuova chiave. Ce ne sono di due tipi:

- **chiave di una persona**: scegli la persona. La chiave fa quello che il
  ruolo di quella persona permette, né più né meno, e la segue: se le cambi
  ruolo cambia anche la chiave, se la disattivi si fermano anche le sue
  chiavi. Non ha un ruolo suo né altro da scegliere. È la chiave del
  pannello da codice (capacità `pannello`), quella che usano le guide dalla
  1 alla 11.
- **chiave di un sistema**: non appartiene a nessuno; si spuntano le
  **capacità** che le servono: `list`, `live`, `history`, `control`,
  `config`, `config_apply`, `subscribe`. È per l'API d'integrazione
  (`/api/v1`): letture, comandi, eventi, documento di configurazione.

Qualunque utente rappresenti, una chiave non arriva mai ad alcune cose
riservate a una persona davanti allo schermo: rispondono `NeverWithKey`
(vedi sotto).

La chiave si vede una volta sola: salvala in un file leggibile solo da te.
Negli esempi di queste guide `GATEWAY_URL` è l'indirizzo del gateway e
`TOKEN` la chiave letta da quel file.

Fuori dal banco di prova l'indirizzo è `https://` col **nome** del gateway
(`https://zycon-<id>.local`), con il suo certificato: scaricalo dalla pagina
REST di «Integrazioni esterne» («Scarica il certificato del gateway») e
passalo come `verify="gateway.pem"` in Python, `NODE_EXTRA_CA_CERTS` in Node.
Il certificato copre il nome, non l'indirizzo IP. In `http://` la chiave
attraversa la rete in chiaro.

## 3. Installa

```bash
pip install 'git+https://github.com/Zycon-io/zycon-sdk.git#subdirectory=python'
```

Per JavaScript (Node 18+, browser, Deno, Bun) vedi `javascript/README.md`.

## 4. Trova il gateway senza conoscere l'IP

Il gateway si annuncia in rete (mDNS) come `zycon-<id>.local`. Funziona da
Python e da Node, non dal browser.

```python
# solo sul ferro: serve un gateway che si annuncia nella tua rete
import zycon
for g in zycon.discover(timeout=3):
    print(g.instance, g.url)
```

```js
// solo sul ferro: serve un gateway che si annuncia nella tua rete
import { discover } from "zycon/discover";
for (const g of await discover({ timeout: 3000 })) console.log(g.instance, g.url);
```

Chiunque sia in rete può rispondere in mDNS al posto del gateway: usa ciò che
trovi per sapere il nome (`g.host`), poi collegati a `https://<nome>` col
certificato; la chiave non va mai mandata a `g.url`.

## 5. Prima chiamata

```python
import zycon
gw = zycon.Gateway(GATEWAY_URL, TOKEN)
me = gw.whoami()
print("chiave:", me.name, me.capabilities)
for p in gw.points():
    print(p.name, p.kind, p.type)
r = gw.read("tag_latest", "Laminatore · potenza attiva")
print(r.value, r.semantics.unit, r.quality)
```

```js
import { Gateway } from "zycon";
const gw = new Gateway(GATEWAY_URL, { token: TOKEN });
const me = await gw.whoami();
console.log("chiave:", me.name, me.capabilities);
for (const p of await gw.points()) console.log(p.name, p.kind, p.type);
const r = await gw.read("tag_latest", "Laminatore · potenza attiva");
console.log(r.value, r.semantics.unit, r.quality);
```

## Quando qualcosa viene rifiutato

| errore | cosa fare |
|---|---|
| `Unreachable` | rete, indirizzo, certificato |
| `Unauthorized` (401) | chiave scaduta o revocata: creane una nuova |
| `ChannelDisabled` (403) | accendi il canale in Integrazioni esterne |
| `MissingCapability` (403) | alla chiave manca la capacità, o all'utente della chiave il permesso |
| `NeverWithKey` (403) | riservato a una persona davanti allo schermo, mai a una chiave: `e.reason` dice perché |
| `ZoneRequired` (403) | solo coi gateway precedenti al 2026-11-12, dove la chiave aveva le zone (`e.zone` dice quale) |
| `NotFound` (404) | punto non esposto o nome sbagliato |
| `Conflict` (409) | già fatto, o tetto raggiunto |
| `ConfirmationRequired` (428) | serve il secondo passo di conferma |
| `RateLimited` (429) | troppe richieste: aspetta `retry_after` secondi |

**Mai a chiave**, per scelta e qualunque sia l'utente della chiave: ciò che
crea credenziali o apre un ingresso all'apparato, o cambia chi l'apparato
riconosce. Per esempio creare o gestire chiavi e persone (anche attivarle,
disattivarle, cancellarle), password, ripristino di un backup, conferma
delle proposte di un assistente, dati dimostrativi; applicare, confermare e
salvare la rete, firewall, VPN e tunnel, accesso remoto; creare, configurare,
accendere o spegnere i server OPC-UA, Modbus e Sparkplug; avviare o fermare
servizi di sistema e plugin; togliere la licenza, configurare cloud e
flotta, le impostazioni degli aggiornamenti; accendere o spegnere un canale. Lo fa una persona dal
pannello. Il gateway risponde 403 `NeverWithKey` col motivo, che l'SDK mette
in `e.reason`.

## Le guide

1. [Dati e sorgenti](01-dati-e-sorgenti.md)
2. [Regole e contatori](02-regole-e-contatori.md)
3. [Allarmi](03-allarmi.md)
4. [Energia](04-energia.md)
5. [Rete](05-rete.md)
6. [VPN e accesso remoto](06-vpn-e-accesso-remoto.md)
7. [Aggiornamenti](07-aggiornamenti.md)
8. [Sistema e backup](08-sistema-e-backup.md)
9. [Utenti](09-utenti.md)
10. [Integrazioni](10-integrazioni.md)
11. [Impostazioni](11-impostazioni.md)
