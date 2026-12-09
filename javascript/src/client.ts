/**
 * `Gateway`: the client of one Zycon gateway's integration API (/api/v1).
 *
 *     import { Gateway } from "zycon";
 *     // NODE_EXTRA_CA_CERTS=gateway.pem node app.js
 *     const gw = new Gateway("https://zycon-4718edd63124.local", { token: "eyJ..." });
 *     for (const p of await gw.points()) console.log(p.name, p.kind, p.type);
 *
 * The base URL is the gateway's address (LAN, or the cloud tunnel); the
 * SDK appends the /api/... paths itself. Use https:// and the gateway's
 * NAME: its certificate covers `<name>` and `<name>.local`, not an IP
 * address, and over http:// the key crosses the network in clear. Names are URL-encoded here — real
 * point names contain spaces and «·».
 *
 * The key lives in a private field: it does not appear in `console.log(gw)`
 * nor in `JSON.stringify(gw)`.
 */
import { FetchLike, MAX_DOWNLOAD_BYTES, MAX_RESPONSE_BYTES, Target, call, model } from "./call.js";
import { errorFor } from "./errors.js";
import { Catalog, ConfigResult, GatewayInfo, KeyIdentity, toCatalog, toConfigResult,
         toGatewayInfo, toKeyIdentity } from "./info.js";
import { ActionResult, Point, Reading, toActionResult, toReading } from "./models.js";
import { EventStream, StreamOptions, openEvents } from "./stream.js";
import { Panel, makePanel } from "./panel/index.js";
import { checkToken, segment as seg } from "./sanitize.js";
import { P_SUBSCRIPTIONS, SubscribeOptions, Subscription, subscribeBody, subscriptionPath,
         toSubscription } from "./subscriptions.js";

const P = {
  root: "/api/v1/", catalog: "/api/v1/capabilities", openapi: "/api/v1/openapi.json",
  export: "/api/v1/config/export", apply: "/api/v1/config/apply",
  stream: "/api/v1/stream", whoami: "/api/data/integrations/whoami",
};

export interface GatewayOptions {
  token: string;
  /** Deadline of each whole call, body included. Default 10 000 ms. */
  timeoutMs?: number;
  /** Largest JSON answer accepted. Default 16 MiB. */
  maxResponseBytes?: number;
  /** Largest panel download (`raw`, or an answer that is not JSON). Default 256 MiB. */
  maxDownloadBytes?: number;
  /** Your own `fetch` (an undici Agent with a custom CA, a proxy, a test
   *  double). Default: the runtime's global `fetch`. */
  fetch?: FetchLike;
}

export class Gateway {
  readonly url: string;
  readonly #t: Target;
  #panel: Panel | null = null;

  constructor(url: string, opts: GatewayOptions) {
    const token = checkToken(opts?.token);
    const f = opts.fetch ?? (globalThis as any).fetch;
    if (typeof f !== "function") throw new TypeError("no fetch available: pass opts.fetch");
    this.url = url.replace(/\/+$/, "");
    this.#t = { fetchFn: (input, init) => f(input, init), base: this.url, token,
                timeoutMs: opts.timeoutMs ?? 10_000,
                maxResponseBytes: opts.maxResponseBytes ?? MAX_RESPONSE_BYTES,
                maxDownloadBytes: opts.maxDownloadBytes ?? MAX_DOWNLOAD_BYTES };
  }

  /** Everything the gateway's panel does: needs a key with the `pannello`
   *  capability, a role and the zones (see `zycon` README). */
  get panel(): Panel {
    return (this.#panel ??= makePanel(this.#t));
  }

  async #get(path: string) {
    return (await call(this.#t, "GET", path)).body;
  }

  #post(path: string, body: unknown, allowed: number[] = []) {
    return call(this.#t, "POST", path, body, allowed);
  }

  /** Name and capabilities of THIS key. Needs only a valid key. */
  async whoami(): Promise<KeyIdentity> { return model(toKeyIdentity, await this.#get(P.whoami), P.whoami); }
  /** Device, channels switched on, what this key can do. Needs `list`. */
  async info(): Promise<GatewayInfo> { return model(toGatewayInfo, await this.#get(P.root), P.root); }
  async catalog(): Promise<Catalog> { return model(toCatalog, await this.#get(P.catalog), P.catalog); }
  async points(): Promise<Point[]> { return (await this.catalog()).points; }
  /** The gateway's own OpenAPI 3 document. */
  openapi(): Promise<Record<string, any>> { return this.#get(P.openapi); }

  /** The live value of one exposed point. `history` needs `history`,
   *  every other kind `live`. */
  async read(kind: string, name: string): Promise<Reading> {
    const path = `/api/v1/resources/${seg(kind)}/${seg(name)}`;
    return model(toReading, await this.#get(path), path);
  }

  readPoint(point: Point): Promise<Reading> {
    if (point.kind !== "read" || !point.type) {
      return Promise.reject(new TypeError(`${point.name} is a ${point.kind} point, not readable`));
    }
    return this.read(point.type, point.name);
  }

  /** Dispatch one exposed command (needs `control`). A refused command is
   *  an answer (`ok: false`), not an error. Omit `value` to send no body. */
  async action(action: string, name: string, ...value: [unknown?]): Promise<ActionResult> {
    const body = value.length ? { value: value[0] } : undefined;
    const path = `/api/v1/actions/${seg(action)}/${seg(name)}`;
    return model(toActionResult, (await this.#post(path, body, [409])).body, path);
  }

  writeSetpoint(name: string, value: unknown) { return this.action("write_setpoint", name, value); }
  resetCounter(name: string) { return this.action("reset_counter", name); }

  /** Needs `config`. */
  exportConfig(): Promise<Record<string, any>> { return this.#get(P.export); }

  /** Validate and (with `dryRun: false`) apply a configuration document.
   *  Default is a dry run. Needs `config` AND `config_apply` even for a dry
   *  run; `prune: true` deletes what the document omits. */
  async applyConfig(document: Record<string, any>,
                    { dryRun = true, prune = false } = {}): Promise<ConfigResult> {
    const r = await this.#post(P.apply, { document, dry_run: dryRun, prune }, [400]);
    if (r.status === 400 && !("ok" in r.body)) throw errorFor(400, r.body)!;
    return model(toConfigResult, r.body, P.apply);
  }

  /** This key's own webhook subscriptions (needs `subscribe`). */
  async subscriptions(): Promise<Subscription[]> {
    const d = await this.#get(P_SUBSCRIPTIONS);
    return model((x) => (x.subscriptions ?? []).map(toSubscription), d, P_SUBSCRIPTIONS);
  }

  /** Have the gateway POST `point`'s events to `url`. The result carries
   *  `secret`: the only time it is ever shown. */
  async subscribe(point: string, url: string, opts?: SubscribeOptions): Promise<Subscription> {
    const r = await this.#post(P_SUBSCRIPTIONS, subscribeBody(point, url, opts));
    return model(toSubscription, r.body, P_SUBSCRIPTIONS);
  }

  async unsubscribe(id: number): Promise<void> {
    await call(this.#t, "DELETE", subscriptionPath(id));
  }

  /** Live events (events channel, needs `live`), as an async iterable.
   *  The call's `timeoutMs` bounds the wait for the stream to open; after
   *  that only `idleTimeoutMs` applies. */
  stream(opts: StreamOptions = {}): Promise<EventStream> {
    return openEvents(this.#t, P.stream, opts);
  }
}
