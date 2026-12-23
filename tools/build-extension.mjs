// Baut die Chrome-Erweiterung (MV3): npm run build:extension
// dist/extension/ = Spieldateien (tools/files.mjs, ohne reine Web-Dateien; angepasst und auf fremden Code geprüft in
// tools/extension-code.mjs) + extension/ (Manifest, Texte je Sprache in _locales, Hintergrund-Skript, Symbole),
// dazu dist/headstars-extension-<version>.zip für den Chrome Web Store. Die Version kommt aus package.json. Braucht das zip-Programm.
// --dev: dist/extension-dev/ ohne Zip, mit festem "key" im Manifest (gleiche ID bei jedem Laden, für Tests und
// js/bridge/origins.js). Der Store-Build bleibt ohne "key": die Store-ID vergibt der Store.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { adapt, problems } from "./extension-code.mjs";
import { ROOT, ausgeliefert, gameFiles } from "./files.mjs";

// Öffentlicher Schlüssel der Dev-Erweiterung (darf ins Repo). Den privaten Schlüssel gibt es nicht mehr: zum Laden
// entpackter Erweiterungen braucht Chrome nur diesen. ID = erste 32 Hex-Zeichen von SHA-256(Schlüssel), 0-f → a-p.
const DEV_KEY = "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAv7UbRdc1AnZQngh2dp2pCyy9st2Kyqy4qdOjhUdp1SgJAhXQBotHCTtSn1iMuAKCwaLu6UxjAju6/H8gWUquZ/qMYXpMDmkEso6iVVTzeLdlzma3nm2uCa+KXQuBHv9JLN0ii3anDEvpaTZ0/jCGyFkA1o3ax6moYrJy6KjzQXDbGE4dCNVCGY/Jry0lml2w0YlUSNWYB0H3UXzWievMFxIXSKJyk4u//e5rm2K9N25b6yc32bBgaAP6AkYh6DrpzZ7uTkQBYozR3EdsUmfmq3dhglI5IGPwSRAJgJz6LSshc5E5QbCaV58AKe9CIfzNJO5wjREmAUcvZAGBRnEV5QIDAQAB";
const extensionId = key => createHash("sha256").update(Buffer.from(key, "base64")).digest("hex").slice(0, 32)
  .replace(/./g, h => String.fromCharCode(97 + parseInt(h, 16)));

const dev = process.argv.includes("--dev");
if (!dev && spawnSync("zip", ["-v"]).error) { console.error("zip fehlt (sudo apt install zip)"); process.exit(1); }

const { version } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
if (!/^\d+(\.\d+){0,3}$/.test(version || "")) throw new Error("package.json: version fehlt oder passt nicht zu Chrome (1 bis 4 Zahlen mit Punkt): " + version);
const SRC = join(ROOT, "extension"), DIST = join(ROOT, "dist"), OUT = join(DIST, dev ? "extension-dev" : "extension");
const ZIP = join(DIST, `headstars-extension-${version}.zip`);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
if (!dev) for (const f of readdirSync(DIST)) if (/^headstars-extension-.*\.zip$/.test(f)) rmSync(join(DIST, f));
const game = gameFiles(), anders = await ausgeliefert();
for (const f of game) {
  const src = readFileSync(join(ROOT, f), "utf8"), out = adapt(f, anders[f] ?? src);
  cpSync(join(ROOT, f), join(OUT, f));
  if (out !== src) writeFileSync(join(OUT, f), out);
}
for (const f of readdirSync(SRC)) {
  if (f === "manifest.json") continue;
  if (existsSync(join(OUT, f))) throw new Error("extension/" + f + " überschreibt eine Spieldatei");
  cpSync(join(SRC, f), join(OUT, f), { recursive: true });
}
const manifest = { ...JSON.parse(readFileSync(join(SRC, "manifest.json"), "utf8")), version };
if ("key" in manifest) throw new Error("extension/manifest.json: kein \"key\" eintragen, den setzt nur --dev");
if (dev) manifest.key = DEV_KEY;
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

// Verweise im Manifest müssen im Paket liegen; Chrome lehnt Namen mit _ am Anfang ab (reserviert), außer _locales
const refs = [...Object.values(manifest.icons || {}), ...Object.values(manifest.action?.default_icon || {}), manifest.background?.service_worker,
  `_locales/${manifest.default_locale}/messages.json`].filter(Boolean);
for (const r of refs) if (!existsSync(join(OUT, r))) throw new Error("manifest.json verweist auf fehlende Datei: " + r);
for (const f of readdirSync(OUT)) if (f.startsWith("_") && f !== "_locales") throw new Error("Chrome lehnt Dateien mit _ am Anfang ab: " + f);
// Der Store lehnt ein zweites manifest.json irgendwo im Paket ab (PKG_INVALID_ZIP)
const twin = game.find(f => f.endsWith("/manifest.json"));
if (twin) throw new Error("Zweites manifest.json im Paket, anders benennen: " + twin);
const bad = problems(OUT);
if (bad.length) { console.error("Paket nicht zulässig:\n  " + bad.join("\n  ")); process.exit(1); }

if (dev) {
  console.log(`dist/extension-dev: ${game.length} Spieldateien, Version ${version}, ID ${extensionId(DEV_KEY)}`);
  process.exit(0);
}
execFileSync("zip", ["-q", "-r", "-X", ZIP, "."], { cwd: OUT, stdio: "inherit" });
console.log(`dist/extension: ${game.length} Spieldateien, Version ${version}; ${ZIP.slice(ROOT.length)}: ${(statSync(ZIP).size / 1048576).toFixed(1)} MB`);
