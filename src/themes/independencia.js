import { drumGift } from "./_gifts.js";
// Independencia: a folk-art day by the lake, in blue and white. A turning farolito, petals and a torogoz.
import { C, INK, TAU, bird, border, bunting, circle, compartment, dot, dots, flower, hill, house, leaf, poly, rect, seeded, shape, stripes, stroke, sun } from "./_folk-art.js";

const SKY = "#2b86d9";
const DEEP = "#153a9e";
const NAVY = "#0b1c52";

/** A rounded cloud with a curl inside. */
const cloud = (ctx, x, y, s, u) => {
  const bumps = () => {
    ctx.moveTo(x - s * 1.5, y + s * 0.4);
    ctx.arc(x - s, y, s * 0.6, Math.PI * 0.75, Math.PI * 1.65);
    ctx.arc(x, y - s * 0.3, s * 0.8, Math.PI * 1.17, Math.PI * 1.83);
    ctx.arc(x + s, y, s * 0.6, Math.PI * 1.35, Math.PI * 0.25);
    ctx.closePath();
  };
  compartment(ctx, C.white, bumps, () => {
    rect(ctx, x - s * 2, y + s * 0.16, s * 4, s, C.turquoise, 3 * u);
    for (let i = -5; i <= 5; i++) dot(ctx, x + i * s * 0.28, y + s * 0.3, s * 0.06, C.white);
  }, 4 * u);
  for (const [at, r] of [[-0.75, 0.28], [0.05, 0.4], [0.85, 0.26]])
    stroke(ctx, C.cobalt, 4 * u, () => {
      ctx.arc(x + at * s, y - s * 0.2, r * s, Math.PI * 0.6, Math.PI * 2.1);
      ctx.arc(x + at * s + r * s * 0.3, y - s * 0.2, r * s * 0.5, Math.PI * 0.1, Math.PI * 1.3);
    });
};

/** A volcano with bands down its slopes; `crater` is the width of its mouth. */
const volcano = (ctx, x, base, w, h, crater, colors, u) => {
  const top = base - h;
  const path = () => {
    ctx.moveTo(x - w / 2, base);
    ctx.quadraticCurveTo(x - crater * 1.3, base - h * 0.42, x - crater / 2, top);
    ctx.quadraticCurveTo(x, top + crater * 0.3, x + crater / 2, top);
    ctx.quadraticCurveTo(x + crater * 1.3, base - h * 0.42, x + w / 2, base);
    ctx.closePath();
  };
  compartment(ctx, colors[0], path, () => {
    const edges = [-0.5, -0.27, -0.09, 0.1, 0.28, 0.5];
    for (let i = 0; i < 5; i++) {
      const a = edges[i], b = edges[i + 1], mid = (a + b) / 2;
      poly(ctx, [[x + a * crater, top], [x + b * crater, top], [x + b * w, base], [x + a * w, base]], colors[i % 3], 3 * u);
      for (let k = 1; k < 7; k++) {
        const t = k / 7, px = x + mid * (crater + (w - crater) * t), py = top + h * t;
        if (i % 3 === 0) dot(ctx, px, py, (2 + t * 4) * u, C.white);
        else if (i % 3 === 1) stroke(ctx, C.yellow, 3.5 * u, () => ctx.arc(px, py - 10 * u, (5 + t * 14) * u, 0.15 * Math.PI, 0.85 * Math.PI));
        else leaf(ctx, px, py + 8 * u, -Math.PI / 2, (10 + t * 16) * u, C.leaf, 2 * u);
      }
    }
    poly(ctx, [[x - w, top - h], [x + w, top - h], [x + crater, top + h * 0.1], [x + crater * 0.4, top + h * 0.19], [x, top + h * 0.11], [x - crater * 0.4, top + h * 0.19], [x - crater, top + h * 0.1]], C.violet, 3.5 * u);
  }, 5 * u);
};

