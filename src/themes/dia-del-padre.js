import { socksGift } from "./_gifts.js";
// Día del Padre: a sixties comic book. A hero dad grills in a towel cape, a trophy turns.
const INK = "#191210";
const PAPER = "#fbefcf";
const RED = "#d93a2b";
const YELLOW = "#f8c332";
const CYAN = "#35b4c9";
const BLUE = "#17506e";
const NAVY = "#102f4a";
const GREEN = "#6f9a45";
const LEAF = "#3f7f4a";
const BROWN = "#a8682f";
const SKIN = "#d59a6a";
const STEEL = "#b9c6c9";
const TAU = Math.PI * 2;

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- Inking tools
/** Traces a list of points; a point of four numbers is a curve: control, then end. */
const trace = (ctx, points, close = true) => {
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (p.length === 4) ctx.quadraticCurveTo(...p);
    else ctx.lineTo(...p);
  }
  if (close) ctx.closePath();
};

/** A flat ink printed slightly out of register, then the black line on top. */
const inked = (ctx, color, path, width = 3, slip = 2) => {
  if (color) {
    ctx.save();
    ctx.translate(slip, slip * 0.6);
    ctx.beginPath();
    path();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }
  if (!width) return;
  ctx.beginPath();
  path();
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
};

const shape = (ctx, color, points, width, slip) => inked(ctx, color, () => trace(ctx, points), width, slip);
const oval = (ctx, color, x, y, rx, ry, width, slip, turn = 0) =>
  inked(ctx, color, () => ctx.ellipse(x, y, rx, ry, turn, 0, TAU), width, slip);

/** A brush stroke along a curve, thick in the middle and pointed at both ends. */
const brush = (ctx, x0, y0, cx, cy, x1, y1, width, color = INK) => {
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  const nx = (-(y1 - y0) / length) * width, ny = ((x1 - x0) / length) * width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx + nx, cy + ny, x1, y1);
  ctx.quadraticCurveTo(cx - nx, cy - ny, x0, y0);
  ctx.fillStyle = color;
  ctx.fill();
};

/** A limb: one thick line in ink with a thinner one in colour inside. */
const limb = (ctx, color, points, width) => {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [paint, size] of [[INK, width + 6], [color, width]]) {
    ctx.beginPath();
    trace(ctx, points, false);
    ctx.strokeStyle = paint;
    ctx.lineWidth = size;
    ctx.stroke();
  }
};

/** Ben-Day dots inside a path. `size(x, y)` is the radius at each dot. All dots are one fill. */
const halftone = (ctx, path, [x, y, w, h], step, size, color = INK, alpha = 0.35) => {
  ctx.save();
  ctx.beginPath();
  path();
  ctx.clip();
  ctx.beginPath();
  let odd = false;
  for (let py = y; py < y + h + step; py += step * 0.866, odd = !odd)
    for (let px = x + (odd ? step / 2 : 0); px < x + w + step; px += step) {
      const r = Math.min(step * 0.55, size(px, py));
      if (r < 0.35) continue;
      ctx.moveTo(px + r, py);
      ctx.arc(px, py, r, 0, TAU);
    }
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
};

/** Dots that grow from left to right across the box: the shadow side. */
const shade = (ctx, points, box, color = INK, alpha = 0.3, step = 7) =>
  halftone(ctx, () => trace(ctx, points), box, step, (px) => ((px - box[0]) / box[2] - 0.35) * step * 0.75, color, alpha);

const star = (ctx, color, x, y, outer, inner, spikes, seed, width = 4) => {
  const r = seeded(seed);
  const points = Array.from({ length: spikes * 2 }, (_, i) => {
    const a = (i / (spikes * 2)) * TAU, d = i % 2 ? inner : outer * (0.72 + r() * 0.42);
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  });
  shape(ctx, color, points, width, 3);
};

// ---- The backyard. Every prop stands on (0, 0).
const moustache = (ctx, x, y, s, color, width) => {
  const half = (d) => [
    [x, y - 3 * s],
    [x + d * 12 * s, y - 12 * s, x + d * 22 * s, y - 2 * s],
    [x + d * 29 * s, y + 4 * s, x + d * 34 * s, y - 7 * s],
    [x + d * 34 * s, y + 13 * s, x + d * 18 * s, y + 10 * s],
    [x + d * 7 * s, y + 8 * s, x, y + 3 * s],
  ];
  inked(ctx, color, () => { trace(ctx, half(1)); trace(ctx, half(-1)); }, width, 0);
};

