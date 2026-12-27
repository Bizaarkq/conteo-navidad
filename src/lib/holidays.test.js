import test from "node:test";
import assert from "node:assert/strict";
import { HOLIDAYS, chooseHoliday, daysUntil, easter, isOver, nextStart, readyHolidays } from "./holidays.js";

const day = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()];
const find = (id) => HOLIDAYS.find((holiday) => holiday.id === id);
const only = (...ids) => HOLIDAYS.filter(({ id }) => ids.includes(id));

test("easter matches known years", () => {
  assert.deepEqual(day(easter(2024)), [2024, 3, 31]);
  assert.deepEqual(day(easter(2025)), [2025, 4, 20]);
  assert.deepEqual(day(easter(2027)), [2027, 3, 28]);
});

test("nextStart keeps a holiday until its last day ends and then moves to the next year", () => {
  assert.deepEqual(day(nextStart(find("navidad"), new Date(2026, 11, 25, 23, 59))), [2026, 12, 25]);
  assert.deepEqual(day(nextStart(find("navidad"), new Date(2026, 11, 26))), [2027, 12, 25]);
  assert.deepEqual(day(nextStart(find("ano-nuevo"), new Date(2026, 11, 27))), [2027, 1, 1]);
});

test("Semana Santa starts on Palm Sunday and lasts until Easter Sunday", () => {
  assert.deepEqual(day(nextStart(find("semana-santa"), new Date(2027, 0, 5))), [2027, 3, 21]);
  assert.deepEqual(day(nextStart(find("semana-santa"), new Date(2027, 2, 28, 20))), [2027, 3, 21]);
  assert.deepEqual(day(nextStart(find("semana-santa"), new Date(2027, 2, 29))), [2028, 4, 9]);
});

test("chooseHoliday shows the closest holiday", () => {
  const list = only("ano-nuevo", "navidad");
  assert.equal(chooseHoliday(new Date(2026, 11, 25, 12), "", list).id, "navidad");
  assert.equal(chooseHoliday(new Date(2026, 11, 26), "", list).id, "ano-nuevo");
  assert.equal(chooseHoliday(new Date(2027, 0, 1, 20), "", list).id, "ano-nuevo");
  assert.equal(chooseHoliday(new Date(2027, 0, 2), "", list).id, "navidad");
  assert.equal(chooseHoliday(new Date(2027, 0, 2)).id, readyHolidays().length > 2 ? "san-valentin" : "navidad");
});

test("chooseHoliday obeys ?fiesta= and ignores unknown or unfinished holidays", () => {
  const list = only("ano-nuevo", "navidad");
  assert.equal(chooseHoliday(new Date(2026, 11, 27), "?fiesta=navidad", list).id, "navidad");
  assert.equal(chooseHoliday(new Date(2026, 11, 27), "?fiesta=halloween", list).id, "ano-nuevo");
});

test("isOver is true once the last day of that occurrence has ended", () => {
  const start = new Date(2027, 0, 1);
  assert.equal(isOver(find("ano-nuevo"), start, new Date(2027, 0, 1, 23, 59)), false);
  assert.equal(isOver(find("ano-nuevo"), start, new Date(2027, 0, 2)), true);
});

test("daysUntil agrees with the countdown on screen", () => {
  assert.equal(daysUntil(find("ano-nuevo"), new Date(2026, 11, 27, 1, 40)), 4);
  assert.equal(daysUntil(find("ano-nuevo"), new Date(2026, 11, 31, 1)), 0);
  assert.equal(daysUntil(find("ano-nuevo"), new Date(2027, 0, 1, 12)), 0);
});

test("the gifs only dance at New Year and Christmas", () => {
  assert.deepEqual(HOLIDAYS.filter(({ gifs }) => gifs).map(({ id }) => id), ["ano-nuevo", "navidad"]);
});
