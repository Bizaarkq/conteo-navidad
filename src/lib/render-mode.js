const TV_PATTERN = /Web0S|webOS|NetCast|SMART-TV|SmartTV|Tizen|BRAVIA|GoogleTV|Android TV|HbbTV|CrKey|\bAFT/i;
const LOW_MEMORY_GB = 2;
const LOW_CORES = 2;
const MODES = ["compact", "normal"];

export const isTv = (userAgent = "") => TV_PATTERN.test(userAgent);

/** The mode forced with ?mode=compact or ?mode=normal, or `null`. */
export const forcedMode = (search = "") => {
  const mode = new URLSearchParams(search).get("mode");
  return MODES.includes(mode) ? mode : null;
};

/**
 * Picks how to render from what the browser reports. `memory` (GB) and `cores` are missing in
 * some browsers: unknown does not mean slow, the frame monitor covers those devices.
 */
export const initialMode = ({ userAgent = "", memory, cores, search = "" }) => {
  const forced = forcedMode(search);
  if (forced) return forced;
  return isTv(userAgent) || memory <= LOW_MEMORY_GB || cores <= LOW_CORES ? "compact" : "normal";
};

const WARMUP_MS = 2000;
const WINDOW_MS = 2000;
const SLOW_WINDOWS = 2;
// Below the 30 fps that some browsers use to save battery.
const MIN_FPS = 22;
// A gap this long is a hidden tab or a one-off freeze, not a frame rate.
const PAUSE_MS = 1000;

/**
 * Returns a function to call with the time of every frame. It returns `true` once the device
 * has been slow for several windows in a row, leaving out the page load.
 */
export const createFrameMonitor = () => {
  let last = null;
  let windowStart = 0;
  let frames = 0;
  let slowWindows = 0;

  return (time) => {
    if (last === null || time - last > PAUSE_MS) {
      last = time;
      windowStart = time + WARMUP_MS;
      frames = 0;
      slowWindows = 0;
      return false;
    }
    last = time;
    if (time < windowStart) return false;

    frames += 1;
    const elapsed = time - windowStart;
    if (elapsed < WINDOW_MS) return false;

    slowWindows = (frames * 1000) / elapsed < MIN_FPS ? slowWindows + 1 : 0;
    windowStart = time;
    frames = 0;
    return slowWindows >= SLOW_WINDOWS;
  };
};

// Slow frames up to this long still count in full: cutting them shorter shows as slow motion.
const MAX_FRAME_SECONDS = 0.25;

/** Seconds an animation has to advance between two frames, without jumping after a freeze. */
export const frameSeconds = (time, last) => Math.min((time - last) / 1000, MAX_FRAME_SECONDS);
