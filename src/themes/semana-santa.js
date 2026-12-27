import { basketGift } from "./_gifts.js";
// Semana Santa: a sawdust street carpet seen from above, a turning procession lantern,
// falling petals and dyed sawdust, and a white dove.
const TAU = Math.PI * 2;

// Dyed sawdust.
const RED = "#d7192f";
const CRIMSON = "#8f0f2e";
const ORANGE = "#f26a14";
const YELLOW = "#ffc814";
const GREEN = "#12974a";
const DARK_GREEN = "#0a5c38";
const LIME = "#8cc41f";
const TEAL = "#07989c";
const BLUE = "#1b4fbf";
const PURPLE = "#6a22a8";
const VIOLET = "#9b3fd0";
const PINK = "#f0428a";
const CREAM = "#fbefd2";
const BLACK = "#1d1020";
const FIELD = "#2b1246";

// Seeded, so the carpet is the same on every resize.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- Shapes, as point lists
const ellipse = (rx, ry = rx, n = 28) =>
  Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * rx, Math.sin((i / n) * TAU) * ry]);
const star = (points, outer, inner) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * TAU - Math.PI / 2, r = i % 2 ? inner : outer;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
// A pointed leaf or petal from the origin towards +x.
const leaf = (length, width) => {
  const top = [], bottom = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, w = Math.sin(Math.PI * Math.pow(t, 0.8)) * width * 0.5;
    top.push([t * length, -w]);
    bottom.unshift([t * length, w]);
  }
  return top.concat(bottom.slice(1, -1));
};
const diamond = (w, h) => [[-w, 0], [0, -h], [w, 0], [0, h]];
// A cross with flared arms.
const cross = (r) => {
  const arm = [[0.16, -0.16], [0.36, -1], [-0.36, -1], [-0.16, -0.16]];
  const points = [];
  for (let k = 0; k < 4; k++) {
    const c = Math.cos((k * Math.PI) / 2), s = Math.sin((k * Math.PI) / 2);
    for (const [x, y] of arm) points.push([(x * c - y * s) * r, (x * s + y * c) * r]);
  }
  return points;
};

