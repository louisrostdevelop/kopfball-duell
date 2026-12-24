// Schichten-Regeln: wer darf wen importieren? Verhindert, dass der Kern an Browser oder Server gebunden wird.
//   content/  Spielinhalte           -> nichts außer content/
//   core/     Spiellogik, KI, Regeln -> content/, core/
//   inhalte/  steckbare Inhalte      -> daten.js, texte.js: nichts; mechanik.js: werkzeug.js; ton.js: nichts; bild.js: zeichnen.js, content/, core/, ui/
//             Die übrigen Schichten greifen nur auf die erzeugten Listen zu, jede auf ihre: content/ Daten und Texte,
//             core/ Mechanik, ui/ Bilder, adapters/ Töne
//   ports/    Schnittstellen         -> nichts
//   adapters/ Browser, Netz, Speicher-> nichts aus app/, ui/, core/ (eigenständig austauschbar)
//   app/, ui/ Ablauf und Oberfläche  -> alles außer adapters/ (Adapter nur über app/services.js)
//   main.js   setzt alles zusammen   -> alles
//   admin/    Admin-Dashboard (eigene Seite admin.html) -> content/, adapters/, ports/ (wie main.js ohne Spiel)
//   bridge/   Captcha-Brücke für die Erweiterung (eigene Seite captcha.html) -> content/, adapters/; erlaubte Herkünfte in bridge/origins.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, dirname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const JS = fileURLToPath(new URL("../../js/", import.meta.url));
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".js") ? [p] : []; });
const layer = p => { const r = relative(JS, p).split("/"); return r.length === 1 ? r[0] : r[0]; };
const ALLOWED = {
  content: ["content"],
  core: ["content", "core"],
  ports: ["ports"],
  adapters: ["adapters", "ports"],
  app: ["content", "core", "app", "ui", "ports"],
  ui: ["content", "core", "app", "ui", "ports"],
  admin: ["admin", "content", "adapters", "ports"],
  bridge: ["bridge", "content", "adapters"],
  "main.js": null,
};
const LISTEN = { content: ["daten.js", "texte.js"], core: ["mechanik.js"], ui: ["bilder.js", "wetter.js"], adapters: ["toene.js"] };
const INHALT = { "daten.js": [], "texte.js": [], "ton.js": [], "mechanik.js": ["werkzeug.js"], "bild.js": ["zeichnen.js", "content", "core", "ui"], "wetter.js": ["zeichnen.js"], "werkzeug.js": ["content", "core"], "zeichnen.js": ["content", "core", "ui"] };

for (const file of walk(JS)) {
  const from = layer(file), r = relative(JS, file).split("/"), erzeugt = r[1] === "_erzeugt";
  const allowed = from === "inhalte" ? (erzeugt ? null : INHALT[r.at(-1)]) : ALLOWED[from];
  if (allowed === null) continue;
  const src = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const specs = [...src.matchAll(/(?:^|\n)\s*import[^"'\n]*["'](\.[^"']+)["']/g)].map(m => m[1]);
  test(`${relative(JS, file)} hält sich an die Schichten`, () => {
    for (const s of specs) {
      const ziel = normalize(join(dirname(file), s)), rel = relative(JS, ziel).split("/");
      if (rel[0] === "inhalte" && rel[1] === "_erzeugt") { assert.ok((LISTEN[from] || []).includes(rel[2]), `${relative(JS, file)} darf ${s} nicht importieren`); continue; }
      const to = rel[0] === "inhalte" ? rel.at(-1) : layer(ziel);
      assert.ok(allowed.includes(to), `${relative(JS, file)} darf ${s} (${to}) nicht importieren`);
    }
  });
}
