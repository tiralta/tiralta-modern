/*
 * Rename guard: no translation key may carry the legacy brand token.
 * Keys were renamed velora -> tiralta (hash suffix kept); en/fa catalogs must
 * stay key-symmetric so behaviour is unchanged.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const msgRoot = join(here, "..", "..", "messages");

function keysOf(locale: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const f of readdirSync(join(msgRoot, locale)).filter((n) => n.endsWith(".json"))) {
    const j = JSON.parse(readFileSync(join(msgRoot, locale, f), "utf8"));
    out.set(f, Object.keys(j.messages ?? j));
  }
  return out;
}

test("no catalog key contains the legacy brand token", () => {
  for (const locale of ["en", "fa"]) {
    for (const [file, keys] of keysOf(locale)) {
      assert.deepEqual(keys.filter((k) => /velora/i.test(k)), [], `${locale}/${file}`);
    }
  }
});

test("en and fa catalogs keep identical key sets", () => {
  const en = keysOf("en");
  const fa = keysOf("fa");
  for (const [file, keys] of en) {
    if (!fa.has(file)) continue;
    assert.deepEqual([...keys].sort(), [...(fa.get(file) ?? [])].sort(), file);
  }
});
