// Snow piled on the ground, stored as one height per column of pixels.
const SPREAD = [1, 2, 3, 2, 1];

/** A flat pile of `columns` columns that never grows above `maxHeight`. */
export const createPile = (columns, maxHeight) => ({
  heights: new Float64Array(columns),
  maxHeight,
});

/** Total snow in the pile. */
export const total = (pile) => pile.heights.reduce((sum, height) => sum + height, 0);

/** Drops `amount` of snow around `column`, heaviest in the middle. */
export const addSnow = (pile, column, amount) => {
  const { heights, maxHeight } = pile;
  const half = Math.floor(SPREAD.length / 2);
  const targets = SPREAD.map((weight, offset) => ({ index: column - half + offset, weight })).filter(
    ({ index }) => index >= 0 && index < heights.length,
  );
  const weightSum = targets.reduce((sum, { weight }) => sum + weight, 0);

  for (const { index, weight } of targets) {
    heights[index] = Math.min(maxHeight, heights[index] + (amount * weight) / weightSum);
  }
};

/** One pass of snow sliding down slopes steeper than `maxSlope` between neighbouring columns. */
export const settle = (pile, maxSlope) => {
  const { heights } = pile;
  for (let i = 0; i < heights.length - 1; i++) {
    const difference = heights[i] - heights[i + 1];
    if (Math.abs(difference) <= maxSlope) continue;
    const moved = (Math.abs(difference) - maxSlope) / 2;
    const direction = Math.sign(difference);
    heights[i] -= moved * direction;
    heights[i + 1] += moved * direction;
  }
};

/** Digs the columns within `radius` of `column` down to `level`. Returns the snow removed. */
export const shovel = (pile, column, radius, level) => {
  const { heights } = pile;
  let removed = 0;
  const from = Math.max(0, column - radius);
  const to = Math.min(heights.length - 1, column + radius);
  for (let i = from; i <= to; i++) {
    if (heights[i] > level) {
      removed += heights[i] - level;
      heights[i] = level;
    }
  }
  return removed;
};
