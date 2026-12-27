import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

test("every gif has its compact strip (npm run strips)", () => {
  const strips = JSON.parse(readFileSync("src/data/strips.json", "utf8"));
  const gifs = readdirSync("public/assets/gifs").sort();
  assert.deepEqual(Object.keys(strips).sort(), gifs);
  for (const file of gifs) {
    assert.ok(existsSync(`public/assets/strips/${file}`), file);
    assert.ok(strips[file] >= 1 && strips[file] <= 20, file);
  }
});
