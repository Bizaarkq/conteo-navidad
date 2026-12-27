import { pinataGift } from "./_gifts.js";
// Fiestas Agostinas: a folk-art fairground at night. A Ferris wheel, confetti and a kite.
import { C, INK, TAU, bird, border, bunting, circle, compartment, dot, dots, flower, hill, house, leaf, poly, rect, rings, seeded, shape, stripes, stroke } from "./_folk-art.js";

const NIGHT = "#1b1760";

const stars = (ctx, W, H, u) => {
  const r = seeded(31);
  for (let i = 0; i < (W * H) / (u * u * 7000); i++) {
    const x = r() * W, y = r() * H * 0.72, size = (2 + r() * 3) * u;
    // Fewer and dimmer behind the countdown.
    const centre = Math.abs(x - W / 2) < W * 0.27;
    if (centre && r() > 0.25) continue;
    const color = centre ? "#4a47a8" : [C.white, C.yellow, C.turquoise, C.pink][Math.floor(r() * 4)];
    if (!centre && r() > 0.82) poly(ctx, [[x, y - size * 2.6], [x + size * 0.7, y - size * 0.7], [x + size * 2.6, y], [x + size * 0.7, y + size * 0.7], [x, y + size * 2.6], [x - size * 0.7, y + size * 0.7], [x - size * 2.6, y], [x - size * 0.7, y - size * 0.7]], color, 0);
    else dot(ctx, x, y, size * 0.6, color);
  }
};

const moon = (ctx, x, y, r, u) => {
  for (const [k, color] of [[1.7, C.violet], [1.42, C.cobalt]]) circle(ctx, x, y, r * k, color, 3 * u);
  for (let i = 0; i < 18; i++) dot(ctx, x + Math.cos((i / 18) * TAU) * r * 1.21, y + Math.sin((i / 18) * TAU) * r * 1.21, r * 0.09, C.white);
  compartment(ctx, C.yellow, () => ctx.arc(x, y, r, 0, TAU), () => {
    circle(ctx, x + r * 0.45, y - r * 0.25, r * 0.85, C.orange, 3 * u);
    rings(ctx, x + r * 0.45, y - r * 0.25, r * 0.8, [C.yellow, C.red], r * 0.24, 3.5 * u);
  }, 4 * u);
};

/** A firework drawn as a flower of light. */
const burst = (ctx, x, y, r, u, colors) => {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    leaf(ctx, x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34, a, r * 0.66, colors[i % 2], 3 * u, 0.2);
    circle(ctx, x + Math.cos(a + TAU / 28) * r * 0.98, y + Math.sin(a + TAU / 28) * r * 0.98, r * 0.075, colors[2], 2.5 * u);
  }
  flower(ctx, x, y, r * 0.36, colors[1], colors[0], 3 * u);
};

/** A stall with a striped, scalloped awning; (x, y) is the middle of its floor. */
const stall = (ctx, x, y, w, color) => {
  const line = w * 0.026, top = y - w * 0.78;
  for (const side of [-1, 1]) rect(ctx, x + side * w * 0.42 - w * 0.03, top, w * 0.06, w * 0.78, C.brown, line);
  rect(ctx, x - w * 0.42, top + w * 0.05, w * 0.84, w * 0.42, C.violet, line);
  for (let i = -2; i <= 2; i++) flower(ctx, x + i * w * 0.155, top + w * (0.3 + (i % 2 ? 0.05 : 0)), w * 0.085, [C.pink, C.turquoise, C.orange][(i + 2) % 3], C.yellow, line * 0.7, 6);
  compartment(ctx, C.turquoise, () => ctx.rect(x - w * 0.5, y - w * 0.34, w, w * 0.34), () => {
    stripes(ctx, x - w / 2, y - w * 0.34, w, w * 0.34, C.cobalt, w * 0.16, w * 0.05);
    rect(ctx, x - w / 2, y - w * 0.22, w, w * 0.1, C.yellow, line);
    for (let i = -3; i <= 3; i++) dot(ctx, x + i * w * 0.14, y - w * 0.17, w * 0.025, C.red);
  }, line);
  rect(ctx, x - w * 0.54, y - w * 0.39, w * 1.08, w * 0.07, C.orange, line);
  const roof = () => {
    ctx.moveTo(x - w * 0.58, top + w * 0.08); ctx.lineTo(x - w * 0.34, top - w * 0.22);
    ctx.lineTo(x + w * 0.34, top - w * 0.22); ctx.lineTo(x + w * 0.58, top + w * 0.08); ctx.closePath();
  };
  compartment(ctx, C.white, roof, () => {
    for (let i = -4; i < 4; i += 2) poly(ctx, [[x + i * w * 0.085, top - w * 0.22], [x + (i + 1) * w * 0.085, top - w * 0.22], [x + (i + 1) * w * 0.145, top + w * 0.08], [x + i * w * 0.145, top + w * 0.08]], color, line);
  }, line);
  for (let i = 0; i < 8; i++)
    shape(ctx, i % 2 ? C.white : color, () => ctx.arc(x - w * 0.5075 + i * w * 0.145, top + w * 0.08, w * 0.0725, 0, Math.PI), line);
  stroke(ctx, INK, line * 1.5, () => { ctx.moveTo(x - w * 0.58, top + w * 0.08); ctx.lineTo(x + w * 0.58, top + w * 0.08); });
  circle(ctx, x, top - w * 0.26, w * 0.05, C.yellow, line);
};

