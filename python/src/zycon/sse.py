"""A minimal Server-Sent Events reader for the gateway's live stream.

What the gateway writes:
  - `event: endpoint` once on connect (a hello, not an event record);
  - `: ping` every 15 s of silence (a comment that keeps the line alive);
  - `event: <type>` + `data: <json record>` for every event.

Only the subset of the SSE format the gateway uses, read line by line from
a binary file-like object. A line, or a frame, longer than `max_bytes` is
refused with `InvalidResponse`: a gateway event is a small JSON record,
and an endless line from whoever answers in its place must not fill the
memory.
"""
import json

from ._sanitize import printable
from .errors import InvalidResponse
from .events import Event

HELLO = "endpoint"
MAX_EVENT_BYTES = 1 << 20


def lines(resp, max_bytes=MAX_EVENT_BYTES):
    """The byte lines of `resp`, none longer than `max_bytes`."""
    while True:
        line = resp.readline(max_bytes + 1)
        if not line:
            return
        if len(line) > max_bytes:
            raise InvalidResponse(f"stream line over the {max_bytes}-byte limit")
        yield line


def frames(lines, max_bytes=MAX_EVENT_BYTES):
    """Yield `(event_name, data_text)` for each complete SSE frame in the
    iterable of byte lines. Comments are skipped; multi-line `data:` fields
    are joined with a newline, as the format says."""
    name, data, size = None, [], 0
    for raw in lines:
        line = raw.decode("utf-8", "replace").rstrip("\r\n")
        if not line:
            if data:
                yield name or "message", "\n".join(data)
            name, data, size = None, [], 0
            continue
        if line.startswith(":"):
            continue
        key, _, value = line.partition(":")
        value = value[1:] if value.startswith(" ") else value
        if key == "event":
            name = value
        elif key == "data":
            size += len(value) + 1
            if size > max_bytes:
                raise InvalidResponse(f"stream event over the {max_bytes}-byte limit")
            data.append(value)
    if data:
        yield name or "message", "\n".join(data)


def events(lines, max_bytes=MAX_EVENT_BYTES):
    """Yield `Event`s, skipping the connection hello. A frame that is not
    an event record is `InvalidResponse`, like any other broken answer."""
    for name, text in frames(lines, max_bytes):
        if name == HELLO:
            continue
        try:
            ev = Event.from_json(json.loads(text))
        except (ValueError, RecursionError, TypeError):
            raise InvalidResponse(f"stream event {printable(name)!r} is not an event "
                                  "record") from None
        yield ev
