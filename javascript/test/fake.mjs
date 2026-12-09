// A scripted fetch: answers by "METHOD /path", records every request.
// Unit tests only.
export function fakeFetch(routes = {}) {
  const calls = [];
  const fn = async (url, init = {}) => {
    const u = new URL(url);
    const key = `${init.method || "GET"} ${u.pathname}`;
    calls.push({ url, method: init.method || "GET", headers: init.headers || {},
                 body: init.body === undefined ? undefined : JSON.parse(init.body) });
    if (!(key in routes)) throw new Error(`unexpected ${key}`);
    const [status, body, headers] = routes[key];
    const text = typeof body === "string" ? body : JSON.stringify(body);
    return new Response(text, { status, headers: headers || {} });
  };
  fn.calls = calls;
  return fn;
}
