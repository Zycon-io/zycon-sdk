// Print every exposed value of a gateway, once.
//   NODE_EXTRA_CA_CERTS=~/gateway.pem ZYCON_URL=https://zycon-4718edd63124.local \
//     ZYCON_TOKEN_FILE=~/.zycon-token node read_values.mjs
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { ChannelDisabled, Gateway, MissingCapability, Unauthorized } from "zycon";

const token = readFileSync(process.env.ZYCON_TOKEN_FILE.replace(/^~/, homedir()), "utf8").trim();
const gw = new Gateway(process.env.ZYCON_URL, { token });

let points;
try {
  points = (await gw.points()).filter((p) => p.kind === "read" && p.enabled);
} catch (e) {
  if (e instanceof ChannelDisabled) throw new Error("The REST channel is off: switch it on in «Integrazioni esterne».");
  if (e instanceof Unauthorized) throw new Error("The key is not valid any more: mint a new one on the gateway.");
  throw e;
}
for (const p of points) {
  try {
    const r = await gw.readPoint(p);
    console.log(`${r.name}: ${JSON.stringify(r.value)} ${r.semantics.unit ?? ""} (${r.quality})`);
  } catch (e) {
    if (!(e instanceof MissingCapability)) throw e;
    console.log(`${p.name}: this key lacks «${p.requiredScope}»`);
  }
}
