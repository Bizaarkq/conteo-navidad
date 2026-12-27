import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { buildCalendar } from "./calendar.js";
import { OPTIONS, TYPES } from "../events/options.js";
import { MAX_MESSAGE, MAX_SONGS, newDate, clean, receive, removeDate, saveDate, savedDates, shareHash, toHoliday } from "./custom-dates.js";
import { chooseHoliday, nextStart, readyHolidays } from "./holidays.js";

const memory = new Map();
let full = false;
const storage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => {
    if (full) throw new Error("full");
    memory.set(key, value);
  },
};
Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
beforeEach(() => {
  memory.clear();
  full = false;
});

const party = (changes) => clean({ ...newDate("cumple"), name: "el cumpleaños de Ana", date: "2027-01-20", yearly: false, ...changes });

test("a type fills in every piece", () => {
  const date = newDate("bebe");
  assert.deepEqual([date.scene, date.ball, date.confetti, date.gift], ["bebe", "movil", "bebe", "biberon"]);
  assert.match(date.id, /^mio-[a-z0-9]+$/);
});

test("clean refuses what cannot be a date and repairs what can", () => {
  assert.equal(party({ name: "  " }), null);
  for (const date of ["", "2027-02-30", "2027-13-01", "hoy", "0001-01-01"]) assert.equal(party({ date }), null, date);
  assert.equal(party({ id: "navidad" }), null);
  assert.equal(party({ id: "mio-\"><img" }), null);
  assert.equal(party({ ball: "nope" }).ball, "globos");
  assert.equal(party({ type: "constructor" }).type, "cumple");
  assert.equal(party({ name: `a\u202e\n  b${"x".repeat(90)}` }).name.length, 40);
  assert.equal(clean(null), null);
});

test("dates are saved, replaced and removed", () => {
  const date = party();
  assert.ok(saveDate(date));
  assert.ok(saveDate({ ...date, name: "otra cosa" }));
  assert.deepEqual(savedDates().map(({ name }) => name), ["otra cosa"]);
  removeDate(date.id);
  assert.deepEqual(savedDates(), []);
});

test("broken storage never breaks the page", () => {
  memory.set("my-dates", "{oops");
  assert.deepEqual(savedDates(), []);
  memory.set("my-dates", '[null, 3, {"id":"mio-abcd"}]');
  assert.deepEqual(savedDates(), []);
  full = true;
  assert.equal(saveDate(party()), false);
});

test("a shared date arrives equal and is saved", () => {
  const date = party({ name: "50% de amor & Ñandú #1", yearly: true, scene: "playa", gift: "coco" });
  const { date: received, saved } = receive(shareHash(date));
  assert.deepEqual(received, { ...date, shared: true });
  assert.ok(saved);
  assert.deepEqual(savedDates(), [received]);
});

test("an old link does not undo a later change", () => {
  const link = shareHash(party({ id: "mio-abcd" }));
  saveDate(party({ id: "mio-abcd", name: "cambiado", version: 2 }));
  assert.equal(receive(link).date.name, "cambiado");
  assert.equal(savedDates()[0].name, "cambiado");
});

test("other hashes are not shared dates", () => {
  for (const hash of ["", "#", "#main", "#conteo=1", "#fecha=2027-01-01"]) assert.equal(receive(hash), null, hash);
});

test("a shared date is shown even if it cannot be saved", () => {
  full = true;
  const { date, saved } = receive(shareHash(party()));
  assert.equal(saved, false);
  assert.ok(readyHolidays().some(({ id }) => id === date.id));
});

test("a date that happens once is over for good, a yearly one comes back", () => {
  const once = toHoliday(party());
  const yearly = toHoliday(party({ yearly: true, date: "1990-01-20" }));
  assert.equal(nextStart(once, new Date(2027, 0, 25)).getFullYear(), 2027);
  assert.equal(nextStart(yearly, new Date(2027, 0, 25)).getFullYear(), 2028);
  assert.equal(chooseHoliday(new Date(2027, 0, 10), "", [once]).id, once.id);
  saveDate(party({ id: "mio-once" }));
  assert.equal(chooseHoliday(new Date(2027, 0, 10)).id, "mio-once");
  assert.equal(chooseHoliday(new Date(2027, 0, 25)).id, "san-valentin");
  assert.equal(chooseHoliday(new Date(2027, 0, 25), "?fiesta=mio-once").id, "mio-once");
});

test("the daily notice counts them too, with an icon that exists", () => {
  saveDate(party({ ball: "disco" }));
  const calendar = buildCalendar(new Date(2027, 0, 18), 3);
  assert.deepEqual(calendar["2027-01-18"], { id: "ano-nuevo", days: 1, text: "Falta 1 día para el cumpleaños de Ana 🎂" });
  assert.equal(calendar["2027-01-20"].text, "¡Hoy es el cumpleaños de Ana! 🎂");
});

