// Tells somebody blowing into the microphone from music or voices.
// Blowing is loud noise with no notes in it; music and voices have peaks at some frequencies.
const NEARBY = 8;
const NOISY = 0.42;
const LOUD = 0.045;
const QUIET_CAP = 0.04;
const LISTEN_MS = 350;
const HOLD_MS = 160;

/** From 0 (clear notes) to about 0.6 (pure noise). `power`: the power of each frequency, low to high. */
export const noisiness = (power) => {
  let total = 0;
  let noisy = 0;
  for (let start = 0; start + NEARBY <= power.length; start += NEARBY) {
    let sum = 0;
    let logs = 0;
    for (let i = start; i < start + NEARBY; i++) {
      sum += power[i];
      logs += Math.log(power[i] + 1e-12);
    }
    total += sum;
    noisy += Math.exp(logs / NEARBY) * NEARBY;
  }
  return total > 0 ? Math.min(1, noisy / total) : 0;
};

/** Returns `step(level, noise, ms)`: how hard they are blowing right now, from 0 (not blowing) to 1. */
export const createBlowMeter = () => {
  let heard = 0;
  let quiet = QUIET_CAP;
  let held = 0;
  return (level, noise, ms) => {
    // The room before anybody blows. The cap is for who starts blowing at once.
    if (heard < LISTEN_MS) quiet = Math.min(heard ? Math.max(quiet, level) : level, QUIET_CAP);
    heard += ms;
    const needed = Math.max(LOUD, quiet * 2.5);
    held = level > needed && noise > NOISY ? held + ms : Math.max(0, held - ms * 2);
    return held >= HOLD_MS ? Math.min(1, level / (needed * 3)) : 0;
  };
};
