import { cauldronGift } from "./_gifts.js";
// Halloween: a hand-inked animated short. A crooked night in the Salvadoran countryside,
// a carved pumpkin on a vine, falling bats and leaves, and a witch passing by.
const TAU = Math.PI * 2;
const INK = "#0d0619";

// Seeded, so the night is the same on every resize.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- Inking helpers. `points` are [x, y] pairs.
const trace = (ctx, points) => {
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};
/** A closed curve that passes near every point: soft, organic shapes. */
const smooth = (ctx, points) => {
  const n = points.length;
  const mid = (i) => [(points[i][0] + points[(i + 1) % n][0]) / 2, (points[i][1] + points[(i + 1) % n][1]) / 2];
  ctx.moveTo(...mid(n - 1));
  for (let i = 0; i < n; i++) ctx.quadraticCurveTo(points[i][0], points[i][1], ...mid(i));
  ctx.closePath();
};
const fill = (ctx, color, points, curve = trace) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  curve(ctx, points);
  ctx.fill();
};
const line = (ctx, color, width, points) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
const inked = (ctx, color, points, width, curve = trace) => {
  fill(ctx, color, points, curve);
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.stroke();
};
/** A silhouette with a moonlit edge on the side the offset (dx, dy) moves away from. */
const lit = (ctx, color, rim, points, dx, dy, curve = trace) => {
  fill(ctx, rim, points, curve);
  ctx.save();
  ctx.clip();
  fill(ctx, color, points.map(([x, y]) => [x + dx, y + dy]), curve);
  ctx.restore();
};
const dot = (ctx, color, x, y, rx, ry = rx, angle = 0) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fill();
};
/** Points along a cubic curve. */
const bezier = (a, b, c, d, steps = 14) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = 1 - t;
    return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
  });
/** A tapered, curved limb as a polygon. */
const limb = (a, b, c, d, from, to) => {
  const spine = bezier(a, b, c, d);
  const sides = [[], []];
  spine.forEach(([x, y], i) => {
    const [px, py] = spine[Math.max(0, i - 1)], [nx, ny] = spine[Math.min(spine.length - 1, i + 1)];
    const length = Math.hypot(nx - px, ny - py) || 1;
    const half = (from + ((to - from) * i) / (spine.length - 1)) / 2;
    const ox = (-(ny - py) / length) * half, oy = ((nx - px) / length) * half;
    sides[0].push([x + ox, y + oy]);
    sides[1].unshift([x - ox, y - oy]);
  });
  return sides[0].concat(sides[1]);
};
const eyes = (ctx, x, y, size, color) => {
  for (const side of [-1, 1]) {
    const cx = x + side * size * 1.25;
    dot(ctx, `${color}22`, cx, y, size * 2.2);
    fill(ctx, color, [[cx - size, y - side * size * 0.45], [cx, y - size * 0.75], [cx + size, y + side * size * 0.45], [cx, y + size * 0.65]], smooth);
    dot(ctx, INK, cx - side * size * 0.15, y, size * 0.16, size * 0.55);
  }
};

// ---- The night scene
const paintSky = (ctx, W, H, moon, u) => {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  [[0, "#150830"], [0.3, "#24104a"], [0.55, "#1f2a5c"], [0.72, "#14606a"], [0.85, "#1f8578"], [1, "#0c3b42"]]
    .forEach(([at, color]) => sky.addColorStop(at, color));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const r = seeded(31);
  for (let i = 0; i < (W * H) / 6500; i++) {
    const x = r() * W, y = r() * r() * H * 0.75, size = (0.6 + r() * 1.6) * Math.max(0.7, u);
    if (r() > 0.93) {
      const s = size * 4;
      fill(ctx, "#fff3b0", [[x, y - s], [x + s * 0.2, y - s * 0.2], [x + s, y], [x + s * 0.2, y + s * 0.2], [x, y + s], [x - s * 0.2, y + s * 0.2], [x - s, y], [x - s * 0.2, y - s * 0.2]]);
    } else dot(ctx, r() > 0.5 ? "#d9ccff" : "#8fe8dc", x, y, size * 0.7);
  }

  const [mx, my, mr] = moon;
  for (const [k, alpha] of [[2.2, 0.04], [1.7, 0.06], [1.33, 0.09], [1.12, 0.16]]) dot(ctx, `rgba(255,236,150,${alpha})`, mx, my, mr * k);
  dot(ctx, "#fff1a8", mx, my, mr);
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, TAU);
  ctx.clip();
  dot(ctx, "#fffbd6", mx + mr * 0.16, my - mr * 0.16, mr * 0.93);
  for (const [x, y, rx, ry] of [[-0.45, -0.25, 0.2, 0.17], [0.3, 0.38, 0.25, 0.21], [-0.2, 0.55, 0.11, 0.09], [0.45, -0.3, 0.13, 0.12], [-0.02, 0.05, 0.08, 0.07], [-0.66, 0.24, 0.09, 0.12]]) {
    dot(ctx, "#eeda84", mx + x * mr, my + y * mr, rx * mr, ry * mr, -0.4);
    dot(ctx, "#f8e99c", mx + (x + rx * 0.2) * mr, my + (y + ry * 0.22) * mr, rx * mr * 0.76, ry * mr * 0.72, -0.4);
  }
  ctx.restore();

  // Ragged ink clouds with curled tails, sliding across the moon.
  const cloud = (x, y, length, thick, color, rim) => {
    const points = [[x, y], [x + length * 0.16, y - thick], [x + length * 0.3, y - thick * 0.45], [x + length * 0.46, y - thick * 1.35], [x + length * 0.62, y - thick * 0.4], [x + length * 0.8, y - thick * 0.6], [x + length, y - thick * 0.1], [x + length * 0.72, y + thick * 0.35], [x + length * 0.45, y + thick * 0.15], [x + length * 0.2, y + thick * 0.5]];
    lit(ctx, color, rim, points, -thick * 0.14, thick * 0.2, smooth);
    line(ctx, color, thick * 0.22, bezier([x + length * 0.14, y + thick * 0.15], [x - length * 0.16, y + thick * 0.5], [x - length * 0.14, y - thick * 0.75], [x - length * 0.03, y - thick * 0.45]));
  };
  cloud(mx - mr * 1.75, my + mr * 0.55, mr * 2.3, mr * 0.17, "#35205f", "#c9a85c");
  cloud(mx + mr * 0.05, my - mr * 0.62, mr * 1.7, mr * 0.11, "#2b1854", "#8f6fa0");
  cloud(W * 0.04, H * 0.2, mr * 2, mr * 0.14, "#2a1754", "#4d3a85");
};

