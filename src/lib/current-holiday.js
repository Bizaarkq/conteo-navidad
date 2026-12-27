import { asset } from "./asset.js";
import { chooseHoliday, isOver, nextStart, requestedHoliday } from "./holidays.js";
import { objectSize } from "./theme-stage.js";

// Shared by every component: the page shows one holiday, decided when it loads. Choosing another
// one loads the page again, so the previous art never stays in memory.
const { search } = window.location;
const root = document.documentElement;

export const holiday = chooseHoliday(new Date(), search);
export const holidayStart = nextStart(holiday, new Date());

// The Christmas of 2026 before the sweater, drawn by its own components, is kept at ?fiesta=navidad&clasica.
export const classic = holiday.id === "navidad" && new URLSearchParams(search).has("clasica");
const themes = import.meta.glob(["../themes/*.js", "!../themes/_*.js"]);

let fontLoaded = Promise.resolve();

const applyTheme = (theme) => {
  const { colors, font } = theme;
  document.querySelector('meta[name="theme-color"]').content = theme.background;
  const properties = {
    "--theme-background": theme.background,
    "--gold": colors.number,
    "--red": colors.numberShadow,
    "--text": colors.text,
    "--outline": colors.outline,
    "--clock-digits": colors.accent,
    "--display-font": `${font.family}, sans-serif`,
    "--font-scale": font.scale ?? 1,
  };
  Object.entries(properties).forEach(([name, value]) => root.style.setProperty(name, value));

  const link = document.createElement("link");
  link.rel = "stylesheet";
  // Lets the service worker keep it.
  link.crossOrigin = "anonymous";
  link.href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`;
  fontLoaded = new Promise((resolve) => {
    link.onload = () => document.fonts.load(`24px ${font.family}`).then(resolve, resolve);
    link.onerror = resolve;
  });
  document.head.append(link);

  // The countdown goes under the object, and the lights come out of it.
  const measure = () => {
    const { height } = objectSize(theme, window.innerWidth, window.innerHeight);
    root.style.setProperty("--object-height", `${height}px`);
    root.style.setProperty("--ornament-size", `${height}px`);
  };
  measure();
  window.addEventListener("resize", measure);
};

const loadTheme = async () => {
  if (classic) return null;
  const { default: theme } = await themes[`../themes/${holiday.id}.js`]();
  applyTheme(theme);
  return theme;
};

root.dataset.holiday = classic ? "navidad-clasica" : holiday.id;
root.classList.toggle("themed", !classic);
document.getElementById("tab-icon").href = asset(`assets/icons/${holiday.id}-192.png`);
document.title = `¿Cuánto falta para ${holiday.name}?`;

/** The theme of the holiday on screen, or `null` for the classic Christmas. */
export const themeReady = loadTheme();

/** Settles once the letters of the theme can be drawn, or cannot be loaded. */
export const fontReady = themeReady.then(() => fontLoaded);

// Once the holiday is over, move on to the next one, but never in the middle of the party.
const CHECK_MS = 30_000;
if (!requestedHoliday(search)) {
  setInterval(() => {
    const busy = document.body.classList.contains("music-playing");
    if (!busy && isOver(holiday, holidayStart, new Date())) window.location.reload();
  }, CHECK_MS);
}
