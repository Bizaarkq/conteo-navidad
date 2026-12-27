// Año Nuevo: pixel art. San Salvador at night, a disco ball, confetti and fireworks.
const PAPER = ["#ffd84d", "#ff4f8b", "#7df3ff", "#8dff8a", "#ffffff", "#b98cff"];
const BALL = 60;
const ROPE = 12;

// Seeded, so the city is the same on every resize.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const paintScene = (scene, W, H) => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const SKY = ["#0d0a2c", "#160f42", "#24145a", "#3d1a6e", "#642379", "#96307c", "#cf4a78", "#f57d6b"];
  const box = (color, x, y, w, h) => { scene.fillStyle = color; scene.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  const drawSky = () => {
    const horizon = H - 44;
    for (let y = 0; y < H; y++) {
      const level = Math.pow(Math.min(1, y / horizon), 1.7) * (SKY.length - 1);
      const base = Math.min(SKY.length - 1, Math.floor(level));
      box(SKY[base], 0, y, W, 1);
      if (base === SKY.length - 1) continue;
      scene.fillStyle = SKY[base + 1];
      for (let x = 0; x < W; x++) if (level - base > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16) scene.fillRect(x, y, 1, 1);
    }
    const r = seeded(77);
    for (let i = 0; i < (W * H) / 900; i++) {
      const x = r() * W, y = r() * r() * H * 0.7, big = r() > 0.9;
      box(r() > 0.3 ? "#cfc6ff" : "#ffe9a8", x, y, 1, 1);
      if (big) { box("#8d7fd6", x - 1, y, 3, 1); box("#8d7fd6", x, y - 1, 1, 3); box("#ffffff", x, y, 1, 1); }
    }
  };

  // Twin peaks: a sharp one on the left and the wide crater on the right.
  const RIDGE = [[0, 20], [0.16, 34], [0.3, 60], [0.36, 76], [0.4, 74], [0.46, 58], [0.54, 62], [0.63, 80], [0.67, 77], [0.73, 77], [0.77, 81], [0.86, 56], [1, 30]];
  const drawVolcano = () => {
    const ground = H - 14;
    const tall = Math.min(1, W / 260) * 0.25 + 0.75;
    let previous = 0;
    for (let x = 0; x < W; x++) {
      const t = x / W, i = Math.max(1, RIDGE.findIndex(([at]) => at >= t));
      const [x0, h0] = RIDGE[i - 1], [x1, h1] = RIDGE[i];
      const h = Math.round((h0 + ((h1 - h0) * (t - x0)) / (x1 - x0) + Math.sin(x * 0.7) * 0.8) * tall);
      box("#33185f", x, ground - h, 1, h);
      const lit = h >= previous;
      box(lit ? "#8a3a86" : "#4b2272", x, ground - h, 1, lit ? 2 : 1);
      if (lit) for (let y = 3; y < h * 0.7; y += 3) if ((x + y) % 4 === 0) box("#4b2272", x, ground - h + y, 1, 2);
      previous = h;
    }
  };

  const LIGHTS = ["#ffd84d", "#ffb347", "#ffe9a8", "#7df3ff"];
  const drawBuildings = (seed, color, edge, min, max, litRate) => {
    const r = seeded(seed);
    for (let x = -4; x < W; ) {
      const w = 10 + Math.floor(r() * 15), h = min + Math.floor(r() * (max - min)), y = H - h;
      box(color, x, y, w, h);
      box(edge, x, y, 1, h);
      box(edge, x, y, w, 1);
      const roof = r();
      if (roof < 0.25) { box(color, x + 3, y - 5, 5, 5); box(edge, x + 3, y - 5, 5, 1); }
      else if (roof < 0.5) { box(edge, x + w / 2, y - 9, 1, 9); box("#ff4f8b", x + w / 2, y - 10, 1, 1); }
      for (let wy = y + 4; wy < H - 4; wy += 5)
        for (let wx = x + 3; wx < x + w - 2; wx += 4)
          box(r() < litRate ? LIGHTS[Math.floor(r() * LIGHTS.length)] : "#1a0f3f", wx, wy, 2, 3);
      x += w + (r() > 0.7 ? 2 : 0);
    }
  };

  // The monument: a figure on a globe, on top of a tall pedestal.
  const drawMonument = (cx) => {
    const base = H, stone = "#d9cdf5", shade = "#8f7fc4", dark = "#5a4a94";
    const block = (y, w, h) => { box(stone, cx - w / 2, base - y - h, w, h); box(shade, cx, base - y - h, w / 2, h); box("#ffffff", cx - w / 2, base - y - h, w, 1); };
    block(0, 34, 6); block(6, 26, 5); block(11, 14, 34); block(45, 18, 3);
    box(dark, cx - 3, base - 38, 1, 22); box(dark, cx + 3, base - 38, 1, 22);
    for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
      if (x * x + y * y > 52) continue;
      const land = Math.sin(x * 0.9 + 1) + Math.cos(y * 1.1 + x * 0.4) > 0.55;
      box(land ? (x > 2 ? "#4aa36b" : "#8dff8a") : x > 2 ? "#2f6fb0" : "#7df3ff", cx + x, base - 55 + y, 1, 1);
    }
    box(stone, cx - 2, base - 75, 5, 13); box(shade, cx + 1, base - 75, 2, 13);
    box(stone, cx - 3, base - 66, 7, 4); box(shade, cx + 1, base - 66, 3, 4);
    box("#f0c7a0", cx - 1, base - 79, 3, 4); box("#6b3f2a", cx - 1, base - 80, 3, 1);
    box(stone, cx + 3, base - 78, 1, 5); box("#f0c7a0", cx + 3, base - 80, 1, 2);
    box(stone, cx - 4, base - 73, 2, 4); box("#f0c7a0", cx - 5, base - 70, 1, 2);
  };

  const drawScene = () => {
    drawSky();
    drawVolcano();
    drawBuildings(11, "#3a1f73", "#5a3399", 18, 46, 0.35);
    drawMonument(Math.round(W * (W < 200 ? 0.2 : 0.23)));
    drawBuildings(29, "#1f1250", "#40278a", 7, 26, 0.55);
  };
  drawScene();
};

