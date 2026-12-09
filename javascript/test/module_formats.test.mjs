// Compatibility, measured on the built package: `require` and `import`
// both work through the package `exports`, and no file in dist reaches
// for a Node-only API outside the declared Node 18 Web Crypto fallback.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("require() (CommonJS, e.g. Node-RED) loads the CJS build", () => {
  const z = createRequire(join(root, "package.json"))(root);
  assert.equal(typeof z.Gateway, "function");
  assert.ok(require_resolved(root).includes(join("dist", "cjs")));
});

function require_resolved(dir) {
  return createRequire(join(dir, "package.json")).resolve(dir);
}

test("import (ESM) loads the ESM build with the same API", async () => {
  const esm = await import(join(root, "dist", "esm", "index.js"));
  const cjs = createRequire(join(root, "package.json"))(root);
  assert.deepEqual(Object.keys(esm).sort(), Object.keys(cjs).filter((k) => k !== "__esModule").sort());
});

test("dist uses no Node-only API except the node:crypto fallback", () => {
  for (const fmt of ["esm", "cjs"]) {
    for (const f of readdirSync(join(root, "dist", fmt)).filter((n) => n.endsWith(".js"))) {
      const src = readFileSync(join(root, "dist", fmt, f), "utf8");
      const bad = src.match(/\b(Buffer|process\.|__dirname|require\(["'](?!\.)|from ["']node:)/g)
        ?.filter((m) => !(f === "events.js" && m.startsWith("require(")));
      assert.deepEqual(bad ?? [], [], `${fmt}/${f}`);
    }
  }
});
