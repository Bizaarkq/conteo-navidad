import { blenderGift } from "./_gifts.js";
// Día de la Madre: layered cut paper. Deep arches, a frame of big paper flowers, a turning
// bouquet and the thrown sandal every mother keeps within reach.

const TAU = Math.PI * 2;
const SHADE = "rgba(48,6,40,0.32)";

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** A colour moved towards white (amount > 0) or towards a deep plum (amount < 0). */
const tone = (hex, amount) => {
  const target = amount > 0 ? [255, 250, 240] : [45, 8, 45];
  const mix = Math.abs(amount);
  const channel = (i) => Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * (1 - mix) + target[i] * mix);
  return `rgb(${channel(0)},${channel(1)},${channel(2)})`;
};

// ---- Cut paper. Shapes are point lists in canvas space, so every shadow falls the same way.
const trace = (ctx, points, dx = 0, dy = 0) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
  ctx.closePath();
};

/** One piece of card: offset shadow, colour and a thin lighter cut edge. */
const cut = (ctx, points, color, lift = 4, edge = 1.2) => {
  if (lift) {
    trace(ctx, points, lift * 0.45, lift);
    ctx.fillStyle = SHADE;
    ctx.fill();
  }
  trace(ctx, points);
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) {
    ctx.lineWidth = edge;
    ctx.strokeStyle = tone(color.startsWith("#") ? color : "#ffffff", 0.45);
    ctx.stroke();
  }
};

const line = (ctx, points, color, width) => {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.strokeStyle = color;
  ctx.stroke();
};

/** Maps local coordinates to the canvas: turned by `angle`, then moved to (x, y). */
const at = (x, y, angle = 0) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return (px, py) => [x + px * c - py * s, y + px * s + py * c];
};

const ellipse = (map, cx, cy, rx, ry, steps = 28) =>
  Array.from({ length: steps }, (_, i) => map(cx + Math.cos((i / steps) * TAU) * rx, cy + Math.sin((i / steps) * TAU) * ry));

/** A round flower outline with `n` petals; `dip` is how deep the notches go. */
const ring = (map, n, r, dip, phase = 0, steps = n * 10) =>
  Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * TAU;
    const radius = r * (1 - dip + dip * Math.sqrt(Math.abs(Math.sin((n * a) / 2))));
    return map(Math.cos(a + phase) * radius, Math.sin(a + phase) * radius);
  });

/** A leaf or petal from the origin along +x. */
const blade = (map, length, width, steps = 12) => {
  const side = (sign) => Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [t * length, sign * width * Math.pow(Math.sin(Math.PI * t), 0.75) * (1.15 - 0.45 * t)];
  });
  return [...side(1), ...side(-1).reverse()].map(([x, y]) => map(x, y));
};

const crescent = (map, r, from, span, thick) => {
  const arc = (i, k) => {
    const t = i / 14, a = from + span * t, radius = r - k * thick * Math.sin(Math.PI * t);
    return map(Math.cos(a) * radius, Math.sin(a) * radius);
  };
  return [...Array.from({ length: 15 }, (_, i) => arc(i, 0)), ...Array.from({ length: 15 }, (_, i) => arc(14 - i, 1))];
};

// ---- Plants
const leaf = (ctx, x, y, angle, length, width, color, lift) => {
  const map = at(x, y, angle);
  cut(ctx, blade(map, length, width), color, lift);
  const vein = tone(color, 0.3);
  line(ctx, [map(length * 0.05, 0), map(length * 0.5, width * 0.06), map(length * 0.88, 0)], vein, Math.max(1, width * 0.06));
  for (let t = 0.22; t < 0.7; t += 0.17)
    for (const side of [-1, 1]) line(ctx, [map(length * t, 0), map(length * (t + 0.14), side * width * 0.62)], vein, Math.max(0.6, width * 0.03));
};

const monstera = (ctx, x, y, angle, size, color, lift) => {
  const map = at(x, y, angle);
  const side = (sign) => {
    const points = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const w = size * 0.48 * Math.pow(Math.sin(Math.PI * Math.min(0.97, t * 0.93 + 0.05)), 0.6);
      const slit = i % 8 === 5;
      points.push(slit ? [t * size - size * 0.09, sign * w * 0.34] : [t * size + (t < 0.1 ? -size * 0.06 : 0), sign * w]);
    }
    return points;
  };
  cut(ctx, [...side(1), ...side(-1).reverse()].map(([px, py]) => map(px, py)), color, lift, 1.6);
  const vein = tone(color, 0.28);
  line(ctx, [map(-size * 0.2, 0), map(size * 0.9, 0)], vein, size * 0.022);
  for (let i = 1; i <= 4; i++)
    for (const s of [-1, 1]) {
      const t = i * 0.18;
      line(ctx, [map(size * t, 0), map(size * (t + 0.12), s * size * 0.3)], vein, size * 0.01);
      cut(ctx, ellipse(map, size * (t + 0.02), s * size * 0.1, size * 0.028, size * 0.016, 12), tone(color, -0.45), 0, 1);
    }
};

