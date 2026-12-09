"""The base of every generated panel area: fills the path parameters
(URL-encoded, so names with spaces or «·» are safe; `.`, `..` and an
empty value are refused, they would change the route) and hands the call to
the panel, options untouched.

Options every operation accepts (see `_http.request`):
  body=        JSON body          query=   query string (lists repeat)
  data=        raw body bytes     content_type=  for `data`
  fields=/files=  multipart form  raw=     return bytes, not JSON
"""
from .._sanitize import segment


class Area:
    ROUTES = {}

    def __init__(self, panel):
        self._panel = panel

    def _call(self, method, template, params, options, raw=False):
        path = template.format(**{k: segment(v) for k, v in params.items()})
        options.setdefault("raw", raw)
        return self._panel.request(method, path, **options)
