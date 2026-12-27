import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HOLIDAYS } from "./holidays.js";
import { parseMusic, parsePlaylistIds, parseSongIds, pickRandom, readShared } from "./youtube.js";

test("parseSongIds accepts bare ids and every common YouTube link format", () => {
  const raw = [
    "dQw4w9WgXcQ",
    "https://www.youtube.com/watch?v=aaaaaaaaaaa&t=42s",
    "https://youtu.be/bbbbbbbbbbb?si=xyz",
    "https://youtube.com/shorts/ccccccccccc",
    "https://www.youtube.com/embed/ddddddddddd",
    "https://music.youtube.com/watch?v=eeeeeeeeeee&list=RD",
    "https://m.youtube.com/watch?feature=share&v=f-f_fffffff",
  ].join("\n");

  assert.deepEqual(parseSongIds(raw), [
    "dQw4w9WgXcQ",
    "aaaaaaaaaaa",
    "bbbbbbbbbbb",
    "ccccccccccc",
    "ddddddddddd",
    "eeeeeeeeeee",
    "f-f_fffffff",
  ]);
});

test("parseSongIds ignores blank lines, # comments, invalid lines and duplicates", () => {
  const raw = "# my playlist\r\n\r\n  dQw4w9WgXcQ  \r\nnot a link\r\nhttps://example.com/watch?v=aaaaaaaaaaa\r\nhttps://youtu.be/dQw4w9WgXcQ\r\n";
  assert.deepEqual(parseSongIds(raw), ["dQw4w9WgXcQ"]);
});

test("parseSongIds returns an empty list for empty input", () => {
  assert.deepEqual(parseSongIds(""), []);
});

test("pickRandom never repeats the previous item when there is a choice", () => {
  const items = ["a", "b"];
  for (let i = 0; i < 50; i++) {
    assert.equal(pickRandom(items, "a"), "b");
  }
  assert.equal(pickRandom(["only"], "only"), "only");
  assert.equal(pickRandom([], null), null);
});

test("parsePlaylistIds reads playlist links from YouTube and YouTube Music", () => {
  const raw = [
    "# playlists",
    "https://music.youtube.com/playlist?list=PLBSE21827cfA&si=d82PAAt3PzN3ByuD&drli=1",
    "https://www.youtube.com/playlist?list=PL0123456789abcdefghijklmnopqrstuv",
    "https://music.youtube.com/playlist?list=PLBSE21827cfA",
    "https://www.youtube.com/watch?v=aaaaaaaaaaa&list=RDaaaaaaaaaaa",
    "https://example.com/playlist?list=PLnotyoutube123",
    "dQw4w9WgXcQ",
  ].join("\n");

  assert.deepEqual(parsePlaylistIds(raw), ["PLBSE21827cfA", "PL0123456789abcdefghijklmnopqrstuv"]);
});

test("parseSongIds ignores playlist links", () => {
  assert.deepEqual(parseSongIds("https://music.youtube.com/playlist?list=PLBSE21827cfA"), []);
});

test("parseMusic splits the list by holiday and drops the empty ones", () => {
  const raw = "# intro\nhttps://music.youtube.com/playlist?list=PLBSE21827cfA\n[halloween]\n# Thriller\ndQw4w9WgXcQ\n[navidad]\n";
  assert.deepEqual(parseMusic(raw), {
    default: { songs: [], playlists: ["PLBSE21827cfA"] },
    halloween: { songs: ["dQw4w9WgXcQ"], playlists: [] },
  });
});

test("the songs list only names real holidays, and keeps the shared playlist", () => {
  const music = parseMusic(readFileSync("src/data/songs.txt", "utf8"));
  assert.equal(music.default.playlists.length, 1);
  const ids = HOLIDAYS.map(({ id }) => id);
  for (const [id, { songs, playlists }] of Object.entries(music)) {
    if (id === "default") continue;
    assert.ok(ids.includes(id), id);
    assert.ok(playlists.length > 0 || songs.length >= 5, `${id} has too few songs`);
  }
});

test("readShared finds the link inside what people paste", () => {
  assert.deepEqual(readShared("Mira esto: https://youtu.be/bbbbbbbbbbb?si=xyz 🎶"), { song: "bbbbbbbbbbb" });
  assert.deepEqual(readShared("youtube.com/watch?v=aaaaaaaaaaa&list=RDaaaa"), { song: "aaaaaaaaaaa" });
  assert.deepEqual(readShared("https://music.youtube.com/playlist?list=PLBSE21827cfA"), { playlist: "PLBSE21827cfA" });
  for (const link of ["music.youtube.com/playlist?list=PLBSE21827cfA&si=x", "https://music.youtube.com/browse/VLPLBSE21827cfA", "https://music.youtube.com/watch?list=PLBSE21827cfA"]) {
    assert.deepEqual(readShared(link), { playlist: "PLBSE21827cfA" }, link);
  }
  // Eleven letters are a search, not a video id.
  for (const text of ["", "reggaetones", "la bala los hermanos flores", "https://example.com/watch?v=aaaaaaaaaaa"]) assert.equal(readShared(text), null, text);
});
