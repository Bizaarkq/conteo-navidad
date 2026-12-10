const AREA_PER_GIF = 300_000;
const MIN_GIFS = 2;
const MAX_GIFS = 8;

/** How many gifs fit on screen at once for the given viewport. */
export const computeMaxGifs = (width, height, available) => {
  const byArea = Math.floor((width * height) / AREA_PER_GIF);
  return Math.min(available, MAX_GIFS, Math.max(MIN_GIFS, byArea));
};

/** Picks a random gif, preferring the ones not currently on screen. */
export const pickGif = (all, onScreen) => {
  const fresh = all.filter((gif) => !onScreen.has(gif));
  const pool = fresh.length > 0 ? fresh : all;
  return pool[Math.floor(Math.random() * pool.length)];
};

const BASE_SPAWN_DELAY = [700, 1800];
const MIN_SPAWN_DELAY = [150, 300];
const SPEED_UP_PER_HIT = 0.4;

/** How long to wait before the next gif appears: the more recent snowball hits, the faster. */
export const spawnDelayRange = (recentHits) => {
  const factor = 1 / (1 + recentHits * SPEED_UP_PER_HIT);
  return BASE_SPAWN_DELAY.map((delay, i) => Math.max(MIN_SPAWN_DELAY[i], delay * factor));
};

const BASE_LIFETIME = [4000, 7000];
const MIN_LIFETIME = [1200, 2000];
const SHORTER_PER_HIT = 0.25;

/** How long a gif stays before leaving on its own: shorter the more recent snowball hits. */
export const lifetimeRange = (recentHits) => {
  const factor = 1 / (1 + recentHits * SHORTER_PER_HIT);
  return BASE_LIFETIME.map((time, i) => Math.max(MIN_LIFETIME[i], time * factor));
};
