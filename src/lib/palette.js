// Colours of the panels (menu, form, sharing), made from those of each holiday so all of them can be read.

const channels = (hex) => {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  return [1, 3, 5].map((start) => parseInt(full.slice(start, start + 2), 16));
};
const mix = (from, to, amount) => {
  const target = channels(to);
  return `#${channels(from).map((value, i) => Math.round(value + (target[i] - value) * amount).toString(16).padStart(2, "0")).join("")}`;
};
const luminance = (hex) => {
  const [r, g, b] = channels(hex).map((value) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio between two colours: text needs 4.5, borders 3. */
export const contrast = (one, other) => {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

/** Mixes until the contrast is enough. */
const mixUntil = (from, to, enough) => {
  for (let amount = 0; amount < 1; amount += 0.04) {
    const color = mix(from, to, amount);
    if (enough(color)) return color;
  }
  return to;
};

/** `colors`: those of a theme. The outline of its letters, darkened, is the sheet; its number is the accent. */
export const panelColors = ({ number, outline }) => {
  const sheet = mixUntil(outline, "#000000", (color) => contrast("#ffffff", color) >= 15);
  const raised = mix(sheet, "#ffffff", 0.09);
  return {
    sheet,
    raised,
    chosen: mix(sheet, number, 0.24),
    edge: mixUntil(sheet, "#ffffff", (color) => contrast(color, raised) >= 3.2),
    muted: mix(sheet, "#ffffff", 0.78),
    action: number,
    onAction: sheet,
  };
};
