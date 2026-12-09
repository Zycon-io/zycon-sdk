/**
 * The records discovery has heard so far: each one once, and not without
 * end.
 *
 * Anyone on the network can answer mDNS, as often as it likes. Without a
 * bound, a flood of answers during the few seconds of `discover()` would
 * pile up hundreds of megabytes of copies. So a record already heard is not
 * stored again, only records that can describe a gateway are kept (the
 * service's PTR, SRV/TXT of its instances, A/AAAA of any host), and past
 * `MAX_RECORDS` records or `MAX_INSTANCES` instances the rest is ignored.
 */
import { SERVICE } from "./discovered.js";
import { A, AAAA, PTR, SRV, TXT, type DnsRecord } from "./mdns.js";

export const MAX_RECORDS = 1024, MAX_INSTANCES = 32;

function wanted(r: DnsRecord): boolean {
  if (r.type === PTR) return r.name === SERVICE;
  if (r.type === SRV || r.type === TXT) return r.name.endsWith(`.${SERVICE}`);
  return r.type === A || r.type === AAAA;
}

function keyOf(r: DnsRecord): string {
  const data = r.data instanceof Uint8Array ? Array.from(r.data) : r.data;
  return JSON.stringify([r.name, r.type, data]);
}

export class RecordStore {
  private readonly records = new Map<string, DnsRecord>();
  private readonly instances = new Set<string>();

  constructor(private readonly maxRecords = MAX_RECORDS,
              private readonly maxInstances = MAX_INSTANCES) {}

  add(recs: DnsRecord[]): void {
    for (const r of recs) {
      const key = keyOf(r);
      if (this.records.has(key) || !wanted(r) || this.records.size >= this.maxRecords) continue;
      if (r.type === PTR) {
        const inst = String(r.data).toLowerCase();
        if (!this.instances.has(inst) && this.instances.size >= this.maxInstances) continue;
        this.instances.add(inst);
      }
      this.records.set(key, r);
    }
  }

  all(): DnsRecord[] {
    return [...this.records.values()];
  }
}