const palm = (ctx, lean, height) => {
  const top = [lean, -height];
  const trunk = [[-17, 0], [-10 + lean * 0.1, -height * 0.55, lean - 8, -height], [lean + 8, -height], [6 + lean * 0.25, -height * 0.55, 17, 0]];
  shape(ctx, BROWN, trunk, 4);
  shade(ctx, trunk, [-20, -height, 45 + Math.abs(lean), height], INK, 0.4);
  for (let i = 1; i < 11; i++) {
    const t = i / 11, x = 2 * t * (1 - t) * (lean * 0.12) + t * t * lean, y = -height * t;
    brush(ctx, x - 14 + t * 5, y - 3, x, y + 8, x + 14 - t * 5, y - 3, 6);
  }
  const fronds = [[-112, 34], [-96, -40], [-42, -82], [36, -86], [98, -44], [114, 30]];
  fronds.forEach(([dx, dy], i) => {
    const [x, y] = top, ex = x + dx, ey = y + dy;
    const mx = x + dx * 0.45, my = y + dy * 0.5 - 52;
    const points = [[x, y], [mx, my, ex, ey]];
    // The ragged lower edge of the leaf, walking back to the crown.
    for (let k = 4; k > 0; k--) {
      const t = k / 5, u = 1 - t;
      const px = u * u * x + 2 * u * t * mx + t * t * ex, py = u * u * y + 2 * u * t * my + t * t * ey;
      points.push([px + dx * 0.02, py + 36 - t * 12], [px - dx * 0.04, py + 15]);
    }
    shape(ctx, i % 2 ? LEAF : GREEN, points, 3.5);
    brush(ctx, x, y, mx, my + 12, ex, ey, 4);
  });
  for (const [x, y] of [[-13, 4], [11, 8], [0, 18]]) oval(ctx, "#7a4a22", top[0] + x, top[1] + y, 11, 12, 3);
};

const hammock = (ctx, x0, x1, y) => {
  const mid = (x0 + x1) / 2, w = x1 - x0;
  brush(ctx, x0, y - 62, x0 + w * 0.08, y - 26, x0 + w * 0.17, y - 6, 3);
  brush(ctx, x1, y - 62, x1 - w * 0.08, y - 26, x1 - w * 0.17, y - 6, 3);
  const bed = [[x0 + w * 0.15, y - 10], [mid, y + 44, x1 - w * 0.15, y - 10], [mid, y + 98, x0 + w * 0.15, y - 10]];
  shape(ctx, RED, bed, 4);
  ctx.save();
  ctx.beginPath();
  trace(ctx, bed);
  ctx.clip();
  for (let i = 0; i < 9; i++) brush(ctx, x0 + w * 0.2 + i * w * 0.075, y - 12, x0 + w * 0.2 + i * w * 0.075 + 8, y + 30, x0 + w * 0.2 + i * w * 0.075, y + 76, 9, i % 2 ? YELLOW : PAPER);
  ctx.restore();
  inked(ctx, null, () => trace(ctx, bed), 4);
  shade(ctx, bed, [x0, y, w, 70]);
  for (let i = 1; i < 12; i++) {
    const t = i / 12, px = x0 + w * 0.15 + w * 0.7 * t, py = y - 10 + 108 * t * (1 - t) * 2;
    brush(ctx, px, py - 2, px + 3, py + 8, px - 1, py + 17, 2.5);
  }
};

