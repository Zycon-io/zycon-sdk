"""One authenticated JSON call: status and body read verbatim, every
failure classified (see `errors.py`), never a silent empty result.

The token travels ONLY in the `Authorization: Bearer` header: the gateway
refuses it anywhere else on purpose (a `?token=` would end up in access
logs, `Referer` headers and browser history).
"""
import json

from .errors import InvalidResponse, error_for
from .version import __version__

USER_AGENT = f"zycon-python/{__version__}"


def decode(raw):
    """The JSON object in `raw`, or None if it is not one."""
    try:
        d = json.loads((raw or b"{}").decode("utf-8", "replace"))
    except ValueError:
        return None
    return d if isinstance(d, dict) else None


def headers_for(token, *, json_body=False, accept="application/json"):
    h = {"Authorization": f"Bearer {token}", "Accept": accept,
         "User-Agent": USER_AGENT}
    if json_body:
        h["Content-Type"] = "application/json"
    return h


def call(transport, base, token, timeout, method, path, body=None, *, allowed=()):
    """`allowed` lists the error statuses that are a normal ANSWER for this
    route (409 for a refused command, 400 for a config document that failed
    validation) and come back as `(status, body)` instead of raising."""
    data = json.dumps(body).encode("utf-8") if body is not None else None
    status, headers, raw = transport.request(
        method, base + path, headers_for(token, json_body=data is not None),
        data, timeout)
    d = decode(raw)
    if status in allowed and d is not None:
        return status, d
    if status >= 400:
        err = error_for(status, d, headers)
        if err is not None:
            raise err
        raise InvalidResponse(f"{method} {path}: gateway answered {status}",
                              status=status, body=d)
    if d is None:
        raise InvalidResponse(f"{method} {path}: body is not a JSON object",
                              status=status)
    return status, d