/** A rolling ridge from a list of [x, y] fractions, closed at the bottom of the screen. */
const ridge = (ctx, W, H, knots, color, rim, u) => {
  const points = [];
  for (let i = 0; i < knots.length - 1; i++) {
    const [x0, y0] = knots[i], [x1, y1] = knots[i + 1];
    for (let s = 0; s < 12; s++) {
      const t = s / 12, k = (1 - Math.cos(t * Math.PI)) / 2;
      points.push([(x0 + (x1 - x0) * t) * W, (y0 + (y1 - y0) * k) * H + Math.sin((i * 12 + s) * 2.3) * 2 * u]);
    }
  }
  points.push([W * knots.at(-1)[0], H * knots.at(-1)[1]], [W + 20, H + 20], [-20, H + 20]);
  lit(ctx, color, rim, points, -3 * u, 6 * u);
};

const fog = (ctx, W, y, thick, color, seed) => {
  const r = seeded(seed);
  const top = [], bottom = [];
  for (let i = 0; i <= 12; i++) {
    const x = -60 + ((W + 120) * i) / 12;
    top.push([x, y - thick * (0.2 + r() * 0.8)]);
    bottom.unshift([x, y + thick * (0.2 + r() * 0.6)]);
  }
  fill(ctx, color, top.concat(bottom), smooth);
};

const tree = (ctx, x, y, s, flip, seed, rimColor) => {
  const r = seeded(seed);
  const parts = [];
  const at = ([px, py]) => [x + px * s * flip, y + py * s];
  const branch = (a, b, c, d, from, to) => parts.push(limb(at(a), at(b), at(c), at(d), from * s, to * s));
  // Twisted trunk and roots.
  branch([0, 20], [90, -150], [-80, -300], [15, -470], 120, 56);
  branch([15, -460], [70, -560], [-20, -640], [45, -730], 58, 14);
  branch([-5, -20], [-40, -10], [-70, 15], [-130, 30], 52, 4);
  branch([15, -20], [60, -5], [85, 20], [150, 32], 52, 4);
  const limbs = [
    [[5, -300], [110, -330], [120, -440], [240, -430], 42],
    [[10, -430], [-90, -470], [-60, -580], [-150, -610], 36],
    [[18, -500], [120, -560], [130, -640], [215, -680], 34],
    [[30, -650], [-30, -700], [10, -770], [-40, -830], 22],
    [[0, -230], [-60, -260], [-80, -320], [-140, -320], 24],
  ];
  for (const [a, b, c, d, width] of limbs) {
    branch(a, b, c, d, width, 5);
    // Twigs that curl back like claws.
    for (const t of [9, 14]) {
      const [px, py] = bezier(a, b, c, d)[t === 14 ? 13 : t];
      const way = r() > 0.5 ? 1 : -1, reach = 50 + r() * 50;
      branch([px, py], [px + way * reach * 0.3, py - reach * 0.8], [px + way * reach, py - reach * 0.8], [px + way * reach * 0.95, py - reach * 0.35], width * 0.3, 1);
    }
  }
  for (const part of parts) fill(ctx, rimColor, part.map(([px, py]) => [px + 5 * s, py - 3 * s]));
  for (const part of parts) fill(ctx, INK, part);
  // Bark creases and a hollow with someone inside.
  for (const [a, b, c, d] of [[[-30, -30], [20, -110], [-30, -170], [-22, -230]], [[35, -60], [55, -120], [15, -180], [10, -205]], [[-8, -330], [-25, -370], [-5, -420], [8, -455]]])
    line(ctx, "#35215c", 4 * s, bezier(at(a), at(b), at(c), at(d)));
  const [hx, hy] = at([4, -268]);
  dot(ctx, "#050209", hx, hy, 26 * s, 36 * s, 0.25 * flip);
  eyes(ctx, hx, hy - 4 * s, 8 * s, "#b6ff3c");
};

