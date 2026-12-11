import { test } from "node:test";
import assert from "node:assert/strict";
import { freeSpot, laneLayout } from "./gallery.js";

test("laneLayout splits the free space into equal lanes, top to bottom", () => {
  assert.deepEqual(laneLayout(200, 590, 3), [
    { top: 200, height: 130 },
    { top: 330, height: 130 },
    { top: 460, height: 130 },
  ]);
});

test("freeSpot places a target inside an empty lane", () => {
  for (let i = 0; i < 100; i++) {
    const x = freeSpot([], 390, 90, 12);
    assert.ok(x >= 0 && x + 90 <= 390, `x ${x}`);
  }
});

test("freeSpot never overlaps the targets already in the lane", () => {
  const occupied = [{ x: 0, size: 100 }, { x: 250, size: 100 }];
  for (let i = 0; i < 200; i++) {
    const x = freeSpot(occupied, 390, 80, 12);
    if (x === null) continue;
    for (const other of occupied) {
      assert.ok(x + 80 + 12 <= other.x || x >= other.x + other.size + 12, `x ${x} overlaps ${other.x}`);
    }
  }
});

test("freeSpot gives up when the lane has no room left", () => {
  assert.equal(freeSpot([{ x: 0, size: 180 }, { x: 200, size: 190 }], 390, 80, 12), null);
});

test("freeSpot finds the only gap that fits", () => {
  // Free space is 120..260 once the 12px gaps are kept.
  assert.ok([0, 0.5, 0.99].every((r) => {
    const x = freeSpot([{ x: 0, size: 108 }, { x: 272, size: 118 }], 390, 100, 12, () => r);
    return x >= 120 && x + 100 <= 260;
  }));
});
