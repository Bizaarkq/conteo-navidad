// Drawing helpers shared by the folk-art themes: thick even outlines, flat colours, filled compartments.
export const INK = "#171026";
export const C = {
  turquoise: "#13b5ad", yellow: "#ffcc29", orange: "#f5821f", red: "#e0352f", green: "#2f9e44",
  leaf: "#8bc53f", cobalt: "#1d4fc4", sky: "#4aa8e8", white: "#fffaf0", pink: "#f2679f", violet: "#7b3fa0", brown: "#9a4f27",
};
export const TAU = Math.PI * 2;

export const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Builds a path, fills it and outlines it. Either colour can be left out. */
export const shape = (ctx, fill, path, line = 3, ink = INK) => {
  ctx.beginPath();
  path(ctx);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (line) { ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke(); }
};

export const circle = (ctx, x, y, r, fill, line = 3) => shape(ctx, fill, () => ctx.arc(x, y, r, 0, TAU), line);
export const rect = (ctx, x, y, w, h, fill, line = 3) => shape(ctx, fill, () => ctx.rect(x, y, w, h), line);
export const poly = (ctx, points, fill, line = 3) =>
  shape(ctx, fill, () => { points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }, line);
export const stroke = (ctx, color, width, path) => shape(ctx, null, path, width, color);
export const dot = (ctx, x, y, r, color) => circle(ctx, x, y, r, color, 0);

/** Paints a shape, decorates its inside and draws the outline on top. */
export const compartment = (ctx, fill, path, inside, line = 3) => {
  shape(ctx, fill, path, 0);
  ctx.save();
  ctx.beginPath();
  path(ctx);
  ctx.clip();
  inside(ctx);
  ctx.restore();
  shape(ctx, null, path, line);
};

export const stripes = (ctx, x, y, w, h, color, gap, width, slant = 0) => {
  for (let at = x - Math.abs(slant * h); at < x + w + Math.abs(slant * h); at += gap)
    stroke(ctx, color, width, () => { ctx.moveTo(at, y); ctx.lineTo(at + slant * h, y + h); });
};
export const dots = (ctx, x, y, w, h, color, gap, r) => {
  for (let row = 0, py = y + gap / 2; py < y + h; row++, py += gap)
    for (let px = x + (row % 2 ? gap : gap / 2); px < x + w; px += gap) dot(ctx, px, py, r, color);
};
export const rings = (ctx, x, y, max, colors, step, width) => {
  for (let i = 0, r = step; r < max; i++, r += step)
    stroke(ctx, colors[i % colors.length], width, () => ctx.arc(x, y, r, 0, TAU));
};

export const leaf = (ctx, x, y, angle, length, fill, line = 3, fat = 0.34) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  shape(ctx, fill, () => {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.45, -length * fat, length, 0);
    ctx.quadraticCurveTo(length * 0.45, length * fat, 0, 0);
  }, line);
  stroke(ctx, INK, line * 0.6, () => { ctx.moveTo(length * 0.12, 0); ctx.lineTo(length * 0.72, 0); });
  ctx.restore();
};

export const flower = (ctx, x, y, r, petal, heart, line = 3, petals = 8, turn = 0) => {
  for (let i = 0; i < petals; i++) {
    const a = turn + (i / petals) * TAU;
    circle(ctx, x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, r * Math.min(0.42, 2.3 / petals), petal, line);
  }
  circle(ctx, x, y, r * 0.56, heart, line);
  circle(ctx, x, y, r * 0.3, C.white, line * 0.8);
  dot(ctx, x, y, r * 0.13, INK);
};

