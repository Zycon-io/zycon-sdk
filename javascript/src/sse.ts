/**
 * A minimal Server-Sent Events reader for the gateway's live stream, from
 * a byte `ReadableStream` (the body of `fetch`, in every runtime).
 *
 * What the gateway writes: `event:
 * endpoint` once on connect (a hello, not an event), `: ping` every 15 s of
 * silence, then `event: <type>` + `data: <json record>` per event.
 *
 * A line, or a frame, longer than `max` characters is refused with
 * `InvalidResponse`: a gateway event is a small JSON record, and an endless
 * line from whoever answers in its place must not fill the memory. Each
 * chunk is scanned once, so a long line costs linear time, not quadratic.
 */
import { InvalidResponse } from "./errors.js";
import { ZyconEvent, toEvent } from "./events.js";
import { printable } from "./sanitize.js";

export const HELLO = "endpoint";
export const MAX_EVENT_BYTES = 1024 * 1024;

async function* lines(body: ReadableStream<Uint8Array>, max: number): AsyncGenerator<string> {
  const reader = body.getReader();
  const dec = new TextDecoder();
  let buf = "";                            // the start of a line not yet ended
  const tooLong = () => new InvalidResponse(`stream line over the ${max}-character limit`);
  try {
    for (;;) {
      const { value, done } = await reader.read();
      const text = done ? dec.decode() : dec.decode(value, { stream: true });
      let from = 0, i: number;
      while ((i = text.indexOf("\n", from)) >= 0) {
        if (buf.length + i - from > max) throw tooLong();
        yield (buf + text.slice(from, i)).replace(/\r$/, "");
        buf = "";
        from = i + 1;
      }
      buf += text.slice(from);
      if (buf.length > max) throw tooLong();
      if (done) break;
    }
    if (buf) yield buf.replace(/\r$/, "");
  } finally {
    reader.releaseLock();
  }
}

/** `[eventName, dataText]` for each complete frame; comments skipped,
 *  multi-line `data:` joined with a newline as the format says. */
export async function* frames(body: ReadableStream<Uint8Array>,
                              max = MAX_EVENT_BYTES): AsyncGenerator<[string, string]> {
  let name: string | null = null;
  let data: string[] = [];
  let size = 0;
  for await (const line of lines(body, max)) {
    if (line === "") {
      if (data.length) yield [name ?? "message", data.join("\n")];
      name = null;
      data = [];
      size = 0;
      continue;
    }
    if (line.startsWith(":")) continue;
    const at = line.indexOf(":");
    const key = at < 0 ? line : line.slice(0, at);
    let value = at < 0 ? "" : line.slice(at + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (key === "event") name = value;
    else if (key === "data") {
      size += value.length + 1;
      if (size > max) throw new InvalidResponse(`stream event over the ${max}-character limit`);
      data.push(value);
    }
  }
  if (data.length) yield [name ?? "message", data.join("\n")];
}

/** Events only, the connection hello skipped. A frame that is not an event
 *  record is `InvalidResponse`, like any other broken answer. */
export async function* events(body: ReadableStream<Uint8Array>,
                              max = MAX_EVENT_BYTES): AsyncGenerator<ZyconEvent> {
  for await (const [name, text] of frames(body, max)) {
    if (name === HELLO) continue;
    let ev: ZyconEvent;
    try {
      ev = toEvent(JSON.parse(text));
    } catch {
      throw new InvalidResponse(`stream event "${printable(name)}" is not an event record`);
    }
    yield ev;
  }
}
