import { test } from "node:test";
import assert from "node:assert/strict";
import { visibleDots } from "./ornament.js";

const band = { cx: 148, radius: 115, edgeY: 182, frontY: 200, dotRadius: 15 };

test("at rest the front dot sits in the middle of the band at full width", () => {
  const dots = visibleDots(0, 10, band);
  const front = dots.find((dot) => Math.abs(dot.x - band.cx) < 1e-6);
  assert.ok(front, "no dot in front");
  assert.equal(front.rx, band.dotRadius);
  assert.equal(front.y, band.frontY);
});

test("dots on the back of the ball are not drawn", () => {
  for (const angle of [0, 0.3, 1.2, 2.5]) {
    const dots = visibleDots(angle, 10, band);
    assert.ok(dots.length <= 5, `${dots.length} dots visible`);
    for (const dot of dots) {
      assert.ok(dot.x >= band.cx - band.radius && dot.x <= band.cx + band.radius);
      assert.ok(dot.rx > 0 && dot.rx <= band.dotRadius);
    }
  }
});

test("dots get thinner and rise towards the edges of the ball", () => {
  const dots = visibleDots(0, 10, band).sort((a, b) => a.x - b.x);
  const middle = dots.find((dot) => Math.abs(dot.x - band.cx) < 1e-6);
  const edge = dots[0];
  assert.ok(edge.rx < middle.rx);
  assert.ok(edge.y < middle.y);
});

test("turning by one dot spacing looks exactly the same: a full turn is seamless", () => {
  const spacing = (Math.PI * 2) / 10;
  const round = (dots) => dots.map((dot) => [dot.x.toFixed(6), dot.rx.toFixed(6)]).sort().join();
  assert.equal(round(visibleDots(0.2, 10, band)), round(visibleDots(0.2 + spacing, 10, band)));
});