const horse = (ctx, x, y, s, body, saddle) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 60, s / 60);
  for (const [a, b] of [[-17, -25], [-9, -12], [12, 22], [20, 27]]) stroke(ctx, INK, 6, () => { ctx.moveTo(a, 4); ctx.lineTo(b, 22); });
  leaf(ctx, -20, -3, Math.PI - 0.7, 24, saddle, 3, 0.4);
  shape(ctx, body, () => ctx.ellipse(0, 0, 24, 13, 0, 0, TAU), 3);
  poly(ctx, [[10, -5], [19, -29], [27, -29], [38, -18], [33, -13], [25, -18], [22, 2]], body, 3);
  leaf(ctx, 22, -29, 2.1, 24, saddle, 3, 0.35);
  dot(ctx, 27, -23, 2.2, INK);
  rect(ctx, -9, -13, 17, 13, saddle, 3);
  ctx.restore();
};

/** (x, y) is the middle of the floor, w the width of the roof. */
const carousel = (ctx, x, y, w) => {
  const line = w * 0.014, deck = y - w * 0.14, eave = y - w * 0.72;
  rect(ctx, x - w * 0.46, eave, w * 0.92, deck - eave, C.violet, line);
  rect(ctx, x - w * 0.07, eave, w * 0.14, deck - eave, C.turquoise, line);
  for (let i = 0; i < 4; i++) flower(ctx, x, eave + w * (0.09 + i * 0.13), w * 0.055, C.red, C.yellow, line * 0.7, 6);
  [-0.34, -0.19, 0.19, 0.34].forEach((at, i) => {
    rect(ctx, x + at * w - w * 0.012, eave, w * 0.024, deck - eave, C.yellow, line * 0.7);
    horse(ctx, x + at * w, deck - w * (0.18 + (i % 2) * 0.09), w * 0.18, [C.white, C.orange, C.turquoise, C.white][i], [C.red, C.cobalt, C.pink, C.green][i]);
  });
  compartment(ctx, C.yellow, () => ctx.rect(x - w * 0.5, deck, w, y - deck), () => {
    for (let i = 0; i < 9; i++) circle(ctx, x - w * 0.5 + (i + 0.5) * w / 9, (y + deck) / 2, w * 0.042, i % 2 ? C.red : C.turquoise, line);
  }, line);
  const top = eave - w * 0.36;
  const roof = () => {
    ctx.moveTo(x - w * 0.54, eave); ctx.quadraticCurveTo(x - w * 0.16, eave - w * 0.1, x, top);
    ctx.quadraticCurveTo(x + w * 0.16, eave - w * 0.1, x + w * 0.54, eave); ctx.closePath();
  };
  compartment(ctx, C.white, roof, () => {
    for (let i = -4; i < 4; i++) if (i % 2 === 0) poly(ctx, [[x, top], [x + i * w * 0.135, eave], [x + (i + 1) * w * 0.135, eave]], C.red, line);
    stroke(ctx, C.yellow, w * 0.05, () => { ctx.moveTo(x - w * 0.5, eave - w * 0.07); ctx.quadraticCurveTo(x, eave - w * 0.13, x + w * 0.5, eave - w * 0.07); });
  }, line * 1.3);
  for (let i = 0; i < 9; i++) shape(ctx, i % 2 ? C.turquoise : C.yellow, () => ctx.arc(x - w * 0.48 + i * w * 0.12, eave, w * 0.06, 0, Math.PI), line);
  stroke(ctx, INK, line, () => { ctx.moveTo(x, top); ctx.lineTo(x, top - w * 0.14); });
  poly(ctx, [[x, top - w * 0.14], [x + w * 0.14, top - w * 0.1], [x, top - w * 0.06]], C.turquoise, line);
  circle(ctx, x, top, w * 0.035, C.yellow, line);
};

