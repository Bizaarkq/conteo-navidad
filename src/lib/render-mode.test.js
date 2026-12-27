import test from "node:test";
import assert from "node:assert/strict";
import { createFrameMonitor, frameSeconds, initialMode, isTv } from "./render-mode.js";

const LG = "Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36 WebAppManager";
const SAMSUNG = "Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/6.0 TV Safari/537.36";
const DESKTOP = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

test("isTv recognises TV browsers only", () => {
  assert.equal(isTv(LG), true);
  assert.equal(isTv(SAMSUNG), true);
  assert.equal(isTv(DESKTOP), false);
  assert.equal(isTv(IPHONE), false);
});

test("initialMode is compact on TVs even when they report plenty of resources", () => {
  assert.equal(initialMode({ userAgent: LG, memory: 8, cores: 8 }), "compact");
});

test("initialMode is compact with little memory or few cores", () => {
  assert.equal(initialMode({ userAgent: DESKTOP, memory: 2, cores: 8 }), "compact");
  assert.equal(initialMode({ userAgent: DESKTOP, memory: 8, cores: 2 }), "compact");
});

test("initialMode is normal on capable devices and when the browser reports nothing", () => {
  assert.equal(initialMode({ userAgent: DESKTOP, memory: 8, cores: 8 }), "normal");
  assert.equal(initialMode({ userAgent: IPHONE }), "normal");
});

test("initialMode obeys ?mode= and ignores unknown values", () => {
  assert.equal(initialMode({ userAgent: LG, search: "?mode=normal" }), "normal");
  assert.equal(initialMode({ userAgent: DESKTOP, search: "?mode=compact" }), "compact");
  assert.equal(initialMode({ userAgent: DESKTOP, search: "?mode=other" }), "normal");
});

/** Feeds frames at a steady pace; returns whether the monitor ever reported a slow device. */
const run = (monitor, fps, from, seconds) => {
  let slow = false;
  for (let time = from; time <= from + seconds * 1000; time += 1000 / fps) slow = monitor(time) || slow;
  return slow;
};

test("frame monitor reports sustained slowness", () => {
  assert.equal(run(createFrameMonitor(), 12, 0, 10), true);
});

test("frame monitor accepts 60 fps and the 30 fps of battery savers", () => {
  assert.equal(run(createFrameMonitor(), 60, 0, 20), false);
  assert.equal(run(createFrameMonitor(), 30, 0, 20), false);
});

test("frame monitor forgives a slow page load and a short stutter", () => {
  const loading = createFrameMonitor();
  assert.equal(run(loading, 10, 0, 1.5), false);
  assert.equal(run(loading, 60, 1600, 10), false);

  const stutter = createFrameMonitor();
  assert.equal(run(stutter, 60, 0, 6), false);
  assert.equal(run(stutter, 10, 6100, 1.5), false);
  assert.equal(run(stutter, 60, 7700, 10), false);
});

test("frame monitor ignores the time spent in a hidden tab", () => {
  const monitor = createFrameMonitor();
  assert.equal(run(monitor, 60, 0, 6), false);
  assert.equal(run(monitor, 60, 60_000, 6), false);
});

test("frameSeconds keeps the real speed when frames are slow", () => {
  assert.equal(frameSeconds(1016, 1000), 0.016);
  assert.equal(frameSeconds(1120, 1000), 0.12);
});

test("frameSeconds does not jump after a long freeze", () => {
  assert.equal(frameSeconds(9000, 1000), 0.25);
});
