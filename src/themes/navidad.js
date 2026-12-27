// Christmas as an ugly sweater: everything is knitted, one stitch per cell of a grid.
const COLORS = {
  g: "#14513f", // wool of the sweater
  d: "#0d3b2f", // darker green
  l: "#2f8a5b", // light green
  w: "#fff3dc", // cream
  r: "#d3283a", // red
  m: "#8f1626", // dark red
  y: "#f4b93c", // gold
  b: "#4fa3c7", // blue
  o: "#e8793a", // orange
  n: "#7a4526", // brown
  s: "#f0b58c", // skin
  k: "#1d1420", // nearly black
};

const DEER = [
  "...........w.w..w.w.",
  "...........w.w..w.w.",
  "...........www..www.",
  "............ww.ww...",
  ".............www....",
  "............wwwww...",
  "..........wwwwkwww..",
  "............wwwwwwr.",
  "...........wwwwwwrr.",
  "...........wwwww....",
  "w.........rrrrrr....",
  "ww.wwwwwwwwrrrrr....",
  ".wwwwwwwwwwwwwrr....",
  ".wwwrwwwrwwwwwrr....",
  ".wwrrrwrrrwwwww.....",
  ".wwwrwwwrwwwwww.....",
  ".wwwwww..wwwwww.....",
];
const STANDING = [".www.......wwww.....", ".ww.w......w..w.....", ".w..w......w..w.....", ".w..w......w..w.....", ".w..w......w..w....."];
const STRIDES = [
  ["wwww......wwwwww....", "w...ww...ww....ww...", "......w..w......ww..", "...................."],
  [".www.......www......", "..www.....www.......", "...w.w...w.w........", "...................."],
  ["..wwww....www.......", "....www..www........", "...ww.....ww........", "...................."],
  [".wwww......wwww.....", "..w..w....w...w.....", ".w....w..w....w.....", "...................."],
];
const SLEIGH = [
  ".......rrr..............",
  "......rrrrrr............",
  "....wwrrrrrrr...........",
  "......wwwwwww...........",
  "......sssksss...........",
  "......wsswwww...........",
  "...l..wwwwww............",
  "..lll.wwwwwrr...........",
  ".bbylrrwwwrrrrrss.......",
  ".bybbrrrrrrrrrrs......yy",
  "yyyyyyyyyyyyyyyyyyyyyyy.",
  ".rrrrrrrrrrrrrrrrrrrrr..",
  ".rryrrryrrryrrryrrryr...",
  "..rrrrrrrrrrrrrrrrrr....",
  "...yyyyyyyyyyyyyyyy.....",
  "....y..........y........",
  "y...y..........y.....y..",
  ".yyyyyyyyyyyyyyyyyyyy...",
];
const HOUSE = [
  "......m......",
  ".....mrm.....",
  "...mmrrrmm...",
  "..mrrrrrrrm..",
  ".mrrrrrrrrrm.",
  "mmmmmmmmmmmmm",
  ".wwwwwwwwwww.",
  ".wyywwwwwyyw.",
  ".wyywnnnwyyw.",
  ".wwwwnnnwwww.",
  ".wwwwnynwwww.",
  ".wwwwnnnwwww.",
];

const HEART = [
  "..yyy...yyy..",
  ".yyyyy.yyyyy.",
  "yyyyyyyyyyyyy",
  "yyyyyyyyyyyyy",
  ".yyyyyyyyyyy.",
  "..yyyyyyyyy..",
  "...yyyyyyy...",
  "....yyyyy....",
  ".....yyy.....",
  "......y......",
];

const mirror = (rows) => rows.map((row) => [...row].reverse().join(""));
const mod = (value, size) => ((value % size) + size) % size;

/** Repeatable random numbers, so the wool looks the same every time. */
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const shade = (hex, amount) => {
  const channel = (at) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(at, at + 2), 16) * amount)));
  return `rgb(${channel(1)},${channel(3)},${channel(5)})`;
};

