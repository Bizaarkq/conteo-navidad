import { chocolatesGift } from "./_gifts.js";
// San Valentín: tender cartoon. A Salvadoran plaza at dusk, a puffy heart that turns and a chubby cupid.
const INK = "#4a1440";
const TAU = Math.PI * 2;

// Seeded, so the scene is the same on every resize.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- Drawing helpers. The light always comes from the upper left.
const paintPath = (ctx, fill, line = 0, stroke = INK) => {
  if (line) {
    ctx.lineWidth = line;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
};
// The outline is stroked first and the fill covers its inner half, which keeps the edges soft.
const oval = (ctx, x, y, rx, ry, fill, line = 0, angle = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  paintPath(ctx, fill, line);
};
const box = (ctx, x, y, w, h, r, fill, line = 0) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  paintPath(ctx, fill, line);
};
const poly = (ctx, points, fill, line = 0) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  paintPath(ctx, fill, line);
};
const curve = (ctx, from, to, color, width) => {
  ctx.beginPath();
  ctx.moveTo(...from);
  ctx.quadraticCurveTo(...to);
  paintPath(ctx, null, width, color);
};
/** A heart centred on (x, y), about 2r wide and 1.75r tall. */
const heartPath = (ctx, x, y, r, wide = 1) => {
  const w = r * wide;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.42);
  ctx.bezierCurveTo(x + w * 0.45, y - r * 1.05, x + w * 1.12, y - r * 0.72, x + w, y - r * 0.12);
  ctx.bezierCurveTo(x + w * 0.92, y + r * 0.38, x + w * 0.32, y + r * 0.62, x, y + r * 0.86);
  ctx.bezierCurveTo(x - w * 0.32, y + r * 0.62, x - w * 0.92, y + r * 0.38, x - w, y - r * 0.12);
  ctx.bezierCurveTo(x - w * 1.12, y - r * 0.72, x - w * 0.45, y - r * 1.05, x, y - r * 0.42);
  ctx.closePath();
};
const heart = (ctx, x, y, r, fill, line = 0) => {
  heartPath(ctx, x, y, r);
  paintPath(ctx, fill, line);
};
const shinyHeart = (ctx, x, y, r, fill, line = 2.5) => {
  heart(ctx, x, y, r, fill, line);
  oval(ctx, x - r * 0.52, y - r * 0.36, r * 0.22, r * 0.14, "rgba(255,255,255,0.8)", 0, -0.6);
};

// ---- Little faces and characters
const eyes = (ctx, x, y, gap, r, happy = false) => {
  for (const side of [-1, 1]) {
    if (happy) curve(ctx, [x + side * gap - r, y + 1], [x + side * gap, y - r * 1.5, x + side * gap + r, y + 1], INK, r * 0.7);
    else {
      oval(ctx, x + side * gap, y, r, r * 1.25, INK);
      oval(ctx, x + side * gap - r * 0.3, y - r * 0.5, r * 0.38, r * 0.38, "#fff");
    }
  }
};
const cheeks = (ctx, x, y, gap, r) => {
  for (const side of [-1, 1]) oval(ctx, x + side * gap, y, r, r * 0.6, "rgba(255,90,130,0.55)");
};

/** A round bird looking to `dir`, standing on (x, y). */
const bird = (ctx, x, y, dir, body, shade, light) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  curve(ctx, [-5, -6], [-5, 0, -6, 1], INK, 3);
  curve(ctx, [5, -6], [5, 0, 4, 1], INK, 3);
  poly(ctx, [[-14, -18], [-33, -27], [-30, -13], [-13, -10]], shade, 4);
  oval(ctx, 0, -20, 19, 17, body, 4.5);
  oval(ctx, 4, -12, 12, 8, light);
  oval(ctx, -8, -18, 10, 7, shade, 2, 0.45);
  poly(ctx, [[16, -26], [28, -21], [16, -18]], "#ffbe4d", 3);
  oval(ctx, 9, -26, 2.6, 3.2, INK);
  oval(ctx, 8.2, -27.2, 1, 1, "#fff");
  oval(ctx, 10, -19, 4, 2.4, "rgba(255,80,120,0.6)");
  curve(ctx, [-1, -36], [-4, -47, 6, -45], INK, 2.5);
  ctx.restore();
};

const cloud = (ctx, x, y, k, fill, shade, light) => {
  const puffs = [[-62, 6, 30], [-28, -12, 40], [20, -20, 46], [62, 0, 32], [20, 12, 34], [-26, 14, 32]];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  for (const [px, py, r] of puffs) oval(ctx, px, py, r, r * 0.82, null, 7);
  for (const [px, py, r] of puffs) oval(ctx, px, py, r, r * 0.82, shade);
  for (const [px, py, r] of puffs) oval(ctx, px - 3, py - 6, r * 0.9, r * 0.68, fill);
  curve(ctx, [-4, -48], [20, -62, 46, -48], light, 6);
  curve(ctx, [-54, -20], [-42, -36, -26, -40], light, 5);
  ctx.restore();
};

