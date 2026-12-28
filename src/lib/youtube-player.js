// The YouTube player, loaded only when it is needed.
let apiReady = null;

/** Settles with the YT object of YouTube's iframe API; fails if it cannot be loaded, and can be tried again. */
export const loadYouTube = () => {
  apiReady ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      apiReady = null;
      script.remove();
      reject(new Error("YouTube could not be loaded"));
    };
    document.head.appendChild(script);
  });
  return apiReady;
};

const CHECK_MS = 10_000;

/** Asks the player itself: `true` if it can open the playlist, `false` if not, `null` if it did not answer. */
export const canPlayPlaylist = async (list) => {
  const place = document.createElement("div");
  place.style.cssText = "position:fixed;left:-300px;top:0;width:200px;height:200px";
  place.setAttribute("aria-hidden", "true");
  place.append(document.createElement("div"));
  document.body.append(place);
  let player = null;
  try {
    return await new Promise((resolve) => {
      setTimeout(() => resolve(null), CHECK_MS);
      loadYouTube().then((YT) => {
        player = new YT.Player(place.firstChild, {
          width: 200,
          height: 200,
          playerVars: { listType: "playlist", list },
          events: {
            onReady: ({ target }) => target.getPlaylist()?.length && resolve(true),
            onStateChange: ({ target }) => target.getPlaylist()?.length && resolve(true),
            // The first song may be blocked while the rest of the list plays.
            onError: ({ target }) => resolve(target.getPlaylist()?.length > 0),
          },
        });
      }, () => resolve(null));
    });
  } finally {
    player?.destroy?.();
    place.remove();
  }
};