/** A church front with two towers; (x, y) is the middle of its floor. */
const church = (ctx, x, y, w) => {
  const line = w * 0.014;
  const arch = (ax, ay, aw, ah, fill) => shape(ctx, fill, () => {
    ctx.moveTo(ax - aw / 2, ay); ctx.lineTo(ax - aw / 2, ay - ah + aw / 2);
    ctx.arc(ax, ay - ah + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw / 2, ay); ctx.closePath();
  }, line);
  for (const side of [-1, 1]) {
    const tx = x + side * w * 0.37;
    rect(ctx, tx - w * 0.13, y - w * 0.82, w * 0.26, w * 0.82, C.white, line);
    arch(tx, y - w * 0.6, w * 0.11, w * 0.17, C.cobalt);
    circle(ctx, tx, y - w * 0.67, w * 0.028, C.yellow, line);
    arch(tx, y - w * 0.27, w * 0.09, w * 0.14, C.yellow);
    for (const at of [0.52, 0.2]) rect(ctx, tx - w * 0.14, y - w * at, w * 0.28, w * 0.045, C.orange, line);
    shape(ctx, C.turquoise, () => { ctx.ellipse(tx, y - w * 0.82, w * 0.13, w * 0.17, 0, Math.PI, 0); ctx.closePath(); }, line);
    for (const at of [-0.06, 0, 0.06]) dot(ctx, tx + w * at, y - w * 0.89, w * 0.018, C.yellow);
    stroke(ctx, C.yellow, w * 0.025, () => { ctx.moveTo(tx, y - w * 0.99); ctx.lineTo(tx, y - w * 1.09); ctx.moveTo(tx - w * 0.035, y - w * 1.06); ctx.lineTo(tx + w * 0.035, y - w * 1.06); });
  }
  const front = () => {
    ctx.moveTo(x - w * 0.25, y); ctx.lineTo(x - w * 0.25, y - w * 0.56); ctx.lineTo(x, y - w * 0.84);
    ctx.lineTo(x + w * 0.25, y - w * 0.56); ctx.lineTo(x + w * 0.25, y); ctx.closePath();
  };
  compartment(ctx, C.yellow, front, () => dots(ctx, x - w * 0.25, y - w * 0.84, w * 0.5, w * 0.84, C.orange, w * 0.09, w * 0.017), line);
  stroke(ctx, C.red, w * 0.04, () => { ctx.moveTo(x - w * 0.26, y - w * 0.565); ctx.lineTo(x, y - w * 0.85); ctx.lineTo(x + w * 0.26, y - w * 0.565); });
  flower(ctx, x, y - w * 0.54, w * 0.12, C.turquoise, C.red, line);
  arch(x, y, w * 0.26, w * 0.37, C.cobalt);
  arch(x, y, w * 0.18, w * 0.31, C.brown);
  stroke(ctx, INK, line, () => { ctx.moveTo(x, y); ctx.lineTo(x, y - w * 0.31); });
  stroke(ctx, C.yellow, w * 0.022, () => { ctx.moveTo(x, y - w * 0.85); ctx.lineTo(x, y - w * 0.99); ctx.moveTo(x - w * 0.05, y - w * 0.94); ctx.lineTo(x + w * 0.05, y - w * 0.94); });
};