const bush = (ctx, x, y, k, fill, light, flowers) => {
  const puffs = [[-30, -12, 22], [0, -26, 30], [32, -14, 24], [6, -6, 26]];
  for (const [px, py, r] of puffs) oval(ctx, x + px * k, y + py * k, r * k, r * k * 0.85, null, 5);
  for (const [px, py, r] of puffs) oval(ctx, x + px * k, y + py * k, r * k, r * k * 0.85, fill);
  for (const [px, py] of puffs) curve(ctx, [x + (px - 14) * k, y + (py - 6) * k], [x + (px - 8) * k, y + (py - 18) * k, x + (px + 4) * k, y + (py - 17) * k], light, 4 * k);
  if (flowers) for (const [px, py] of [[-34, -16], [-8, -36], [16, -22], [38, -12], [-10, -10]]) flower(ctx, x + px * k, y + py * k, 7 * k, flowers);
};

const flower = (ctx, x, y, r, color) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - Math.PI / 2;
    oval(ctx, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.55, color);
  }
  oval(ctx, x, y, r * 0.35, r * 0.35, "#ffe08a");
};

// ---- Scene layers
const paintSky = (ctx, W, H, s) => {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  [[0, "#2a0f3d"], [0.22, "#4b1a58"], [0.44, "#7c2a6c"], [0.62, "#bd4a7c"], [0.76, "#f27f8c"], [0.88, "#ffb59a"]].forEach(([at, color]) => sky.addColorStop(at, color));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const r = seeded(214);
  for (let i = 0; i < (W * H) / 7000; i++) {
    const x = r() * W, y = r() * r() * H * 0.6, size = (1 + r() * 1.8) * s;
    oval(ctx, x, y, size, size, `rgba(255,226,236,${0.35 + r() * 0.5})`);
    if (r() > 0.92) heart(ctx, x + 20 * s, y + 14 * s, (4 + r() * 4) * s, "rgba(255,170,200,0.75)");
    else if (r() > 0.9) {
      curve(ctx, [x - size * 5, y], [x, y, x + size * 5, y], "rgba(255,240,220,0.8)", size * 0.7);
      curve(ctx, [x, y - size * 5], [x, y, x, y + size * 5], "rgba(255,240,220,0.8)", size * 0.7);
    }
  }

  // A sleepy moon, high on the left.
  const narrow = W < H;
  const mx = narrow ? W * 0.13 : W * 0.14, my = narrow ? H * 0.075 : H * 0.17, m = (narrow ? 32 : 58) * s;
  oval(ctx, mx, my, m * 1.9, m * 1.9, "rgba(255,210,190,0.08)");
  oval(ctx, mx, my, m * 1.45, m * 1.45, "rgba(255,210,190,0.12)");
  oval(ctx, mx, my, m, m, "#ffe3b0", 5 * s);
  oval(ctx, mx - m * 0.16, my - m * 0.18, m * 0.72, m * 0.7, "#fff1d0");
  for (const [cx, cy, cr] of [[0.45, -0.45, 0.14], [-0.55, -0.2, 0.09], [0.6, 0.3, 0.09]]) oval(ctx, mx + cx * m, my + cy * m, cr * m, cr * m, "#f5ca97");
  ctx.save();
  ctx.translate(mx, my);
  ctx.scale(m / 50, m / 50);
  eyes(ctx, 0, 4, 17, 6, true);
  cheeks(ctx, 0, 17, 27, 8);
  curve(ctx, [-6, 17], [0, 24, 6, 17], INK, 3);
  ctx.restore();
};

const paintClouds = (ctx, W, H, s) => {
  const narrow = W < H;
  const k = narrow ? s * 0.8 : s * 1.1;
  cloud(ctx, W * (narrow ? 0.98 : 0.86), H * (narrow ? 0.11 : 0.19), k, "#d76a96", "#a84484", "#ffb3c6");
  cloud(ctx, W * (narrow ? 0.0 : 0.02), H * (narrow ? 0.4 : 0.42), k * 0.95, "#e5799a", "#b54c85", "#ffc2cc");
  cloud(ctx, W * (narrow ? 1.02 : 0.99), H * (narrow ? 0.52 : 0.48), k * 0.85, "#f4909b", "#cc5f8a", "#ffd2cc");
  cloud(ctx, W * 0.74, H * (narrow ? 0.66 : 0.5), k * 0.4, "#f7a0a0", "#d9708e", "#ffdccf");
  cloud(ctx, W * 0.24, H * (narrow ? 0.64 : 0.12), k * 0.45, "#c95f93", "#9c3f80", "#f5a6c2");
};

