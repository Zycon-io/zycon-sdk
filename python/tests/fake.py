"""A scripted transport: answers by (method, path), records every request.
Unit tests only."""
import io
import json
from urllib.parse import urlsplit


class FakeTransport:
    def __init__(self, routes=None):
        self.routes = dict(routes or {})
        self.calls = []

    def answer(self, method, path, status, body, headers=None):
        raw = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.routes[(method, path)] = (status, {k.lower(): v for k, v in (headers or {}).items()}, raw)

    def _lookup(self, method, url):
        path = urlsplit(url).path
        if (method, path) not in self.routes:
            raise AssertionError(f"unexpected {method} {path}")
        return self.routes[(method, path)]

    def request(self, method, url, headers, body, timeout, *, max_bytes=None):
        try:
            decoded = json.loads(body) if body else None
        except (ValueError, UnicodeDecodeError):
            decoded = None
        self.calls.append({"method": method, "url": url, "headers": headers,
                           "body": decoded, "raw": body, "max_bytes": max_bytes})
        return self._lookup(method, url)

    def open_stream(self, method, url, headers, timeout, *, connect_timeout=None):
        self.calls.append({"method": method, "url": url, "headers": headers, "body": None})
        status, headers, raw = self._lookup(method, url)
        stream = io.BytesIO(raw)
        stream.headers = headers
        return status, stream
