"""What the client sends: paths, encoding, header, body."""
import pytest

import zycon
from fake import FakeTransport

NAME = "Laminatore · potenza attiva"
ENC = "Laminatore%20%C2%B7%20potenza%20attiva"
READING = {"name": NAME, "kind": "tag_latest", "value": 80.5, "quality": "good",
           "ts": 1791886063.7, "semantics": {"unit": "kW", "range": {"min": None, "max": None},
                                             "topology": {"asset_id": 1, "name": "Laminatore"}}}


def make(routes):
    t = FakeTransport()
    for (method, path), (status, body) in routes.items():
        t.answer(method, path, status, body)
    return zycon.Gateway("http://gw/", "tok", transport=t), t


def test_read_encodes_the_name_and_sends_the_token_only_in_the_header():
    g, t = make({("GET", f"/api/v1/resources/tag_latest/{ENC}"): (200, READING)})
    r = g.read("tag_latest", NAME)
    assert (r.value, r.good, r.semantics.unit, r.semantics.asset) == (80.5, True, "kW", "Laminatore")
    call = t.calls[0]
    assert call["url"] == f"http://gw/api/v1/resources/tag_latest/{ENC}"
    assert call["headers"]["Authorization"] == "Bearer tok"
    assert "tok" not in call["url"]


def test_action_without_value_sends_no_body():
    g, t = make({("POST", "/api/v1/actions/reset_counter/c1"): (200, {"ok": True})})
    assert g.reset_counter("c1").ok is True
    assert t.calls[0]["body"] is None


def test_action_with_value_sends_it_even_when_falsy():
    g, t = make({("POST", "/api/v1/actions/write_setpoint/sp"): (200, {"ok": True})})
    g.write_setpoint("sp", 0)
    assert t.calls[0]["body"] == {"value": 0}


def test_a_refused_command_is_an_answer_not_an_exception():
    g, _ = make({("POST", "/api/v1/actions/write_setpoint/sp"):
                   (409, {"ok": False, "error": "external access disabled"})})
    r = g.write_setpoint("sp", 1)
    assert (r.ok, bool(r), r.error) == (False, False, "external access disabled")


def test_ok_must_be_literally_true():
    g, _ = make({("POST", "/api/v1/actions/force_poll/s"): (200, {"ok": "yes"})})
    assert g.action("force_poll", "s").ok is False


def test_read_point_refuses_a_command_point():
    p = zycon.Point.from_json({"id": 1, "name": "x", "kind": "command", "type": "reset_counter"})
    with pytest.raises(ValueError):
        zycon.Gateway("http://gw", "tok", transport=FakeTransport()).read_point(p)


def test_info_and_whoami():
    g, _ = make({
        ("GET", "/api/v1/"): (200, {"contract_version": "v1", "device": {"name": "zycon-1",
                                    "channels": {"rest": True, "events": False}},
                                    "your_key": {"name": "MES", "capabilities": ["live", "list"]}}),
        ("GET", "/api/data/integrations/whoami"): (200, {"consumer": "MES", "scope": ["live"]}),
    })
    i = g.info()
    assert (i.device_name, i.channels["events"], i.capabilities) == ("zycon-1", False, ["live", "list"])
    assert g.whoami().name == "MES"
