"""Opening the live stream: the same error classification as every other
call, then the open response handed to the SSE reader.

The stream is in memory on the gateway: there is no resume after a
disconnect. Events missed while disconnected are not replayed here — for
guaranteed delivery use a webhook subscription (queued, retried).
"""
from ._call import decode, headers_for
from .errors import InvalidResponse, error_for
from .sse import MAX_EVENT_BYTES, events, lines


class EventStream:
    """Iterable of `Event`s; also a context manager that closes the
    connection."""

    def __init__(self, resp, max_event_bytes=MAX_EVENT_BYTES):
        self._resp = resp
        self._max = max_event_bytes

    def __iter__(self):
        return events(lines(self._resp, self._max), self._max)

    def close(self):
        self._resp.close()

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()


def open_events(transport, url, token, timeout, *, connect_timeout=None,
                max_event_bytes=MAX_EVENT_BYTES):
    status, resp = transport.open_stream(
        "GET", url, headers_for(token, accept="text/event-stream"), timeout,
        connect_timeout=connect_timeout)
    if status >= 400:
        try:
            body = decode(resp.read())
        finally:
            resp.close()
        headers = {k.lower(): v for k, v in getattr(resp, "headers", {}).items()}
        err = error_for(status, body, headers)
        raise err or InvalidResponse(f"GET {url}: gateway answered {status}",
                                     status=status, body=body)
    return EventStream(resp, max_event_bytes)