const boat = (ctx, x, y, s) => {
  const line = s * 0.05;
  stroke(ctx, INK, line, () => { ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.9); });
  poly(ctx, [[x + s * 0.04, y - s * 0.88], [x + s * 0.55, y - s * 0.2], [x + s * 0.04, y - s * 0.2]], C.white, line);
  poly(ctx, [[x - s * 0.04, y - s * 0.72], [x - s * 0.38, y - s * 0.2], [x - s * 0.04, y - s * 0.2]], C.yellow, line);
  poly(ctx, [[x - s * 0.7, y - s * 0.14], [x + s * 0.7, y - s * 0.14], [x + s * 0.42, y + s * 0.14], [x - s * 0.42, y + s * 0.14]], C.red, line);
};

/** The izote: a trunk, crowns of sword leaves and a spike of white flowers. */
const izote = (ctx, x, y, h, u) => {
  const line = 3 * u;
  compartment(ctx, C.brown, () => { ctx.moveTo(x - h * 0.08, y); ctx.lineTo(x - h * 0.05, y - h * 0.5); ctx.lineTo(x + h * 0.05, y - h * 0.5); ctx.lineTo(x + h * 0.08, y); ctx.closePath(); },
    () => stripes(ctx, x - h * 0.1, y - h * 0.5, h * 0.2, h * 0.5, C.orange, 13 * u, 4 * u, 0.7), line);
  const top = y - h * 0.52;
  for (let i = 0; i < 17; i++) {
    const a = -Math.PI * 1.17 + (i / 16) * Math.PI * 1.34;
    leaf(ctx, x, top, a, h * (i % 2 ? 0.4 : 0.33), i % 2 ? C.green : C.leaf, line, 0.17);
  }
  stroke(ctx, INK, 7 * u, () => { ctx.moveTo(x, top); ctx.lineTo(x, top - h * 0.45); });
  stroke(ctx, C.leaf, 3 * u, () => { ctx.moveTo(x, top); ctx.lineTo(x, top - h * 0.45); });
  for (let row = 0; row < 6; row++) {
    const py = top - h * (0.18 + row * 0.064), spread = h * (0.115 - row * 0.015);
    for (const side of [-1, 1, 0]) circle(ctx, x + side * spread, py + Math.abs(side) * h * 0.022, h * 0.033, C.white, line * 0.8);
    dot(ctx, x, py, h * 0.01, C.yellow);
  }
};

/** A maquilishuat in bloom. */
const maquilishuat = (ctx, x, y, h, lean, u) => {
  const branches = () => {
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * h * 0.08, y - h * 0.3, x, y - h * 0.62);
    ctx.moveTo(x, y - h * 0.34); ctx.quadraticCurveTo(x - h * 0.2, y - h * 0.4, x - h * 0.26, y - h * 0.62);
    ctx.moveTo(x + lean * h * 0.02, y - h * 0.4); ctx.quadraticCurveTo(x + h * 0.2, y - h * 0.46, x + h * 0.25, y - h * 0.68);
  };
  stroke(ctx, INK, h * 0.085, branches);
  stroke(ctx, C.brown, h * 0.085 - 7 * u, branches);
  const crown = [[-0.29, -0.66, 0.17], [0.28, -0.72, 0.17], [-0.14, -0.86, 0.19], [0.14, -0.9, 0.17], [0.01, -0.69, 0.18]];
  crown.forEach(([dx, dy, size], n) => {
    const cx = x + dx * h, cy = y + dy * h, r = size * h;
    circle(ctx, cx, cy, r, n % 2 ? C.pink : "#e4508f", 4 * u);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + n;
      flower(ctx, cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.26, n % 2 ? "#ffb3d1" : C.pink, C.yellow, 2 * u, 5, a);
    }
    flower(ctx, cx, cy, r * 0.33, "#ffd3e4", C.yellow, 2 * u, 5, n);
  });
  for (const [dx, dy] of [[-0.3, -0.16], [0.26, -0.3], [0.17, -0.1], [-0.16, -0.04]]) flower(ctx, x + dx * h, y + dy * h, h * 0.035, C.pink, C.yellow, 2 * u, 5, dx * 9);
};