const ROSES = [["#d92f57", "#ee4d6c", "#ff718a"], ["#ff8a5c", "#ffa877", "#ffc59a"], ["#b8246b", "#d63f86", "#ee67a3"], ["#f2607f", "#ff859b", "#ffaab7"]];
const rose = (ctx, x, y, r, kind, spin, lift) => {
  const [deep, mid, light] = ROSES[kind], map = at(x, y, spin);
  cut(ctx, ring(map, 5, r, 0.2), deep, lift, 1.6);
  cut(ctx, ring(map, 5, r * 0.8, 0.2, TAU / 10), mid, lift * 0.6);
  cut(ctx, ring(map, 4, r * 0.6, 0.16, 0.2), light, lift * 0.5);
  cut(ctx, ellipse(map, 0, 0, r * 0.4, r * 0.4), deep, lift * 0.4);
  [[0.4, 0.3, mid, 4.2], [0.31, 2.6, light, 4], [0.22, 4.9, mid, 4.4], [0.13, 0.9, light, 4.8]].forEach(([k, from, color, span]) =>
    cut(ctx, crescent(map, r * k, from, span, r * k * 0.5), color, lift * 0.25, 1));
};

const hibiscus = (ctx, x, y, r, color, spin, lift) => {
  for (let i = 0; i < 5; i++) {
    const map = at(x, y, spin + (i * TAU) / 5);
    const petal = [map(0, 0)];
    for (let j = 0; j <= 20; j++) {
      const a = -0.82 + (j / 20) * 1.64;
      const radius = r * (0.93 + 0.07 * Math.abs(Math.sin(j * 0.62))) * (1 - 0.1 * a * a);
      petal.push(map(Math.cos(a) * radius, Math.sin(a) * radius));
    }
    cut(ctx, petal, i % 2 ? color : tone(color, 0.12), lift * 0.7);
    for (const a of [-0.25, 0, 0.25]) line(ctx, [map(r * 0.3, 0), map(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68)], tone(color, -0.25), r * 0.018);
  }
  const map = at(x, y, spin);
  cut(ctx, ring(map, 5, r * 0.3, 0.4), "#7a1440", lift * 0.3);
  const tip = at(x, y, -1.0);
  line(ctx, [tip(0, 0), tip(r * 0.45, -r * 0.05), tip(r * 0.82, r * 0.04)], "#ffd06b", r * 0.07);
  for (const [px, py] of [[0.84, 0.04], [0.72, -0.1], [0.76, 0.15], [0.9, -0.08], [0.92, 0.13], [0.62, 0.1]])
    cut(ctx, ellipse(tip, r * px, r * py, r * 0.055, r * 0.055, 10), "#ffe27a", lift * 0.3, 1);
};

const daisy = (ctx, x, y, r, color, spin, lift) => {
  for (const [count, length, shade, phase] of [[13, r, -0.1, 0], [11, r * 0.78, 0, 0.27]])
    for (let i = 0; i < count; i++) {
      const map = at(x, y, spin + phase + (i * TAU) / count);
      cut(ctx, blade(map, length, r * 0.15, 8), shade ? tone(color, shade) : color, lift * 0.35, 1);
    }
  const map = at(x, y, spin);
  cut(ctx, ring(map, 14, r * 0.3, 0.12), "#f5a623", lift * 0.5);
  cut(ctx, ellipse(map, 0, 0, r * 0.19, r * 0.19), "#ffd34e", lift * 0.25, 1);
  for (let i = 0; i < 7; i++) cut(ctx, ellipse(map, Math.cos(i * 0.9) * r * 0.11, Math.sin(i * 0.9) * r * 0.11, r * 0.022, r * 0.022, 8), "#c96f1c", 0, 0);
};