const createGrid = (cols, rows, fill = ".") => {
  const cells = Array.from({ length: rows }, () => Array(cols).fill(fill));
  return {
    cols,
    rows,
    cells,
    set(x, y, color) {
      if (x >= 0 && y >= 0 && x < cols && y < rows && color !== ".") cells[y][x] = color;
    },
    sprite(lines, x, y) {
      lines.forEach((line, dy) => [...line].forEach((color, dx) => this.set(x + dx, y + dy, color)));
    },
  };
};

const outlined = (grid, color) => {
  const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => (grid.cells[y + dy]?.[x + dx] ?? ".") !== ".");
  const edge = [];
  grid.cells.forEach((row, y) => row.forEach((cell, x) => cell === "." && near(x, y) && edge.push([x, y])));
  edge.forEach(([x, y]) => grid.set(x, y, color));
};

// Each stitch is a V: a light leg and a darker one, a bit taller than its cell so rows interlock.
const LEGS = [
  { light: 1.08, points: [[0.03, -0.36], [0.49, 0.1], [0.49, 0.8], [0.03, 0.34]] },
  { light: 0.86, points: [[0.97, -0.36], [0.51, 0.1], [0.51, 0.8], [0.97, 0.34]] },
];

const knit = (ctx, grid, size) => {
  const random = seeded(77);
  // Three tones per colour keep the wool from looking flat.
  const groups = new Map();
  grid.cells.forEach((row, y) => row.forEach((color, x) => {
    if (color === ".") return;
    const key = color + Math.floor(random() * 3);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push([x, y]);
  }));
  for (const [key, cells] of groups) {
    ctx.fillStyle = shade(COLORS[key[0]], 0.62);
    ctx.beginPath();
    for (const [x, y] of cells) ctx.rect(x * size, y * size, size + 0.5, size + 0.5);
    ctx.fill();
  }
  for (const [key, cells] of groups) {
    const tone = 0.95 + Number(key[1]) * 0.05;
    for (const { light, points } of LEGS) {
      ctx.fillStyle = shade(COLORS[key[0]], light * tone);
      ctx.beginPath();
      for (const [x, y] of cells) {
        points.forEach(([px, py], i) => ctx[i ? "lineTo" : "moveTo"]((x + px) * size, (y + py) * size));
        ctx.closePath();
      }
      ctx.fill();
    }
  }
};

/** Eight-petal star of the Nordic sweaters, 17 stitches wide. */
const star = (grid, cx, cy, color, heart) => {
  for (let y = -8; y <= 8; y++) {
    for (let x = -8; x <= 8; x++) {
      const near = Math.min(Math.abs(x), Math.abs(y));
      const gap = Math.max(Math.abs(x), Math.abs(y)) - near;
      if (near >= 1 && near <= 4 && gap >= 1 && gap <= 4) grid.set(cx + x, cy + y, color);
      if (Math.abs(x) + Math.abs(y) <= 1) grid.set(cx + x, cy + y, heart);
    }
  }
};

const flake = (grid, cx, cy, color) => {
  for (let i = -3; i <= 3; i++) {
    grid.set(cx + i, cy, color);
    grid.set(cx, cy + i, color);
    if (Math.abs(i) < 3) {
      grid.set(cx + i, cy + i, color);
      grid.set(cx + i, cy - i, color);
    }
  }
};

const pine = (grid, cx, base, height) => {
  for (let i = 0; i < height; i++) {
    const tier = i % 7;
    const half = Math.floor(i / 7) * 2 + tier;
    for (let x = -half; x <= half; x++) {
      const snowy = tier === 6 || (tier === 5 && mod(x, 3) === 0);
      grid.set(cx + x, base - height + i, snowy ? "w" : "l");
    }
    if (tier === 4) for (let x = -half + 2; x <= half - 2; x += 4) grid.set(cx + x, base - height + i, "ryb"[mod(x + i, 3)]);
  }
  for (let y = 0; y < 3; y++) for (let x = -1; x <= 1; x++) grid.set(cx + x, base + y, "n");
  for (let i = -2; i <= 2; i++) {
    grid.set(cx + i, base - height - 1, "y");
    if (Math.abs(i) < 2) grid.set(cx, base - height - 1 + i, "y");
  }
};

