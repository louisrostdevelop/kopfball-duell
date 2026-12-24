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
  emojis:  { pflicht: ["daten.js"], darf: ["bild.js", "texte.js"] },
  modi:    { pflicht: ["daten.js", "texte.js", "bild.js"], darf: ["mechanik.js", "ton.js"] },   // Spielmodi, Minispiele, Bosse: eigene Bühne mit Regeln
  toene:   { pflicht: ["daten.js", "ton.js"], darf: [] },
};
/** Felder in daten.js, die einen anderen Inhalt nennen: ohne ihn fehlte der Auslieferung der Umgebungston bzw. der gezeichnete Kopf */
export const BRAUCHT = { ton: "toene", kopf: "koepfe" };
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
      if (dateien.some(f => /\.js$/.test(f) && /^(<{7}|>{7}) /m.test(readFileSync(join(ROOT, pfad, f), "utf8")))) throw new Error(`Ungelöster Konflikt in ${pfad}: erst von Hand lösen, dann npm run inhalte`);
      if (!m) throw new Error(`${pfad}/daten.js: status: "aktiv" oder status: "vorrat" fehlt (in der ersten Zeile, hinter id)`);
      out.push({ art, id, pfad, dateien, status: m[1] });
    }
  }
  return out;
}

/**
 * Wird die Datei so ausgeliefert, wie sie im Repo liegt? Aus js/inhalte nur das Werkzeug und die erzeugten Listen: die
 * Ordner stecken in der Auslieferung schon in den Listen (erzeugen.mjs, gebuendelt), sonst lüde das Spiel hunderte Dateien
 */
export const auslieferung = f => !f.startsWith(ORDNER + "/") || (f.startsWith(ERZEUGT + "/") && f.endsWith(".js")) || /^js\/inhalte\/\w+\.js$/.test(f);
