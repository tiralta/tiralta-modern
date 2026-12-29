import assert from "node:assert/strict";
import { test } from "node:test";
import { stripTrailingPunctuation } from "./telegramAgent.js";

test("stripTrailingPunctuation trims trailing punctuation in linear time", () => {
  assert.equal(stripTrailingPunctuation("https://a.example/x)."), "https://a.example/x");
  assert.equal(stripTrailingPunctuation("https://a.example/x"), "https://a.example/x");
  assert.equal(stripTrailingPunctuation("))))"), "");
  const started = Date.now();
  assert.equal(stripTrailingPunctuation("https://a.example/" + ")".repeat(200_000)), "https://a.example/");
  assert.ok(Date.now() - started < 1000);
});
