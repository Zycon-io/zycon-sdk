/**
 * `discover()`: find Zycon gateways on the local network. NODE ONLY
 * (`node:dgram`): a browser has no API for mDNS, and Deno/Bun are not
 * supported here. This is a separate entry point, `zycon/discover`, so
 * `import "zycon"` never loads `node:dgram`.
 *
 * Two sockets, as in the Python SDK: one on UDP 5353 joined to
 * 224.0.0.251 with address reuse (coexists with avahi/Bonjour, RFC 6762
 * §15.1) whose QM query is answered by multicast, and one on an
 * ephemeral port for a legacy unicast query (RFC 6762 §6.7), the fallback
 * when 5353 cannot be bound (a stateful host firewall drops its unicast
 * answer). IPv4 only.
 *
 * Whatever arrives comes from anyone on the network: a packet that cannot
 * be read is dropped, whatever the reason, and never ends the discovery
 * (nor, through an exception in a timer, the whole process); what is kept
 * is bounded (`records.ts`).
 */
import { assemble, missing, SERVICE, type DiscoveredGateway } from "./discovered.js";
import { buildQuery, parse, PTR } from "./mdns.js";
import { RecordStore } from "./records.js";

export type { DiscoveredGateway } from "./discovered.js";
export { assemble, missing, SERVICE } from "./discovered.js";

const GROUP = "224.0.0.251", PORT = 5353;

async function open(dgram: any, port: number, onMessage: (m: Uint8Array) => void): Promise<any | null> {
  const s = dgram.createSocket({ type: "udp4", reuseAddr: true });
  s.on("message", onMessage);
  return new Promise((resolve) => {
    s.once("error", () => { s.close(); resolve(null); });
    s.bind(port, () => {
      try {
        if (port === PORT) s.addMembership(GROUP);
        s.setMulticastTTL(255);
        resolve(s);
      } catch { s.close(); resolve(null); }
    });
  });
}

/** The gateways that answered within `timeout` ms (default 3000). An empty
 * list means none answered — not an error. */
export async function discover(opts: { timeout?: number } = {}): Promise<DiscoveredGateway[]> {
  const timeout = opts.timeout ?? 3000;
  const mod = "node:dgram";
  const dgram = await import(mod);
  const store = new RecordStore();
  const onMessage = (m: Uint8Array) => { try { store.add(parse(m)); } catch { /* not for us */ } };
  const socks = (await Promise.all([open(dgram, PORT, onMessage), open(dgram, 0, onMessage)]))
    .filter((s) => s !== null);
  const ask = () => {
    try {
      const q = buildQuery([[SERVICE, PTR], ...missing(store.all())]);
      for (const s of socks) s.send(q, PORT, GROUP, () => undefined);
    } catch { /* this round is lost, the next one asks again */ }
  };
  ask();
  const timer = setInterval(ask, Math.max(timeout / 4, 200));
  await new Promise((r) => setTimeout(r, timeout));
  clearInterval(timer);
  for (const s of socks) s.close();
  return assemble(store.all());
}
