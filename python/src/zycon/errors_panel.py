"""The refusals that only the panel routes give to a key (gateway 1.127+).

A key reaches the panel routes when it has the `pannello` capability, a
panel role and, for the dangerous areas, the matching zone. Each missing
piece is a different 403 body, and each needs a different fix:

  - `zone_required`       -> `ZoneRequired`: the key lacks the zone
                             (`rete`, `aggiornamenti`, `utenti`, `sistema`);
  - `never_with_key`      -> `NeverWithKey`: this route is never open to a
                             key (minting keys, passwords, per-user prefs);
  - `capability_required` -> `MissingCapability`: no `pannello` capability;
  - `forbidden`           -> `MissingCapability`: the role lacks the bit.

All of them are `MissingCapability`, so code that already catches that
keeps working. A 428 is a two-step confirmation the gateway asks for.
"""
from .errors import MissingCapability, ZyconError


class ZoneRequired(MissingCapability):
    """403 `zone_required`: grant the key the zone in `zone`."""

    def __init__(self, message, *, status=None, body=None, zone=None):
        super().__init__(message, status=status, body=body)
        self.zone = zone


class NeverWithKey(MissingCapability):
    """403 `never_with_key`: only a person in the panel can do this;
    `reason` is the gateway's explanation."""

    def __init__(self, message, *, status=None, body=None, reason=None):
        super().__init__(message, status=status, body=body)
        self.reason = reason


class ConfirmationRequired(ZyconError):
    """428: the action needs a second, explicit call with the token the
    gateway returned (`body` carries it). Never retried automatically."""


def panel_error_for(status, body, text):
    """The panel-specific exception, or None to fall back to the general
    classification in `errors.error_for`."""
    detail = body.get("error") if isinstance(body, dict) else None
    if status == 403 and detail == "zone_required":
        return ZoneRequired(text, status=status, body=body, zone=body.get("zone"))
    if status == 403 and detail == "never_with_key":
        return NeverWithKey(text, status=status, body=body, reason=body.get("motivo"))
    if status == 428:
        return ConfirmationRequired(text, status=status, body=body)
    return None
