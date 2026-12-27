// Backgrounds of the personal dates (see README.md of src/themes for the rules of a scene).
import { TAU, seeded } from "../themes/_folk-art.js";

const wideOf = (W, H) => W > H;
/** Drawing unit: 1 on a 1280x720 screen. */
const unitOf = (W, H) => (wideOf(W, H) ? H / 720 : W / 470);

const area = (ctx, fill, path) => {
  ctx.beginPath();
  path();
  ctx.fillStyle = fill;
  ctx.fill();
};
const disc = (ctx, x, y, r, fill, ry = r, turn = 0) => area(ctx, fill, () => ctx.ellipse(x, y, r, ry, turn, 0, TAU));
const box = (ctx, x, y, w, h, fill, r = 0) => area(ctx, fill, () => (r ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h)));
const poly = (ctx, points, fill) =>
  area(ctx, fill, () => {
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  });
const line = (ctx, color, width, path) => {
  ctx.beginPath();
  path();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
};
const curve = (ctx, color, width, [x0, y0], [cx, cy], [x1, y1]) =>
  line(ctx, color, width, () => {
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
  });
const fade = (ctx, y0, y1, stops) => {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([at, color]) => gradient.addColorStop(at, color));
  return gradient;
};
const glow = (ctx, x, y, r, rgb, alpha) => {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, `rgba(${rgb},${alpha})`);
  light.addColorStop(1, `rgba(${rgb},0)`);
  disc(ctx, x, y, r, light);
};
/** Runs `paint` with its own origin and scale; `flip` looks the other way. */
const at = (ctx, x, y, scale, paint, flip = 1) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  paint();
  ctx.restore();
};
const star = (ctx, x, y, r, fill, turn = 0) =>
  poly(ctx, Array.from({ length: 10 }, (_, i) => {
    const angle = turn - Math.PI / 2 + (i * TAU) / 10;
    const reach = i % 2 ? r * 0.45 : r;
    return [x + Math.cos(angle) * reach, y + Math.sin(angle) * reach];
  }), fill);
const heart = (ctx, x, y, r, fill) =>
  area(ctx, fill, () => {
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.8, y - r * 1.2, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.6, y - r * 0.1, x, y + r * 0.9);
  });

export const balloon = (ctx, x, y, r, color, string = 0) => {
  if (string) curve(ctx, "rgba(255,255,255,0.65)", Math.max(1, r * 0.05), [x, y + r * 1.2], [x + r * 0.5, y + string * 0.5], [x - r * 0.1, y + string]);
  poly(ctx, [[x, y + r * 1.1], [x - r * 0.18, y + r * 1.35], [x + r * 0.18, y + r * 1.35]], color);
  area(ctx, color, () => {
    ctx.moveTo(x, y + r * 1.2);
    ctx.bezierCurveTo(x - r * 0.75, y + r * 0.8, x - r, y + r * 0.2, x - r, y - r * 0.1);
    ctx.arc(x, y - r * 0.1, r, Math.PI, 0);
    ctx.bezierCurveTo(x + r, y + r * 0.2, x + r * 0.75, y + r * 0.8, x, y + r * 1.2);
  });
  disc(ctx, x + r * 0.2, y + r * 0.25, r * 0.7, "rgba(0,0,0,0.07)", r * 0.75);
  disc(ctx, x - r * 0.42, y - r * 0.5, r * 0.17, "rgba(255,255,255,0.75)", r * 0.3, 0.6);
};

