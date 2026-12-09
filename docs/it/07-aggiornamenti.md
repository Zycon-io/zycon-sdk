# Aggiornamenti

Stato, ricerca e installazione degli aggiornamenti del software e del
sistema operativo.

**Serve:** capacità `pannello`; un utente con *Impostazioni* (*Cruscotto*
per lo stato).

```python
import zycon
u = zycon.Gateway(GATEWAY_URL, TOKEN).panel.updates
print(u.status())          # versione installata, aggiornamento in corso
```

```js
import { Gateway } from "zycon";
const u = new Gateway(GATEWAY_URL, { token: TOKEN }).panel.updates;
console.log(await u.status());
```

Installare un pacchetto firmato (`.zip` + manifesto `.jws`):

```python
# solo sul ferro: installa davvero e riavvia i servizi
import zycon
u = zycon.Gateway(GATEWAY_URL, TOKEN, timeout=240).panel.updates
with open("zycon-ota-v1.127.0.zip", "rb") as f:
    r = u.apply_package(fields={"manifest": open("zycon-ota-v1.127.0.zip.jws").read()},
                        files={"artifact": ("zycon-ota-v1.127.0.zip", f.read(), "application/zip")})
print(r)                   # {"status": "started", "pid": ...}: poi u.status()
```

- Il gateway verifica firma, hardware e versione **prima** di scrivere, e
  torna indietro da solo se dopo l'installazione non è più sano.
- Dal cloud: `check`, `download`, `update_app`, `update_os`.
- Le impostazioni degli aggiornamenti (corsia, aggiornamento automatico,
  finestra oraria) si leggono con `settings`; cambiarle lo fa una persona
  dal pannello: decidono quando e da dove il gateway si aggiorna da solo, e
  a chiave rispondono `NeverWithKey`.

**Limiti noti oggi:**

- i caricamenti grandi (pacchetti, archivi di backup) possono fallire con
  `InvalidResponse` 500 per un difetto del gateway in correzione;
- `verify_package` risponde `unknown kid` sulla versione attuale: usa
  direttamente `apply_package`, che verifica comunque.
