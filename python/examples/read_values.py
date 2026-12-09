"""Print every exposed value of a gateway, once.

    ZYCON_URL=https://zycon-4718edd63124.local ZYCON_VERIFY=~/gateway.pem \
        ZYCON_TOKEN_FILE=~/.zycon-token python read_values.py
"""
import os
import sys

import zycon


def _verify():
    """ZYCON_VERIFY: the gateway's certificate file (default: system store)."""
    path = os.environ.get("ZYCON_VERIFY")
    return os.path.expanduser(path) if path else True


def main():
    with open(os.path.expanduser(os.environ["ZYCON_TOKEN_FILE"]), encoding="utf-8") as f:
        gw = zycon.Gateway(os.environ["ZYCON_URL"], f.read().strip(), verify=_verify())
    try:
        points = [p for p in gw.points() if p.kind == "read" and p.enabled]
    except zycon.ChannelDisabled:
        sys.exit("The REST channel is off: switch it on in «Integrazioni esterne».")
    except zycon.Unauthorized:
        sys.exit("The key is not valid any more: mint a new one on the gateway.")
    for p in points:
        try:
            r = gw.read_point(p)
        except zycon.MissingCapability:
            print(f"{p.name}: this key lacks «{p.required_scope}»")
            continue
        unit = r.semantics.unit or ""
        print(f"{r.name}: {r.value} {unit} ({r.quality})")


if __name__ == "__main__":
    main()