const plant = (ctx, x, y, h, bloom, u) => {
  stroke(ctx, INK, 8 * u, () => { ctx.moveTo(x, y); ctx.quadraticCurveTo(x - h * 0.12, y - h * 0.5, x, y - h); });
  stroke(ctx, C.green, 4 * u, () => { ctx.moveTo(x, y); ctx.quadraticCurveTo(x - h * 0.12, y - h * 0.5, x, y - h); });
  for (const [at, side] of [[0.18, -1], [0.3, 1], [0.52, -1], [0.66, 1]])
    leaf(ctx, x - h * 0.05, y - h * at, -Math.PI / 2 + side * 1.05, h * 0.32, at > 0.4 ? C.leaf : C.green, 3 * u);
  flower(ctx, x, y - h, h * 0.2, bloom, C.yellow, 3 * u);
};

const paintScene = (ctx, W, H) => {
  const u = Math.min(W, H) / 720, wide = W > H;
  rect(ctx, 0, 0, W, H, NIGHT, 0);
  stars(ctx, W, H, u);
  if (wide) {
    moon(ctx, W * 0.135, H * 0.27, 52 * u, u);
    burst(ctx, W * 0.855, H * 0.25, 82 * u, u, [C.pink, C.orange, C.yellow]);
    burst(ctx, W * 0.93, H * 0.45, 46 * u, u, [C.turquoise, C.sky, C.white]);
    burst(ctx, W * 0.758, H * 0.235, 32 * u, u, [C.green, C.leaf, C.pink]);
  } else {
    moon(ctx, 62 * u, 190 * u, 34 * u, u);
    burst(ctx, W - 56 * u, 180 * u, 46 * u, u, [C.pink, C.orange, C.yellow]);
  }

  const ground = H - 62 * u;
  // Two rows of hills, taller at the sides.
  const rows = [
    { y: ground - 50 * u, palette: [[C.violet, C.pink, C.cobalt], [C.cobalt, C.turquoise, C.violet]], n: wide ? 6 : 3, seed: 8, tall: wide ? 150 : 170 },
    { y: ground, palette: [[C.green, C.leaf, C.turquoise], [C.turquoise, C.cobalt, C.green], [C.orange, C.yellow, C.red]], n: wide ? 5 : 3, seed: 13, tall: 110 },
  ];
  rows.forEach((row, index) => {
    const r = seeded(row.seed), step = W / row.n;
    for (let i = 0; i <= row.n; i++) {
      const cx = i * step + (index ? -step * 0.1 : step * 0.15);
      const calm = 1 - 0.4 * Math.max(0, 1 - Math.abs(cx - W / 2) / (W * 0.3));
      const h = row.tall * u * (0.75 + r() * 0.4) * calm;
      hill(ctx, cx - step * 0.75, cx + step * 0.75, row.y + 2, h, row.palette[i % row.palette.length], (i + index * 2) % 4, u);
    }
    rect(ctx, 0, row.y, W, ground - row.y + 4, index ? C.green : C.cobalt, 0);
  });

  const spots = wide ? [0.225, 0.375, 0.435, 0.565, 0.625, 0.775] : [0.44, 0.56];
  spots.forEach((at, i) => house(ctx, W * at, ground - (i % 2 ? 8 : 26) * u, (58 + (i % 3) * 8) * u, [C.cobalt, C.green, C.orange][i % 3], i % 2 ? C.orange : C.red));

  // Paved street with concentric cobbles.
  compartment(ctx, C.orange, () => ctx.rect(0, ground, W, H - ground), () => {
    for (let x = 0; x < W + 40 * u; x += 66 * u) {
      for (const [r, color] of [[38, C.yellow], [27, C.red], [16, C.turquoise], [6, C.white]]) circle(ctx, x, H - 16 * u, r * u, color, 3 * u);
    }
  }, 4 * u);

  if (wide) {
    carousel(ctx, W * 0.135, ground + 14 * u, 250 * u);
    church(ctx, W * 0.868, ground + 14 * u, 220 * u);
    stall(ctx, W * 0.295, ground + 18 * u, 140 * u, C.red);
    stall(ctx, W * 0.71, ground + 18 * u, 140 * u, C.cobalt);
    plant(ctx, W * 0.035, H - 20 * u, 150 * u, C.pink, u);
    plant(ctx, W * 0.965, H - 20 * u, 160 * u, C.red, u);
    plant(ctx, W * 0.375, H - 18 * u, 70 * u, C.turquoise, u);
    plant(ctx, W * 0.63, H - 18 * u, 66 * u, C.pink, u);
    bird(ctx, W * 0.225, H * 0.44, 62 * u, 1, C.turquoise, C.cobalt);
    bird(ctx, W * 0.775, H * 0.4, 62 * u, -1, C.orange, C.red);
  } else {
    carousel(ctx, W * 0.23, ground + 6 * u, W * 0.43);
    church(ctx, W * 0.77, ground + 6 * u, W * 0.39);
    bird(ctx, W * 0.17, H * 0.685, 80 * u, 1, C.turquoise, C.cobalt);
    bird(ctx, W * 0.83, H * 0.675, 80 * u, -1, C.orange, C.red);
    plant(ctx, 26 * u, H - 16 * u, 110 * u, C.pink, u);
    plant(ctx, W - 26 * u, H - 16 * u, 120 * u, C.red, u);
  }

  const flags = [C.pink, C.yellow, C.turquoise, C.orange, C.green, C.white, C.red];
  if (wide) {
    bunting(ctx, 0, 34 * u, W * 0.375, 20 * u, 46 * u, 32 * u, flags);
    bunting(ctx, W * 0.625, 20 * u, W, 34 * u, 46 * u, 32 * u, flags);
  } else {
    bunting(ctx, 0, 22 * u, W * 0.27, 14 * u, 18 * u, 28 * u, flags);
    bunting(ctx, W * 0.73, 14 * u, W, 22 * u, 18 * u, 28 * u, flags);
  }
  border(ctx, W, H, (wide ? 24 : 22) * u, C.cobalt, [C.yellow, C.red, C.turquoise, C.orange]);
};

