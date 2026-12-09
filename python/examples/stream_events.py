"""Follow the gateway's live events, reconnecting when the line drops.

    ZYCON_URL=https://... ZYCON_VERIFY=... ZYCON_TOKEN_FILE=... python stream_events.py

The live stream keeps nothing for you while you are disconnected: for
guaranteed delivery use a webhook subscription instead.
"""
import os
import time

import zycon


def _verify():
    """ZYCON_VERIFY: the gateway's certificate file (default: system store)."""
    path = os.environ.get("ZYCON_VERIFY")
    return os.path.expanduser(path) if path else True


def main():
    with open(os.path.expanduser(os.environ["ZYCON_TOKEN_FILE"]), encoding="utf-8") as f:
        gw = zycon.Gateway(os.environ["ZYCON_URL"], f.read().strip(), verify=_verify())
    wait = 1
    while True:
        try:
            with gw.stream() as events:
                wait = 1
                for ev in events:
                    print(f"{ev.ts} {ev.type} {ev.subject} {ev.payload}", flush=True)
        except zycon.RateLimited as e:
            # also a reconnect right after a drop: the gateway frees the old
            # stream's place at its next ping
            time.sleep(e.retry_after or wait)
        except (zycon.Unauthorized, zycon.ChannelDisabled, zycon.MissingCapability) as e:
            raise SystemExit(f"stopped: {e}")      # retrying will not fix these
        except (zycon.Unreachable, OSError) as e:
            print(f"disconnected ({e}), retrying in {wait}s", flush=True)
            time.sleep(wait)
            wait = min(wait * 2, 60)


if __name__ == "__main__":
    main()