const paintHills = (ctx, W, H, s) => {
  // The volcano of San Salvador, far away.
  const base = H - 170 * s;
  ctx.beginPath();
  ctx.moveTo(-20, H);
  ctx.lineTo(-20, base - 10 * s);
  ctx.bezierCurveTo(W * 0.1, base - 40 * s, W * 0.17, base - 175 * s, W * 0.25, base - 165 * s);
  ctx.quadraticCurveTo(W * 0.28, base - 140 * s, W * 0.32, base - 152 * s);
  ctx.bezierCurveTo(W * 0.42, base - 70 * s, W * 0.55, base - 20 * s, W * 0.7, base - 55 * s);
  ctx.bezierCurveTo(W * 0.8, base - 90 * s, W * 0.9, base - 80 * s, W + 20, base - 110 * s);
  ctx.lineTo(W + 20, H);
  ctx.closePath();
  paintPath(ctx, "#99417f", 4 * s, "#7a2c6c");
  curve(ctx, [W * 0.19, base - 140 * s], [W * 0.15, base - 70 * s, W * 0.07, base - 30 * s], "#b55890", 6 * s);

  const hill = (top, color, rim, points) => {
    ctx.beginPath();
    ctx.moveTo(-20, H);
    ctx.lineTo(-20, top + points[0] * s);
    ctx.bezierCurveTo(W * 0.18, top + points[1] * s, W * 0.3, top + points[2] * s, W * 0.5, top + points[3] * s);
    ctx.bezierCurveTo(W * 0.68, top + points[4] * s, W * 0.82, top + points[5] * s, W + 20, top + points[6] * s);
    ctx.lineTo(W + 20, H);
    ctx.closePath();
    paintPath(ctx, color, 6 * s, rim);
  };
  hill(H - 170 * s, "#6e2766", "#8d3a78", [-15, -55, 20, 25, 30, -45, -20]);

  // Far little houses and trees along the sides of the hill.
  const r = seeded(31);
  for (const [from, to] of [[0.02, 0.34], [0.66, 0.98]]) {
    for (let x = W * from; x < W * to; x += (40 + r() * 20) * s) {
      const y = H - (150 + r() * 25) * s, w = (22 + r() * 12) * s;
      if (r() < 0.65) {
        box(ctx, x, y - w * 0.7, w, w, 3 * s, r() > 0.5 ? "#c96a8f" : "#a85690", 2.5 * s);
        poly(ctx, [[x - 4 * s, y - w * 0.66], [x + w / 2, y - w * 1.25], [x + w + 4 * s, y - w * 0.66]], "#8c2f5c", 2.5 * s);
        box(ctx, x + w * 0.34, y - w * 0.4, w * 0.3, w * 0.32, 2 * s, "#ffd98a");
      } else {
        curve(ctx, [x + 8 * s, y + 6 * s], [x + 8 * s, y - 8 * s, x + 8 * s, y - 16 * s], INK, 4 * s);
        oval(ctx, x + 8 * s, y - 28 * s, 15 * s, 18 * s, "#4d2160", 3 * s);
        oval(ctx, x + 4 * s, y - 33 * s, 7 * s, 9 * s, "#69307a");
      }
    }
  }
  hill(H - 105 * s, "#511d55", "#7a3272", [-35, -20, 18, 16, 14, -5, -40]);
};

/** A colonial house with a tile roof. (x, y) is its bottom left corner. */
const house = (ctx, x, y, w, h, wall, shade, s) => {
  box(ctx, x, y - h, w, h, 6 * s, wall, 5 * s);
  box(ctx, x + w * 0.82, y - h + 3 * s, w * 0.18 - 2 * s, h - 6 * s, 3 * s, shade);
  box(ctx, x + 3 * s, y - 24 * s, w - 6 * s, 21 * s, 3 * s, shade);
  poly(ctx, [[x - 14 * s, y - h + 6 * s], [x + 12 * s, y - h - 30 * s], [x + w - 12 * s, y - h - 30 * s], [x + w + 14 * s, y - h + 6 * s]], "#c2456a", 5 * s);
  for (let tx = x - 4 * s; tx < x + w; tx += 19 * s) curve(ctx, [tx + 14 * s, y - h - 26 * s], [tx + 10 * s, y - h - 10 * s, tx + 4 * s, y - h + 2 * s], "#8f2a52", 3 * s);
  curve(ctx, [x + 12 * s, y - h - 25 * s], [x + w / 2, y - h - 27 * s, x + w - 14 * s, y - h - 25 * s], "#e9708c", 4 * s);
};

const windowArch = (ctx, x, y, w, h, s) => {
  box(ctx, x, y, w, h, [w / 2, w / 2, 3 * s, 3 * s], "#ffd27d", 4 * s);
  oval(ctx, x + w * 0.4, y + h * 0.36, w * 0.24, h * 0.2, "#fff0bd");
  curve(ctx, [x + w / 2, y], [x + w / 2, y + h / 2, x + w / 2, y + h], "#8f3f63", 3 * s);
  curve(ctx, [x, y + h * 0.55], [x + w / 2, y + h * 0.55, x + w, y + h * 0.55], "#8f3f63", 3 * s);
};

