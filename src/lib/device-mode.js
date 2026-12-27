import { GIFT_CLOSED, GIFT_OPENED, RENDER_MODE } from "./events.js";
import { createPartyGuard } from "./party-guard.js";
import { createFrameMonitor, forcedMode, initialMode } from "./render-mode.js";

// Shared by every component of the page: the mode is decided once, when this module loads.
const { search } = window.location;
let mode = initialMode({
  userAgent: navigator.userAgent,
  memory: navigator.deviceMemory,
  cores: navigator.hardwareConcurrency,
  search,
});

const applyMode = () => document.documentElement.classList.toggle("compact", mode === "compact");

export const isCompact = () => mode === "compact";

/** Runs `listener` if the page has to switch to compact mode after it loaded. */
export const onCompact = (listener) => window.addEventListener(RENDER_MODE, listener, { once: true });

/**
 * Runs `task` in compact mode once the page has settled, to have things ready before they are
 * needed instead of preparing them in the middle of an animation.
 */
export const prepareCompact = (task) => {
  const PREPARE_AFTER_MS = 1500;
  const schedule = () => setTimeout(task, PREPARE_AFTER_MS);
  if (isCompact()) schedule();
  else onCompact(schedule);
};

/** In compact mode only one scene is drawn at a time: the shooting gallery stops the rest. */
export const isSceneCovered = () => isCompact() && document.body.classList.contains("gallery-on");

applyMode();

// Slow devices: if the last party closed the page, this one goes without fireworks and gifs.
const SAFE_AFTER_MS = 60_000;
const guard = createPartyGuard(window.localStorage, Date.now());
let safeTimer;
const partyIsSafe = () => {
  clearTimeout(safeTimer);
  guard.end();
};
export const isLite = () => isCompact() && guard.lite;
window.addEventListener(GIFT_OPENED, () => {
  if (!isCompact()) return;
  guard.begin();
  safeTimer = setTimeout(partyIsSafe, SAFE_AFTER_MS);
});
window.addEventListener(GIFT_CLOSED, partyIsSafe);
window.addEventListener("pagehide", partyIsSafe);

// A device can look capable and still be slow: if it cannot keep up, switch to compact for good.
if (!isCompact() && !forcedMode(search)) {
  const isSlow = createFrameMonitor();
  const watch = (time) => {
    if (!isSlow(time)) {
      requestAnimationFrame(watch);
      return;
    }
    mode = "compact";
    applyMode();
    window.dispatchEvent(new CustomEvent(RENDER_MODE));
  };
  requestAnimationFrame(watch);
}
