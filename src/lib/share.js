const PUNCHLINES = [
  { maxDays: 0, text: "El tío ya está calentando la garganta para el karaoke. 🎤" },
  { maxDays: 1, text: "Mañana es Navidad y tú sin regalos. Clásico. 🎁" },
  { maxDays: 3, text: "Ya es tarde para la dieta. Ríndete con dignidad. 🍗" },
  { maxDays: 7, text: "Todavía hay tiempo de comprar regalos... en la gasolinera. ⛽" },
  { maxDays: 31, text: "Y yo todavía esperando el aguinaldo. 💸" },
  { maxDays: 100, text: "Es muy pronto, pero el súper ya puso el arbolito. 🎄" },
  { maxDays: Infinity, text: "Sí, ya estoy contando. No me juzgues. 💀" },
];

const plural = (count, singular, pluralWord) =>
  `${count === 1 ? "Falta" : "Faltan"} ${count} ${count === 1 ? singular : pluralWord}`;

const CHRISTMAS_PUNCHLINE = "Ya puedes dejar de fingir que te cae bien tu cuñado.";

/** The satirical line for the current countdown, shown on the page and in the share text. */
export const getPunchline = (countdown) =>
  countdown.isChristmas
    ? CHRISTMAS_PUNCHLINE
    : PUNCHLINES.find(({ maxDays }) => countdown.days <= maxDays).text;

/** Builds the satirical message shared with the countdown link. */
export const buildShareText = (countdown) => {
  if (countdown.isChristmas) {
    return `¡Feliz Navidad! 🎄\n${CHRISTMAS_PUNCHLINE}`;
  }

  const head =
    countdown.days > 0
      ? `${plural(countdown.days, "día", "días")} para Navidad`
      : `${plural(countdown.hours, "hora", "horas")} para Navidad`;
  return `${head} 🎅\n${getPunchline(countdown)}`;
};
