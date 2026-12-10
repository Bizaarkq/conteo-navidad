// Snowball game scoring: a quick hit is worth more, and hits close together build a combo.
const MAX_POINTS = 100;
const MIN_POINTS = 10;
const POINTS_LOST_PER_SECOND = 20;
const COMBO_WINDOW_MS = 2000;
const MAX_COMBO = 5;

/** Points for hitting a gif that has been on screen for `ageMs`, times the current combo. */
export const pointsForHit = (ageMs, combo) => {
  const base = Math.max(MIN_POINTS, Math.round(MAX_POINTS - (ageMs / 1000) * POINTS_LOST_PER_SECOND));
  return base * combo;
};

/** The combo after a hit at `now`, given when the previous hit landed. */
export const nextCombo = (previousHitAt, now, combo) =>
  previousHitAt !== undefined && now - previousHitAt <= COMBO_WINDOW_MS ? Math.min(MAX_COMBO, combo + 1) : 1;

// Spanish leaves 4-digit numbers ungrouped by default; a score reads better as 1.240.
const scoreFormat = new Intl.NumberFormat("es", { useGrouping: "always" });

/** A score as shown on the board and in the share text. */
export const formatScore = (score) => scoreFormat.format(score);

/** The message shared after a snowball round. */
export const buildScoreShareText = (score) =>
  `Hice ${formatScore(score)} puntos tirándole bolas de nieve a los que bailan ❄️🎯\n¿Me superas mientras esperas la Navidad?`;
