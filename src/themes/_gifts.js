// What waits at the bottom of the screen on each holiday, and opens to start the party.
// Every drawing uses a 100x100 square and the inks of its own theme.
const TAU = Math.PI * 2;

const pen = (ctx, ink, line) => (fill, path, width = line) => {
  ctx.beginPath();
  path();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (width) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();
  }
};

const bow = (ctx, draw, x, y, size, color, knot) => {
  for (const side of [-1, 1]) {
    draw(color, () => {
      ctx.moveTo(x, y);
      ctx.lineTo(x + side * size * 0.7, y + size * 0.95);
      ctx.lineTo(x + side * size * 0.2, y + size * 0.8);
      ctx.closePath();
    });
    draw(color, () => {
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + side * size * 0.5, y - size, x + side * size * 1.4, y - size * 0.7, x + side * size, y);
      ctx.bezierCurveTo(x + side * size * 1.2, y + size * 0.6, x + side * size * 0.4, y + size * 0.5, x, y);
    });
  }
  draw(knot, () => ctx.arc(x, y, size * 0.26, 0, TAU));
};

const heartPath = (ctx, x, y, size) => {
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.5, y - size * 0.1, x - size * 0.75, y - size * 1.15, x, y - size * 0.4);
  ctx.bezierCurveTo(x + size * 0.75, y - size * 1.15, x + size * 1.5, y - size * 0.1, x, y + size * 0.9);
};

const chocolates = (ctx) => {
  const draw = pen(ctx, "#4a1030", 4);
  draw("#a3174f", () => heartPath(ctx, 50, 55, 41));
  draw("#ff5c8a", () => heartPath(ctx, 50, 48, 41));
  draw("#ff8fb0", () => heartPath(ctx, 50, 47, 31), 0);
  draw("#fff", () => ctx.ellipse(27, 32, 8, 4.5, -0.7, 0, TAU), 0);
  draw("#ffd670", () => ctx.rect(45, 27, 10, 52), 3);
  bow(ctx, draw, 50, 33, 19, "#ffd670", "#ffb52e");
};

const basket = (ctx) => {
  const draw = pen(ctx, "#2a1208", 3.5);
  draw(null, () => ctx.arc(50, 50, 33, Math.PI, 0), 9);
  ctx.strokeStyle = "#c98a45";
  ctx.lineWidth = 4;
  ctx.stroke();
  for (const [x, y, turn] of [[31, 49, -0.35], [68, 48, 0.35], [50, 43, 0]]) {
    draw("#d98a3a", () => ctx.ellipse(x, y, 19, 13, turn, 0, TAU));
    draw("#f3bd6b", () => ctx.ellipse(x - 2, y - 4, 12, 5, turn, 0, TAU), 0);
  }
  for (const [x, y, color] of [[20, 55, "#8f5bd6"], [80, 55, "#8f5bd6"], [50, 57, "#fff6e2"]]) {
    for (let i = 0; i < 5; i++) draw(color, () => ctx.arc(x + Math.cos((i * TAU) / 5) * 5.5, y + Math.sin((i * TAU) / 5) * 5.5, 4.5, 0, TAU), 1.4);
    draw("#ffc23d", () => ctx.arc(x, y, 3.4, 0, TAU), 0);
  }
  draw("#b8743a", () => {
    ctx.moveTo(11, 61);
    ctx.lineTo(89, 61);
    ctx.lineTo(78, 94);
    ctx.lineTo(22, 94);
    ctx.closePath();
  });
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 7; i++) {
      const x = 21 + row * 2.6 + i * (9.7 - row * 0.8);
      draw((row + i) % 2 ? "#e0a75e" : "#93562a", () => ctx.rect(x - 4, 66 + row * 9, 8, 6), 0);
    }
  }
  draw("#7a2fa0", () => ctx.rect(8, 57, 84, 8));
};

