"""Every way a call to the gateway can fail, one exception per cause.

The gateway answers 401, 403, 404 and 400 for different reasons, and the
fix is different for each one: regenerate the key, switch the channel on,
grant a capability, expose the point. Collapsing them into one generic
error would send the integrator to look in the wrong place, so each cause
has its own class. All of them derive from `ZyconError`.

The two causes of a 403 are told apart by the BODY, exactly as the gateway
writes it:
  - `{"error": "unauthorized"}` -> the channel is switched off;
  - `{"error": "forbidden"}`    -> the key lacks the capability.
"""
from ._sanitize import printable

BODY_CHANNEL_OFF = "unauthorized"


class ZyconError(Exception):
    """Base class. `status` is the HTTP status (None if there was none),
    `body` the decoded JSON body (None if unreadable)."""

    def __init__(self, message, *, status=None, body=None):
        super().__init__(message)
        self.status = status
        self.body = body


class Unreachable(ZyconError):
    """No HTTP answer at all: network down, wrong address, TLS failure,
    timeout. Not the same thing as "no data"."""


class InvalidResponse(ZyconError):
    """The gateway answered, but not with what the contract promises
    (a body that is not JSON, or an unexpected status)."""


class Unauthorized(ZyconError):
    """401: token missing, invalid, expired or revoked. Mint a new key on
    the gateway («Accessi & token»)."""


class ChannelDisabled(ZyconError):
    """403 `unauthorized`: the integration channel this call goes through
    (REST, events or config) is switched off on the gateway. Switch it on
    in «Integrazioni esterne»."""


class MissingCapability(ZyconError):
    """403 `forbidden`: the key is valid but lacks the capability this call
    needs (`live`, `history`, `list`, `control`, `config`, `config_apply`)."""


class NotFound(ZyconError):
    """404: no enabled catalog point with that name. Expose it in
    «Cosa esporre» on the gateway, or check the name with `points()`."""


class BadRequest(ZyconError):
    """400: the resource kind or action is not in the gateway's live
    vocabulary, or the request body is malformed."""


class Conflict(ZyconError):
    """409 outside a command: the request clashes with the gateway's state
    (already subscribed to that point, subscription limit reached)."""


class Unavailable(ZyconError):
    """503: the gateway is up but this plane is not wired (e.g. resources
    or the config plane are not available on this build)."""


class RateLimited(ZyconError):
    """429: this key is calling faster than the gateway allows. Wait
    `retry_after` seconds (None if the gateway did not say) and retry."""

    def __init__(self, message, *, status=None, body=None, retry_after=None):
        super().__init__(message, status=status, body=body)
        self.retry_after = retry_after


def _seconds(value):
    try:
        return max(0, int(str(value).strip()))
    except (TypeError, ValueError):
        return None


def error_for(status, body, headers=None):
    """The exception for an error status, or None if `status` is not one
    the contract defines as a failure of the call itself."""
    detail = (body or {}).get("error") if isinstance(body, dict) else None
    # the gateway's own words, control characters escaped: this message ends
    # up on terminals and in logs
    text = f"gateway answered {status}" + (f": {printable(detail)}" if detail else "")
    from .errors_panel import panel_error_for
    panel = panel_error_for(status, body, text)
    if panel is not None:
        return panel
    if status == 401:
        return Unauthorized(text, status=status, body=body)
    if status == 403:
        if detail == BODY_CHANNEL_OFF:
            return ChannelDisabled(text, status=status, body=body)
        return MissingCapability(text, status=status, body=body)
    if status == 404:
        return NotFound(text, status=status, body=body)
    if status == 400:
        return BadRequest(text, status=status, body=body)
    if status == 409:
        return Conflict(text, status=status, body=body)
    if status == 429:
        return RateLimited(text, status=status, body=body,
                           retry_after=_seconds((headers or {}).get("retry-after")))
    if status == 503:
        return Unavailable(text, status=status, body=body)
    return None