const paintScene = (ctx, W, H) => {
  const rand = seeded(1031);
  const u = Math.min(W, H) / 100;
  const tall = H > W;
  const wide = W > H * 1.3;

  // Every shape gets a ragged edge of loose grains, as if poured through a stencil.
  const fill = (points, color, x = 0, y = 0, angle = 0, rough = true) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    const at = points.map(([px, py]) => [x + px * c - py * s, y + px * s + py * c]);
    ctx.fillStyle = color;
    ctx.beginPath();
    at.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fill();
    if (!rough) return;
    at.forEach(([ax, ay], i) => {
      const [bx, by] = at[(i + 1) % at.length];
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 2.2);
      for (let k = 0; k < n; k++) {
        const t = (k + rand()) / n, size = 0.8 + rand() * 1.2;
        ctx.fillRect(ax + (bx - ax) * t + (rand() - 0.5) * 2.6, ay + (by - ay) * t + (rand() - 0.5) * 2.6, size, size);
      }
    });
  };
  const rect = (color, x, y, w, h) => fill([[0, 0], [w, 0], [w, h], [0, h]], color, x, y);
  const dot = (color, x, y, r) => fill(ellipse(r, r, 16), color, x, y);
  // A poured line that narrows along the way.
  const stroke = (points, color, from, to = from) => {
    const left = [], right = [];
    points.forEach(([x, y], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)], [bx, by] = points[Math.min(points.length - 1, i + 1)];
      const len = Math.hypot(bx - ax, by - ay) || 1, half = (from + ((to - from) * i) / (points.length - 1)) / 2;
      const nx = (-(by - ay) / len) * half, ny = ((bx - ax) / len) * half;
      left.push([x + nx, y + ny]);
      right.unshift([x - nx, y - ny]);
    });
    fill(left.concat(right), color);
  };
  // A scroll that leaves (x, y) heading at `angle` and curls towards `turn` (1 or -1).
  const scroll = (color, x, y, angle, size, turn, width = size * 0.13) => {
    const points = [[x, y]];
    let a = angle, px = x, py = y;
    for (let i = 0; i < 34; i++) {
      const step = size * 0.085 * (1 - i / 52);
      a += turn * (0.04 + i * 0.0092);
      px += Math.cos(a) * step;
      py += Math.sin(a) * step;
      points.push([px, py]);
    }
    stroke(points, color, width, width * 0.35);
    dot(color, px, py, width * 0.55);
  };

  const flower = (x, y, r, petals, outer, inner, heart = YELLOW, spin = 0) => {
    for (let i = 0; i < petals; i++) fill(leaf(r, (r * 4.4) / petals), outer, x, y, spin + (i / petals) * TAU);
    for (let i = 0; i < petals; i++) fill(leaf(r * 0.62, (r * 2.8) / petals), inner, x, y, spin + ((i + 0.5) / petals) * TAU);
    dot(BLACK, x, y, r * 0.24);
    dot(heart, x, y, r * 0.17);
  };
  const rosette = (x, y, r) => {
    fill(star(16, r * 1.08, r * 0.9), CREAM, x, y);
    dot(CRIMSON, x, y, r * 0.9);
    dot(YELLOW, x, y, r * 0.8);
    fill(star(8, r * 0.8, r * 0.48), TEAL, x, y, Math.PI / 8);
    fill(star(8, r * 0.74, r * 0.38), BLUE, x, y);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      fill(leaf(r * 0.62, r * 0.3), RED, x, y, a);
      fill(leaf(r * 0.44, r * 0.15), ORANGE, x, y, a);
      dot(CREAM, x + Math.cos(a) * r * 0.69, y + Math.sin(a) * r * 0.69, r * 0.045);
    }
    flower(x, y, r * 0.36, 8, CREAM, PINK, YELLOW, Math.PI / 8);
  };

  // ---- Cobblestones
  const cobbles = () => {
    ctx.fillStyle = "#0e0c12";
    ctx.fillRect(0, 0, W, H);
    const s = Math.max(20, u * 4.6);
    for (let row = 0; row * s * 0.78 < H + s; row++) {
      for (let x = (row % 2) * -s * 0.6; x < W + s; ) {
        const w = s * (0.85 + rand() * 0.55), y = row * s * 0.78 + (rand() - 0.5) * 3;
        const stone = [];
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU, c = Math.cos(a), n = Math.sin(a), wobble = 0.9 + rand() * 0.14;
          stone.push([Math.sign(c) * Math.pow(Math.abs(c), 0.7) * w * 0.47 * wobble, Math.sign(n) * Math.pow(Math.abs(n), 0.7) * s * 0.36 * wobble]);
        }
        const tone = 38 + Math.floor(rand() * 22);
        fill(stone, `rgb(${tone},${tone - 4},${tone + 7})`, x + w / 2, y, 0, false);
        fill(ellipse(w * 0.3, s * 0.17, 12), "rgba(190,180,210,0.09)", x + w * 0.45, y - s * 0.09, 0, false);
        x += w;
      }
    }
  };

  // ---- Bands around the carpet
  const margin = Math.max(15, u * 4.4);
  const k = u * (tall ? 0.6 : 0.94);
  const outer = { x: margin, y: margin, w: W - margin * 2, h: H - margin * 2 };
  const inset = (r, d) => ({ x: r.x + d, y: r.y + d, w: r.w - d * 2, h: r.h - d * 2 });
  const block = (r, color) => rect(color, r.x, r.y, r.w, r.h);

  // Calls draw(x, y, angle, i, step) along the middle of a band `width` wide inside r; angle points along the band.
  const along = (r, width, spacing, draw) => {
    const m = inset(r, width / 2);
    const sides = [[m.x, m.y, m.w, 0], [m.x + m.w, m.y, m.h, 1], [m.x + m.w, m.y + m.h, m.w, 2], [m.x, m.y + m.h, m.h, 3]];
    for (const [x, y, length, side] of sides) {
      const n = Math.max(1, Math.round((length - width) / spacing)), step = (length - width) / n;
      const a = (side * Math.PI) / 2;
      for (let i = 0; i < n; i++) {
        const d = width / 2 + step * (i + 0.5);
        draw(x + Math.cos(a) * d, y + Math.sin(a) * d, a, i, step);
      }
    }
  };
  const corners = (r, width, draw) => {
    const m = inset(r, width / 2);
    for (const [x, y] of [[m.x, m.y], [m.x + m.w, m.y], [m.x + m.w, m.y + m.h], [m.x, m.y + m.h]]) draw(x, y);
  };
  // A point given in band coordinates: `a` along the band, `b` towards the centre.
  const local = (x, y, angle, a, b) => [x + Math.cos(angle) * a - Math.sin(angle) * b, y + Math.sin(angle) * a + Math.cos(angle) * b];

  const teeth = (r, width, base, color) => {
    block(r, base);
    along(r, width, width * 1.15, (x, y, angle, i, step) => {
      fill([[-step * 0.5, -width / 2], [step * 0.5, -width / 2], [0, width * 0.42]], color, x, y, angle);
      dot(RED, ...local(x, y, angle, step * 0.5, width * 0.12), width * 0.14);
    });
  };

  // A running vine: flowers joined by a waving stem with leaves.
  const vine = (r, width) => {
    block(r, PURPLE);
    block(inset(r, width * 0.07), "#4b1481");
    along(r, width, width * 1.7, (x, y, angle, i, step) => {
      const wave = [];
      for (let j = 0; j <= 16; j++) {
        const t = j / 16;
        wave.push(local(x, y, angle, (t - 0.5) * step, Math.sin(t * TAU) * width * 0.2 * (i % 2 ? -1 : 1)));
      }
      stroke(wave, LIME, width * 0.075);
      for (const side of [-1, 1]) {
        const [lx, ly] = local(x, y, angle, side * step * 0.27, 0);
        for (const tilt of [-1, 1]) {
          fill(leaf(width * 0.42, width * 0.2), GREEN, lx, ly, angle + tilt * (Math.PI / 2) - side * tilt * 0.75);
          fill(leaf(width * 0.3, width * 0.06), LIME, lx, ly, angle + tilt * (Math.PI / 2) - side * tilt * 0.75);
        }
      }
      const pink = i % 2;
      flower(x, y, width * 0.34, pink ? 6 : 8, pink ? PINK : YELLOW, pink ? CREAM : ORANGE, pink ? YELLOW : RED, angle);
      for (const side of [-1, 1]) dot(CREAM, ...local(x, y, angle, step / 2, side * width * 0.24), width * 0.06);
    });
    corners(r, width, (x, y) => rosette(x, y, width * 0.54));
  };

  // Diamonds that alternate with stars and crosses.
  const jewels = (r, width) => {
    block(r, GREEN);
    block(inset(r, width * 0.09), DARK_GREEN);
    along(r, width, width * 1.2, (x, y, angle, i, step) => {
      fill(diamond(step * 0.46, width * 0.43), i % 2 ? ORANGE : RED, x, y, angle);
      fill(diamond(step * 0.32, width * 0.3), YELLOW, x, y, angle);
      if (i % 2) fill(star(8, width * 0.23, width * 0.09), BLUE, x, y);
      else fill(cross(width * 0.23), CRIMSON, x, y);
      for (const side of [-1, 1]) dot(CREAM, ...local(x, y, angle, step / 2, side * width * 0.26), width * 0.07);
    });
    corners(r, width, (x, y) => flower(x, y, width * 0.5, 8, CREAM, RED));
  };

  const pin = (r, color) => block(r, color);

  cobbles();
  // A soft shadow where the carpet lies on the street.
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(outer.x - u * 0.8, outer.y - u * 0.4, outer.w + u * 1.6, outer.h + u * 1.4);

  let r = outer;
  teeth(r, k * 2.4, CRIMSON, CREAM);
  r = inset(r, k * 2.4);
  pin(r, BLACK);
  r = inset(r, k * 0.4);
  pin(r, YELLOW);
  r = inset(r, k * 0.9);
  vine(r, k * 6.8);
  r = inset(r, k * 6.8);
  pin(r, CREAM);
  r = inset(r, k * 0.6);
  pin(r, RED);
  r = inset(r, k * 0.9);
  jewels(r, k * 4.2);
  r = inset(r, k * 4.2);
  pin(r, YELLOW);
  r = inset(r, k * 0.7);
  pin(r, BLACK);
  r = inset(r, k * 0.4);

  // ---- Side panels, only when there is room for them
  let field = r;
  if (wide) {
    const panel = Math.min(r.w * 0.175, r.h * 0.45);
    for (const side of [0, 1]) {
      const x = side ? r.x + r.w - panel : r.x, cx = x + panel / 2, cy = r.y + r.h / 2;
      const dir = side ? -1 : 1;
      rect(TEAL, x, r.y, panel, r.h);
      rect("#06666f", x + panel * 0.035, r.y + panel * 0.035, panel * 0.93, r.h - panel * 0.07);
      rect(CREAM, side ? x : x + panel - u * 0.7, r.y, u * 0.7, r.h);
      for (const v of [-1, 1]) {
        const base = cy + v * panel * 0.42, end = cy + v * (r.h / 2 - panel * 0.24);
        // Palm of leaves between the medallion and the end flower.
        stroke([[cx, base], [cx, end]], LIME, u * 0.8);
        for (let i = 0; i < 3; i++) {
          const y = base + (end - base) * (0.12 + i * 0.26);
          for (const h of [-1, 1]) {
            const angle = v * (Math.PI / 2) - h * v * (1.05 - i * 0.12), len = panel * (0.3 - i * 0.045);
            fill(leaf(len, len * 0.42), GREEN, cx, y, angle);
            fill(leaf(len * 0.75, len * 0.12), LIME, cx, y, angle);
          }
        }
        for (const h of [-1, 1]) {
          scroll(YELLOW, cx + h * panel * 0.04, base, h > 0 ? 0 : Math.PI, panel * 0.33, h * v);
          scroll(PINK, cx + h * panel * 0.03, end, v * (Math.PI / 2) + h * 2, panel * 0.22, h * v);
        }
        flower(cx, end, panel * 0.17, 8, RED, ORANGE, YELLOW);
        for (const h of [-1, 1]) flower(cx + h * panel * 0.34, cy + v * (r.h / 2 - panel * 0.13), panel * 0.075, 6, CREAM, VIOLET);
      }
      rosette(cx, cy, panel * 0.4);
      for (const v of [-1, 1]) fill(cross(panel * 0.08), YELLOW, cx + dir * panel * 0.37, cy + v * panel * 0.45);
    }
    field = { x: r.x + panel, y: r.y, w: r.w - panel * 2, h: r.h };
  }

  // ---- The calm centre
  block(field, FIELD);
  ctx.save();
  ctx.beginPath();
  ctx.rect(field.x, field.y, field.w, field.h);
  ctx.clip();
  const cx = W / 2;
  // Rays behind the lantern, tone on tone.
  const sun = H * 0.15;
  for (let i = 0; i < 32; i += 2) {
    const a = (i / 32) * TAU, reach = Math.max(W, H) * 0.34;
    fill([[0, 0], [Math.cos(a - 0.07) * reach, Math.sin(a - 0.07) * reach], [Math.cos(a + 0.07) * reach, Math.sin(a + 0.07) * reach]], "rgba(122,58,168,0.17)", cx, sun, 0, false);
  }
  const glow = ctx.createRadialGradient(cx, sun, 0, cx, sun, H * 0.34);
  glow.addColorStop(0, "rgba(255,160,70,0.34)");
  glow.addColorStop(1, "rgba(255,160,70,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(field.x, field.y, field.w, field.h);
  const gap = u * 7;
  for (let row = 0, y = field.y + gap / 2; y < field.y + field.h; y += gap / 2, row++)
    for (let x = cx - Math.ceil(field.w / gap) * gap + (row % 2) * (gap / 2); x < field.x + field.w; x += gap) {
      fill(diamond(u * 0.8, u * 0.8), "rgba(166,100,214,0.2)", x, y, 0, false);
    }
  ctx.restore();

  // Inner frame with a flourish in each corner.
  const frame = inset(field, u * 1.1);
  for (const [d, color, t] of [[0, YELLOW, u * 0.5], [u * 1.1, PINK, u * 0.28]]) {
    const f = inset(frame, d);
    rect(color, f.x, f.y, f.w, t);
    rect(color, f.x, f.y + f.h - t, f.w, t);
    rect(color, f.x, f.y, t, f.h);
    rect(color, f.x + f.w - t, f.y, t, f.h);
  }
  const curl = u * (tall ? 8 : 9);
  for (const [x, y, dx, dy] of [[0, 0, 1, 1], [1, 0, -1, 1], [1, 1, -1, -1], [0, 1, 1, -1]]) {
    const px = frame.x + x * frame.w, py = frame.y + y * frame.h, fx = px + dx * curl * 0.28, fy = py + dy * curl * 0.28;
    const turn = dx * dy;
    scroll(YELLOW, fx, fy, dx > 0 ? 0 : Math.PI, curl, turn);
    scroll(YELLOW, fx, fy, dy * (Math.PI / 2), curl, -turn);
    for (const off of [-0.42, 0.42]) fill(leaf(curl * 0.62, curl * 0.24), GREEN, fx, fy, Math.atan2(dy, dx) + off);
    flower(fx, fy, curl * 0.38, 8, RED, ORANGE);
  }
  // A flourish at the foot of the field; on tall screens, a whole medallion under the countdown.
  const foot = frame.y + frame.h - u * 1.5;
  if (tall) {
    const y = H * 0.79, radius = frame.w * 0.19;
    for (const h of [-1, 1]) {
      scroll(PINK, cx, y + h * radius * 1.1, h > 0 ? 0.3 : -0.3, radius * 0.72, h);
      scroll(PINK, cx, y + h * radius * 1.1, h > 0 ? Math.PI - 0.3 : Math.PI + 0.3, radius * 0.72, -h);
      fill(leaf(radius * 0.7, radius * 0.3), GREEN, cx, y, h > 0 ? 0 : Math.PI);
      fill(cross(radius * 0.17), YELLOW, cx + h * radius * 1.65, y);
    }
    rosette(cx, y, radius);
  } else {
    for (const h of [-1, 1]) scroll(PINK, cx + h * u * 2, foot, h > 0 ? 0 : Math.PI, u * 7, -h);
    flower(cx, foot, u * 2.6, 8, CREAM, VIOLET);
  }

  // ---- The grain of the sawdust
  const SPECKS = ["rgba(255,244,214,0.34)", "rgba(20,4,30,0.34)", "rgba(20,4,30,0.34)", "rgba(255,210,40,0.22)", "rgba(240,60,90,0.2)", "rgba(40,200,150,0.18)"];
  const grains = Math.floor((outer.w * outer.h) / 9);
  for (let i = 0; i < grains; i++) {
    const size = 0.7 + rand() * rand() * 2;
    ctx.fillStyle = SPECKS[Math.floor(rand() * SPECKS.length)];
    ctx.fillRect(outer.x + rand() * outer.w, outer.y + rand() * outer.h, size, size);
  }

  // ---- Pine needles and fresh flowers along the edges
  const needles = (x, y, angle) => {
    ctx.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const a = angle + (rand() - 0.5) * 1.3, len = u * (3 + rand() * 2.6);
      ctx.strokeStyle = ["#2f7a3a", "#4f9a3f", "#1f5a33", "#86b04a"][Math.floor(rand() * 4)];
      ctx.lineWidth = Math.max(1, u * 0.22);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
  };
  const BLOOMS = [[CREAM, "#ffffff"], [VIOLET, "#c58be8"], [YELLOW, "#ffe27a"], [PINK, "#ff9cc2"], [RED, "#ff5a4f"]];
  const bloom = (x, y, size) => {
    const [a, b] = BLOOMS[Math.floor(rand() * BLOOMS.length)], spin = rand() * TAU;
    fill(ellipse(size, size * 0.9), "rgba(0,0,0,0.35)", x + size * 0.25, y + size * 0.3, 0, false);
    for (let i = 0; i < 5; i++) fill(ellipse(size * 0.58, size * 0.44, 14), a, x + Math.cos(spin + (i / 5) * TAU) * size * 0.5, y + Math.sin(spin + (i / 5) * TAU) * size * 0.5, spin + (i / 5) * TAU, false);
    for (let i = 0; i < 5; i++) fill(leaf(size * 0.75, size * 0.34), b, x, y, spin + (i / 5) * TAU, false);
    fill(ellipse(size * 0.26), "#d98a00", x, y, 0, false);
    fill(ellipse(size * 0.13), "#ffe680", x - size * 0.04, y - size * 0.05, 0, false);
  };
  const spacing = u * 6.5;
  along({ x: 0, y: 0, w: W, h: H }, margin * 1.7, spacing, (x, y, angle, i, step) => {
    const [px, py] = local(x, y, angle, (rand() - 0.5) * step * 0.6, (rand() - 0.5) * margin * 0.6);
    needles(px, py, angle + (i % 2 ? Math.PI : 0) + (rand() - 0.5) * 0.7);
    if (i % 3 !== 1) bloom(px, py, u * (1.3 + rand() * 0.9));
    if (rand() > 0.5) bloom(...local(px, py, angle, u * 2.6, (rand() - 0.5) * u * 2), u * (0.8 + rand() * 0.5));
  });
  for (const [x, y, a] of [[margin, margin, Math.PI / 4], [W - margin, margin, (3 * Math.PI) / 4]]) {
    for (const off of [-0.9, 0, 0.9]) needles(x, y, a + Math.PI + off);
    bloom(x, y, u * 2.6);
    bloom(x + u * 3, y - u * 0.8, u * 1.6);
    bloom(x - u * 0.8, y + u * 3, u * 1.7);
  }

  // ---- A sieve and a bucket of sawdust left at the lower corners
  const heap = (x, y, radius, color, light) => {
    fill(ellipse(radius, radius * 0.92), color, x, y);
    fill(ellipse(radius * 0.55, radius * 0.5), light, x - radius * 0.14, y - radius * 0.16);
    for (let i = 0; i < radius * radius * 0.35; i++) {
      const a = rand() * TAU, d = Math.sqrt(rand()) * radius;
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,240,200,0.45)" : "rgba(30,0,20,0.35)";
      ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.4, 1.4);
    }
  };
  const spill = (x, y, radius, color) => {
    ctx.fillStyle = color;
    for (let i = 0; i < 420; i++) {
      const a = rand() * TAU, d = radius * (0.5 + rand() * rand() * 1.4), size = 1 + rand() * 1.8;
      ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, size, size);
    }
  };
  const disc = (color, x, y, radius) => fill(ellipse(radius, radius, 36), color, x, y, 0, false);
  const size = u * (tall ? 8.5 : 9.5);

  // Sieve: a wooden hoop with a wire mesh.
  const sx = margin + size * 0.75, sy = H - margin - size * 0.8;
  disc("rgba(0,0,0,0.45)", sx + size * 0.18, sy + size * 0.22, size);
  spill(sx + size * 0.5, sy, size, YELLOW);
  disc("#7a4a22", sx, sy, size);
  disc("#c89052", sx, sy, size * 0.93);
  disc("#6d4020", sx, sy, size * 0.8);
  disc("#3d3540", sx, sy, size * 0.75);
  ctx.strokeStyle = "rgba(210,205,215,0.55)";
  ctx.lineWidth = 1;
  for (let d = -size * 0.72; d < size * 0.75; d += Math.max(4, size * 0.11)) {
    const half = Math.sqrt(Math.max(0, (size * 0.75) ** 2 - d * d));
    ctx.beginPath();
    ctx.moveTo(sx + d, sy - half);
    ctx.lineTo(sx + d, sy + half);
    ctx.moveTo(sx - half, sy + d);
    ctx.lineTo(sx + half, sy + d);
    ctx.stroke();
  }
  heap(sx - size * 0.1, sy + size * 0.08, size * 0.45, ORANGE, YELLOW);

  // Bucket, seen from above, with its wire handle.
  const bx = W - margin - size * 0.7, by = H - margin - size * 0.75;
  disc("rgba(0,0,0,0.45)", bx + size * 0.2, by + size * 0.24, size * 0.88);
  spill(bx - size * 0.4, by, size * 0.9, PINK);
  disc("#5d6d80", bx, by, size * 0.86);
  disc("#b9c8d6", bx, by, size * 0.79);
  disc("#34404f", bx, by, size * 0.69);
  heap(bx, by + size * 0.03, size * 0.63, CRIMSON, RED);
  ctx.strokeStyle = "#d5dee6";
  ctx.lineWidth = Math.max(2, size * 0.055);
  ctx.beginPath();
  ctx.moveTo(bx - size * 0.82, by);
  ctx.quadraticCurveTo(bx - size * 0.1, by + size * 1.2, bx + size * 0.82, by);
  ctx.stroke();
  for (const h of [-1, 1]) disc("#5d6d80", bx + h * size * 0.82, by, size * 0.09);

  // Evening light: the edges fall into shade.
  const shade = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56);
  shade.addColorStop(0, "rgba(10,2,20,0)");
  shade.addColorStop(1, "rgba(10,2,20,0.45)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
};