/** A marching-band drum seen from the front, with its two sticks. */
const drum = (ctx, x, y, w) => {
  const line = w * 0.035, h = w * 0.68, top = y - h;
  for (const side of [-1, 1]) {
    stroke(ctx, INK, line * 3, () => { ctx.moveTo(x - side * w * 0.2, top - w * 0.04); ctx.lineTo(x + side * w * 0.46, top - w * 0.4); });
    stroke(ctx, C.yellow, line * 1.4, () => { ctx.moveTo(x - side * w * 0.2, top - w * 0.04); ctx.lineTo(x + side * w * 0.46, top - w * 0.4); });
    circle(ctx, x + side * w * 0.46, top - w * 0.4, w * 0.065, C.white, line);
  }
  compartment(ctx, C.cobalt, () => { ctx.moveTo(x - w / 2, top); ctx.lineTo(x - w / 2, y); ctx.quadraticCurveTo(x, y + w * 0.2, x + w / 2, y); ctx.lineTo(x + w / 2, top); ctx.closePath(); }, () => {
    for (let i = 0; i < 4; i++) {
      const a = x - w / 2 + i * w / 4;
      poly(ctx, [[a, top + h * 0.2], [a + w / 8, y], [a + w / 4, top + h * 0.2]], C.white, line);
      dot(ctx, a + w / 8, top + h * 0.43, w * 0.035, C.red);
    }
    for (const at of [top + h * 0.1, y + w * 0.02]) stroke(ctx, C.red, h * 0.2, () => { ctx.moveTo(x - w / 2, at); ctx.quadraticCurveTo(x, at + w * 0.2, x + w / 2, at); });
  }, line);
  shape(ctx, C.white, () => ctx.ellipse(x, top, w / 2, w * 0.13, 0, 0, TAU), line);
  shape(ctx, "#f4e2bd", () => ctx.ellipse(x, top, w * 0.39, w * 0.085, 0, 0, TAU), line * 0.7);
};

/** A blue and white flag on a pole; no coat of arms. */
const flag = (ctx, x, y, h) => {
  const w = h * 0.55, top = y - h, line = h * 0.02;
  stroke(ctx, INK, line * 3, () => { ctx.moveTo(x, y); ctx.lineTo(x, top); });
  const cloth = () => {
    ctx.moveTo(x, top); ctx.bezierCurveTo(x + w * 0.35, top - h * 0.08, x + w * 0.65, top + h * 0.08, x + w, top);
    ctx.lineTo(x + w, top + h * 0.34); ctx.bezierCurveTo(x + w * 0.65, top + h * 0.42, x + w * 0.35, top + h * 0.26, x, top + h * 0.34); ctx.closePath();
  };
  compartment(ctx, DEEP, cloth, () => stroke(ctx, C.white, h * 0.115, () => {
    ctx.moveTo(x, top + h * 0.17); ctx.bezierCurveTo(x + w * 0.35, top + h * 0.09, x + w * 0.65, top + h * 0.25, x + w, top + h * 0.17);
  }), line * 1.4);
  circle(ctx, x, top - h * 0.03, h * 0.035, C.yellow, line);
};

