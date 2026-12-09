# Updates

Status, search and installation of software and operating-system updates.

**Needs:** capability `pannello`; a user with *Settings* (*Dashboard* for
the status).

```python
import zycon
u = zycon.Gateway(GATEWAY_URL, TOKEN).panel.updates
print(u.status())          # installed version, update in progress
```

```js
import { Gateway } from "zycon";
const u = new Gateway(GATEWAY_URL, { token: TOKEN }).panel.updates;
console.log(await u.status());
```

Installing a signed package (`.zip` + `.jws` manifest):

```python
# hardware only: really installs and restarts the services
import zycon
u = zycon.Gateway(GATEWAY_URL, TOKEN, timeout=240).panel.updates
with open("zycon-ota-v1.127.0.zip", "rb") as f:
    r = u.apply_package(fields={"manifest": open("zycon-ota-v1.127.0.zip.jws").read()},
                        files={"artifact": ("zycon-ota-v1.127.0.zip", f.read(), "application/zip")})
print(r)                   # {"status": "started", "pid": ...}: then u.status()
```

- The gateway checks signature, hardware and version **before** writing, and
  rolls back by itself if it is not healthy after installing.
- From the cloud: `check`, `download`, `update_app`, `update_os`.
- The update settings (channel, automatic updates, time window) are read
  with `settings`; changing them is done by a person from the panel: they
  decide when and from where the gateway updates itself, and with a key
  they answer `NeverWithKey`.

**Known limits today:**

- large uploads (packages, backup archives) can fail with `InvalidResponse`
  500 because of a gateway defect being fixed;
- `verify_package` answers `unknown kid` on the current version: use
  `apply_package` directly, which verifies anyway.
