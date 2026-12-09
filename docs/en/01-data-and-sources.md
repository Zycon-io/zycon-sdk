# Data and sources

Connecting a machine: create the **source** (what to read and how), its
**signals** (which quantities), and decide where they go (**routing**).

**Needs:** capability `pannello`; a user with *Sources: manage* to write,
*Sources: view* to read.

```python
import zycon
p = zycon.Gateway(GATEWAY_URL, TOKEN).panel

sid = p.sources.create(body={"name": "PLC line 1", "protocol": "modbus_tcp",
                             "connection": {"host": "10.255.0.5", "port": 502, "unit_id": 1}})["id"]
try:
    check = p.sources.test(sid)              # the answer says what happened, it does not raise
    print("connection:", check["ok"], check.get("reason"))
    gid = p.signals.create(body={"key": "line1.temp", "name": "Oven temperature",
                                 "type": "number", "provenance": "acquired",
                                 "source_id": sid, "unit": "°C",
                                 "address_spec": {"fc": 3, "address": 0}})["id"]
    p.routing.set_signal(gid, body={"kinds": ["cloud"]})   # also to the cloud
    print([s["key"] for s in p.signals.list()["signals"]])
    p.signals.delete(gid)
finally:
    p.sources.delete(sid)
```

```js
import { Gateway } from "zycon";
const p = new Gateway(GATEWAY_URL, { token: TOKEN }).panel;

const { id: sid } = await p.sources.create({ body: { name: "PLC line 1", protocol: "modbus_tcp",
  connection: { host: "10.255.0.5", port: 502, unit_id: 1 } } });
try {
  const check = await p.sources.test(sid);
  console.log("connection:", check.ok, check.reason);
  const { id: gid } = await p.signals.create({ body: { key: "line1.temp", name: "Oven temperature",
    type: "number", provenance: "acquired", source_id: sid, unit: "°C",
    address_spec: { fc: 3, address: 0 } } });
  await p.routing.setSignal(gid, { body: { kinds: ["cloud"] } });
  console.log((await p.signals.list()).signals.map((s) => s.key));
  await p.signals.delete(gid);
} finally {
  await p.sources.delete(sid);
}
```

- The available protocols: `p.sources.protocols()`; for OPC-UA
  `p.sources.browse(sid)` browses the server.
- `p.sources.test_draft(body=...)` tests a source **before** saving it,
  with `protocol` and `connection` as in `create`.
- A failed connection test is **not** an SDK error: it returns
  `{"ok": false, "reason": ...}`.

**Typical errors:** `MissingCapability` → the key's user lacks
*Sources: manage*;
`BadRequest` → missing field or unknown protocol (the message says which).