// ---- The Ferris wheel
const CABINS = 8;
const CX = 120, CY = 124, RADIUS = 88;
const CABIN = [C.red, C.turquoise, C.yellow, C.pink, C.green, C.orange, C.white, C.cobalt];

const paintWheel = (ctx, time) => {
  const turn = time * 0.45;
  const at = (i, n, r = RADIUS) => [CX + Math.cos(turn + (i / n) * TAU) * r, CY + Math.sin(turn + (i / n) * TAU) * r];
  // Hanging frame behind the wheel.
  for (const x of [92, 148]) {
    stroke(ctx, INK, 11, () => { ctx.moveTo(x, -4); ctx.lineTo(CX, CY); });
    stroke(ctx, C.orange, 5, () => { ctx.moveTo(x, -4); ctx.lineTo(CX, CY); });
  }
  for (const [color, width] of [[INK, 6], [C.white, 2]])
    stroke(ctx, color, width, () => { for (let i = 0; i < CABINS; i++) { ctx.moveTo(CX, CY); ctx.lineTo(...at(i, CABINS)); } });
  for (const [r, color] of [[RADIUS, C.turquoise], [RADIUS * 0.55, C.pink]]) {
    stroke(ctx, INK, 11, () => ctx.arc(CX, CY, r, 0, TAU));
    stroke(ctx, color, 6, () => ctx.arc(CX, CY, r, 0, TAU));
  }
  const step = Math.floor(time * 4);
  for (let i = 0; i < 24; i++) if (i % 3) dot(ctx, ...at(i, 24), 2.6, (i + step) % 2 ? C.yellow : C.white);
  circle(ctx, CX, CY, 25, C.yellow, 3);
  for (let i = 0; i < 8; i++) leaf(ctx, CX, CY, turn + (i / 8) * TAU, 23, i % 2 ? C.red : C.orange, 2);
  circle(ctx, CX, CY, 8, C.white, 3);
  for (let i = 0; i < CABINS; i++) {
    const [x, y] = at(i, CABINS), color = CABIN[i];
    stroke(ctx, INK, 3, () => { ctx.moveTo(x, y); ctx.lineTo(x, y + 9); });
    shape(ctx, color, () => {
      ctx.moveTo(x - 14, y + 13); ctx.lineTo(x + 14, y + 13); ctx.lineTo(x + 11, y + 27);
      ctx.quadraticCurveTo(x, y + 31, x - 11, y + 27); ctx.closePath();
    }, 3);
    stroke(ctx, INK, 2.5, () => { ctx.moveTo(x - 10, y + 13); ctx.lineTo(x - 10, y + 6); ctx.moveTo(x + 10, y + 13); ctx.lineTo(x + 10, y + 6); });
    shape(ctx, CABIN[(i + 3) % CABINS], () => { ctx.ellipse(x, y + 7, 15, 8, 0, Math.PI, 0); ctx.closePath(); }, 2.5);
    dot(ctx, x, y + 20, 3, color === C.white ? C.red : C.white);
    dot(ctx, x, y, 3.4, C.yellow);
  }
};

