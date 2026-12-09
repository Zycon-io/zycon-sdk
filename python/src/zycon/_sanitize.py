"""What crosses the boundary with the gateway, made safe in both directions.

  - `check_token`: a key is printable ASCII and nothing else. A trailing
    newline (a key file read without `.strip()`) or an inner CR/LF would
    make the HTTP library refuse the header — and its error message quotes
    the header, key included. Checked up front, with a message that never
    repeats the key.
  - `segment`: one path parameter, URL-encoded. `.`, `..` and the empty
    string are refused: once in the URL they change the route itself
    (`/resources/x/..` is `/resources/`), whatever the encoding.
  - `printable`: text the gateway wrote (an `error` field, a `Location`)
    before it goes into an exception message. Control characters (C0, DEL,
    C1) become `\\xNN`, so a hostile answer cannot drive the terminal that
    prints the error; ordinary Unicode («·», accents) stays as it is.
"""
import re
from urllib.parse import quote

_CONTROL = re.compile(r"[\x00-\x1f\x7f-\x9f]")
_TOKEN = re.compile(r"[\x21-\x7e]+")


def check_token(token):
    """The key without surrounding whitespace; `ValueError` if missing or
    if it holds characters no key has."""
    if not isinstance(token, str) or not token.strip():
        raise ValueError("a token is required (mint one on the gateway)")
    token = token.strip()
    if not _TOKEN.fullmatch(token):
        raise ValueError("the token contains characters a key never has (spaces, "
                         "line breaks, non-ASCII): copy it again from the gateway")
    return token


def segment(value):
    """`value` as one URL path segment; `ValueError` for `.`, `..` or ``."""
    text = str(value)
    if text in ("", ".", ".."):
        raise ValueError(f"{text!r} is not a valid name for a path parameter")
    return quote(text, safe="")


def printable(text):
    """`text` with every control character written as `\\xNN`."""
    return _CONTROL.sub(lambda m: "\\x%02x" % ord(m.group()), str(text))