const house = (ctx, x, y, s) => {
  const P = (list) => list.map(([px, py]) => [x + px * s, y + py * s]);
  const wall = (points) => lit(ctx, "#1c0d38", "#8a6cc0", P(points), -5 * s, 2 * s);
  const roof = (points) => {
    lit(ctx, "#120824", "#c7a35e", P(points), -6 * s, 5 * s);
    line(ctx, INK, 3 * s, P([...points, points[0]]));
  };
  const window = (px, py, w, h, lean) => {
    const frame = P([[px, py + h], [px + lean, py + h * 0.3], [px + lean + w * 0.5, py - h * 0.08], [px + lean + w, py + h * 0.25], [px + w, py + h * 0.95]]);
    dot(ctx, "rgba(255,170,40,0.16)", x + (px + w / 2) * s, y + (py + h / 2) * s, w * s, h * s * 0.85);
    inked(ctx, "#ffb327", frame, 5 * s);
    fill(ctx, "#ffe873", P([[px + w * 0.15, py + h * 0.85], [px + w * 0.2 + lean, py + h * 0.35], [px + w * 0.6, py + h * 0.2], [px + w * 0.8, py + h * 0.9]]));
    line(ctx, INK, 4 * s, P([[px + lean + w * 0.5, py], [px + w * 0.46, py + h]]));
    line(ctx, INK, 4 * s, P([[px + lean * 0.5, py + h * 0.56], [px + w + lean * 0.5, py + h * 0.5]]));
  };
  // Chimney and its curly smoke.
  wall([[52, -215], [46, -292], [82, -298], [84, -200]]);
  roof([[38, -288], [40, -308], [92, -312], [90, -292]]);
  line(ctx, "rgba(170,230,220,0.28)", 11 * s, bezier([x + 66 * s, y - 320 * s], [x + 20 * s, y - 370 * s], [x + 130 * s, y - 390 * s], [x + 95 * s, y - 430 * s]));
  line(ctx, "rgba(170,230,220,0.2)", 8 * s, bezier([x + 95 * s, y - 430 * s], [x + 70 * s, y - 465 * s], [x + 125 * s, y - 480 * s], [x + 118 * s, y - 455 * s]));
  // Main body and the leaning tower.
  wall([[-95, 0], [-105, -175], [110, -188], [98, 0]]);
  roof([[-135, -160], [-80, -205], [-30, -285], [12, -262], [70, -235], [142, -178], [116, -172], [0, -188]]);
  wall([[-168, 0], [-176, -250], [-92, -262], [-84, 0]]);
  roof([[-198, -240], [-160, -282], [-142, -345], [-158, -400], [-118, -372], [-110, -310], [-66, -250], [-134, -262]]);
  for (const py of [-40, -80, -120]) line(ctx, "#33205c", 3 * s, P([[-72, py], [-30, py - 3]]));
  window(-152, -208, 40, 56, 5);
  window(-148, -108, 34, 44, -4);
  window(-60, -148, 46, 52, 6);
  window(44, -150, 40, 48, -5);
  window(-20, -240, 30, 34, 3);
  inked(ctx, "#08040f", P([[-28, 0], [-34, -62], [-6, -86], [24, -66], [22, 0]]), 4 * s);
  fill(ctx, "#ffb327", P([[14, 0], [15, -60], [22, -63], [22, 0]]));
  fill(ctx, "rgba(255,200,70,0.3)", P([[14, 0], [22, 0], [70, 58], [10, 62]]));
  for (const [px, py] of [[-44, -6], [40, -4]]) line(ctx, INK, 8 * s, P([[px, py], [px + 4, py + 12]]));
};

const skull = (ctx, x, y, r, tilt) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  dot(ctx, INK, 0, r * 0.45, r * 0.72, r * 0.82);
  dot(ctx, INK, 0, 0, r + 2.5);
  dot(ctx, "#a9d8cc", 0, r * 0.45, r * 0.55, r * 0.66);
  dot(ctx, "#a9d8cc", 0, 0, r);
  dot(ctx, "#eefff2", r * 0.16, -r * 0.16, r * 0.78);
  for (const side of [-1, 1]) {
    dot(ctx, INK, side * r * 0.4, r * 0.08, r * 0.27, r * 0.32, side * 0.4);
    dot(ctx, "#b6ff3c", side * r * 0.4, r * 0.12, r * 0.1);
  }
  fill(ctx, INK, [[0, r * 0.35], [r * 0.14, r * 0.6], [-r * 0.14, r * 0.6]]);
  line(ctx, INK, 2, [[-r * 0.34, r * 0.82], [r * 0.34, r * 0.82]]);
  ctx.restore();
};

/** The squealing cart of the legend: it rolls along with no oxen to pull it. */
const cart = (ctx, x, y, s, angle) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  const edge = "#ffe58a";
  const wood = (points) => lit(ctx, INK, edge, points, -3, 3);
  // Far wheel, shaft pointing at nobody, bed and stakes.
  dot(ctx, INK, 34, -34, 32);
  wood(limb([45, -44], [80, -46], [110, -42], [150, -20], 11, 7));
  wood([[132, -38], [145, -46], [152, -8], [142, -6]]);
  wood([[-78, -62], [70, -66], [62, -36], [-70, -34]]);
  for (let i = 0; i < 7; i++) wood(limb([-72 + i * 23, -60], [-74 + i * 23, -76], [-70 + i * 23, -88], [-76 + i * 24, -102 - (i % 3) * 7], 8, 4));
  // Its load: a heap of grinning skulls.
  for (const [px, py, r, tilt] of [[-48, -74, 17, -0.25], [30, -76, 18, 0.2], [-10, -78, 20, 0.05], [52, -70, 13, 0.4], [-30, -100, 16, -0.1], [13, -103, 17, 0.25], [-8, -126, 15, -0.15]]) skull(ctx, px, py, r, tilt);
  // Near wheel.
  ctx.strokeStyle = edge;
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.arc(-18, -28, 36, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = 0.3 + (i * Math.PI) / 4, dx = Math.cos(a) * 34, dy = Math.sin(a) * 34;
    line(ctx, INK, 7, [[-18 - dx, -28 - dy], [-18 + dx, -28 + dy]]);
  }
  dot(ctx, edge, -18, -28, 8);
  dot(ctx, INK, -18, -28, 5);
  // Squeals.
  for (const [r, from] of [[52, 2.5], [66, 2.7]]) {
    ctx.strokeStyle = "#b6ff3c";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-40, -40, r, from, from + 0.7);
    ctx.stroke();
  }
  ctx.restore();
};

