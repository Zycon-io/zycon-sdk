// Two builds from the same sources: ESM (browsers, Deno, Bun, `import`)
// and CommonJS (`require`, e.g. Node-RED). Each output folder carries its
// own package.json so Node reads its files in the right module format.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
rmSync("dist", { recursive: true, force: true });
for (const [cfg, dir, type] of [["tsconfig.esm.json", "dist/esm", "module"],
                                 ["tsconfig.cjs.json", "dist/cjs", "commonjs"]]) {
  execFileSync(process.execPath, [tsc, "-p", cfg], { stdio: "inherit" });
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/package.json`, JSON.stringify({ type }) + "\n");
}
