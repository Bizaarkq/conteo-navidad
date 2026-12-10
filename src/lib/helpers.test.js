import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldCallHelpers } from "./helpers.js";

const deepSnow = { averageHeight: 60, maxHeight: 120, idleMs: 60_000, helpersOut: false };

test("helpers come when the snow is deep and nobody has shovelled for a while", () => {
  assert.equal(shouldCallHelpers(deepSnow), true);
});

test("helpers stay home while the snow is still shallow", () => {
  assert.equal(shouldCallHelpers({ ...deepSnow, averageHeight: 20 }), false);
});

test("helpers leave the shovelling to the user while they are clearing it", () => {
  assert.equal(shouldCallHelpers({ ...deepSnow, idleMs: 5_000 }), false);
});

test("helpers are not called again while they are already out", () => {
  assert.equal(shouldCallHelpers({ ...deepSnow, helpersOut: true }), false);
});