/** Izote, the national flower: sword leaves and a spike of cream bells. */
const izote = (ctx, x, y, angle, size, lift) => {
  for (const [turn, length] of [[-1, 0.72], [1.05, 0.7], [-0.62, 0.9], [0.66, 0.86], [-0.28, 0.75], [0.3, 0.78]])
    leaf(ctx, x, y, angle + turn, size * length, size * 0.055, turn < 0 ? "#3f7d4e" : "#549a55", lift);
  const map = at(x, y, angle), random = seeded(19);
  line(ctx, [map(0, 0), map(size * 0.95, 0)], "#8ba85a", size * 0.03);
  for (let row = 0; row < 8; row++) {
    const t = 0.34 + row * 0.088, spread = size * 0.2 * (1 - row / 9);
    for (const k of row > 6 ? [0] : [-1, 1, -0.3, 0.4]) {
      const [bx, by] = map(size * t + random() * size * 0.04, k * spread);
      const hang = at(bx, by, Math.PI / 2 - k * 0.55), s = size * (0.078 - row * 0.004);
      const bell = [[-0.1, 0], [0.25, -0.5], [0.8, -0.55], [1.15, -0.62], [0.95, -0.2], [1.25, 0], [0.95, 0.2], [1.15, 0.62], [0.8, 0.55], [0.25, 0.5]];
      cut(ctx, bell.map(([px, py]) => hang(px * s, py * s)), random() > 0.5 ? "#fff3d6" : "#f8e2bd", lift * 0.45, 1);
      line(ctx, [hang(s * 0.15, 0), hang(s * 0.75, 0)], "#d9bd86", Math.max(0.6, s * 0.09));
    }
  }
};

// ---- Household treasures
const steam = (ctx, x, y, u) => {
  for (const [dx, tall] of [[-18, 62], [8, 84], [32, 54]]) {
    const points = [], back = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, px = x + (dx + Math.sin(t * 7) * 9) * u, py = y - t * tall * u, w = Math.sin(Math.PI * t) * 5.5 * u;
      points.push([px - w, py]);
      back.unshift([px + w, py]);
    }
    cut(ctx, [...points, ...back], "#fbeadf", 4 * u, 0.8);
  }
};

const pot = (ctx, x, y, u) => {
  const map = at(x, y), poly = (list) => list.map(([px, py]) => map(px * u, py * u));
  steam(ctx, x + 6 * u, y - 80 * u, u);
  // The wooden spoon that has stirred every soup.
  const spoon = at(x + 30 * u, y - 62 * u, -1.05);
  cut(ctx, [[0, -5], [86, -4], [86, 4], [0, 5]].map(([px, py]) => spoon(px * u, py * u)), "#d9a05b", 4 * u);
  cut(ctx, ellipse(spoon, 98 * u, 0, 19 * u, 12 * u), "#e3ae6a", 4 * u);
  for (const s of [-1, 1]) cut(ctx, ellipse(map, s * 76 * u, -46 * u, 20 * u, 11 * u), "#2c4f73", 5 * u);
  cut(ctx, poly([[-72, -66], [72, -66], [66, -10], [54, 2], [-54, 2], [-66, -10]]), "#3f7099", 8 * u, 1.6);
  cut(ctx, poly([[-69, -40], [69, -40], [67, -26], [-67, -26]]), "#f6e3c5", 2 * u);
  for (let i = -5; i <= 5; i += 2) cut(ctx, ellipse(map, i * 11 * u, -33 * u, 4 * u, 4 * u, 10), "#d9435e", 0, 0);
  cut(ctx, ellipse(map, 0, -67 * u, 80 * u, 11 * u), "#5b8fb8", 5 * u);
  const lid = at(x - 8 * u, y - 82 * u, -0.1);
  cut(ctx, [...Array.from({ length: 17 }, (_, i) => lid(-Math.cos((i / 16) * Math.PI) * 66 * u, -Math.sin((i / 16) * Math.PI) * 22 * u))], "#4d80aa", 6 * u);
  cut(ctx, ellipse(lid, 0, -26 * u, 13 * u, 8 * u), "#25405f", 3 * u);
};

const cup = (ctx, x, y, u) => {
  const map = at(x, y), poly = (list) => list.map(([px, py]) => map(px * u, py * u));
  steam(ctx, x, y - 66 * u, u * 0.9);
  cut(ctx, ellipse(map, 0, 2 * u, 70 * u, 14 * u), "#f3c14e", 8 * u);
  cut(ctx, ring((px, py) => map(px, py * 0.62 - 30 * u), 1, 23 * u, 0), "#e85d75", 4 * u);
  cut(ctx, ellipse(map, 48 * u, -34 * u, 10 * u, 9 * u), "#7e2660", 0, 1);
  cut(ctx, poly([[-48, -60], [48, -60], [42, -22], [28, -4], [-28, -4], [-42, -22]]), "#fbf0dc", 7 * u, 1.6);
  cut(ctx, ellipse(map, 0, -60 * u, 48 * u, 10 * u), "#fffaf0", 3 * u);
  cut(ctx, ellipse(map, 0, -59 * u, 40 * u, 7 * u), "#6b3423", 0, 1);
  rose(ctx, x - 2 * u, y - 31 * u, 16 * u, 0, 0.4, 2 * u);
};

