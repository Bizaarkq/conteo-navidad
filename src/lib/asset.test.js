import { test } from "node:test";
import assert from "node:assert/strict";
import { joinBase } from "./asset.js";

test("joinBase joins the base url and a path with exactly one slash", () => {
  assert.equal(joinBase("/conteo-navidad", "/assets/gifs/a.webp"), "/conteo-navidad/assets/gifs/a.webp");
  assert.equal(joinBase("/conteo-navidad/", "assets/gifs/a.webp"), "/conteo-navidad/assets/gifs/a.webp");
  assert.equal(joinBase("/conteo-navidad/", "/assets/gifs/a.webp"), "/conteo-navidad/assets/gifs/a.webp");
  assert.equal(joinBase("/", "/assets/gifs/a.webp"), "/assets/gifs/a.webp");
  assert.equal(joinBase("", "assets/gifs/a.webp"), "/assets/gifs/a.webp");
});