/** The Cadejo: a huge shaggy dog with burning eyes. Faces left. */
const cadejo = (ctx, x, y, s) => {
  const P = (list) => list.map(([px, py]) => [x + px * s, y + py * s]);
  const parts = [];
  const fur = (points) => parts.push(P(points));
  dot(ctx, "rgba(0,0,0,0.35)", x + 10 * s, y + 2 * s, 130 * s, 14 * s);
  fur(limb([80, -90], [165, -100], [115, -190], [170, -215], 34, 2));
  fur([[40, -95], [66, -40], [46, -18], [52, 0], [82, 0], [86, -28], [108, -60], [100, -100]]);
  fur([[-56, -80], [-62, -10], [-84, 0], [-48, 0], [-26, -60]]);
  fur([
    [-92, -148], [-64, -150], [-58, -168], [-36, -138], [-20, -156], [-4, -126], [22, -138], [34, -112], [68, -124], [74, -98], [112, -100],
    [104, -70], [118, -56], [84, -52], [60, -40], [40, -56], [6, -44], [-8, -62], [-34, -40], [-44, -62], [-62, -54], [-70, -86], [-96, -96],
  ]);
  fur([[-30, -70], [-22, -6], [-40, 0], [-4, 0], [6, -62]]);
  // Head, ears and snout.
  fur([[-56, -168], [-48, -222], [-72, -184], [-94, -186], [-108, -226], [-116, -176], [-138, -160], [-190, -140], [-186, -120], [-156, -118], [-168, -100], [-126, -100], [-96, -88], [-60, -116]]);
  // All the rims first, then all the black, so it reads as one shaggy shape.
  for (const part of parts) fill(ctx, "#57d6c2", part.map(([px, py]) => [px + 5 * s, py - 4 * s]));
  for (const part of parts) fill(ctx, INK, part);
  fill(ctx, "#f4f0d8", P([[-176, -121], [-170, -104], [-164, -119], [-156, -108], [-150, -119], [-140, -106], [-136, -120]]));
  eyes(ctx, x - 112 * s, y - 148 * s, 9 * s, "#ff8a1f");
  dot(ctx, "#57d6c2", x - 186 * s, y - 138 * s, 5 * s);
};

/** La Siguanaba washing by the river: all we see is the white dress and endless hair. */
const siguanaba = (ctx, x, y, s) => {
  const P = (list) => list.map(([px, py]) => [x + px * s, y + py * s]);
  lit(ctx, "#1d1238", "#4fb9ac", P([[-80, 6], [-62, -30], [-10, -42], [58, -26], [84, 8]]), -5 * s, 6 * s, smooth);
  lit(ctx, "#9fc9d2", "#f4fff6", P([[-12, -118], [14, -118], [26, -74], [62, -36], [54, -22], [24, -32], [-14, -24], [-50, -26], [-22, -66]]), -7 * s, 3 * s);
  const locks = [
    [[4, -146], [70, -140], [44, -40], [92, 22], 30],
    [[-2, -146], [46, -110], [8, -40], [46, 30], 26],
    [[8, -144], [92, -122], [70, -44], [138, 8], 18],
    [[-12, -142], [-42, -120], [-18, -80], [-36, -56], 13],
  ];
  for (const [a, b, c, d, width] of locks) {
    const [pa, pb, pc, pd] = P([a, b, c, d]);
    lit(ctx, INK, "#7ee0c8", limb(pa, pb, pc, pd, width * s, 2 * s), -3 * s, 2 * s);
  }
  lit(ctx, INK, "#7ee0c8", P([[-20, -132], [-8, -158], [18, -156], [30, -132], [12, -108], [-4, -118]]), -4 * s, 3 * s, smooth);
  for (const [px, w] of [[60, 66], [112, 40], [34, 30]]) line(ctx, "rgba(190,255,235,0.5)", 3 * s, P([[px - w / 2, 34], [px + w / 2, 33]]));
};

const tombstone = (ctx, x, y, s, lean, kind) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  ctx.scale(s, s);
  const stone = (points) => {
    lit(ctx, "#352a5e", "#cbb873", points, -7, 4);
    line(ctx, INK, 4, [...points, points[0]]);
  };
  if (kind === 2) stone([[-10, 6], [-11, -62], [-38, -60], [-37, -82], [-11, -81], [-9, -114], [13, -112], [12, -83], [40, -86], [39, -62], [12, -62], [13, 6]]);
  else {
    stone(kind ? [[-34, 6], [-38, -66], [-20, -92], [2, -100], [26, -90], [38, -64], [32, 6]] : [[-32, 6], [-34, -72], [-42, -84], [-6, -106], [40, -82], [31, -70], [34, 6]]);
    line(ctx, INK, 6, [[-12, -56], [13, -58]]);
    line(ctx, INK, 6, [[0, -72], [1, -36]]);
    line(ctx, INK, 3, [[14, -88], [8, -74], [18, -66], [14, -52]]);
  }
  ctx.restore();
  dot(ctx, "#08191f", x, y + 6 * s, 52 * s, 11 * s);
};