/** The town church, far away. (x, y) is the middle of its base. */
const paintChurch = (ctx, x, y, s) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (const side of [-1, 1]) {
    box(ctx, side * 34 - 13, -70, 26, 70, 3, "#d9829f", 3);
    oval(ctx, side * 34, -70, 14, 13, "#ff7a9f", 3);
    oval(ctx, side * 34 - 5, -75, 4, 3, "#ffc2d1");
    curve(ctx, [side * 34, -83], [side * 34, -90, side * 34, -96], "#ffe0a3", 3);
    box(ctx, side * 34 - 5, -58, 10, 15, [5, 5, 2, 2], "#ffd98a", 2);
  }
  poly(ctx, [[-22, 0], [-22, -54], [0, -74], [22, -54], [22, 0]], "#e99aae", 3);
  heart(ctx, 0, -46, 9, "#ffd98a", 2);
  box(ctx, -9, -24, 18, 24, [9, 9, 0, 0], "#8c2f5c", 2);
  ctx.restore();
};

const paintPlaza = (ctx, W, H, s) => {
  const top = H - 62 * s;
  ctx.beginPath();
  ctx.moveTo(-20, H + 20);
  ctx.lineTo(-20, top - 6 * s);
  ctx.quadraticCurveTo(W / 2, top + 14 * s, W + 20, top - 6 * s);
  ctx.lineTo(W + 20, H + 20);
  ctx.closePath();
  paintPath(ctx, "#a24a75", 6 * s);
  const r = seeded(8);
  for (let row = 0, y = top + 16 * s; y < H + 10; row++, y += (15 + row * 3) * s) {
    const w = (44 + row * 8) * s;
    for (let x = -((row % 2) * w) / 2; x < W; x += w) {
      box(ctx, x + 3 * s, y, w - 7 * s, (10 + row * 3) * s, 6 * s, r() > 0.5 ? "#b35a82" : "#8f3d6b");
    }
  }
  curve(ctx, [-20, top - 3 * s], [W / 2, top + 17 * s, W + 20, top - 3 * s], "#d77d9b", 3 * s);
};

// ---- Right side: a house with a balcony, a bench, a lamp post and two birds in love.
const paintLoveCorner = (ctx, s) => {
  // The origin is the ground at the right edge of the screen; everything grows to the left and up.
  house(ctx, -112, -34, 150, 262, "#e98a8f", "#c4607c", 1);
  ctx.save();
  ctx.translate(0, -40);
  windowArch(ctx, -86, -228, 52, 68, 1);
  box(ctx, -106, -162, 92, 12, 6, "#f7c6b0", 4);
  for (let x = -100; x < -18; x += 14) curve(ctx, [x, -186], [x + 5, -174, x, -163], INK, 3.5);
  curve(ctx, [-105, -188], [-60, -188, -15, -188], INK, 6);
  for (const [x, color] of [[-96, "#ff5c8a"], [-72, "#ffb3c7"], [-46, "#ff5c8a"], [-24, "#ffd166"]]) {
    oval(ctx, x, -191, 13, 9, "#3f8f6b", 3);
    flower(ctx, x - 4, -198, 8, color);
    flower(ctx, x + 7, -193, 6, color);
  }
  for (const [x, len] of [[-98, 30], [-22, 40]]) {
    curve(ctx, [x, -152], [x - 8, -140, x, -152 + len], "#3f8f6b", 3);
    heart(ctx, x - 5, -138, 5, "#54a77c", 1.5);
    heart(ctx, x, -152 + len, 6, "#54a77c", 1.5);
  }
  ctx.restore();

  // Lamp post with a heart lantern.
  oval(ctx, -208, -262, 52, 52, "rgba(255,214,140,0.13)");
  oval(ctx, -208, -262, 36, 36, "rgba(255,214,140,0.2)");
  box(ctx, -214, -250, 12, 224, 5, "#5d2a6e", 5);
  curve(ctx, [-210, -240], [-210, -130, -210, -44], "#8d4f9d", 3);
  box(ctx, -224, -46, 32, 24, 8, "#5d2a6e", 5);
  box(ctx, -222, -245, 28, 10, 4, "#5d2a6e", 4);
  shinyHeart(ctx, -208, -267, 25, "#ffd88a", 6);
  eyes(ctx, -208, -268, 8, 2.6, true);
  curve(ctx, [-212, -260], [-208, -255, -204, -260], INK, 2);
  curve(ctx, [-208, -282], [-214, -296, -200, -296], INK, 4);

  // Bench.
  for (const x of [-168, -50]) {
    curve(ctx, [x, -70], [x - 2, -40, x - 9, -18], INK, 9);
    curve(ctx, [x + 8, -70], [x + 8, -40, x + 15, -18], INK, 9);
    curve(ctx, [x, -120], [x, -90, x, -68], INK, 9);
  }
  for (const y of [-124, -102]) {
    box(ctx, -184, y, 156, 16, 8, "#f2a25f", 4.5);
    curve(ctx, [-176, y + 4], [-106, y + 3, -38, y + 4], "#ffc98c", 3.5);
  }
  box(ctx, -190, -72, 168, 17, 8, "#f2a25f", 4.5);
  curve(ctx, [-182, -68], [-106, -69, -30, -68], "#ffc98c", 3.5);

  bird(ctx, -126, -123, 1, "#6fc7d9", "#3f97b8", "#d8f4f0");
  bird(ctx, -82, -123, -1, "#ff8fb0", "#dd5c8b", "#ffe0e6");
  shinyHeart(ctx, -104, -180, 12, "#ff4d7d", 3.5);
  heart(ctx, -88, -204, 6, "#ff8fab", 2);
  bush(ctx, -10, -14, 1.05, "#2f6f66", "#58a283", "#ff7a9f");
  bush(ctx, -212, -6, 0.55, "#2f6f66", "#58a283", "#ffc2d1");
};

