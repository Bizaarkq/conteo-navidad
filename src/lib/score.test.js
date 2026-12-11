import { test } from "node:test";
import assert from "node:assert/strict";
import { buildScoreShareText, nextCombo, pointsForHit, roundEndReason, secondsLeft } from "./score.js";

test("pointsForHit gives the gif's own value times the combo", () => {
  assert.equal(pointsForHit(25, 1), 25);
  assert.equal(pointsForHit(100, 3), 300);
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

const round = { startedAt: 0, lastThrowAt: 0 };

test("a round keeps going while snowballs are being thrown within its 30 seconds", () => {
  assert.equal(roundEndReason({ ...round, lastThrowAt: 9_000, now: 12_000 }), null);
});

test("a round ends after 30 seconds", () => {
  assert.equal(roundEndReason({ ...round, lastThrowAt: 29_500, now: 30_000 }), "time");
});

test("a round ends when nobody throws a snowball for 5 seconds", () => {
  assert.equal(roundEndReason({ ...round, lastThrowAt: 10_000, now: 15_000 }), "idle");
  assert.equal(roundEndReason({ ...round, lastThrowAt: 10_000, now: 14_900 }), null);
});

test("secondsLeft counts down the 30 seconds of a round", () => {
  assert.equal(secondsLeft(0, 0), 30);
  assert.equal(secondsLeft(0, 12_300), 18);
  assert.equal(secondsLeft(0, 45_000), 0);
});