const paintScene = (ctx, W, H) => {
  const u = Math.min(W, H) / 720, wide = W > H;
  rect(ctx, 0, 0, W, H, SKY, 0);
  // Deeper blue overhead, in bands.
  ["#1c5cc0", "#2069ca", "#2578d2"].forEach((color, i) => rect(ctx, 0, 0, W, H * (0.3 - i * 0.09), color, 0));
  const r = seeded(9);
  for (let i = 0; i < (W * H) / (u * u * 14000); i++) {
    const x = r() * W, y = r() * H * 0.6;
    if (Math.abs(x - W / 2) > W * 0.27) dot(ctx, x, y, (2 + r() * 2.5) * u, "#bfe3ff");
  }

  if (wide) {
    sun(ctx, W * 0.13, H * 0.27, 52 * u, 3.5 * u);
    cloud(ctx, W * 0.845, H * 0.25, 60 * u, u);
    cloud(ctx, W * 0.735, H * 0.215, 30 * u, u);
    cloud(ctx, W * 0.255, H * 0.205, 32 * u, u);
  } else {
    sun(ctx, 62 * u, 180 * u, 30 * u, 3 * u);
    cloud(ctx, W - 70 * u, 180 * u, 34 * u, u);
  }

  const shore = wide ? H - 118 * u : H - 172 * u;
  const water = shore - 66 * u;
  const green = [C.green, C.turquoise, "#1f7a4d"];
  if (wide) {
    volcano(ctx, W * 0.165, water, W * 0.42, 215 * u, 110 * u, green, u);
    volcano(ctx, W * 0.855, water, W * 0.36, 250 * u, 36 * u, ["#1f7a4d", C.green, C.turquoise], u);
  } else {
    volcano(ctx, W * 0.24, water, W * 0.8, 225 * u, 110 * u, green, u);
    volcano(ctx, W * 0.8, water, W * 0.68, 265 * u, 34 * u, ["#1f7a4d", C.green, C.turquoise], u);
  }
  [[0.38, 0.24, 62, 0], [0.52, 0.22, 44, 2], [0.66, 0.25, 68, 3]].forEach(([at, w, h, style]) =>
    hill(ctx, W * (at - w / 2), W * (at + w / 2), water + 2, h * u * (wide ? 0.72 : 1.2), [C.leaf, C.green, C.yellow], style, u));

  // The lake, with rows of waves.
  compartment(ctx, DEEP, () => ctx.rect(-4, water, W + 8, shore - water + 20 * u), () => {
    for (let row = 0; row < 4; row++)
      for (let x = (row % 2) * 22 * u; x < W + 40 * u; x += 44 * u)
        stroke(ctx, [C.white, C.turquoise, C.sky, C.turquoise][row], 3.5 * u, () => ctx.arc(x, water + (row * 19 + 6) * u, 17 * u, 0.12 * Math.PI, 0.88 * Math.PI));
  }, 4 * u);
  for (const [at, size] of wide ? [[0.4, 44], [0.6, 36]] : [[0.5, 36]]) boat(ctx, W * at, water + 40 * u, size * u);

  // The near shore.
  const ground = () => {
    ctx.moveTo(-4, H + 4); ctx.lineTo(-4, shore - 16 * u);
    ctx.bezierCurveTo(W * 0.3, shore - 30 * u, W * 0.3, shore + 14 * u, W * 0.5, shore + 10 * u);
    ctx.bezierCurveTo(W * 0.7, shore + 6 * u, W * 0.75, shore - 30 * u, W + 4, shore - 14 * u);
    ctx.lineTo(W + 4, H + 4); ctx.closePath();
  };
  compartment(ctx, C.green, ground, () => {
    dots(ctx, 0, shore - 30 * u, W, H - shore + 30 * u, C.leaf, 30 * u, 4.5 * u);
    for (let x = 0; x < W + 40 * u; x += 66 * u)
      for (const [radius, color] of [[38, C.white], [27, C.cobalt], [16, C.white], [6, C.yellow]]) circle(ctx, x, H - 16 * u, radius * u, color, 3 * u);
  }, 4 * u);

  const flags = [DEEP, C.white];
  const floor = H - 44 * u;
  if (wide) {
    flag(ctx, W * 0.205, shore + 20 * u, 130 * u);
    flag(ctx, W * 0.778, shore + 20 * u, 130 * u);
    const homes = [[0.245, 100, 34], [0.33, 78, 24], [0.67, 78, 24], [0.752, 100, 34]];
    homes.forEach(([at, size, down], i) => house(ctx, W * at, shore + down * u, size * u, [C.cobalt, C.turquoise][i % 2], i % 2 ? C.orange : C.red));
    bunting(ctx, W * 0.21, shore - 56 * u, W * 0.365, shore - 34 * u, 22 * u, 20 * u, flags);
    bunting(ctx, W * 0.635, shore - 34 * u, W * 0.79, shore - 56 * u, 22 * u, 20 * u, flags);
    drum(ctx, W * 0.372, floor, 80 * u);
    drum(ctx, W * 0.628, floor, 80 * u);
    izote(ctx, W * 0.085, H - 34 * u, 270 * u, u);
    izote(ctx, W * 0.018, H - 24 * u, 160 * u, u);
    maquilishuat(ctx, W * 0.892, H - 30 * u, 285 * u, -1, u);
    bird(ctx, W * 0.23, H * 0.43, 60 * u, 1, C.yellow, C.orange);
    bird(ctx, W * 0.775, H * 0.44, 60 * u, -1, C.white, C.cobalt);
  } else {
    house(ctx, W * 0.34, shore + 44 * u, 100 * u, C.cobalt, C.red);
    house(ctx, W * 0.66, shore + 44 * u, 100 * u, C.turquoise, C.orange);
    bunting(ctx, 0, shore - 72 * u, W, shore - 72 * u, 30 * u, 24 * u, flags);
    izote(ctx, 54 * u, H - 30 * u, 290 * u, u);
    maquilishuat(ctx, W - 82 * u, H - 30 * u, 260 * u, -1, u);
  }

  // Papel picado across the top.
  if (wide) {
    bunting(ctx, 0, 34 * u, W * 0.375, 20 * u, 46 * u, 32 * u, flags);
    bunting(ctx, W * 0.625, 20 * u, W, 34 * u, 46 * u, 32 * u, flags);
  } else {
    bunting(ctx, 0, 22 * u, W * 0.27, 14 * u, 18 * u, 28 * u, flags);
    bunting(ctx, W * 0.73, 14 * u, W, 22 * u, 18 * u, 28 * u, flags);
  }
  border(ctx, W, H, (wide ? 24 : 22) * u, DEEP, [C.white, C.sky, C.white, C.yellow]);
};