// ---- The beach: sunset at El Tunco, La Libertad, with its two rocks against the light
const paintRocks = (ctx) => {
  const dark = "#25122f";
  // The long shelf the waves break on
  poly(ctx, [[-262, 12], [-230, -4], [-180, -12], [-128, -10], [-100, -20], [130, -18], [168, -6], [210, 12]], dark);
  // The small one, with its head up
  poly(ctx, [[-98, 0], [-94, -36], [-106, -52], [-98, -72], [-78, -78], [-70, -98], [-52, -104], [-42, -88], [-44, -62], [-32, -40], [-26, 0]], dark);
  // The big one, almost square
  poly(ctx, [[-14, 0], [-10, -44], [-20, -78], [-10, -118], [12, -142], [50, -152], [88, -146], [110, -124], [112, -82], [104, -50], [118, -22], [122, 0]], dark);
  // Light of the sunset on the sides that look at it
  poly(ctx, [[-94, -34], [-104, -52], [-97, -70], [-80, -76], [-88, -54], [-82, -30]], "#a8475a");
  poly(ctx, [[-68, -80], [-68, -96], [-54, -102], [-60, -84]], "#c75f5c");
  poly(ctx, [[-10, -46], [-18, -78], [-9, -116], [12, -140], [4, -104], [8, -72], [0, -40]], "#a8475a");
  poly(ctx, [[-14, -80], [-7, -114], [4, -126], [-2, -98], [-4, -78]], "#e07a5e");
  for (const [x, y, w] of [[24, -108, 44], [40, -78, 52], [22, -48, 38], [62, -128, 26]]) curve(ctx, "#4a2142", 5, [x, y], [x + w / 2, y + 8], [x + w, y - 2]);
  // Grass on top
  for (let i = 0; i < 9; i++) disc(ctx, 14 + i * 10, -146 - Math.sin(i * 1.7) * 4 - (i > 1 && i < 7 ? 5 : 0), 9, i % 2 ? "#20402f" : "#2c5236", 7);
  // Foam around the foot
  for (const [x, r] of [[-236, 20], [-200, 26], [-150, 18], [-112, 26], [-60, 22], [-10, 28], [50, 20], [100, 30], [150, 24], [190, 18]]) disc(ctx, x, 12, r, "rgba(255,226,214,0.85)", 6);
  for (const [x, y, r] of [[-214, -14, 8], [-204, -30, 6], [-226, -26, 5], [-194, -18, 7], [-216, -42, 4], [-198, -46, 3]]) disc(ctx, x, y, r, "rgba(255,236,226,0.8)");
};
const paintPalm = (ctx, height, lean) => {
  const top = [lean, -height];
  for (let i = 0; i < 14; i++) {
    const t = i / 14;
    const x = lean * t * t;
    disc(ctx, x, -height * t, 11 - t * 4, i % 2 ? "#1d0f28" : "#2c1836", height / 24);
  }
  for (const [angle, reach] of [[-2.9, 120], [-2.45, 130], [-1.9, 105], [-1.25, 105], [-0.7, 130], [-0.2, 122], [0.25, 95], [2.9, 92]]) {
    const tip = [top[0] + Math.cos(angle) * reach, top[1] + Math.sin(angle) * reach * 0.6 + 38];
    const middle = [top[0] + Math.cos(angle) * reach * 0.55, top[1] + Math.sin(angle) * reach * 0.8 - 26];
    line(ctx, "#1d0f28", 4, () => {
      for (let i = 1; i < 15; i++) {
        const t = i / 15;
        const x = (1 - t) ** 2 * top[0] + 2 * t * (1 - t) * middle[0] + t * t * tip[0];
        const y = (1 - t) ** 2 * top[1] + 2 * t * (1 - t) * middle[1] + t * t * tip[1];
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * 10 - 4, y + 34 * Math.sin(t * 2.7) + 6);
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(angle) * 14 + 4, y - 9 * (1 - t));
      }
    });
    curve(ctx, "#2c1836", 5, top, middle, tip);
  }
  for (const [x, y] of [[-8, 8], [8, 10], [0, 17]]) disc(ctx, top[0] + x, top[1] + y, 9, "#5a2a2a");
};
const surfboard = (ctx, x, y, length, turn, color, stripe) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  disc(ctx, 0, -length / 2, length * 0.13, color, length / 2);
  line(ctx, stripe, length * 0.035, () => {
    ctx.moveTo(0, -length * 0.94);
    ctx.lineTo(0, -length * 0.06);
  });
  disc(ctx, 0, -length * 0.66, length * 0.07, stripe);
  ctx.restore();
};
const paintHut = (ctx) => {
  for (const x of [-84, 80]) box(ctx, x, -104, 9, 112, "#2c1836");
  box(ctx, -98, -46, 196, 12, "#7a3f3a", 4);
  for (const [x, color] of [[-70, "#ff6f61"], [-40, "#ffd166"], [38, "#4ecdc4"], [66, "#ff9f5a"]]) box(ctx, x, -62, 9, 16, color, 3);
  poly(ctx, [[-124, -96], [-58, -168], [58, -168], [124, -96]], "#5a3034");
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 16; i++) {
      const spread = 60 + row * 25;
      const x = -spread + (i * spread * 2) / 15;
      curve(ctx, row % 2 ? "#a5634a" : "#c98256", 5, [x * 0.8, -166 + row * 24], [x, -150 + row * 24], [x * 1.1, -132 + row * 24]);
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = -96 + i * 24;
    const y = -88 + Math.sin((i / 8) * Math.PI) * 12;
    glow(ctx, x, y, 18, "255,214,120", 0.7);
    disc(ctx, x, y, 4, "#fff0b8");
  }
};
const paintBeach = (ctx, W, H) => {
  const u = unitOf(W, H);
  const wide = wideOf(W, H);
  const random = seeded(77);
  const horizon = H * 0.6;
  box(ctx, 0, 0, W, H, fade(ctx, 0, horizon, [[0, "#2a1a5e"], [0.35, "#7b2a78"], [0.62, "#dd4f63"], [0.84, "#ff9350"], [1, "#ffd27c"]]));
  for (let i = 0; i < 46; i++) disc(ctx, random() * W, random() * H * 0.24, (0.7 + random() * 1.3) * u, "rgba(255,240,220,0.7)");
  const sunX = W * (wide ? 0.25 : 0.27);
  glow(ctx, sunX, horizon, 300 * u, "255,226,140", 0.75);
  disc(ctx, sunX, horizon - 14 * u, 62 * u, "#fff0b0");
  for (const [x, y, w, tone] of [[0.1, 0.2, 190, 0.5], [0.44, 0.44, 150, 0.35], [0.74, 0.27, 230, 0.5], [0.9, 0.45, 170, 0.45], [0.06, 0.46, 120, 0.4]]) {
    for (let i = 0; i < 4; i++) box(ctx, x * W - (w / 2) * u + i * 24 * u, (y * H) + i * 7 * u, (w - i * 34) * u, 6 * u, `rgba(255,${150 + i * 22},130,${tone})`, 3 * u);
  }

  // The sea, with the road of light the sun leaves on it
  const shore = H * 0.83;
  box(ctx, 0, horizon, W, H - horizon, fade(ctx, horizon, shore, [[0, "#e0705c"], [0.25, "#a5426c"], [0.7, "#4d2a6c"], [1, "#35235c"]]));
  for (let i = 0; i < 34; i++) {
    const t = i / 34;
    const y = horizon + (shore - horizon) * t + 2 * u;
    const w = (30 + t * 120) * u * (0.6 + random() * 0.6);
    box(ctx, sunX - w / 2 + (random() - 0.5) * 34 * u, y, w, (1.6 + t * 2.4) * u, `rgba(255,${226 - i * 2},150,${0.85 - t * 0.5})`, 2 * u);
  }
  for (let i = 0; i < 70; i++) {
    const t = random();
    box(ctx, random() * W, horizon + (shore - horizon) * t, (14 + 46 * t) * u, (1 + 1.6 * t) * u, "rgba(255,190,170,0.28)", 2 * u);
  }
  at(ctx, W * (wide ? 0.79 : 0.72), horizon + 42 * u, u * (wide ? 1 : 0.62), () => paintRocks(ctx));

  // Waves that end on dark volcanic sand
  const sand = (lift) => () => {
    ctx.moveTo(0, shore + 30 * u - lift);
    ctx.bezierCurveTo(W * 0.28, shore + 64 * u - lift, W * 0.6, shore - 4 * u - lift, W, shore + 6 * u - lift);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
  };
  area(ctx, "rgba(255,232,220,0.9)", sand(34 * u));
  area(ctx, "#6a3a78", sand(28 * u));
  area(ctx, "rgba(255,240,228,0.95)", sand(12 * u));
  area(ctx, "#b5626a", sand(7 * u));
  area(ctx, fade(ctx, shore, H, [[0, "#5b3350"], [1, "#291838"]]), sand(-10 * u));
  for (let i = 0; i < 130; i++) disc(ctx, random() * W, shore + 60 * u + random() * (H - shore), (0.8 + random() * 2) * u, random() > 0.5 ? "rgba(255,200,170,0.25)" : "rgba(20,8,30,0.4)");
  for (let i = 0; i < 9; i++) disc(ctx, W * (wide ? 0.3 : 0.24) + i * 15 * u, H - (44 - i * 4 + (i % 2) * 7) * u, 4.4 * u, "rgba(22,10,34,0.55)", 2.4 * u, 0.5);

  const s = u * (wide ? 1 : 0.72);
  at(ctx, W * 0.045, H + 6 * u, s, () => paintPalm(ctx, 400, 78));
  at(ctx, W * (wide ? 0.0 : -0.02), H + 10 * u, s * 0.8, () => paintPalm(ctx, 300, 34));
  surfboard(ctx, W * (wide ? 0.155 : 0.2), H - 26 * u, 170 * s, -0.12, "#ffd166", "#e4572e");
  surfboard(ctx, W * (wide ? 0.19 : 0.29), H - 18 * u, 156 * s, 0.1, "#4ecdc4", "#fff4dc");
  at(ctx, W * (wide ? 0.885 : 0.82), H - 14 * u, s, () => paintHut(ctx));
};
// Pelicans, as they pass in a line over the water
const paintPelicans = (ctx, frame) => {
  [[150, 34, 1], [92, 48, 0.86], [40, 30, 0.76]].forEach(([x, y, size], i) => {
    const flap = Math.sin(((frame + i) / 6) * TAU);
    at(ctx, x, y, size, () => {
      for (const side of [-1, 1]) {
        area(ctx, side < 0 ? "#5a4560" : "#3a2544", () => {
          ctx.moveTo(-4, 0);
          ctx.quadraticCurveTo(-16 + side * 10, -flap * 30 - 12, -40 + side * 26, -flap * 34 + 2);
          ctx.quadraticCurveTo(-8 + side * 8, -flap * 12, 12, 2);
        });
      }
      disc(ctx, 0, 3, 19, "#4a3352", 7);
      curve(ctx, "#4a3352", 7, [14, 0], [24, -12], [27, -5]);
      disc(ctx, 28, -7, 6, "#f7e6d0", 5);
      poly(ctx, [[32, -9], [58, -1], [34, 1]], "#ffb04a");
    });
  });
};

