// The spots are soft, so small bitmaps stretched by CSS look the same as painting the whole
// layer: each one takes about 6 MB however big the screen is.
const BITMAP_SIZE = 1280;
// Must match the size of .party-lights-layer in global.css, in vmax.
const LAYER_VMAX = 200;
// Compact mode merges every light into a single layer, so the screen is blended only once.
const COMPACT_BITMAP_SIZE = 800;

// Sizes and positions in vmax. Each pattern repeats a spot every `every` vmax.
const LAYERS = [
  {
    className: "party-lights-layer",
    patterns: [
      { x: 0, y: 0, every: 26, radius: 1.1, core: 0.35, glow: "255, 50, 50", glowAlpha: 0.55, alpha: 0.95 },
      { x: 9, y: 13, every: 33, radius: 0.9, core: 0.3, glow: "255, 210, 80", glowAlpha: 0.55, alpha: 0.9 },
    ],
  },
  {
    className: "party-lights-layer party-lights-layer-b",
    patterns: [
      { x: 4, y: 17, every: 29, radius: 1, core: 0.35, glow: "80, 220, 110", glowAlpha: 0.5, alpha: 0.95 },
      { x: 21, y: 6, every: 37, radius: 0.8, core: 0.25, glow: "255, 255, 255", glowAlpha: 0.6, alpha: 0.85 },
    ],
  },
  { className: "party-lights-layer party-lights-beams", beams: true },
];

const drawSpots = (ctx, { x, y, every, radius, core, glow, glowAlpha, alpha }) => {
  for (let cx = x + every / 2; cx < LAYER_VMAX; cx += every) {
    for (let cy = y + every / 2; cy < LAYER_VMAX; cy += every) {
      const spot = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      spot.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      spot.addColorStop(core / radius, `rgba(${glow}, ${glowAlpha})`);
      spot.addColorStop(1, `rgba(${glow}, 0)`);
      ctx.fillStyle = spot;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }
  }
};

const BEAM_EVERY = (24 * Math.PI) / 180;
const BEAM_WIDTH = (3 * Math.PI) / 180;

const drawBeams = (ctx) => {
  const centre = LAYER_VMAX / 2;
  const fade = ctx.createRadialGradient(centre, centre, 18, centre, centre, 83);
  fade.addColorStop(0, "rgba(255, 255, 255, 0.07)");
  fade.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = fade;
  for (let angle = 0; angle < Math.PI * 2 - 0.001; angle += BEAM_EVERY) {
    ctx.beginPath();
    ctx.moveTo(centre, centre);
    ctx.arc(centre, centre, centre, angle, angle + BEAM_WIDTH);
    ctx.fill();
  }
};

const createLayer = ({ className, patterns = [], beams }, size) => {
  const canvas = document.createElement("canvas");
  canvas.className = className;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.scale(size / LAYER_VMAX, size / LAYER_VMAX);
  if (beams) drawBeams(ctx);
  patterns.forEach((pattern) => drawSpots(ctx, pattern));
  return canvas;
};

/** The layers with the colours of a theme ("r,g,b", one per pattern) instead of the Christmas ones. */
const colourLayers = (colours) => {
  let next = 0;
  return LAYERS.map((layer) => ({
    ...layer,
    patterns: layer.patterns?.map((pattern) => ({ ...pattern, glow: colours[next++] ?? pattern.glow })),
  }));
};

/** Paints the light layers thrown by the ball, ready to be added to .party-lights. */
export const createPartyLights = (compact = false, colours = []) => {
  const layers = colourLayers(colours);
  if (!compact) return layers.map((layer) => createLayer(layer, BITMAP_SIZE));
  const patterns = layers.flatMap((layer) => layer.patterns ?? []);
  return [createLayer({ className: "party-lights-layer", patterns, beams: true }, COMPACT_BITMAP_SIZE)];
};
