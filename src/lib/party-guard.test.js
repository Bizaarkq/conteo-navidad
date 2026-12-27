import assert from "node:assert/strict";
import { test } from "node:test";
import { createPartyGuard, LITE_MS } from "./party-guard.js";

const memory = () => {
  const data = new Map();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: (key) => data.delete(key) };
};

test("a party that never ended makes the next visits lighter, for a week", () => {
  const storage = memory();
  const first = createPartyGuard(storage, 1000);
  assert.equal(first.lite, false);
  first.begin();
  assert.equal(createPartyGuard(storage, 2000).lite, true);
  assert.equal(createPartyGuard(storage, 2000 + LITE_MS - 1).lite, true);
  assert.equal(createPartyGuard(storage, 2000 + LITE_MS + 1).lite, false);
});

test("a party that ended well changes nothing", () => {
  const storage = memory();
  const guard = createPartyGuard(storage, 1000);
  guard.begin();
  guard.end();
  assert.equal(createPartyGuard(storage, 2000).lite, false);
});

test("without storage it does nothing", () => {
  const broken = { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); }, removeItem() { throw new Error("denied"); } };
  const guard = createPartyGuard(broken, 1000);
  guard.begin();
  guard.end();
  assert.equal(guard.lite, false);
});
