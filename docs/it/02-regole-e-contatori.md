# Regole e contatori

Le **regole** fanno scattare allarmi da una condizione sui segnali; i
**contatori** contano pezzi, ore, cicli.

**Serve:** capacità `pannello`; un utente con *Regole: gestione*
(scrivere) o *Regole: lettura*.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

regola = {"type": "expression", "name": "Forno caldo", "expr": "linea1.temp > 250",
          "severity": "crit", "code": "FORNO_CALDO"}
print("anteprima:", p.rules.preview(body=regola))      # prova senza salvare
rid = p.rules.create(body=regola)["id"]

p.counters.create(body={"name": "pezzi_linea1"})
p.counters.set_value("pezzi_linea1", body={"value": 120})
print(p.counters.get("pezzi_linea1")["value"])        # 120.0
p.counters.reset("pezzi_linea1")

p.counters.delete("pezzi_linea1")
p.rules.delete(rid)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const regola = { type: "expression", name: "Forno caldo", expr: "linea1.temp > 250",
                 severity: "crit", code: "FORNO_CALDO" };
console.log("anteprima:", await p.rules.preview({ body: regola }));
const { id: rid } = await p.rules.create({ body: regola });

await p.counters.create({ body: { name: "pezzi_linea1" } });
await p.counters.setValue("pezzi_linea1", { body: { value: 120 } });
console.log((await p.counters.get("pezzi_linea1")).value);
await p.counters.reset("pezzi_linea1");

await p.counters.delete("pezzi_linea1");
await p.rules.delete(rid);
```

- I modelli di regola (soglia, espressione, contatore, anomalia…) li dà
  `p.rules.templates()`; `p.rules.simulate(...)` prova una regola sullo storico.
- Un contatore esposto in «Cosa esporre» si azzera anche dall'API
  d'integrazione: `gw.reset_counter("<nome del punto>")`.