/** The hero, seen from behind: towel cape, shorts, socks with sandals, spatula in hand. */
const dad = (ctx) => {
  for (const d of [-1, 1]) {
    limb(ctx, SKIN, [[d * 18, -92], [d * 23, -20]], 20);
    limb(ctx, PAPER, [[d * 22.4, -34], [d * 23, -13]], 20);
    brush(ctx, d * 32, -37, d * 22, -32, d * 13, -37, 3, RED);
    brush(ctx, d * 32, -31, d * 22, -26, d * 13, -31, 3, BLUE);
    shape(ctx, "#7a4a22", [[d * 10, -13], [d * 36, -13], [d * 42, -2, d * 36, 1], [d * 9, 1]], 4);
    brush(ctx, d * 9, -12, d * 24, -18, d * 37, -11, 6);
    brush(ctx, d * 28, -76, d * 24, -66, d * 29, -55, 2);
  }
  const shorts = [[-35, -140], [35, -140], [40, -80], [7, -78], [0, -106], [-7, -78], [-40, -80]];
  shape(ctx, "#2f6f8c", shorts, 4);
  shade(ctx, shorts, [-40, -140, 80, 62]);
  // Right arm up with the spatula, left hand on the hip.
  limb(ctx, SKIN, [[30, -188], [66, -163], [87, -195]], 17);
  limb(ctx, INK, [[86, -198], [105, -232]], 3);
  shape(ctx, STEEL, [[94, -234], [112, -224], [129, -250], [110, -262]], 3.5);
  oval(ctx, "#8d3f24", 118, -258, 16, 8, 3.5, 2, -0.5);
  oval(ctx, SKIN, 88, -197, 11, 11, 4);
  limb(ctx, SKIN, [[-30, -188], [-64, -156], [-34, -133]], 17);
  limb(ctx, PAPER, [[29, -189], [47, -176]], 22);
  limb(ctx, PAPER, [[-29, -189], [-46, -173]], 22);
  // The towel, lifted by a heroic breeze.
  const cape = [[-30, -198], [30, -198], [38, -150, 40, -96], [14, -108, -10, -86], [-42, -92, -70, -70], [-102, -66, -118, -94], [-78, -112, -62, -140], [-48, -176, -30, -198]];
  shape(ctx, RED, cape, 5, 3);
  ctx.save();
  ctx.beginPath();
  trace(ctx, cape);
  ctx.clip();
  for (const [y, size] of [[-126, 11], [-108, 5]]) brush(ctx, -125, y + 24, -30, y - 20, 55, y, size, PAPER);
  ctx.restore();
  inked(ctx, null, () => trace(ctx, cape), 5);
  shade(ctx, cape, [-110, -198, 150, 130]);
  brush(ctx, -10, -192, -22, -140, -62, -88, 5);
  brush(ctx, 8, -188, 10, -145, -4, -100, 4);
  brush(ctx, 20, -180, 30, -150, 30, -112, 3);
  for (let i = 0; i < 9; i++) brush(ctx, -112 + i * 6.5, -87 + i * 2.6, -114 + i * 6.5, -79 + i * 2.6, -120 + i * 6.5, -73 + i * 2.6, 2);
  // Back of the head: ears, hair and the bald spot.
  oval(ctx, SKIN, -27, -222, 8, 11, 4);
  oval(ctx, SKIN, 27, -222, 8, 11, 4);
  oval(ctx, SKIN, 0, -226, 27, 29, 4);
  shape(ctx, "#2a1b16", [[-27, -228], [-27, -256, -2, -257], [28, -258, 27, -226], [22, -194, 0, -198], [-23, -195, -27, -228]], 3);
  oval(ctx, SKIN, 1, -241, 13, 9, 2.5);
  brush(ctx, -5, -245, 1, -249, 8, -245, 2, PAPER);
  shape(ctx, RED, [[-31, -199], [0, -189, 31, -199], [27, -188], [0, -179, -27, -188]], 4);
  oval(ctx, RED, 0, -185, 9, 7, 3.5);
};

const puff = (ctx, x, y, r) => {
  oval(ctx, PAPER, x, y, r, r * 0.85, 3, 2);
  brush(ctx, x - r * 0.6, y + r * 0.15, x - r * 0.2, y + r * 0.75, x + r * 0.55, y + r * 0.35, 2.5);
};

const grill = (ctx) => {
  // The smoke is one billowing cloud: all the ink first, then the paper over it.
  const smoke = [[-16, -96, 11], [-4, -112, 15], [-18, -130, 14], [-2, -148, 19], [18, -164, 16], [6, -184, 22], [-16, -200, 17], [2, -220, 24], [30, -222, 18]];
  for (const [color, grow] of [[INK, 4], [PAPER, 0]]) {
    ctx.beginPath();
    for (const [x, y, r] of smoke) {
      ctx.moveTo(x + r + grow, y);
      ctx.arc(x, y, r + grow, 0, TAU);
    }
    ctx.fillStyle = color;
    ctx.fill();
  }
  for (const [x, y, r] of smoke.slice(2)) brush(ctx, x - r * 0.7, y + r * 0.1, x - r * 0.3, y + r * 0.8, x + r * 0.5, y + r * 0.45, 2.2);
  limb(ctx, "#59666c", [[-30, -58], [-46, -4]], 6);
  limb(ctx, "#59666c", [[30, -58], [46, -4]], 6);
  limb(ctx, "#59666c", [[-38, -30], [38, -30]], 3);
  oval(ctx, INK, -47, -5, 8, 8, 2);
  oval(ctx, INK, 47, -5, 8, 8, 2);
  for (const [x, turn] of [[-24, -0.2], [8, 0.15], [35, -0.1]]) oval(ctx, "#a4452a", x, -82, 19, 7, 3.5, 2, turn);
  const bowl = [[-58, -80], [58, -80], [52, -46, 0, -44], [-52, -46, -58, -80]];
  shape(ctx, RED, bowl, 5);
  shade(ctx, bowl, [-58, -80, 116, 38]);
  brush(ctx, -46, -70, -38, -56, -16, -51, 3, PAPER);
  limb(ctx, STEEL, [[-64, -82], [64, -82]], 4);
  for (const [x, h] of [[-38, 14], [42, 18]]) shape(ctx, YELLOW, [[x - 8, -87], [x - 7, -96, x + 1, -87 - h], [x, -96, x + 9, -87]], 2.5);
};

