// What a personal date can hang, throw and open, besides the pieces of the holidays.
import { TAU } from "../themes/_folk-art.js";
import { at, balloon, box, curve, disc, face, heart, line, paintDuck, poly, star } from "./scenes.js";

const COLOURS = ["#ff5d8f", "#ffd23f", "#3bceac", "#5aa9ff", "#ff8c42", "#c77dff"];

// ---- What hangs from the top. All of them turn in 6 seconds.
const turnAt = (time) => ((time % 6) / 6) * TAU;

const paintBalloonBall = (ctx, time) => {
  const turn = turnAt(time);
  line(ctx, "#ffffff", 3, () => {
    ctx.moveTo(110, 0);
    ctx.lineTo(110, 60);
  });
  const all = COLOURS.map((color, i) => {
    const angle = turn + (i * TAU) / 6;
    return { color, x: 110 + Math.cos(angle) * 58, z: Math.sin(angle), y: 118 + (i % 2 ? 26 : -8) };
  });
  all.push({ color: "#fff4f8", x: 110, z: 0, y: 92 });
  all.sort((a, b) => a.z - b.z);
  for (const { color, x, z, y } of all) balloon(ctx, x, y, 38 + z * 5, color);
  for (const side of [-1, 1]) poly(ctx, [[110, 206], [110 + side * 24, 194], [110 + side * 24, 220]], "#ff5d8f");
  disc(ctx, 110, 207, 7, "#e0356f");
};

const TOYS = [
  (ctx) => star(ctx, 0, 0, 25, "#ffd23f"),
  (ctx) => {
    for (const [x, y, r] of [[-15, 4, 12], [0, -5, 17], [16, 4, 12]]) disc(ctx, x, y, r, "#ffffff");
    box(ctx, -26, 2, 54, 14, "#ffffff", 7);
    face(ctx, 0, 0, 14);
  },
  (ctx) => heart(ctx, 0, 0, 20, "#ff7aa0"),
  (ctx) => at(ctx, -2, 24, 0.5, () => paintDuck(ctx)),
  (ctx) => {
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0.6, TAU - 0.6);
    ctx.quadraticCurveTo(-6, 0, 19, 13);
    ctx.fillStyle = "#c7b3f2";
    ctx.fill();
  },
];
const paintMobile = (ctx, time) => {
  const turn = turnAt(time);
  line(ctx, "#ffffff", 3.5, () => {
    ctx.moveTo(110, 0);
    ctx.lineTo(110, 56);
  });
  const toys = TOYS.map((paint, i) => {
    const angle = turn + (i * TAU) / TOYS.length;
    return { paint, x: 110 + Math.cos(angle) * 82, z: Math.sin(angle), length: 78 + (i % 2) * 26 };
  }).sort((a, b) => a.z - b.z);
  const hang = ({ paint, x, z, length }) => {
    const y = 74 + z * 13;
    line(ctx, "rgba(255,255,255,0.9)", 2, () => {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + length - 18);
    });
    at(ctx, x, y + length, 0.95 + z * 0.14, () => paint(ctx));
  };
  toys.filter(({ z }) => z < 0).forEach(hang);
  for (const side of [-1, 1]) curve(ctx, "#fff", 2.5, [110, 40], [110 + side * 50, 50], [110 + side * 80, 72]);
  line(ctx, "#c98a52", 11, () => ctx.ellipse(110, 74, 83, 14, 0, 0, TAU));
  line(ctx, "#f0be82", 5, () => ctx.ellipse(110, 72, 83, 14, 0, 0, TAU));
  disc(ctx, 110, 42, 11, "#ff9fb8");
  toys.filter(({ z }) => z >= 0).forEach(hang);
};

const paintCap = (ctx, time) => {
  const turn = turnAt(time);
  const corner = (i, reach = 1) => [110 + Math.cos(turn + (i * TAU) / 4) * 98 * reach, 104 + Math.sin(turn + (i * TAU) / 4) * 36 * reach];
  line(ctx, "#ffd166", 3.5, () => {
    ctx.moveTo(110, 0);
    ctx.lineTo(110, 98);
  });
  // The band under the board
  ctx.beginPath();
  ctx.moveTo(56, 108);
  ctx.lineTo(60, 164);
  ctx.quadraticCurveTo(110, 196, 160, 164);
  ctx.lineTo(164, 108);
  ctx.closePath();
  ctx.fillStyle = "#1c2440";
  ctx.fill();
  curve(ctx, "#ffd166", 5, [61, 158], [110, 188], [159, 158]);
  const corners = [0, 1, 2, 3].map((i) => corner(i));
  poly(ctx, corners.map(([x, y]) => [x, y + 9]), "#141a30");
  poly(ctx, corners, "#33406b");
  poly(ctx, [0, 1, 2, 3].map((i) => corner(i, 0.86)), "#3d4c7e");
  const [x, y] = corner(0, 0.94);
  curve(ctx, "#ffd166", 5, [110, 102], [(110 + x) / 2, (102 + y) / 2 - 8], [x, y]);
  line(ctx, "#ffd166", 5, () => {
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + 44);
  });
  box(ctx, x - 8, y + 42, 16, 12, "#e8a92e", 3);
  for (const dx of [-6, -2, 2, 6]) line(ctx, "#ffd166", 3, () => {
    ctx.moveTo(x + dx, y + 52);
    ctx.lineTo(x + dx * 1.4, y + 78);
  });
  disc(ctx, 110, 102, 8, "#ffd166", 5);
};