test("a date keeps its own songs, and they travel in the link", () => {
  const date = party({ songs: ["aaaaaaaaaaa", "f-f_fffffff", "aaaaaaaaaaa", "<script>", null] });
  assert.deepEqual(date.songs, ["aaaaaaaaaaa", "f-f_fffffff"]);
  assert.deepEqual(receive(shareHash(date)).date, { ...date, shared: true });
  assert.deepEqual(toHoliday(date).songs, { songs: date.songs, playlists: [] });
  assert.equal(toHoliday(party()).songs, null);
  const many = party({ songs: Array.from({ length: 40 }, (_, i) => `song-${String(i).padStart(6, "0")}`) });
  assert.equal(many.songs.length, MAX_SONGS);
});

test("a playlist takes the place of the songs", () => {
  const date = party({ songs: ["aaaaaaaaaaa"], playlist: "PLBSE21827cfA" });
  assert.deepEqual([date.songs, date.playlist], [[], "PLBSE21827cfA"]);
  assert.deepEqual(receive(shareHash(date)).date, { ...date, shared: true });
  assert.deepEqual(toHoliday(date).songs, { songs: [], playlists: ["PLBSE21827cfA"] });
  assert.equal(party({ playlist: "x&y" }).playlist, "");
});

test("only who created a date can change it", () => {
  const link = shareHash(party({ id: "mio-abcd" }));
  assert.equal(receive(link).date.shared, true);
  assert.equal(savedDates()[0].shared, true);
  // The link cannot say otherwise, and sharing it again does not give it away.
  assert.equal(shareHash(savedDates()[0]), link);
  assert.equal(receive(`${link}&shared=`).date.shared, true);
});

test("a change of the creator reaches who received the date, never the other way round", () => {
  receive(shareHash(party({ id: "mio-abcd" })));
  const later = shareHash(party({ id: "mio-abcd", name: "otro nombre", version: 2 }));
  assert.equal(receive(later).date.name, "otro nombre");
  assert.deepEqual(savedDates().map(({ name, shared }) => [name, shared]), [["otro nombre", true]]);
  memory.clear();
  saveDate(party({ id: "mio-abcd" }));
  assert.deepEqual([receive(later).date.name, savedDates()[0].shared], ["el cumpleaños de Ana", false]);
});

test("the links sent before still work", () => {
  const first = "#conteo=mio-abcd&v=2&nombre=el+cumplea%C3%B1os+de+Ana&fecha=2027-01-20&tipo=cumple&fondo=playa&bola=globos&confeti=papelitos&regalo=coco&anual=1";
  const expected = { ...party({ id: "mio-abcd", version: 2, yearly: true, scene: "playa", gift: "coco" }), shared: true };
  assert.deepEqual(receive(first).date, expected);
  memory.clear();
  for (const separator of [".", "%2C"]) assert.deepEqual(receive(`${first}&v=3&musica=aaaaaaaaaaa${separator}f-f_fffffff`).date.songs, ["aaaaaaaaaaa", "f-f_fffffff"]);
});

test("nothing can be read in a link, and a cut one is not a date", () => {
  const hash = shareHash(party({ message: "Te quiero mucho, ñaña 👨‍👩‍👧" }));
  assert.match(hash, /^#c=[\w-]+$/);
  for (const word of ["Ana", "cumple", "quiero", "2027"]) assert.ok(!hash.includes(word) && !Buffer.from(hash.slice(3), "base64url").toString("latin1").includes(word), word);
  assert.equal(receive(hash.slice(0, -3)), null);
  assert.equal(receive(hash.replace(/^(#c=.{12})./, (_, start) => `${start}${hash[15] === "A" ? "B" : "A"}`)), null);
  assert.equal(receive("#c=%%%"), null);
});

test("the message travels in the link, in one line and not too long", () => {
  const date = party({ message: `Te quiero mucho,\nñaña 👨‍👩‍👧\u202e` });
  assert.equal(date.message, "Te quiero mucho, ñaña 👨‍👩‍👧");
  assert.deepEqual(receive(shareHash(date)).date, { ...date, shared: true });
  assert.equal(party({ message: "x".repeat(400) }).message.length, MAX_MESSAGE);
  assert.ok(!/[\ud800-\udbff]$/.test(party({ message: `${"x".repeat(MAX_MESSAGE - 1)}🎂` }).message));
  assert.equal(party().message, "");
});

test("every type uses pieces that exist", () => {
  for (const { id, scene, ball, confetti, gift } of TYPES) {
    for (const [kind, piece] of Object.entries({ scene, ball, confetti, gift })) assert.ok(OPTIONS[kind].some((option) => option.id === piece), `${id}: ${kind}`);
  }
});
