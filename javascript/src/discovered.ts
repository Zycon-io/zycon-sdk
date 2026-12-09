/**
 * From loose mDNS records to the gateways they describe: PTR of
 * `_zycon._tcp.local` -> instance -> SRV (host, port) + TXT (`api=`),
 * host -> A/AAAA. Records come in any order, repeated, from several
 * packets; anything not under `_zycon._tcp.local` is ignored.
 */
import { A, AAAA, PTR, SRV, TXT, type DnsRecord } from "./mdns.js";

export const SERVICE = "_zycon._tcp.local";

export interface DiscoveredGateway {
  instance: string;
  host: string;
  port: number;
  addresses: string[];
  api: string;
  txt: Record<string, string>;
  /** First IPv4, else IPv6, else host, over plain http: for finding the
   *  gateway, not for sending it a key. Anyone on the network can answer
   *  mDNS in its name: connect to `https://${host}` with the gateway's
   *  certificate (NODE_EXTRA_CA_CERTS), which only the real one can serve. */
  url: string;
}

function url(host: string, port: number, addrs: string[]): string {
  const v4 = addrs.filter((a) => !a.includes(":"));
  const where = v4.length ? v4[0] : addrs.length ? `[${addrs[0]}]` : host;
  return `http://${where}${port === 80 ? "" : `:${port}`}`;
}

function txtMap(items: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const item of items) {
    const i = item.indexOf("=");
    const key = (i < 0 ? item : item.slice(0, i)).toLowerCase();
    if (!(key in out)) out[key] = i < 0 ? "" : item.slice(i + 1);
  }
  return out;
}

const instancesOf = (recs: DnsRecord[]) =>
  [...new Set(recs.filter((r) => r.type === PTR && r.name === SERVICE).map((r) => String(r.data).toLowerCase()))];

/** The `[name, type]` questions still needed to complete what was seen. */
export function missing(recs: DnsRecord[]): [string, number][] {
  const has = (n: string, t: number) => recs.find((r) => r.name === n && r.type === t);
  const asks: [string, number][] = [];
  for (const inst of instancesOf(recs).sort()) {
    const srv = has(inst, SRV);
    if (!srv) asks.push([inst, SRV]);
    if (!has(inst, TXT)) asks.push([inst, TXT]);
    if (srv && !has(String(srv.data.target).toLowerCase(), A)) asks.push([String(srv.data.target).toLowerCase(), A]);
  }
  return asks;
}

/** The complete gateways (instance with an SRV), one each, sorted. */
export function assemble(recs: DnsRecord[]): DiscoveredGateway[] {
  const srv = new Map<string, any>(), txt = new Map<string, Record<string, string>>();
  const addrs = new Map<string, Set<string>>();
  for (const r of recs) {
    if (r.type === SRV) srv.set(r.name, r.data);
    else if (r.type === TXT) txt.set(r.name, txtMap(r.data));
    else if (r.type === A || r.type === AAAA) {
      if (!addrs.has(r.name)) addrs.set(r.name, new Set());
      addrs.get(r.name)!.add(String(r.data));
    }
  }
  const out: DiscoveredGateway[] = [];
  for (const inst of instancesOf(recs).sort()) {
    const s = srv.get(inst);
    if (!s) continue;
    const host = String(s.target).toLowerCase();
    const found = [...(addrs.get(host) ?? [])].sort((a, b) =>
      Number(a.includes(":")) - Number(b.includes(":")) || a.localeCompare(b));
    const t = txt.get(inst) ?? {};
    out.push({ instance: inst.endsWith(`.${SERVICE}`) ? inst.slice(0, -SERVICE.length - 1) : inst,
               host, port: s.port, addresses: found, api: t.api ?? "/api/v1", txt: t,
               url: url(host, s.port, found) });
  }
  return out;
}
