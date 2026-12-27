// A television closes a page that asks too much of it, without any warning the page could catch.
// So a note is left when the party starts and taken away once it goes well: finding the note on
// the next visit means that the page died, and that visit must be lighter.
const NOTE = "party-started";
const LITE = "party-lite-until";
export const LITE_MS = 7 * 24 * 60 * 60 * 1000;

const attempt = (task) => {
  try {
    return task();
  } catch {
    // Private windows may refuse to store anything.
    return null;
  }
};

export const createPartyGuard = (storage, now) => {
  if (attempt(() => storage.getItem(NOTE))) {
    attempt(() => storage.setItem(LITE, now + LITE_MS));
    attempt(() => storage.removeItem(NOTE));
  }
  return {
    lite: Number(attempt(() => storage.getItem(LITE))) > now,
    begin: () => attempt(() => storage.setItem(NOTE, 1)),
    end: () => attempt(() => storage.removeItem(NOTE)),
  };
};