/** A paper hummingbird visiting the flowers. */
const hummingbird = (ctx, x, y, u, dir) => {
  const map = (px, py) => [x + px * u * dir, y + py * u];
  const poly = (list) => list.map(([px, py]) => map(px, py));
  cut(ctx, poly([[-22, 8], [-74, 30], [-56, 16], [-78, 8], [-24, -4]]), "#1f7a78", 8 * u);
  cut(ctx, poly([[-8, -8], [-52, -58], [-20, -50], [-12, -64], [4, -44], [14, -8]]), "#2aa79b", 8 * u);
  cut(ctx, poly([[-30, 2], [-8, -14], [20, -18], [34, -12], [30, 6], [6, 18], [-18, 14]]), "#35c2a5", 8 * u, 1.6);
  cut(ctx, poly([[14, -3], [32, -8], [27, 8], [8, 14]]), "#e0457b", 3 * u);
  cut(ctx, ellipse(map, 34, -16, 15, 13), "#35c2a5", 4 * u);
  cut(ctx, poly([[46, -20], [96, -18], [46, -12]]), "#4a1c3c", 4 * u, 0.8);
  cut(ctx, ellipse(map, 37, -18, 3.2, 3.2, 10), "#2a0a24", 0, 1);
  cut(ctx, poly([[-2, -6], [-30, -46], [-4, -36], [8, -50], [18, -28], [16, -4]]), "#8fe3b9", 5 * u);
};