// ---- Left side: the pupusa stand, where the customer has fallen for the pupusera.
const person = (ctx, x, y, skin, shirt, shirtShade, hair, woman) => {
  if (woman) {
    oval(ctx, x, y - 8, 29, 30, hair, 4.5);
    oval(ctx, x - 22, y - 30, 12, 12, hair, 4);
  }
  box(ctx, x - 30, y + 14, 60, 66, [26, 26, 8, 8], shirt, 4.5);
  box(ctx, x + 12, y + 24, 15, 52, 7, shirtShade);
  oval(ctx, x, y - 4, 24, 23, skin, 4);
  ctx.beginPath();
  ctx.moveTo(x - 25, y - 6);
  ctx.bezierCurveTo(x - 24, y - 38, x + 26, y - 38, x + 25, y - 6);
  ctx.quadraticCurveTo(x + 10, y - 12, x + 4, y - 22);
  ctx.quadraticCurveTo(x - 6, y - 10, x - 25, y - 6);
  paintPath(ctx, hair, 3);
  curve(ctx, [x - 14, y - 24], [x - 6, y - 31, x + 4, y - 30], "rgba(255,255,255,0.28)", 4);
  eyes(ctx, x, y - 2, 9, 3, woman);
  cheeks(ctx, x, y + 7, 15, 5.5);
  curve(ctx, [x - 6, y + 9], [x, y + 16, x + 6, y + 9], INK, 2.8);
};

const paintPupusaStand = (ctx) => {
  // The origin is the ground at the left edge of the screen.
  bush(ctx, 6, -20, 1.1, "#2f6f66", "#58a283", "#ffb3c7");
  for (const x of [28, 178]) box(ctx, x, -228, 9, 150, 4, "#8a4a6a", 4);

  person(ctx, 72, -140, "#e8a57c", "#ffd166", "#eba73f", "#3b1d33", true);
  person(ctx, 225, -112, "#d9936b", "#5fb7d4", "#3b8cb0", "#2e1830", false);
  // The customer's flower.
  curve(ctx, [204, -66], [190, -80, 186, -108], "#3f8f6b", 4);
  flower(ctx, 186, -112, 11, "#ff5c8a");
  oval(ctx, 204, -68, 9, 8, "#d9936b", 3.5);
  shinyHeart(ctx, 148, -168, 13, "#ff4d7d", 3.5);
  heart(ctx, 163, -190, 7, "#ff8fab", 2);

  // Awning, striped and scalloped.
  for (let i = 0; i < 6; i++) oval(ctx, 33 + i * 33, -218, 17, 14, i % 2 ? "#fff0e4" : "#ff6b8f", 4);
  poly(ctx, [[16, -218], [34, -258], [176, -258], [214, -218]], "#fff0e4", 5);
  for (let i = 0; i < 6; i += 2) poly(ctx, [[18 + i * 32.5, -218], [35 + i * 24, -256], [59 + i * 24, -256], [50 + i * 32.5, -218]], "#ff6b8f");
  curve(ctx, [38, -251], [100, -253, 170, -251], "rgba(255,255,255,0.7)", 4);

  // Counter and griddle.
  box(ctx, 20, -86, 172, 70, 10, "#7fc8b0", 5);
  box(ctx, 162, -80, 24, 58, 6, "#57a291");
  box(ctx, 12, -94, 188, 16, 8, "#ffe0b8", 5);
  heart(ctx, 100, -50, 22, "#fff0e4", 4);
  heart(ctx, 100, -50, 12, "#ff6b8f");
  oval(ctx, 72, -96, 46, 9, "#4b3355", 4);
  for (const [x, y] of [[50, -99], [82, -98], [66, -103]]) {
    oval(ctx, x, y, 17, 7, "#f6d08b", 3);
    oval(ctx, x - 3, y - 2, 8, 3, "#ffe7b5");
    oval(ctx, x + 6, y, 3, 2, "#c9843f");
  }
  for (const [x, y] of [[48, -116], [84, -118]]) curve(ctx, [x, y], [x - 12, y - 13, x + 2, y - 26], "rgba(255,240,240,0.65)", 4);
  box(ctx, 140, -118, 28, 26, 8, "#e07a5f", 4);
  oval(ctx, 154, -118, 16, 5, "#c95f49", 3);
  curve(ctx, [146, -111], [146, -104, 147, -99], "#f7a88c", 4);
  for (const x of [34, 176]) oval(ctx, x, -12, 14, 14, "#4b3355", 5);
  for (const x of [34, 176]) oval(ctx, x, -12, 4, 4, "#ffe0b8");
};

