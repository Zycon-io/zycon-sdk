// Run every `*.test.mjs` under test/ with the built-in runner, on every
// Node the package supports. `node --test "test/**/*.test.mjs"` needs Node
// 21+ (glob arguments); `node --test test/` works on 18/20 and not on 22+.
// Listing the files here works on all of them.
import { spawnSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function find(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return find(p);
    return name.endsWith(".test.mjs") ? [p] : [];
  });
}

const files = find("test").sort();
if (files.length === 0) {
  console.error("no test files found under test/");
  process.exit(1);
}
const r = spawnSync(process.execPath, ["--test", ...files], { stdio: "inherit" });
process.exit(r.status ?? 1);