// ---- The procession lantern: a six-sided prism turning on its vertical axis
const LW = 200;
const LH = 240;
const CX = LW / 2;
const GLASS = [["#ffd86b", "#e8760c"], ["#ff6a5c", "#a80f2e"], ["#c583f2", "#5a1796"], ["#6fe0a0", "#0b7a47"], ["#ffd86b", "#e8760c"], ["#73b8ff", "#1b3fa8"]];
const RING = { roof: [74, 54], top: [78, 46], bottom: [172, 40], foot: [194, 16] };

const paintLantern = (ctx, time) => {
  ctx.lineJoin = "round";
  const turn = time * 0.6;
  const vertex = (i, [y, radius]) => {
    const a = turn + (i * TAU) / 6;
    return [CX + Math.sin(a) * radius, y + Math.cos(a) * radius * 0.2];
  };
  const shape = (points, color, edge, width = 3) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (color) {
      ctx.fillStyle = color;
      ctx.fill();
    }
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  };
  const circle = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };
  const metal = (light) => {
    const v = 0.25 + 0.75 * light;
    return `rgb(${Math.round(70 + 180 * v)},${Math.round(42 + 145 * v)},${Math.round(20 + 55 * v)})`;
  };
  // Light on a face whose middle looks at angle a, from the upper left.
  const lit = (a) => Math.max(0, Math.cos(a + 0.6));
  const faces = Array.from({ length: 6 }, (_, i) => ({ i, a: turn + ((i + 0.5) * TAU) / 6 }))
    .sort((p, q) => Math.cos(p.a) - Math.cos(q.a));

  const flicker = 0.92 + 0.08 * Math.sin(time * 7) * Math.sin(time * 3.1);
  const halo = ctx.createRadialGradient(CX, 126, 10, CX, 126, 98);
  halo.addColorStop(0, `rgba(255,190,80,${0.55 * flicker})`);
  halo.addColorStop(1, "rgba(255,150,50,0)");
  circle(CX, 126, 98, halo);

  // Chain and ring.
  ctx.strokeStyle = "#c99a3e";
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(CX, 4 + i * 8.5, i % 2 ? 1.6 : 4, 6, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(CX, 40, 7, 0, TAU);
  ctx.stroke();

  // Back panes, seen from inside.
  for (const { i, a } of faces.slice(0, 3)) {
    const face = [vertex(i, RING.top), vertex(i + 1, RING.top), vertex(i + 1, RING.bottom), vertex(i, RING.bottom)];
    shape(face, GLASS[i][1], null);
    shape(face, `rgba(255,196,90,${0.3 + 0.2 * Math.max(0, -Math.cos(a))})`, "#7a5420", 2.4);
  }

  // Candle and flame.
  ctx.fillStyle = "#fff0cf";
  ctx.fillRect(CX - 8, 132, 16, 42);
  const flame = 24 * flicker;
  const core = ctx.createRadialGradient(CX, 120, 2, CX, 120, 40);
  core.addColorStop(0, "rgba(255,250,215,0.95)");
  core.addColorStop(1, "rgba(255,200,80,0)");
  circle(CX, 120, 40, core);
  ctx.fillStyle = "#fff6c4";
  ctx.beginPath();
  ctx.moveTo(CX, 130 - flame);
  ctx.quadraticCurveTo(CX + 10, 122, CX, 132);
  ctx.quadraticCurveTo(CX - 10, 122, CX, 130 - flame);
  ctx.fill();

  // Front panes: coloured glass with an arched leading.
  for (const { i, a } of faces.slice(3)) {
    const [tl, tr] = [vertex(i, RING.top), vertex(i + 1, RING.top)];
    const [bl, br] = [vertex(i, RING.bottom), vertex(i + 1, RING.bottom)];
    // A point of the face: s across, t down.
    const at = (s, t) => {
      const x0 = tl[0] + (tr[0] - tl[0]) * s, y0 = tl[1] + (tr[1] - tl[1]) * s;
      const x1 = bl[0] + (br[0] - bl[0]) * s, y1 = bl[1] + (br[1] - bl[1]) * s;
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    };
    const [light, dark] = GLASS[i];
    ctx.globalAlpha = 0.66;
    const glass = ctx.createLinearGradient(0, 80, 0, 180);
    glass.addColorStop(0, dark);
    glass.addColorStop(0.55, light);
    glass.addColorStop(1, dark);
    shape([tl, tr, br, bl], glass, null);
    ctx.globalAlpha = 1;
    const arch = [at(0.14, 0.92), at(0.14, 0.34), at(0.22, 0.19), at(0.36, 0.1), at(0.5, 0.06), at(0.64, 0.1), at(0.78, 0.19), at(0.86, 0.34), at(0.86, 0.92)];
    shape(arch, null, metal(lit(a)), 2.4);
    shape([at(0.5, 0.06), at(0.5, 0.92)], null, metal(lit(a)), 1.4);
    shape([at(0.5, 0.36), at(0.72, 0.56), at(0.5, 0.76), at(0.28, 0.56)], "rgba(255,244,200,0.45)", metal(lit(a)), 1.8);
    shape([at(0.2, 0.3), at(0.3, 0.22), at(0.3, 0.7), at(0.2, 0.78)], "rgba(255,255,255,0.28)", null);
    shape([tl, tr, br, bl], null, metal(lit(a)), 4.5);
  }

  // Roof, foot and the two metal rims.
  for (const { i, a } of faces.slice(3)) {
    const apex = [CX, 45];
    shape([apex, vertex(i + 1, RING.roof), vertex(i, RING.roof)], metal(lit(a)), "#5a3a14", 1.6);
    const [p, q] = [vertex(i, RING.roof), vertex(i + 1, RING.roof)];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    circle(CX + (mx - CX) * 0.64, 45 + (my - 45) * 0.64, 3.6 * Math.max(0.2, Math.cos(a)), "#6b1233");
    shape([vertex(i, RING.roof), vertex(i + 1, RING.roof), vertex(i + 1, RING.top), vertex(i, RING.top)], metal(lit(a) * 0.8), "#5a3a14", 1.6);
    shape([vertex(i, RING.bottom), vertex(i + 1, RING.bottom), vertex(i + 1, [180, 40]), vertex(i, [180, 40])], metal(lit(a)), "#5a3a14", 1.6);
    shape([vertex(i, [180, 40]), vertex(i + 1, [180, 40]), vertex(i + 1, RING.foot), vertex(i, RING.foot)], metal(lit(a) * 0.55), "#5a3a14", 1.6);
  }
  // Scalloped drops under the roof and a ball on each front corner.
  for (let i = 0; i < 6; i++) {
    if (Math.cos(turn + (i * TAU) / 6) < -0.05) continue;
    const [x, y] = vertex(i, RING.top);
    circle(x, y + 5, 3.4, "#ffd873");
    circle(x, vertex(i, RING.roof)[1] - 2, 3.8, "#e7b34c");
  }
  circle(CX, 45, 8, "#e7b34c");
  circle(CX - 2.5, 42.5, 2.6, "#fff0b8");

  // Drop and tassel.
  circle(CX, 204, 7, "#e7b34c");
  circle(CX - 2, 202, 2.2, "#fff0b8");
  const sway = Math.sin(time * 1.6) * 3;
  shape([[CX - 3, 210], [CX + 3, 210], [CX + 9 + sway, 236], [CX + sway, 232], [CX - 9 + sway, 236]], "#8b2aa8", "#5a1472", 1.5);
  circle(CX, 213, 4, "#ffd873");
};

