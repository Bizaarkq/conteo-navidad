const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_PATTERN = /^[A-Za-z0-9_-]{10,}$/;
const PATH_PREFIXES = ["shorts", "embed", "live", "v"];

const isYouTubeHost = (host) =>
  host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com");

const toYouTubeUrl = (line) => {
  try {
    const url = new URL(line);
    return isYouTubeHost(url.hostname) ? url : null;
  } catch {
    return null;
  }
};

const idFromUrl = (line) => {
  const url = toYouTubeUrl(line);
  if (!url) return null;

  const segments = url.pathname.split("/").filter(Boolean);
  if (url.hostname === "youtu.be") return segments[0] ?? null;
  if (url.searchParams.has("v")) return url.searchParams.get("v");
  if (PATH_PREFIXES.includes(segments[0])) return segments[1] ?? null;
  return null;
};

const playlistFromUrl = (line) => {
  const url = toYouTubeUrl(line);
  if (!url) return null;
  // YouTube Music also opens a playlist as /browse/VL<id>.
  const browsed = url.pathname.match(/^\/browse\/VL([\w-]+)$/)?.[1];
  if (browsed) return browsed;
  // Next to a video, the link is of that song.
  const isList = url.pathname === "/playlist" || (url.pathname === "/watch" && !url.searchParams.has("v"));
  return isList ? url.searchParams.get("list") : null;
};

const contentLines = (raw) =>
  raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

/**
 * Reads playlist links (youtube.com or music.youtube.com /playlist?list=...) from the songs list.
 * Duplicates are dropped.
 */
export const parsePlaylistIds = (raw) => {
  const ids = contentLines(raw)
    .map(playlistFromUrl)
    .filter((id) => id && PLAYLIST_PATTERN.test(id));

  return [...new Set(ids)];
};

/**
 * Parses a text list of YouTube songs: one video id or link per line.
 * Blank lines and lines starting with # are ignored; duplicates are dropped.
 */
export const parseSongIds = (raw) => {
  const ids = contentLines(raw)
    .map((line) => (ID_PATTERN.test(line) ? line : idFromUrl(line)))
    .filter((id) => id && ID_PATTERN.test(id));

  return [...new Set(ids)];
};

const SECTION_PATTERN = /^\[([a-z-]+)\]$/;

/**
 * Splits the songs list by holiday: { default: { songs, playlists }, "halloween": {...} }.
 * What comes before the first [holiday] is the default, for holidays without music of their own.
 */
export const parseMusic = (raw) => {
  const sections = { default: [] };
  let current = "default";
  for (const line of contentLines(raw)) {
    const name = line.match(SECTION_PATTERN)?.[1];
    if (name) current = name;
    (sections[current] ??= []).push(...(name ? [] : [line]));
  }
  const parsed = Object.entries(sections).map(([id, lines]) => {
    const text = lines.join("\n");
    return [id, { songs: parseSongIds(text), playlists: parsePlaylistIds(text) }];
  });
  return Object.fromEntries(parsed.filter(([, { songs, playlists }]) => songs.length + playlists.length > 0));
};

/** The song or the playlist of a pasted text: { song } or { playlist }, or `null` if it brings no link. */
export const readShared = (text) => {
  const link = text.match(/(?:https?:\/\/)?(?:[\w-]+\.)*youtu(?:be\.com|\.be)\/\S+/i)?.[0];
  if (!link) return null;
  const url = link.replace(/^(?!https?:)/i, "https://");
  const [song] = parseSongIds(url);
  const [playlist] = parsePlaylistIds(url);
  if (song) return { song };
  return playlist ? { playlist } : null;
};

/** Picks a random item, avoiding the previous one whenever another option exists. */
export const pickRandom = (items, previous) => {
  if (items.length === 0) return null;
  const candidates = items.length > 1 ? items.filter((item) => item !== previous) : items;
  return candidates[Math.floor(Math.random() * candidates.length)];
};
