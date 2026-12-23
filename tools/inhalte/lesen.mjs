// Welche Inhalte gibt es? Liest js/inhalte/<art>/<id>/ vom Datenträger (ohne die Module auszuführen: auch files.mjs und
// sw-files.mjs brauchen das, bevor irgendetwas erzeugt ist). Beschreibung der Ordner: docs/inhalte.md
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
export const ORDNER = "js/inhalte", ERZEUGT = ORDNER + "/_erzeugt";
/** Arten in fester Reihenfolge; pflicht: Dateien, die jeder Ordner hat. ohne: Texte braucht die Art nicht */
export const ARTEN = {
  arenen:  { pflicht: ["daten.js", "texte.js", "bild.js"], darf: ["mechanik.js", "ton.js"] },
  koepfe:  { pflicht: ["daten.js", "texte.js", "bild.js", "mechanik.js"], darf: ["ton.js"] },
  tore:    { pflicht: ["daten.js", "texte.js", "bild.js"], darf: ["ton.js"] },
  schuhe:  { pflicht: ["daten.js", "texte.js", "bild.js"], darf: [] },
  baelle:  { pflicht: ["daten.js", "texte.js", "bild.js"], darf: [] },
  rahmen:  { pflicht: ["daten.js", "texte.js"], darf: ["bild.js"] },   // ohne bild.js: daten.style nennt den Rahmen, dessen Zeichnung gilt
  emotes:  { pflicht: ["daten.js", "texte.js", "bild.js"], darf: ["ton.js"] },
  emojis:  { pflicht: ["daten.js"], darf: [] },
  toene:   { pflicht: ["daten.js", "ton.js"], darf: [] },
};
export const SPRACHEN = ["de", "en", "es", "pt", "uk", "ru"];

/** Alle Inhalte: { art, id, pfad, dateien, status }, Reihenfolge: Art, dann id (unabhängig vom Dateisystem) */
export function inhalte() {
  const out = [];
  for (const art of Object.keys(ARTEN)) {
    const dir = join(ROOT, ORDNER, art); if (!existsSync(dir)) continue;
    for (const id of readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()) {
      const pfad = `${ORDNER}/${art}/${id}`, dateien = readdirSync(join(ROOT, pfad)).sort();
      if (!dateien.includes("daten.js")) throw new Error(`${pfad}/daten.js fehlt`);
      const m = /^\s*(?:id: *"[^"]*", *)?status: *"(aktiv|vorrat)"/m.exec(readFileSync(join(ROOT, pfad, "daten.js"), "utf8"));
      if (!m) throw new Error(`${pfad}/daten.js: status: "aktiv" oder status: "vorrat" fehlt (in der ersten Zeile, hinter id)`);
      out.push({ art, id, pfad, dateien, status: m[1] });
    }
  }
  return out;
}

const IM_SPIEL = ["bild.js", "mechanik.js", "ton.js"];   // Daten und Texte stehen schon in _erzeugt/, Tests gehören nicht ins Spiel
/**
 * Gehört die Datei zur Auslieferung? Aus js/inhalte nur Zeichnung, Mechanik und Ton; Inhalte auf Vorrat nur in der
 * Testfassung (vorrat = true). Alles außerhalb von js/inhalte: ja
 */
export function auslieferung(vorrat = false) {
  const weg = new Set(vorrat ? [] : inhalte().filter(x => x.status === "vorrat").map(x => x.pfad));
  return f => {
    if (!f.startsWith(ORDNER + "/")) return true;
    if (f.startsWith(ERZEUGT + "/")) return f.endsWith(".js");
    const [, , art, id, datei, tiefer] = f.split("/");
    return art === "werkzeug.js" || art === "zeichnen.js" || (!tiefer && IM_SPIEL.includes(datei) && !weg.has(`${ORDNER}/${art}/${id}`));
  };
}
