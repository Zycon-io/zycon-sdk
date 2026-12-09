"""Webhook verification against a signature computed the way the gateway
computes it (`webhook_channel._sign`: hmac sha256 hexdigest of the raw
body), written here independently of the SDK's own `sign`."""
import hashlib
import hmac
import json

import pytest

import zycon

SECRET = "s3cret"
BODY = json.dumps({"type": "alarm_raise", "subject": "A12", "payload": {"sev": 2},
                   "ts": 1.5}).encode()
SIG = hmac.new(SECRET.encode(), BODY, hashlib.sha256).hexdigest()


def test_a_correctly_signed_delivery_parses():
    ev = zycon.parse_webhook(SECRET, BODY, {"x-zycon-signature": SIG,
                                            "X-ZyCon-Idempotency-Key": "k1"})
    assert (ev.type, ev.subject, ev.payload, ev.idempotency_key) == \
        ("alarm_raise", "A12", {"sev": 2}, "k1")


@pytest.mark.parametrize("headers", [
    {},                                               # no signature
    {"X-ZyCon-Signature": ""},                        # empty
    {"X-ZyCon-Signature": SIG[:-1] + "0"},            # one digit off
])
def test_a_missing_or_wrong_signature_is_refused(headers):
    with pytest.raises(zycon.InvalidSignature):
        zycon.parse_webhook(SECRET, BODY, headers)


def test_the_wrong_secret_is_refused():
    assert zycon.verify_signature("other", BODY, SIG) is False
    assert zycon.verify_signature(SECRET, BODY, SIG) is True


def test_a_tampered_body_is_refused():
    assert zycon.verify_signature(SECRET, BODY.replace(b"A12", b"A13"), SIG) is False
