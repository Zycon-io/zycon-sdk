"""Receive the gateway's webhooks: verify the signature, drop duplicates.

    ZYCON_WEBHOOK_SECRET=... python webhook_receiver.py 8080

Point the subscription on the gateway («Integrazioni esterne › Invio
eventi») at http://<this machine>:8080/. Standard library only. Duplicates
are remembered in memory here; a real receiver keeps them where its own
data lives. They are recognised by the idempotency key AND by the body:
the key header is not covered by the signature, so a replayed delivery
can carry a new one, but not a different body.
A body larger than MAX_BODY is refused before it is read: anyone who can
reach the port can send one, signed or not.
Plain http is for trying it on a bench: a real receiver sits behind https,
so deliveries cannot be read or captured and replayed on the way.
"""
import hashlib
import os
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import zycon

SECRET = os.environ["ZYCON_WEBHOOK_SECRET"]
MAX_BODY = 1 << 20          # an event record is a few hundred bytes
seen_keys, seen_bodies, seen_lock = set(), set(), threading.Lock()


class Receiver(BaseHTTPRequestHandler):
    def _status(self, code):
        self.send_response(code)
        self.end_headers()

    def do_POST(self):
        length = self.headers.get("Content-Length") or ""
        if not length.isdigit() or int(length) > MAX_BODY:
            self.close_connection = True
            return self._status(413 if length.isdigit() else 411)
        raw = self.rfile.read(int(length))
        try:
            event = zycon.parse_webhook(SECRET, raw, dict(self.headers))
        except zycon.InvalidSignature:
            return self._status(401)
        except ValueError:
            return self._status(400)
        # Answer 2xx even for a duplicate: it was delivered, the gateway
        # must stop retrying it.
        body = hashlib.sha256(raw).hexdigest()
        with seen_lock:
            new = event.idempotency_key not in seen_keys and body not in seen_bodies
            seen_keys.add(event.idempotency_key)
            seen_bodies.add(body)
        if new:
            print(f"{event.type} {event.subject} {event.payload}", flush=True)
        self._status(204)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    ThreadingHTTPServer(("0.0.0.0", port), Receiver).serve_forever()