const miniPumpkin = (ctx, x, y, s) => {
  dot(ctx, "rgba(255,150,30,0.16)", x, y, 58 * s, 30 * s);
  for (const [dx, rx, color] of [[-17, 20, "#c4480f"], [17, 20, "#e5631a"], [0, 23, "#ff8a1f"]]) {
    dot(ctx, INK, x + dx * s, y - 22 * s, (rx + 3) * s, 27 * s);
    dot(ctx, color, x + dx * s, y - 22 * s, rx * s, 24 * s);
  }
  line(ctx, "#4d7a1f", 8 * s, [[x, y - 44 * s], [x + 3 * s, y - 56 * s], [x + 12 * s, y - 60 * s]]);
  for (const side of [-1, 1]) fill(ctx, "#ffe45c", [[x + side * 7 * s, y - 25 * s], [x + side * 22 * s, y - 36 * s], [x + side * 21 * s, y - 24 * s]]);
  fill(ctx, "#ffe45c", [[x - 24 * s, y - 17 * s], [x - 8 * s, y - 14 * s], [x - 3 * s, y - 8 * s], [x + 4 * s, y - 15 * s], [x + 24 * s, y - 18 * s], [x + 10 * s, y - 3 * s], [x - 11 * s, y - 2 * s]]);
};

const grass = (ctx, W, y, height, seed, color) => {
  const r = seeded(seed);
  const points = [[-20, y + height * 3]];
  for (let x = -20; x < W + 20; ) {
    const step = height * (0.35 + r() * 0.5);
    points.push([x, y + r() * height * 0.3], [x + step * (0.2 + r()), y - height * r()]);
    x += step;
  }
  points.push([W + 20, y], [W + 20, y + height * 30]);
  points.push([-20, y + height * 30]);
  fill(ctx, color, points);
};

const paintScene = (ctx, W, H) => {
  const wide = W > H;
  const u = Math.min(H / 1080, W / 620);
  const moon = wide ? [W * 0.815, H * 0.26, H * 0.175] : [W * 0.93, H * 0.09, W * 0.17];
  paintSky(ctx, W, H, moon, u);

  // Far mountains, then the two hills.
  ridge(ctx, W, H, [[0, 0.7], [0.14, 0.63], [0.3, 0.74], [0.44, 0.7], [0.58, 0.745], [0.72, 0.64], [0.83, 0.69], [0.92, 0.62], [1, 0.67]], "#1b3a5e", "#4f8f98", u);
  fog(ctx, W, H * 0.75, 34 * u, "rgba(130,235,210,0.2)", 3);
  ridge(ctx, W, H, wide
    ? [[0, 0.76], [0.13, 0.7], [0.24, 0.72], [0.4, 0.83], [0.55, 0.84], [0.68, 0.775], [0.8, 0.755], [1, 0.8]]
    : [[0, 0.73], [0.18, 0.715], [0.36, 0.76], [0.55, 0.81], [0.7, 0.755], [0.84, 0.74], [1, 0.76]], "#152248", "#5fb0a4", u);

  // The path the cart takes, down from the right hill.
  const hill = wide ? [0.71, 0.762] : [0.8, 0.743];
  fill(ctx, "#2c4d6c", limb([W * 1.02, H * (hill[1] + 0.004)], [W * 0.62, H * (hill[1] - 0.012)], [W * 0.88, H * 0.87], [W * 0.56, H * 0.95], 12 * u, 90 * u));
  for (const [k, alpha] of [[1, 0.07], [0.72, 0.08], [0.46, 0.1]]) dot(ctx, `rgba(170,255,225,${alpha})`, W * hill[0], H * hill[1] - 80 * u, 190 * u * k, 120 * u * k);
  dot(ctx, "rgba(5,10,30,0.55)", W * hill[0], H * hill[1] + 8 * u, 110 * u, 9 * u);
  cart(ctx, W * hill[0], H * hill[1], wide ? u * 1.25 : u * 0.8, wide ? 0.02 : 0.05);

  house(ctx, wide ? W * 0.228 : W * 0.31, H * (wide ? 0.715 : 0.748), wide ? u * 0.92 : u * 0.56);
  fog(ctx, W, H * 0.815, 30 * u, "rgba(150,240,215,0.2)", 8);

  // Foreground ground.
  ridge(ctx, W, H, [[0, 0.83], [0.2, 0.87], [0.34, 0.95], [0.5, 0.955], [0.66, 0.92], [0.82, 0.86], [1, 0.87]], "#0e1b30", "#3f8f83", u);

  // The river, with the moon broken on the water.
  const top = H * (wide ? 0.855 : 0.84);
  const river = [...bezier([W * 0.2, top], [W * 0.36, top + H * 0.03], [W * 0.14, top + H * 0.07], [W * 0.27, H + 20]), ...bezier([W * 0.52, H + 20], [W * 0.36, top + H * 0.09], [W * 0.44, top + H * 0.02], [W * 0.22, top])];
  lit(ctx, "#1b6b73", "#8be8cf", river, -4 * u, 7 * u);
  const r = seeded(52);
  for (let i = 0; i < 26; i++) {
    const t = i / 26, x = W * (0.22 + t * 0.16 + Math.sin(t * 5) * 0.025 + (r() - 0.5) * 0.05 * t), y = top + (H - top) * t;
    line(ctx, i % 3 ? "rgba(160,250,225,0.45)" : "rgba(255,241,168,0.75)", (1.5 + t * 3) * u, [[x, y], [x + (10 + r() * 36) * u, y - u]]);
  }
  siguanaba(ctx, wide ? W * 0.2 : W * 0.1, H * (wide ? 0.945 : 0.905), wide ? u * 1.14 : u * 0.76);

  // Graveyard on the right.
  const graves = wide
    ? [[0.665, 0.915, 0.62, -0.13, 1], [0.705, 0.93, 0.8, 0.09, 2], [0.9, 0.885, 0.85, 0.15, 0], [0.852, 0.9, 0.7, -0.07, 2], [0.95, 0.93, 1.15, -0.1, 1], [0.685, 0.99, 1.05, 0.12, 0], [0.875, 0.985, 1.25, 0.06, 2]]
    : [[0.66, 0.9, 0.55, -0.12, 2], [0.93, 0.88, 0.8, 0.13, 0], [0.76, 0.985, 0.85, -0.08, 1], [0.96, 0.975, 1, 0.09, 2]];
  for (const [x, y, s, lean, kind] of graves) tombstone(ctx, W * x, H * y, s * u * 1.1, lean, kind);
  cadejo(ctx, W * (wide ? 0.79 : 0.82), H * (wide ? 0.975 : 0.945), wide ? u * 0.9 : u * 0.6);
  miniPumpkin(ctx, W * (wide ? 0.115 : 0.3), H * (wide ? 0.885 : 0.87), u * 0.95);
  miniPumpkin(ctx, W * (wide ? 0.635 : 0.08), H * (wide ? 0.985 : 0.978), u * 0.8);
  fog(ctx, W, H * 0.99, 34 * u, "rgba(150,240,215,0.13)", 19);

  // Framing: twisted trees, hanging eyes and grass in front of everything.
  const size = wide ? u : u * 0.72;
  tree(ctx, W * (wide ? 0.028 : -0.075), H * 0.965, size * 1.08, 1, 5, "#8260b8");
  tree(ctx, W * (wide ? 0.972 : 1.04), H * 0.95, size, -1, 12, "#d9b866");
  grass(ctx, W, H * 0.988, 30 * u, 41, INK);
  for (const [x, y, s, color] of [[0.085, 0.94, 7, "#ffd21f"], [0.93, 0.975, 8, "#b6ff3c"], [0.6, 0.875, 4, "#b6ff3c"], [0.045, 0.79, 5, "#ff8a1f"], [0.975, 0.72, 5, "#ffd21f"]])
    eyes(ctx, W * x, H * y, s * u, color);
};

