import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

test("web logo asset is tiralta-logo.svg and the old file is gone", () => {
  const pub = join(here, "../../../public");
  assert.equal(existsSync(join(pub, "tiralta-logo.svg")), true);
  assert.equal(existsSync(join(pub, "velora-logo.svg")), false);
});

test("brand components reference the renamed logo only", () => {
  for (const f of ["AuthBrand.tsx", "../shell/Sidebar.tsx"]) {
    const src = readFileSync(join(here, f), "utf8");
    assert.equal(/velora-logo/i.test(src), false, f);
    assert.equal(src.includes("/tiralta-logo.svg"), true, f);
  }
});