export const BALLS = {
  globos: { width: 220, height: 226, fps: 12, paint: paintBalloonBall },
  movil: { width: 220, height: 224, fps: 12, paint: paintMobile },
  birrete: { width: 220, height: 210, fps: 12, paint: paintCap },
};

// ---- What falls
const scrap = (color, width, height) => ({ width, height, paint: (ctx) => box(ctx, 0, 0, width, height, color, 1.5) });
const tiny = (size, paint) => ({ width: size, height: size, paint });
const fall = (sprites, pile, more) => ({ sprites, density: 0.7, speed: [26, 60], sway: [14, 36], spin: true, pile, ...more });

export const CONFETTI = {
  papelitos: fall([...COLOURS.map((color, i) => scrap(color, i % 2 ? 7 : 12, i % 2 ? 11 : 6))], COLOURS, { density: 0.9 }),
  globitos: fall(COLOURS.slice(0, 5).map((color) => ({ width: 18, height: 26, paint: (ctx) => balloon(ctx, 9, 10, 8.4, color) })), COLOURS, { density: 0.45, spin: false, speed: [20, 44] }),
  estrellas: fall([["#ffe27a", 18], ["#fff6d0", 13], ["#ffc23d", 15], ["#ffffff", 10]].map(([color, size]) => tiny(size, (ctx) => star(ctx, size / 2, size / 2, size / 2, color))), ["#ffe27a", "#fff6d0", "#ffc23d"]),
  bebe: fall([
    tiny(24, (ctx) => {
      // Dummy
      line(ctx, "#ff9fb8", 3, () => ctx.arc(12, 18, 4, 0, TAU));
      disc(ctx, 12, 12, 9, "#8fd0f0", 4.5);
      disc(ctx, 12, 6, 4.4, "#ffe0b8", 5.4);
    }),
    tiny(24, (ctx) => at(ctx, 11, 23, 0.21, () => paintDuck(ctx))),
    tiny(18, (ctx) => heart(ctx, 9, 9, 7, "#ff9fb8")),
    tiny(16, (ctx) => star(ctx, 8, 8, 8, "#fff0a8")),
    tiny(26, (ctx) => {
      // Bottle
      box(ctx, 8, 9, 11, 16, "#ffffff", 3);
      box(ctx, 8, 15, 11, 10, "#fff0c8", 3);
      box(ctx, 7, 7, 13, 4, "#8fd0f0", 1.5);
      disc(ctx, 13.5, 5, 3, "#ffcfa0", 4);
    }),
  ], ["#ffd0dc", "#fff0a8", "#c4e6f7", "#ffffff"], { density: 0.5, spin: false }),
};

