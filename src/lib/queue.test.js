import { test } from "node:test";
import assert from "node:assert/strict";
import { createSongQueue } from "./queue.js";

test("next picks a random song different from the current one", () => {
  const queue = createSongQueue(["a", "b"]);
  let last = queue.next();
  assert.ok(["a", "b"].includes(last));
  for (let i = 0; i < 20; i++) {
    const following = queue.next();
    assert.notEqual(following, last);
    last = following;
  }
});

test("previous walks back through the songs that were played", () => {
  const queue = createSongQueue(["a", "b", "c", "d"]);
  const played = [queue.next(), queue.next(), queue.next()];

  assert.equal(queue.previous(), played[1]);
  assert.equal(queue.previous(), played[0]);
  assert.equal(queue.current, played[0]);
});

test("previous stays on the first song when there is no history", () => {
  const queue = createSongQueue(["a", "b"]);
  const first = queue.next();
  assert.equal(queue.previous(), first);
  assert.equal(createSongQueue([]).next(), null);
});

test("a chosen song plays at once, and previous returns to the one before it", () => {
  const queue = createSongQueue(["a", "b", "c"]);
  const first = queue.next();
  const chosen = ["a", "b", "c"].find((song) => song !== first);

  assert.equal(queue.play(chosen), chosen);
  assert.equal(queue.current, chosen);
  assert.equal(queue.play(chosen), chosen);
  assert.equal(queue.previous(), first);
});
