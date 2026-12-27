import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";

// THEME=<id> checks a single theme, for example while the others are being drawn.
const ids = readdirSync("src/themes")
  .filter((file) => file.endsWith(".js") && !file.startsWith("_"))
  .map((file) => file.replace(".js", ""))
  .filter((id) => !process.env.THEME || id === process.env.THEME);

/** A canvas context that accepts any drawing and refuses what is too slow on a TV. */
const fakeContext = () => {
  const banned = ["filter", "shadowBlur"];
  return new Proxy({}, {
    get: (target, key) => (key in target ? target[key] : () => ({ addColorStop() {}, width: 10 })),
    set: (target, key, value) => {
      assert.ok(!banned.includes(key), `${String(key)} is too slow on a TV`);
      target[key] = value;
      return true;
    },
  });
};
const isRange = ([min, max]) => min >= 0 && max >= min;

for (const id of ids) {
  test(`theme ${id} follows the contract`, async () => {
    const { default: theme } = await import(`../themes/${id}.js`);
    assert.equal(theme.id, id);
    assert.match(theme.background, /^#[0-9a-f]{6}$/i);
    assert.ok(theme.font.family && theme.font.google);
    for (const key of ["number", "numberShadow", "text", "outline", "accent"]) assert.ok(theme.colors[key], key);
    assert.equal(theme.lights.length, 4);
    for (const light of theme.lights) assert.match(light, /^\d+, ?\d+, ?\d+$/);

    for (const [w, h] of theme.pixelated ? [[480, 270], [130, 282]] : [[1920, 1080], [390, 844]]) theme.paintScene(fakeContext(), w, h);
    for (const time of [0, 0.4, 7.3, 3600]) theme.object.paint(fakeContext(), time);
    assert.ok(theme.object.fps >= 8 && theme.object.fps <= 20);

    const { sprites, density, speed, sway, pile } = theme.particles;
    assert.ok(sprites.length >= 3 && sprites.length <= 8);
    sprites.forEach((sprite) => sprite.paint(fakeContext()));
    assert.ok(density > 0 && density <= 1.5 && isRange(speed) && isRange(sway) && pile.length >= 2);

    for (let frame = 0; frame < theme.flyer.frames; frame++) theme.flyer.paint(fakeContext(), frame);
    assert.ok(theme.flyer.frames <= 8);
    assert.ok(theme.gift.label && theme.gift.burst.length >= 2 && theme.gift.width > 0 && theme.gift.height > 0);
    theme.gift.paint(fakeContext());
    if (theme.secret) {
      for (const [w, h] of [[1920, 1080], [390, 844]]) {
        const { x, y, size, visible } = theme.secret(w, h);
        assert.ok(x >= 0 && x + size <= w && y >= 0 && y + visible <= h, "the record is on screen");
        assert.ok(size >= 48 && visible >= 44 && visible < size, "the record can be pressed and is half hidden");
      }
    }
    if (theme.thread) {
      for (const [w, h] of [[1920, 1080], [390, 844]]) {
        const { x, y, size } = theme.thread(w, h);
        assert.ok(size >= 44 && x >= 0 && x + size <= w && y >= 0 && y + size <= h, "the thread can be pulled");
      }
    }
    if (theme.createEffects) assert.ok(theme.pixelated, "effects are only for pixelated themes");
  });
}

const { SCENES } = await import("../events/scenes.js");
const { BALLS, CONFETTI, GIFTS } = await import("../events/pieces.js");
const { OPTIONS, TYPES } = await import("../events/options.js");

test("the pieces of the personal dates follow the contract", () => {
  for (const [id, scene] of Object.entries(SCENES)) {
    assert.match(scene.background, /^#[0-9a-f]{6}$/i, id);
    assert.equal(scene.lights.length, 4);
    for (const key of ["number", "numberShadow", "text", "outline", "accent"]) assert.ok(scene.colors[key], key);
    for (const [w, h] of [[1920, 1080], [390, 844]]) scene.paintScene(fakeContext(), w, h);
    for (let frame = 0; frame < (scene.flyer?.frames ?? 0); frame++) scene.flyer.paint(fakeContext(), frame);
  }
  for (const ball of Object.values(BALLS)) for (const time of [0, 7.3, 3600]) ball.paint(fakeContext(), time);
  for (const { sprites, pile } of Object.values(CONFETTI)) {
    assert.ok(sprites.length >= 3 && sprites.length <= 8 && pile.length >= 2);
    sprites.forEach((sprite) => sprite.paint(fakeContext()));
  }
  for (const gift of Object.values(GIFTS)) gift.paint(fakeContext());
});

test("every option of the personal dates exists, and every type uses them", () => {
  const own = { scene: SCENES, ball: BALLS, confetti: CONFETTI, gift: GIFTS };
  for (const [kind, options] of Object.entries(OPTIONS)) {
    for (const { id, from } of options) assert.ok(from ? ids.includes(from) || process.env.THEME : own[kind][id], `${kind} ${id}`);
    for (const type of TYPES) assert.ok(options.some(({ id }) => id === type[kind]), `${type.id} ${kind}`);
  }
});