const wheel = (ctx, x) => {
  oval(ctx, INK, x, -30, 33, 33, 3);
  oval(ctx, PAPER, x, -30, 19, 19, 3);
  oval(ctx, STEEL, x, -30, 10, 10, 3);
  brush(ctx, x - 26, -38, x - 24, -56, x - 4, -58, 3, STEEL);
};

const truck = (ctx) => {
  // Nose to the left, looking into the picture.
  const body = [[-150, -40], [-154, -78, -126, -88], [-78, -96], [-60, -150, -36, -156], [28, -156], [44, -152, 46, -134], [48, -98], [150, -98], [152, -36], [118, -34], [112, -74, 84, -72], [50, -70, 50, -34], [-60, -34], [-66, -74, -94, -72], [-126, -70, -128, -36]];
  oval(ctx, INK, -94, -34, 36, 34, 0);
  oval(ctx, INK, 84, -34, 36, 34, 0);
  shape(ctx, CYAN, body, 5, 3);
  shade(ctx, body, [-150, -156, 300, 122], NAVY, 0.45, 8);
  shape(ctx, PAPER, [[-62, -100], [-48, -138, -34, -142], [-8, -142], [-8, -100]], 4);
  shape(ctx, PAPER, [[4, -142], [26, -142], [34, -138, 34, -100], [4, -100]], 4);
  brush(ctx, -48, -108, -40, -128, -26, -136, 4, CYAN);
  brush(ctx, -36, -106, -30, -118, -22, -124, 3, CYAN);
  brush(ctx, -2, -96, 0, -66, -2, -36, 2);
  brush(ctx, 42, -96, 44, -66, 40, -36, 2);
  brush(ctx, 16, -88, 24, -90, 32, -88, 3);
  for (const x of [68, 94, 120]) brush(ctx, x, -94, x + 3, -86, x, -76, 3);
  brush(ctx, -122, -82, -100, -96, -70, -84, 4, PAPER);
  oval(ctx, YELLOW, -137, -68, 9, 10, 3.5);
  limb(ctx, STEEL, [[-158, -40], [-128, -40]], 9);
  limb(ctx, STEEL, [[128, -40], [158, -40]], 9);
  shape(ctx, RED, [[140, -90], [151, -90], [151, -70], [140, -70]], 3);
  wheel(ctx, -94);
  wheel(ctx, 84);
};

const chair = (ctx) => {
  limb(ctx, "#cfd6d0", [[-34, -62], [-42, -10]], 7);
  limb(ctx, "#cfd6d0", [[34, -62], [42, -10]], 7);
  const back = [[-40, -62], [-47, -138], [-44, -156, -26, -157], [26, -157], [44, -156, 47, -138], [40, -62]];
  shape(ctx, "#fffdf4", back, 4.5);
  for (const x of [-22, -7, 8, 23]) shape(ctx, BLUE, [[x - 4, -138], [x + 3, -138], [x + 2, -86], [x - 3, -86]], 2.5, 0);
  shade(ctx, back, [-46, -157, 92, 95], BLUE, 0.35, 6);
  for (const d of [-1, 1]) {
    limb(ctx, "#fffdf4", [[d * 41, -104], [d * 58, -100, d * 56, -76], [d * 63, -2]], 8);
    limb(ctx, "#fffdf4", [[d * 36, -62], [d * 40, -4]], 9);
  }
  shape(ctx, "#fffdf4", [[-42, -68], [42, -68], [54, -52], [-54, -52]], 4.5);
  brush(ctx, -48, -52, 0, -44, 48, -52, 4);
};

const toolbox = (ctx) => {
  // Hammer and wrench stick out of the open box.
  limb(ctx, BROWN, [[-34, -50], [-58, -112]], 9);
  shape(ctx, STEEL, [[-82, -108], [-42, -126], [-36, -112], [-52, -105], [-55, -111], [-77, -95]], 4);
  limb(ctx, STEEL, [[18, -50], [46, -108]], 11);
  inked(ctx, STEEL, () => { ctx.arc(51, -119, 18, -0.65, 4.65); ctx.lineTo(50, -119); ctx.closePath(); }, 4);
  const box = [[-70, -62], [70, -62], [64, 0], [-64, 0]];
  shape(ctx, RED, box, 5);
  shade(ctx, box, [-70, -62, 140, 62]);
  shape(ctx, "#b52d22", [[-74, -68], [74, -68], [72, -54], [-72, -54]], 4);
  shape(ctx, YELLOW, [[-11, -59], [11, -59], [11, -38], [-11, -38]], 3.5);
  brush(ctx, -52, -44, -56, -24, -48, -10, 4, PAPER);
};

