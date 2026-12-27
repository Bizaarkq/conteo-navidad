// Puts together the theme of a personal date (src/themes/README.md) from the pieces it chose.
import { OPTIONS } from "./options.js";

const themes = import.meta.glob(["../themes/*.js", "!../themes/_*.js"]);
const loaders = import.meta.glob("./{scenes,pieces}.js");

const optionOf = (kind, id) => OPTIONS[kind].find((option) => option.id === id) ?? OPTIONS[kind][0];
const lender = async (id) => (await themes[`../themes/${id}.js`]()).default;

/** Pixel art among other drawings: painted at its own size and enlarged without blur. */
const enlarge = ({ width, height, paint, ...rest }, size) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const small = canvas.getContext("2d");
  return {
    ...rest,
    width: width * size,
    height: height * size,
    paint: (ctx, time) => {
      small.clearRect(0, 0, width, height);
      paint(small, time);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(canvas, 0, 0, width * size, height * size);
    },
  };
};

/** One piece as a theme holds it; a scene brings its letters and colours too. */
export const loadPiece = async (kind, id) => {
  const { id: own, from } = optionOf(kind, id);
  const key = { ball: "object", confetti: "particles", gift: "gift" }[kind];
  if (from) {
    const theme = await lender(from);
    if (kind === "scene") return theme;
    return theme.pixelated ? enlarge(theme[key], 4) : theme[key];
  }
  if (kind === "scene") return (await loaders["./scenes.js"]()).SCENES[own];
  const { BALLS, CONFETTI, GIFTS } = await loaders["./pieces.js"]();
  return { ball: BALLS, confetti: CONFETTI, gift: GIFTS }[kind][own];
};

/** `event`: { id, scene, ball, confetti, gift }. Loads only the pieces it uses. */
export const buildTheme = async (event) => {
  const [scene, object, particles, gift] = await Promise.all(["scene", "ball", "confetti", "gift"].map((kind) => loadPiece(kind, event[kind])));
  const { background, font, colors, lights, paintScene } = scene;
  // The garden has doves, as Holy Week.
  const flyer = scene.flyer ?? (await lender("semana-santa")).flyer;
  return { id: event.id, pixelated: false, background, font, colors, lights, paintScene, flyer, object, particles, gift };
};