export const sun = (ctx, x, y, r, line, fill = C.yellow) => {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU, long = i % 2 ? 1.42 : 1.7;
    poly(ctx, [
      [x + Math.cos(a - 0.15) * r, y + Math.sin(a - 0.15) * r],
      [x + Math.cos(a) * r * long, y + Math.sin(a) * r * long],
      [x + Math.cos(a + 0.15) * r, y + Math.sin(a + 0.15) * r],
    ], i % 2 ? C.red : C.orange, line);
  }
  circle(ctx, x, y, r, fill, line);
  circle(ctx, x, y, r * 0.68, C.orange, line);
  circle(ctx, x, y, r * 0.4, fill, line);
  for (let i = 0; i < 10; i++) dot(ctx, x + Math.cos((i / 10) * TAU) * r * 0.83, y + Math.sin((i / 10) * TAU) * r * 0.83, r * 0.07, INK);
};

/** A rounded hill from x0 to x1, divided in bands, each one filled in its own way. */
export const hill = (ctx, x0, x1, base, height, colors, style, u) => {
  const w = x1 - x0, mid = x0 + w / 2;
  const path = () => {
    ctx.moveTo(x0, base);
    ctx.bezierCurveTo(x0 + w * 0.2, base - height * 1.33, x1 - w * 0.2, base - height * 1.33, x1, base);
    ctx.closePath();
  };
  compartment(ctx, colors[0], path, () => {
    if (style === 0) {
      for (let i = 4; i > 0; i--)
        shape(ctx, colors[i % colors.length], () => ctx.ellipse(mid, base, (w / 2) * i * 0.2, height * i * 0.2, 0, 0, TAU), 3 * u);
    } else if (style === 1) {
      stripes(ctx, x0, base - height, w, height, colors[1], 26 * u, 9 * u, 0.6);
    } else if (style === 2) {
      dots(ctx, x0, base - height, w, height, colors[1], 24 * u, 5 * u);
    } else {
      stroke(ctx, INK, 3 * u, () => { ctx.moveTo(mid, base); ctx.lineTo(mid, base - height); });
      for (let y = base - 14 * u; y > base - height * 0.9; y -= 30 * u)
        for (const side of [-1, 1]) leaf(ctx, mid, y, -Math.PI / 2 + side * 0.95, 38 * u, colors[1], 2.5 * u);
    }
  }, 4 * u);
};

/** A front-facing white house with a tiled roof; (x, y) is the middle of its floor. */
export const house = (ctx, x, y, w, door = C.cobalt, roof = C.red) => {
  const line = Math.max(1.5, w * 0.035), h = w * 0.6, top = y - h;
  rect(ctx, x - w / 2, top, w, h, C.white, line);
  rect(ctx, x - w / 2, y - h * 0.16, w, h * 0.16, C.turquoise, line);
  shape(ctx, door, () => {
    ctx.moveTo(x - w * 0.11, y); ctx.lineTo(x - w * 0.11, y - h * 0.48);
    ctx.arc(x, y - h * 0.48, w * 0.11, Math.PI, 0); ctx.lineTo(x + w * 0.11, y);
  }, line);
  for (const side of [-1, 1]) {
    const wx = x + side * w * 0.31 - w * 0.09;
    rect(ctx, wx, top + h * 0.3, w * 0.18, h * 0.3, C.yellow, line);
    stroke(ctx, INK, line * 0.7, () => { ctx.moveTo(wx + w * 0.09, top + h * 0.3); ctx.lineTo(wx + w * 0.09, top + h * 0.6); });
  }
  const path = () => {
    ctx.moveTo(x - w * 0.62, top + h * 0.1); ctx.lineTo(x - w * 0.36, top - w * 0.3);
    ctx.lineTo(x + w * 0.36, top - w * 0.3); ctx.lineTo(x + w * 0.62, top + h * 0.1); ctx.closePath();
  };
  compartment(ctx, roof, path, () => {
    for (let row = 0; row < 3; row++)
      for (let i = -6; i <= 6; i++)
        stroke(ctx, INK, line * 0.6, () => ctx.arc(x + (i + (row % 2) / 2) * w * 0.14, top - w * 0.21 + row * w * 0.12, w * 0.07, 0, Math.PI));
  }, line);
  rect(ctx, x - w * 0.38, top - w * 0.35, w * 0.76, w * 0.07, C.orange, line);
};

