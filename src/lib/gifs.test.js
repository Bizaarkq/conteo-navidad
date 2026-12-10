import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMaxGifs, pickGif } from "./gifs.js";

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