// ---- Birthday: a table ready for the party, cut out of coloured paper
const bunting = (ctx, x0, y0, x1, y1, sag, size, colors) => {
  const count = Math.round(Math.hypot(x1 - x0, y1 - y0) / (size * 1.25));
  const point = (t) => [x0 + (x1 - x0) * t, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * ((y0 + y1) / 2 + sag * 2) + t * t * y1];
  line(ctx, "rgba(255,255,255,0.8)", size * 0.07, () => {
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1);
  });
  for (let i = 0; i < count; i++) {
    const [ax, ay] = point((i + 0.12) / count);
    const [bx, by] = point((i + 0.88) / count);
    const color = colors[i % colors.length];
    poly(ctx, [[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + size]], color);
    disc(ctx, (ax + bx) / 2, (ay + by) / 2 + size * 0.34, size * 0.12, "rgba(255,255,255,0.75)");
  }
};
const PARTY = ["#ff5d8f", "#ffd23f", "#3bceac", "#ff8c42", "#5aa9ff", "#c77dff"];
const parcel = (ctx, x, y, w, h, color, ribbon) => {
  box(ctx, x, y - h, w, h, color, 5);
  box(ctx, x + w * 0.62, y - h, w * 0.38, h, "rgba(0,0,0,0.1)", 5);
  box(ctx, x + w * 0.42, y - h, w * 0.16, h, ribbon);
  box(ctx, x - 5, y - h, w + 10, h * 0.2, color, 4);
  box(ctx, x - 5, y - h + h * 0.17, w + 10, 3, "rgba(0,0,0,0.18)");
  box(ctx, x + w * 0.42, y - h, w * 0.16, h * 0.2, ribbon);
  for (const side of [-1, 1]) {
    disc(ctx, x + w / 2 + side * 13, y - h - 9, 14, ribbon, 8, side * -0.5);
    disc(ctx, x + w / 2 + side * 14, y - h - 9, 6, "rgba(0,0,0,0.18)", 3, side * -0.5);
  }
  disc(ctx, x + w / 2, y - h - 5, 6, ribbon);
};
export const paintCake = (ctx) => {
  const tier = (w, h, y, color, cream) => {
    box(ctx, -w / 2, y - h, w, h, color, 8);
    box(ctx, w * 0.18, y - h, w * 0.32, h, "rgba(0,0,0,0.08)", 8);
    const drops = Math.round(w / 22);
    box(ctx, -w / 2 - 3, y - h - 4, w + 6, 14, cream, 7);
    for (let i = 0; i < drops; i++) box(ctx, -w / 2 + (i * w) / drops + 1, y - h, w / drops - 3, 16 + ((i * 7) % 5) * 4, cream, 8);
  };
  disc(ctx, 0, 0, 122, "#fff6fb", 13);
  disc(ctx, 0, -4, 108, "rgba(120,60,140,0.25)", 9);
  tier(190, 66, -4, "#ff7aa8", "#fff4f8");
  for (let i = 0; i < 8; i++) disc(ctx, -84 + i * 24, -20, 6, ["#ffd23f", "#3bceac", "#5aa9ff"][i % 3]);
  tier(134, 58, -70, "#ffd76a", "#ff9ec2");
  tier(84, 48, -128, "#8fe3d0", "#fff4f8");
  for (let i = 0; i < 5; i++) {
    const x = -30 + i * 15;
    box(ctx, x - 3, -210, 6, 32, PARTY[(i * 2) % 6], 3);
    glow(ctx, x, -220, 20, "255,220,120", 0.8);
    disc(ctx, x, -219, 4, "#ffb52e", 8);
    disc(ctx, x, -217, 2, "#fff7d0", 4);
  }
};
const paintBirthday = (ctx, W, H) => {
  const u = unitOf(W, H);
  const wide = wideOf(W, H);
  const random = seeded(11);
  box(ctx, 0, 0, W, H, fade(ctx, 0, H, [[0, "#4b2a9c"], [0.6, "#7d3fc0"], [1, "#b04fc2"]]));
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * TAU;
    const reach = W + H;
    poly(ctx, [[W / 2, H * 0.36], [W / 2 + Math.cos(angle) * reach, H * 0.36 + Math.sin(angle) * reach], [W / 2 + Math.cos(angle + 0.17) * reach, H * 0.36 + Math.sin(angle + 0.17) * reach]], "rgba(255,255,255,0.045)");
  }
  for (let i = 0; i < 90; i++) {
    const x = random() * W;
    const y = random() * H * 0.8;
    at(ctx, x, y, u, () => {
      ctx.rotate(random() * TAU);
      box(ctx, -5, -2, 10, 4, PARTY[i % 6], 1);
    });
  }
  bunting(ctx, -10, 26 * u, W * (wide ? 0.42 : 0.4), 4 * u, 46 * u, 44 * u, PARTY);
  bunting(ctx, W * (wide ? 0.58 : 0.6), 4 * u, W + 10, 26 * u, 46 * u, 44 * u, [...PARTY].reverse());

  const s = u * (wide ? 1 : 0.62);
  const left = [[0.05, 0.36, 50, 0], [0.13, 0.27, 56, 1], [0.2, 0.41, 46, 4], [0.09, 0.5, 44, 2]];
  const right = [[0.95, 0.34, 52, 3], [0.87, 0.27, 50, 5], [0.8, 0.42, 48, 1], [0.92, 0.51, 44, 0]];
  for (const [x, y, r, color] of [...left, ...right]) {
    const px = wide ? x : x < 0.5 ? x * 0.75 : 1 - (1 - x) * 0.75;
    balloon(ctx, px * W, (wide ? y : y * 0.72 + 0.1) * H, r * s, PARTY[color], 230 * s);
  }

  // The table, with its scalloped cloth
  const table = H * 0.83;
  box(ctx, 0, table, W, H - table, fade(ctx, table, H, [[0, "#ffe9f3"], [1, "#ffc4dd"]]));
  const scallops = Math.ceil(W / (64 * u));
  for (let i = 0; i <= scallops; i++) {
    disc(ctx, i * 64 * u, table + 16 * u, 34 * u, i % 2 ? "#ff8fb8" : "#ffb8d4", 28 * u);
    disc(ctx, i * 64 * u, table + 22 * u, 6 * u, "#fff");
  }
  box(ctx, 0, table - 8 * u, W, 20 * u, "#fff7fb");
  at(ctx, W * (wide ? 0.17 : 0.2), table + 4 * u, s * 1.05, () => paintCake(ctx));
  at(ctx, W * (wide ? 0.83 : 0.79), table + 4 * u, s, () => {
    parcel(ctx, -112, 0, 104, 84, "#3bceac", "#fff2a8");
    parcel(ctx, 4, 0, 118, 112, "#5aa9ff", "#ff5d8f");
    parcel(ctx, -78, -106, 78, 58, "#ff8c42", "#fff");
  });
  for (const [x, color] of [[0.272, 0], [0.728, 4]]) {
    if (!wide) continue;
    at(ctx, x * W, table + 2 * u, u, () => {
      poly(ctx, [[-15, -42], [15, -42], [11, 0], [-11, 0]], PARTY[color]);
      box(ctx, -17, -46, 34, 7, "#fff", 3);
      line(ctx, "#fff", 4, () => {
        ctx.moveTo(4, -44);
        ctx.lineTo(13, -76);
      });
    });
  }
};
const paintBalloons = (ctx, frame) => {
  const sway = Math.sin((frame / 6) * TAU) * 5;
  const knot = [92 + sway, 128];
  [[46, 46, 23, 0], [82, 30, 26, 1], [122, 38, 25, 4], [66, 68, 22, 2], [104, 70, 23, 3], [140, 66, 20, 5]].forEach(([x, y, r, color], i) => {
    const drift = Math.sin((frame / 6) * TAU + i) * 3;
    line(ctx, "rgba(255,255,255,0.7)", 1.4, () => {
      ctx.moveTo(x + drift, y + r * 1.2);
      ctx.lineTo(...knot);
    });
    balloon(ctx, x + drift, y, r, PARTY[color]);
  });
  heart(ctx, ...knot, 7, "#ff5d8f");
};

