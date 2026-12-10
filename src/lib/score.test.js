import { test } from "node:test";
import assert from "node:assert/strict";
import { buildScoreShareText, nextCombo, pointsForHit } from "./score.js";

test("pointsForHit gives more points the faster the gif is hit", () => {
  assert.equal(pointsForHit(0, 1), 100);
  assert.ok(pointsForHit(500, 1) > pointsForHit(2000, 1));
  assert.ok(pointsForHit(2000, 1) > pointsForHit(4000, 1));
});

test("pointsForHit never drops below a minimum for a slow hit", () => {
  assert.equal(pointsForHit(60_000, 1), 10);
});

test("pointsForHit multiplies by the combo", () => {
  assert.equal(pointsForHit(0, 3), 300);
});

test("nextCombo grows when hits come close together and caps at 5", () => {
  assert.equal(nextCombo(1000, 2500, 1), 2);
  assert.equal(nextCombo(1000, 2500, 5), 5);
});

test("nextCombo resets when the hit comes too late or is the first one", () => {
  assert.equal(nextCombo(1000, 4000, 4), 1);
  assert.equal(nextCombo(undefined, 4000, 0), 1);
});

test("buildScoreShareText brags about the score", () => {
  const text = buildScoreShareText(1240);
  assert.match(text, /1\.240/);
  assert.match(text, /nieve/i);
});
