// Rename guard (AC-96): the untrusted-data delimiter in AI prompts is
// <tiralta_data>; the pre-rename tag must not remain, and every open tag closes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { TRADE_ANALYSIS_PROMPT, WEEKLY_REPORT_PROMPT } from "./aiAnalysisService.js";
import { AI_TRANSLATE_PROMPT, AI_COPILOT_PROMPT, AI_DRAFT_PROMPT } from "./aiSupportPrompts.js";

const OLD_TAG = ["vel", "ora_data"].join("");

for (const [name, prompt] of Object.entries({
  TRADE_ANALYSIS_PROMPT, WEEKLY_REPORT_PROMPT, AI_TRANSLATE_PROMPT, AI_COPILOT_PROMPT, AI_DRAFT_PROMPT,
})) {
  test(`${name}: uses balanced <tiralta_data> delimiter, no legacy tag`, () => {
    assert.ok(!prompt.includes(OLD_TAG));
    const opens = prompt.split("<tiralta_data>").length - 1;
    const closes = prompt.split("</tiralta_data>").length - 1;
    assert.ok(opens >= 1);
    assert.equal(opens, closes);
  });
}
