"""Events: the same record whether it arrives on the live stream
(`GET /api/v1/stream`) or as a webhook the gateway POSTs to you.

The record is `{"type", "subject", "payload", "ts"}`.

Webhooks are signed: `X-ZyCon-Signature` is the hex HMAC-SHA256 of the RAW
body with the subscription's secret. Verify on the raw bytes BEFORE parsing
them — re-serialising parsed JSON does not give back the same bytes.
Delivery is at-least-once: `X-ZyCon-Idempotency-Key` is the same on every
retry of one delivery, so a receiver can drop a duplicate. That header is
NOT covered by the signature: whoever replays a captured delivery can change
it. Drop duplicates by the signature too (same body, same signature).
"""
import hashlib
import hmac
import json
from dataclasses import dataclass, field
from typing import Optional

SIGNATURE_HEADER = "X-ZyCon-Signature"
IDEMPOTENCY_HEADER = "X-ZyCon-Idempotency-Key"


class InvalidSignature(ValueError):
    """The webhook body does not match its signature (or has none)."""


@dataclass(frozen=True)
class Event:
    type: str
    subject: str
    payload: dict
    ts: float
    idempotency_key: Optional[str] = None
    raw: dict = field(default_factory=dict, repr=False, compare=False)

    @classmethod
    def from_json(cls, d, idempotency_key=None):
        if not isinstance(d, dict) or "type" not in d:
            raise ValueError("not an event record")
        return cls(type=d["type"], subject=d.get("subject"),
                   payload=dict(d.get("payload") or {}), ts=d.get("ts"),
                   idempotency_key=idempotency_key, raw=d)


def sign(secret, raw_body):
    """The signature the gateway puts on `raw_body` (bytes)."""
    if isinstance(secret, str):
        secret = secret.encode("utf-8")
    return hmac.new(secret, raw_body, hashlib.sha256).hexdigest()


def verify_signature(secret, raw_body, signature):
    """True only if `signature` is the gateway's signature of `raw_body`.
    Constant-time comparison; an empty or missing signature is False."""
    if not signature or not secret or not isinstance(signature, str):
        return False
    # as bytes: `compare_digest` refuses a str with non-ASCII characters
    got = signature.strip().lower().encode("utf-8", "replace")
    return hmac.compare_digest(sign(secret, raw_body).encode("ascii"), got)


def _header(headers, name):
    for k, v in (headers or {}).items():
        if k.lower() == name.lower():
            return v
    return None


def parse_webhook(secret, raw_body, headers):
    """Verify and decode one webhook delivery. `headers` is any mapping of
    the request headers (case-insensitive lookup). Raises `InvalidSignature`
    if the signature is missing or wrong, `ValueError` if the body is not an
    event record."""
    if not verify_signature(secret, raw_body, _header(headers, SIGNATURE_HEADER)):
        raise InvalidSignature("webhook signature missing or wrong")
    try:
        d = json.loads(raw_body.decode("utf-8"))
        return Event.from_json(d, idempotency_key=_header(headers, IDEMPOTENCY_HEADER))
    except (TypeError, RecursionError) as e:
        raise ValueError(f"not an event record ({type(e).__name__})") from None
