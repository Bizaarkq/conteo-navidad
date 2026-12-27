import { getCountdown } from "./countdown.js";
import { customHolidays } from "./custom-dates.js";

// The holidays of the year. `ready`: its art is finished (src/themes/<id>.js), so it can be shown.

/** Easter Sunday (Gregorian calendar, anonymous algorithm). */
export const easter = (year) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114;
  return new Date(year, Math.floor(f / 31) - 1, (f % 31) + 1);
};

const on = (month, day) => (year) => new Date(year, month - 1, day);
const palmSunday = (year) => {
  const sunday = easter(year);
  return new Date(year, sunday.getMonth(), sunday.getDate() - 7);
};

/**
 * `start(year)`: first day; `days`: how long it lasts; `cheer`: [small line, big line] when it arrives;
 * `gifs`: the dancing gifs and their shooting gallery come to the party. */
export const HOLIDAYS = [
  { id: "ano-nuevo", name: "Año Nuevo", emoji: "🎆", start: on(1, 1), days: 1, ready: true, gifs: true, cheer: (year) => ["¡Feliz Año Nuevo!", String(year)] },
  { id: "san-valentin", name: "San Valentín", emoji: "💘", start: on(2, 14), days: 1, ready: true, cheer: () => ["¡Feliz San", "Valentín!"] },
  { id: "semana-santa", name: "Semana Santa", emoji: "🕊️", start: palmSunday, days: 8, ready: true, cheer: () => ["Ya es Semana", "Santa"] },
  { id: "dia-de-la-madre", name: "el Día de la Madre", emoji: "💐", start: on(5, 10), days: 1, ready: true, cheer: () => ["¡Feliz día,", "mamá!"] },
  { id: "dia-del-padre", name: "el Día del Padre", emoji: "🏆", start: on(6, 17), days: 1, ready: true, cheer: () => ["¡Feliz día,", "papá!"] },
  { id: "fiestas-agostinas", name: "las Fiestas Agostinas", emoji: "🎡", start: on(8, 6), days: 1, ready: true, cheer: () => ["¡Felices fiestas", "agostinas!"] },
  { id: "independencia", name: "la Independencia", emoji: "🏮", start: on(9, 15), days: 1, ready: true, cheer: () => ["¡Viva la", "patria!"] },
  { id: "halloween", name: "Halloween", emoji: "🎃", start: on(10, 31), days: 1, ready: true, cheer: () => ["¡Feliz", "Halloween!"] },
  { id: "navidad", name: "Navidad", emoji: "🎄", start: on(12, 25), days: 1, ready: true, gifs: true, cheer: () => ["¡Feliz", "Navidad!"] },
];

/**
 * Holidays that can be shown, with the dates this person added. `npm run dev` also shows the
 * unfinished ones, to review their art. */
export const readyHolidays = () => [...HOLIDAYS.filter(({ ready }) => ready || import.meta.env?.DEV), ...customHolidays()];

const endOf = ({ days }, start) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + days);

/** Whether the occurrence that began on `start` has ended. */
export const isOver = (holiday, start, now) => now >= endOf(holiday, start);

/** First day of the holiday's current or next occurrence; of the only one, if it does not come back. */
export const nextStart = (holiday, now) => {
  const start = holiday.start(now.getFullYear());
  return isOver(holiday, start, now) ? holiday.start(now.getFullYear() + 1) : start;
};

/** The holiday asked for with ?fiesta=<id>, or `undefined`. */
export const requestedHoliday = (search = "", list = readyHolidays()) => {
  const id = new URLSearchParams(search).get("fiesta");
  return list.find((holiday) => holiday.id === id);
};

/** The holiday to show: the one asked for, or the closest one. */
export const chooseHoliday = (now, search = "", list = readyHolidays()) =>
  requestedHoliday(search, list) ??
  list
    .filter((holiday) => !isOver(holiday, nextStart(holiday, now), now))
    .sort((a, b) => nextStart(a, now) - nextStart(b, now))[0];

/** Whole days left, as the countdown shows them; 0 on the last day and while the holiday lasts. */
export const daysUntil = (holiday, now) => getCountdown(now, nextStart(holiday, now)).days;
