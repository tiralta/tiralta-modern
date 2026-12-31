import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

test("email logo asset uses tiralta name and old asset is gone", () => {
  const dir = join(dirname(fileURLToPath(import.meta.url)), "../../assets/email-icons");
  assert.equal(existsSync(join(dir, "tiralta-email-logo.png")), true);
  assert.equal(existsSync(join(dir, "velora-email-logo.png")), false);
});
