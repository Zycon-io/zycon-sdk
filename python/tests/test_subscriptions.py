"""Subscriptions: paths, body, secret once, 409 as Conflict, delete."""
import pytest

import zycon
from fake import FakeTransport

SUB = {"id": 7, "point": "Allarme forno", "event_type": "alarm_raise",
       "url": "https://mes.example/hook", "enabled": True, "min_interval_s": 0,
       "has_secret": True, "created_at": 1.0, "last_delivered_at": None, "fail_streak": 0}


def gw(t):
    return zycon.Gateway("http://gw", "tok", transport=t)


def test_subscribe_sends_point_and_url_and_returns_the_secret_once():
    t = FakeTransport()
    t.answer("POST", "/api/v1/subscriptions", 201, dict(SUB, secret="abc"))
    s = gw(t).subscribe("Allarme forno", "https://mes.example/hook")
    assert t.calls[0]["body"] == {"point": "Allarme forno", "url": "https://mes.example/hook"}
    assert (s.id, s.secret, s.event_type) == (7, "abc", "alarm_raise")
    assert "abc" not in repr(s) and "secret" not in s.raw


def test_min_interval_is_sent_only_when_given():
    t = FakeTransport()
    t.answer("POST", "/api/v1/subscriptions", 201, SUB)
    gw(t).subscribe("p", "https://x", min_interval_s=0)
    assert t.calls[0]["body"]["min_interval_s"] == 0


def test_list_never_carries_a_secret():
    t = FakeTransport()
    t.answer("GET", "/api/v1/subscriptions", 200, {"subscriptions": [SUB]})
    [s] = gw(t).subscriptions()
    assert (s.id, s.secret, s.has_secret) == (7, None, True)


@pytest.mark.parametrize("body", [{"error": "already subscribed to this point"},
                                  {"error": "subscription limit reached", "limit": 20}])
def test_409_is_conflict(body):
    t = FakeTransport()
    t.answer("POST", "/api/v1/subscriptions", 409, body)
    with pytest.raises(zycon.Conflict) as e:
        gw(t).subscribe("p", "https://x")
    assert e.value.body == body


def test_unsubscribe_deletes_by_id_and_someone_elses_is_not_found():
    t = FakeTransport()
    t.answer("DELETE", "/api/v1/subscriptions/7", 200, {"deleted": True})
    t.answer("DELETE", "/api/v1/subscriptions/8", 404, {"error": "not found"})
    gw(t).unsubscribe(7)
    assert t.calls[0]["method"] == "DELETE"
    with pytest.raises(zycon.NotFound):
        gw(t).unsubscribe(8)