// ---- Falling petals and pinches of sawdust
const petal = (outer, inner, notch) => ({
  width: 18,
  height: 14,
  paint(ctx) {
    ctx.fillStyle = outer;
    ctx.beginPath();
    ctx.moveTo(1, 7);
    ctx.bezierCurveTo(4, -1, 14, 0, 17, 4);
    ctx.lineTo(17 - notch, 7);
    ctx.lineTo(17, 10);
    ctx.bezierCurveTo(14, 14, 4, 15, 1, 7);
    ctx.fill();
    ctx.strokeStyle = inner;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, 7);
    ctx.quadraticCurveTo(7, 6, 13, 7);
    ctx.stroke();
  },
});
const pinch = (color, light, seed) => ({
  width: 12,
  height: 12,
  paint(ctx) {
    const r = seeded(seed);
    for (let i = 0; i < 30; i++) {
      const a = r() * TAU, d = r() * 5, size = 1 + r() * 1.6;
      ctx.fillStyle = r() > 0.65 ? light : color;
      ctx.fillRect(6 + Math.cos(a) * d - size / 2, 6 + Math.sin(a) * d - size / 2, size, size);
    }
  },
});

// ---- A white dove with an olive sprig, facing right
const FRAMES = 6;
const LIFT = [1, 0.62, 0.22, -0.75, -0.45, 0.4];