/** A string of little hearts and flags hanging across a top corner. */
const garland = (ctx, x0, y0, x1, y1, sag, s) => {
  const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + sag;
  curve(ctx, [x0, y0], [cx, cy, x1, y1], "#f3b2c4", 2.5 * s);
  const colors = ["#ff5c8a", "#ffd166", "#ff9ebb", "#8fd8d2"];
  for (let i = 1; i < 8; i++) {
    const t = i / 8, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
    shinyHeart(ctx, x, y + 10 * s, 10 * s, colors[i % colors.length], 3 * s);
  }
};

const paintScene = (ctx, W, H) => {
  const s = Math.min(H / 720, W / 560);
  const narrow = W < H;
  paintSky(ctx, W, H, s);
  paintClouds(ctx, W, H, s);
  if (!narrow) {
    garland(ctx, -10, H * 0.015, W * 0.3, -14 * s, 58 * s, s);
    garland(ctx, W * 0.7, -14 * s, W + 10, H * 0.015, 58 * s, s);
  }
  paintHills(ctx, W, H, s);
  if (!narrow) paintChurch(ctx, W * 0.31, H - 92 * s, s);
  paintPlaza(ctx, W, H, s);

  // The corners shrink on narrow screens so that both fit side by side.
  const k = narrow ? W / 520 : s * 1.15;
  ctx.save();
  ctx.translate(0, H - 12 * s);
  ctx.scale(k, k);
  paintPupusaStand(ctx);
  ctx.restore();
  ctx.save();
  ctx.translate(W, H - 12 * s);
  ctx.scale(k, k);
  paintLoveCorner(ctx);
  ctx.restore();

  if (!narrow) {
    bush(ctx, W * 0.27, H + 8 * s, 0.7 * s, "#3b2358", "#5f3b7c", "#ff9ebb");
    bush(ctx, W * 0.72, H + 8 * s, 0.7 * s, "#3b2358", "#5f3b7c", "#ffd166");
  }
};

// ---- The hanging heart
const R = 78;
const CY = 147;

const paintRibbon = (ctx, time) => {
  const twist = Math.cos(time * 1.3);
  box(ctx, 96, -6, 8, 80, 3, "#ffd166", 4);
  curve(ctx, [100 + twist * 2.5, 0], [100 - twist * 4, 34, 100, 66], "#e89a3c", 2.5);
};

const paintBow = (ctx, time) => {
  const sway = Math.sin(time * 2) * 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(100, 78);
    ctx.quadraticCurveTo(100 + side * 16, 90, 100 + side * 22 + sway, 108);
    ctx.lineTo(100 + side * 15 + sway, 103);
    ctx.lineTo(100 + side * 9 + sway, 109);
    ctx.quadraticCurveTo(100 + side * 9, 92, 100, 78);
    paintPath(ctx, "#eba73f", 4);
    ctx.beginPath();
    ctx.moveTo(100, 76);
    ctx.bezierCurveTo(100 + side * 22, 50, 100 + side * 46, 62, 100 + side * 36, 78);
    ctx.bezierCurveTo(100 + side * 30, 90, 100 + side * 14, 82, 100, 76);
    paintPath(ctx, "#ffd166", 4.5);
    curve(ctx, [100 + side * 8, 75], [100 + side * 20, 66, 100 + side * 30, 68], "#fff0bd", 3.5);
  }
  oval(ctx, 100, 77, 10, 9, "#ffd166", 4);
  oval(ctx, 97, 74, 3, 2.5, "#fff0bd");
};

const paintFace = (ctx, time) => {
  const blink = time % 3.4 > 3.2;
  eyes(ctx, 0, 0, 24, 7.5, blink);
  cheeks(ctx, 0, 17, 40, 11);
  ctx.beginPath();
  ctx.moveTo(-11, 14);
  ctx.quadraticCurveTo(0, 16, 11, 14);
  ctx.bezierCurveTo(9, 34, -9, 34, -11, 14);
  paintPath(ctx, "#8d1742", 3.5);
  oval(ctx, 0, 25, 5, 3.5, "#ff8fab");
};