// ---- What is opened, in a 100x100 square
const cake = (ctx) => {
  disc(ctx, 50, 90, 46, "#fff6fb", 7);
  box(ctx, 12, 50, 76, 38, "#ff7aa8", 6);
  for (let i = 0; i < 6; i++) box(ctx, 12 + i * 12.7, 44, 12, 18 + ((i * 5) % 3) * 4, "#fff4f8", 6);
  for (let i = 0; i < 5; i++) disc(ctx, 21 + i * 14.5, 78, 4, COLOURS[1 + (i % 3)]);
  for (let i = 0; i < 3; i++) {
    const x = 30 + i * 20;
    box(ctx, x - 3, 22, 6, 24, COLOURS[1 + i], 2);
    disc(ctx, x, 14, 5, "#ff9d2e", 9);
    disc(ctx, x, 16, 2.4, "#fff3b0", 5);
  }
};
const bottle = (ctx) => {
  disc(ctx, 50, 12, 9, "#ffcfa0", 11);
  box(ctx, 34, 18, 32, 10, "#ffcfa0", 5);
  box(ctx, 28, 25, 44, 13, "#5aa9ff", 5);
  box(ctx, 27, 36, 46, 60, "#ffffff", 13);
  box(ctx, 31, 54, 38, 38, "#fff0c0", 10);
  for (const y of [48, 60, 72, 84]) box(ctx, 60, y, 11, 3, "#8fd0f0", 1);
  heart(ctx, 45, 70, 10, "#ff7aa0");
  for (const side of [-1, 1]) poly(ctx, [[50, 38], [50 + side * 24, 28], [50 + side * 24, 50]], "#ff9fb8");
  disc(ctx, 50, 38, 6, "#ff6f98");
};
const coconut = (ctx) => {
  line(ctx, "#ff5d8f", 6, () => {
    ctx.moveTo(56, 44);
    ctx.lineTo(70, 6);
    ctx.lineTo(82, 4);
  });
  disc(ctx, 48, 62, 39, "#4f9a4a", 34);
  disc(ctx, 38, 56, 20, "rgba(255,255,255,0.16)", 22, 0.4);
  disc(ctx, 50, 36, 25, "#d9e8b0", 9);
  disc(ctx, 50, 36, 19, "#fffdf0", 6.5);
  disc(ctx, 50, 37, 14, "#dff3ee", 4);
  line(ctx, "#ffd23f", 3, () => {
    ctx.moveTo(30, 40);
    ctx.lineTo(18, 12);
  });
  for (let i = 0; i < 6; i++) poly(ctx, [[18, 6], [18 + Math.cos(Math.PI + (i * Math.PI) / 6) * 19, 14 + Math.sin(Math.PI + (i * Math.PI) / 6) * 11], [18 + Math.cos(Math.PI + ((i + 1) * Math.PI) / 6) * 19, 14 + Math.sin(Math.PI + ((i + 1) * Math.PI) / 6) * 11]], i % 2 ? "#fff" : "#ff8c42");
  for (let i = 0; i < 5; i++) disc(ctx, 76 + Math.cos((i * TAU) / 5) * 8, 46 + Math.sin((i * TAU) / 5) * 8, 6.5, "#ff7aa0");
  disc(ctx, 76, 46, 4.5, "#ffd23f");
};
const briefcase = (ctx) => {
  line(ctx, "#5a3420", 7, () => {
    ctx.moveTo(35, 34);
    ctx.lineTo(35, 22);
    ctx.lineTo(65, 22);
    ctx.lineTo(65, 34);
  });
  for (const [x, y, turn, color] of [[28, 26, -0.4, "#4ecdc4"], [50, 14, 0.2, "#ff6f61"], [73, 26, 0.5, "#ffd166"]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    box(ctx, -7, -9, 14, 22, color, 2);
    ctx.restore();
  }
  box(ctx, 6, 34, 88, 58, "#a5623a", 9);
  box(ctx, 6, 34, 88, 26, "#c07a48", 9);
  box(ctx, 6, 58, 88, 4, "#7a4526");
  box(ctx, 42, 52, 16, 16, "#ffd166", 4);
  disc(ctx, 50, 59, 3, "#7a4526");
  for (const x of [20, 74]) box(ctx, x, 34, 7, 58, "#7a4526");
};
const diploma = (ctx) => {
  ctx.save();
  ctx.translate(50, 50);
  ctx.rotate(-0.35);
  box(ctx, -42, -17, 84, 34, "#fff3d6", 6);
  box(ctx, -42, 5, 84, 12, "#ecd6a8", 6);
  disc(ctx, 42, 0, 7, "#e0c48c", 17);
  disc(ctx, 42, 0, 3.4, "#fff3d6", 9);
  box(ctx, -9, -18, 15, 36, "#e0453a");
  ctx.restore();
  for (const side of [-1, 1]) poly(ctx, [[49, 54], [49 + side * 18, 92], [49 + side * 8, 88], [49 + side * 3, 96]], "#c9362d");
  for (let i = 0; i < 10; i++) disc(ctx, 49 + Math.cos((i * TAU) / 10) * 13, 52 + Math.sin((i * TAU) / 10) * 13, 5, "#ffc23d");
  disc(ctx, 49, 52, 12, "#ffd96a");
  star(ctx, 49, 52, 9, "#e0912e");
};
const gift = (label, burst, paint) => ({ label, burst, width: 100, height: 100, paint });

export const GIFTS = {
  pastel: gift("el pastel", ["🎂", "🎈", "🎉", "✨"], cake),
  biberon: gift("el biberón", ["🍼", "🧸", "💖", "⭐"], bottle),
  coco: gift("el coco helado", ["🥥", "🌴", "🌊", "☀️"], coconut),
  maletin: gift("el maletín", ["💼", "📎", "🎉", "☕"], briefcase),
  diploma: gift("el diploma", ["🎓", "📜", "⭐", "🎉"], diploma),
};
