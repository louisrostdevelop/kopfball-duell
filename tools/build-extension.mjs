// Baut die Chrome-Erweiterung (MV3): npm run build:extension
// dist/extension/ = Spieldateien (tools/files.mjs, ohne reine Web-Dateien) + extension/ (Manifest, Hintergrund-Skript),
// dazu dist/headstars-extension-<version>.zip. Die Version kommt aus package.json. Braucht das zip-Programm.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT, gameFiles } from "./files.mjs";

const { version } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
if (!/^\d+(\.\d+){0,3}$/.test(version || "")) throw new Error("package.json: version fehlt oder passt nicht zu Chrome (1 bis 4 Zahlen mit Punkt): " + version);
const SRC = join(ROOT, "extension"), DIST = join(ROOT, "dist"), OUT = join(DIST, "extension");
const ZIP = join(DIST, `headstars-extension-${version}.zip`);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
for (const f of readdirSync(DIST)) if (/^headstars-extension-.*\.zip$/.test(f)) rmSync(join(DIST, f));
const game = gameFiles();
for (const f of game) cpSync(join(ROOT, f), join(OUT, f));
for (const f of readdirSync(SRC)) {
  if (f === "manifest.json") continue;
  if (existsSync(join(OUT, f))) throw new Error("extension/" + f + " überschreibt eine Spieldatei");
  cpSync(join(SRC, f), join(OUT, f), { recursive: true });
}
const manifest = { ...JSON.parse(readFileSync(join(SRC, "manifest.json"), "utf8")), version };
writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

// Verweise im Manifest müssen im Paket liegen; Chrome lehnt Namen mit _ am Anfang ab (reserviert)
const refs = [...Object.values(manifest.icons || {}), ...Object.values(manifest.action?.default_icon || {}), manifest.background?.service_worker].filter(Boolean);
for (const r of refs) if (!existsSync(join(OUT, r))) throw new Error("manifest.json verweist auf fehlende Datei: " + r);
for (const f of readdirSync(OUT)) if (f.startsWith("_")) throw new Error("Chrome lehnt Dateien mit _ am Anfang ab: " + f);

execFileSync("zip", ["-q", "-r", "-X", ZIP, "."], { cwd: OUT, stdio: "inherit" });
console.log(`dist/extension: ${game.length} Spieldateien, Version ${version}; ${ZIP.slice(ROOT.length)}: ${(statSync(ZIP).size / 1048576).toFixed(1)} MB`);
