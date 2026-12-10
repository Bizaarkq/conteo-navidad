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
