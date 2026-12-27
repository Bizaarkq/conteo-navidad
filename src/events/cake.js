// The birthday cake whose candles are blown out (src/components/Surprise.astro).
import { TAU } from "../themes/_folk-art.js";
import { box, disc, glow, line, poly } from "./scenes.js";

export const CAKE = { width: 360, height: 330 };
const COLOURS = ["#ff5d8f", "#3bceac", "#ffd23f", "#5aa9ff", "#c77dff"];
/** The wick of each candle. */
export const CANDLES = [[92, 112], [136, 98], [180, 92], [224, 98], [268, 112]];

const drops = (ctx, x, y, width, count, color) => {
  for (let i = 0; i < count; i++) box(ctx, x + (i * width) / count + 1, y, width / count - 2, 26 + ((i * 7) % 5) * 7, color, 12);
};

/** What does not move, painted once. */
export const paintCakeBase = (ctx) => {
  disc(ctx, 180, 300, 172, "#fff6fb", 20);
  disc(ctx, 180, 295, 152, "rgba(120,60,140,0.22)", 14);
  box(ctx, 36, 196, 288, 98, "#ff7aa8", 18);
  box(ctx, 236, 196, 88, 98, "rgba(120,20,80,0.1)", 18);
  for (let i = 0; i < 9; i++) disc(ctx, 56 + i * 31, 270, 7, COLOURS[(i + 1) % 5]);
  drops(ctx, 36, 196, 288, 11, "#fff4f8");
  disc(ctx, 180, 196, 147, "#fff4f8", 26);
  disc(ctx, 180, 193, 128, "#ffe3ee", 18);
  for (let i = 0; i < 16; i++) disc(ctx, 180 + Math.cos((i * TAU) / 16) * 134, 196 + Math.sin((i * TAU) / 16) * 21, 9, i % 2 ? "#ff9ec2" : "#ffffff", 8);
  CANDLES.forEach(([x, y], i) => {
    const foot = 192 + (i % 4 === 0 ? 2 : 8);
    box(ctx, x - 8, y + 8, 16, foot - y, COLOURS[i], 5);
    for (let stripe = y + 20; stripe < foot - 6; stripe += 22) poly(ctx, [[x - 8, stripe + 9], [x + 8, stripe], [x + 8, stripe + 8], [x - 8, stripe + 17]], "rgba(255,255,255,0.6)");
    line(ctx, "#4a2b3c", 3, () => {
      ctx.moveTo(x, y + 9);
      ctx.lineTo(x, y - 1);
    });
  });
};

/** A flame, bent by the breath (0 to 1). */
export const paintFlame = (ctx, i, time, breath) => {
  const [x, y] = CANDLES[i];
  const dance = Math.sin(time * 9 + i * 2.1) * 2 + Math.sin(time * 23 + i) * (1 + breath * 5);
  const lean = dance + breath * 26;
  const tall = 44 + Math.sin(time * 13 + i * 1.7) * 3 - breath * 16;
  glow(ctx, x + lean * 0.4, y - 18, 58, "255,200,90", 0.55 - breath * 0.2);
  for (const [half, high, color] of [[12, 1, "#ff8a1f"], [8, 0.72, "#ffc93d"], [4.5, 0.44, "#fffbe0"]]) {
    ctx.beginPath();
    ctx.moveTo(x, y + 3);
    ctx.bezierCurveTo(x - half * 1.5, y - tall * 0.2 * high, x - half * 0.5 + lean * 0.5, y - tall * 0.6 * high, x + lean * high, y - tall * high);
    ctx.bezierCurveTo(x + half * 0.8 + lean * 0.5, y - tall * 0.55 * high, x + half * 1.5, y - tall * 0.2 * high, x, y + 3);
    ctx.fillStyle = color;
    ctx.fill();
  }
};

/** The smoke of a candle that went out `age` seconds ago. */
export const paintSmoke = (ctx, i, age) => {
  if (age > 1.8) return;
  const [x, y] = CANDLES[i];
  for (let puff = 0; puff < 4; puff++) {
    const rise = age * 46 + puff * 9;
    disc(ctx, x + Math.sin(rise / 13 + i) * 7, y - 4 - rise, 4 + rise * 0.08, `rgba(255,255,255,${Math.max(0, 0.34 - age * 0.19)})`);
  }
};
