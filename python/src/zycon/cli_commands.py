"""The subcommands of `zycon`. Each returns `(json_to_print, exit_code)`."""
import json


def _whoami(gw, a):
    return gw.whoami().raw, 0


def _info(gw, a):
    return gw.info().raw, 0


def _points(gw, a):
    return [p.raw for p in gw.points()], 0


def _read(gw, a):
    return gw.read(a.kind, a.name).raw, 0


def _do(gw, a):
    if a.value is None:
        r = gw.action(a.action, a.name)
    else:
        r = gw.action(a.action, a.name, json.loads(a.value))
    return r.raw, (0 if r.ok else 3)


def _export(gw, a):
    return gw.export_config(), 0


def _apply(gw, a):
    with open(a.file, encoding="utf-8") as f:
        doc = json.load(f)
    r = gw.apply_config(doc, dry_run=not a.commit, prune=a.prune)
    return r.raw, (0 if r.ok else 1)


def _stream(gw, a):
    with gw.stream() as events:
        for ev in events:
            print(json.dumps(ev.raw, ensure_ascii=False), flush=True)
    return None, 0


def _subscriptions(gw, a):
    return [s.raw for s in gw.subscriptions()], 0


def _subscribe(gw, a):
    s = gw.subscribe(a.point, a.url, min_interval_s=a.min_interval)
    return dict(s.raw, secret=s.secret), 0      # shown on purpose: the only time


def _unsubscribe(gw, a):
    gw.unsubscribe(a.id)
    return {"deleted": a.id}, 0


def _openapi(gw, a):
    return gw.openapi(), 0


COMMANDS = {"whoami": _whoami, "info": _info, "points": _points, "read": _read,
            "do": _do, "export": _export, "apply": _apply, "stream": _stream,
            "openapi": _openapi, "subscriptions": _subscriptions,
            "subscribe": _subscribe, "unsubscribe": _unsubscribe}


def add_commands(sub):
    sub.add_parser("whoami", help="name and capabilities of this key")
    sub.add_parser("info", help="device, channels switched on, this key")
    sub.add_parser("points", help="the exposed catalog points")
    r = sub.add_parser("read", help="read one point")
    r.add_argument("kind", help="resource kind, e.g. tag_latest, counter, history")
    r.add_argument("name")
    d = sub.add_parser("do", help="dispatch one command")
    d.add_argument("action", help="e.g. write_setpoint, reset_counter")
    d.add_argument("name")
    d.add_argument("value", nargs="?", help="JSON value, e.g. 42 or '\"on\"'")
    sub.add_parser("export", help="export the configuration document")
    p = sub.add_parser("apply", help="validate a configuration document (dry run)")
    p.add_argument("file")
    p.add_argument("--commit", action="store_true", help="really apply it")
    p.add_argument("--prune", action="store_true", help="delete what the file omits")
    sub.add_parser("stream", help="print live events, one JSON per line")
    sub.add_parser("openapi", help="the gateway's OpenAPI document")
    sub.add_parser("subscriptions", help="this key's webhook subscriptions")
    s = sub.add_parser("subscribe", help="have the gateway POST a point's events to a URL "
                       "(prints the secret: the only time it is shown)")
    s.add_argument("point")
    s.add_argument("url")
    s.add_argument("--min-interval", type=float, default=None, help="seconds between deliveries")
    u = sub.add_parser("unsubscribe", help="delete one of this key's subscriptions")
    u.add_argument("id", type=int)
    f = sub.add_parser("discover", help="find gateways on this network (needs no URL or key)")
    f.add_argument("--wait", type=float, default=3.0, help="seconds to listen (default 3)")
