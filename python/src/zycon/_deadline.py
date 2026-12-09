"""One deadline for the whole call, not one timeout per read.

urllib's `timeout` bounds each socket operation, not the call: a gateway
(or whoever answers in its place) that sends one byte every few seconds
keeps a call alive forever, headers included. Here every read and write
of the connection first sets the socket timeout to the time LEFT, and a
call past its deadline fails with `socket.timeout` like any other.

A live stream is long-lived by design: once its headers have arrived the
deadline is lifted (`Clock.release`) and each read gets the stream's own
idle timeout, as before.

The hook is the connection class urllib builds: its `connect()` wraps the
socket so that `http.client` reads through `_Raw`. Only public urllib and
http.client entry points are used (`do_open`, `connect`, `makefile`).
"""
import io
import socket
import time
import urllib.request


class Clock:
    """`at` is the monotonic deadline (None once released); `per_read` the
    socket timeout of each read after that."""

    def __init__(self, seconds):
        self.at = time.monotonic() + seconds
        self.per_read = seconds

    def release(self, per_read):
        self.at, self.per_read = None, per_read

    def remaining(self):
        if self.at is None:
            return self.per_read
        left = self.at - time.monotonic()
        if left <= 0:
            raise socket.timeout("deadline exceeded")
        return left


class _Raw(io.RawIOBase):
    """The socket's own raw reader, with the timeout set before each read."""

    def __init__(self, sock, clock):
        super().__init__()
        self._sock, self._clock = sock, clock
        self._raw = sock.makefile("rb", buffering=0)    # keeps the socket alive

    def readable(self):
        return True

    def readinto(self, b):
        self._sock.settimeout(self._clock.remaining())
        return self._raw.readinto(b)

    def close(self):
        self._raw.close()
        super().close()


class _Socket:
    """The connected socket as `http.client` sees it."""

    def __init__(self, sock, clock):
        self._sock, self._clock = sock, clock

    def makefile(self, mode="r", *args, **kwargs):
        if mode == "rb":
            return io.BufferedReader(_Raw(self._sock, self._clock))
        return self._sock.makefile(mode, *args, **kwargs)

    def sendall(self, data, *args):
        self._sock.settimeout(self._clock.remaining())
        return self._sock.sendall(data, *args)

    def __getattr__(self, name):
        return getattr(self._sock, name)


def _with_deadline(http_class, clock):
    def make(host, **kwargs):
        conn = http_class(host, **kwargs)
        connect = conn.connect

        def connect_then_wrap():
            connect()
            conn.sock = _Socket(conn.sock, clock)
        conn.connect = connect_then_wrap
        return conn
    return make


class _DeadlineMixin:
    def do_open(self, http_class, req, **kwargs):
        clock = getattr(req, "zycon_clock", None)
        if clock is not None:
            http_class = _with_deadline(http_class, clock)
        return super().do_open(http_class, req, **kwargs)


class HTTPHandler(_DeadlineMixin, urllib.request.HTTPHandler):
    pass


class HTTPSHandler(_DeadlineMixin, urllib.request.HTTPSHandler):
    pass
