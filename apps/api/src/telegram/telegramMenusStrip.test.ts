import assert from "node:assert/strict";
import { test } from "node:test";
import { stripMarkup } from "./telegramMenus.js";

test("stripMarkup removes tags, nested fragments and unterminated tails", () => {
  assert.equal(stripMarkup("<b>📝 Posts</b>"), "📝 Posts");
  assert.equal(stripMarkup("a<<b>script>b"), "ab");
  assert.equal(stripMarkup("x <b unterminated"), "x");
  assert.equal(stripMarkup("plain"), "plain");
});