const paintDove = (ctx, frame) => {
  const lift = LIFT[frame];
  const bob = -lift * 3;
  ctx.save();
  ctx.translate(0, bob);
  const path = (color, draw, edge = "#8e93b8") => {
    ctx.beginPath();
    draw();
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  };
  // A wing from the shoulder to its tip, with rounded flight feathers along the trailing edge.
  const wing = (sx, sy, tx, ty, color, feather) => {
    const bend = lift * 8;
    path(color, () => {
      ctx.moveTo(sx + 18, sy);
      ctx.quadraticCurveTo(sx + 6, (sy + ty) / 2 - bend, tx, ty);
      const root = [sx - 26, sy + 4];
      for (let i = 1; i <= 6; i++) {
        const t = i / 6, px = tx + (root[0] - tx) * t, py = ty + (root[1] - ty) * t;
        const qx = tx + (root[0] - tx) * (t - 1 / 12), qy = ty + (root[1] - ty) * (t - 1 / 12);
        ctx.quadraticCurveTo(qx - 11, qy + lift * 5, px, py);
      }
    });
    ctx.strokeStyle = feather;
    ctx.lineWidth = 1.3;
    for (let i = 1; i <= 4; i++) {
      const t = i / 5.5;
      ctx.beginPath();
      ctx.moveTo(sx + 4 - i * 4, sy - (sy - ty) * 0.08);
      ctx.quadraticCurveTo((sx + tx) / 2 - i * 4, (sy + ty) / 2, tx + (sx - 26 - tx) * t * 0.85, ty + (sy + 4 - ty) * t * 0.85);
      ctx.stroke();
    }
  };
  wing(126, 54, 118, 55 - lift * 48, "#cfd3ea", "#a9aecf");
  // Tail.
  path("#e7e9f6", () => {
    ctx.moveTo(90, 56);
    ctx.quadraticCurveTo(62, 50, 34, 46);
    ctx.quadraticCurveTo(46, 54, 30, 58);
    ctx.quadraticCurveTo(46, 62, 34, 70);
    ctx.quadraticCurveTo(64, 70, 92, 68);
  });
  // Body, neck and head in one outline.
  path("#ffffff", () => {
    ctx.moveTo(82, 58);
    ctx.bezierCurveTo(100, 46, 130, 52, 146, 44);
    ctx.bezierCurveTo(154, 30, 176, 32, 176, 48);
    ctx.bezierCurveTo(176, 56, 168, 58, 166, 62);
    ctx.bezierCurveTo(158, 82, 110, 86, 82, 66);
  });
  ctx.fillStyle = "rgba(160,168,212,0.3)";
  ctx.beginPath();
  ctx.ellipse(124, 72, 34, 6, -0.04, 0, TAU);
  ctx.fill();
  path("#f2a33c", () => {
    ctx.moveTo(175, 44);
    ctx.lineTo(188, 49);
    ctx.lineTo(175, 52);
  }, "#b26a16");
  // Olive sprig.
  ctx.strokeStyle = "#6f8a3a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(182, 50);
  ctx.quadraticCurveTo(192, 62, 206, 62);
  ctx.stroke();
  ctx.fillStyle = "#93b552";
  for (const [x, y, a] of [[190, 62, 2.2], [194, 56, -0.7], [200, 67, 0.8], [204, 57, -0.6], [211, 62, 0.05]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 7, 2.8, a, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = "#2a2440";
  ctx.beginPath();
  ctx.arc(164, 43, 2.4, 0, TAU);
  ctx.fill();
  wing(122, 58, 80, 58 - lift * 52, "#ffffff", "#c3c7e2");
  ctx.restore();
};

export default {
  gift: basketGift,
  id: "semana-santa",
  background: FIELD,
  pixelated: false,
  font: { family: '"Cinzel"', google: "Cinzel:wght@700;900", scale: 0.86 },
  colors: { number: "#ffd75a", numberShadow: "#a3124f", text: "#fff6e2", outline: "#1a0826", accent: "#ffc23d" },
  lights: ["170,90,230", "255,190,80", "255,245,220", "240,80,120"],
  paintScene,
  object: { width: LW, height: LH, fps: 12, paint: paintLantern },
  particles: {
    sprites: [
      petal("#9b5fd6", "#cfa8f2", 3),
      petal("#7c49c4", "#b58ae6", 3),
      petal("#ffcf2e", "#ff9a1a", 2),
      petal("#fffaf0", "#d9cbb0", 2),
      pinch("#e0233a", "#ff7a6b", 5),
      pinch("#18a352", "#9fdc4a", 9),
      pinch("#f7a800", "#ffe066", 13),
    ],
    density: 0.6,
    speed: [28, 62],
    sway: [14, 38],
    spin: true,
    pile: ["#9b5fd6", "#ffcf2e", "#fffaf0", "#e0233a", "#18a352"],
  },
  flyer: { width: 220, height: 120, frames: FRAMES, paint: paintDove },
};
