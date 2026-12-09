/**
 * The refusals that only the panel routes give to a key (gateway 1.127+).
 * Each missing piece is a different 403 body and needs a different fix:
 * `zone_required` → ZoneRequired (grant the zone), `never_with_key` →
 * NeverWithKey (only a person can), `capability_required`/`forbidden` →
 * MissingCapability. All are MissingCapability, so existing catches keep
 * working. A 428 is a two-step confirmation the gateway asks for.
 */
import { MissingCapability, ZyconError } from "./errors.js";

type Body = Record<string, unknown> | null;

/** 403 `zone_required`: grant the key the zone in `zone`. */
export class ZoneRequired extends MissingCapability {
  readonly zone: string | null;
  constructor(message: string, status: number, body: Body) {
    super(message, status, body);
    this.zone = typeof body?.zone === "string" ? body.zone : null;
  }
}

/** 403 `never_with_key`: only a person in the panel can do this. */
export class NeverWithKey extends MissingCapability {
  readonly reason: string | null;
  constructor(message: string, status: number, body: Body) {
    super(message, status, body);
    this.reason = typeof body?.motivo === "string" ? body.motivo : null;
  }
}

/** 428: the action needs a second, explicit call with the token in `body`. */
export class ConfirmationRequired extends ZyconError {}

export function panelErrorFor(status: number, body: Body, text: string): ZyconError | null {
  const detail = body && typeof body.error === "string" ? body.error : null;
  if (status === 403 && detail === "zone_required") return new ZoneRequired(text, status, body);
  if (status === 403 && detail === "never_with_key") return new NeverWithKey(text, status, body);
  if (status === 428) return new ConfirmationRequired(text, status, body);
  return null;
}