// The back of the heart has been broken before: a patch and a plaster.
const paintPatch = (ctx) => {
  ctx.save();
  ctx.translate(-20, -4);
  ctx.rotate(-0.55);
  box(ctx, -32, -12, 64, 24, 12, "#ffd9a8", 3.5);
  box(ctx, -12, -10, 24, 20, 3, "#f4bd84");
  for (const x of [-23, -19, 19, 23]) oval(ctx, x, x % 2 ? -3 : 3, 1.6, 1.6, "#b9774f");
  ctx.restore();
  curve(ctx, [14, 8], [26, 24, 18, 46], "#8d1742", 3.5);
  for (const [x, y] of [[18, 16], [21, 28], [20, 40]]) curve(ctx, [x - 8, y + 2], [x, y - 1, x + 8, y - 4], "#ffd1dc", 3);
};

const paintHeartObject = (ctx, time) => {
  paintRibbon(ctx, time);
  const angle = time * 1.15;
  const c = Math.cos(angle), sin = Math.sin(angle);
  const front = c >= 0;
  const side = Math.abs(sin);
  // A cushion stays fairly wide when seen from the side.
  const face = Math.hypot(c, 0.46 * sin);
  const depth = 17 * sin * (front ? 1 : -1);
  // Slices of the cushion, from the far side to the near one; the outer ones are smaller, so it looks round.
  const slices = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
    const t = i / 8;
    const bulge = Math.sin(t * Math.PI);
    return { x: 100 + depth * (t * 2 - 1), r: R * (i === 8 ? 1 : 1 - side * 0.09 * (1 - bulge)), wide: face + bulge * 0.07 * side };
  });
  for (const slice of slices) {
    heartPath(ctx, slice.x, CY, slice.r, slice.wide);
    paintPath(ctx, null, 9);
  }
  const tones = ["#8d1742", "#98194a", "#a31c4f", "#ae1f54", "#b92359", "#c4285e", "#cf2e64", "#d9346a"];
  slices.slice(0, 8).forEach((slice, i) => {
    heartPath(ctx, slice.x, CY, slice.r, slice.wide);
    paintPath(ctx, tones[i]);
  });

  const x = slices[8].x;
  const wide = slices[8].wide;
  ctx.save();
  ctx.translate(x, CY);
  ctx.scale(wide, 1);
  heart(ctx, 0, 0, R, "#e83e70", 2.5 / Math.max(wide, 0.3));
  // One flat highlight tone, inset towards the light.
  heart(ctx, -5, -6, R * 0.82, "#ff5c8a");
  curve(ctx, [58, 12], [44, 36, 10, 58], "#d9336a", 7);
  if (front) paintFace(ctx, time);
  else paintPatch(ctx);
  ctx.restore();

  // The shine slides across as the heart turns.
  const glide = Math.sin(angle * 2) * 12;
  const gx = x + (-46 + glide) * wide;
  oval(ctx, gx, CY - 36, 17 * wide + 2, 10, "rgba(255,255,255,0.85)", 0, -0.55);
  oval(ctx, x + (-64 + glide) * wide, CY - 14, 5 * wide + 1, 5, "rgba(255,255,255,0.8)");
  paintBow(ctx, time);

  // Twinkles around it.
  [[24, 100, 0], [178, 122, 2.1], [40, 208, 4.2]].forEach(([px, py, phase]) => {
    const size = 4 + 5 * Math.max(0, Math.sin(time * 2.4 + phase));
    ctx.beginPath();
    ctx.moveTo(px, py - size * 1.7);
    ctx.quadraticCurveTo(px, py, px + size * 1.7, py);
    ctx.quadraticCurveTo(px, py, px, py + size * 1.7);
    ctx.quadraticCurveTo(px, py, px - size * 1.7, py);
    ctx.quadraticCurveTo(px, py, px, py - size * 1.7);
    paintPath(ctx, "#fff1d0");
  });
};

// ---- Falling rose petals and tiny hearts
const petal = (fill, shade, width, height) => ({
  width,
  height,
  paint: (ctx) => {
    const w = width, h = height;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.95);
    ctx.bezierCurveTo(-w * 0.08, h * 0.4, w * 0.22, -h * 0.04, w * 0.6, h * 0.08);
    ctx.quadraticCurveTo(w * 0.7, h * 0.18, w * 0.78, h * 0.08);
    ctx.bezierCurveTo(w * 1.12, h * 0.36, w * 0.82, h * 0.86, w * 0.12, h * 0.95);
    paintPath(ctx, fill);
    curve(ctx, [w * 0.2, h * 0.86], [w * 0.72, h * 0.66, w * 0.76, h * 0.26], shade, w * 0.13);
    oval(ctx, w * 0.34, h * 0.34, w * 0.08, h * 0.17, "rgba(255,255,255,0.6)", 0, 0.6);
  },
});
const tinyHeart = (fill, size) => ({
  width: size,
  height: size,
  paint: (ctx) => shinyHeart(ctx, size / 2, size * 0.54, size * 0.42, fill, 1.5),
});

