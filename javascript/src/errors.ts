/**
 * Every way a call to the gateway can fail, one error class per cause:
 * the fix is different for each (regenerate the key, switch the channel
 * on, grant a capability, expose the point, slow down).
 *
 * The two causes of a 403 are told apart by the BODY, exactly as the
 * gateway writes it:
 * `{"error": "unauthorized"}` = channel off, `{"error": "forbidden"}` =
 * capability missing.
 *
 * The gateway's own words go into the message with their control
 * characters escaped (`sanitize.ts`): messages end up on terminals and in
 * logs. `body` keeps them as they arrived.
 */
import { printable } from "./sanitize.js";

export const BODY_CHANNEL_OFF = "unauthorized";

export class ZyconError extends Error {
  readonly status: number | null;
  readonly body: Record<string, unknown> | null;
  constructor(message: string, status: number | null = null,
              body: Record<string, unknown> | null = null) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.body = body;
  }
}

/** No HTTP answer at all: network down, wrong address, TLS, timeout. */
export class Unreachable extends ZyconError {}
/** The gateway answered, but not with what the contract promises. */
export class InvalidResponse extends ZyconError {}
/** 401: token missing, invalid, expired or revoked. Mint a new key. */
export class Unauthorized extends ZyconError {}
/** 403 `unauthorized`: the integration channel is switched off. */
export class ChannelDisabled extends ZyconError {}
/** 403 `forbidden`: the key lacks the capability this call needs. */
export class MissingCapability extends ZyconError {}
/** 404: no enabled catalog point with that name. */
export class NotFound extends ZyconError {}
/** 400: resource kind or action outside the vocabulary, or a malformed body. */
export class BadRequest extends ZyconError {}
/** 409 outside a command: the request clashes with the gateway's state
 *  (already subscribed to that point, subscription limit reached). */
export class Conflict extends ZyconError {}
/** 503: the gateway is up but this plane is not wired. */
export class Unavailable extends ZyconError {}

/** 429: too many requests for this key. `retryAfter` is in seconds. */
export class RateLimited extends ZyconError {
  readonly retryAfter: number | null;
  constructor(message: string, status: number, body: Record<string, unknown> | null,
              retryAfter: number | null) {
    super(message, status, body);
    this.retryAfter = retryAfter;
  }
}

function retryAfterOf(value: string | null): number | null {
  if (value === null || !/^\s*\d+\s*$/.test(value)) return null;
  return parseInt(value, 10);
}

/** The error for a failing status, or null if the contract does not
 *  define that status as a failure of the call itself. */
export function errorFor(status: number, body: Record<string, unknown> | null,
                         retryAfter: string | null = null): ZyconError | null {
  const detail = body && typeof body.error === "string" ? body.error : null;
  const text = `gateway answered ${status}` + (detail ? `: ${printable(detail)}` : "");
  switch (status) {
    case 401: return new Unauthorized(text, status, body);
    case 403: return detail === BODY_CHANNEL_OFF
      ? new ChannelDisabled(text, status, body)
      : new MissingCapability(text, status, body);
    case 404: return new NotFound(text, status, body);
    case 400: return new BadRequest(text, status, body);
    case 409: return new Conflict(text, status, body);
    case 429: return new RateLimited(text, status, body, retryAfterOf(retryAfter));
    case 503: return new Unavailable(text, status, body);
    default: return null;
  }
}
