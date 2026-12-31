// Guard: test-fixture / example domains were renamed velora.{test,example,ir}
// -> tiralta.* (AC-92). docs/ and db/data-step fixtures are intentionally exempt.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const RE = new RegExp("velora\\.(?:test|example|ir)\\b");
const SKIP = new Set(["node_modules", ".next", ".git", "docs", "dist", "data-step"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs|js)$/.test(n) && !n.endsWith("noLegacyFixtureDomains.test.ts")) out.push(p);
  }
  return out;
}

test("no velora.test/example/ir fixture domains remain in code or tests", () => {
  const bad = walk(REPO).filter((f) => RE.test(readFileSync(f, "utf8")));
  assert.deepEqual(bad, []);
});
