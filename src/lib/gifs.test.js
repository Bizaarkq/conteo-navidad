import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMaxGifs, lifetimeRange, pickGif, spawnDelayRange } from "./gifs.js";

test("computeMaxGifs scales with the viewport and stays within bounds", () => {
  assert.equal(computeMaxGifs(375, 667, 10), 2); // small phone
  assert.equal(computeMaxGifs(1920, 1080, 10), 6); // desktop
  assert.equal(computeMaxGifs(5000, 3000, 10), 8); // capped
  assert.equal(computeMaxGifs(1920, 1080, 3), 3); // never more than available
});

test("pickGif avoids gifs already on screen when possible", () => {
  const all = ["a", "b", "c"];
  for (let i = 0; i < 50; i++) {
    assert.equal(pickGif(all, new Set(["a", "b"])), "c");
  }
  assert.ok(all.includes(pickGif(all, new Set(all))));
});

test("spawnDelayRange keeps the usual pace when nobody is throwing snowballs", () => {
  assert.deepEqual(spawnDelayRange(0), [700, 1800]);
});

test("spawnDelayRange gets faster the more gifs were hit recently", () => {
  let previous = spawnDelayRange(0);
  for (const hits of [1, 2, 4, 8]) {
    const range = spawnDelayRange(hits);
    assert.ok(range[0] < previous[0] && range[1] < previous[1], `${hits} hits is not faster`);
    assert.ok(range[0] < range[1]);
    previous = range;
  }
});

test("spawnDelayRange never spawns faster than a sane minimum", () => {
  const [min, max] = spawnDelayRange(1000);
  assert.ok(min >= 150, `min ${min}`);
  assert.ok(max >= 300, `max ${max}`);
});

test("lifetimeRange keeps gifs on screen for the usual time with no recent hits", () => {
  assert.deepEqual(lifetimeRange(0), [4000, 7000]);
});

test("lifetimeRange makes gifs leave sooner the more were hit recently", () => {
  let previous = lifetimeRange(0);
  for (const hits of [1, 2, 4, 8]) {
    const range = lifetimeRange(hits);
    assert.ok(range[0] < previous[0] && range[1] < previous[1], `${hits} hits does not leave sooner`);
    previous = range;
  }
});

test("lifetimeRange always leaves enough time to aim", () => {
  const [min, max] = lifetimeRange(1000);
  assert.ok(min >= 1200, `min ${min}`);
  assert.ok(max >= 2000, `max ${max}`);
});