// ---- The farolito: a six-sided paper lantern
const SIDES = 6;
const CX = 100, TOP = 72, TALL = 108, RADIUS = 70, TILT = 13;

const paintLantern = (ctx, time) => {
  const turn = time * 0.8;
  const corner = (i, y, scale = 1) => {
    const a = turn + (i / SIDES) * TAU;
    return [CX + Math.sin(a) * RADIUS * scale, y + Math.cos(a) * TILT * scale];
  };
  const ring = (y, scale, fill, line = 3) => poly(ctx, Array.from({ length: SIDES }, (_, i) => corner(i, y, scale)), fill, line);
  /** The front-facing sides, each with its place on screen. */
  const front = () => Array.from({ length: SIDES }, (_, i) => ({ i, facing: Math.cos(turn + ((i + 0.5) / SIDES) * TAU) })).filter((side) => side.facing > 0.01);

  const glow = ctx.createRadialGradient(CX, 126, 20, CX, 126, 100);
  glow.addColorStop(0, "rgba(255,214,110,0.75)");
  glow.addColorStop(1, "rgba(255,214,110,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 26, 200, 200);

  stroke(ctx, INK, 6, () => { ctx.moveTo(CX, -4); ctx.lineTo(CX, 40); });
  stroke(ctx, C.yellow, 2, () => { ctx.moveTo(CX, -4); ctx.lineTo(CX, 40); });

  // Tassels of paper strips, the ones behind first.
  const bottom = TOP + TALL;
  const tassel = (i) => {
    const [x, y] = corner(i, bottom), sway = Math.sin(time * 2.2 + i) * 4;
    for (const [dx, color] of [[-4, C.white], [4, C.cobalt], [0, C.white]])
      poly(ctx, [[x - 2.5, y], [x + 2.5, y], [x + dx + sway + 3, y + 46], [x + dx + sway - 3, y + 46]], color, 2);
    circle(ctx, x, y + 3, 5, C.yellow, 2.5);
  };
  const behind = (i) => Math.cos(turn + (i / SIDES) * TAU) < 0;
  for (let i = 0; i < SIDES; i++) if (behind(i)) tassel(i);

  for (const { i, facing } of front()) {
    const [x0, y0] = corner(i, TOP), [x1, y1] = corner(i + 1, TOP);
    const blue = i % 2 === 0;
    ctx.save();
    // A side is drawn flat, 64 wide, and squeezed and slanted into place.
    ctx.transform((x1 - x0) / 64, (y1 - y0) / 64, 0, 1, x0, y0);
    ctx.fillStyle = blue ? DEEP : "#fff1c2";
    ctx.fillRect(0, 0, 64, TALL);
    ctx.fillStyle = blue ? "#ffd45a" : C.cobalt;
    for (const y of [13, TALL - 13]) {
      ctx.beginPath();
      for (let k = 0; k < 5; k++) { ctx.moveTo(8 + k * 12 + 5, y); ctx.arc(8 + k * 12, y, 4, 0, TAU); }
      ctx.fill();
    }
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU, x = 32 + Math.cos(a) * 17, y = TALL / 2 + Math.sin(a) * 17;
      ctx.moveTo(x + 7.5, y);
      ctx.arc(x, y, 7.5, 0, TAU);
    }
    ctx.fill();
    dot(ctx, 32, TALL / 2, 12, blue ? C.white : "#ffc53d");
    dot(ctx, 32, TALL / 2, 5.5, blue ? "#ff9e2c" : C.white);
    // Shade on the sides that turn away from us.
    ctx.fillStyle = `rgba(11,28,82,${(0.55 * (1 - facing)).toFixed(3)})`;
    ctx.fillRect(0, 0, 64, TALL);
    ctx.restore();
    poly(ctx, [[x0, y0], [x1, y1], [x1, y1 + TALL], [x0, y0 + TALL]], null, 3.5);
  }

  // Bottom and top frames, then a pointed paper roof.
  for (const { i } of front()) {
    poly(ctx, [corner(i, bottom), corner(i + 1, bottom), corner(i + 1, bottom + 10, 0.9), corner(i, bottom + 10, 0.9)], C.yellow, 3);
  }
  ring(TOP, 1.08, C.yellow);
  const tip = [CX, 36];
  const roof = Array.from({ length: SIDES }, (_, i) => ({ i, depth: Math.cos(turn + ((i + 0.5) / SIDES) * TAU) })).sort((a, b) => a.depth - b.depth);
  for (const { i } of roof) poly(ctx, [tip, corner(i, TOP, 1.08), corner(i + 1, TOP, 1.08)], i % 2 ? DEEP : C.white, 3);
  circle(ctx, CX, 36, 7, C.red, 3);

  for (let i = 0; i < SIDES; i++) if (!behind(i)) tassel(i);
};

