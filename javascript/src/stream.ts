/**
 * The live stream: the same error classification as every other call,
 * then the open body handed to the SSE reader.
 *
 * The stream is in memory on the gateway: nothing is replayed after a
 * disconnect. For guaranteed delivery use a webhook subscription (queued,
 * retried). The gateway pings every 15 s, so a silence longer than
 * `idleTimeoutMs` means the line is dead and the stream is aborted.
 */
import { FetchLike, decode, headersFor, raiseFor, refuseRedirect } from "./call.js";
import { Unreachable } from "./errors.js";
import { ZyconEvent } from "./events.js";
import { events } from "./sse.js";

export interface StreamOptions {
  /** Abort it from outside (same effect as `close()`). */
  signal?: AbortSignal;
  /** Silence after which the connection is considered dead. Default 60 s. */
  idleTimeoutMs?: number;
}

export class EventStream implements AsyncIterable<ZyconEvent> {
  constructor(private readonly body: ReadableStream<Uint8Array>,
              private readonly ctl: AbortController) {}

  [Symbol.asyncIterator](): AsyncIterator<ZyconEvent> {
    return events(this.body)[Symbol.asyncIterator]();
  }

  /** Close the connection; a pending iteration ends with an abort error. */
  close(): void {
    this.ctl.abort();
  }
}

export async function openEvents(fetchFn: FetchLike, url: string, token: string,
                                 connectTimeoutMs: number,
                                 opts: StreamOptions = {}): Promise<EventStream> {
  const ctl = new AbortController();
  opts.signal?.addEventListener("abort", () => ctl.abort(), { once: true });
  const idle = opts.idleTimeoutMs ?? 60_000;
  let timer = setTimeout(() => ctl.abort(), connectTimeoutMs);
  let res: Response;
  try {
    res = await fetchFn(url, { method: "GET", headers: headersFor(token, false, "text/event-stream"),
                               redirect: "manual", signal: ctl.signal });
  } catch (e) {
    clearTimeout(timer);
    throw new Unreachable(`GET ${url}: ${(e as Error)?.message ?? e}`);
  }
  clearTimeout(timer);
  refuseRedirect("GET", url, res);
  if (res.status >= 400 || !res.body) {
    const d = decode(await res.text().catch(() => ""));
    if (res.status >= 400) raiseFor("GET", url, res, d);
    throw new Unreachable(`GET ${url}: no body to stream`);
  }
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
  return new EventStream(res.body.pipeThrough(watch), ctl);
}
