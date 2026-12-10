import { pickRandom } from "./youtube.js";

/** Random song order with a history, so "previous" goes back to what was actually played. */
export const createSongQueue = (songs) => {
  const queue = {
    current: null,
    history: [],
    next() {
      if (queue.current) queue.history.push(queue.current);
      queue.current = pickRandom(songs, queue.current);
      return queue.current;
    },
    previous() {
      if (queue.history.length > 0) queue.current = queue.history.pop();
      return queue.current;
    },
  };
  return queue;
};