// The gift every mother has received at least once.
const blender = (ctx) => {
  const shapes = (paint) => {
    paint("#e9f6f4", () => {
      ctx.moveTo(29, 16);
      ctx.lineTo(71, 16);
      ctx.lineTo(64, 62);
      ctx.lineTo(36, 62);
      ctx.closePath();
    });
    paint("#2c8f86", () => ctx.rect(26, 8, 48, 10));
    paint("#2c8f86", () => ctx.rect(43, 2, 14, 8));
    paint("#e94f7a", () => {
      ctx.moveTo(34, 62);
      ctx.lineTo(66, 62);
      ctx.lineTo(76, 95);
      ctx.lineTo(24, 95);
      ctx.closePath();
    });
  };
  ctx.save();
  ctx.translate(4, 5);
  shapes((_, path) => pen(ctx, "", 0)("rgba(45,8,40,0.4)", path));
  ctx.restore();
  const draw = pen(ctx, "rgba(255,255,255,0.75)", 1.6);
  draw(null, () => ctx.arc(71, 36, 13, -1.4, 1.5), 8);
  ctx.strokeStyle = "#2c8f86";
  ctx.lineWidth = 5;
  ctx.stroke();
  shapes(draw);
  draw("#ff8c5a", () => {
    ctx.moveTo(32.5, 34);
    ctx.quadraticCurveTo(42, 28, 50, 34);
    ctx.quadraticCurveTo(58, 40, 67.5, 34);
    ctx.lineTo(63, 60);
    ctx.lineTo(37, 60);
    ctx.closePath();
  }, 0);
  for (const [x, y] of [[44, 46], [56, 51]]) draw("#d6295a", () => heartPath(ctx, x, y, 5), 0);
  for (const [x, color] of [[38, "#ffd670"], [50, "#fff"], [62, "#ffd670"]]) draw(color, () => ctx.arc(x, 85, 4, 0, TAU), 0);
  bow(ctx, draw, 50, 67, 16, "#ffc94d", "#ff9d2e");
};

const socks = (ctx) => {
  const draw = pen(ctx, "#111", 5);
  const sock = (x, fill, accent) => {
    const path = () => {
      ctx.moveTo(x, 12);
      ctx.lineTo(x + 27, 12);
      ctx.lineTo(x + 27, 58);
      ctx.quadraticCurveTo(x + 28, 66, x + 38, 70);
      ctx.quadraticCurveTo(x + 49, 76, x + 44, 87);
      ctx.quadraticCurveTo(x + 40, 93, x + 28, 92);
      ctx.lineTo(x + 10, 91);
      ctx.quadraticCurveTo(x, 88, x, 76);
      ctx.closePath();
    };
    draw(fill, path);
    ctx.save();
    ctx.beginPath();
    path();
    ctx.clip();
    for (const y of [36, 58, 80]) {
      draw(accent, () => {
        ctx.moveTo(x + 13, y - 11);
        ctx.lineTo(x + 23, y);
        ctx.lineTo(x + 13, y + 11);
        ctx.lineTo(x + 3, y);
        ctx.closePath();
      }, 2);
    }
    for (let i = 0; i < 24; i++) draw("rgba(17,17,17,0.55)", () => ctx.arc(x + 20 + (i % 4) * 7 + (Math.floor(i / 4) % 2) * 3, 66 + Math.floor(i / 4) * 5, 1.4, 0, TAU), 0);
    draw("#fff3d6", () => ctx.rect(x - 2, 10, 32, 12));
    ctx.restore();
    draw(null, path);
  };
  sock(38, "#27a5c4", "#ffc62e");
  sock(9, "#e8352e", "#fff3d6");
  bow(ctx, draw, 40, 27, 17, "#ffc62e", "#ff8a1f");
};

const pinata = (ctx) => {
  const draw = pen(ctx, "#171026", 3.5);
  const colors = ["#ff4f8b", "#ffc928", "#19b8ad", "#ff7f27", "#3a55d9", "#48b04a", "#e8372f"];
  draw(null, () => {
    ctx.moveTo(50, 0);
    ctx.lineTo(50, 20);
  });
  colors.forEach((color, i) => {
    const angle = -Math.PI / 2 + (i * TAU) / colors.length;
    const at = (reach, turn) => [50 + Math.cos(angle + turn) * reach, 51 + Math.sin(angle + turn) * reach];
    const [tipX, tipY] = at(42, 0);
    for (const spread of [-0.12, 0, 0.12]) {
      draw(null, () => {
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(...at(49, spread));
      }, 2.4);
    }
    draw(color, () => {
      ctx.moveTo(...at(19, -0.5));
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(...at(19, 0.5));
      ctx.closePath();
    });
    draw("#fff", () => {
      ctx.moveTo(...at(26, -0.24));
      ctx.lineTo(...at(31, 0));
      ctx.lineTo(...at(26, 0.24));
    }, 2.4);
  });
  draw("#ffc928", () => ctx.arc(50, 51, 22, 0, TAU));
  draw("#ff4f8b", () => ctx.arc(50, 51, 15, 0, TAU), 2.5);
  for (let i = 0; i < 8; i++) draw("#fff", () => ctx.arc(50 + Math.cos((i * TAU) / 8) * 10, 51 + Math.sin((i * TAU) / 8) * 10, 2.4, 0, TAU), 0);
  draw("#19b8ad", () => ctx.arc(50, 51, 5, 0, TAU), 2.5);
};

