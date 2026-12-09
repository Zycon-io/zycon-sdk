"""The only module that touches the network.

Standard library only (`urllib`, `ssl`), so `pip install zycon` pulls in
nothing else: the SDK must run on whatever Python the customer's PC, PLC
gateway or MES server already has.

TLS: from 1.126 the gateway also answers on https:// with a certificate it
generates itself on first boot, which no public authority signed. Three
choices, all explicit:
  - `verify=True`        the system trust store (a certificate the customer
                         installed, or a reverse proxy in front);
  - `verify="ca.pem"`    trust exactly that certificate/CA file — the right
                         choice for the gateway's own certificate;
  - `verify=False`       no verification. Only for a lab bench: anyone on
                         the network can impersonate the gateway.

Redirects are never followed (`_redirect.py`): the key stays with the
address it was given to.

Limits, because whoever answers in the gateway's place decides how much
and how slowly it sends: `timeout` is a deadline for the whole call, body
included (`_deadline.py`), and a body over `max_bytes` is refused before
it fills the memory (`_body.py`). A stream gets the deadline up to its
headers only. An error from the HTTP library is reported without its text when that
text can quote a request header (`ValueError`): the key travels in one.
"""
import ssl
import urllib.error
import urllib.request

from . import _deadline
from ._body import ErrorBody, headers_of, read_capped
from ._redirect import RefuseRedirect, redirect_refused
from .errors import Unreachable


def ssl_context(verify):
    if verify is True:
        return ssl.create_default_context()
    if verify is False:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        return ctx
    if isinstance(verify, str):
        return ssl.create_default_context(cafile=verify)
    raise TypeError("verify must be True, False or a path to a CA file")


class UrllibTransport:
    """`request(...)` returns `(status, headers, body_bytes)` (headers as a
    dict with lower-case names); `max_bytes` is an int or a function of
    those headers. `open_stream(...)` returns `(status, file_like)` left
    open for a streaming response. A failure with no HTTP answer, or past
    the deadline, raises `Unreachable`; a redirect or an oversized body
    raises `InvalidResponse`."""

    ERROR_BODY_MAX = 1 << 20

    def __init__(self, *, verify=True):
        self._ctx = ssl_context(verify)
        self._opener = urllib.request.build_opener(
            _deadline.HTTPHandler(), _deadline.HTTPSHandler(context=self._ctx),
            RefuseRedirect)

    def _open(self, method, url, headers, body, timeout, clock):
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
        req.zycon_clock = clock
        try:
            return self._opener.open(req, timeout=timeout)
        except urllib.error.HTTPError as e:
            if 300 <= e.code < 400:
                e.close()
                raise redirect_refused(method, url, e.code, e.headers.get("Location")) from None
            return e
        except (urllib.error.URLError, OSError) as e:
            raise Unreachable(f"{method} {url}: {e}") from e
        except ValueError:
            raise Unreachable(f"{method} {url}: the request could not be sent "
                              "(invalid address or header value)") from None

    def request(self, method, url, headers, body, timeout, *, max_bytes):
        resp = self._open(method, url, headers, body, timeout, _deadline.Clock(timeout))
        try:
            status = resp.status if hasattr(resp, "status") else resp.code
            got = headers_of(resp)
            limit = max_bytes(got) if callable(max_bytes) else max_bytes
            return status, got, read_capped(resp, limit, f"{method} {url}")
        except OSError as e:
            raise Unreachable(f"{method} {url}: {e}") from e
        finally:
            resp.close()

    def open_stream(self, method, url, headers, timeout, *, connect_timeout=None):
        """`connect_timeout` bounds the call up to the headers; after them
        each read waits at most `timeout`."""
        clock = _deadline.Clock(connect_timeout or timeout)
        resp = self._open(method, url, headers, None, timeout, clock)
        status = resp.status if hasattr(resp, "status") else resp.code
        if status < 400:
            clock.release(timeout)
            return status, resp
        try:
            raw = read_capped(resp, self.ERROR_BODY_MAX, f"{method} {url}")
        except OSError as e:
            raise Unreachable(f"{method} {url}: {e}") from e
        finally:
            resp.close()
        return status, ErrorBody(raw, resp.headers)
