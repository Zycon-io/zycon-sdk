"""`zycon` on the command line: try a gateway before writing any code.

    export ZYCON_URL=https://zycon-4718edd63124.local
    export ZYCON_VERIFY=$HOME/gateway.pem      # the gateway's certificate
    export ZYCON_TOKEN_FILE=~/.zycon-token     # or ZYCON_TOKEN=eyJ...
    zycon whoami
    zycon points
    zycon read tag_latest "Laminatore · potenza attiva"
    zycon discover                             # gateways on this network, no URL/key

Every command prints JSON on stdout. Exit codes: 0 ok, 1 the gateway
refused (the reason goes to stderr), 2 usage error, 3 a command was
dispatched and refused (`ok: false`).
"""
import argparse
import json
import os
import sys

from ._sanitize import printable
from .cli_commands import COMMANDS, add_commands
from .client import Gateway
from .discovery import discover
from .errors import ZyconError


def _token(args):
    path = args.token_file or os.environ.get("ZYCON_TOKEN_FILE")
    if path:
        with open(os.path.expanduser(path), encoding="utf-8") as f:
            return f.read().strip()
    return os.environ.get("ZYCON_TOKEN")


def _verify(value):
    if value in (None, "", "1", "true", "yes"):
        return True
    if value in ("0", "false", "no"):
        return False
    return os.path.expanduser(value)


def parser():
    p = argparse.ArgumentParser(prog="zycon", description=__doc__.split("\n")[0])
    p.add_argument("--url", default=os.environ.get("ZYCON_URL"),
                   help="gateway address (env ZYCON_URL)")
    p.add_argument("--token-file", help="file holding the key (env ZYCON_TOKEN_FILE; "
                   "or put the key itself in ZYCON_TOKEN)")
    p.add_argument("--verify", default=os.environ.get("ZYCON_VERIFY"),
                   help="TLS: a CA file, or 0 to skip verification (env ZYCON_VERIFY)")
    p.add_argument("--timeout", type=float, default=10.0)
    add_commands(p.add_subparsers(dest="command", required=True))
    return p


def main(argv=None):
    args = parser().parse_args(argv)
    if args.command == "discover":
        found = discover(timeout=args.wait)
        print(json.dumps([dict(vars(g), addresses=list(g.addresses)) for g in found],
                         ensure_ascii=False, indent=2))
        return 0
    token = _token(args)
    if not args.url or not token:
        print("zycon: set --url/ZYCON_URL and ZYCON_TOKEN_FILE/ZYCON_TOKEN",
              file=sys.stderr)
        return 2
    try:
        gw = Gateway(args.url, token, timeout=args.timeout, verify=_verify(args.verify))
    except ValueError as e:                     # the message never holds the key
        print(f"zycon: {e}", file=sys.stderr)
        return 2
    try:
        out, code = COMMANDS[args.command](gw, args)
    except ZyconError as e:
        # escaped again here: whatever the message quotes, it never drives
        # the terminal
        print(f"zycon: {type(e).__name__}: {printable(e)}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        return 0
    if out is not None:
        print(json.dumps(out, ensure_ascii=False, indent=2))
    return code


if __name__ == "__main__":
    sys.exit(main())
