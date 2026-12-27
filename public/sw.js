// Service worker of the installed app: opens without a connection, and keeps the day count of the
// icon and of the notification. The page sends it the sentence of each day (src/lib/calendar.js).
const FILES = "files-v1";
const STATE = "state-v1";
const MAX_FILES = 90;
const { scope } = self.registration;
const STATE_URL = `${scope}state.json`;
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];
// Too heavy to keep: the 2024 page, the songs and the gifs.
const HEAVY = ["v1/", "assets/music/", "assets/gifs/", "assets/strips/"];

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  const clean = async () => {
    const names = await caches.keys();
    // Other sites of the same github.io domain keep their caches there too: only touch ours.
    await Promise.all(names.filter((name) => name.startsWith("files-v") && name !== FILES).map((name) => caches.delete(name)));
    await self.clients.claim();
  };
  event.waitUntil(clean());
});

const isPage = (url) => url.href.split("?")[0].split("#")[0] === scope;
const isFixed = (url) => FONT_HOSTS.includes(url.hostname) || url.href.startsWith(`${scope}_astro/`);
const isOurs = (url) =>
  FONT_HOSTS.includes(url.hostname) ||
  (url.href.startsWith(scope) && !HEAVY.some((path) => url.href.startsWith(scope + path)));

const keep = async (key, response) => {
  if (!response.ok) return;
  const cache = await caches.open(FILES);
  await cache.put(key, response);
  const keys = await cache.keys();
  const extra = keys.filter(({ url }) => url !== scope).slice(0, Math.max(0, keys.length - MAX_FILES));
  await Promise.all(extra.map((old) => cache.delete(old)));
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || !isOurs(url) || request.headers.has("range")) return;
  if (request.mode === "navigate" && !isPage(url)) return;
  // The page is the same file for every ?fiesta=.
  const key = isPage(url) ? scope : request.url;

  const fromNetwork = async () => {
    const response = await fetch(request);
    event.waitUntil(keep(key, response.clone()).catch(() => {}));
    return response;
  };
  const answer = async () => {
    const saved = await caches.match(key, { cacheName: FILES });
    // These files never change under the same name; the rest always prefers the network.
    if (saved && isFixed(url)) return saved;
    try {
      return await fromNetwork();
    } catch (error) {
      if (saved) return saved;
      throw error;
    }
  };
  event.respondWith(answer());
});

const readState = async () => {
  const saved = await caches.match(STATE_URL, { cacheName: STATE });
  return saved ? saved.json() : {};
};
const writeState = async (changes) => {
  const state = { ...(await readState()), ...changes };
  const cache = await caches.open(STATE);
  await cache.put(STATE_URL, new Response(JSON.stringify(state)));
  return state;
};

const TAG = "days-left";
const announce = async () => {
  const { calendar = {}, notify, shown } = await readState();
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
  const entry = calendar[today];
  if (!entry) return;
  // On the eve and on the day there is no number: just the dot.
  if (self.navigator.setAppBadge) await self.navigator.setAppBadge(...(entry.days ? [entry.days] : [])).catch(() => {});
  // Once a day: a dismissed notification does not come back until tomorrow.
  if (!notify || shown === today || self.Notification?.permission !== "granted") return;
  await self.registration.showNotification(entry.text, {
    tag: TAG,
    silent: true,
    icon: `${scope}assets/icons/${entry.id}-192.png`,
    badge: `${scope}assets/icons/badge.png`,
  });
  await writeState({ shown: today });
};

const setNotify = async (notify) => {
  await writeState({ notify, shown: null });
  if (notify) return announce();
  const open = await self.registration.getNotifications({ tag: TAG });
  open.forEach((notification) => notification.close());
};

// The first visit loads before this worker is in charge: the page tells it which files it used.
const saveVisited = async (urls) => {
  const pending = urls.map((href) => new URL(href)).filter(isOurs);
  await Promise.all(
    pending.map(async (url) => {
      const key = isPage(url) ? scope : url.href;
      if (await caches.match(key, { cacheName: FILES })) return;
      await keep(key, await fetch(key));
    }).map((task) => task.catch(() => {})),
  );
};

// One message at a time: they all read and write the same state.
let queue = Promise.resolve();
const enqueue = (task) => (queue = queue.then(task).catch(() => {}));
self.addEventListener("message", (event) => {
  const { type, value } = event.data ?? {};
  if (type === "calendar") event.waitUntil(enqueue(async () => {
    await writeState({ calendar: value });
    await announce();
  }));
  if (type === "notify") event.waitUntil(enqueue(() => setNotify(value)));
  if (type === "visited") event.waitUntil(saveVisited(value));
  if (type === "status") event.waitUntil(enqueue(async () => event.ports[0].postMessage(Boolean((await readState()).notify))));
});
self.addEventListener("periodicsync", (event) => {
  if (event.tag === TAG) event.waitUntil(enqueue(announce));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const open = async () => {
    const pages = await self.clients.matchAll({ type: "window" });
    const page = pages.find(({ url }) => isPage(new URL(url)));
    return page ? page.focus() : self.clients.openWindow(scope);
  };
  event.waitUntil(open());
});