// ---- The jack-o'-lantern
const CX = 110, CY = 158, RX = 92, RY = 80, RIBS = 10, PERIOD = 10;
const ORANGES = ["#8f2c10", "#b23d0e", "#d9560f", "#f37514", "#ff9422"];
const LIGHTS = ["#ffb52e", "#ffd23f", "#fff06a"];
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
const wrap = (angle) => angle - Math.round(angle / TAU) * TAU;
/** A point on the pumpkin from longitude (0 faces us) and latitude. */
const onSphere = (lon, lat, puff = 1) => [CX + RX * puff * Math.cos(lat) * Math.sin(lon), CY + RY * Math.sin(lat) * (0.94 + 0.06 * puff)];
const meridian = (lon, puff = 1, from = -1.42, to = 1.42) =>
  Array.from({ length: 13 }, (_, i) => onSphere(lon, from + ((to - from) * i) / 12, puff));

// The carved face, in [longitude, latitude] around the front.
const EYE = [[0.14, -0.1], [0.34, -0.5], [0.62, -0.52], [0.78, -0.3], [0.5, -0.07]];
const FACE = [
  EYE,
  EYE.map(([lon, lat]) => [-lon, lat]),
  [[0, -0.1], [0.15, 0.14], [0, 0.1], [-0.15, 0.14]],
  [
    [-0.98, 0.1], [-0.72, 0.24], [-0.6, 0.16], [-0.46, 0.34], [-0.2, 0.33], [-0.12, 0.45], [0.06, 0.34], [0.3, 0.35], [0.4, 0.22], [0.56, 0.29], [0.98, 0.08],
    [0.82, 0.48], [0.56, 0.7], [0.42, 0.56], [0.26, 0.78], [0, 0.82], [-0.1, 0.64], [-0.28, 0.79], [-0.55, 0.7], [-0.83, 0.46],
  ],
  // Round the back: a little bat cut out of the rind.
  [[0, -0.12], [0.08, -0.28], [0.13, -0.08], [0.34, -0.24], [0.62, -0.22], [0.5, 0], [0.55, 0.22], [0.3, 0.08], [0.16, 0.26], [0, 0.12], [-0.16, 0.26], [-0.3, 0.08], [-0.55, 0.22], [-0.5, 0], [-0.62, -0.22], [-0.34, -0.24], [-0.13, -0.08], [-0.08, -0.28]]
    .map(([lon, lat]) => [Math.PI + lon, lat]),
];

const carve = (turn, points) => {
  const centre = points.reduce((sum, [lon]) => sum + lon, 0) / points.length;
  const at = wrap(turn + centre);
  const shape = [];
  let visible = false;
  points.forEach(([lon, lat], i) => {
    const [nextLon, nextLat] = points[(i + 1) % points.length];
    for (let s = 0; s < 4; s++) {
      const angle = at + lon + ((nextLon - lon) * s) / 4 - centre;
      if (Math.abs(angle) < 1.5) visible = true;
      shape.push(onSphere(clamp(angle, Math.PI / 2), lat + ((nextLat - lat) * s) / 4));
    }
  });
  return visible ? shape : null;
};

