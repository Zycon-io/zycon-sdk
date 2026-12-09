/**
 * The live stream: the same error classification as every other call,
 * then the open body handed to the SSE reader.
 *
 * The stream is in memory on the gateway: nothing is replayed after a
 * disconnect. For guaranteed delivery use a webhook subscription (queued,
 * retried). The gateway pings every 15 s, so a silence longer than
 * `idleTimeoutMs` means the line is dead and the stream is aborted.
 *
 * A stream is long-lived by design, so the call's deadline covers only the
 * wait for its headers (and the body of a refusal); after that each event
 * is bounded in size (`maxEventBytes`, see `sse.ts`), not in time.
 */
import { Target, decode, headersFor, raiseFor } from "./call.js";
import { Unreachable, ZyconError } from "./errors.js";
import { ZyconEvent } from "./events.js";
import { readCapped, refuseRedirect } from "./exchange.js";
import { describe } from "./sanitize.js";
import { MAX_EVENT_BYTES, events } from "./sse.js";

export interface StreamOptions {
  /** Abort it from outside (same effect as `close()`). */
  signal?: AbortSignal;
  /** Silence after which the connection is considered dead. Default 60 s. */
  idleTimeoutMs?: number;
  /** Longest line or event accepted, in characters. Default 1 MiB. */
  maxEventBytes?: number;
}

const ERROR_BODY_MAX = 1024 * 1024;

export class EventStream implements AsyncIterable<ZyconEvent> {
  constructor(private readonly body: ReadableStream<Uint8Array>,
              private readonly ctl: AbortController,
              private readonly maxEventBytes: number = MAX_EVENT_BYTES) {}

  [Symbol.asyncIterator](): AsyncIterator<ZyconEvent> {
    return events(this.body, this.maxEventBytes)[Symbol.asyncIterator]();
  }

  /** Close the connection; a pending iteration ends with an abort error. */
  close(): void {
    this.ctl.abort();
  }
}

export async function openEvents(t: Target, path: string,
                                 opts: StreamOptions = {}): Promise<EventStream> {
  const url = t.base + path;
  const ctl = new AbortController();
  opts.signal?.addEventListener("abort", () => ctl.abort(), { once: true });
  const idle = opts.idleTimeoutMs ?? 60_000;
  let timer = setTimeout(() => ctl.abort(), t.timeoutMs);
  let res: Response;
  try {
    res = await t.fetchFn(url, { method: "GET", headers: headersFor(t.token, false, "text/event-stream"),
                                 redirect: "manual", signal: ctl.signal });
    refuseRedirect("GET", url, res);
    if (res.status >= 400 || !res.body) {
      const text = await readCapped(res, ERROR_BODY_MAX, `GET ${url}`)
        .then((b) => new TextDecoder().decode(b), () => "");
      if (res.status >= 400) raiseFor("GET", url, res, decode(text));
      throw new Unreachable(`GET ${url}: no body to stream`);
    }
  } catch (e) {
    clearTimeout(timer);
    if (e instanceof ZyconError) throw e;
    throw new Unreachable(`GET ${url}: ${describe(e, t.token)}`);
  }
  clearTimeout(timer);
  timer = setTimeout(() => ctl.abort(), idle);
  const watch = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, out) {
      clearTimeout(timer);
      timer = setTimeout(() => ctl.abort(), idle);
      out.enqueue(chunk);
    },
    flush() { clearTimeout(timer); },
  });
  ctl.signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  return new EventStream(res.body.pipeThrough(watch), ctl, opts.maxEventBytes ?? MAX_EVENT_BYTES);
}
