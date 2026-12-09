"""A server that answers in the gateway's place decides how much and how
slowly it sends. Real HTTP servers on 127.0.0.1: one dripping a byte at a
time, one sending without end. A call ends at its deadline and refuses an
oversized body; a healthy stream is not cut by the call's deadline."""
import http.server
import threading
import time

import pytest

import zycon


def _serve(handler):
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


class Hostile(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    mode = ""

    def log_message(self, *a):
        pass

    def _head(self, status=200, ctype="application/json", length=None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        if length is not None:
            self.send_header("Content-Length", str(length))
        self.send_header("Connection", "close")
        self.end_headers()

    def do_GET(self):
        try:
            getattr(self, "_" + self.server.mode)()
        except OSError:
            pass

    def _drip(self):                      # headers, then a byte every 0.3 s
        self._head(length=1000)
        for _ in range(1000):
            self.wfile.write(b" ")
            self.wfile.flush()
            time.sleep(0.3)

    def _drip_headers(self):              # not even the status line in time
        for ch in b"HTTP/1.1 200 OK\r\nX-Slow: " + b"a" * 1000:
            self.wfile.write(bytes([ch]))
            self.wfile.flush()
            time.sleep(0.3)

    def _declared_big(self):
        self._head(length=1 << 40)

    def _endless(self):                   # no length, no end
        self._head(ctype="application/octet-stream")
        while True:
            self.wfile.write(b"A" * 65536)

    def _sse_long_line(self):
        self._head(ctype="text/event-stream")
        self.wfile.write(b"data: ")
        while True:
            self.wfile.write(b"A" * 65536)

    def _sse_slow_but_alive(self):        # events further apart than the call timeout
        self._head(ctype="text/event-stream")
        for i in range(2):
            time.sleep(1.5)
            self.wfile.write(b'data: {"type": "t", "subject": "s%d", "ts": 1}\n\n' % i)
            self.wfile.flush()


@pytest.fixture
def hostile():
    started = []

    def url(mode):
        srv = _serve(Hostile)
        srv.mode = mode
        started.append(srv)
        return f"http://127.0.0.1:{srv.server_port}"
    yield url
    for srv in started:
        srv.shutdown()


@pytest.mark.parametrize("mode", ["drip", "drip_headers"])
def test_a_dripping_answer_ends_at_the_call_deadline(hostile, mode):
    t0 = time.monotonic()
    with pytest.raises(zycon.Unreachable):
        zycon.Gateway(hostile(mode), "tok", timeout=1.0).catalog()
    assert time.monotonic() - t0 < 2.5


@pytest.mark.parametrize("mode", ["declared_big", "endless"])
def test_an_oversized_json_answer_is_refused(hostile, mode):
    with pytest.raises(zycon.InvalidResponse, match="limit"):
        zycon.Gateway(hostile(mode), "tok", max_response_bytes=1 << 20).catalog()


def test_a_download_has_its_own_limit(hostile):
    gw = zycon.Gateway(hostile("endless"), "tok", max_response_bytes=1 << 10,
                       max_download_bytes=1 << 21)
    with pytest.raises(zycon.InvalidResponse, match=str(1 << 21)):
        gw.panel.get("/api/backup/download", raw=True)


def test_an_endless_stream_line_is_refused(hostile):
    with zycon.Gateway(hostile("sse_long_line"), "tok").stream(max_event_bytes=1 << 16) as s:
        with pytest.raises(zycon.InvalidResponse, match="limit"):
            next(iter(s))


def test_a_healthy_stream_outlives_the_call_deadline(hostile):
    gw = zycon.Gateway(hostile("sse_slow_but_alive"), "tok", timeout=1.0)
    with gw.stream(timeout=5.0) as s:
        assert [e.subject for e in s] == ["s0", "s1"]
