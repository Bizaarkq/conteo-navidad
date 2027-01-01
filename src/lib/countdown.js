const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Time left until `target`, by default December 25th (00:00 local time) of the given date's year. */
export const getCountdown = (now = new Date(), target = new Date(now.getFullYear(), 11, 25)) => {
  const difference = target - now;

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }

  return {
    days: Math.floor(difference / DAY),
    hours: Math.floor((difference % DAY) / HOUR),
    minutes: Math.floor((difference % HOUR) / MINUTE),
    seconds: Math.floor((difference % MINUTE) / SECOND),
    arrived: false,
  };
};

const UNITS = [
  { key: "days", one: "día", name: "días", short: "d" },
  { key: "hours", one: "hora", name: "horas", short: "h" },
  { key: "minutes", one: "minuto", name: "minutos", short: "m" },
  { key: "seconds", one: "segundo", name: "segundos", short: "s" },
];

/** The biggest unit that is not zero is the big number (`hero`); the smaller ones go to the `clock`. */
export const splitCountdown = (countdown) => {
  const first = UNITS.findIndex(({ key }) => countdown[key] > 0);
  const [big, ...rest] = UNITS.slice(first < 0 ? UNITS.length - 1 : first);
  const value = countdown[big.key];
  return {
    hero: { value, label: value === 1 ? big.one : big.name },
    clock: rest.map(({ key, name, short }) => ({ value: countdown[key], name, label: short })),
  };
};
