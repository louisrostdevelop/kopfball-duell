// Die eine Liste, was ausgeliefert wird: Webseite (tools/build-site.mjs), Chrome-Erweiterung (tools/build-extension.mjs)
// und die Dateien, die der Service Worker vorab speichert (tools/sw-files.mjs).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { pageDirs } from "./gen-seo.mjs";
import { auslieferung } from "./inhalte/lesen.mjs";
import { listen } from "./inhalte/erzeugen.mjs";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));
const rel = p => relative(ROOT, p).split("\\").join("/");
const walk = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
/** Datei oder Ordner (rekursiv) → Dateipfade relativ zum Repo */
const expand = entry => { const p = join(ROOT, entry); return statSync(p).isDirectory() ? walk(p).map(rel) : [entry]; };
const under = (f, entry) => f === entry || f.startsWith(entry + "/");

/** Das Spiel selbst: läuft auf der Webseite und in der Erweiterung */
const GAME = ["index.html", "manifest.webmanifest", "LICENSE", "js", "css", "fonts", "icons", "vendor", "audio"];
/** Nur auf der Webseite: Infoseiten (SEO) samt Stil und Skript, Fehlerseite, Vorschaubild für Links, Admin-Dashboard,
 *  Captcha-Brücke für die Erweiterung (die bettet sie von headstars.app ein), Rechtstexte (die Erweiterung verlinkt sie
 *  auf headstars.app), Support-Seite, Service Worker, Domain und Suchmaschinen-Dateien. Dazu der Web-Adapter und das Captcha-Skript von
 *  Cloudflare: fremder Code ist im Chrome Web Store verboten, den Import in js/main.js nimmt tools/extension-code.mjs heraus. */
const WEB_ONLY = [...pageDirs(), "landing", "css/landing.css", "js/landing-src.js", "404.html", "og.jpg",
  "admin.html", "js/admin", "css/admin.css", "captcha.html", "js/bridge", "legal", "support",
  "js/adapters/platform/web.js", "js/adapters/platform/ticker-worker.js", "js/adapters/server/turnstile.js", "sw.js", "CNAME", "robots.txt", "sitemap.xml"];

/** Alle Dateien der Webseite (headstars.app), sortiert */
export function siteFiles() {
  const entries = [...new Set([...GAME, ...WEB_ONLY])];
  for (const e of entries) if (!existsSync(join(ROOT, e))) throw new Error("tools/files.mjs: fehlt: " + e);
  return [...new Set(entries.flatMap(expand))].filter(auslieferung).sort();
}
/** Dateien des Spiels ohne die reinen Web-Dateien (Chrome-Erweiterung), sortiert */
export function gameFiles() {
  return siteFiles().filter(f => !WEB_ONLY.some(e => under(f, e)));
}
/**
 * Dateien, die in der Auslieferung anders aussehen als im Repo: die Listen der Inhalte sind gebündelt und ohne den Vorrat; in
 * der Testfassung mit ihm und mit der Kennung in index.html (js/content/bestand.js). Liefert Datei -> Inhalt
 */
export async function ausgeliefert(vorrat = false) {
  const out = await listen({ aktiv: !vorrat, gebuendelt: true });
  if (vorrat) {
    const html = readFileSync(join(ROOT, "index.html"), "utf8"); out["index.html"] = html.replace(/<html /, '<html data-fassung="test" ');
    if (out["index.html"] === html) throw new Error("index.html: <html …> nicht gefunden");
  }
  return out;
}
