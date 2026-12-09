# Impostazioni

Le impostazioni del gateway, divise per ambito (`global`, `dati`, `energia`,
`manutenzione`, `integrations`, …).

**Serve:** capacità `pannello`; un utente con *Impostazioni*.

Una chiave scrive le impostazioni **dell'impianto**: gli ambiti `energia`,
`manutenzione`, `dati`, `analisi`, e in `global` i tempi degli allarmi, la
destinazione dei backup, le notifiche, le sorgenti su reti private, lingua,
fuso e prima pagina. Quelle che aprono un ingresso o cambiano con chi il
gateway parla fuori dall'impianto — accendere un canale (`*_enabled`),
cloud, flotta, firewall WAN, tunnel, corsia degli aggiornamenti — e quelle
non classificate rispondono `NeverWithKey`: il corpo della risposta dice
quali e perché. Riscrivere il valore già in vigore passa sempre.

```python
import zycon
s = zycon.Gateway(GATEWAY_URL, TOKEN).panel.settings

dati = s.get("dati")
print("dati grezzi conservati per", dati["retention_raw_days"], "giorni")
s.set("dati", body={"retention_raw_days": dati["retention_raw_days"]})   # riscrive lo stesso valore
```

```js
import { Gateway } from "zycon";
const s = new Gateway(GATEWAY_URL, { token: TOKEN }).panel.settings;
const dati = await s.get("dati");
console.log("dati grezzi per", dati.retention_raw_days, "giorni");
await s.set("dati", { body: { retention_raw_days: dati.retention_raw_days } });
```

- Ridurre la conservazione **cancella** i dati più vecchi: è una scelta
  irreversibile.
- La sezione `settings` di un documento di configurazione importato da una
  chiave segue le stesse regole: quello che una chiave non scrive qui non lo
  scrive nemmeno da lì. Lo cambia una persona dal pannello.
