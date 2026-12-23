// Kleiner statischer Server für Tests und lokale Entwicklung: node tools/serve.mjs [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".wav": "audio/wav" };

/** gebaut: Dateien, die in der Auslieferung anders sind (gebündelte Inhalte, tools/files.mjs), so liefern: für alles rund um den Service Worker */
export async function serve(port = 0, { gebaut = false } = {}) {
  const anders = gebaut ? await (await import("./files.mjs")).ausgeliefert() : {};
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (path.endsWith("/")) path += "index.html";
      const file = normalize(join(ROOT, path));
      if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
      const body = anders[path.slice(1)] ?? await readFile(file);
      res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
    } catch {
      // wie GitHub Pages: unbekannte Adresse bekommt 404.html mit Status 404
      const page = await readFile(join(ROOT, "404.html")).catch(() => null);
      res.writeHead(404, page ? { "content-type": "text/html" } : {}).end(page ?? undefined);
    }
  });
  return new Promise(ok => { server.listen(port, "127.0.0.1", () => ok({ server, url: `http://127.0.0.1:${server.address().port}` })); });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await serve(+(process.argv[2] || 8765));
  console.log("Headstars läuft auf " + url);
}