// ---- The scene
const paintScene = (ctx, W, H) => {
  const u = Math.min(H, W * 1.6) / 1080;
  const narrow = W < H;
  const random = seeded(510);

  ctx.fillStyle = "#5a1a50";
  ctx.fillRect(0, 0, W, H);

  // Arches, back to front: each is a sheet with a scalloped window that lets the one behind show.
  const cx = W / 2;
  const sheets = [
    ["#6e2058", 0.265, 0.2, 26], ["#8c2a61", 0.32, 0.155, 22], ["#b23a64", 0.375, 0.11, 19],
    ["#d65563", 0.43, 0.07, 17], ["#ec7d5f", 0.49, 0.035, 15], ["#f6a86a", 0.56, -0.01, 13],
  ];
  for (const [color, half, top, bumps] of sheets) {
    const rx = W * (narrow ? half * 1.12 : half * 0.98), springs = H * (top + 0.36), ry = springs - H * top;
    const hole = [[cx - rx, H + 40]];
    for (let i = 0; i <= bumps * 8; i++) {
      const a = Math.PI + (i / (bumps * 8)) * Math.PI;
      const k = 1 + 0.022 * Math.abs(Math.sin((i / 8) * Math.PI));
      hole.push([cx + Math.cos(a) * rx * k, springs + Math.sin(a) * ry * k]);
    }
    hole.push([cx + rx, H + 40]);
    const sheet = (dx, dy) => {
      ctx.beginPath();
      ctx.rect(-60, -60, W + 120, H + 120);
      hole.forEach(([x, y], i) => (i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy)));
      ctx.closePath();
    };
    sheet(5 * u, 16 * u);
    ctx.fillStyle = SHADE;
    ctx.fill("evenodd");
    sheet(0, 0);
    ctx.fillStyle = color;
    ctx.fill("evenodd");
    line(ctx, hole, tone(color, 0.4), Math.max(1, 2.2 * u));
  }

  // Little die-cut blossoms scattered on the upper sheets.
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    const x = cx + side * W * (0.2 + random() * 0.27), y = H * (0.03 + random() * 0.34);
    const map = at(x, y, random() * TAU), r = (7 + random() * 9) * u;
    cut(ctx, ring(map, 5, r, 0.45), random() > 0.5 ? "#ffd9a0" : "#ffb3a8", 4 * u, 0);
    cut(ctx, ellipse(map, 0, 0, r * 0.25, r * 0.25, 8), "#d65563", 0, 0);
  }

  // Each side is mirrored, with its own flowers. Distances are from the edge, in units of u.
  for (const s of [1, -1]) {
    const left = s === 1;
    const x = (d) => (left ? d * u : W - d * u);
    const turn = (a) => (left ? a : Math.PI - a);
    const green = (i) => ["#1f4d45", "#2c6650", "#3f8257", "#5d9c5a"][i];

    // On a phone the plants at mid height shrink so the countdown stays clear.
    const m = narrow ? u * 0.56 : u;
    const mx = (d) => (left ? d * m : W - d * m);

    // Farthest layer: dark foliage all the way up.
    for (let i = 0; i < 9; i++) {
      const y = H * (0.02 + i * 0.12) + random() * 40 * u;
      leaf(ctx, mx(-40), y, turn(-0.55 + random() * 1.1), (170 + random() * 80 + (i > 5 ? 90 : 0)) * (i > 5 ? u : m), (44 + random() * 20) * m, green(i % 2), 12 * u);
    }
    monstera(ctx, mx(0), H * (left ? 0.3 : 0.24), turn(left ? -0.4 : 0.15), 280 * m, "#2c6650", 18 * u);
    monstera(ctx, mx(20), H * (narrow ? 0.8 : 0.73), turn(left ? -0.25 : -0.55), 340 * m, "#3f8257", 20 * u);
    izote(ctx, mx(left ? 40 : 30), H * (narrow ? 0.76 : left ? 0.64 : 0.6), turn(narrow ? -1.42 : left ? -1.2 : -1.24), 400 * m, 9 * m);

    // Middle layer of flowers, hugging the edges.
    if (left) {
      hibiscus(ctx, x(55), H * 0.15, 105 * u, "#ef476f", 0.3, 16 * u);
      daisy(ctx, x(160), H * 0.045, 66 * u, "#fff4dc", 0.1, 14 * u);
      rose(ctx, x(10), H * 0.015, 95 * u, 1, 1.1, 14 * u);
      daisy(ctx, mx(38), H * 0.44, 72 * m, "#ffc85c", 0.5, 14 * u);
    } else {
      rose(ctx, x(62), H * 0.12, 108 * u, 3, 2.2, 16 * u);
      hibiscus(ctx, x(172), H * 0.035, 72 * u, "#ff8a4c", 1.4, 13 * u);
      daisy(ctx, x(8), H * 0.005, 84 * u, "#ffb3c1", 0.4, 14 * u);
      hibiscus(ctx, mx(28), H * 0.43, 82 * m, "#e8447a", 2, 14 * u);
    }
  }

  // Ground: two waves of paper hills.
  for (const [color, height, waves, phase] of [["#4c7a4e", 0.12, 2.3, 0.6], ["#2c5c48", 0.075, 3.4, 2.4]]) {
    const hill = [[-20, H + 30]];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      hill.push([-20 + t * (W + 40), H - H * height * (0.82 + 0.18 * Math.sin(t * waves * TAU + phase))]);
    }
    hill.push([W + 20, H + 30]);
    cut(ctx, hill, color, -14 * u, 2);
    for (let i = 0; i < 18; i++) {
      const px = ((i + random() * 0.7) / 18) * W, py = H - H * height * (0.15 + random() * 0.5);
      const map = at(px, py, random() * TAU), r = (9 + random() * 8) * u;
      cut(ctx, ring(map, 5, r, 0.45), ["#ffd9a0", "#ff9fb0", "#fff4dc"][i % 3], 4 * u, 0);
      cut(ctx, ellipse(map, 0, 0, r * 0.28, r * 0.28, 8), "#f5a623", 0, 0);
    }
  }

  // The treasures sit on the ground on a TV and ride up the sides on a phone.
  const potAt = narrow ? [66 * u, H * 0.775] : [405 * u, H - 62 * u];
  const cupAt = narrow ? [W - 68 * u, H * 0.78] : [W - 400 * u, H - 58 * u];
  pot(ctx, potAt[0], potAt[1], u * 1.05);
  cup(ctx, cupAt[0], cupAt[1], u * 1.1);
  hummingbird(ctx, W - (narrow ? 90 : 300) * u, H * (narrow ? 0.69 : 0.6), u * (narrow ? 0.95 : 1.15), -1);

  // Front layer: the big blooms of the bottom corners.
  for (const s of [1, -1]) {
    const left = s === 1;
    const x = (d) => (left ? d * u : W - d * u);
    const turn = (a) => (left ? a : Math.PI - a);
    const y = (d) => H - d * u;
    for (const [d, up, a, length, color] of [[40, 90, -1.75, 230, "#2c6650"], [110, 30, -0.9, 250, "#5d9c5a"], [210, 0, -0.35, 190, "#3f8257"], [20, 200, -0.8, 210, "#5d9c5a"]])
      leaf(ctx, x(d), y(up), turn(a), length * u, length * 0.24 * u, color, 14 * u);
    if (left) {
      rose(ctx, x(75), y(125), 140 * u, 0, 0.5, 22 * u);
      daisy(ctx, x(225), y(45), 92 * u, "#fff4dc", 0.2, 18 * u);
      hibiscus(ctx, x(-5), y(5), 120 * u, "#ff8a4c", 0.8, 18 * u);
      rose(ctx, x(150), y(-18), 82 * u, 3, 2.8, 16 * u);
    } else {
      hibiscus(ctx, x(80), y(128), 148 * u, "#d92f6a", 1.9, 22 * u);
      rose(ctx, x(225), y(35), 94 * u, 1, 0.9, 18 * u);
      daisy(ctx, x(0), y(8), 120 * u, "#ffc85c", 0.6, 18 * u);
      daisy(ctx, x(148), y(-8), 70 * u, "#ffb3c1", 1.1, 15 * u);
    }
  }

  // Paper grain.
  const grain = seeded(73);
  const speck = Math.max(1, 1.6 * u);
  for (let i = 0; i < (W * H) / 55; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,245,230,0.09)" : "rgba(40,0,30,0.09)";
    ctx.fillRect(grain() * W, grain() * H, speck * (1 + (i % 3)), speck);
  }
};

