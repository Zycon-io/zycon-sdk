/**
 * A minimal Server-Sent Events reader for the gateway's live stream, from
 * a byte `ReadableStream` (the body of `fetch`, in every runtime).
 *
 * What the gateway writes: `event:
 * endpoint` once on connect (a hello, not an event), `: ping` every 15 s of
 * silence, then `event: <type>` + `data: <json record>` per event.
 */
import { ZyconEvent, toEvent } from "./events.js";

export const HELLO = "endpoint";

async function* lines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i: number;
      while ((i = buf.indexOf("\n")) >= 0) {
        yield buf.slice(0, i).replace(/\r$/, "");
        buf = buf.slice(i + 1);
      }
    }
    buf += dec.decode();
    if (buf) yield buf.replace(/\r$/, "");
  } finally {
    reader.releaseLock();
  }
}

/** `[eventName, dataText]` for each complete frame; comments skipped,
 *  multi-line `data:` joined with a newline as the format says. */
export async function* frames(body: ReadableStream<Uint8Array>): AsyncGenerator<[string, string]> {
  let name: string | null = null;
  let data: string[] = [];
  for await (const line of lines(body)) {
    if (line === "") {
      if (data.length) yield [name ?? "message", data.join("\n")];
      name = null;
      data = [];
      continue;
    }
    if (line.startsWith(":")) continue;
    const at = line.indexOf(":");
    const key = at < 0 ? line : line.slice(0, at);
    let value = at < 0 ? "" : line.slice(at + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (key === "event") name = value;
    else if (key === "data") data.push(value);
  }
  if (data.length) yield [name ?? "message", data.join("\n")];
}

/** Events only, the connection hello skipped. */
export async function* events(body: ReadableStream<Uint8Array>): AsyncGenerator<ZyconEvent> {
  for await (const [name, text] of frames(body)) {
    if (name === HELLO) continue;
    yield toEvent(JSON.parse(text));
  }
}
