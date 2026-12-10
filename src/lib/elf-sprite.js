// Original pixel-art elf (one of Santa's helpers) with a snow shovel, facing right.
// Each character is one pixel; "." is transparent.
export const ELF_PALETTE = {
  W: "#ffffff",
  G: "#1f7a34",
  g: "#2fa84a",
  S: "#f6c9a0",
  K: "#2b1608",
  P: "#e86a7a",
  R: "#c8141e",
  r: "#8f0b12",
  Y: "#ffd24a",
  B: "#6b3b14",
  M: "#b9c6d3",
  m: "#7d8c9c",
};

const HEAD = [
  "......WW........",
  ".....gGW........",
  "....gGGG........",
  "...gGGGGG.......",
  "..WWWWWWWW......",
  ".SSSSSSSSSS.....",
  "..SSKSSSKSS.....",
  "..SPSSSSSPS.....",
  "...SSSKKSS......",
  "...RRRRRRR......",
  "..rRRRRRRRSB....",
  "..rRRRRRRRSSB...",
  "..YYYYKYYY...B..",
  "...RRRRRR.....B.",
];

/** Two walking frames: legs apart, then together. */
export const ELF_FRAMES = [
  [...HEAD, "...gg..gg.....B.", "...gg..gg....MMM", "..KKK..KKK...mMM"],
  [...HEAD, "....gggg......B.", "....gg.gg....MMM", "...KKK.KKK...mMM"],
];
