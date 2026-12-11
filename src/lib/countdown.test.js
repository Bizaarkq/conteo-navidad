import { test } from "node:test";
import assert from "node:assert/strict";
import { getCountdown } from "./countdown.js";

test("getCountdown keeps the previous calculation before Christmas", () => {
  const now = new Date(2026, 11, 10, 12, 30, 15);
  assert.deepEqual(getCountdown(now), {
    days: 14,
    hours: 11,
    minutes: 29,
    seconds: 45,
    isChristmas: false,
  });
});

test("getCountdown keeps the previous behavior once Christmas has started", () => {
  const zero = { days: 0, hours: 0, minutes: 0, seconds: 0, isChristmas: true };
  assert.deepEqual(getCountdown(new Date(2026, 11, 25, 0, 0, 0)), zero);
  assert.deepEqual(getCountdown(new Date(2026, 11, 25, 18, 0, 0)), zero);
});
