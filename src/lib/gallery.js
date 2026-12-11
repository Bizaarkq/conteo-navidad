// Snowball shooting gallery: lanes of targets that pop up, slide sideways and hide again.

/** Splits the space between `top` and `bottom` into `count` equal lanes. */
export const laneLayout = (top, bottom, count) => {
  const height = (bottom - top) / count;
  return Array.from({ length: count }, (_, i) => ({ top: top + i * height, height }));
};

/**
 * A random x for a target of `size` in a lane `laneWidth` wide, keeping `gap` pixels from
 * the targets already there (`occupied`: [{ x, size }]), or null when there is no room.
 */
export const freeSpot = (occupied, laneWidth, size, gap, random = Math.random) => {
  const sorted = [...occupied].sort((a, b) => a.x - b.x);
  const gaps = [];
  let start = 0;
  for (const target of sorted) {
    gaps.push([start, target.x - gap]);
    start = Math.max(start, target.x + target.size + gap);
  }
  gaps.push([start, laneWidth]);

  // Each gap can take the target anywhere from its start to its end minus the size.
  const room = gaps.map(([from, to]) => Math.max(0, to - size - from));
  const fits = gaps.filter(([from, to]) => to - from >= size);
  if (fits.length === 0) return null;
  const total = room.reduce((sum, value) => sum + value, 0);
  if (total === 0) return fits[0][0];

  let point = random() * total;
  for (let i = 0; i < gaps.length; i++) {
    if (gaps[i][1] - gaps[i][0] < size) continue;
    if (point <= room[i]) return gaps[i][0] + point;
    point -= room[i];
  }
  return fits[fits.length - 1][1] - size;
};

/**
 * Index of the target box ({ left, right, top, bottom }) a snowball landing at (x, y) hits, or -1.
 * `margin` is the snowball's own reach around its centre.
 */
export const findHit = (boxes, x, y, margin = 0) =>
  boxes.findIndex(
    (box) => x >= box.left - margin && x <= box.right + margin && y >= box.top - margin && y <= box.bottom + margin,
  );
