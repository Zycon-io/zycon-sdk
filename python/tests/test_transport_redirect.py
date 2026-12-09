"""A redirect never carries the key to another address.

Two real HTTP servers on 127.0.0.1: the "gateway" answers every request
with a redirect towards the "other" one, which records any Authorization
header it receives. urllib's default would forward it.
"""
import http.server
import threading

import pytest

import zycon

TOKEN = "chiave-che-non-deve-uscire"


def _serve(handler):
    srv = http.server.HTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


@pytest.fixture
def servers():
    seen = []

    class Other(http.server.BaseHTTPRequestHandler):
        def _answer(self):
            seen.append(self.headers.get("Authorization"))
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"contract_version": "v1"}')
        do_GET = do_POST = _answer

        def log_message(self, *a):
            pass

    other = _serve(Other)

    def redirecting(code):
        class Gateway(http.server.BaseHTTPRequestHandler):
            def _answer(self):
                self.send_response(code)
                self.send_header("Location", f"http://localhost:{other.server_port}/x")
                self.send_header("Content-Length", "0")
                self.end_headers()
            do_GET = do_POST = _answer

            def log_message(self, *a):
                pass
        return _serve(Gateway)

    started = []

    def gateway_url(code):
        srv = redirecting(code)
        started.append(srv)
        return f"http://127.0.0.1:{srv.server_port}"

    yield gateway_url, seen
    for srv in started + [other]:
        srv.shutdown()


@pytest.mark.parametrize("code", [301, 302, 303, 307, 308])
def test_a_redirect_is_refused_and_the_key_stays_home(servers, code):
    gateway_url, seen = servers
    with pytest.raises(zycon.InvalidResponse) as e:
        zycon.Gateway(gateway_url(code), TOKEN).info()
    assert e.value.status == code
    assert seen == []


def test_a_redirected_post_is_refused_too(servers):
    gateway_url, seen = servers
    with pytest.raises(zycon.InvalidResponse):
        zycon.Gateway(gateway_url(307), TOKEN).reset_counter("Azzera pezzi")
    assert seen == []


def test_a_redirected_stream_is_refused_too(servers):
    gateway_url, seen = servers
    with pytest.raises(zycon.InvalidResponse):
        zycon.Gateway(gateway_url(302), TOKEN).stream()
    assert seen == []
