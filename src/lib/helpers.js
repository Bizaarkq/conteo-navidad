// Santa's helpers come out to clear the ground snow when nobody else does.
const DEEP_SNOW_RATIO = 0.2;
const IDLE_MS = 20_000;

/** Whether the helpers should come out to shovel the snow pile. */
export const shouldCallHelpers = ({ averageHeight, maxHeight, idleMs, helpersOut }) =>
  !helpersOut && maxHeight > 0 && averageHeight >= maxHeight * DEEP_SNOW_RATIO && idleMs >= IDLE_MS;