// ---- The disco ball
const R = BALL / 2;
const sphere = [];
for (let y = 0; y < BALL; y++) for (let x = 0; x < BALL; x++) {
  const nx = (x + 0.5 - R) / R, ny = (y + 0.5 - R) / R, d = nx * nx + ny * ny;
  if (d >= 1) continue;
  const nz = Math.sqrt(1 - d), lat = ((Math.asin(ny) + Math.PI / 2) / Math.PI) * 13, row = Math.floor(lat);
  const cols = Math.max(4, Math.round(26 * Math.sin(((row + 0.5) / 13) * Math.PI)));
  sphere.push({ x, y, lon: Math.atan2(nx, nz), row, cols, seam: lat - row < 0.17, light: Math.max(0, -nx * 0.5 - ny * 0.6 + nz * 0.62) });
}
const SILVER = ["#2b2263", "#4a3f94", "#7467c4", "#a59be6", "#d5d0ff", "#ffffff"];
const TINT = ["#ff4f8b", "#ffd84d", "#7df3ff", "#b98cff"];
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const paintBall = (disco, time) => {
  disco.fillStyle = "#a59be6"; disco.fillRect(R - 1, 0, 2, ROPE - 3);
  disco.fillStyle = "#ffd84d"; disco.fillRect(R - 5, ROPE - 4, 10, 5);
  const turn = time * 0.7, flash = Math.floor(time * 5);
  for (const p of sphere) {
    const at = (((p.lon + turn) / (Math.PI * 2)) * p.cols % p.cols + p.cols) % p.cols, col = Math.floor(at), h = hash(p.row, col);
    let level = Math.floor(p.light * 3.6 + h * 1.9);
    if (p.seam || at - col < 0.14) level = Math.max(0, level - 2);
    const shines = hash(p.row + flash, col) > 0.965;
    disco.fillStyle = shines ? "#ffffff" : h > 0.8 && level > 1 ? TINT[Math.floor(h * 97) % 4] : SILVER[Math.min(5, level)];
    disco.fillRect(p.x, p.y + ROPE, 1, 1);
  }
};

// ---- Fireworks
const DIGITS = { 0: "755557", 1: "262227", 2: "717447", 3: "717117", 4: "557111", 5: "747117", 6: "747557", 7: "711222", 8: "757557", 9: "757117" };
const createEffects = ({ light = false } = {}) => {
  const maxSparks = light ? 260 : 520;
  const partyPause = light ? [0.5, 1] : [0.15, 0.45];
  let sparks = [];
  let rockets = [];
  let nextRocket = 0.4;
  let W = 0;
  let H = 0;

  const spark = (x, y, vx, vy, life, color, fall = 14) => {
    if (sparks.length < maxSparks) sparks.push({ x, y, vx, vy, life, full: life, color, fall });
  };
  const explode = (x, y, shape) => {
    if (shape) {
      const size = Math.min(9, W / 20);
      [...shape].forEach((digit, d) => [...DIGITS[digit]].forEach((bits, row) => {
        for (let c = 0; c < 3; c++) if (Number(bits) & (4 >> c))
          for (const [ox, oy] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]])
            spark(x, y, (d * 4 + c + ox - 7.5) * size, (row + oy - 3) * size, 2.6, d % 2 ? "#ff4f8b" : "#ffd84d", 2);
      }));
      return;
    }
    const color = pick(PAPER), other = pick(PAPER), kind = Math.random(), ring = kind < 0.35;
    const count = ring ? 34 : 64, speed = rnd(48, 88);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2, v = ring ? speed : speed * Math.sqrt(Math.random());
      spark(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(1.2, 2), i % 3 ? color : other, kind > 0.75 ? 30 : 14);
    }
  };
  const launch = (x = rnd(0.08, 0.92) * W, to = rnd(0.1, 0.42) * H, shape) => rockets.push({ x, y: H - 20, to, shape });

  return {
    /** Writes `text` (digits) in the sky. */
    celebrate(text, width, height) {
      W = width;
      H = height;
      const narrow = W < 200;
      launch(narrow ? W / 2 : W * 0.78, H * (narrow ? 0.62 : 0.26), text);
    },
    step(ctx, dt, { width, height, celebrating }) {
      W = width;
      H = height;
      const cell = (color, x, y, w = 1, h = 1) => { ctx.fillStyle = color; ctx.fillRect(Math.floor(x), Math.floor(y), w, h); };
      ctx.clearRect(0, 0, W, H);
      if ((nextRocket -= dt) < 0) { launch(); nextRocket = celebrating ? rnd(...partyPause) : rnd(0.8, 1.8); }
      rockets = rockets.filter((r) => {
        r.y -= 95 * dt;
        cell("#ffffff", r.x, r.y, 1, 2);
        cell("#ffb347", r.x, r.y + 2, 1, 3);
        cell("#96307c", r.x + (Math.random() > 0.5 ? 1 : 0), r.y + 6, 1, 2);
        if (r.y > r.to) return true;
        explode(r.x, r.y, r.shape);
        return false;
      });
      const slow = Math.exp(-1.9 * dt);
      sparks = sparks.filter((p) => {
        p.life -= dt;
        p.vx *= slow;
        p.vy = p.vy * slow + p.fall * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const left = p.life / p.full;
        if (left >= 0.3 || Math.random() >= 0.45) cell(left > 0.8 ? "#ffffff" : p.color, p.x, p.y, left > 0.45 ? 2 : 1, left > 0.45 ? 2 : 1);
        return p.life > 0;
      });
    },
  };
};