const radio = (ctx) => {
  brush(ctx, 30, -70, 50, -102, 66, -130, 3);
  oval(ctx, RED, 66, -130, 4, 4, 2.5);
  limb(ctx, STEEL, [[-30, -66], [-26, -84, 0, -84], [26, -84, 30, -66]], 5);
  const body = [[-52, -60], [-50, -70, -40, -70], [42, -70], [54, -70, 54, -58], [52, -10], [52, 0, 40, 0], [-42, 0], [-54, 0, -53, -12]];
  shape(ctx, YELLOW, body, 4.5);
  shade(ctx, body, [-54, -70, 108, 70], RED, 0.6, 6);
  oval(ctx, PAPER, -23, -33, 23, 23, 4);
  halftone(ctx, () => ctx.arc(-23, -33, 19, 0, TAU), [-42, -52, 38, 38], 7, () => 2.2, INK, 0.9);
  shape(ctx, PAPER, [[9, -58], [44, -58], [44, -40], [9, -40]], 3);
  brush(ctx, 27, -57, 29, -49, 27, -41, 2.5, RED);
  oval(ctx, CYAN, 17, -20, 8, 8, 3);
  oval(ctx, CYAN, 39, -20, 8, 8, 3);
  for (const [x, y] of [[-72, -96], [-92, -66]]) {
    limb(ctx, PAPER, [[x + 7, y - 2], [x + 7, y - 30], [x + 18, y - 22]], 2.5);
    oval(ctx, PAPER, x, y, 9, 7, 3.5, 0, -0.4);
  }
};

