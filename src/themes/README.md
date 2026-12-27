# Holiday themes

One file per holiday, `src/themes/<id>.js`, with a default export. Everything is drawn in code on canvas; the module must not touch the DOM when it is imported and must not load images. See `ano-nuevo.js` for a complete example.

```js
export default {
  id: "san-valentin",
  background: "#7a1030",       // flat colour shown until the scene is painted
  pixelated: false,            // true: everything is painted at low resolution and enlarged
  font: { family: '"Baloo 2"', google: "Baloo+2:wght@700" }, // a Google Font with ñ, ¡ and accents
  colors: {
    number: "#fff",            // the big number
    numberShadow: "#c2185b",   // its hard shadow
    text: "#fff",              // the other lines
    outline: "#3b0716",        // outline of every text
    accent: "#ffd1dc",         // clock digits, borders
  },
  lights: ["255,120,160", "255,210,120", "255,255,255", "200,120,255"], // four "r,g,b" light spots
  paintScene(ctx, width, height) {},           // the still background, painted once per size
  object: {                                     // what hangs from the top and turns
    width: 200, height: 240, fps: 12,           // its own units; y = 0 is the top of the screen
    paint(ctx, time) {},                        // time in seconds; the canvas is already cleared
  },
  particles: {                                  // what falls instead of snow
    sprites: [{ width: 14, height: 12, paint(ctx) {} }], // 3 to 8 small drawings, in px
    density: 1,                                 // 1 = as many as the snowflakes
    speed: [30, 70], sway: [10, 30],            // px per second
    spin: true,                                 // turn while falling
    pile: ["#ff8fab", "#ffc2d1", "#c9184a"],    // colours of the heap on the ground
  },
  flyer: {                                      // what crosses the sky now and then, facing right
    width: 220, height: 110, frames: 4,
    paint(ctx, frame) {},
  },
  gift: {                                       // what is opened to start the party
    label: "la caja de chocolates",             // completes "Sorpresa: abrir ..."
    burst: ["💘", "🌹"],                        // emojis thrown when it opens
    width: 100, height: 100, paint(ctx) {},
  },
  createEffects({ light }) {},                  // optional, only for pixelated themes; light: slow device
  secret(width, height) {},                     // optional: { x, y, size, visible } of the retro record, in px
  thread(width, height) {},                     // optional: { x, y, size } of the loose thread, in px
};
```

## Rules

- `paintScene` gets any size, from 390x844 (phone) to 1920x1080 (TV), or low-resolution pixels when `pixelated`. Compose for both: main elements at the sides and the bottom. It must give the same picture every time (use a seeded random, not `Math.random`).
- Keep the centre calm: the object covers the top centre (about 27% of the height) and the countdown is read right under it, down to 65% of the height. The bottom centre 230 px hold the gift and the player.
- Turning must look like turning (columns of a sphere, squeezed widths, a side view that comes and goes), in a loop without jumps.
- It has to run on a TV: `object.paint` under about 200 path fills per frame (pixel art may use more small squares). No `filter`, `shadowBlur`, or per-pixel loops on large canvases. The scene is painted once, so detail there is free.
- Text inside the drawings: avoid it. No real people, brands or copies of existing works.

## Preview

`npm run theme:shot -- <id>` writes `dist-themes/<id>.png` with the TV and phone layouts, four moments of the object turning, the particles and the flyer. `THEME=<id> npm test` checks the contract.
