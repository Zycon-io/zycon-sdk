"""Opening the live stream: the same error classification as every other
call, then the open response handed to the SSE reader.

The stream is in memory on the gateway: there is no resume after a
disconnect. Events missed while disconnected are not replayed here — for
guaranteed delivery use a webhook subscription (queued, retried).
"""
from ._call import decode, headers_for
from .errors import InvalidResponse, error_for
from .sse import events


class EventStream:
    """Iterable of `Event`s; also a context manager that closes the
    connection."""

    def __init__(self, resp):
        self._resp = resp

    def __iter__(self):
        return events(self._resp)

    def close(self):
        self._resp.close()

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()


def open_events(transport, url, token, timeout):
    status, resp = transport.open_stream(
        "GET", url, headers_for(token, accept="text/event-stream"), timeout)
    if status >= 400:
        try:
            body = decode(resp.read())
        finally:
            resp.close()
        headers = {k.lower(): v for k, v in getattr(resp, "headers", {}).items()}
        err = error_for(status, body, headers)
        raise err or InvalidResponse(f"GET {url}: gateway answered {status}",
                                     status=status, body=body)
    return EventStream(resp)