const paintScene = (ctx, W, H) => {
  const tall = H > W * 1.2;
  const s = tall ? W / 390 : Math.min(H / 720, W / 1280);
  const cx = W / 2, cy = H * 0.36, far = Math.hypot(W, H);
  const at = (x, y, scale, draw) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    draw(ctx);
    ctx.restore();
  };

  // Sunburst in two close blues, so the countdown stays readable.
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1d6382";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU + 0.05;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * far, cy + Math.sin(a) * far);
    ctx.lineTo(cx + Math.cos(a + TAU / 48) * far, cy + Math.sin(a + TAU / 48) * far);
    ctx.fill();
  }
  const everywhere = () => ctx.rect(0, 0, W, H);
  const spread = (x, y) => Math.hypot((x - cx) / (W * 0.62), (y - cy) / (H * 0.72));
  halftone(ctx, everywhere, [0, 0, W, H], 12 * Math.max(0.75, s), (x, y) => (spread(x, y) - 0.48) * 10 * s, NAVY, 0.9);

  // Focus lines coming in from the edges.
  const r = seeded(17);
  for (let i = 0; i < (tall ? 50 : 84); i++) {
    const a = r() * TAU, dx = Math.cos(a), dy = Math.sin(a);
    const edge = Math.min(Math.abs((dx > 0 ? W - cx : cx) / dx), Math.abs((dy > 0 ? H - cy : cy) / dy));
    const inner = edge - (25 + r() * 90) * s, wide = (1.5 + r() * 3.5) * s;
    ctx.beginPath();
    ctx.moveTo(cx + dx * inner, cy + dy * inner);
    ctx.lineTo(cx + dx * edge - dy * wide, cy + dy * edge + dx * wide);
    ctx.lineTo(cx + dx * edge + dy * wide, cy + dy * edge - dx * wide);
    ctx.fillStyle = r() > 0.75 ? PAPER : INK;
    ctx.fill();
  }

  // Starbursts and twinkles in the upper sides.
  const bursts = tall ? [[W * 0.1, H * 0.13, 30, 5], [W * 0.91, H * 0.2, 26, 9]] : [[W * 0.14, H * 0.2, 66, 5], [W * 0.85, H * 0.27, 86, 9]];
  for (const [x, y, size, seed] of bursts) {
    star(ctx, RED, x, y, size * s * 1.15, size * s * 0.62, 13, seed, 4 * s);
    star(ctx, YELLOW, x, y, size * s * 0.78, size * s * 0.4, 11, seed + 1, 3 * s);
    star(ctx, PAPER, x, y, size * s * 0.36, size * s * 0.14, 5, seed + 2, 2.5 * s);
  }
  for (const [x, y] of [[0.24, 0.09], [0.07, 0.4], [0.76, 0.11], [0.94, 0.45]]) {
    const q = 13 * s;
    shape(ctx, PAPER, [[W * x, H * y - q], [W * x, H * y, W * x + q, H * y], [W * x, H * y, W * x, H * y + q], [W * x, H * y, W * x - q, H * y], [W * x, H * y, W * x, H * y - q]], 2.5 * s, 1);
  }

  // Far hills, fence and lawn.
  const horizon = H - (tall ? 190 : 165) * s;
  const hills = [[0, horizon], [0, horizon - 92 * s], [W * 0.16, horizon - 150 * s, W * 0.34, horizon - 56 * s], [W * 0.5, horizon - 20 * s, W * 0.66, horizon - 62 * s], [W * 0.83, horizon - 140 * s, W, horizon - 78 * s], [W, horizon]];
  shape(ctx, "#2c7d74", hills, 4 * s, 0);
  halftone(ctx, () => trace(ctx, hills), [0, horizon - 150 * s, W, 150 * s], 9 * s, (x, y) => ((y - horizon) / (110 * s) + 1) * 4 * s, NAVY, 0.55);
  for (let x = -10 * s, i = 0; x < W; x += 34 * s, i++) {
    const h = (46 + (i % 3) * 3) * s;
    shape(ctx, "#e6cf95", [[x, horizon + 12 * s], [x + 2 * s, horizon - h], [x + 14 * s, horizon - h - 13 * s], [x + 27 * s, horizon - h], [x + 28 * s, horizon + 12 * s]], 3 * s, 2 * s);
    brush(ctx, x + 19 * s, horizon - h + 4 * s, x + 24 * s, horizon - 20 * s, x + 20 * s, horizon + 8 * s, 3 * s, BROWN);
  }
  const lawn = [[0, horizon + 6 * s], [W * 0.3, horizon - 8 * s, W * 0.55, horizon + 4 * s], [W * 0.8, horizon + 16 * s, W, horizon], [W, H], [0, H]];
  shape(ctx, GREEN, lawn, 5 * s, 0);
  halftone(ctx, () => trace(ctx, lawn), [0, horizon - 10 * s, W, H - horizon + 10 * s], 10 * s, (x, y) => ((y - horizon) / (H - horizon) - 0.1) * 6 * s, "#1f4d34", 0.8);
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = horizon + 24 * s + r() * (H - horizon - 24 * s);
    for (const d of [-1, 0, 1]) brush(ctx, x + d * 5 * s, y, x + d * 7 * s, y - 7 * s, x + d * 11 * s, y - (13 - Math.abs(d) * 3) * s, 2.2 * s);
  }
  const shadow = (x, y, w) => {
    ctx.save();
    halftone(ctx, () => ctx.ellipse(x, y, w, w * 0.14, 0, 0, TAU), [x - w, y - w * 0.14, w * 2, w * 0.28], 7 * s, () => 3.4 * s, INK, 0.55);
    ctx.restore();
  };

  // Props: [x, y, scale]. Portrait keeps them in two rows around the gift.
  const back = H - (tall ? 140 : 112) * s, front = H - (tall ? 14 : 18) * s;
  const L = tall
    ? { palms: [22, 180, back, 0.48], dad: [72, front, 0.6], grill: [142, front, 0.52], truck: [W - 82 * s, back, 0.5], box: [W - 126 * s, front, 0.52], chair: [W - 40 * s, front, 0.62] }
    : { palms: [46, 446, back, 0.95], dad: [136, front, 1.02], grill: [262, front, 0.95], truck: [W - 184 * s, H - 154 * s, 1.05], box: [W - 320 * s, front, 0.92], chair: [W - 92 * s, front, 1.05] };
  const [px0, px1, py, ps] = L.palms;
  at(px0 * s, py, ps * s, () => palm(ctx, -16, 330));
  at(px1 * s, py, ps * s, () => palm(ctx, 14, 270));
  at(px0 * s, py, ps * s, () => hammock(ctx, -5, (px1 - px0) / ps + 9, -112));
  const [tx, ty, ts] = L.truck;
  shadow(tx, ty, 165 * ts * s);
  at(tx, ty, ts * s, truck);
  const [dx, dy, ds] = L.dad, [gx, gy, gs] = L.grill;
  shadow(gx * s, gy, 66 * gs * s);
  at(gx * s, gy, gs * s, grill);
  shadow(dx * s, dy, 62 * ds * s);
  at(dx * s, dy, ds * s, dad);
  const [bx, by, bs] = L.box;
  shadow(bx, by, 92 * bs * s);
  at(bx, by, bs * s, toolbox);
  at(bx - 6 * s * bs, by - 68 * s * bs, bs * s * 0.85, radio);
  const [kx, ky, ks] = L.chair;
  shadow(kx, ky, 72 * ks * s);
  at(kx, ky, ks * s, chair);

  // The panel border of the comic page.
  const gutter = 9 * s;
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = gutter * 2;
  ctx.strokeRect(0, 0, W, H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5 * s;
  ctx.strokeRect(gutter, gutter, W - gutter * 2, H - gutter * 2);
};

