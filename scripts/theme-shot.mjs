// Draws a theme to dist-themes/<id>.png with headless Chrome. Usage: npm run theme:shot -- <id>
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const id = process.argv[2];
if (!/^[a-z-]+$/.test(id ?? "")) throw new Error("Usage: npm run theme:shot -- <id>");
const TYPES = { ".js": "text/javascript", ".html": "text/html" };
const server = createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://localhost").pathname);
  try {
    const body = await readFile(join(process.cwd(), path));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));

await mkdir("dist-themes", { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "theme-shot-"));
const output = join(process.cwd(), "dist-themes", `${id}.png`);
const chrome = spawn(process.env.CHROME ?? "google-chrome", [
  "--headless=new", "--no-first-run", "--hide-scrollbars", "--enable-logging=stderr", `--user-data-dir=${profile}`,
  "--window-size=1700,1230", "--virtual-time-budget=6000", `--screenshot=${output}`,
  `http://127.0.0.1:${server.address().port}/scripts/theme-preview.html?id=${id}`,
]);
let log = "";
chrome.stderr.on("data", (data) => (log += data));
const timer = setTimeout(() => chrome.kill(), 45_000);
await new Promise((resolve) => chrome.once("close", resolve));
clearTimeout(timer);
server.close();
await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
const errors = log.split("\n").filter((line) => /CONSOLE.*(Error|error)/.test(line));
errors.forEach((line) => console.error(line));
console.log(output);
process.exit(errors.length ? 1 : 0);
