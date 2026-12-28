// Keeps the countdown between what hangs from the top and the gift or the player, whatever the screen and the name.

const SMALLEST = 0.55;

/** How much to shrink something of `size` px to fit in `room` px. */
export const fitScale = (size, room) => (size <= room || size <= 0 ? 1 : Math.max(SMALLEST, room / size));

/** Shrinks `text` when it does not fit in the page. Returns how to stop. */
export const keepFitting = (text) => {
  const main = text.closest("main");
  const measure = () => {
    const { paddingTop, paddingBottom } = getComputedStyle(main);
    const room = window.innerHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
    // Not its size on screen: that one is already shrunk.
    const size = text.offsetHeight;
    const scale = fitScale(size, room);
    text.style.transform = scale < 1 ? `scale(${scale})` : "";
    // The room it no longer takes, or the page could be scrolled.
    text.style.marginBottom = scale < 1 ? `${-Math.ceil(size * (1 - scale))}px` : "";
  };
  measure();
  // Another text, its letters arriving, the player opening or the phone turning.
  const sizes = new ResizeObserver(measure);
  sizes.observe(text);
  const player = new MutationObserver(measure);
  player.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  const theme = new MutationObserver(measure);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
  window.addEventListener("resize", measure);
  return () => {
    sizes.disconnect();
    player.disconnect();
    theme.disconnect();
    window.removeEventListener("resize", measure);
  };
};
