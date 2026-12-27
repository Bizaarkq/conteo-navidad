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
  assert.match(text, /esperas Navidad\?/);
  assert.match(buildScoreShareText(10, "Año Nuevo"), /esperas Año Nuevo\?/);
});

test("a round keeps going during its 30 seconds", () => {
  assert.equal(roundEndReason({ startedAt: 0, now: 29_900 }), null);
});

test("a round ends after exactly 30 seconds", () => {
  assert.equal(roundEndReason({ startedAt: 0, now: 30_000 }), "time");
});

test("secondsLeft counts down the 30 seconds of a round", () => {
  assert.equal(secondsLeft(0, 0), 30);
  assert.equal(secondsLeft(0, 12_300), 18);
  assert.equal(secondsLeft(0, 45_000), 0);
});