// ---- The turning bouquet
const CX = 100;
const DOME = 126;
const R = 60;
const BLOOMS = (() => {
  const list = [{ lon: 0.3, lat: 1.4, kind: 0, size: 29 }];
  const tier = (count, lat, offset, kinds, size) => {
    for (let i = 0; i < count; i++) list.push({ lon: offset + (i * TAU) / count, lat, kind: kinds[i % kinds.length], size });
  };
  tier(5, 0.82, 0, [1, 2, 3, 4, 5], 26);
  tier(8, 0.18, 0.4, [3, 0, 5, 1, 4, 2, 0, 5], 25);
  return list;
})();
const GREENS = Array.from({ length: 9 }, (_, i) => ({ lon: 0.15 + (i * TAU) / 9, lat: i % 2 ? 0.5 : -0.02 }));
const KINDS = [
  { type: "rose", colors: ["#d92f57", "#ff6b85", "#d92f57"] },
  { type: "daisy", colors: ["#fff4dc", "#f5a623"] },
  { type: "rose", colors: ["#ff8a5c", "#ffc59a", "#ee6c48"] },
  { type: "bell", colors: ["#e8447a", "#7a1440"] },
  { type: "daisy", colors: ["#ffc85c", "#b84a1c"] },
  { type: "rose", colors: ["#b8246b", "#ee67a3", "#9b175a"] },
];

/** Where a point of the dome ends up after turning; z > 0 faces the viewer. */
const project = (lon, lat, turn, radius) => {
  const x = Math.cos(lat) * Math.sin(lon + turn), z = Math.cos(lat) * Math.cos(lon + turn), y = Math.sin(lat);
  return { x: CX + x * radius, y: DOME - y * radius * 0.94 + z * radius * 0.24, z, nx: x, ny: -y * 0.94 + z * 0.24 };
};

const bloom = (ctx, { lon, lat, kind, size }, turn) => {
  const p = project(lon, lat, turn, R);
  // Foreshorten along the direction the flower leans, so it turns edge-on at the sides.
  const lean = Math.atan2(p.ny, p.nx), tilt = Math.min(1, Math.hypot(p.nx, p.ny));
  const squeeze = 1 - 0.48 * tilt * tilt;
  const c = Math.cos(lean), s = Math.sin(lean), spin = lon * 3;
  const map = (px, py) => {
    const along = (px * c + py * s) * squeeze, across = -px * s + py * c;
    return [p.x + along * c - across * s, p.y + along * s + across * c];
  };
  const { type, colors } = KINDS[kind];
  const shade = (color) => (p.z < -0.15 ? tone(color, -0.22) : color);
  if (type === "rose") {
    cut(ctx, ring(map, 5, size, 0.2, spin, 40), shade(colors[0]), 4);
    cut(ctx, ring(map, 4, size * 0.68, 0.18, spin + 0.6, 32), shade(colors[1]), 2.5, 1);
    cut(ctx, crescent(map, size * 0.4, spin, 4.4, size * 0.22), shade(colors[2]), 0, 0.8);
    cut(ctx, crescent(map, size * 0.2, spin + 3, 4.6, size * 0.12), shade(colors[2]), 0, 0.8);
  } else if (type === "daisy") {
    cut(ctx, ring(map, 11, size * 1.02, 0.5, spin, 66), shade(colors[0]), 4);
    cut(ctx, ring(map, 9, size * 0.36, 0.15, spin, 27), shade(colors[1]), 2, 1);
    cut(ctx, ellipse(map, 0, 0, size * 0.17, size * 0.17, 12), shade("#ffd34e"), 0, 0.8);
  } else {
    cut(ctx, ring(map, 5, size, 0.3, spin, 45), shade(colors[0]), 4);
    cut(ctx, ring(map, 5, size * 0.42, 0.55, spin + 0.6, 30), shade(colors[1]), 0, 0.8);
    cut(ctx, ellipse(map, 0, 0, size * 0.14, size * 0.14, 10), shade("#ffe27a"), 0, 0.8);
  }
};

