import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCalendar, dayKey } from "./calendar.js";

const calendar = buildCalendar(new Date(2026, 11, 27, 2, 30), 400);

test("each day says how much is left, with the same number as the page", () => {
  assert.deepEqual(calendar["2026-12-27"], { id: "ano-nuevo", days: 4, text: "Faltan 4 días para Año Nuevo 🎆" });
  assert.equal(calendar["2026-12-30"].text, "Falta 1 día para Año Nuevo 🎆");
  assert.deepEqual(calendar["2026-12-31"], { id: "ano-nuevo", days: 0, text: "¡Mañana es Año Nuevo! 🎆" });
  assert.deepEqual(calendar["2027-01-01"], { id: "ano-nuevo", days: 0, text: "¡Hoy es Año Nuevo! 🎆" });
  assert.equal(calendar["2027-01-02"].id, "san-valentin");
});

test("the articles contract and long holidays last every day", () => {
  assert.match(calendar["2027-05-10"].text, /^¡Hoy es el Día de la Madre!/);
  assert.equal(calendar["2027-03-21"].text, "¡Hoy es Semana Santa! 🕊️");
  assert.equal(calendar["2027-03-28"].text, "¡Hoy es Semana Santa! 🕊️");
  assert.equal(calendar["2027-08-06"].text, "¡Hoy son las Fiestas Agostinas! 🎡");
});

test("it covers the days asked for, without gaps", () => {
  assert.equal(Object.keys(calendar).length, 400);
  assert.equal(dayKey(new Date(2027, 0, 5)), "2027-01-05");
});