/** The turkey of the Christmas sandwiches, unaware of its future, looking left. */
const turkey = (grid, cx, cy) => {
  for (let y = -13; y <= 1; y++) {
    for (let x = -12; x <= 14; x++) {
      const distance = Math.hypot(x - 1, y);
      if (distance > 13) continue;
      const feather = Math.floor((Math.atan2(-y, x - 1) / Math.PI) * 9);
      grid.set(cx + x, cy + y, distance > 11.5 ? "w" : distance > 9.5 ? "y" : feather % 2 ? "o" : "m");
    }
  }
  for (let y = -6; y <= 7; y++) for (let x = -7; x <= 7; x++) if ((x / 7) ** 2 + ((y - 1) / 6.2) ** 2 <= 1) grid.set(cx + x, cy + y, "n");
  for (let y = -1; y <= 3; y++) for (let x = 0; x <= 4 - Math.abs(y - 1); x++) grid.set(cx + x, cy + y, "o");
  grid.sprite([
    "...rr....",
    "..rrrr...",
    "wrrrrrr..",
    "..wwwwww.",
    "...nnnn..",
    "..nnknn..",
    "yyynnnn..",
    "..rrnnn..",
    "..rrnnnn.",
    "...rnnnn.",
  ], cx - 10, cy - 12);
  grid.sprite(["y...y", "y...y", "yy..yy"], cx - 3, cy + 8);
};

/** Yarn cord with light bulbs, sagging between two points. */
const garland = (grid, from, to, y, sag) => {
  const bulbs = "ryblo";
  for (let x = from; x <= to; x++) {
    const t = (x - from) / (to - from);
    const cord = Math.round(y + Math.sin(t * Math.PI) * sag);
    grid.set(x, cord, "k");
    if (mod(x - from, 8) !== 4) continue;
    const color = bulbs[Math.floor((x - from) / 8) % bulbs.length];
    grid.set(x, cord + 1, "k");
    grid.sprite([`.${color}.`, `${color}w${color}`, color.repeat(3), `.${color}.`], x - 1, cord + 2);
  }
};

const border = (grid, top) => {
  const band = ["r", "r", "w", "g", "g", "g", "g", "g", "g", "g", "w", "r", "r"];
  band.forEach((color, dy) => {
    for (let x = 0; x < grid.cols; x++) {
      const dx = mod(x - Math.floor(grid.cols / 2) + 6, 12) - 6;
      const reach = Math.abs(dx) + Math.abs(dy - 6);
      let cell = color;
      if (dy > 2 && dy < 10) cell = reach <= 1 ? "y" : reach <= 3 ? "r" : reach === 4 ? "w" : Math.abs(dx) === 6 && dy === 6 ? "y" : "g";
      if ((dy === 0 || dy === 12) && mod(x, 2)) cell = "w";
      grid.set(x, top + dy, cell);
    }
  });
};

const cellSize = (width, height) => Math.max(5, Math.round(Math.min(height / 135, width / 62)));

const layoutOf = (width, height) => {
  const size = cellSize(width, height);
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  const wide = cols > rows;
  const pocket = wide ? { width: 30, height: 23 } : { width: 19, height: 13 };
  pocket.x = wide ? cols - pocket.width - 14 : cols - pocket.width - 4;
  pocket.y = wide ? Math.round(rows * 0.44) : rows - 15 - pocket.height;
  return { size, cols, rows, wide, pocket };
};