// ---- Baby shower: a soft sky with the clothes of the baby hung out to dry
const cloud = (ctx, x, y, size, color = "#ffffff") => {
  for (const [px, py, r] of [[-54, 4, 26], [-24, -12, 34], [16, -20, 40], [52, 0, 28]]) disc(ctx, x + px * size, y + py * size, r * size, color);
  box(ctx, x - 76 * size, y, 152 * size, 30 * size, color, 15 * size);
};
const face = (ctx, x, y, size, ink = "#5b4a6e") => {
  for (const side of [-1, 1]) {
    disc(ctx, x + side * size * 0.42, y, size * 0.1, ink, size * 0.13);
    disc(ctx, x + side * size * 0.66, y + size * 0.26, size * 0.15, "rgba(255,120,150,0.5)", size * 0.1);
  }
  curve(ctx, ink, size * 0.07, [x - size * 0.16, y + size * 0.2], [x, y + size * 0.4], [x + size * 0.16, y + size * 0.2]);
};
const CLOTHES = [
  (ctx, color) => {
    // Bodysuit
    poly(ctx, [[-20, 0], [20, 0], [40, 16], [29, 32], [21, 25], [21, 50], [8, 66], [-8, 66], [-21, 50], [-21, 25], [-29, 32], [-40, 16]], color);
    disc(ctx, 0, 0, 10, "rgba(80,60,110,0.25)", 6);
    heart(ctx, 0, 30, 8, "#fff");
  },
  (ctx, color) => {
    // Sock
    area(ctx, color, () => {
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.lineTo(9, 26);
      ctx.quadraticCurveTo(30, 30, 24, 44);
      ctx.lineTo(-4, 44);
      ctx.quadraticCurveTo(-11, 40, -9, 0);
    });
    box(ctx, -11, 0, 22, 8, "#fff", 3);
  },
  (ctx, color) => {
    // Bib
    disc(ctx, 0, 30, 24, color, 26);
    disc(ctx, 0, 8, 11, "#bfe4f5", 10);
    star(ctx, 0, 36, 10, "#fff");
  },
  (ctx, color) => {
    // Little hat
    disc(ctx, 0, 30, 25, color, 28);
    box(ctx, -28, 32, 56, 15, "#fff", 7);
    box(ctx, -28, 47, 56, 14, "#fff", 7);
    disc(ctx, 0, 3, 8, "#fff");
  },
];
const paintBear = (ctx) => {
  const fur = "#c98f5e";
  const light = "#f0cfa4";
  for (const side of [-1, 1]) {
    disc(ctx, side * 44, -20, 25, fur, 22);
    disc(ctx, side * 47, -18, 14, light, 13);
    disc(ctx, side * 48, -72, 14, fur, 27, side * -0.7);
    disc(ctx, side * 32, -152, 17, fur);
    disc(ctx, side * 32, -152, 9, light);
  }
  disc(ctx, 0, -54, 46, fur, 52);
  disc(ctx, 0, -48, 28, light, 34);
  disc(ctx, 0, -122, 44, fur, 39);
  disc(ctx, 0, -110, 20, light, 15);
  disc(ctx, 0, -118, 7, "#5b3a2e", 5);
  face(ctx, 0, -126, 34, "#5b3a2e");
  for (const side of [-1, 1]) poly(ctx, [[0, -86], [side * 26, -98], [side * 26, -72]], "#ff8fb0");
  disc(ctx, 0, -86, 7, "#ff6f98");
};
const paintBlocks = (ctx) => {
  const block = (x, y, color, draw) => {
    box(ctx, x, y - 54, 54, 54, color, 7);
    box(ctx, x + 6, y - 48, 42, 42, "rgba(255,255,255,0.9)", 5);
    draw(x + 27, y - 27);
  };
  block(-60, 0, "#ff9fb8", (x, y) => heart(ctx, x, y, 12, "#ff6f98"));
  block(0, 0, "#8fd0f0", (x, y) => star(ctx, x, y, 17, "#ffc23d"));
  block(-30, -56, "#b9e3a0", (x, y) => {
    disc(ctx, x, y, 14, "#b79bea");
    disc(ctx, x + 7, y - 5, 12, "#ffffff");
  });
};
const paintPram = (ctx) => {
  for (const x of [-38, 40]) {
    disc(ctx, x, -18, 19, "#6b5b95");
    disc(ctx, x, -18, 12, "#fff6ea");
    disc(ctx, x, -18, 4, "#6b5b95");
  }
  curve(ctx, "#6b5b95", 6, [-54, -34], [0, -20], [56, -34]);
  area(ctx, "#ff9fb8", () => {
    ctx.moveTo(-68, -92);
    ctx.lineTo(70, -92);
    ctx.bezierCurveTo(66, -34, 30, -30, 0, -30);
    ctx.bezierCurveTo(-30, -30, -62, -34, -68, -92);
  });
  area(ctx, "#ffc6d6", () => {
    ctx.moveTo(4, -92);
    ctx.lineTo(70, -92);
    ctx.arc(4, -92, 66, 0, -Math.PI / 2, true);
    ctx.closePath();
  });
  for (const angle of [-0.45, -0.95]) line(ctx, "#ff9fb8", 4, () => {
    ctx.moveTo(4, -92);
    ctx.lineTo(4 + Math.cos(angle) * 66, -92 + Math.sin(angle) * 66);
  });
  box(ctx, -72, -98, 146, 12, "#fff", 6);
  curve(ctx, "#6b5b95", 6, [-66, -88], [-92, -98], [-96, -124]);
};
const paintNursery = (ctx, W, H) => {
  const u = unitOf(W, H);
  const wide = wideOf(W, H);
  const random = seeded(23);
  box(ctx, 0, 0, W, H, fade(ctx, 0, H, [[0, "#6fb4e0"], [0.5, "#a7d3ec"], [0.82, "#f7cfdc"]]));
  for (let i = 0; i < 40; i++) star(ctx, random() * W, random() * H * 0.62, (2 + random() * 4) * u, "rgba(255,255,255,0.7)", random());
  const s = u * (wide ? 1 : 0.66);
  const moonX = W * (wide ? 0.12 : 0.15);
  const moonY = H * (wide ? 0.42 : 0.33);
  glow(ctx, moonX, moonY, 130 * s, "255,248,214", 0.8);
  disc(ctx, moonX, moonY, 62 * s, "#fff3c4");
  disc(ctx, moonX + 22 * s, moonY - 20 * s, 9 * s, "#f7e2a0");
  disc(ctx, moonX - 34 * s, moonY - 26 * s, 6 * s, "#f7e2a0");
  face(ctx, moonX, moonY, 46 * s);
  for (const [x, y, k] of [[0.17, 0.52, 0.8], [0.86, 0.42, 1.05], [0.95, 0.56, 0.75], [0.72, 0.6, 0.6], [0.3, 0.64, 0.6], [0.02, 0.62, 0.9]]) cloud(ctx, x * W, y * H, k * s, "rgba(255,255,255,0.92)");

  // The clothesline leaves the middle free for what hangs from the top
  const ropeAt = (t) => H * (wide ? 0.07 : 0.05) + Math.sin(t * Math.PI) * 26 * u;
  line(ctx, "#fff", 3 * u, () => {
    for (let i = 0; i <= 40; i++) ctx.lineTo((i / 40) * W, ropeAt(i / 40));
  });
  const spots = wide ? [0.05, 0.12, 0.18, 0.25, 0.32, 0.68, 0.75, 0.82, 0.88, 0.95] : [0.08, 0.21, 0.79, 0.92];
  const tones = ["#ff9fb8", "#fff0a8", "#b9e3a0", "#c7b3f2", "#ffbf8f"];
  spots.forEach((t, i) => at(ctx, t * W, ropeAt(t), s * 1.05, () => {
    CLOTHES[i % 4](ctx, tones[i % 5]);
    for (const x of i % 4 === 1 ? [0] : [-12, 12]) box(ctx, x - 3, -8, 6, 16, "#e0a86a", 2);
  }));

  // Hills like blankets, with seams
  const hill = (x, y, rx, ry, color, dotsColor) => {
    disc(ctx, x * W, y * H, rx * W, color, ry * H);
    for (let i = 0; i < 26; i++) {
      const angle = Math.PI + (i / 25) * Math.PI;
      disc(ctx, x * W + Math.cos(angle) * rx * W * 0.93, y * H + Math.sin(angle) * ry * H * 0.88, 3 * u, dotsColor);
    }
  };
  hill(0.5, 1.12, 0.6, 0.3, "#f3e3b8", "#fff");
  hill(0.1, 1.1, 0.42, 0.32, "#bfe5c0", "#fff");
  hill(0.92, 1.1, 0.42, 0.3, "#cdbff0", "#fff");
  at(ctx, W * (wide ? 0.13 : 0.17), H * 0.95, s * 1.15, () => paintBear(ctx));
  if (wide) at(ctx, W * 0.26, H * 0.96, s, () => paintBlocks(ctx));
  at(ctx, W * (wide ? 0.87 : 0.82), H * 0.95, s * 1.2, () => paintPram(ctx));
  if (wide) at(ctx, W * 0.74, H * 0.97, s * 0.7, () => paintDuck(ctx));
};
const paintDuck = (ctx) => {
  disc(ctx, 0, -30, 52, "#ffd447", 32);
  poly(ctx, [[-44, -44], [-72, -66], [-38, -22]], "#ffd447");
  disc(ctx, 30, -76, 29, "#ffd447");
  disc(ctx, -6, -32, 25, "#ffc01f", 15, -0.2);
  poly(ctx, [[54, -82], [82, -72], [54, -64]], "#ff8c42");
  disc(ctx, 38, -84, 5, "#4b3a5e");
  disc(ctx, 39.5, -86, 1.8, "#fff");
};
const paintStork = (ctx, frame) => {
  const flap = Math.sin((frame / 6) * TAU);
  const wing = (color, shift) => area(ctx, color, () => {
    ctx.moveTo(66 + shift, 58);
    ctx.quadraticCurveTo(50 + shift, 40 - flap * 46, 14 + shift, 44 - flap * 44);
    ctx.quadraticCurveTo(46 + shift, 60, 104 + shift, 62);
  });
  wing("#d7dff0", 14);
  line(ctx, "#ff7a4a", 4, () => {
    ctx.moveTo(52, 70);
    ctx.lineTo(12, 80);
    ctx.moveTo(54, 74);
    ctx.lineTo(16, 88);
  });
  disc(ctx, 80, 66, 40, "#ffffff", 17, 0.08);
  poly(ctx, [[46, 58], [22, 62], [46, 74]], "#3a3550");
  curve(ctx, "#ffffff", 13, [112, 62], [134, 58], [142, 42]);
  disc(ctx, 146, 38, 12, "#ffffff", 11);
  poly(ctx, [[154, 34], [196, 44], [154, 44]], "#ff7a4a");
  disc(ctx, 149, 35, 2.4, "#3a3550");
  wing("#ffffff", 0);
  const swing = Math.sin((frame / 6) * TAU) * 4;
  poly(ctx, [[178, 42], [188, 42], [196 + swing, 74], [166 + swing, 74]], "#a9d8f5");
  disc(ctx, 181 + swing, 88, 23, "#a9d8f5", 19);
  disc(ctx, 181 + swing, 84, 10, "#ffd9b8", 9);
  face(ctx, 181 + swing, 83, 9);
};

