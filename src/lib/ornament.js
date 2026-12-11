// Dots painted around the middle band of a spinning Christmas ball.
// The band is seen from the front: a dot at angle 0 faces the viewer, at ±90° it sits on the edge.
const MIN_FACING = 0.05;

/**
 * Where each dot of the band is drawn when the ball has turned by `angle` radians.
 * `band`: { cx, radius, edgeY, frontY, dotRadius } in the ornament's own units.
 * Returns only the dots on the visible half, as ellipses squeezed by perspective.
 */
export const visibleDots = (angle, count, { cx, radius, edgeY, frontY, dotRadius }) => {
  const dots = [];
  for (let i = 0; i < count; i++) {
    const theta = angle + (i * Math.PI * 2) / count;
    const facing = Math.cos(theta);
    if (facing <= MIN_FACING) continue;
    dots.push({
      x: cx + radius * Math.sin(theta),
      y: edgeY + (frontY - edgeY) * facing,
      rx: dotRadius * facing,
      ry: dotRadius,
      facing,
    });
  }
  return dots;
};