/** A plump bird in profile; `face` is 1 to look right, -1 to look left. */
export const bird = (ctx, x, y, s, face, body, wing) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((s / 100) * face, s / 100);
  [C.red, C.yellow, C.turquoise].forEach((color, i) => leaf(ctx, -26, 4, Math.PI - 0.35 + i * 0.38, 52, color, 4, 0.22));
  for (const lx of [-4, 14]) stroke(ctx, INK, 5, () => { ctx.moveTo(lx, 24); ctx.lineTo(lx, 46); ctx.lineTo(lx + 9, 46); });
  compartment(ctx, body, () => ctx.ellipse(0, 6, 36, 25, -0.15, 0, TAU), () => dots(ctx, -5, 4, 50, 34, C.white, 12, 2.6), 4);
  leaf(ctx, 14, 2, Math.PI - 0.15, 42, wing, 4, 0.42);
  circle(ctx, 28, -16, 18, body, 4);
  poly(ctx, [[43, -23], [66, -14], [44, -9]], C.orange, 4);
  circle(ctx, 32, -19, 6.5, C.white, 3);
  dot(ctx, 33, -19, 2.8, INK);
  [-1, 0, 1].forEach((i) => leaf(ctx, 24, -32, -Math.PI / 2 + i * 0.6 - 0.25, 18, wing, 3));
  ctx.restore();
};

/** A decorated frame around the whole picture. */
export const border = (ctx, W, H, size, base, colors) => {
  const line = size * 0.12;
  const side = (length, place) => {
    ctx.save();
    place();
    rect(ctx, -size, 0, length + size * 2, size, base, 0);
    const count = Math.max(1, Math.round(length / (size * 1.5))), step = length / count;
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * step, color = colors[i % colors.length];
      poly(ctx, [[x - step / 2, size], [x, size * 0.14], [x + step / 2, size]], color, line);
      dot(ctx, x, size * 0.66, size * 0.13, C.white);
      circle(ctx, x + step / 2, size * 0.3, size * 0.17, colors[(i + 2) % colors.length], line * 0.7);
    }
    stroke(ctx, INK, line * 1.5, () => { ctx.moveTo(-size, size); ctx.lineTo(length + size, size); });
    ctx.restore();
  };
  side(W, () => {});
  side(W, () => { ctx.translate(W, H); ctx.rotate(Math.PI); });
  side(H, () => { ctx.translate(0, H); ctx.rotate(-Math.PI / 2); });
  side(H, () => { ctx.translate(W, 0); ctx.rotate(Math.PI / 2); });
  for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) flower(ctx, x, y, size * 1.9, C.red, C.yellow, line);
};

/** Cut-paper flags hanging from a sagging string. */
export const bunting = (ctx, x0, y0, x1, y1, sag, size, colors) => {
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
  const count = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / (size * 1.15)));
  for (let i = 0; i < count; i++) {
    const [x, y] = at((i + 0.5) / count), w = size * 0.48, color = colors[i % colors.length];
    poly(ctx, [[x - w, y], [x + w, y], [x + w, y + size], [x + w / 2, y + size * 0.82], [x, y + size], [x - w / 2, y + size * 0.82], [x - w, y + size]], color, size * 0.08);
    const cut = color === C.white ? C.cobalt : C.white;
    for (let k = 0; k < 4; k++) dot(ctx, x + Math.cos((k / 4) * TAU) * size * 0.22, y + size * 0.44 + Math.sin((k / 4) * TAU) * size * 0.22, size * 0.08, cut);
    dot(ctx, x, y + size * 0.44, size * 0.1, cut);
  }
  stroke(ctx, INK, size * 0.12, () => { ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); });
  stroke(ctx, C.yellow, size * 0.05, () => { ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); });
};
