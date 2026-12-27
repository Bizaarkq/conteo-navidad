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
