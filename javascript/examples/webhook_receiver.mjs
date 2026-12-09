// Receive the gateway's webhooks: verify the signature, drop duplicates.
//   ZYCON_WEBHOOK_SECRET=... node webhook_receiver.mjs 8080
// Point the subscription on the gateway («Integrazioni esterne › Invio
// eventi») at http://<this machine>:8080/. Duplicates are remembered in
// memory here; a real receiver keeps the keys where its own data lives.
// Plain http is for a bench: a real receiver sits behind https, so deliveries
// cannot be read or captured and replayed on the way.
import { createServer } from "node:http";
import { InvalidSignature, parseWebhook } from "zycon";

const SECRET = process.env.ZYCON_WEBHOOK_SECRET;
const seen = new Set();

createServer((req, res) => {
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", async () => {
    try {
      // the RAW bytes: verify before parsing
      const ev = await parseWebhook(SECRET, Buffer.concat(chunks), req.headers);
      // 2xx even for a duplicate: it was delivered, the gateway must stop retrying
      if (!seen.has(ev.idempotencyKey)) {
        seen.add(ev.idempotencyKey);
        console.log(ev.type, ev.subject, JSON.stringify(ev.payload));
      }
      res.writeHead(204).end();
    } catch (e) {
      res.writeHead(e instanceof InvalidSignature ? 401 : 400).end();
    }
  });
}).listen(Number(process.argv[2] ?? 8080));
