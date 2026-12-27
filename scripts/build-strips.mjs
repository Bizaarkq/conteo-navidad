// Turns every animated gif in public/assets/gifs into a vertical strip of square frames for
// compact mode: the browser decodes it once and then only slides it. Run: npm run strips
import { mkdir, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const SOURCE = "public/assets/gifs";
const TARGET = "public/assets/strips";
const MANIFEST = "src/data/strips.json";
const SIZE = 160;
const RADIUS = 14;
const FRAME_MS = 100;
// Two seconds of dance: about 2 MB per strip once decoded.
const MAX_FRAMES = 20;

const corners = Buffer.from(
  `<svg width="${SIZE}" height="${SIZE}"><rect width="${SIZE}" height="${SIZE}" rx="${RADIUS}" /></svg>`,
);

/** Index of the source frame showing at `time`. */
const frameAt = (delays, time) => {
  let end = 0;
  for (let i = 0; i < delays.length; i++) {
    end += delays[i];
    if (time < end) return i;
  }
  return delays.length - 1;
};

const buildStrip = async (file) => {
  const { delay } = await sharp(`${SOURCE}/${file}`, { pages: -1 }).metadata();
  const duration = delay.reduce((sum, value) => sum + value, 0);
  const count = Math.max(1, Math.min(MAX_FRAMES, Math.round(duration / FRAME_MS)));
  const frames = [];
  for (let i = 0; i < count; i++) {
    const input = await sharp(`${SOURCE}/${file}`, { page: frameAt(delay, i * FRAME_MS) })
      .resize(SIZE, SIZE, { fit: "cover" })
      .ensureAlpha()
      .composite([{ input: corners, blend: "dest-in" }])
      .png()
      .toBuffer();
    frames.push({ input, left: 0, top: i * SIZE });
  }
  await sharp({ create: { width: SIZE, height: SIZE * count, channels: 4, background: "#0000" } })
    .composite(frames)
    .webp({ quality: 75 })
    .toFile(`${TARGET}/${file}`);
  return [file, count];
};

await mkdir(TARGET, { recursive: true });
const files = (await readdir(SOURCE)).filter((file) => file.endsWith(".webp")).sort();
const entries = [];
for (const file of files) entries.push(await buildStrip(file));
await writeFile(MANIFEST, `${JSON.stringify(Object.fromEntries(entries), null, 2)}\n`);
