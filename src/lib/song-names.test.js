import test from "node:test";
import assert from "node:assert/strict";
import { createSongNames } from "./song-names.js";

const answer = (title, author_name) => ({ ok: true, status: 200, json: async () => ({ title, author_name }) });

test("a song is asked for once and remembered", async () => {
  let asked = 0;
  const names = createSongNames(async () => (asked++, answer("Oye", "Lola - Topic")));
  assert.deepEqual(await names.of("a"), { title: "Oye", artist: "Lola" });
  assert.deepEqual(await names.of("a"), { title: "Oye", artist: "Lola" });
  assert.equal(asked, 1);
});

test("a song YouTube does not know has no name, and no connection is asked again", async () => {
  const unknown = createSongNames(async () => ({ ok: false, status: 404 }));
  assert.equal(await unknown.of("a"), null);

  let asked = 0;
  const offline = createSongNames(async () => {
    asked++;
    throw new TypeError("no connection");
  });
  assert.equal(await offline.of("a"), null);
  assert.equal(await offline.of("a"), null);
  assert.equal(asked, 2);
});

test("only a few songs are asked for at the same time", async () => {
  let open = 0;
  let most = 0;
  const names = createSongNames(async () => {
    most = Math.max(most, ++open);
    await new Promise((resolve) => setTimeout(resolve, 1));
    open--;
    return answer("x", "y");
  }, 4);
  await Promise.all(Array.from({ length: 20 }, (_, i) => names.of(String(i))));
  assert.equal(most, 4);
});