// ---- Paper strips and izote petals
const sprite = (width, height, paint) => ({ width, height, paint });
const strip = (color) => sprite(9, 22, (ctx) => poly(ctx, [[2, 1.5], [7, 1.5], [7, 20.5], [4.5, 17], [2, 20.5]], color, 1.5));
const petal = (tint) => sprite(12, 20, (ctx) => {
  shape(ctx, C.white, () => { ctx.moveTo(6, 1); ctx.quadraticCurveTo(14, 11, 6, 19); ctx.quadraticCurveTo(-2, 11, 6, 1); }, 1.5);
  stroke(ctx, tint, 2, () => { ctx.moveTo(6, 16); ctx.lineTo(6, 8); });
});
const sprites = [
  strip("#2f63e0"),
  petal(C.leaf),
  strip(C.white),
  petal("#e8c45a"),
  sprite(14, 14, (ctx) => poly(ctx, [[1.5, 3], [12.5, 1.5], [8, 12.5]], "#57b4f2", 1.5)),
];

// ---- A torogoz flying to the right
const WINGS = [[-1.55, 72], [-0.9, 70], [0.15, 56], [1.25, 68], [0.7, 64], [-0.45, 66]];

const wing = (ctx, x, y, frame, fill, size) => {
  const [lift, length] = WINGS[frame], a = Math.PI + lift * 0.95;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(size, size);
  const up = lift < 0 ? 1 : -1;
  [[0.2, C.cobalt], [0.04, C.turquoise], [-0.13, C.cobalt]].forEach(([spread, color]) => leaf(ctx, length * 0.28, 0, spread * up, length * 0.74, color, 2.5, 0.2));
  leaf(ctx, 0, 0, 0.02 * up, length * 0.72, fill, 3, 0.4);
  ctx.restore();
};

