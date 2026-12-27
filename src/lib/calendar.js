import { chooseHoliday, daysUntil, nextStart } from "./holidays.js";

// What the installed app says each day. The service worker cannot run the page's code, so it is
// given these sentences already written.

export const dayKey = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");

const sentence = (holiday, days, arrived) => {
  const { name, emoji } = holiday;
  const verb = /^(las|los) /i.test(name) ? "son" : "es";
  if (arrived) return `¡Hoy ${verb} ${name}! ${emoji}`;
  if (days === 0) return `¡Mañana ${verb} ${name}! ${emoji}`;
  return days === 1 ? `Falta 1 día para ${name} ${emoji}` : `Faltan ${days} días para ${name} ${emoji}`;
};

/** `id` names the icon. { "2026-12-27": { id, days, text } } for `length` days from `now`. */
export const buildCalendar = (now, length) =>
  Object.fromEntries(
    Array.from({ length }, (_, i) => {
      // At noon, so daylight saving never moves the day.
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
      const holiday = chooseHoliday(day);
      const days = daysUntil(holiday, day);
      return [dayKey(day), { id: holiday.icon ?? holiday.id, days, text: sentence(holiday, days, day >= nextStart(holiday, day)) }];
    }),
  );
