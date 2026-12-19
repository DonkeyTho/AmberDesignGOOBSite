// Local preview server for dist/ (Node standard library only).
//
// Mimics Cloudflare Pages closely enough to catch problems before deploying:
//   • applies the rules in dist/_headers (so CSP violations show up locally)
//   • serves dist/404.html with status 404 for unknown paths
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const distRoot = dist.endsWith(sep) ? dist : dist + sep;
const port = Number(process.env.PORT) || 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
};

/** Parse Cloudflare's _headers format into [{ pattern, set, remove }]. */
function parseHeaders(text) {
  const rules = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      // "/images/*" → /^\/images\/.*$/
      const source = line.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
      rules.push({ pattern: new RegExp(`^${source}$`), set: [], remove: [] });
    } else if (rules.length) {
      const entry = line.trim();
      if (entry.startsWith("!")) rules.at(-1).remove.push(entry.slice(1).trim().toLowerCase());
      else {
        const i = entry.indexOf(":");
        rules.at(-1).set.push([entry.slice(0, i).trim(), entry.slice(i + 1).trim()]);
      }
    }
  }
  return rules;
}

const headersFile = join(dist, "_headers");
const rules = existsSync(headersFile) ? parseHeaders(await readFile(headersFile, "utf8")) : [];

function headersFor(path) {
  const out = new Map();
  for (const rule of rules.filter((r) => r.pattern.test(path))) {
    rule.remove.forEach((name) => out.delete(name));
    for (const [name, value] of rule.set) {
      const key = name.toLowerCase();
      out.set(key, out.has(key) ? `${out.get(key)}, ${value}` : value);
    }
  }
  return Object.fromEntries(out);
}

const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  let path = urlPath.endsWith("/") ? `${urlPath}index.html` : urlPath;
  if (!extname(path) && existsSync(join(dist, `${path}.html`))) path += ".html"; // /flyer → flyer.html
  const file = normalize(join(dist, path));

  // Refuse anything that escapes dist/ (e.g. /../package.json), and never serve _headers.
  if (!file.startsWith(distRoot) || path === "/_headers") {
    res.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", ...headersFor(urlPath) });
    res.end(body);
  } catch {
    const notFound = join(dist, "404.html");
    const body = existsSync(notFound) ? await readFile(notFound) : "Not found";
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8", ...headersFor(urlPath) });
    res.end(body);
  }
});

// If the port is taken (e.g. another preview is still running), try the
// next one instead of crashing.
const MAX_TRIES = 10;
let current = port;

server.on("error", (err) => {
  if (err.code === "EADDRINUSE" && current < port + MAX_TRIES - 1) {
    console.warn(`Port ${current} is busy, trying ${current + 1}...`);
    server.listen(++current);
  } else {
    console.error(err.code === "EADDRINUSE"
      ? `✖ Ports ${port}–${current} are all busy. Close the other preview (Ctrl+C in its terminal) and retry.`
      : err);
    process.exit(1);
  }
});

server.listen(current, () => {
  console.log(`Preview: http://localhost:${current}  (applying ${rules.length} _headers rules)`);
  console.log("Press Ctrl+C to stop.");
});
