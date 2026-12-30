import { test } from "node:test";
import assert from "node:assert/strict";
import { sumDecimal } from "./decimalSum.js";

test("sums without float drift", () => {
  assert.equal(sumDecimal(["0.1", "0.2"]), "0.30");
  assert.equal(sumDecimal(["1000000000000000.10", "0.20"]), "1000000000000000.30");
});
test("handles negatives, nulls, numbers and junk", () => {
  assert.equal(sumDecimal(["-5.5", "2"]), "-3.50");
  assert.equal(sumDecimal([null, undefined, "x", 1.5]), "1.50");
  assert.equal(sumDecimal([]), "0.00");
});

import { compareDecimalDesc } from "./decimalSum.js";
test("compareDecimalDesc orders exactly", () => {
  const xs = ["1000000000000000.10", "1000000000000000.20", "-3", "0"];
  assert.deepEqual([...xs].sort(compareDecimalDesc), ["1000000000000000.20", "1000000000000000.10", "0", "-3"]);
});

import { subDecimal } from "./decimalSum.js";
test("subDecimal is exact", () => {
  assert.equal(subDecimal("0.3", "0.1"), "0.20");
  assert.equal(subDecimal("1000000000000000.30", "1000000000000000.10"), "0.20");
  assert.equal(subDecimal("1", "-2.5"), "3.50");
});
