import test from "node:test";
import assert from "node:assert/strict";
import { unravelAt } from "./unravel.js";

test("the sweater unravels from the hem to the collar", () => {
  assert.equal(unravelAt(0, 1920, 1080).edge, 1080);
  assert.equal(unravelAt(1, 1920, 1080).edge, 0);
  let previous = Infinity;
  for (let progress = 0; progress <= 1; progress += 0.05) {
    const { edge } = unravelAt(progress, 1920, 1080);
    assert.ok(edge <= previous);
    previous = edge;
  }
});

test("the thread stays on screen and the ball of wool grows on the ground", () => {
  let previous = 0;
  for (let progress = 0; progress <= 1; progress += 0.01) {
    const { end, ball } = unravelAt(progress, 390, 844);
    assert.ok(end >= 0 && end <= 390);
    assert.ok(ball.radius >= previous && ball.x - ball.radius >= 0 && ball.x + ball.radius <= 390);
    assert.ok(Math.abs(ball.y + ball.radius - 844) < 1);
    previous = ball.radius;
  }
});