// ---- A chubby cupid on the way to make trouble
const paintCupid = (ctx, frame) => {
  const lift = [-14, -4, 8, -4][frame % 4];
  const bob = [2, 0, -2, 0][frame % 4];
  // A dotted trail of hearts.
  for (let i = 0; i < 4; i++) {
    const x = 16 + i * 19, y = 66 + Math.sin(i * 1.7 + frame * 1.57) * 9;
    shinyHeart(ctx, x, y, 5 + i * 1.3, i % 2 ? "#ff9ebb" : "#ff5c8a", 2.5);
  }
  ctx.save();
  ctx.translate(0, bob);
  const wing = (x, y, k, tone) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lift / 30);
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-4, -30, -30, -40, -46, -32);
    ctx.quadraticCurveTo(-34, -28, -40, -20);
    ctx.quadraticCurveTo(-28, -20, -30, -10);
    ctx.quadraticCurveTo(-16, -12, 0, 0);
    paintPath(ctx, tone, 4);
    curve(ctx, [-8, -12], [-18, -28, -36, -31], "#fff", 3);
    ctx.restore();
  };
  wing(120, 50, 0.75, "#cfe0ff");
  // Legs, body and nappy.
  oval(ctx, 93, 80, 17, 8, "#f2b08a", 4, -0.45);
  oval(ctx, 112, 88, 15, 8, "#ffc6a0", 4, 0.35);
  oval(ctx, 122, 65, 25, 22, "#ffc6a0", 4, -0.2);
  ctx.beginPath();
  ctx.moveTo(100, 64);
  ctx.quadraticCurveTo(118, 76, 142, 70);
  ctx.quadraticCurveTo(134, 92, 115, 87);
  ctx.quadraticCurveTo(100, 82, 100, 64);
  paintPath(ctx, "#fff", 3.5);
  wing(112, 54, 1, "#fff");
  // Head with a curl.
  oval(ctx, 143, 39, 25, 23, "#ffc6a0", 4);
  for (const [x, y, r] of [[122, 32, 10], [129, 20, 11], [143, 15, 11], [156, 20, 9]]) oval(ctx, x, y, r, r, "#ffc44d", 3);
  for (const [x, y] of [[126, 17], [141, 11]]) oval(ctx, x, y, 4, 3, "#ffe59a");
  curve(ctx, [156, 13], [166, 4, 170, 15], "#e89a3c", 4);
  eyes(ctx, 150, 39, 8, 3);
  cheeks(ctx, 150, 48, 13, 5);
  curve(ctx, [145, 50], [150, 55, 156, 49], INK, 2.5);
  // Bow, string and arrow.
  curve(ctx, [176, 34], [208, 62, 176, 94], INK, 9);
  curve(ctx, [176, 34], [208, 62, 176, 94], "#eba73f", 5);
  curve(ctx, [176, 34], [156, 66, 176, 94], "#fff", 1.5);
  curve(ctx, [156, 66], [180, 64, 204, 62], INK, 5);
  curve(ctx, [156, 66], [180, 64, 204, 62], "#ffe0b8", 2.5);
  shinyHeart(ctx, 208, 62, 9, "#ff4d7d", 3);
  poly(ctx, [[156, 66], [148, 58], [160, 62]], "#ff9ebb", 2);
  poly(ctx, [[156, 66], [149, 75], [161, 69]], "#ff9ebb", 2);
  oval(ctx, 160, 68, 8, 7, "#ffc6a0", 3.5);
  oval(ctx, 189, 65, 7, 7, "#ffc6a0", 3.5);
  ctx.restore();
};

export default {
  gift: chocolatesGift,
  id: "san-valentin",
  background: "#4b1a58",
  pixelated: false,
  font: { family: '"Baloo 2"', google: "Baloo+2:wght@700" },
  colors: { number: "#fff4f6", numberShadow: "#e0356f", text: "#ffffff", outline: "#3d0c36", accent: "#ffe0a3" },
  lights: ["255,92,138", "255,209,102", "255,240,245", "196,120,220"],
  paintScene,
  object: { width: 200, height: 240, fps: 16, paint: paintHeartObject },
  particles: {
    sprites: [
      petal("#ff5c8a", "#d9336a", 14, 16),
      tinyHeart("#ff4d7d", 13),
      petal("#ffb3c7", "#f27fa0", 12, 13),
      tinyHeart("#ffc2d1", 10),
      petal("#d9336a", "#a91e52", 11, 14),
    ],
    density: 0.7,
    speed: [26, 60],
    sway: [16, 40],
    spin: true,
    pile: ["#ff5c8a", "#ffb3c7", "#d9336a", "#ff8fab"],
  },
  flyer: { width: 220, height: 110, frames: 4, paint: paintCupid },
};
