import { test } from "node:test";
import assert from "node:assert/strict";
import { getCountdown, splitCountdown } from "./countdown.js";

test("getCountdown keeps the previous calculation before Christmas", () => {
  const now = new Date(2026, 11, 10, 12, 30, 15);
  assert.deepEqual(getCountdown(now), {
    days: 14,
    hours: 11,
    minutes: 29,
    seconds: 45,
    arrived: false,
  });
});

test("getCountdown keeps the previous behavior once Christmas has started", () => {
  const zero = { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  assert.deepEqual(getCountdown(new Date(2026, 11, 25, 0, 0, 0)), zero);
  assert.deepEqual(getCountdown(new Date(2026, 11, 25, 18, 0, 0)), zero);
});

test("getCountdown counts to any date, across years", () => {
  const left = getCountdown(new Date(2026, 11, 27, 23, 59, 50), new Date(2027, 0, 1));
  assert.deepEqual(left, { days: 4, hours: 0, minutes: 0, seconds: 10, arrived: false });
  assert.equal(getCountdown(new Date(2027, 0, 1), new Date(2027, 0, 1)).arrived, true);
});

test("the biggest unit that is not zero is the big number, and the rest goes to the clock", () => {
  const shown = (time) => {
    const { hero, clock } = splitCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, ...time });
    return [`${hero.value} ${hero.label}`, ...clock.map(({ value, name }) => `${value} ${name}`)];
  };
  assert.deepEqual(shown({ days: 2, minutes: 5 }), ["2 días", "0 horas", "5 minutos", "0 segundos"]);
  assert.deepEqual(shown({ hours: 1, seconds: 9 }), ["1 hora", "0 minutos", "9 segundos"]);
  assert.deepEqual(shown({ minutes: 24, seconds: 3 }), ["24 minutos", "3 segundos"]);
  assert.deepEqual(shown({ minutes: 1 }), ["1 minuto", "0 segundos"]);
  assert.deepEqual(shown({ seconds: 42 }), ["42 segundos"]);
  assert.deepEqual(shown({ seconds: 1 }), ["1 segundo"]);
  assert.deepEqual(shown({}), ["0 segundos"]);
});
