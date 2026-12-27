// Paints a holiday theme (see src/themes/README.md) on canvases, for the page and the previews.

/** Screen pixels per painted pixel: large blocks for pixel art, 1 for everything else. */
export const pixelSize = (theme, width, height) =>
  theme.pixelated ? Math.max(2, Math.round(Math.min(height / 270, width / 130))) : 1;

const fit = (canvas, theme, width, height, density) => {
  const size = pixelSize(theme, width, height);
  const scale = theme.pixelated ? 1 : density;
  const w = Math.ceil(width / size);
  const h = Math.ceil(height / size);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.style.width = `${w * size}px`;
  canvas.style.height = `${h * size}px`;
  canvas.style.imageRendering = theme.pixelated ? "pixelated" : "auto";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  return { ctx, width: w, height: h };
};

/** Paints the background for a screen of the given size. */
export const paintScene = (canvas, theme, width, height, density = 1) => {
  const area = fit(canvas, theme, width, height, density);
  theme.paintScene(area.ctx, area.width, area.height);
};

/** Prepares a full-screen canvas for the theme's effects; returns its context and size. */
export const fitEffects = (canvas, theme, width, height) => fit(canvas, theme, width, height, 1);

/** Size on screen of the hanging object. */
export const objectSize = (theme, width, height) => {
  const { object } = theme;
  const scale = theme.pixelated
    ? pixelSize(theme, width, height)
    : Math.min((height * 0.27) / object.height, (width * 0.5) / object.width);
  return { width: Math.round(object.width * scale), height: Math.round(object.height * scale) };
};

/** Sizes the object's canvas and returns a function that paints it at a time in seconds. */
export const createObject = (canvas, theme, width, height, density = 1) => {
  const { object } = theme;
  const size = objectSize(theme, width, height);
  const scale = theme.pixelated ? 1 : (size.width * density) / object.width;
  canvas.width = Math.round(object.width * scale);
  canvas.height = Math.round(object.height * scale);
  canvas.style.width = `${size.width}px`;
  canvas.style.height = `${size.height}px`;
  canvas.style.imageRendering = theme.pixelated ? "pixelated" : "auto";
  const ctx = canvas.getContext("2d");
  return (time) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, object.width, object.height);
    ctx.save();
    object.paint(ctx, time);
    ctx.restore();
  };
};

const paintTile = (width, height, density, paint) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * density);
  canvas.height = Math.ceil(height * density);
  const ctx = canvas.getContext("2d");
  ctx.scale(density, density);
  paint(ctx);
  return canvas;
};

/** The falling drawings, painted once each: [{ image, width, height }]. */
export const paintParticles = (theme, density = 1) =>
  theme.particles.sprites.map(({ width, height, paint }) => ({
    image: paintTile(width, height, theme.pixelated ? 1 : density, paint),
    width,
    height,
  }));

/** What waits at the bottom of the screen until it is opened. */
export const paintGift = (theme, density = 1) =>
  paintTile(theme.gift.width, theme.gift.height, theme.pixelated ? 1 : density, theme.gift.paint);

/** Every frame of the flyer, one under the other, to be slid with CSS steps(). */
export const paintFlyer = (theme, density = 1) => {
  const { width, height, frames, paint } = theme.flyer;
  return paintTile(width, height * frames, theme.pixelated ? 1 : density, (ctx) => {
    for (let frame = 0; frame < frames; frame++) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, frame * height, width, height);
      ctx.clip();
      ctx.translate(0, frame * height);
      paint(ctx, frame);
      ctx.restore();
    }
  });
};
