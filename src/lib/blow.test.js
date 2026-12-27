import test from "node:test";
import assert from "node:assert/strict";
import { createBlowMeter, noisiness } from "./blow.js";
import { seeded } from "../themes/_folk-art.js";

const random = seeded(5);
const noise = (slope = 0) => Array.from({ length: 240 }, (_, i) => -Math.log(1 - random() * 0.999) / (i + 4) ** slope);
const notes = (every) => Array.from({ length: 240 }, (_, i) => (i % every === 0 ? 1 : i % every === 1 || i % every === every - 1 ? 0.2 : 0.0005));

test("noise is told from notes, also when it is mostly low", () => {
  for (const slope of [0, 1, 2]) assert.ok(noisiness(noise(slope)) > 0.45, `slope ${slope}`);
  for (const every of [5, 9, 20]) assert.ok(noisiness(notes(every)) < 0.3, `every ${every}`);
  assert.equal(noisiness([]), 0);
});

const run = (parts) => {
  const step = createBlowMeter();
  return parts.map(([level, noisy, ms]) => {
    let last = 0;
    for (let time = 0; time < ms; time += 40) last = step(level, noisy, 40);
    return last > 0;
  });
};

test("only a loud, long enough breath counts", () => {
  assert.deepEqual(run([[0.005, 0.55, 800], [0.3, 0.55, 80], [0.3, 0.55, 400], [0.005, 0.55, 400]]), [false, false, true, false]);
  assert.deepEqual(run([[0.02, 0.5, 2000]]), [false]);
});

test("loud music does not count, and blowing over it does", () => {
  assert.deepEqual(run([[0.08, 0.2, 3000], [0.4, 0.5, 400]]), [false, true]);
});

test("somebody who starts blowing at once is heard", () => {
  assert.deepEqual(run([[0.3, 0.55, 700]]), [true]);
});