// ---- A small plane that crosses the sky towing a line of lights
const paintPlane = (ctx, frame) => {
  const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  for (let i = 0; i < 9; i++) box(PAPER[(i + frame) % 5], 1 + i * 4, 8 + ((i + frame) % 2), 2, 2);
  box("#7467c4", 37, 9, 3, 1);
  box("#d5d0ff", 41, 7, 18, 4);
  box("#ffffff", 42, 6, 14, 1);
  box("#7467c4", 42, 11, 15, 1);
  box("#ff4f8b", 40, 3, 3, 5);
  box("#a59be6", 47, 10, 7, 2);
  box("#4a3f94", 46, 12, 5, 1);
  for (let x = 46; x < 56; x += 3) box("#ffd84d", x, 8, 1, 1);
  box(frame % 2 ? "#ff4f8b" : "#ffffff", 59, 8, 1, 2);
};

const scrap = (color, width, height) => ({ width, height, paint: (ctx) => { ctx.fillStyle = color; ctx.fillRect(0, 0, width, height); } });

const CHAMPAGNE = [
  ".......nn.......",
  "......nccn......",
  "......nccn......",
  ".....nyyyyn.....",
  ".....nyYYyn.....",
  ".....nyyyyn.....",
  ".....nyYyyn.....",
  ".....nyyyyn.....",
  "......ngGn......",
  "......ngGn......",
  ".....nggGGn.....",
  "....nlggggGn....",
  "...nlgggggGGn...",
  "...nlgggggGGn...",
  "...nlgggggGGn...",
  "...nwwwwwwwwn...",
  "...nwwrrrrwwn...",
  "...nwryyyyrwn...",
  "...nwryrryrwn...",
  "...nwryyyyrwn...",
  "...nwwrrrrwwn...",
  "...nwwwwwwwwn...",
  "...nlgggggGGn...",
  "...nlgggggGGn...",
  "...nggggggGGn...",
  "....nnnnnnnn....",
];
const CHAMPAGNE_COLORS = { n: "#0b0a1f", c: "#d9a066", y: "#ffd84d", Y: "#fff3a8", g: "#2fa35c", G: "#1c6e46", l: "#8df0a8", w: "#fff8e0", r: "#ff4d7d" };
const paintChampagne = (ctx) => {
  CHAMPAGNE.forEach((row, y) => [...row].forEach((key, x) => {
    if (key === ".") return;
    ctx.fillStyle = CHAMPAGNE_COLORS[key];
    ctx.fillRect(x, y, 1, 1);
  }));
};

export default {
  gift: { label: "la champaña", burst: ["🍾", "🥂", "🎆", "✨"], width: 16, height: 26, paint: paintChampagne },
  id: "ano-nuevo",
  background: "#0d0a2c",
  pixelated: true,
  font: { family: '"Press Start 2P"', google: "Press+Start+2P", scale: 0.62 },
  colors: { number: "#ffd84d", numberShadow: "#d6246e", text: "#ffffff", outline: "#0d0a2c", accent: "#7df3ff" },
  lights: ["255,79,139", "255,216,77", "125,243,255", "185,140,255"],
  paintScene,
  object: { width: BALL, height: BALL + ROPE, fps: 12, paint: paintBall },
  particles: {
    sprites: PAPER.map((color, i) => (i % 2 ? scrap(color, 1, 2) : scrap(color, 2, 1))),
    density: 1,
    speed: [36, 88],
    sway: [12, 36],
    spin: false,
    pile: PAPER,
  },
  flyer: { width: 62, height: 16, frames: 4, paint: paintPlane },
  createEffects,
};