// ---- The trophy. Its profile is round, so only handles, flutes and emblems move.
const CUP = [[44, 72], [156, 72], [154, 130, 126, 150], [114, 158, 110, 168], [90, 168], [86, 158, 74, 150], [46, 130, 44, 72]];
const STEM = [[90, 166], [110, 166], [106, 182, 118, 194], [82, 194], [94, 182, 90, 166]];
const BASE = [[66, 206], [70, 192, 100, 192], [130, 192, 134, 206], [134, 228], [100, 242, 66, 228]];
const GOLD_DARK = "#b9621c";

const handle = (ctx, angle) => {
  const side = Math.sin(angle), front = Math.cos(angle);
  const x = (r) => 100 + r * side;
  const path = () => {
    ctx.moveTo(x(50), 86);
    ctx.bezierCurveTo(x(96), 66, x(102), 126, x(34), 144);
  };
  ctx.lineCap = "round";
  for (const [color, width, dx] of [[INK, 19, 0], [front < 0 ? GOLD_DARK : YELLOW, 10, 0], [PAPER, 2.5, -2.5]]) {
    ctx.save();
    ctx.translate(dx, dx);
    ctx.beginPath();
    path();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  }
};

const emblem = (ctx, angle, front) => {
  const facing = Math.cos(angle);
  if (facing < 0.08) return;
  ctx.save();
  ctx.translate(100 + Math.sin(angle) * 50, 108);
  ctx.scale(facing, 1);
  oval(ctx, front ? PAPER : RED, 0, 0, 30, 27, 4, 1.5);
  if (front) moustache(ctx, 0, -1, 0.74, INK, 2);
  else star(ctx, YELLOW, 0, 1, 20, 9, 5, 3, 3);
  ctx.restore();
};