const paintScene = (ctx, width, height) => {
  const { size, cols, rows, wide, pocket } = layoutOf(width, height);
  const middle = Math.floor(cols / 2);
  const grid = createGrid(cols, rows, "g");
  const floor = rows - 15;

  // Loose stitches all over the wool, the way the simplest sweaters are decorated.
  for (let y = 14; y < floor; y += 6) {
    for (let x = mod(middle, 10) + (mod(y, 12) ? 5 : 0); x < cols; x += 10) grid.set(x, y, "l");
  }

  // Volcanoes with snow, which only happens on a sweater.
  const peaks = wide
    ? [[middle - 44, 27, 1.5], [middle + 36, 22, 1.7], [middle + 48, 19, 1.9]]
    : [[12, 21, 1.1], [cols - 17, 14, 1.4]];
  for (const [x, tall, slope] of peaks) {
    for (let i = 0; i < tall; i++) {
      const half = Math.round(3 + i * slope);
      const y = floor - tall + i;
      for (let dx = -half; dx <= half; dx++) {
        const snow = i < 5 + [0, 2, 3, 1, 0, 2][mod(dx, 6)];
        const edge = Math.abs(dx) > half - 2;
        grid.set(x + dx, y, snow ? "w" : edge ? "l" : mod(dx + i, 6) === 0 && mod(i, 3) === 0 ? "l" : "d");
      }
    }
  }

  // Snowy ground and the border of the hem.
  for (let x = 0; x < cols; x++) {
    const lift = Math.round(1.5 + Math.sin(x / 9) * 1.4);
    for (let y = floor - lift; y < rows; y++) grid.set(x, y, "w");
  }
  border(grid, rows - 13);

  if (wide) {
    pine(grid, 14, floor, 42);
    pine(grid, 33, floor, 28);
    grid.sprite([...DEER, ...STANDING], 46, floor - 21);
    grid.sprite(HOUSE, middle - 46, floor - 11);
    pine(grid, cols - 13, floor, 35);
    turkey(grid, cols - 36, floor - 10);
    grid.sprite(mirror([...DEER, ...STANDING]), cols - 72, floor - 21);
    star(grid, 22, 42, "w", "r");
    star(grid, 50, 55, "r", "y");
    flake(grid, 40, 36, "w");
    flake(grid, 12, 62, "w");
    flake(grid, cols - 62, 40, "w");
    star(grid, cols - 58, 58, "r", "y");
    garland(grid, 0, middle - 18, 13, 8);
    garland(grid, middle + 18, cols - 1, 13, 8);
  } else {
    pine(grid, 7, floor, 21);
    grid.sprite([...DEER, ...STANDING], 14, floor - 21);
    garland(grid, 0, middle - 15, 13, 4);
    garland(grid, middle + 15, cols - 1, 13, 4);
  }

  // Ribbed collar.
  for (let y = 0; y < 11; y++) for (let x = 0; x < cols; x++) grid.set(x, y, y === 8 ? "w" : y > 8 ? "r" : mod(x, 4) < 2 ? "r" : "m");

  // The pocket: a striped hem over plain wool, with a seam around it.
  for (let y = 0; y < pocket.height; y++) {
    for (let x = 0; x < pocket.width; x++) {
      const seam = x === 0 || x === pocket.width - 1 || y === pocket.height - 1;
      const hem = y < 4;
      grid.set(pocket.x + x, pocket.y + y, hem ? (mod(x, 2) ? "w" : "r") : seam ? "w" : "r");
    }
  }
  const heart = wide ? HEART : HEART.slice(0, 1).concat(HEART.slice(3));
  grid.sprite(heart, pocket.x + Math.floor((pocket.width - HEART[0].length) / 2), pocket.y + (wide ? 8 : 5));

  knit(ctx, grid, size);

  // Shadow under the pocket and inside its mouth, so something can come out of it.
  const [px, py, pw, ph] = [pocket.x, pocket.y, pocket.width, pocket.height].map((value) => value * size);
  ctx.fillStyle = "rgba(3,20,16,0.45)";
  ctx.fillRect(px + size, py + ph, pw, size * 1.2);
  ctx.fillRect(px + pw, py + size, size, ph);
  ctx.fillRect(px + size, py - size * 0.8, pw - size * 2, size * 0.8);

  // Soft folds of the cloth and darker edges.
  const folds = ctx.createLinearGradient(0, 0, width, height * 0.25);
  for (let i = 0; i <= 12; i++) folds.addColorStop(i / 12, i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,15,12,0.16)");
  ctx.fillStyle = folds;
  ctx.fillRect(0, 0, width, height);
  const edges = ctx.createRadialGradient(width / 2, height * 0.45, Math.min(width, height) * 0.35, width / 2, height * 0.5, Math.max(width, height) * 0.65);
  edges.addColorStop(0, "rgba(0,20,15,0)");
  edges.addColorStop(1, "rgba(0,12,10,0.34)");
  ctx.fillStyle = edges;
  ctx.fillRect(0, 0, width, height);
};