// ---- Confetti and paper scraps
const sprite = (width, height, paint) => ({ width, height, paint });
const sprites = [
  sprite(14, 14, (ctx) => { circle(ctx, 7, 7, 5.5, C.pink, 1.5); dot(ctx, 7, 7, 1.8, C.white); }),
  sprite(16, 14, (ctx) => poly(ctx, [[1, 2], [15, 1], [14, 13], [11, 10], [8, 13], [5, 10], [2, 13]], C.turquoise, 1.5)),
  sprite(9, 18, (ctx) => rect(ctx, 2, 1.5, 5, 15, C.yellow, 1.5)),
  sprite(15, 14, (ctx) => poly(ctx, [[7.5, 1], [14, 13], [1, 12]], C.orange, 1.5)),
  sprite(14, 18, (ctx) => { poly(ctx, [[7, 1], [13, 9], [7, 17], [1, 9]], C.green, 1.5); dot(ctx, 7, 9, 2, C.white); }),
  sprite(20, 10, (ctx) => stroke(ctx, C.red, 3.5, () => { ctx.moveTo(2, 7); ctx.bezierCurveTo(7, -3, 12, 14, 18, 3); })),
];

// ---- A kite flying to the right, its tail waving behind
const paintKite = (ctx, frame) => {
  const phase = (frame / 6) * TAU;
  const tail = (i) => [142 - i * 19, 58 + Math.sin(phase - i * 1.1) * (4 + i * 2.2) + i * 1.5];
  for (const [color, width] of [[INK, 4], [C.white, 1.5]])
    stroke(ctx, color, width, () => { ctx.moveTo(...tail(0)); for (let i = 1; i <= 6; i++) ctx.lineTo(...tail(i)); });
  for (let i = 1; i <= 6; i++) {
    const [x, y] = tail(i), color = [C.yellow, C.pink, C.turquoise, C.orange, C.green, C.red][i - 1];
    poly(ctx, [[x, y], [x - 7, y - 9], [x - 7, y + 9]], color, 2);
    poly(ctx, [[x, y], [x + 7, y - 9], [x + 7, y + 9]], color, 2);
  }
  const lean = Math.sin(phase) * 3;
  const nose = [216, 50 + lean], top = [168, 7], end = [140, 58], low = [174, 103];
  const mid = [174, 55 + lean / 2];
  [[top, nose, C.red], [nose, low, C.yellow], [low, end, C.turquoise], [end, top, C.orange]].forEach(([a, b, color], i) => {
    compartment(ctx, color, () => { ctx.moveTo(...mid); ctx.lineTo(...a); ctx.lineTo(...b); ctx.closePath(); }, () => {
      const x = (mid[0] + a[0] + b[0]) / 3, y = (mid[1] + a[1] + b[1]) / 3;
      if (i % 2) rings(ctx, x, y, 24, [INK, C.red], 6, 2);
      else dots(ctx, x - 30, y - 30, 60, 60, C.white, 10, 2.4);
    }, 3.5);
  });
  flower(ctx, ...mid, 15, C.white, C.cobalt, 2.5, 7);
};

export default {
  gift: pinataGift,
  id: "fiestas-agostinas",
  background: NIGHT,
  pixelated: false,
  font: { family: '"Baloo 2"', google: "Baloo+2:wght@700;800" },
  colors: { number: C.yellow, numberShadow: C.red, text: "#ffffff", outline: "#100a30", accent: "#5ff2e4" },
  lights: ["255,204,41", "242,103,159", "19,181,173", "245,130,31"],
  paintScene,
  object: { width: 240, height: 250, fps: 15, paint: paintWheel },
  particles: { sprites, density: 0.8, speed: [28, 62], sway: [12, 32], spin: true, pile: [C.pink, C.yellow, C.turquoise, C.orange, C.white] },
  flyer: { width: 220, height: 110, frames: 6, paint: paintKite },
};
