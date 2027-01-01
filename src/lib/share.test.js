import { test } from "node:test";
import assert from "node:assert/strict";
import { buildShareText } from "./share.js";

const at = (days, extra = {}) => ({ days, hours: 3, minutes: 0, seconds: 0, arrived: false, ...extra });

test("buildShareText mentions the days left and uses singular for one day", () => {
  assert.match(buildShareText(at(14)), /Faltan 14 días para Navidad/);
  assert.match(buildShareText(at(1)), /Falta 1 día para Navidad/);
});

test("buildShareText talks about hours on Christmas Eve", () => {
  assert.match(buildShareText(at(0)), /Faltan 3 horas para Navidad/);
  assert.match(buildShareText(at(0, { hours: 1 })), /Falta 1 hora para Navidad/);
});

test("buildShareText has a Christmas variant", () => {
  assert.match(buildShareText({ days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true }), /Feliz Navidad/);
});

test("buildShareText always adds a satirical punchline", () => {
  for (const days of [0, 1, 3, 7, 20, 100, 300]) {
    const text = buildShareText(at(days));
    assert.ok(text.split("\n").length >= 2, `missing punchline for ${days} days`);
  }
});

test("getPunchline returns the same satirical line the share text uses", async () => {
  const { getPunchline } = await import("./share.js");
  assert.equal(getPunchline(at(14)), "Y yo todavía esperando el aguinaldo. 💸");
  assert.equal(getPunchline(at(0)), "El tío ya está calentando la garganta para el karaoke. 🎤");
  assert.equal(getPunchline({ days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true }), "Ya puedes dejar de fingir que te cae bien tu cuñado.");
  assert.ok(buildShareText(at(14)).endsWith(getPunchline(at(14))));
});

test("in the last hour the message counts minutes, and then seconds", () => {
  const left = { days: 0, hours: 0, minutes: 0, seconds: 30, arrived: false };
  assert.match(buildShareText({ ...left, minutes: 12 }), /^Faltan 12 minutos para Navidad 🎅\n/);
  assert.match(buildShareText(left), /^Faltan 30 segundos para Navidad 🎅\n/);
});
