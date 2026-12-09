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

Redirects are never followed. urllib would carry the `Authorization`
header to wherever `Location` points — another host, or http:// after
https:// — and the gateway API never redirects, so a 3xx is refused with
`InvalidResponse` and the key stays with the address it was given to.
"""
import ssl
import urllib.error
import urllib.request

from .errors import InvalidResponse, Unreachable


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


def _redirect_refused(method, url, code, location):
    return InvalidResponse(
        f"{method} {url}: gateway answered {code} towards {location}; not "
        "followed, the key is never sent to another address. Give the SDK the "
        "final address.", status=code)


class _RefuseRedirect(urllib.request.HTTPRedirectHandler):
    """Every 3xx urllib would follow ends here. A 3xx it would not follow
    (308 before Python 3.11, 300, 304...) comes back as an HTTPError and is
    refused in `_open`."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        fp.close()
        raise _redirect_refused(req.get_method(), req.full_url, code, newurl)


class UrllibTransport:
    """`request(...)` returns `(status, headers, body_bytes)` (headers as a
    dict with lower-case names); `open_stream(...)`
    returns `(status, file_like)` left open for a streaming response.
    A failure with no HTTP answer raises `Unreachable`; a redirect raises
    `InvalidResponse`."""

    def __init__(self, *, verify=True):
        self._ctx = ssl_context(verify)
        self._opener = urllib.request.build_opener(
            urllib.request.HTTPSHandler(context=self._ctx), _RefuseRedirect)

    def _open(self, method, url, headers, body, timeout):
        req = urllib.request.Request(url, data=body, headers=headers, method=method)
        try:
            return self._opener.open(req, timeout=timeout)
        except urllib.error.HTTPError as e:
            if 300 <= e.code < 400:
                e.close()
                raise _redirect_refused(method, url, e.code, e.headers.get("Location")) from None
            return e
        except (urllib.error.URLError, OSError, ValueError) as e:
            raise Unreachable(f"{method} {url}: {e}") from e

    def request(self, method, url, headers, body, timeout):
        resp = self._open(method, url, headers, body, timeout)
        try:
            status = resp.status if hasattr(resp, "status") else resp.code
            headers = {k.lower(): v for k, v in resp.headers.items()}
            return status, headers, resp.read()
        except OSError as e:
            raise Unreachable(f"{method} {url}: {e}") from e
        finally:
            resp.close()

    def open_stream(self, method, url, headers, timeout):
        resp = self._open(method, url, headers, None, timeout)
        return (resp.status if hasattr(resp, "status") else resp.code), resp
