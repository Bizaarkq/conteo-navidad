import { RENDER_MODE } from "./events.js";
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
