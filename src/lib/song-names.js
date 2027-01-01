// The names of the songs. YouTube's player only gives their ids, so each name is asked for when it is needed.

const link = (id) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;

/** `of(id)` settles with { title, artist }, or `null` if YouTube does not say. At most `limit` questions at a time. */
export const createSongNames = (ask = (url) => fetch(url), limit = 6) => {
  const known = new Map();
  const waiting = [];
  let asking = 0;

  const request = async (id) => {
    if (asking >= limit) await new Promise((resolve) => waiting.push(resolve));
    else asking++;
    try {
      const response = await ask(link(id));
      if (!response.ok) return null;
      const { title, author_name: author = "" } = await response.json();
      // Auto-generated music channels are named "<Artist> - Topic".
      return { title, artist: author.replace(/ - Topic$/, "") };
    } catch {
      known.delete(id);
      return null;
    } finally {
      // Whoever waits takes this place.
      if (waiting.length > 0) waiting.shift()();
      else asking--;
    }
  };

  return {
    of(id) {
      if (!known.has(id)) known.set(id, request(id));
      return known.get(id);
    },
  };
};
