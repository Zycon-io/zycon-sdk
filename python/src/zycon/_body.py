"""Reading an answer's body without trusting its size.

The gateway's answers are small JSON documents; only panel downloads
(backups, archives) are large. Whoever answers in the gateway's place can
send without end, so the body is read in chunks and refused as soon as it
passes the limit the caller set — declared in `Content-Length` or not.
"""
import io

from .errors import InvalidResponse

CHUNK = 65536


def headers_of(resp):
    return {k.lower(): v for k, v in resp.headers.items()}


def read_capped(resp, max_bytes, what):
    """The whole body, or `InvalidResponse` as soon as it exceeds
    `max_bytes` (declared or actually sent)."""
    declared = str(resp.headers.get("Content-Length") or "").strip()
    if declared.isdigit() and int(declared) > max_bytes:
        raise InvalidResponse(f"{what}: answer of {declared} bytes, over the "
                              f"{max_bytes}-byte limit")
    chunks, size = [], 0
    while True:
        chunk = resp.read(CHUNK)
        if not chunk:
            return b"".join(chunks)
        size += len(chunk)
        if size > max_bytes:
            raise InvalidResponse(f"{what}: answer over the {max_bytes}-byte limit")
        chunks.append(chunk)


class ErrorBody(io.BytesIO):
    """A refused stream's body, already read: `open_stream` never leaves an
    error answer open."""

    def __init__(self, raw, headers):
        super().__init__(raw)
        self.headers = headers
