"""A minimal Server-Sent Events reader for the gateway's live stream.

What the gateway writes:
  - `event: endpoint` once on connect (a hello, not an event record);
  - `: ping` every 15 s of silence (a comment that keeps the line alive);
  - `event: <type>` + `data: <json record>` for every event.

Only the subset of the SSE format the gateway uses, read line by line from
a binary file-like object.
"""
import json

from .events import Event

HELLO = "endpoint"


def frames(lines):
    """Yield `(event_name, data_text)` for each complete SSE frame in the
    iterable of byte lines. Comments are skipped; multi-line `data:` fields
    are joined with a newline, as the format says."""
    name, data = None, []
    for raw in lines:
        line = raw.decode("utf-8", "replace").rstrip("\r\n")
        if not line:
            if data:
                yield name or "message", "\n".join(data)
            name, data = None, []
            continue
        if line.startswith(":"):
            continue
        key, _, value = line.partition(":")
        value = value[1:] if value.startswith(" ") else value
        if key == "event":
            name = value
        elif key == "data":
            data.append(value)
    if data:
        yield name or "message", "\n".join(data)


def events(lines):
    """Yield `Event`s, skipping the connection hello."""
    for name, text in frames(lines):
        if name == HELLO:
            continue
        yield Event.from_json(json.loads(text))