// ---- Wedding or anniversary: a garden at dusk, lit by strings of bulbs
const bloom = (ctx, x, y, r, color, heartColor = "#ffe9a8") => {
  for (let i = 0; i < 6; i++) disc(ctx, x + Math.cos((i * TAU) / 6) * r * 0.62, y + Math.sin((i * TAU) / 6) * r * 0.62, r * 0.52, color);
  disc(ctx, x, y, r * 0.5, "rgba(255,255,255,0.35)");
  disc(ctx, x, y, r * 0.3, heartColor);
};
const ROSES = ["#fff5f0", "#ffc9d2", "#f28ca4", "#fff5f0", "#ffb59e"];
const garland = (ctx, random, x, y, w, h, count, size) => {
  for (let i = 0; i < count; i++) disc(ctx, x + (random() - 0.5) * w * 1.15, y + (random() - 0.5) * h * 1.15, size * 0.95, i % 2 ? "#3f7a5a" : "#5d9a6c", size * 0.45, random() * 3);
  for (let i = 0; i < count; i++) bloom(ctx, x + (random() - 0.5) * w, y + (random() - 0.5) * h, size * (0.6 + random() * 0.6), ROSES[i % 5]);
};
const paintGarden = (ctx, W, H) => {
  const u = unitOf(W, H);
  const wide = wideOf(W, H);
  const random = seeded(41);
  box(ctx, 0, 0, W, H, fade(ctx, 0, H * 0.8, [[0, "#1c2752"], [0.45, "#4b3f7c"], [0.8, "#a5628c"], [1, "#eaa18c"]]));
  for (let i = 0; i < 80; i++) disc(ctx, random() * W, random() * H * 0.5, (0.6 + random() * 1.5) * u, "rgba(255,248,230,0.8)");
  for (const [y, color, phase] of [[0.66, "#5c4a80", 0], [0.72, "#473c70", 2], [0.78, "#33365f", 4]]) {
    area(ctx, color, () => {
      ctx.moveTo(0, H);
      for (let i = 0; i <= 30; i++) ctx.lineTo((i / 30) * W, y * H - (Math.sin(i * 0.42 + phase) + Math.sin(i * 0.17 + phase)) * 22 * u);
      ctx.lineTo(W, H);
    });
  }
  box(ctx, 0, H * 0.82, W, H * 0.18, fade(ctx, H * 0.82, H, [[0, "#2f5a4c"], [1, "#173a36"]]));
  for (let i = 0; i < 160; i++) {
    const x = random() * W;
    const y = H * (0.83 + random() * 0.17);
    line(ctx, i % 2 ? "#3f7a5a" : "#224c42", 2 * u, () => {
      ctx.moveTo(x, y);
      ctx.lineTo(x + (random() - 0.5) * 8 * u, y - (8 + random() * 10) * u);
    });
  }
  // The aisle
  poly(ctx, [[W * 0.5 - 60 * u, H * 0.82], [W * 0.5 + 60 * u, H * 0.82], [W * 0.5 + 210 * u, H], [W * 0.5 - 210 * u, H]], "#f5e6e4");
  for (let i = 0; i < 90; i++) {
    const t = random();
    const half = (60 + 150 * t) * u;
    disc(ctx, W * 0.5 + (random() - 0.5) * 2.1 * half, H * (0.825 + t * 0.17), 5 * u, ROSES[1 + (i % 2)], 3 * u, random() * 3);
  }
  // Bulbs
  const swag = (x0, y0, x1, y1, sag) => {
    curve(ctx, "#2a2140", 2.5 * u, [x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + sag * 2], [x1, y1]);
    const count = Math.round(Math.abs(x1 - x0) / (46 * u));
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const x = x0 + (x1 - x0) * t;
      const y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * ((y0 + y1) / 2 + sag * 2) + t * t * y1 + 8 * u;
      glow(ctx, x, y, 26 * u, "255,206,120", 0.75);
      disc(ctx, x, y, 5 * u, "#fff1c2", 6.5 * u);
    }
  };
  swag(-10, H * 0.02, W * 0.4, 0, 52 * u);
  swag(W * 0.6, 0, W + 10, H * 0.02, 52 * u);
  swag(-10, H * 0.14, W * 0.3, 0, 40 * u);
  swag(W * 0.7, 0, W + 10, H * 0.14, 40 * u);

  const s = u * (wide ? 1 : 0.6);
  for (const side of [-1, 1]) {
    // A column with a draped cloth and flowers
    at(ctx, W * (0.5 + side * (wide ? 0.385 : 0.4)), H * 0.9, s, () => {
      box(ctx, -30, -20, 60, 24, "#f3e2df", 4);
      box(ctx, -20, -330, 40, 312, fade(ctx, -330, 0, [[0, "#fff3ee"], [1, "#d9b8c0"]]));
      for (const x of [-10, 0, 10]) box(ctx, x - 1.5, -326, 3, 304, "rgba(140,90,120,0.25)");
      box(ctx, -32, -348, 64, 22, "#fff3ee", 4);
      area(ctx, "rgba(255,244,240,0.92)", () => {
        ctx.moveTo(-30, -346);
        ctx.bezierCurveTo(-110, -300, -96, -160, -70, -10);
        ctx.lineTo(-34, -10);
        ctx.bezierCurveTo(-62, -140, -44, -250, 20, -320);
      });
      curve(ctx, "rgba(180,120,140,0.5)", 3, [-40, -322], [-90, -240], [-56, -14]);
      garland(ctx, random, 0, -352, 116, 60, 20, 18);
      garland(ctx, random, -38, -236, 44, 60, 8, 13);
      garland(ctx, random, 4, 0, 100, 26, 12, 14);
    }, -side);
    // Chairs for the guests
    if (wide) for (const [dx, y, k] of [[0.245, 0.925, 0.86], [0.3, 0.985, 1.05]]) at(ctx, W * (0.5 + side * dx), H * y, s * k, () => {
      for (const x of [-22, 20]) box(ctx, x, -34, 5, 36, "#d9a95e");
      box(ctx, -27, -42, 56, 10, "#fff5f0", 4);
      box(ctx, 20, -102, 6, 64, "#d9a95e");
      box(ctx, -22, -102, 6, 64, "#d9a95e");
      box(ctx, -24, -104, 52, 12, "#f0c77e", 5);
      box(ctx, -18, -78, 40, 6, "#d9a95e");
      bloom(ctx, 2, -98, 12, "#f28ca4");
    }, side);
    // A lantern by the aisle
    at(ctx, W * 0.5 + side * (wide ? 200 : 150) * u, H * 0.89, s, () => {
      glow(ctx, 0, -26, 78, "255,196,110", 0.65);
      box(ctx, -17, -54, 34, 52, "#2a2140", 4);
      box(ctx, -12, -48, 24, 40, "#ffd98a", 2);
      disc(ctx, 0, -22, 5, "#fff7df", 12);
      poly(ctx, [[-21, -54], [21, -54], [0, -74]], "#2a2140");
    });
  }
};

