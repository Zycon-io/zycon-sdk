/**
 * Webhook subscriptions a key manages by itself (`/api/v1/subscriptions`).
 *
 * Needs the `subscribe` capability and the events channel switched on. A
 * key sees and deletes only its own subscriptions: someone else's answers
 * 404, exactly like one that does not exist. The HMAC secret is generated
 * by the gateway and returned ONCE, by `subscribe()`; it is never readable
 * again. Here it is a NON-enumerable property: it does not appear in
 * `JSON.stringify`, `console.log` or `raw`, only when read by name.
 */
type Json = Record<string, any>;

export const P_SUBSCRIPTIONS = "/api/v1/subscriptions";

export interface Subscription {
  id: number;
  point: string;
  eventType: string | null;
  url: string | null;
  enabled: boolean;
  minIntervalS: number | null;
  hasSecret: boolean;
  createdAt: number | null;
  lastDeliveredAt: number | null;
  failStreak: number;
  /** Only on the object `subscribe()` returns; undefined everywhere else. */
  readonly secret?: string;
  /** The decoded JSON, without the secret. */
  raw: Json;
}

export function toSubscription(d: Json): Subscription {
  const { secret, ...raw } = d;
  const s: Subscription = {
    id: d.id, point: d.point ?? null, eventType: d.event_type ?? null, url: d.url ?? null,
    enabled: !!d.enabled, minIntervalS: d.min_interval_s ?? null,
    hasSecret: !!d.has_secret, createdAt: d.created_at ?? null,
    lastDeliveredAt: d.last_delivered_at ?? null, failStreak: Number(d.fail_streak ?? 0),
    raw,
  };
  if (typeof secret === "string") {
    Object.defineProperty(s, "secret", { value: secret, enumerable: false });
  }
  return s;
}

export interface SubscribeOptions {
  /** Minimum seconds between two deliveries. Sent only when given. */
  minIntervalS?: number;
}

export function subscribeBody(point: string, url: string, opts: SubscribeOptions = {}): Json {
  const body: Json = { point, url };
  if (opts.minIntervalS !== undefined) body.min_interval_s = opts.minIntervalS;
  return body;
}

export function subscriptionPath(id: number): string {
  if (!Number.isInteger(id)) throw new TypeError("a subscription id is an integer");
  return `${P_SUBSCRIPTIONS}/${id}`;
}
