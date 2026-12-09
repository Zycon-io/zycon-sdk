// Follow the gateway's live events, reconnecting when the line drops.
//   NODE_EXTRA_CA_CERTS=... ZYCON_URL=https://... ZYCON_TOKEN_FILE=... node stream_events.mjs
// The live stream keeps nothing while you are disconnected: for guaranteed
// delivery use a webhook subscription instead.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { ChannelDisabled, Gateway, MissingCapability, RateLimited, Unauthorized } from "zycon";

const token = readFileSync(process.env.ZYCON_TOKEN_FILE.replace(/^~/, homedir()), "utf8").trim();
const gw = new Gateway(process.env.ZYCON_URL, { token });
const fatal = [Unauthorized, ChannelDisabled, MissingCapability];   // retrying will not fix these

let wait = 1;
for (;;) {
  try {
    const events = await gw.stream();
    wait = 1;
    for await (const ev of events) console.log(ev.ts, ev.type, ev.subject, JSON.stringify(ev.payload));
  } catch (e) {
    if (fatal.some((c) => e instanceof c)) throw e;
    // also a reconnect right after a drop: the gateway frees the old
    // stream's place only when a write to it fails (tens of seconds)
    const s = e instanceof RateLimited && e.retryAfter != null ? e.retryAfter : wait;
    console.log(`disconnected (${e.message}), retrying in ${s}s`);
    await new Promise((ok) => setTimeout(ok, s * 1000));
    if (!(e instanceof RateLimited)) wait = Math.min(wait * 2, 60);
    continue;
  }
  await new Promise((ok) => setTimeout(ok, wait * 1000));
  wait = Math.min(wait * 2, 60);
}
