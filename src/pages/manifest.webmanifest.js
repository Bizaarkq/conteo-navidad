import { asset } from "../lib/asset.js";
import { chooseHoliday } from "../lib/holidays.js";

// Written on every build for the next holiday. The site is built every night, so the icon follows it.
const themes = import.meta.glob(["../themes/*.js", "!../themes/_*.js"], { eager: true, import: "default" });

export const GET = () => {
  const { id } = chooseHoliday(new Date());
  const { background } = themes[`../themes/${id}.js`];
  const home = asset("");
  const icon = (name, size, purpose) => ({ src: asset(`assets/icons/${id}-${name}.png`), sizes: `${size}x${size}`, type: "image/png", purpose });
  const manifest = {
    id: home,
    start_url: home,
    scope: home,
    name: "¿Cuánto falta para la próxima fiesta?",
    short_name: "¿Cuánto falta?",
    description: "La cuenta regresiva para cada fiesta del año.",
    lang: "es",
    display: "standalone",
    background_color: background,
    theme_color: background,
    icons: [icon("192", 192, "any"), icon("512", 512, "any"), icon("maskable", 512, "maskable")],
  };
  return new Response(JSON.stringify(manifest), { headers: { "content-type": "application/manifest+json" } });
};
