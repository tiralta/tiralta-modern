/* VM-09 guard: the analytics page shows localised, formatted values only. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createTranslator } from "./catalog.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(HERE, "..", "app", "(app)", "analytics", "page.tsx"), "utf8");

test("analytics page has no raw JSON, endpoint text or inline English labels", () => {
  assert.ok(!SRC.includes("JSON.stringify"));
  assert.ok(!/GET \/|PgAnalyticsStore|SERVICE_UNAVAILABLE<|\.toFixed\(/.test(SRC));
  assert.ok(!/>(Total|Win Rate|Profit Factor|PnL)</.test(SRC));
});

test("every catalog key the analytics page uses resolves in fa and en", () => {
  const keys = [...SRC.matchAll(/t\("([^"]+)"/g)].map((m) => m[1]!);
  assert.ok(keys.length >= 6);
  for (const locale of ["fa", "en"] as const) {
    const t = createTranslator(locale, ["common", "errors", "performance"]);
    for (const k of keys) assert.notEqual(t(k), k, `${locale}:${k}`);
  }
});

test("VM-10: by-symbol table renders API strings without client recomputation", () => {
  assert.ok(SRC.includes("getBySymbol"));
  assert.ok(!/Number\(|parseFloat\(|\.reduce\(/.test(SRC));
  for (const locale of ["fa", "en"] as const) {
    const t = createTranslator(locale, ["common", "errors", "performance"]);
    assert.notEqual(t("surface.bySymbol"), "surface.bySymbol");
  }
});

test("VM-10: heatmap table renders API cells with localised headings", () => {
  assert.ok(SRC.includes("getHeatmap"));
  for (const locale of ["fa", "en"] as const) {
    const t = createTranslator(locale, ["common", "errors", "performance"]);
    for (const k of ["surface.heatmap", "surface.weekday", "surface.hour"]) assert.notEqual(t(k), k, `${locale}:${k}`);
  }
});
