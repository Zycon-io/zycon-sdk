// `discover` is Node-only and lives behind its own entry, `zycon/discover`:
// `import "zycon"` must never reach `node:dgram`, so the main package keeps
// loading in browsers, Deno and Bun. Measured on the built files by walking
// the static import graph from each format's index.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const IMPORT = /(?:from\s+|require\()["'](\.[^"']+)["']/g;

function graph(dir, file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const [, rel] of readFileSync(join(dir, file), "utf8").matchAll(IMPORT)) graph(dir, join(dirname(file), rel), seen);
  return seen;
}

for (const fmt of ["esm", "cjs"]) {
  test(`${fmt}: the main entry never reaches discover or dgram`, () => {
    const dir = join(root, "dist", fmt);
    const files = [...graph(dir, "index.js")];
    assert.ok(files.includes("client.js"), "the walk must actually follow imports");
    assert.ok(!files.some((f) => f.startsWith("discover")), files.join(","));
    for (const f of files) assert.ok(!readFileSync(join(dir, f), "utf8").includes("dgram"), f);
  });

  test(`${fmt}: the discover entry is the one that does`, () => {
    const dir = join(root, "dist", fmt);
    assert.ok(readFileSync(join(dir, "discover.js"), "utf8").includes("node:dgram"));
  });
}

test("zycon/discover resolves through package exports for import and require", async () => {
  const req = createRequire(join(root, "package.json"));
  assert.equal(typeof req("zycon/discover").discover, "function");
  assert.equal(typeof (await import("zycon/discover")).discover, "function");
  assert.equal(req("zycon").discover, undefined);
});
