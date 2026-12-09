/**
 * What crosses the boundary with the gateway, made safe in both directions.
 *
 * - `checkToken`: a key is printable ASCII and nothing else. A trailing
 *   newline (a key file read without `trim()`) or an inner CR/LF makes
 *   `fetch` refuse the header — and its error message quotes the header,
 *   key included. Checked up front, with a message that never repeats it.
 * - `segment`: one path parameter, URL-encoded. `.`, `..` and the empty
 *   string are refused: `new URL()` and `fetch` resolve them as path steps,
 *   so `/resources/x/..` would reach `/resources/`.
 * - `printable`: text the gateway wrote (an `error` field, a `Location`)
 *   before it goes into an error message. Control characters (C0, DEL,
 *   C1) become `\xNN`, so a hostile answer cannot drive the terminal that
 *   prints the error; ordinary Unicode («·», accents) stays as it is.
 */
export function checkToken(token: unknown): string {
  if (typeof token !== "string" || !token.trim()) {
    throw new TypeError("a token is required (mint one on the gateway)");
  }
  const t = token.trim();
  if (!/^[\x21-\x7e]+$/.test(t)) {
    throw new TypeError("the token contains characters a key never has (spaces, line breaks, "
                        + "non-ASCII): copy it again from the gateway");
  }
  return t;
}

export function segment(value: string | number): string {
  const text = String(value);
  if (text === "" || text === "." || text === "..") {
    throw new TypeError(`${JSON.stringify(text)} is not a valid name for a path parameter`);
  }
  return encodeURIComponent(text);
}

export function printable(text: unknown): string {
  return String(text).replace(/[\x00-\x1f\x7f-\x9f]/g,
    (c) => "\\x" + c.charCodeAt(0).toString(16).padStart(2, "0"));
}

/** An error's own words, with every occurrence of `secret` blanked: for
 *  messages of the runtime's `fetch`, which may quote what it was given. */
export function describe(e: unknown, secret: string): string {
  const text = String((e as Error)?.message ?? e);
  return printable(secret ? text.split(secret).join("***") : text);
}
