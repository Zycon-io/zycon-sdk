// Receive the gateway's webhooks: verify the signature, drop duplicates.
//   ZYCON_WEBHOOK_SECRET=... node webhook_receiver.mjs 8080
// Point the subscription on the gateway («Integrazioni esterne › Invio
// eventi») at http://<this machine>:8080/. Duplicates are remembered in
// memory here; a real receiver keeps them where its own data lives. They are
// recognised by the idempotency key AND by the body: the key header is not
// covered by the signature, so a replayed delivery can carry a new one, but
// not a different body.
// A body larger than MAX_BODY is refused before it is read in full: anyone
// who can reach the port can send one, signed or not.
// Plain http is for a bench: a real receiver sits behind https, so deliveries
// cannot be read or captured and replayed on the way.
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { InvalidSignature, parseWebhook } from "zycon";

const SECRET = process.env.ZYCON_WEBHOOK_SECRET;
const MAX_BODY = 1 << 20;                 // an event record is a few hundred bytes
const seenKeys = new Set(), seenBodies = new Set();

createServer((req, res) => {
  let size = 0, refused = false;
  const tooBig = () => {
    refused = true;
    res.writeHead(413, { Connection: "close" }).end(() => req.destroy());
  };
  if (Number(req.headers["content-length"] ?? 0) > MAX_BODY) return tooBig();
  const chunks = [];
  req.on("data", (c) => {
    if (refused) return;
    size += c.length;
    if (size > MAX_BODY) return tooBig();
    chunks.push(c);
  });
  req.on("end", async () => {
    if (refused) return;
    try {
      // the RAW bytes: verify before parsing
      const raw = Buffer.concat(chunks);
      const ev = await parseWebhook(SECRET, raw, req.headers);
      const body = createHash("sha256").update(raw).digest("hex");
      // 2xx even for a duplicate: it was delivered, the gateway must stop retrying
      if (!seenKeys.has(ev.idempotencyKey) && !seenBodies.has(body)) {
        console.log(ev.type, ev.subject, JSON.stringify(ev.payload));
      }
      seenKeys.add(ev.idempotencyKey);
      seenBodies.add(body);
      res.writeHead(204).end();
    } catch (e) {
      res.writeHead(e instanceof InvalidSignature ? 401 : 400).end();
    }
  });
}).listen(Number(process.argv[2] ?? 8080));