const paintTorogoz = (ctx, frame) => {
  const bob = [2, 0, -2, -3, -1, 1][frame];
  const y = 74 + bob;
  wing(ctx, 160, y - 6, frame, C.green, 0.82);
  // The two long tail feathers: bare shafts ending in rackets.
  for (const [i, dy] of [[0, -9], [1, 11]]) {
    const wave = Math.sin((frame / 6) * TAU + i) * 4;
    const end = [26, y + dy + wave];
    const path = () => { ctx.moveTo(122, y + 6); ctx.quadraticCurveTo(76, y + dy * 0.4 - wave * 0.6, ...end); };
    stroke(ctx, INK, 6, path);
    stroke(ctx, C.turquoise, 2.5, path);
    shape(ctx, C.cobalt, () => ctx.ellipse(end[0] - 9, end[1], 15, 7.5, -dy * 0.008, 0, TAU), 3);
    shape(ctx, C.turquoise, () => ctx.ellipse(end[0] - 7, end[1], 7, 3, -dy * 0.008, 0, TAU), 0);
  }
  leaf(ctx, 132, y + 6, Math.PI - 0.06, 44, C.turquoise, 3, 0.24);
  // Body: green back, rufous belly.
  compartment(ctx, C.green, () => ctx.ellipse(152, y + 4, 33, 19, -0.14, 0, TAU), () => {
    shape(ctx, C.orange, () => ctx.ellipse(162, y + 20, 34, 17, -0.14, 0, TAU), 3);
    dots(ctx, 138, y + 10, 44, 16, C.yellow, 9, 1.8);
  }, 3.5);
  // Head with the black mask and the turquoise brow.
  circle(ctx, 184, y - 8, 17, C.green, 3.5);
  poly(ctx, [[197, y - 14], [222, y - 5], [214, y - 3], [198, y - 2]], "#3a3350", 3);
  poly(ctx, [[176, y - 10], [200, y - 13], [197, y - 2], [184, y - 4]], INK, 2);
  stroke(ctx, "#7df3ff", 4.5, () => { ctx.moveTo(174, y - 16); ctx.quadraticCurveTo(188, y - 24, 199, y - 14); });
  dot(ctx, 190, y - 9, 3.8, C.red);
  dot(ctx, 190, y - 9, 1.7, INK);
  wing(ctx, 154, y - 1, frame, C.turquoise, 1);
};

export default {
  gift: drumGift,
  id: "independencia",
  background: SKY,
  pixelated: false,
  font: { family: '"Baloo 2"', google: "Baloo+2:wght@700;800" },
  colors: { number: "#ffffff", numberShadow: DEEP, text: "#ffffff", outline: NAVY, accent: "#ffe15a" },
  lights: ["255,255,255", "120,190,255", "255,214,110", "242,103,159"],
  paintScene,
  object: { width: 200, height: 250, fps: 15, paint: paintLantern },
  particles: { sprites, density: 0.8, speed: [26, 58], sway: [14, 34], spin: true, pile: [C.white, "#2f63e0", "#dbeaff", "#57b4f2"] },
  flyer: { width: 230, height: 144, frames: 6, paint: paintTorogoz },
};