const paintVine = (ctx, sway) => {
  const vine = bezier([104, 0], [128, 24], [88, 46], [CX + sway, 78]);
  line(ctx, INK, 11, vine);
  line(ctx, "#4f8a22", 6, vine);
  line(ctx, "#b6ff3c", 2, vine.map(([x, y]) => [x + 1.5, y]));
  for (const side of [-1, 1]) {
    const x = 109 + side * 3, y = side > 0 ? 24 : 40;
    line(ctx, "#6fae2a", 2.5, bezier([x, y], [x + side * 46, y - 18], [x + side * 44, y + 24], [x + side * 26, y + 8]));
    const leaf = [[x, y], [x + side * 12, y - 16], [x + side * 18, y - 8], [x + side * 34, y - 14], [x + side * 28, y + 1], [x + side * 34, y + 9], [x + side * 16, y + 7]];
    lit(ctx, "#3f7a2a", "#c2ff52", leaf, -side * 2, 3);
    line(ctx, INK, 2, [...leaf, leaf[0]]);
  }
};

const paintPumpkin = (ctx, time) => {
  // It lingers while facing us and hurries round the back.
  const a = (time / PERIOD) * TAU;
  const turn = a - 0.6 * Math.sin(a);
  const flicker = Math.sin(time * 11) * 0.5 + Math.sin(time * 23.7) * 0.3 + Math.sin(time * 5.3) * 0.2;
  const facing = Math.max(0, Math.cos(turn));

  dot(ctx, `rgba(255,150,30,${0.09 + flicker * 0.025})`, CX, CY + 4, 109, 100);
  dot(ctx, `rgba(255,190,60,${0.1 + flicker * 0.03})`, CX, CY + 4, 101, 91);
  paintVine(ctx, Math.sin(turn) * 4);

  const step = TAU / RIBS;
  const ribs = Array.from({ length: RIBS }, (_, i) => {
    const from = wrap(turn + i * step + 0.11), middle = from + step / 2;
    return { from, to: from + step, middle: wrap(middle) };
  }).sort((p, q) => Math.cos(p.middle) - Math.cos(q.middle));
  for (const { middle } of ribs) {
    if (Math.abs(middle) > Math.PI / 2 + step * 0.45) continue;
    const from = clamp(middle - step / 2, Math.PI / 2), to = clamp(middle + step / 2, Math.PI / 2);
    // The moon lights it from the upper right.
    const light = Math.cos(middle - 0.6);
    const shade = Math.max(0, Math.min(4, Math.round(light * 3.4 + 0.6)));
    const rib = meridian(from).concat(meridian((from + to) / 2, 1.13).slice(12), meridian(to).reverse(), meridian((from + to) / 2, 1.04).slice(0, 1));
    const top = onSphere((from + to) / 2, -1.5, 1.05), bottom = onSphere((from + to) / 2, 1.5, 1.05);
    const left = meridian(from), right = meridian(to);
    const side = (points, lon) => {
      ctx.quadraticCurveTo(...onSphere(lon, -1.02, 1.12), ...points[3]);
      points.slice(4, 10).forEach(([x, y]) => ctx.lineTo(x, y));
    };
    ctx.fillStyle = ORANGES[shade];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(...left[1]);
    ctx.quadraticCurveTo(...top, ...right[1]);
    side(right, to);
    ctx.quadraticCurveTo(...onSphere(to, 1.3, 1.06), ...right[11]);
    ctx.quadraticCurveTo(...bottom, ...left[11]);
    ctx.quadraticCurveTo(...onSphere(from, 1.3, 1.06), ...left[9]);
    left.slice(3, 9).reverse().forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.quadraticCurveTo(...onSphere(from, -1.02, 1.12), ...left[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // A glossy brush stroke along each rib.
    const gloss = from + (to - from) * 0.68;
    if (shade > 0) line(ctx, shade > 2 ? "#ffc14a" : ORANGES[shade + 1], 4.5 * Math.max(0.2, Math.cos(gloss)), meridian(gloss, 1, -0.95, -0.35));
  }

  // Candle light showing through: dark rind first, then the glow inside it.
  const flame = LIGHTS[flicker > 0.3 ? 2 : flicker > -0.35 ? 1 : 0];
  for (const feature of FACE) {
    const shape = carve(turn, feature);
    if (!shape) continue;
    fill(ctx, "#5a1605", shape);
    ctx.save();
    ctx.clip();
    fill(ctx, flame, shape.map(([x, y]) => [x - Math.sin(turn) * 5, y + 4.5]));
    dot(ctx, "rgba(255,255,220,0.55)", CX + Math.sin(turn) * 40, CY + 36 + flicker * 3, 34 * facing + 6, 24);
    ctx.restore();
    line(ctx, INK, 3, [...shape, shape[0]]);
  }

  // Crooked stem, leaning as it turns.
  const lean = Math.sin(turn) * 9;
  const stem = [[CX - 15, 86], [CX - 8, 74], [CX - 9 + lean * 0.6, 62], [CX + 6 + lean, 55], [CX + 12 + lean, 64], [CX + 4 + lean * 0.6, 68], [CX + 7, 77], [CX + 16, 85], [CX, 90]];
  lit(ctx, "#3d6b1f", "#a8e23c", stem, -4, 2);
  line(ctx, INK, 3, [...stem, stem[0]]);
};

// ---- Falling bats and leaves
const bat = (width, color) => ({
  width,
  height: Math.round(width * 0.55),
  paint(ctx) {
    ctx.save();
    ctx.scale(width / 40, width / 40);
    inked(ctx, color, [[20, 8], [23, 3], [24, 9], [31, 3], [39, 2], [36, 8], [38, 16], [32, 12], [28, 18], [24, 13], [20, 19], [16, 13], [12, 18], [8, 12], [2, 16], [4, 8], [1, 2], [9, 3], [16, 9], [17, 3]], 1.4);
    for (const x of [18, 22]) dot(ctx, "#ffe45c", x, 11, 1.3);
    ctx.restore();
  },
});
const leaf = (color, vein, tilt) => ({
  width: 22,
  height: 22,
  paint(ctx) {
    ctx.save();
    ctx.translate(11, 11);
    ctx.rotate(tilt);
    inked(ctx, color, [[0, -10], [3, -5], [8, -6], [6, -1], [10, 2], [4, 3], [5, 8], [0, 5], [-5, 8], [-4, 3], [-10, 2], [-6, -1], [-8, -6], [-3, -5]], 1.2);
    line(ctx, vein, 1.2, [[0, -7], [0, 5], [1, 10]]);
    ctx.restore();
  },
});

// ---- A witch on a broom, facing right
const paintWitch = (ctx, frame) => {
  const beat = Math.sin((frame / 4) * TAU), bob = Math.round(beat * 3);
  // Sparks left behind.
  [[30, 70], [14, 88], [44, 94], [6, 62]].forEach(([x, y], i) => {
    const s = 2 + ((i + frame) % 4);
    fill(ctx, (i + frame) % 2 ? "#b6ff3c" : "#ffe45c", [[x, y - s], [x + s * 0.3, y], [x + s, y], [x + s * 0.3, y + s * 0.3], [x, y + s], [x - s * 0.3, y + s * 0.3], [x - s, y], [x - s * 0.3, y]]);
  });
  ctx.save();
  ctx.translate(0, bob);
  const ink = (points, curve) => lit(ctx, INK, "#c9a9ff", points, -2, 2.5, curve);
  // Broom.
  line(ctx, INK, 7, [[58, 82], [120, 80], [206, 68]]);
  line(ctx, "#c98a3c", 3.5, [[58, 82], [120, 80], [205, 68]]);
  inked(ctx, "#ff9a1f", [[70, 78], [42, 66 + beat * 3], [48, 76], [26, 76 - beat * 3], [40, 84], [22, 94 + beat * 2], [46, 90], [40, 102 - beat * 2], [72, 86]], 2.5);
  line(ctx, "#8a4a14", 2, [[68, 82], [38, 78 + beat]]);
  line(ctx, "#b6ff3c", 5, [[63, 77], [65, 88]]);
  // Cape whipping behind.
  ink([[132, 40], [104, 38 - beat * 6], [72, 26 + beat * 9], [82, 42 + beat * 4], [58, 56 - beat * 8], [88, 56], [78, 70 + beat * 6], [112, 66], [138, 76]]);
  // Leg with a striped stocking and a curled shoe.
  line(ctx, INK, 9, [[124, 74], [152, 84], [160, 100]]);
  line(ctx, "#b6ff3c", 5, [[140, 80], [146, 82]]);
  line(ctx, "#b6ff3c", 5, [[154, 88], [157, 93]]);
  ink([[156, 97], [164, 98], [178, 103], [184, 96 + beat * 2], [182, 109], [166, 109], [155, 105]]);
  // Body and arm.
  ink([[118, 78], [128, 44], [144, 42], [148, 60], [140, 80]]);
  line(ctx, INK, 8, [[140, 52], [152, 68], [172, 70]]);
  dot(ctx, "#9be04a", 175, 70, 5);
  // Hair, face, nose and grin.
  ink([[138, 28], [114, 30 + beat * 4], [96, 44 - beat * 5], [118, 42], [106, 56 + beat * 3], [136, 44]]);
  inked(ctx, "#9be04a", [[136, 24], [152, 24], [157, 32], [172, 40], [156, 40], [159, 46], [148, 52], [136, 44]], 2.5);
  dot(ctx, "#fff6b0", 151, 31, 3.6, 3);
  dot(ctx, INK, 152.4, 31.4, 1.5);
  line(ctx, INK, 2, [[145, 44], [150, 45], [156, 42]]);
  // Hat with a drooping tip and an orange band.
  ink([[116, 27], [134, 22], [136, 8], [122, 3], [106 - beat * 3, 12 + beat * 3], [118, 0], [142, 1], [152, 20], [174, 26], [150, 27]]);
  line(ctx, "#ff8a1f", 4.5, [[135, 19], [151, 21]]);
  ctx.restore();
};

export default {
  gift: cauldronGift,
  id: "halloween",
  background: "#1b0c3a",
  pixelated: false,
  font: { family: '"Creepster"', google: "Creepster" },
  colors: { number: "#ffe866", numberShadow: "#e2560c", text: "#fff6dc", outline: "#140826", accent: "#b6ff3c" },
  lights: ["255,138,31", "182,255,60", "255,232,102", "170,110,255"],
  paintScene,
  object: { width: 220, height: 252, fps: 15, paint: paintPumpkin },
  particles: {
    sprites: [
      bat(30, "#12071f"),
      leaf("#ff8a1f", "#8f2c10", 0.5),
      leaf("#ffc52e", "#a35408", -0.8),
      bat(22, "#2a1250"),
      leaf("#b6ff3c", "#3f6b14", 1.9),
      leaf("#d9480f", "#6e1d05", -2.3),
    ],
    density: 0.45,
    speed: [28, 62],
    sway: [14, 38],
    spin: false,
    pile: ["#ff8a1f", "#d9480f", "#ffc52e", "#7a2e8f"],
  },
  flyer: { width: 220, height: 118, frames: 4, paint: paintWitch },
};
