// VM-08 guard (ADR-001): money fields in apps/web must not be coerced with Number()/parseFloat().
// Existing display-only sites (sign colouring, chart geometry) are allowlisted by file + exact
// field; any NEW coercion of a money field fails this test. Use lib/decimalSum.ts instead.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SRC = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const MONEY = /(pnl|balance|equity|profit|loss|amount|price|commission|swap|net)/i;
const COERCE = /\b(?:Number|parseFloat)\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g;
// file (posix, relative to src) -> max allowed display-only coercions
const ALLOW: Record<string, number> = {
  "app/(app)/dashboard/page.tsx": 3, // chart geometry + KPI sign colour
  "app/(app)/trades/page.tsx": 3, // sign colour only
};

function walk(dir: string, out: string[]) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(e) && !/\.test\.tsx?$/.test(e)) out.push(p);
  }
  return out;
}

test("no new float coercion of money fields in apps/web", () => {
  const found: Record<string, number> = {};
  for (const f of walk(SRC, [])) {
    const rel = relative(SRC, f).split(sep).join("/");
    for (const line of readFileSync(f, "utf8").split("\n")) {
      for (const m of line.matchAll(COERCE)) {
        if (MONEY.test(m[1] ?? "")) found[rel] = (found[rel] ?? 0) + 1;
      }
    }
  }
  for (const [file, n] of Object.entries(found)) {
    assert.ok(n <= (ALLOW[file] ?? 0), `${file}: ${n} money Number()/parseFloat() coercion(s); ADR-001 — use lib/decimalSum.ts`);
  }
});
