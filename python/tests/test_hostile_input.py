"""What crosses the boundary in either direction: the key never ends up in
an error message, a path parameter never changes the route, text from the
gateway never drives a terminal, a broken answer is always a `ZyconError`
(or, for a webhook, `InvalidSignature`/`ValueError`)."""
import hashlib
import hmac
import json

import pytest

import zycon
from zycon import cli
from zycon.transport import UrllibTransport
from fake import FakeTransport

SECRET_KEY = "eyJSEGRETO-chiave-vera"


def gw(t=None, token="tok"):
    return zycon.Gateway("http://gw", token, transport=t or FakeTransport())


def test_a_key_read_with_its_newline_is_trimmed():
    t = FakeTransport()
    t.answer("GET", "/api/data/integrations/whoami", 200, {"consumer": "mes"})
    gw(t, SECRET_KEY + "\n").whoami()
    assert t.calls[0]["headers"]["Authorization"] == "Bearer " + SECRET_KEY


@pytest.mark.parametrize("token", [SECRET_KEY + "\r\nX-Injected: 1", SECRET_KEY + " x",
                                   SECRET_KEY + "Ā", "", "  \n", None])
def test_a_key_with_impossible_characters_is_refused_without_quoting_it(token):
    with pytest.raises(ValueError) as e:
        gw(token=token)
    assert SECRET_KEY not in str(e.value)


def test_the_http_library_error_never_quotes_a_header():
    with pytest.raises(zycon.Unreachable) as e:
        UrllibTransport().request("GET", "http://127.0.0.1:9/", {"Authorization": "Bearer "
                                  + SECRET_KEY + "\n"}, None, 2, max_bytes=100)
    assert SECRET_KEY not in str(e.value)


def test_the_gateway_repr_has_no_key():
    assert SECRET_KEY not in repr(gw(token=SECRET_KEY))


def test_the_cli_refuses_a_bad_key_without_quoting_it(monkeypatch, capsys):
    monkeypatch.setenv("ZYCON_TOKEN", SECRET_KEY + "\r\nX: 1")
    assert cli.main(["--url", "http://127.0.0.1:9", "whoami"]) == 2
    assert SECRET_KEY not in capsys.readouterr().err


@pytest.mark.parametrize("value", [".", "..", ""])
def test_a_path_parameter_cannot_change_the_route(value):
    g = gw()
    with pytest.raises(ValueError):
        g.read("tag_latest", value)
    with pytest.raises(ValueError):
        g.action(value, "x")
    with pytest.raises(ValueError):
        g.panel.sources.browse(value)
    assert g._t.calls == []


def test_a_name_with_dots_inside_is_still_a_name():
    t = FakeTransport()
    t.answer("GET", "/api/v1/resources/tag_latest/a..b", 200,
             {"name": "a..b", "kind": "tag_latest", "quality": "good", "ts": 1})
    assert gw(t).read("tag_latest", "a..b").name == "a..b"


def test_control_characters_from_the_gateway_are_escaped(monkeypatch, capsys):
    hostile = "forbidden\x1b]0;PWNED\x07\x1b[2J\x9b31m · ok"
    t = FakeTransport()
    t.answer("GET", "/api/data/integrations/whoami", 403, {"error": hostile})
    with pytest.raises(zycon.MissingCapability) as e:
        gw(t).whoami()
    assert str(e.value) == "gateway answered 403: forbidden\\x1b]0;PWNED\\x07\\x1b[2J\\x9b31m · ok"
    assert e.value.body == {"error": hostile}           # the data itself untouched


@pytest.mark.parametrize("raw", [b"[" * 100000 + b"]" * 100000, json.dumps({"x": 1}).encode()])
def test_an_answer_too_deep_or_without_its_fields_is_invalid_response(raw):
    t = FakeTransport()
    t.answer("GET", "/api/v1/resources/tag_latest/x", 200, raw)
    t.answer("GET", "/api/v1/subscriptions", 200, {"subscriptions": [{"point": "p"}]})
    with pytest.raises(zycon.InvalidResponse):
        gw(t).read("tag_latest", "x")
    with pytest.raises(zycon.InvalidResponse):
        gw(t).subscriptions()


def _signed(body, sig=None):
    return {"X-ZyCon-Signature": sig or hmac.new(b"s", body, hashlib.sha256).hexdigest()}


@pytest.mark.parametrize("sig", ["é" * 64, "€", "0" * 63 + "é"])
def test_a_non_ascii_signature_is_just_wrong(sig):
    assert zycon.verify_signature("s", b"{}", sig) is False
    with pytest.raises(zycon.InvalidSignature):
        zycon.parse_webhook("s", b"{}", {"X-ZyCon-Signature": sig})


@pytest.mark.parametrize("body", [b'{"type": "t", "payload": [1, 2]}', b"[" * 100000])
def test_a_signed_body_that_is_not_an_event_is_value_error(body):
    with pytest.raises(ValueError):
        zycon.parse_webhook("s", body, _signed(body))


def test_a_redirect_target_is_escaped_in_the_message():
    from zycon._redirect import redirect_refused
    assert "\\x1b[2J" in str(redirect_refused("GET", "http://gw/", 302, "http://x/\x1b[2J"))


def test_a_stream_frame_that_is_not_an_event_is_invalid_response():
    t = FakeTransport()
    t.answer("GET", "/api/v1/stream", 200, b"data: [1, 2]\n\n")
    with gw(t).stream() as s, pytest.raises(zycon.InvalidResponse):
        next(iter(s))
