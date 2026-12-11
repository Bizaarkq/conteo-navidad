import { test } from "node:test";
import assert from "node:assert/strict";
import { addSnow, createPile, settle, shovel, total } from "./snowpile.js";

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);

test("addSnow spreads snow around the column, heaviest in the middle, keeping the amount", () => {
  const pile = createPile(9, 100);
  addSnow(pile, 4, 9);

  near(total(pile), 9);
  assert.ok(pile.heights[4] > pile.heights[3]);
  assert.ok(pile.heights[3] > pile.heights[2]);
  near(pile.heights[3], pile.heights[5]);
  assert.equal(pile.heights[0], 0);
});

test("addSnow never piles above the maximum height", () => {
  const pile = createPile(5, 10);
  for (let i = 0; i < 100; i++) addSnow(pile, 2, 9);
  assert.ok(Math.max(...pile.heights) <= 10);
});

test("addSnow at the edges does not lose the column index", () => {
  const pile = createPile(3, 100);
  addSnow(pile, 0, 9);
  addSnow(pile, 2, 9);
  assert.ok(pile.heights[0] > 0 && pile.heights[2] > 0);
});

test("settle slides snow off steep slopes without creating or losing snow", () => {
  const pile = createPile(5, 100);
  pile.heights[2] = 40;
  const before = total(pile);

  for (let i = 0; i < 200; i++) settle(pile, 4);

  near(total(pile), before);
  for (let i = 1; i < 5; i++) {
    assert.ok(Math.abs(pile.heights[i] - pile.heights[i - 1]) <= 4 + 1e-6);
  }
});

test("shovel clears the columns under the shovel down to its level and reports what it removed", () => {
  const pile = createPile(10, 100);
  pile.heights.fill(20);

  const removed = shovel(pile, 5, 2, 5);

  for (const i of [3, 4, 5, 6, 7]) assert.equal(pile.heights[i], 5);
  for (const i of [0, 1, 2, 8, 9]) assert.equal(pile.heights[i], 20);
  near(removed, 5 * 15);
});

test("shovel leaves snow that is already below its level alone", () => {
  const pile = createPile(3, 100);
  pile.heights.fill(2);
  assert.equal(shovel(pile, 1, 1, 5), 0);
  assert.deepEqual([...pile.heights], [2, 2, 2]);
});

test("settle slides snow off a raised edge onto the lower ground next to it", () => {
  const pile = createPile(4, 100);
  // Columns 0-1 sit on a roof 50px above the floor of columns 2-3.
  const base = [50, 50, 0, 0];
  pile.heights.set([10, 10, 0, 0]);

  for (let i = 0; i < 500; i++) settle(pile, 2, base);

  near(total(pile), 20);
  assert.ok(pile.heights[1] < 0.01, `edge kept ${pile.heights[1]}`);
  assert.ok(pile.heights[2] + pile.heights[3] > 9.9);
  assert.ok([...pile.heights].every((height) => height >= 0));
});

test("settle without a base keeps treating every column as the same ground", () => {
  const pile = createPile(2, 100);
  pile.heights.set([10, 0]);
  settle(pile, 2);
  near(pile.heights[0], 6);
  near(pile.heights[1], 4);
});
