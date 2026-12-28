import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { contrast, panelColors } from "./palette.js";
import { SCENES } from "../events/scenes.js";

test("contrast follows the WCAG formula", () => {
  assert.equal(contrast("#ffffff", "#000000"), 21);
  assert.ok(Math.abs(contrast("#777777", "#ffffff") - 4.48) < 0.01);
  assert.equal(contrast("#fff", "#ffffff"), 1);
});

const themes = Object.entries(SCENES).map(([id, { colors }]) => [id, colors]);
for (const file of readdirSync("src/themes").filter((name) => name.endsWith(".js") && !name.startsWith("_"))) {
  themes.push([file, (await import(`../themes/${file}`)).default.colors]);
}

for (const [id, colors] of themes) {
  test(`the panels of ${id} can be read`, () => {
    const { sheet, raised, chosen, edge, muted, action, onAction } = panelColors(colors);
    for (const surface of [sheet, raised, chosen]) assert.ok(contrast("#fff", surface) >= 4.5, `white on ${surface}`);
    for (const surface of [sheet, raised]) {
      assert.ok(contrast(muted, surface) >= 4.5, `muted on ${surface}`);
      assert.ok(contrast(edge, surface) >= 3, `edge on ${surface}`);
      assert.ok(contrast(action, surface) >= 4.5, `accent on ${surface}`);
    }
    assert.ok(contrast(onAction, action) >= 4.5, "text of the main button");
    assert.ok(contrast(colors.text, colors.outline) >= 4.5, "countdown on its own outline");
  });
}
