const AREA_PER_GIF = 60_000;
const MIN_GIFS = 3;
const MAX_GIFS = 5;
const MAX_COMPACT_GIFS = 2;
const PHONE_WIDTH = 768;

/** How many gifs fit on screen at once for the given viewport; just a couple in compact mode. */
export const computeMaxGifs = (width, height, available, compact = false) => {
  if (compact) return Math.min(available, MAX_COMPACT_GIFS);
  const byArea = Math.floor((width * height) / AREA_PER_GIF);
  return Math.min(available, MAX_GIFS, Math.max(MIN_GIFS, byArea));
};

/** Gif sizes in px: smaller on phones, each gif picks its own within the range. */
export const gifSizeRange = (width) => (width < PHONE_WIDTH ? [80, 112] : [120, 170]);

/**
 * Picks a gif at random, each as likely as its `weight`, preferring the ones not on screen.
 * `items`: [{ src, weight }]; `onScreen`: the srcs currently showing.
 */
export const pickGif = (items, onScreen, random = Math.random) => {
  const fresh = items.filter((item) => !onScreen.has(item.src));
  const pool = fresh.length > 0 ? fresh : items;
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  let point = random() * totalWeight;
  for (const item of pool) {
    point -= item.weight;
    if (point < 0) return item;
  }
  return pool[pool.length - 1];
};

/** Draws up to `count` different gifs with `pickGif`, to prepare them before they are needed. */
export const pickPool = (items, count, random = Math.random) => {
  const pool = [];
  while (pool.length < Math.min(count, items.length)) {
    pool.push(pickGif(items.filter((item) => !pool.includes(item)), new Set(), random));
  }
  return pool;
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

const PLACE_ATTEMPTS = 100;
const PLACE_MARGIN = 8;

const hits = (x, y, size, rect) =>
  x < rect.right + PLACE_MARGIN &&
  x + size > rect.left - PLACE_MARGIN &&
  y < rect.bottom + PLACE_MARGIN &&
  y + size > rect.top - PLACE_MARGIN;

/**
 * A random spot for a gif of `size` inside the screen that stays clear of the `blocked`
 * rectangles ({ left, right, top, bottom }): the music player it would hide behind and the
 * other gifs. `null` when there is no room, so gifs never pile on top of each other.
 */
export const placeGif = ({ size, width, height, blocked }, random = Math.random) => {
  const maxX = Math.max(0, width - size);
  const maxY = Math.max(0, height - size);
  for (let i = 0; i < PLACE_ATTEMPTS; i++) {
    const x = random() * maxX;
    const y = random() * maxY;
    if (!blocked.some((rect) => hits(x, y, size, rect))) return { x, y };
  }
  return null;
};
