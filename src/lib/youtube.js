const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const PATH_PREFIXES = ["shorts", "embed", "live", "v"];

const isYouTubeHost = (host) =>
  host === "youtu.be" || host === "youtube.com" || host.endsWith(".youtube.com");

const idFromUrl = (line) => {
  let url;
  try {
    url = new URL(line);
  } catch {
    return null;
  }
  if (!isYouTubeHost(url.hostname)) return null;

  const segments = url.pathname.split("/").filter(Boolean);
  if (url.hostname === "youtu.be") return segments[0] ?? null;
  if (url.searchParams.has("v")) return url.searchParams.get("v");
  if (PATH_PREFIXES.includes(segments[0])) return segments[1] ?? null;
  return null;
};

/**
 * Parses a text list of YouTube songs: one video id or link per line.
 * Blank lines and lines starting with # are ignored; duplicates are dropped.
 */
export const parseSongIds = (raw) => {
  const ids = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => (ID_PATTERN.test(line) ? line : idFromUrl(line)))
    .filter((id) => id && ID_PATTERN.test(id));

  return [...new Set(ids)];
};

/** Picks a random item, avoiding the previous one whenever another option exists. */
export const pickRandom = (items, previous) => {
  if (items.length === 0) return null;
  const candidates = items.length > 1 ? items.filter((item) => item !== previous) : items;
  return candidates[Math.floor(Math.random() * candidates.length)];
};
