const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Time left until December 25th (00:00 local time) of the given date's year. */
export const getCountdown = (now = new Date()) => {
  const christmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  const difference = christmas - now;

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isChristmas: true };
  }

  return {
    days: Math.floor(difference / DAY),
    hours: Math.floor((difference % DAY) / HOUR),
    minutes: Math.floor((difference % HOUR) / MINUTE),
    seconds: Math.floor((difference % MINUTE) / SECOND),
    isChristmas: false,
  };
};
