"""Redirects are never followed: urllib would carry the `Authorization`
header to wherever `Location` points — another host, or http:// after
https:// — and the gateway API never redirects, so a 3xx is refused with
`InvalidResponse` and the key stays with the address it was given to.
"""
import urllib.request

from ._sanitize import printable
from .errors import InvalidResponse


def redirect_refused(method, url, code, location):
    return InvalidResponse(
        f"{method} {url}: gateway answered {code} towards {printable(location)}; not "
        "followed, the key is never sent to another address. Give the SDK the "
        "final address.", status=code)


class RefuseRedirect(urllib.request.HTTPRedirectHandler):
    """Every 3xx urllib would follow ends here. A 3xx it would not follow
    (308 before Python 3.11, 300, 304...) comes back as an HTTPError and is
    refused in `UrllibTransport._open`."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        fp.close()
        raise redirect_refused(req.get_method(), req.full_url, code, newurl)
