"""Receive the gateway's webhooks: verify the signature, drop duplicates.

    ZYCON_WEBHOOK_SECRET=... python webhook_receiver.py 8080

Point the subscription on the gateway («Integrazioni esterne › Invio
eventi») at http://<this machine>:8080/. Standard library only. Duplicates
are remembered in memory here; a real receiver keeps the idempotency keys
where its own data lives.
Plain http is for trying it on a bench: a real receiver sits behind https,
so deliveries cannot be read or captured and replayed on the way.
"""
import os
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

import zycon

SECRET = os.environ["ZYCON_WEBHOOK_SECRET"]
seen = set()


class Receiver(BaseHTTPRequestHandler):
    def do_POST(self):
        raw = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        try:
            event = zycon.parse_webhook(SECRET, raw, dict(self.headers))
        except zycon.InvalidSignature:
            self.send_response(401)
            self.end_headers()
            return
        except ValueError:
            self.send_response(400)
            self.end_headers()
            return
        # Answer 2xx even for a duplicate: it was delivered, the gateway
        # must stop retrying it.
        if event.idempotency_key not in seen:
            seen.add(event.idempotency_key)
            print(f"{event.type} {event.subject} {event.payload}", flush=True)
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    HTTPServer(("0.0.0.0", port), Receiver).serve_forever()
