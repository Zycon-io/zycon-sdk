"""The panel layer: paths, options, answers of every shape, refusals."""
import pytest

import zycon
from fake import FakeTransport


def gw(*answers):
    t = FakeTransport()
    for method, path, status, body, *headers in answers:
        t.answer(method, path, status, body, headers=(headers or [None])[0])
    return zycon.Gateway("http://gw", "tok", transport=t), t


def test_typed_call_encodes_path_params_and_sends_the_body():
    g, t = gw(("PUT", "/api/data/counters/Pezzi%2F1%20%C2%B7%20%23a", 200, {"ok": True}))
    assert g.panel.counters.update("Pezzi/1 · #a", body={"unit": "pz"}) == {"ok": True}
    c = t.calls[0]
    assert c["body"] == {"unit": "pz"} and c["headers"]["Authorization"] == "Bearer tok"


def test_a_list_answer_is_returned_as_a_list():
    g, _ = gw(("GET", "/api/data/sources", 200, [{"id": 1}, {"id": 2}]))
    assert g.panel.sources.list() == [{"id": 1}, {"id": 2}]


def test_query_lists_repeat_the_key():
    g, t = gw(("POST", "/api/data/backup/manifesto", 200, {"ok": True}))
    g.panel.backup.manifest(data=b"ZYBAK", query={"sezione": ["dati", "rete"]})
    c = t.calls[0]
    assert c["url"].endswith("?sezione=dati&sezione=rete")
    assert c["raw"] == b"ZYBAK" and c["headers"]["Content-Type"] == "application/octet-stream"


def test_raw_operations_return_bytes_even_for_json_looking_content():
    g, _ = gw(("POST", "/api/data/backup/archivio", 200, b'{"looks":"json"}'))
    assert g.panel.backup.create_archive() == b'{"looks":"json"}'


def test_multipart_upload_carries_file_and_field():
    g, t = gw(("POST", "/api/data/reti/ota/verify", 200, {"ok": True}))
    g.panel.updates.verify_package(fields={"manifest": "eyJ.x.y"},
                                   files={"artifact": ("p.zip", b"PK\x03\x04")})
    c = t.calls[0]
    assert c["headers"]["Content-Type"].startswith("multipart/form-data; boundary=")
    assert b'name="manifest"' in c["raw"] and b"PK\x03\x04" in c["raw"]
    assert b'filename="p.zip"' in c["raw"]


def test_empty_answer_is_none():
    g, _ = gw(("DELETE", "/api/data/assets/3", 200, b""))
    assert g.panel.assets.delete(3) is None


@pytest.mark.parametrize("body,exc,attr,value", [
    ({"error": "zone_required", "zone": "rete"}, zycon.ZoneRequired, "zone", "rete"),
    ({"error": "never_with_key", "motivo": "conia credenziali"}, zycon.NeverWithKey,
     "reason", "conia credenziali"),
])
def test_panel_refusals_have_their_own_exception(body, exc, attr, value):
    # `zone_required` is what gateways before 2026-11-12 answer; the mapping
    # stays for them. The route is only the vehicle of the refusal.
    g, _ = gw(("POST", "/api/data/reti/network/discard", 403, body))
    with pytest.raises(exc) as e:
        g.panel.network.discard()
    assert getattr(e.value, attr) == value
    assert isinstance(e.value, zycon.MissingCapability)


def test_twin_role_without_the_bit_is_plain_missing_capability():
    g, _ = gw(("POST", "/api/data/reti/network/discard", 403, {"error": "forbidden"}))
    with pytest.raises(zycon.MissingCapability) as e:
        g.panel.network.discard()
    assert type(e.value) is zycon.MissingCapability


def test_428_is_confirmation_required_with_the_token():
    g, _ = gw(("POST", "/api/data/signals/5/write", 428, {"confirm_token": "abc"}))
    with pytest.raises(zycon.ConfirmationRequired) as e:
        g.panel.signals.write(5, body={"value": 1})
    assert e.value.body == {"confirm_token": "abc"}


def test_covers_matches_concrete_paths_against_the_key_routes():
    routes = {"rotte": [{"metodo": "GET", "rotta": "/api/data/sources/<int:sid>/browse"},
                        {"metodo": "GET", "rotta": "/api/data/signals/<key>/live"}]}
    g, _ = gw(("GET", "/api/v1/pannello", 200, routes))
    assert g.panel.covers("get", "/api/data/sources/12/browse")
    assert g.panel.covers("GET", "/api/data/signals/lam.p/live?x=1")
    assert not g.panel.covers("GET", "/api/data/sources/abc/browse")      # <int:>
    assert not g.panel.covers("POST", "/api/data/sources/12/browse")