// Knitted bauble: its stitches are placed on a sphere that turns.
const BALL = { x: 100, y: 138, radius: 84, columns: 36, rows: 19, turn: 9 };
const ballColor = (column, row) => {
  if (row < 2 || row > 16) return "r";
  if (row === 2 || row === 16) return "w";
  if (row === 3 || row === 15) return mod(column, 2) ? "l" : "w";
  if (row === 4 || row === 14) return "w";
  const dx = mod(column, 12) - 6;
  const reach = Math.abs(dx) + Math.abs(row - 9);
  if (reach <= 1) return "y";
  if (reach <= 3) return "w";
  if (reach === 5 || (dx === -6 && Math.abs(row - 9) < 2)) return "y";
  return "r";
};
const BALL_STITCHES = Array.from({ length: BALL.columns * BALL.rows }, (_, i) => {
  const column = i % BALL.columns;
  const row = Math.floor(i / BALL.columns);
  return { column, row, color: ballColor(column, row) };
});

const paintBall = (ctx, time) => {
  const { x: cx, y: cy, radius, columns, rows, turn } = BALL;
  const step = (Math.PI * 2) / columns;
  const spin = ((time % turn) / turn) * Math.PI * 2;

  ctx.strokeStyle = COLORS.w;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, cy - radius - 12);
  ctx.stroke();
  ctx.fillStyle = "#0a2a21";
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(COLORS.r, 0.5);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  for (const { light, points } of LEGS) {
    for (const color of "rwly") {
      ctx.fillStyle = shade(COLORS[color], light);
      ctx.beginPath();
      for (const stitch of BALL_STITCHES) {
        if (stitch.color !== color) continue;
        const angle = mod(stitch.column * step + spin + Math.PI, Math.PI * 2) - Math.PI;
        if (angle < -1.62 || angle > 1.5) continue;
        points.forEach(([px, py], i) => {
          const latitude = Math.max(-1.55, Math.min(1.55, ((stitch.row + py) / rows - 0.5) * Math.PI));
          const longitude = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, angle + px * step));
          ctx[i ? "lineTo" : "moveTo"](cx + Math.sin(longitude) * Math.cos(latitude) * radius, cy + Math.sin(latitude) * radius);
        });
        ctx.closePath();
      }
      ctx.fill();
    }
  }

  const light = ctx.createRadialGradient(cx - 32, cy - 36, 8, cx, cy, radius);
  light.addColorStop(0, "rgba(255,255,255,0.22)");
  light.addColorStop(0.45, "rgba(255,255,255,0)");
  light.addColorStop(1, "rgba(30,0,12,0.6)");
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  // Gold cap and the bow.
  ctx.fillStyle = "#0a2a21";
  ctx.fillRect(cx - 21, cy - radius - 17, 42, 23);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#c98a1d" : "#ffd873";
    ctx.fillRect(cx - 18 + i * 6, cy - radius - 14, 6, 17);
  }
};

const FLYER_CELL = 4;
const FLYER = { cols: 66, rows: 27 };
const paintFlyer = (ctx, frame) => {
  const grid = createGrid(FLYER.cols, FLYER.rows);
  const lift = [0, 1, 0, 1][frame];
  for (let x = 24; x < 48; x++) grid.set(x, 14 + Math.round(Math.sin(((x - 24) / 24) * Math.PI) * 2), "y");
  grid.sprite(SLEIGH, 2, 6);
  grid.sprite([...DEER, ...STRIDES[frame]], 43, 2 + lift);
  outlined(grid, "k");
  knit(ctx, grid, FLYER_CELL);
};

