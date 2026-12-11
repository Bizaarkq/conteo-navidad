// Snowball game: each gif is worth its own points, and hits close together build a combo.
const COMBO_WINDOW_MS = 2000;
const MAX_COMBO = 5;
const ROUND_MS = 30_000;
const IDLE_MS = 5_000;

/** Points for hitting a gif worth `value`, times the current combo. */
export const pointsForHit = (value, combo) => value * combo;

/**
 * Why a round is over, or null while it goes on: it lasts 30 seconds from the first hit,
 * or ends sooner when no snowball is thrown for 5 seconds.
 */
export const roundEndReason = ({ startedAt, lastThrowAt, now }) => {
  if (now - startedAt >= ROUND_MS) return "time";
  if (now - lastThrowAt >= IDLE_MS) return "idle";
  return null;
};

/** Whole seconds left in a round that started at `startedAt`. */
export const secondsLeft = (startedAt, now) => Math.max(0, Math.ceil((ROUND_MS - (now - startedAt)) / 1000));

/** The combo after a hit at `now`, given when the previous hit landed. */
export const nextCombo = (previousHitAt, now, combo) =>
  previousHitAt !== undefined && now - previousHitAt <= COMBO_WINDOW_MS ? Math.min(MAX_COMBO, combo + 1) : 1;

// Spanish leaves 4-digit numbers ungrouped by default; a score reads better as 1.240.
const scoreFormat = new Intl.NumberFormat("es", { useGrouping: "always" });

/** A score as shown on the board and in the share text. */
export const formatScore = (score) => scoreFormat.format(score);

/** The message shared after a snowball round. */
export const buildScoreShareText = (score) =>
  `Hice ${formatScore(score)} puntos en 30 segundos tirándole bolas de nieve a los que bailan ❄️🎯\n¿Me superas mientras esperas la Navidad?`;
