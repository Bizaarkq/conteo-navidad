// Draws the icons of the installed app and the link previews from the themes, with headless Chrome,
// into public/assets/icons. Run it after changing the hanging object of a theme: npm run icons
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const TYPES = { ".js": "text/javascript", ".html": "text/html" };
const output = join(process.cwd(), "public/assets/icons");
await mkdir(output, { recursive: true });

let finish;
const finished = new Promise((resolve) => (finish = resolve));
const bodyOf = async (request) => {
  const parts = [];
  for await (const part of request) parts.push(part);
  return Buffer.concat(parts);
};
const server = createServer(async (request, response) => {
  const path = normalize(new URL(request.url, "http://localhost").pathname);
  try {
    if (request.method === "POST") {
      const body = await bodyOf(request);
      const name = path.match(/^\/save\/([a-z0-9-]+\.(?:png|jpg))$/)?.[1];
      if (name) await writeFile(join(output, name), body);
      response.end();
      if (path === "/done") finish(body.toString());
      return;
    }
    const body = await readFile(join(process.cwd(), path));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    response.writeHead(404).end();
  }
}).listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));

const profile = await mkdtemp(join(tmpdir(), "icons-"));
const chrome = spawn(process.env.CHROME ?? "google-chrome", [
  "--headless=new", "--no-first-run", `--user-data-dir=${profile}`, "--remote-debugging-port=0",
  `http://127.0.0.1:${server.address().port}/scripts/icons.html`,
]);
const timer = setTimeout(() => finish("Chrome took too long"), 60_000);
const error = await finished;
clearTimeout(timer);
const closed = new Promise((resolve) => chrome.once("close", resolve));
chrome.kill();
await closed;
server.closeAllConnections();
server.close();
await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
if (error) throw new Error(error);
console.log(output);