const GIFT = [
  "...yyy...yyy...",
  "..y..yy.yy..y..",
  "..yy..yyy..yy..",
  "...yyyyyyyyy...",
  "rrrrrryyyrrrrrr",
  "rwrwrwyyywrwrwr",
  "rrrrrryyyrrrrrr",
  ".mrrrryyyrrrrm.",
  ".mrwrryyyrrwrm.",
  ".mwwwryyyrwwwm.",
  ".mrwrryyyrrwrm.",
  ".mrrrryyyrrrrm.",
  ".mrrwryyyrwrrm.",
  ".mrwwwyyywwwrm.",
  ".mrrwryyyrwrrm.",
  ".mmmmmyyymmmmm.",
];
const paintGift = (ctx) => {
  const grid = createGrid(17, 18);
  grid.sprite(GIFT, 1, 1);
  outlined(grid, "k");
  knit(ctx, grid, 6);
};

const crochet = (size) => ({
  width: size,
  height: size,
  paint(ctx) {
    const half = size / 2;
    ctx.translate(half, half);
    ctx.lineCap = "round";
    for (const [color, line] of [["rgba(6,40,31,0.55)", size * 0.17], [COLORS.w, size * 0.09]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const at = (reach, turn = 0) => [Math.cos(angle + turn) * half * reach, Math.sin(angle + turn) * half * reach];
        ctx.moveTo(0, 0);
        ctx.lineTo(...at(0.86));
        ctx.moveTo(...at(0.8, 0.36));
        ctx.lineTo(...at(0.48));
        ctx.lineTo(...at(0.8, -0.36));
      }
      ctx.stroke();
    }
  },
});

const pompom = (size, color) => ({
  width: size,
  height: size,
  paint(ctx) {
    const random = seeded(size * 31);
    for (let i = 0; i < 26; i++) {
      const angle = random() * Math.PI * 2;
      const reach = random() * size * 0.32;
      ctx.fillStyle = shade(color, 0.78 + random() * 0.3);
      ctx.beginPath();
      ctx.arc(size / 2 + Math.cos(angle) * reach, size / 2 + Math.sin(angle) * reach, size * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  },
});

export default {
  gift: { label: "el regalo tejido", burst: ["🎁", "🧶", "❄️", "🎄"], width: 102, height: 108, paint: paintGift },
  id: "navidad",
  background: "#14513f",
  pixelated: false,
  font: { family: '"Mountains of Christmas"', google: "Mountains+of+Christmas:wght@700", scale: 1.08 },
  colors: { number: "#ffd45e", numberShadow: "#c3202f", text: "#fff6e0", outline: "#06231b", accent: "#ffe08a" },
  lights: ["255,80,90", "255,215,110", "110,230,150", "255,250,235"],
  paintScene,
  object: { width: 200, height: 232, fps: 10, paint: paintBall },
  particles: {
    sprites: [crochet(24), crochet(18), crochet(14), pompom(12, COLORS.w), pompom(10, COLORS.r)],
    density: 0.9,
    speed: [28, 62],
    sway: [8, 26],
    spin: true,
    pile: ["#fff8ea", "#f1e6d0", "#e2d5bc", "#fffdf6"],
  },
  flyer: { width: FLYER.cols * FLYER_CELL, height: FLYER.rows * FLYER_CELL, frames: 4, paint: paintFlyer },
  /** The loose thread at the hem, in screen pixels. */
  thread(width, height) {
    const { size, rows, wide } = layoutOf(width, height);
    // On short screens the gift would cover it.
    const besideGift = width / 2 - 75 - size;
    return { x: Math.min((wide ? 92 : 2) * size, besideGift), y: (rows - 13) * size, size: (wide ? 11 : 10) * size };
  },
  /** Where the old record peeks out of the pocket, in screen pixels: its top left corner and its diameter. */
  secret(width, height) {
    const { size, pocket } = layoutOf(width, height);
    const diameter = (pocket.width - 5) * size;
    return { x: (pocket.x + 2.5) * size, y: pocket.y * size - diameter * 0.56, size: diameter, visible: diameter * 0.56 };
  },
};
