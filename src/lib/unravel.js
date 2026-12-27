const PASSES = 9;

/**
 * The sweater while it unravels, for a `progress` from 0 to 1: `edge`, how far down it still
 * reaches; `end`, where along that edge the thread comes off; and the ball of wool it winds into.
 */
export const unravelAt = (progress, width, height) => {
  // Starts slow, like a real snag, and then there is no stopping it.
  const gone = progress ** 1.7;
  const end = (0.5 - 0.5 * Math.cos(progress * PASSES * Math.PI)) * width;
  const radius = Math.min(width, height) * (0.05 + 0.13 * Math.sqrt(gone));
  const x = width * (0.2 + 0.3 * progress);
  return { edge: height * (1 - gone), end, ball: { x, y: height - radius, radius } };
};
