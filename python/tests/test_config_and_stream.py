"""Config plane: dry run by default, a failed validation is an answer.
Stream: hello skipped, pings skipped, errors classified."""
import pytest

import zycon
from fake import FakeTransport


def gw(t):
    return zycon.Gateway("http://gw", "tok", transport=t)


def test_apply_is_a_dry_run_by_default():
    t = FakeTransport()
    t.answer("POST", "/api/v1/config/apply", 200, {"ok": True, "dry_run": True, "prune": False,
                                                   "diff": {"assets": {"create": 1}}})
    r = gw(t).apply_config({"assets": []})
    assert t.calls[0]["body"] == {"document": {"assets": []}, "dry_run": True, "prune": False}
    assert (r.ok, r.dry_run, r.diff) == (True, True, {"assets": {"create": 1}})


def test_validation_failure_is_a_result_with_errors():
    t = FakeTransport()
    t.answer("POST", "/api/v1/config/apply", 400, {"ok": False, "dry_run": False, "prune": False,
                                                   "errors": ["bad rule"], "diff": {}})
    r = gw(t).apply_config({}, dry_run=False)
    assert (r.ok, r.errors) == (False, ["bad rule"])


def test_twin_a_malformed_request_400_raises():
    t = FakeTransport()
    t.answer("POST", "/api/v1/config/apply", 400, {"error": "invalid dry_run"})
    with pytest.raises(zycon.BadRequest):
        gw(t).apply_config({})


SSE = (b'event: endpoint\ndata: {"endpoint": "/api/v1/stream"}\n\n'
       b': ping\n\n'
       b'event: on_change\ndata: {"type": "on_change", "subject": "l.p", '
       b'"payload": {"value": 2}, "ts": 5}\n\n')


def test_stream_yields_events_without_hello_and_pings():
    t = FakeTransport()
    t.answer("GET", "/api/v1/stream", 200, SSE)
    with gw(t).stream() as s:
        evs = list(s)
    assert [(e.type, e.subject, e.payload) for e in evs] == [("on_change", "l.p", {"value": 2})]
    assert t.calls[0]["headers"]["Accept"] == "text/event-stream"


def test_stream_with_the_events_channel_off_raises_channel_disabled():
    t = FakeTransport()
    t.answer("GET", "/api/v1/stream", 403, {"error": "unauthorized"})
    with pytest.raises(zycon.ChannelDisabled):
        gw(t).stream()
