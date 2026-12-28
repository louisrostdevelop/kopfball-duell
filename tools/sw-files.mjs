// Schreibt die Liste der Dateien, die der Service Worker vorab speichert, in sw.js, und die Vorab-Ladeliste der Module in
// index.html (node tools/sw-files.mjs).
// Der Test tests/sim/sw.test.mjs prüft, dass die Liste aktuell ist. Grundlage: die Spieldateien aus tools/files.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { ROOT, gameFiles, siteFiles } from "./files.mjs";
import { auslieferung } from "./inhalte/lesen.mjs";

const REST = ["vendor/peerjs.min.js", "vendor/qrcode.js", "icons/icon-192.png", "icons/wordmark.webp", "manifest.webmanifest", "css/style.css", "index.html"];
export function coreFiles() {
  const game = gameFiles();
  for (const f of REST) if (!game.includes(f)) throw new Error("tools/sw-files.mjs: keine Spieldatei: " + f);
  // alle Skripte der Webseite außer js/admin (Admin-Dashboard) und js/bridge (Captcha-Brücke): beide brauchen ohnehin
  // Netz (bis auf origins.js: die Kennungen der Erweiterung lädt auch js/main.js). Also auch js/landing-src.js der Infoseiten
  const js = siteFiles().filter(f => f.startsWith("js/") && f.endsWith(".js") && (f === "js/bridge/origins.js" || !/^js\/(admin|bridge)\//.test(f)));
  // Schrift-Teilmengen für Kyrillisch nicht vorab: lädt nur, wer die Sprache nutzt (danach im Cache)
  const fonts = game.filter(f => f.startsWith("fonts/") && f.endsWith(".woff2") && !/-cyrillic\.woff2$/.test(f));
  return ["./", ...[...REST, ...js, ...fonts].sort()];
}
export function renderList(files) {
  const lines = []; let cur = "  ";
  for (const f of files.map(x => JSON.stringify(x))) { if (cur.length + f.length > 110) { lines.push(cur.trimEnd()); cur = "  "; } cur += f + ", "; }
  lines.push(cur.replace(/, $/, ""));
  return "const CORE = [\n" + lines.join("\n") + "\n];";
}
/** Alle Module, die js/main.js fest importiert (auch über andere), sortiert, ohne main.js selbst und ohne die Ordner der Inhalte (ausgeliefert stecken sie in den Listen) */
export function moduleFiles(start = "js/main.js") {
  const seen = new Set([start]);
  for (const f of seen) {
    const text = readFileSync(join(ROOT, f), "utf8");
    for (const m of text.matchAll(/^(?:import|export)\b[^;"']*?from\s*"(\.[^"]+)"|^import\s*"(\.[^"]+)"/gm)) { const p = posix.join(posix.dirname(f), m[1] || m[2]); if (auslieferung(p)) seen.add(p); }
  }
  seen.delete(start);
  return [...seen].sort();
}
/** Block für index.html: der Browser holt alle Module gleichzeitig, statt eine Import-Ebene nach der anderen zu entdecken */
export const PRELOAD = /<!-- Module vorab[\s\S]*?<!-- \/Module vorab -->\n/;
export const renderPreload = files => "<!-- Module vorab laden (node tools/sw-files.mjs) -->\n" + files.map(f => `<link rel="modulepreload" href="${f}">\n`).join("") + "<!-- /Module vorab -->\n";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const p = join(ROOT, "sw.js"), h = join(ROOT, "index.html"), sw = readFileSync(p, "utf8"), html = readFileSync(h, "utf8");
  if (!PRELOAD.test(html)) throw new Error("index.html: Block „Module vorab“ fehlt");
  const neu = [[p, sw, sw.replace(/const CORE = \[[\s\S]*?\];/, renderList(coreFiles()))], [h, html, html.replace(PRELOAD, renderPreload(moduleFiles()))]].filter(([, a, b]) => a !== b);
  if (process.argv.includes("--pruefen")) { if (neu.length) { console.error("Nicht aktuell (npm run inhalte): Dateilisten in sw.js und index.html"); process.exit(1); } }
  else { for (const [f, , b] of neu) writeFileSync(f, b); console.log(neu.length ? "sw.js und index.html aktualisiert" : "sw.js und index.html waren aktuell"); }
}
