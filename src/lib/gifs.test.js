import { test } from "node:test";
import assert from "node:assert/strict";
import { computeMaxGifs, gifSizeRange, lifetimeRange, pickGif, pickPool, placeGif, spawnDelayRange } from "./gifs.js";

test("computeMaxGifs scales with the viewport and stays within bounds", () => {
  assert.equal(computeMaxGifs(375, 667, 10), 4); // small phone
  assert.equal(computeMaxGifs(390, 844, 10), 5); // phone
  assert.equal(computeMaxGifs(1920, 1080, 10), 5); // desktop: capped at five
  assert.equal(computeMaxGifs(320, 480, 10), 3); // tiny screen still gets a few
  assert.equal(computeMaxGifs(1920, 1080, 3), 3); // never more than available
});

test("computeMaxGifs shows at most two gifs in compact mode", () => {
  assert.equal(computeMaxGifs(1920, 1080, 10, true), 2);
  assert.equal(computeMaxGifs(320, 480, 10, true), 2);
  assert.equal(computeMaxGifs(1920, 1080, 1, true), 1);
});

const table = [
  { src: "common", weight: 10 },
  { src: "rare", weight: 1 },
];

test("pickGif follows each gif's weight", () => {
  // The random number picks a point along the summed weights (0..11).
  assert.equal(pickGif(table, new Set(), () => 0).src, "common");
  assert.equal(pickGif(table, new Set(), () => 9.9 / 11).src, "common");
  assert.equal(pickGif(table, new Set(), () => 10.5 / 11).src, "rare");
});

test("pickGif makes a rare gif come out less often than a common one", () => {
  let rare = 0;
  for (let i = 0; i < 2000; i++) if (pickGif(table, new Set()).src === "rare") rare++;
  assert.ok(rare > 60 && rare < 320, `${rare} rare picks out of 2000`);
});

test("pickGif avoids gifs already on screen when possible", () => {
  for (let i = 0; i < 50; i++) {
    assert.equal(pickGif(table, new Set(["common"])).src, "rare");
  }
  assert.ok(table.includes(pickGif(table, new Set(["common", "rare"]))));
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

const overlaps = (a, b) => a.x < b.right && a.x + a.size > b.left && a.y < b.bottom && a.y + a.size > b.top;

test("placeGif keeps the gif inside the screen", () => {
  for (let i = 0; i < 200; i++) {
    const { x, y } = placeGif({ size: 96, width: 390, height: 844, blocked: [] });
    assert.ok(x >= 0 && x + 96 <= 390 && y >= 0 && y + 96 <= 844, `${x},${y}`);
  }
});

test("placeGif never puts a gif behind the music player", () => {
  const dock = { left: 0, right: 390, top: 600, bottom: 844 };
  for (let i = 0; i < 300; i++) {
    const spot = placeGif({ size: 96, width: 390, height: 844, blocked: [dock] });
    assert.ok(!overlaps({ ...spot, size: 96 }, dock), `${spot.x},${spot.y} overlaps the player`);
  }
});

test("placeGif still uses the free sides next to a narrow player", () => {
  const dock = { left: 440, right: 1000, top: 600, bottom: 900 };
  let besideIt = 0;
  for (let i = 0; i < 300; i++) {
    const spot = placeGif({ size: 150, width: 1440, height: 900, blocked: [dock] });
    assert.ok(!overlaps({ ...spot, size: 150 }, dock));
    if (spot.y + 150 > 600) besideIt++;
  }
  assert.ok(besideIt > 0, "no gif ever used the space beside the player");
});

test("gifSizeRange is smaller on phones than on desktop", () => {
  assert.deepEqual(gifSizeRange(390), [80, 112]);
  assert.deepEqual(gifSizeRange(767), [80, 112]);
  assert.deepEqual(gifSizeRange(768), [120, 170]);
  assert.deepEqual(gifSizeRange(1440), [120, 170]);
});

test("placeGif keeps five gifs apart on a phone", () => {
  const dock = { left: 0, right: 390, top: 618, bottom: 844 };
  for (let round = 0; round < 50; round++) {
    const placed = [];
    for (let i = 0; i < 5; i++) {
      const size = 112;
      const spot = placeGif({ size, width: 390, height: 844, blocked: [dock, ...placed] });
      assert.ok(spot, "no room for five gifs");
      for (const other of placed) assert.ok(!overlaps({ ...spot, size }, other), "two gifs overlap");
      placed.push({ left: spot.x, right: spot.x + size, top: spot.y, bottom: spot.y + size });
    }
  }
});

test("placeGif gives up instead of overlapping when there is no room", () => {
  const everything = { left: 0, right: 390, top: 0, bottom: 844 };
  assert.equal(placeGif({ size: 96, width: 390, height: 844, blocked: [everything] }), null);
});

test("pickPool draws different gifs, and all of them when there are not enough", () => {
  const items = ["a", "b", "c", "d"].map((src) => ({ src, weight: 1 }));
  const pool = pickPool(items, 3);
  assert.equal(pool.length, 3);
  assert.equal(new Set(pool.map((item) => item.src)).size, 3);
  assert.equal(pickPool(items, 9).length, 4);
});

test("pickPool favours the heavier gifs", () => {
  const items = [{ src: "rare", weight: 1 }, { src: "common", weight: 9 }];
  assert.equal(pickPool(items, 1, () => 0.5)[0].src, "common");
  assert.equal(pickPool(items, 1, () => 0.05)[0].src, "rare");
});