// ---- Work event: the office the afternoon everybody stops working
const paintOffice = (ctx, W, H) => {
  const u = unitOf(W, H);
  const wide = wideOf(W, H);
  const random = seeded(63);
  box(ctx, 0, 0, W, H, fade(ctx, 0, H, [[0, "#1f4e79"], [1, "#2a6f97"]]));
  // Windows over the city
  const top = H * 0.05;
  const bottom = H * 0.66;
  const panes = wide ? 5 : 3;
  const gap = 16 * u;
  const width = (W - gap * (panes + 1)) / panes;
  box(ctx, 0, top - gap, W, bottom - top + gap * 2, "#e9eef3");
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < panes; i++) ctx.rect(gap + i * (width + gap), top, width, bottom - top);
  ctx.clip();
  box(ctx, 0, top, W, bottom - top, fade(ctx, top, bottom, [[0, "#3a5fa8"], [0.5, "#8a6cb0"], [0.8, "#f08f7a"], [1, "#ffc78a"]]));
  // The volcano behind the city
  poly(ctx, [[W * 0.02, bottom], [W * 0.22, H * 0.44], [W * 0.27, H * 0.42], [W * 0.32, H * 0.45], [W * 0.58, bottom]], "#6a5590");
  poly(ctx, [[W * 0.5, bottom], [W * 0.74, H * 0.5], [W * 0.8, H * 0.51], [W, H * 0.6], [W, bottom]], "#5a4a86");
  for (let row = 0; row < 2; row++) {
    for (let x = -20 * u; x < W; ) {
      const w = (44 + random() * 46) * u;
      const h = (60 + random() * 110) * u * (row ? 0.75 : 1);
      box(ctx, x, bottom - h, w, h, row ? "#2b2f5e" : "#443f78");
      for (let wy = bottom - h + 10 * u; wy < bottom - 8 * u; wy += 15 * u) for (let wx = x + 8 * u; wx < x + w - 10 * u; wx += 13 * u) if (random() > 0.45) box(ctx, wx, wy, 6 * u, 8 * u, random() > 0.3 ? "#ffd98a" : "#9fd8ff");
      x += w + 5 * u;
    }
  }
  ctx.restore();
  for (let i = 0; i < panes; i++) poly(ctx, [[gap + i * (width + gap) + width * 0.1, bottom], [gap + i * (width + gap) + width * 0.5, top], [gap + i * (width + gap) + width * 0.72, top], [gap + i * (width + gap) + width * 0.32, bottom]], "rgba(255,255,255,0.07)");
  // Paper chain, because today there is a party
  const chain = ["#ff6f61", "#ffd166", "#4ecdc4", "#f7f7ff", "#ff9f5a"];
  for (const [from, to] of [[0, 0.41], [0.59, 1]]) {
    const count = Math.round(((to - from) * W) / (24 * u));
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = (from + (to - from) * t) * W;
      const y = 12 * u + Math.abs(Math.sin(t * Math.PI * 2)) * 42 * u;
      line(ctx, chain[i % 5], 6 * u, () => ctx.ellipse(x, y, 13 * u, 9 * u, i % 2 ? 0.5 : -0.3, 0, TAU));
    }
  }
  const s = u * (wide ? 1 : 0.62);
  // The desk
  const desk = H * 0.84;
  box(ctx, 0, desk, W, H - desk, fade(ctx, desk, H, [[0, "#a9693f"], [1, "#6e3f2a"]]));
  box(ctx, 0, desk - 14 * u, W, 26 * u, "#d08f58");
  box(ctx, 0, desk + 10 * u, W, 5 * u, "rgba(60,25,20,0.35)");
  // Left: computer, with a chart that only goes up
  at(ctx, W * (wide ? 0.17 : 0.24), desk - 6 * u, s, () => {
    box(ctx, -18, -34, 36, 34, "#b9c4cf");
    box(ctx, -56, -8, 112, 10, "#dfe6ec", 5);
    box(ctx, -124, -186, 248, 156, "#22303f", 10);
    box(ctx, -114, -176, 228, 134, "#f4f9fc", 4);
    [30, 46, 40, 66, 84, 104].forEach((h, i) => box(ctx, -98 + i * 34, -50 - h, 22, h, chain[(i + 1) % 5], 3));
    line(ctx, "#ff6f61", 5, () => {
      [[-90, -92], [-54, -106], [-20, -100], [14, -126], [48, -142], [84, -166]].forEach(([x, y]) => ctx.lineTo(x, y));
    });
    // Party hat on the screen
    poly(ctx, [[66, -184], [112, -184], [92, -246]], "#ffd166");
    poly(ctx, [[72, -202], [107, -202], [102, -217], [77, -217]], "#ff6f61");
    disc(ctx, 92, -248, 9, "#4ecdc4");
  });
  // Notes on the glass
  for (const [x, y, color, turn] of [[0.035, 0.36, "#ffe27a", -0.1], [0.075, 0.45, "#ff9fb8", 0.08], [0.03, 0.53, "#a9e5b5", 0.05]]) at(ctx, x * W + 20 * u, y * H, s, () => {
    ctx.rotate(turn);
    box(ctx, -25, -25, 50, 50, color, 3);
    for (const dy of [-10, 0, 10]) box(ctx, -16, dy - 2, dy === 10 ? 20 : 32, 3, "rgba(60,50,80,0.45)");
  });
  // Right: plant, mug and the pastry box
  at(ctx, W * (wide ? 0.93 : 0.9), desk - 8 * u, s, () => {
    for (const [angle, reach] of [[-2.7, 96], [-2.2, 130], [-1.75, 152], [-1.35, 150], [-0.9, 128], [-0.45, 94]]) {
      const tip = [Math.cos(angle) * reach, -58 + Math.sin(angle) * reach];
      curve(ctx, "#2f7d5b", 5, [0, -54], [tip[0] * 0.35, tip[1] * 0.8 - 14], tip);
      disc(ctx, tip[0], tip[1], 34, "#3fa777", 15, angle + 0.25);
      curve(ctx, "#8fd6a8", 2.5, [tip[0] - Math.cos(angle) * 26, tip[1] - Math.sin(angle) * 26], [tip[0], tip[1]], [tip[0] + Math.cos(angle) * 22, tip[1] + Math.sin(angle) * 22]);
    }
    poly(ctx, [[-38, -60], [38, -60], [28, 0], [-28, 0]], "#ff7f5c");
    box(ctx, -43, -68, 86, 15, "#ff9a7a", 5);
  });
  at(ctx, W * (wide ? 0.79 : 0.7), desk - 8 * u, s, () => {
    box(ctx, -66, -30, 132, 30, "#f7c6d4", 5);
    box(ctx, -66, -30, 132, 9, "#ffe0ea", 4);
    poly(ctx, [[-66, -30], [66, -30], [54, -84], [-54, -84]], "#fbdce5");
    [["#ff8fb0", -40], ["#8b5a3c", 0], ["#ffd166", 40]].forEach(([color, x], i) => {
      disc(ctx, x, -36, 23, "#e0a35e", 15);
      disc(ctx, x, -40, 21, color, 12);
      disc(ctx, x, -41, 7, "#7a4a30", 4);
      for (let j = 0; j < 7; j++) box(ctx, x - 16 + j * 5, -46 + ((j * 5 + i) % 9), 5, 2, chain[(i + j) % 5]);
    });
  });
  if (wide) at(ctx, W * 0.315, desk - 8 * u, s, () => {
    line(ctx, "#ffffff", 9, () => ctx.arc(28, -28, 15, -1.4, 1.4));
    box(ctx, -26, -54, 54, 54, "#ffffff", 8);
    heart(ctx, 1, -28, 11, "#ff6f61");
    disc(ctx, 1, -53, 24, "#6b3f2a", 6);
    for (const x of [-9, 9]) curve(ctx, "rgba(255,255,255,0.55)", 4, [x, -64], [x + 12, -80], [x, -96]);
  });
};
const paintPlane = (ctx, frame) => {
  const tilt = Math.sin((frame / 4) * TAU) * 0.08;
  for (let i = 0; i < 7; i++) disc(ctx, 8 + i * 13, 72 + Math.sin(i * 0.9 + frame) * 8, 2.6, "rgba(255,255,255,0.75)");
  ctx.translate(140, 56);
  ctx.rotate(tilt);
  poly(ctx, [[62, -8], [-46, -44], [-22, -4]], "#ffffff");
  poly(ctx, [[62, -8], [-22, -4], [-30, 34]], "#cfdcec");
  poly(ctx, [[62, -8], [-22, -4], [-8, 14]], "#9fb4cf");
  poly(ctx, [[62, -8], [-60, 14], [-22, -4]], "#eaf1f8");
};

