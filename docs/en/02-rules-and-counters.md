# Rules and counters

**Rules** raise alarms from a condition on signals; **counters** count
pieces, hours, cycles.

**Needs:** capability `pannello`; a user with *Rules: manage* (write) or
*Rules: view*.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

rule = {"type": "expression", "name": "Oven hot", "expr": "line1.temp > 250",
        "severity": "crit", "code": "OVEN_HOT"}
print("preview:", p.rules.preview(body=rule))          # try it without saving
rid = p.rules.create(body=rule)["id"]

p.counters.create(body={"name": "pieces_line1"})
p.counters.set_value("pieces_line1", body={"value": 120})
print(p.counters.get("pieces_line1")["value"])        # 120.0
p.counters.reset("pieces_line1")

p.counters.delete("pieces_line1")
p.rules.delete(rid)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const rule = { type: "expression", name: "Oven hot", expr: "line1.temp > 250",
               severity: "crit", code: "OVEN_HOT" };
console.log("preview:", await p.rules.preview({ body: rule }));
const { id: rid } = await p.rules.create({ body: rule });

await p.counters.create({ body: { name: "pieces_line1" } });
await p.counters.setValue("pieces_line1", { body: { value: 120 } });
console.log((await p.counters.get("pieces_line1")).value);
await p.counters.reset("pieces_line1");

await p.counters.delete("pieces_line1");
await p.rules.delete(rid);
```

- Rule templates (threshold, expression, counter, anomaly…):
  `p.rules.templates()`; `p.rules.simulate(...)` tries a rule on history.
- A counter exposed in «Cosa esporre» can also be reset through the
  integration API: `gw.reset_counter("<point name>")`.
