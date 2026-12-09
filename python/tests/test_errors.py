"""Each refusal of the gateway becomes ITS exception, and a sane answer
next to it does not (rule: every negation has its twin)."""
import pytest

import zycon
from fake import FakeTransport

ROOT = "/api/v1/capabilities"


def gw(status, body):
    t = FakeTransport()
    t.answer("GET", ROOT, status, body)
    return zycon.Gateway("http://gw", "tok", transport=t)


@pytest.mark.parametrize("status,body,exc", [
    (401, {"error": "unauthorized"}, zycon.Unauthorized),
    (403, {"error": "unauthorized"}, zycon.ChannelDisabled),
    (403, {"error": "forbidden"}, zycon.MissingCapability),
    (404, {"error": "not found"}, zycon.NotFound),
    (400, {"error": "unknown resource kind"}, zycon.BadRequest),
    (503, {"error": "resources unavailable"}, zycon.Unavailable),
    (429, {"error": "rate_limited"}, zycon.RateLimited),
    (500, {"error": "boom"}, zycon.InvalidResponse),
])
def test_each_refusal_has_its_own_exception(status, body, exc):
    with pytest.raises(exc) as e:
        gw(status, body).catalog()
    assert e.value.status == status and e.value.body == body


def test_twin_200_returns_the_catalog():
    c = gw(200, {"contract_version": "v1", "capabilities": [], "vocabulary": {}}).catalog()
    assert c.points == [] and c.contract_version == "v1"


def test_403_with_an_unknown_body_is_missing_capability_not_channel_off():
    """If the body is not understood, do not guess «channel off»: the
    conservative diagnosis is the capability."""
    with pytest.raises(zycon.MissingCapability):
        gw(403, b"<html>").catalog()


def test_200_that_is_not_json_is_invalid_not_empty():
    with pytest.raises(zycon.InvalidResponse):
        gw(200, b"<html>").catalog()


def test_no_http_answer_is_unreachable():
    class Down(FakeTransport):
        def request(self, *a, **k):
            raise zycon.Unreachable("connection refused")
    with pytest.raises(zycon.Unreachable):
        zycon.Gateway("http://gw", "tok", transport=Down()).catalog()


def test_all_derive_from_zycon_error():
    for exc in (zycon.Unreachable, zycon.Unauthorized, zycon.ChannelDisabled,
                zycon.MissingCapability, zycon.NotFound, zycon.BadRequest,
                zycon.Unavailable, zycon.InvalidResponse):
        assert issubclass(exc, zycon.ZyconError)


def test_a_token_is_required():
    with pytest.raises(ValueError):
        zycon.Gateway("http://gw", "")


@pytest.mark.parametrize("header,expected", [("3", 3), (" 0 ", 0), ("soon", None), (None, None)])
def test_429_is_rate_limited_with_retry_after(header, expected):
    t = FakeTransport()
    t.answer("GET", ROOT, 429, {"error": "rate_limited"},
             headers={"Retry-After": header} if header is not None else None)
    with pytest.raises(zycon.RateLimited) as e:
        zycon.Gateway("http://gw", "tok", transport=t).catalog()
    assert e.value.retry_after == expected and e.value.status == 429


def test_rate_limited_on_the_stream_too():
    t = FakeTransport()
    t.answer("GET", "/api/v1/stream", 429, {"error": "rate_limited"}, headers={"Retry-After": "2"})
    with pytest.raises(zycon.RateLimited) as e:
        zycon.Gateway("http://gw", "tok", transport=t).stream()
    assert e.value.retry_after == 2