// ---- Graduation: drawn with chalk on the blackboard of the last day of class
const chalk = (ctx, color, width, path) => {
  line(ctx, color, width, path);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.translate(width * 0.5, -width * 0.35);
  line(ctx, color, width * 0.6, path);
  ctx.restore();
};
const WHITE = "rgba(245,248,240,0.88)";
const YELLOW = "rgba(255,222,120,0.9)";
const PINK = "rgba(255,160,180,0.88)";
const BLUE = "rgba(150,210,245,0.88)";
const chalkCap = (ctx) => {
  chalk(ctx, WHITE, 5, () => {
    ctx.moveTo(0, -46);
    ctx.lineTo(84, -14);
    ctx.lineTo(0, 18);
    ctx.lineTo(-84, -14);
    ctx.closePath();
    ctx.moveTo(-46, 4);
    ctx.lineTo(-46, 40);
    ctx.quadraticCurveTo(0, 66, 46, 40);
    ctx.lineTo(46, 4);
  });
  chalk(ctx, YELLOW, 5, () => {
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(52, 2, 66, 20);
    ctx.lineTo(66, 48);
    for (const x of [-9, 0, 9]) {
      ctx.moveTo(66, 48);
      ctx.lineTo(66 + x, 72);
    }
  });
};
const chalkScroll = (ctx) => {
  chalk(ctx, WHITE, 5, () => {
    ctx.moveTo(-70, -26);
    ctx.lineTo(56, -26);
    ctx.moveTo(-70, 26);
    ctx.lineTo(56, 26);
    ctx.ellipse(56, 0, 12, 26, 0, Math.PI / 2, -Math.PI / 2, true);
    ctx.moveTo(-58, 0);
    ctx.ellipse(-70, 0, 12, 26, 0, 0, TAU);
    ctx.moveTo(-64, 0);
    ctx.ellipse(-70, 0, 6, 13, 0, 0, TAU);
  });
  chalk(ctx, PINK, 6, () => {
    ctx.moveTo(-8, -26);
    ctx.quadraticCurveTo(4, 0, -8, 26);
    ctx.moveTo(10, 0);
    ctx.arc(0, 0, 10, 0, TAU);
    ctx.moveTo(-6, 8);
    ctx.lineTo(-18, 50);
    ctx.moveTo(6, 8);
    ctx.lineTo(16, 48);
  });
};
const chalkAtom = (ctx) => {
  for (const [turn, color] of [[0, BLUE], [1.05, PINK], [2.1, YELLOW]]) chalk(ctx, color, 4, () => ctx.ellipse(0, 0, 56, 20, turn, 0, TAU));
  disc(ctx, 0, 0, 8, WHITE);
};
const chalkBulb = (ctx) => {
  chalk(ctx, YELLOW, 5, () => {
    ctx.arc(0, -18, 34, 2.3, 0.84);
    ctx.lineTo(16, 30);
    ctx.lineTo(-16, 30);
    ctx.closePath();
    ctx.moveTo(-13, 40);
    ctx.lineTo(13, 40);
    ctx.moveTo(-12, -14);
    ctx.lineTo(-5, 4);
    ctx.lineTo(0, -14);
    ctx.lineTo(5, 4);
    ctx.lineTo(12, -14);
  });
  chalk(ctx, WHITE, 4, () => {
    for (let i = 0; i < 7; i++) {
      const angle = Math.PI + (i / 6) * Math.PI;
      ctx.moveTo(Math.cos(angle) * 48, -18 + Math.sin(angle) * 48);
      ctx.lineTo(Math.cos(angle) * 62, -18 + Math.sin(angle) * 62);
    }
  });
};
const chalkStar = (ctx, x, y, r, color) =>
  chalk(ctx, color, r * 0.16, () => {
    for (let i = 0; i <= 5; i++) {
      const angle = -Math.PI / 2 + (i * 2 * TAU) / 5;
      ctx[i ? "lineTo" : "moveTo"](x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    }
  });
const paintBoard = (ctx, W, H) => {
  const u = unitOf(W, H);
  const wide = wideOf(W, H);
  const random = seeded(19);
  const frame = 22 * u;
  const ledge = H * 0.86;
  box(ctx, 0, 0, W, H, "#8a5a36");
  box(ctx, frame, frame, W - frame * 2, ledge - frame, fade(ctx, 0, ledge, [[0, "#1d4b40"], [1, "#24584a"]]));
  // Clouds of old chalk
  for (let i = 0; i < 26; i++) glow(ctx, frame + random() * (W - frame * 2), frame + random() * (ledge - frame * 2), (60 + random() * 130) * u, "210,235,220", 0.06);
  for (let i = 0; i < 16; i++) curve(ctx, "rgba(225,240,230,0.045)", (22 + random() * 26) * u, [random() * W, random() * ledge], [random() * W, random() * ledge], [random() * W, random() * ledge]);
  const s = u * (wide ? 1 : 0.6);
  const place = (x, y, k, paint, turn = 0) => at(ctx, x * W, y * H, s * k, () => {
    ctx.rotate(turn);
    paint(ctx);
  });
  if (wide) {
    place(0.13, 0.22, 1.25, chalkCap, -0.12);
    place(0.86, 0.23, 1.2, chalkScroll, 0.16);
    place(0.1, 0.52, 1.1, chalkAtom);
    place(0.91, 0.52, 1.15, chalkBulb);
    place(0.24, 0.69, 0.8, chalkScroll, -0.2);
    place(0.76, 0.7, 0.85, chalkCap, 0.12);
  } else {
    place(0.17, 0.1, 1, chalkCap, -0.12);
    place(0.84, 0.1, 0.9, chalkScroll, 0.16);
    place(0.17, 0.72, 1.1, chalkAtom);
    place(0.84, 0.72, 1.1, chalkBulb);
  }
  for (const [x, y, r, color] of [[0.24, 0.12, 15, YELLOW], [0.05, 0.36, 12, PINK], [0.2, 0.4, 18, WHITE], [0.77, 0.12, 13, BLUE], [0.8, 0.42, 17, YELLOW], [0.95, 0.36, 12, WHITE], [0.17, 0.62, 11, BLUE], [0.84, 0.62, 12, PINK], [0.35, 0.78, 13, YELLOW], [0.65, 0.78, 13, WHITE]]) chalkStar(ctx, x * W, y * H, r * u, color);

  // The ledge with real things on it
  box(ctx, 0, ledge, W, H - ledge, fade(ctx, ledge, H, [[0, "#b87f4e"], [1, "#6b4028"]]));
  box(ctx, 0, ledge - 6 * u, W, 16 * u, "#d6a06a");
  for (let i = 0; i < 24; i++) curve(ctx, "rgba(90,50,30,0.25)", 2 * u, [random() * W, ledge + 20 * u + random() * 70 * u], [random() * W, ledge + 40 * u], [random() * W, ledge + 24 * u + random() * 70 * u]);
  at(ctx, W * (wide ? 0.14 : 0.2), ledge, s * 1.05, () => {
    [["#c9473d", 190, 0], ["#2f6fb0", 166, 10], ["#e8b23a", 178, -6], ["#5b8c4a", 140, 6]].forEach(([color, w, dx], i) => {
      const y = -30 * i;
      box(ctx, -w / 2 + dx, y - 29, w, 28, color, 4);
      box(ctx, w / 2 + dx - 10, y - 25, 8, 20, "#fff6e0");
      box(ctx, -w / 2 + dx + 14, y - 29, 9, 28, "rgba(255,255,255,0.55)");
    });
    disc(ctx, 8, -146, 24, "#e0453a", 23);
    disc(ctx, 0, -154, 6, "rgba(255,255,255,0.6)", 9, 0.4);
    curve(ctx, "#5a3420", 5, [8, -166], [8, -178], [14, -182]);
    disc(ctx, 25, -178, 12, "#6aa84f", 6, -0.4);
  });
  at(ctx, W * (wide ? 0.85 : 0.8), ledge, s * 1.05, () => {
    box(ctx, -96, -34, 92, 34, "#4a4a5e", 5);
    box(ctx, -96, -12, 92, 12, "#d9d9e6", 4);
    [["#ffffff", 18], ["#ffd166", 40], ["#ff9fb8", 62], ["#8fd0f0", 84]].forEach(([color, x], i) => box(ctx, x, -14, 40 - i * 4, 11, color, 5));
  });
};
const paintCaps = (ctx, frame) => {
  [[52, 62, 0.5, 0], [124, 44, 0.66, 2], [186, 74, 0.46, 4]].forEach(([x, y, size, shift]) => {
    const turn = Math.sin(((frame + shift) / 6) * TAU);
    at(ctx, x, y + turn * 6, size, () => {
      ctx.rotate(turn * 0.35);
      poly(ctx, [[-44, 2], [44, 2], [42, 40], [0, 54], [-42, 40]], "#1b2238");
      poly(ctx, [[0, -40], [84, -8], [0, 24], [-84, -8]], "#2d3859");
      line(ctx, "#ffd166", 5, () => {
        ctx.moveTo(0, -8);
        ctx.lineTo(56, 10);
        ctx.lineTo(56 + turn * 10, 46);
      });
      disc(ctx, 56 + turn * 10, 48, 8, "#ffd166", 11);
    });
  });
};

const BALOO = { family: '"Baloo 2"', google: "Baloo+2:wght@700" };
const flyer = (width, height, frames, paint) => ({ width, height, frames, paint });

/** Everything a background brings with it: letters, colours, lights and what crosses its sky. */
export const SCENES = {
  playa: {
    background: "#7b2a78",
    font: { family: '"Pacifico"', google: "Pacifico", scale: 0.88 },
    colors: { number: "#ffe08a", numberShadow: "#d9365e", text: "#fff6e6", outline: "#2a1240", accent: "#ffd27c" },
    lights: ["255,170,90", "255,220,130", "255,110,130", "150,120,255"],
    paintScene: paintBeach,
    flyer: flyer(220, 90, 6, paintPelicans),
  },
  cumple: {
    background: "#6a35b0",
    font: BALOO,
    colors: { number: "#ffd23f", numberShadow: "#e0356f", text: "#ffffff", outline: "#2c1260", accent: "#7ff0d4" },
    lights: ["255,93,143", "255,210,63", "59,206,172", "90,169,255"],
    paintScene: paintBirthday,
    flyer: flyer(190, 142, 6, paintBalloons),
  },
  bebe: {
    background: "#8cc4e6",
    font: BALOO,
    colors: { number: "#fff3b0", numberShadow: "#f07a9c", text: "#ffffff", outline: "#3f5488", accent: "#fff0a8" },
    lights: ["255,190,210", "255,240,180", "190,230,255", "215,195,255"],
    paintScene: paintNursery,
    flyer: flyer(230, 112, 6, paintStork),
  },
  jardin: {
    background: "#4b3f7c",
    font: { family: '"Playfair Display"', google: "Playfair+Display:wght@700", scale: 0.95 },
    colors: { number: "#ffe6b0", numberShadow: "#b8506e", text: "#fff8f2", outline: "#1f1840", accent: "#ffd2c4" },
    lights: ["255,214,140", "255,190,200", "255,245,230", "190,170,255"],
    paintScene: paintGarden,
  },
  oficina: {
    background: "#1f4e79",
    font: { family: '"Fredoka"', google: "Fredoka:wght@700" },
    colors: { number: "#ffd166", numberShadow: "#e4573d", text: "#ffffff", outline: "#14264a", accent: "#8ff0e6" },
    lights: ["255,209,102", "255,111,97", "78,205,196", "255,255,255"],
    paintScene: paintOffice,
    flyer: flyer(210, 108, 4, paintPlane),
  },
  pizarra: {
    background: "#1d4b40",
    font: { family: '"Schoolbell"', google: "Schoolbell", scale: 1.08 },
    colors: { number: "#ffe08a", numberShadow: "#b8455a", text: "#f6faf2", outline: "#0f2a24", accent: "#a8dcf5" },
    lights: ["255,222,120", "255,160,180", "150,210,245", "245,248,240"],
    paintScene: paintBoard,
    flyer: flyer(230, 118, 6, paintCaps),
  },
};
export { at, box, curve, disc, face, glow, heart, line, paintDuck, poly, star };
