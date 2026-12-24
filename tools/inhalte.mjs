// Inhalte (js/inhalte, Anleitung docs/inhalte.md): alles Erzeugte auf einmal.
//   npm run inhalte                      Listen, Texte, sw.js, index.html und supabase/catalog.sql schreiben
//   npm run inhalte -- vorschau [koepfe/<id> …]  Vorschaubilder für die Infoseiten: fehlende, oder die genannten neu
//   npm run inhalte -- --pruefen         nur prüfen (läuft im Lint)
//   npm run inhalte -- neu <art> <id>    neuen Ordner aus der Vorlage anlegen (auf Vorrat)
//   npm run inhalte -- aktiv <art> <id> …  freischalten: nächster freier Platz, samt Umgebungston bzw. Kopf (zurück: vorrat <art> <id> …)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARTEN, BRAUCHT, inhalte } from "./inhalte/lesen.mjs";
import { listen } from "./inhalte/erzeugen.mjs";
import { pruefe } from "./inhalte/pruefen.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), at = f => join(ROOT, f);
const [befehl, art, ...ids] = process.argv.slice(2).filter(a => a !== "--");
const ende = text => { console.error(text); process.exit(1); };

const PLATZ = /platz: (\d+)/, daten = x => at(x.pfad + "/daten.js"), platzVon = x => +(PLATZ.exec(readFileSync(daten(x), "utf8")) || [0, 0])[1];
/** Zwei Zweige haben unabhängig freigegeben und denselben Platz vergeben: der alphabetisch zweite rückt ans Ende */
function entzerre() {
  for (const a of Object.keys(ARTEN)) {
    const l = inhalte().filter(x => x.art === a && x.status === "aktiv"), belegt = new Set();
    for (const x of l) { const p = platzVon(x); if (!belegt.has(p)) { belegt.add(p); continue; } const neu = Math.max(...l.map(platzVon)) + 1; writeFileSync(daten(x), readFileSync(daten(x), "utf8").replace(PLATZ, `platz: ${neu}`)); belegt.add(neu); console.log(`${a}/${x.id}: platz ${p} war doppelt vergeben, jetzt ${neu}`); }
  }
}

if (befehl === "neu") { const { neu } = await import("./inhalte/vorlage.mjs"); neu(art, ids[0]); }
/** Einen Inhalt samt allem, was er braucht, freigeben oder zurücklegen; vorher: Datei -> alter Text, falls danach etwas nicht passt */
function stelle(a, id, status, vorher) {
  const alle = inhalte(), x = alle.find(q => q.art === a && q.id === id); if (!x || x.status === status) return;
  const f = daten(x), s = readFileSync(f, "utf8"), platz = Math.max(0, ...alle.filter(q => q.art === a).map(platzVon)) + 1; vorher.set(f, s);
  writeFileSync(f, s.replace(/status: "(?:aktiv|vorrat)"(?:, platz: \d+)?/, () => (status === "vorrat" ? 'status: "vorrat"' : `status: "aktiv", platz: ${platz}`)));
  if (status === "aktiv") for (const [feld, dort] of Object.entries(BRAUCHT)) { const m = new RegExp(`\\b${feld}: "([^"]+)"`).exec(s); if (m) stelle(dort, m[1], status, vorher); }
}
if (befehl === "aktiv" || befehl === "vorrat") {
  if (!ids.length) ende(`Welche? npm run inhalte -- ${befehl} <art> <id> …`);
  for (const id of ids) if (!inhalte().some(q => q.art === art && q.id === id)) ende(`Gibt es nicht: ${art}/${id}`);
  const vorher = new Map(); for (const id of ids) stelle(art, id, befehl, vorher);
  const maengel = await pruefe(); if (maengel.length) { for (const [f, s] of vorher) writeFileSync(f, s); ende("Alles bleibt, wie es war:\n  " + maengel.join("\n  ")); }
  for (const f of vorher.keys()) console.log(`${f.split(/[\\/]/).slice(-3, -1).join("/")}: ${befehl}`);
  console.log("Vor dem Ausliefern: docs/inhalte.md, „Freigeben“ (Katalog, VERSION).");
}
if (befehl && !["neu", "aktiv", "vorrat", "vorschau", "--pruefen"].includes(befehl)) ende(`Unbekannt: ${befehl}\nArten: ${Object.keys(ARTEN).join(", ")}`);

if (befehl === "vorschau") { const { vorschau } = await import("./inhalte/vorschau.mjs"); await vorschau(process.argv.slice(3).filter(a => a.includes("/"))); process.exit(0); }

// Was von den Listen abhängt, läuft in eigenen Prozessen: sie sollen die frisch geschriebenen Dateien lesen
const folge = (prog, ...args) => { const r = spawnSync(process.execPath, [at(prog), ...args], { stdio: "inherit" }); if (r.status) process.exit(r.status); };
if (befehl !== "--pruefen") entzerre();
const fehler = await pruefe();
if (fehler.length) ende("Inhalte nicht in Ordnung:\n  " + fehler.join("\n  "));
const soll = await listen(), alt = Object.entries(soll).filter(([f, s]) => !existsSync(at(f)) || readFileSync(at(f), "utf8") !== s).map(([f]) => f);
if (befehl === "--pruefen") {
  if (alt.length) ende(`Nicht aktuell (npm run inhalte): ${alt.join(", ")}`);
  const { fehlend } = await import("./inhalte/vorschau.mjs"), f = fehlend(); if (f.length) ende(`Vorschaubilder fehlen (npm run inhalte -- vorschau): ${f.map(x => `${x.art}/${x.id}`).join(", ")}`);
  folge("tools/sw-files.mjs", "--pruefen"); folge("tools/gen-catalog.mjs", "--pruefen");
} else {
  for (const f of alt) writeFileSync(at(f), soll[f]);
  console.log(alt.length ? "geschrieben: " + alt.join(", ") : "Listen waren aktuell");
  folge("tools/sw-files.mjs"); folge("tools/gen-catalog.mjs");
  const { fehlend } = await import("./inhalte/vorschau.mjs"), f = fehlend(); if (f.length) console.log(`Vorschaubilder fehlen (npm run inhalte -- vorschau): ${f.map(x => x.id).join(", ")}`);
}