const frond = (ctx, { lon, lat }, turn) => {
  const base = project(lon, lat, turn, R * 0.5), tip = project(lon, lat, turn, R * 1.5);
  const dx = tip.x - base.x, dy = tip.y - base.y, length = Math.hypot(dx, dy);
  const map = at(base.x, base.y, Math.atan2(dy, dx));
  cut(ctx, blade(map, length, 12, 10), tip.z < 0 ? "#2c6650" : "#5d9c5a", 3, 1);
  line(ctx, [map(length * 0.2, 0), map(length * 0.9, 0)], "#a9d08a", 1);
};

const NECK = 214;
const RIM = 134;
/** A point of the wrapping cone at angle `a`, `t` of the way from rim to neck. */
const cone = (a, t) => {
  const half = 64 - 52 * t;
  return [CX + Math.sin(a) * half, RIM + (NECK - RIM) * t + Math.cos(a) * half * 0.22];
};

const wrap = (ctx, turn) => {
  const front = (t, from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => cone(from + ((to - from) * i) / steps, t));
  const rim = Array.from({ length: 33 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 32) * Math.PI;
    const [x, y] = cone(a, 0);
    return [x, y - 9 * Math.abs(Math.sin((a + turn) * 4))];
  });
  cut(ctx, [...rim, ...front(1, Math.PI / 2, -Math.PI / 2, 8)], "#f2c58c", 6, 1.6);
  // Stripes printed on the paper travel round the cone.
  for (let i = 0; i < 8; i++) {
    const a = (((i * TAU) / 8 + turn) % TAU + TAU) % TAU, mid = a > Math.PI ? a - TAU : a;
    const from = Math.max(-Math.PI / 2, mid - 0.17), to = Math.min(Math.PI / 2, mid + 0.17);
    if (from < to) cut(ctx, [...front(0.04, from, to, 3), ...front(0.98, to, from, 3)], i % 2 ? "#e4705a" : "#fbe3bd", 0, 0);
  }
  // Shading that stays put while the paper turns.
  ctx.fillStyle = "rgba(48,6,40,0.2)";
  trace(ctx, [...front(0, 0.75, Math.PI / 2, 5), ...front(1, Math.PI / 2, 0.75, 5)]);
  ctx.fill();
  ctx.fillStyle = "rgba(255,248,230,0.2)";
  trace(ctx, [...front(0, -0.95, -0.55, 3), ...front(1, -0.55, -0.95, 3)]);
  ctx.fill();
};

const bow = (ctx, turn) => {
  cut(ctx, [...Array.from({ length: 9 }, (_, i) => cone(-Math.PI / 2 + (i / 8) * Math.PI, 0.74)), ...Array.from({ length: 9 }, (_, i) => cone(Math.PI / 2 - (i / 8) * Math.PI, 0.86))], "#c2185b", 3, 1);
  const facing = Math.cos(turn);
  if (facing < -0.25) return;
  const [x, y] = cone(turn, 0.8);
  const wide = 0.35 + 0.65 * Math.max(0, facing);
  const map = (px, py) => [x + px * wide, y + py];
  const poly = (list) => list.map(([px, py]) => map(px, py));
  for (const s of [-1, 1]) {
    cut(ctx, poly([[0, 2], [s * 10, 20], [s * 9, 24], [s * 15, 21], [s * 20, 23], [s * 8, 0]]), "#d6336c", 3, 1);
    cut(ctx, poly([[0, 0], [s * 14, -13], [s * 29, -10], [s * 28, 6], [s * 14, 8]]), "#e8447a", 3, 1);
    cut(ctx, poly([[s * 6, -1], [s * 17, -6], [s * 22, -2], [s * 16, 2]]), "#a3124c", 0, 0);
  }
  cut(ctx, ellipse(map, 0, 0, 7, 7, 14), "#ff6f9c", 2, 1);
};

const paintBouquet = (ctx, time) => {
  const turn = (time * 0.75) % TAU;
  ctx.translate(0, -20);
  // The hanging ribbon twists as it turns.
  const twist = 1.5 + 2.5 * Math.abs(Math.cos(turn * 2));
  cut(ctx, [[CX - 3, 18], [CX + 3, 18], [CX + twist, 46], [CX + 3, 74], [CX - 3, 74], [CX - twist, 46]], "#e8447a", 3, 1);

  const items = [
    ...BLOOMS.map((b) => ({ z: project(b.lon, b.lat, turn, R).z, paint: () => bloom(ctx, b, turn) })),
    ...GREENS.map((g) => ({ z: project(g.lon, g.lat, turn, R).z - 0.12, paint: () => frond(ctx, g, turn) })),
  ].sort((a, b) => a.z - b.z);
  items.filter((item) => item.z < 0).forEach((item) => item.paint());
  cut(ctx, ellipse(at(CX, RIM), 0, 0, 62, 14), "#a85a48", 0, 1);
  wrap(ctx, turn);
  bow(ctx, turn);
  items.filter((item) => item.z >= 0).forEach((item) => item.paint());
};

