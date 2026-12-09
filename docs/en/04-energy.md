# Energy

Consumption, indicators, power quality: the same readings as the Energy
pages.

**Needs:** capability `pannello`; a user with *Dashboard* to read;
*Settings* to change thresholds and records.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

tot = p.energy.integrated()
print("imported:", tot["grid_import_kwh"], "kWh  exported:", tot["grid_export_kwh"], "kWh")
k = p.energy.kpis()
print("energy:", k["energy_kwh"], "peak:", k["peak_power"])
thresholds = p.energy.quality_thresholds()
print(thresholds["normative"])
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const tot = await p.energy.integrated();
console.log("imported:", tot.grid_import_kwh, "exported:", tot.grid_export_kwh);
const k = await p.energy.kpis();
console.log("energy:", k.energy_kwh, "peak:", k.peak_power);
console.log((await p.energy.qualityThresholds()).normative);
```

- More readings: `live` (the switchboards' live values), `heatmap`, `history`, `time_slots`, `demand_series`,
  `pf_diagnostics` and the `quality_*` ones (harmonics, unbalance,
  compliance). They take the page's parameters through `query=`.