const drum = (ctx) => {
  const draw = pen(ctx, "#171026", 3.5);
  const body = () => {
    ctx.moveTo(12, 38);
    ctx.lineTo(12, 78);
    ctx.bezierCurveTo(12, 98, 88, 98, 88, 78);
    ctx.lineTo(88, 38);
    ctx.closePath();
  };
  draw("#1c4fc4", body);
  ctx.save();
  ctx.beginPath();
  body();
  ctx.clip();
  for (let i = 0; i < 6; i++) {
    draw("#fff", () => {
      ctx.moveTo(12 + i * 15.2 - 7.6, 45);
      ctx.lineTo(12 + i * 15.2, 88);
      ctx.lineTo(12 + i * 15.2 + 7.6, 45);
      ctx.closePath();
    }, 2.5);
  }
  ctx.restore();
  draw(null, () => {
    ctx.moveTo(12, 78);
    ctx.bezierCurveTo(12, 98, 88, 98, 88, 78);
  }, 9);
  ctx.strokeStyle = "#ffc928";
  ctx.lineWidth = 4.5;
  ctx.stroke();
  draw("#ffc928", () => ctx.ellipse(50, 38, 40, 16, 0, 0, TAU));
  draw("#fff8e6", () => ctx.ellipse(50, 36, 33, 11.5, 0, 0, TAU), 2.5);
  for (const side of [-1, 1]) {
    draw(null, () => {
      ctx.moveTo(50 + side * 8, 35);
      ctx.lineTo(50 + side * 38, 9);
    }, 9);
    ctx.strokeStyle = "#c9762f";
    ctx.lineWidth = 4.5;
    ctx.stroke();
    draw("#fff", () => ctx.arc(50 + side * 7, 36, 5, 0, TAU), 3);
  }
};

const cauldron = (ctx) => {
  const draw = pen(ctx, "#0d0716", 4);
  for (const x of [28, 72]) draw("#1c1230", () => ctx.rect(x - 5, 80, 10, 15));
  draw("#2c1d4a", () => {
    ctx.moveTo(20, 42);
    ctx.bezierCurveTo(-4, 62, 14, 92, 50, 92);
    ctx.bezierCurveTo(86, 92, 104, 62, 80, 42);
    ctx.closePath();
  });
  draw("#6a4a9c", () => ctx.ellipse(23, 64, 4.5, 13, 0.35, 0, TAU), 0);
  draw("#43306b", () => ctx.ellipse(50, 41, 40, 12, 0, 0, TAU));
  draw("#8ee62e", () => ctx.ellipse(50, 39, 32, 8, 0, 0, TAU), 2.5);
  draw("#8ee62e", () => {
    ctx.moveTo(60, 45);
    ctx.lineTo(60, 62);
    ctx.arc(64.5, 62, 4.5, Math.PI, 0, true);
    ctx.lineTo(69, 44);
  }, 2.5);
  for (const [x, y, r] of [[36, 31, 9], [54, 24, 12], [68, 33, 7], [42, 11, 5], [64, 7, 4]]) {
    draw("#b6ff4f", () => ctx.arc(x, y, r, 0, TAU), 3);
    draw("#f3ffd9", () => ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.25, 0, TAU), 0);
  }
  for (const x of [38, 58]) draw("#ff8a1f", () => {
    ctx.moveTo(x - 7, 60);
    ctx.lineTo(x + 7, 60 + (x < 50 ? 5 : -1));
    ctx.lineTo(x, 70);
    ctx.closePath();
  }, 0);
};

const gift = (label, burst, paint) => ({ label, burst, width: 100, height: 100, paint });

export const chocolatesGift = gift("la caja de chocolates", ["💘", "🌹", "💋", "✨"], chocolates);
export const basketGift = gift("la canasta de torrejas", ["🌸", "🕊️", "🌼", "✨"], basket);
export const blenderGift = gift("la licuadora", ["💐", "🌺", "🩴", "💖"], blender);
export const socksGift = gift("los calcetines", ["🏆", "👔", "🔧", "⭐"], socks);
export const pinataGift = gift("la piñata", ["🍬", "🎡", "🎊", "🍭"], pinata);
export const drumGift = gift("el tambor", ["💙", "🤍", "🥁", "🎺"], drum);
export const cauldronGift = gift("el caldero", ["🦇", "🎃", "👻", "🍬"], cauldron);
