// Baut aus den Ordnern in js/inhalte die Listen in js/inhalte/_erzeugt/. Je Inhalt eine Zeile, sortiert: so lassen sich
// zwei Zweige mit neuen Inhalten zusammenführen, und `npm run inhalte` räumt danach auf.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ARTEN, ERZEUGT, SPRACHEN, inhalte } from "./lesen.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const KOPF = "// ERZEUGT von tools/inhalte.mjs. Nicht von Hand ändern: npm run inhalte\n";
const js = v => JSON.stringify(v), feld = k => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : js(k));
const wert = v => (Array.isArray(v) ? `[${v.map(wert).join(", ")}]` : v !== null && typeof v === "object" ? `{ ${Object.entries(v).map(([k, x]) => `${feld(k)}: ${wert(x)}`).join(", ")} }` : js(v));
export const lade = async (x, datei) => (x.dateien.includes(datei) ? (await import(pathToFileURL(join(ROOT, x.pfad, datei)).href)).default : null);

/** Voller Schlüssel eines Textes aus texte.js (kurz: "name"), wie ihn t() kennt */
export function schluessel(x, daten, kurz) {
  if (x.art === "arenen") return kurz.startsWith("layout.") ? `layout.${x.id}.${kurz.slice(7)}` : `arena.${x.id}.${kurz}`;
  if (x.art === "koepfe") return kurz.startsWith("super.") ? `super.${daten.super || x.id}.${kurz.slice(6)}` : `kopf.${x.id}.${kurz}`;
  if (x.art === "modi") return `modus.${x.id}.${kurz}`;
  const [vor, id] = { tore: ["goalfx", x.id], schuhe: ["shoe", x.id], baelle: ["ball", x.id], rahmen: ["frame", x.id], emotes: ["emote", x.id] }[x.art] || [x.art, x.id];
  return kurz === "name" ? (x.art === "baelle" ? `ball.${id}.name` : `${vor}.${id}`) : `${vor}.${id}.${kurz}`;
}
/** Reihenfolge überall: erst der feste Platz (aktive Inhalte), dann nach id (Vorrat) */
export const nachPlatz = (a, b) => (a.daten.platz ?? 1e9) - (b.daten.platz ?? 1e9) || (a.id < b.id ? -1 : 1);

/** Inhalte samt Daten und Texten, in Spielreihenfolge */
export async function geladen(liste = inhalte()) {
  const out = await Promise.all(liste.map(async x => ({ ...x, daten: await lade(x, "daten.js"), texte: await lade(x, "texte.js") })));
  return Object.keys(ARTEN).flatMap(art => out.filter(x => x.art === art).sort(nachPlatz));
}

const IMPORT = /^import \{([^}]*)\} from "\.\.\/\.\.\/(\w+\.js)";\n/gm;
/**
 * Ein Modul als Ausdruck, für die gebündelte Liste. Geht ohne Übersetzer, weil jedes Modul nur aus zeichnen.js bzw.
 * werkzeug.js lädt, ohne Umbenennung (pruefen.mjs): gleiche Namen meinen überall dasselbe. namen sammelt sie
 */
function ausdruck(x, datei, namen) {
  const s = readFileSync(join(ROOT, x.pfad, datei), "utf8").replace(IMPORT, (_, l, von) => { for (const n of l.split(",")) if (n.trim()) namen.add(n.trim()); namen.von = von; return ""; });
  // nicht „return“ an Ort und Stelle: was ein Modul erst danach festlegt, bliebe sonst ohne Wert
  return "(() => {\n" + s.replace(/^export default /m, "const _standard = ") + "\nreturn _standard;\n})()";
}

/**
 * Die erzeugten Dateien: { pfad: inhalt }. aktiv: ohne Vorrat, gebuendelt: Zeichnung, Mechanik und Ton stehen in der Liste
 * selbst statt in eigenen Dateien (beides für die Auslieferung)
 */
export async function listen({ aktiv = false, gebuendelt = false } = {}) {
  const alle = (await geladen()).filter(x => !aktiv || x.status === "aktiv"), arten = Object.keys(ARTEN);
  const daten = KOPF + "/** Daten aller Inhalte, in Spielreihenfolge (js/content/bestand.js wählt aus, was im Spiel ist) */\nexport const DATEN = {\n"
    + arten.map(a => `  ${a}: [\n` + alle.filter(x => x.art === a).map(x => `    ${wert(x.daten)},\n`).join("") + "  ],\n").join("") + "};\n";
  const texte = KOPF + "/** Texte aller Inhalte je Sprache (js/content/i18n.js mischt sie unter die Sprachdateien) */\nexport const TEXTE = {\n"
    + SPRACHEN.map(l => `  ${l}: {\n` + alle.filter(x => x.texte).flatMap(x => Object.entries(x.texte[l] || {}).map(([k, v]) => `    ${js(schluessel(x, x.daten, k))}: ${js(v)},\n`)).join("") + "  },\n").join("") + "};\n";
  const module = (datei, name, was) => {
    const da = alle.filter(x => x.dateien.includes(datei)), n = x => `${x.art}_${x.id.replace(/\W/g, "_")}`;
    const namen = new Set(), teile = da.map(x => (gebuendelt ? `const ${n(x)} = ${ausdruck(x, datei, namen)};\n` : `import ${n(x)} from "../${x.art}/${x.id}/${datei}";\n`)).join("");
    return KOPF + (namen.size ? `import { ${[...namen].sort().join(", ")} } from "../${namen.von}";\n` : "") + teile + `/** ${was} */\nexport const ${name} = {\n`
      + arten.map(a => `  ${a}: {\n` + da.filter(x => x.art === a).map(x => `    ${js(x.id)}: ${n(x)},\n`).join("") + "  },\n").join("") + "};\n";
  };
  return {
    [ERZEUGT + "/daten.js"]: daten, [ERZEUGT + "/texte.js"]: texte,
    [ERZEUGT + "/mechanik.js"]: module("mechanik.js", "MECHANIK", "Mechanik je Art und id, nur für js/core/sim"),
    [ERZEUGT + "/bilder.js"]: module("bild.js", "BILDER", "Zeichnung je Art und id, nur für js/ui"),
    [ERZEUGT + "/toene.js"]: module("ton.js", "TOENE", "Klang je Art und id, nur für js/adapters/audio"),
  };
}