// ---- Falling paper
const flower = (color, heart, petals, size) => ({
  width: size,
  height: size,
  paint: (ctx) => {
    const map = at(size / 2, size / 2);
    cut(ctx, ring(map, petals, size * 0.44, 0.45), color, 1.5, 0.8);
    cut(ctx, ellipse(map, 0, 0, size * 0.12, size * 0.12, 10), heart, 0, 0);
  },
});
const petal = (color, width, height) => ({
  width,
  height,
  paint: (ctx) => {
    const map = at(1, height * 0.45);
    cut(ctx, [map(0, 0), ...ellipse(map, width * 0.55, 0, width * 0.32, height * 0.38, 16).slice(9), ...ellipse(map, width * 0.55, 0, width * 0.32, height * 0.38, 16).slice(0, 8)], color, 1.5, 0.8);
    line(ctx, [map(1, 0), map(width * 0.5, 0)], tone(color, 0.35), 0.8);
  },
});

// ---- The flying sandal
const paintChancla = (ctx, frame) => {
  const flap = Math.sin((frame / 6) * TAU);
  // Thin strips of white card mark how fast it was thrown.
  [[30, 34, 2.6], [52, 56, 3.2], [74, 40, 2.6]].forEach(([y, length, thick], i) => {
    const shift = ((frame + i * 2) % 6) * 3;
    cut(ctx, blade(at(6 + shift, y + flap * 3), length, thick, 8), "#fbeadf", 2, 0);
  });
  const map = at(116 + flap * 2, 52 + flap * 5, -0.2 + flap * 0.3);
  const poly = (list) => list.map(([x, y]) => map(x, y));
  // Heel on the left, narrow arch, wide toes on the right.
  const SOLE = [[-58, 0], [-55, -10], [-46, -15], [-32, -15], [-14, -14], [6, -18], [26, -24], [43, -23], [54, -15], [59, -2], [55, 11], [44, 20], [28, 23], [8, 20], [-12, 16], [-32, 16], [-46, 15], [-55, 9]];
  const sole = (dy, k) => poly(SOLE.map(([x, y]) => [x * k, y * k + dy]));
  cut(ctx, sole(9, 1), "#1b5a75", 6, 1.4);
  cut(ctx, sole(0, 1), "#2fa9b8", 0, 1.4);
  cut(ctx, sole(-1, 0.83), "#8ce3df", 1.5, 1);
  cut(ctx, ellipse(map, -34, 0, 12, 9, 18), "#62c9cc", 0, 0);
  // The V strap: from the toe post up and back to both sides.
  cut(ctx, poly([[31, 0], [16, -20], [-2, -29], [-17, -15], [-9, -11], [1, -20], [13, -14], [28, 4]]), "#c2185b", 4, 1.2);
  cut(ctx, poly([[31, -2], [14, 2], [-2, 1], [-17, 13], [-9, 18], [2, 9], [17, 11], [33, 4]]), "#e8447a", 4, 1.2);
  cut(ctx, ellipse(map, 31, 0, 5.5, 5.5, 14), "#ffd34e", 2, 1);
};

export default {
  gift: blenderGift,
  id: "dia-de-la-madre",
  background: "#5a1a50",
  pixelated: false,
  font: { family: '"Baloo 2"', google: "Baloo+2:wght@700" },
  colors: { number: "#ffe27a", numberShadow: "#d92f57", text: "#fff6ea", outline: "#3d0c34", accent: "#ffc59a" },
  lights: ["255,128,160", "255,205,110", "255,244,224", "240,110,190"],
  paintScene,
  object: { width: 200, height: 218, fps: 12, paint: paintBouquet },
  particles: {
    sprites: [
      flower("#ff8fa8", "#ffd34e", 5, 18),
      flower("#fff4dc", "#f5a623", 8, 16),
      flower("#ffc85c", "#b84a1c", 6, 14),
      petal("#ee4d6c", 17, 13),
      petal("#ffa877", 15, 11),
      petal("#ee67a3", 13, 10),
    ],
    density: 0.6,
    speed: [24, 55],
    sway: [14, 38],
    spin: true,
    pile: ["#ff8fa8", "#fff4dc", "#ffc85c", "#ee4d6c", "#ffa877"],
  },
  flyer: { width: 180, height: 104, frames: 6, paint: paintChancla },
};
