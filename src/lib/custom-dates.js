import { iconOf, OPTIONS, TYPES } from "../events/options.js";
import { seal, unseal } from "./sealed.js";

// The dates each person adds. They live in localStorage, and travel to other people inside a link.
const KEY = "my-dates";
const MAX_DATES = 40;
export const MAX_NAME = 40;
export const MAX_SONGS = 15;
export const MAX_MESSAGE = 120;
const ID_PATTERN = /^mio-[a-z0-9]{4,16}$/;
const SONG_PATTERN = /^[\w-]{11}$/;
const PLAYLIST_PATTERN = /^[\w-]{12,64}$/;
const PIECES = Object.keys(OPTIONS);

export const typeOf = (id) => TYPES.find((type) => type.id === id) ?? TYPES[0];

const newId = () => `mio-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** A date to be filled in, with the pieces of its type. */
export const newDate = (type) => {
  const { id, scene, ball, confetti, gift, yearly = false } = typeOf(type);
  return { id: newId(), version: 1, type: id, name: "", date: "", yearly, scene, ball, confetti, gift, songs: [], playlist: "", message: "", shared: false };
};

const isRealDay = (text) => {
  const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text)?.map(Number) ?? [];
  const date = new Date(year, month - 1, day);
  return year >= 1900 && date.getMonth() === month - 1 && date.getDate() === day;
};

/** One line, without invisible characters, which can turn the text around. The joiner of emojis such as 👨‍👩‍👧 stays. */
const written = (text, max) => {
  const line = String(text ?? "").replace(/(?:(?!\u200d)[\p{C}\s])+/gu, " ").trim();
  // Never cut through the middle of an emoji.
  return line.slice(0, max).replace(/[\ud800-\udbff]$/, "").trim();
};

/** The same date with only known values, or `null` if it is not one. Links can bring anything. */
export const clean = (raw) => {
  if (!raw || !ID_PATTERN.test(raw.id) || !isRealDay(raw.date)) return null;
  const name = written(raw.name, MAX_NAME);
  if (!name) return null;
  const type = typeOf(raw.type);
  const pieces = PIECES.map((kind) => [kind, OPTIONS[kind].some(({ id }) => id === raw[kind]) ? raw[kind] : type[kind]]);
  const playlist = PLAYLIST_PATTERN.test(raw.playlist) ? raw.playlist : "";
  // A list, or the text of a link. The player plays a playlist or single songs, not both.
  const songs = playlist ? [] : String(raw.songs ?? "").split(/[.,]/).filter((song) => SONG_PATTERN.test(song));
  const version = Math.min(Math.max(1, Math.floor(raw.version) || 1), 9999);
  return {
    id: raw.id, version, type: type.id, name, date: raw.date, yearly: Boolean(raw.yearly), ...Object.fromEntries(pieces),
    songs: [...new Set(songs)].slice(0, MAX_SONGS), playlist,
    // Kept for the day itself
    message: written(raw.message, MAX_MESSAGE),
    // It came in a link: this person can see it, but not change it.
    shared: Boolean(raw.shared),
  };
};

export const savedDates = () => {
  try {
    const dates = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(dates) ? dates.map(clean).filter(Boolean) : [];
  } catch {
    return [];
  }
};

const write = (dates) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(dates));
    return true;
  } catch {
    return false;
  }
};

/** Adds the date, or replaces it. Returns whether there was room. */
export const saveDate = (date) => {
  const others = savedDates().filter(({ id }) => id !== date.id);
  return others.length < MAX_DATES && write([...others, date]);
};
export const removeDate = (id) => write(savedDates().filter((date) => date.id !== id));

// ---- Sharing. After the #, so the names people write never reach the server.
// The values go one per line, in this order: new ones are only added at the end, so old links still work.
const ORDER = ["id", "version", "name", "date", "type", "scene", "ball", "confetti", "gift", "songs", "playlist", "yearly", "message"];
// The first links had the values in sight.
const FIRST_LINKS = { conteo: "id", v: "version", nombre: "name", fecha: "date", tipo: "type", fondo: "scene", bola: "ball", confeti: "confetti", regalo: "gift", musica: "songs", playlist: "playlist", anual: "yearly" };

export const shareHash = (date) => {
  const values = { ...date, songs: date.songs.join("."), yearly: date.yearly ? "1" : "" };
  return `#c=${seal(ORDER.map((field) => values[field]).join("\n"))}`;
};

const readHash = (hash) => {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (!params.has("c")) return Object.fromEntries(Object.entries(FIRST_LINKS).map(([param, field]) => [field, params.get(param) ?? undefined]));
  const values = unseal(params.get("c"))?.split("\n") ?? [];
  return Object.fromEntries(ORDER.map((field, i) => [field, values[i]]));
};

// A shared date with no room to be saved: it lasts as long as the page.
let visiting = null;

/** Reads the date of a link and saves it: { date, saved }, or `null` if the link brings none. */
export const receive = (hash) => {
  const shared = clean({ ...readHash(hash), shared: true });
  if (!shared) return null;
  const mine = savedDates().find(({ id }) => id === shared.id);
  // What this person created only changes in their own form.
  if (mine && (!mine.shared || mine.version >= shared.version)) return { date: mine, saved: true };
  const saved = saveDate(shared);
  visiting = saved ? null : shared;
  return { date: shared, saved };
};

/** The date as one more holiday of src/lib/holidays.js. */
export const toHoliday = (date) => {
  const [year, month, day] = date.date.split("-").map(Number);
  const type = typeOf(date.type);
  return {
    id: date.id,
    name: date.name,
    emoji: type.emoji,
    start: (current) => new Date(date.yearly ? current : year, month - 1, day),
    days: 1,
    ready: true,
    cheer: () => type.cheer,
    icon: iconOf(date.ball),
    music: type.music ?? type.id,
    songs: date.songs.length || date.playlist ? { songs: date.songs, playlists: date.playlist ? [date.playlist] : [] } : null,
    custom: date,
  };
};

export const customHolidays = () => {
  const saved = savedDates().filter(({ id }) => id !== visiting?.id);
  return [...saved, ...(visiting ? [visiting] : [])].map(toHoliday);
};
