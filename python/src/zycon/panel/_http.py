"""One call to a panel route (`/api/...`) with a key.

Unlike `/api/v1`, panel routes answer lists, CSV, archives and PEM files,
not only JSON objects, and take raw bodies and uploads too. Errors are
classified exactly as everywhere else (`errors.error_for`, which knows the
panel refusals): a refusal is never returned as data.

Two size limits: a JSON answer gets the same as every `/api/v1` call, a
download (`raw=True`, or an answer that is not JSON: CSV, archives) the
larger one. Both are options of `Gateway`.
"""
import json
from urllib.parse import urlencode

from .._call import USER_AGENT
from ..errors import InvalidResponse, error_for
from . import _multipart


def _body_of(body, data, content_type, fields, files):
    """`(headers, bytes or None)` for exactly one kind of body."""
    if files is not None or fields is not None:
        ctype, raw = _multipart.encode(fields, files)
        return {"Content-Type": ctype}, raw
    if data is not None:
        return {"Content-Type": content_type or "application/octet-stream"}, bytes(data)
    if body is not None:
        return {"Content-Type": "application/json"}, json.dumps(body).encode("utf-8")
    return {}, None


def _decode(raw):
    try:
        return json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, ValueError, RecursionError):
        return None


def _limit(raw, json_max, download_max):
    """The size limit for an answer, chosen from its headers."""
    def pick(headers):
        ctype = (headers or {}).get("content-type", "")
        return json_max if not raw and ("json" in ctype or not ctype) else download_max
    return pick


def request(transport, base, token, timeout, limits, method, path, *, body=None, query=None,
            data=None, content_type=None, fields=None, files=None, raw=False):
    """JSON answer decoded (object, list, number...), `None` for an empty
    one; with `raw=True`, or for an answer that is not JSON, the bytes."""
    url = base + path + ("?" + urlencode(query, doseq=True) if query else "")
    extra, payload = _body_of(body, data, content_type, fields, files)
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/json, */*",
               "User-Agent": USER_AGENT, **extra}
    status, resp_headers, content = transport.request(method, url, headers, payload, timeout,
                                                      max_bytes=_limit(raw, *limits))
    if status >= 400:
        decoded = _decode(content)
        err = error_for(status, decoded if isinstance(decoded, dict) else None, resp_headers)
        raise err or InvalidResponse(f"{method} {path}: gateway answered {status}",
                                     status=status, body=decoded)
    if raw:
        return content
    if not content:
        return None
    ctype = (resp_headers or {}).get("content-type", "")
    if "json" in ctype or not ctype:
        decoded = _decode(content)
        if decoded is not None or content.strip() == b"null":
            return decoded
    return content
