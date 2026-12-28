import test from "node:test";
import assert from "node:assert/strict";
import { fitScale } from "./fit.js";

test("what fits keeps its size", () => {
  assert.equal(fitScale(300, 400), 1);
  assert.equal(fitScale(400, 400), 1);
});

test("what does not fit shrinks to the room it has", () => {
  assert.equal(fitScale(400, 300), 0.75);
});

test("it never gets too small to read, nor fails without a size", () => {
  assert.equal(fitScale(1000, 100), 0.55);
  assert.equal(fitScale(0, 100), 1);
  assert.equal(fitScale(300, -20), 0.55);
});
