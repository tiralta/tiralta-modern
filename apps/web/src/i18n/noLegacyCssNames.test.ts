// Guard: CSS classes, custom properties, data-attributes and window events
// were renamed velora -> tiralta (AC-88). Legacy asset file names in comments,
// headers, cookies and storage keys are covered by other rename categories.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const ROOTS = [resolve(process.cwd(), "src"), resolve(process.cwd(), "../../web/src")];
const RE = /--velora-|data-velora-|\.velora-[a-z]|["'`\s]velora-(?:locale|toast|dialog|top-nav|nav-|btn|sym|pair|breadcrumb|status|loading|inline|hero|phone|node)(?![a-z-]*\.(?:js|css))|["'`]velora:(?:session|user-locale|locale-change)|dataset\.veloraSounds/;

function walk(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (n === "node_modules" || n === ".next") continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(css|tsx?)$/.test(n) && !n.endsWith("noLegacyCssNames.test.ts")) out.push(p);
  }
  return out;
}

test("no legacy velora CSS/class/event identifiers remain in web sources", () => {
  const bad: string[] = [];
  for (const root of ROOTS) {
    try { statSync(root); } catch { continue; }
    for (const f of walk(root)) if (RE.test(readFileSync(f, "utf8"))) bad.push(f);
  }
  assert.deepEqual(bad, []);
});