const paintTrophy = (ctx, time) => {
  const turn = time * 1.5;
  // Ribbon, chain and ring.
  shape(ctx, RED, [[91, -4], [109, -4], [106, 18], [100, 13], [94, 18]], 3);
  for (let i = 0; i < 3; i++) {
    const wide = (i + Math.floor(turn * 2)) % 2 ? 7 : 3;
    oval(ctx, null, 100, 21 + i * 11, wide, 8, 6, 0);
    ctx.strokeStyle = YELLOW;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const handles = [turn + Math.PI / 2, turn - Math.PI / 2];
  for (const a of handles) if (Math.cos(a) < 0) handle(ctx, a);

  for (const [part, box] of [[BASE, [66, 192, 68, 50]], [STEM, [82, 166, 36, 28]], [CUP, [44, 72, 112, 96]]]) {
    shape(ctx, YELLOW, part, 5.5, 2.5);
    shade(ctx, part, box, RED, 0.85, 7);
  }
  shape(ctx, RED, [[66, 208], [100, 220, 134, 208], [134, 220], [100, 233, 66, 220]], 3.5, 1);

  // Flutes go round with the cup.
  for (let i = 0; i < 10; i++) {
    const a = turn + (i / 10) * TAU, side = Math.sin(a), facing = Math.cos(a);
    if (facing < 0.1) continue;
    brush(ctx, 100 + side * 50, 133, 100 + side * 41, 148, 100 + side * 17, 162, 1 + facing * 3.5);
  }
  brush(ctx, 46, 130, 100, 143, 154, 130, 4);

  // Lid, knob and lip.
  shape(ctx, YELLOW, [[54, 72], [62, 54, 100, 52], [138, 54, 146, 72]], 5, 2);
  oval(ctx, YELLOW, 100, 49, 10, 9, 4.5);
  oval(ctx, null, 100, 39, 4.5, 4.5, 5, 0);
  oval(ctx, YELLOW, 100, 73, 60, 8, 5, 2);
  brush(ctx, 60, 72, 80, 77, 112, 77, 2.5, PAPER);

  // Fixed reflections: the light does not turn.
  brush(ctx, 57, 82, 52, 112, 68, 136, 6, PAPER);
  brush(ctx, 68, 60, 76, 56, 90, 55, 3, PAPER);
  brush(ctx, 76, 200, 72, 208, 76, 214, 3, PAPER);

  emblem(ctx, turn, true);
  emblem(ctx, turn + Math.PI, false);
  for (const a of handles) if (Math.cos(a) >= 0) handle(ctx, a);

  // A twinkle that comes and goes.
  const glint = Math.max(0, Math.sin(time * 2.6)) * 13;
  if (glint > 2) star(ctx, PAPER, 148, 66, glint * 1.4, glint * 0.28, 4, 2, 2);
};

// ---- Falling: moustaches, bolts, nuts and little ties
const sprite = (width, height, paint) => ({ width, height, paint });
const tie = (color, stripe) => sprite(18, 34, (ctx) => {
  const blade = [[6, 8], [12, 8], [16, 26], [9, 32], [2, 26]];
  shape(ctx, color, blade, 2, 0.8);
  brush(ctx, 4, 21, 9, 17, 14, 16, 2.5, stripe);
  brush(ctx, 3, 27, 9, 23, 15, 22, 2.5, stripe);
  shape(ctx, color, [[4, 2], [14, 2], [11, 9], [7, 9]], 2, 0.8);
});
const sprites = [
  sprite(36, 18, (ctx) => moustache(ctx, 18, 8, 0.48, "#2a1b16", 1.5)),
  tie(RED, PAPER),
  sprite(16, 28, (ctx) => {
    shape(ctx, STEEL, [[5, 9], [11, 9], [11, 25], [8, 27], [5, 25]], 2, 0.8);
    for (const y of [15, 19, 23]) brush(ctx, 4, y, 8, y + 2, 12, y - 1, 1.5);
    shape(ctx, STEEL, [[2, 3], [5, 1.5], [11, 1.5], [14, 3], [14, 10], [2, 10]], 2, 0.8);
    brush(ctx, 6, 3, 5, 6, 6, 9, 1.2);
  }),
  sprite(36, 18, (ctx) => moustache(ctx, 18, 8, 0.48, BROWN, 1.8)),
  sprite(22, 22, (ctx) => {
    shape(ctx, YELLOW, [0, 1, 2, 3, 4, 5].map((i) => [11 + Math.cos((i / 6) * TAU) * 10, 11 + Math.sin((i / 6) * TAU) * 10]), 2, 0.8);
    oval(ctx, BLUE, 11, 11, 4, 4, 2, 0);
  }),
  tie(CYAN, NAVY),
];

// ---- A toy rocket with comic smoke, facing right
const paintRocket = (ctx, frame) => {
  const bob = [0, -2, 0, 2][frame % 4];
  for (let i = 0; i < 4; i++) {
    const x = 92 - i * 24 - (frame % 4) * 6, y = 55 + (i % 2 ? 7 : -6);
    puff(ctx, x, y, Math.max(6, 19 - i * 3.5 - (frame % 4) * 0.6));
  }
  for (const [y, x] of [[20, 20], [92, 40]]) brush(ctx, x + (frame % 2) * 10, y, x + 40, y - 1, x + 76 + (frame % 2) * 10, y, 3.5, PAPER);
  ctx.save();
  ctx.translate(0, bob);
  const long = frame % 2 ? 40 : 28;
  shape(ctx, YELLOW, [[114, 42], [108 - long * 0.4, 40], [104, 49], [112 - long, 55], [104, 61], [108 - long * 0.4, 70], [114, 68]], 3.5);
  shape(ctx, RED, [[114, 49], [98, 55], [114, 61]], 0);
  shape(ctx, RED, [[132, 40], [112, 16], [106, 18], [116, 46]], 4);
  shape(ctx, RED, [[132, 70], [112, 94], [106, 92], [116, 64]], 4);
  const body = [[112, 40], [150, 24, 186, 36], [208, 46, 214, 55], [208, 64, 186, 74], [150, 86, 112, 70]];
  shape(ctx, PAPER, body, 4.5, 3);
  halftone(ctx, () => trace(ctx, body), [112, 52, 104, 34], 6, (x, y) => (y - 56) * 0.14, BLUE, 0.7);
  shape(ctx, RED, [[186, 36], [208, 46, 214, 55], [208, 64, 186, 74], [196, 55, 186, 36]], 4);
  oval(ctx, CYAN, 162, 53, 14, 14, 5);
  brush(ctx, 154, 50, 156, 44, 165, 43, 3, PAPER);
  shape(ctx, RED, [[118, 52], [140, 52], [140, 59], [118, 59]], 3);
  ctx.restore();
};

export default {
  gift: socksGift,
  id: "dia-del-padre",
  background: "#17506e",
  pixelated: false,
  font: { family: "Bangers", google: "Bangers", scale: 1.05 },
  colors: { number: "#f8c332", numberShadow: "#d93a2b", text: "#fbefcf", outline: "#191210", accent: "#8fe6f2" },
  lights: ["248,195,50", "217,58,43", "53,180,201", "251,239,207"],
  paintScene,
  object: { width: 200, height: 248, fps: 15, paint: paintTrophy },
  particles: {
    sprites,
    density: 0.45,
    speed: [34, 72],
    sway: [10, 28],
    spin: true,
    pile: ["#2a1b16", RED, YELLOW, STEEL],
  },
  flyer: { width: 220, height: 110, frames: 4, paint: paintRocket },
};
