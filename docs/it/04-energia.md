# Energia

Consumi, indicatori, qualità della rete elettrica: le stesse letture delle
pagine Energia.

**Serve:** capacità `pannello`; un utente con *Cruscotto* per leggere;
*Impostazioni* per cambiare soglie e registri.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

tot = p.energy.integrated()
print("importata:", tot["grid_import_kwh"], "kWh  esportata:", tot["grid_export_kwh"], "kWh")
k = p.energy.kpis()
print("energia:", k["energy_kwh"], "picco:", k["peak_power"])
soglie = p.energy.quality_thresholds()
print(soglie["normative"])
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const tot = await p.energy.integrated();
console.log("importata:", tot.grid_import_kwh, "esportata:", tot.grid_export_kwh);
const k = await p.energy.kpis();
console.log("energia:", k.energy_kwh, "picco:", k.peak_power);
console.log((await p.energy.qualityThresholds()).normative);
```

- Altre letture: `live` (i valori dal vivo dei quadri), `heatmap`, `history`, `time_slots`, `demand_series`,
  `pf_diagnostics` e le `quality_*` (armoniche, squilibrio, conformità).
  Accettano gli stessi parametri della pagina via `query=`.
