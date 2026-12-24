// Vertrag der Inhalte, soweit er sich ohne Browser am Ordner ablesen lässt (Lint). Was ein Modul tut, prüfen
// tests/sim/inhalte.test.mjs (Physik, Texte) und tests/e2e/inhalte.test.mjs (Zeichnung).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARTEN, BRAUCHT, SPRACHEN, inhalte } from "./lesen.mjs";
import { geladen } from "./erzeugen.mjs";
import { OFFEN } from "./vorlage.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SELTEN = ["basis", "selten", "episch", "legend"], farbe = v => typeof v === "string" && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v);
const zahl = (a, b) => v => typeof v === "number" && v >= a && v <= b, text = v => typeof v === "string" && !!v.trim();
const selten = v => SELTEN.includes(v), farben = v => v && ["plat", "edge", "block", "bump"].every(k => farbe(v[k]));
/** Spielmodi haben keine Hindernisse: farben färbt dort nur das Tor (Rohr, Streifen, Stärke) */
const nurTor = v => v === undefined || (!!v && Object.keys(v).join() === "tor" && Array.isArray(v.tor) && farbe(v.tor[0]) && (!v.tor[1] || farbe(v.tor[1])) && (v.tor[2] === undefined || zahl(0.5, 3)(v.tor[2])));
/** Spielmodi. regeln: Regelsatz (Computer und Freunde), mini: Minispiel im Training, boss: Karriere-Spiel (stufe), serie: Bühne der Freunde-Serie */
const TYPEN = ["regeln", "mini", "boss", "serie"];
/** Pflichtfelder je Art mit dem, was erlaubt ist */
const FELDER = {
  arenen: { price: zahl(0, 9999), g: zahl(0.4, 1.5), bounce: zahl(0.3, 0.95), grip: zahl(0.1, 1.5), roll: zahl(0.85, 1), spd: zahl(0.8, 1.2), maxB: zahl(0.8, 1.2), ballDrag: zahl(0, 0.6), farben, layouts: v => Array.isArray(v) && v.length === 3 && v.every(l => Array.isArray(l.items)) },
  koepfe: { name: text, price: zahl(0, 9999), rarity: selten, skin: farbe, hair: farbe, acc: farbe, spd: zahl(0.9, 1.15), jmp: zahl(0.9, 1.15), pow: zahl(0.85, 1.25), superCol: farbe, jubel: text, torfx: v => v && text(v.mode) && text(v.hero) && Array.isArray(v.items) && farbe(v.col) },
  tore: { rarity: selten, col: farbe, ic: text }, schuhe: { rarity: selten, col: farbe }, baelle: { rarity: selten },
  rahmen: { rarity: selten, src: text, col: farbe }, emotes: { rarity: selten, col: farbe, ic: text, label: v => v === undefined || text(v), still: v => v === undefined || zahl(0, 2.2)(v) }, emojis: { rarity: selten, col: farbe, glyph: text }, toene: {},
  modi: { typ: v => TYPEN.includes(v), g: zahl(0.4, 1.5), bounce: zahl(0.3, 0.95), grip: zahl(0.1, 1.5), roll: zahl(0.85, 1), spd: zahl(0.8, 1.2), maxB: zahl(0.8, 1.2), ballDrag: zahl(0, 0.6), farben: nurTor, c1: farbe, c2: farbe, regeln: v => !!v && typeof v === "object" },
};
const TEXTE = { arenen: d => ["name", "desc", ...d.layouts.flatMap((_, i) => [`layout.${i}.name`, `layout.${i}.desc`])], koepfe: () => ["super.name", "super.desc"], modi: d => ["name", "desc", ...(d.typ === "mini" ? ["wert"] : [])] };
const platzhalter = v => [...v.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join();

/** Verstöße als Liste von Sätzen (leer: alles gut) */
export async function pruefe() {
  const out = [], plaetze = new Map(), supers = new Map();
  for (const x of inhalte()) {
    const no = t => out.push(`${x.pfad}: ${t}`), A = ARTEN[x.art];
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.id)) no("Ordnername nur aus a-z, 0-9 und Bindestrich");
    for (const f of A.pflicht) if (!x.dateien.includes(f)) no(f + " fehlt");
    for (const f of x.dateien) if (![...A.pflicht, ...A.darf].includes(f) && !f.endsWith(".test.mjs")) no(`${f} gehört nicht hierher (erlaubt: ${[...A.pflicht, ...A.darf, "*.test.mjs"].join(", ")})`);
    for (const f of x.dateien.filter(d => d.endsWith(".js"))) {
      const s = readFileSync(join(ROOT, x.pfad, f), "utf8");
      if ((s.match(/^export default /gm) || []).length !== 1 || /^export (?!default )/m.test(s)) no(`${f}: genau ein „export default“, sonst nichts`);
      if (/^(daten|texte)\.js$/.test(f) && /^import /m.test(s)) no(`${f}: nur Werte, keine Importe`);
      // die Auslieferung bündelt alle Module in eine Datei: jeder andere Import wäre dort ein Syntaxfehler, und die Seite startete nicht
      const quelle = { "bild.js": "../../zeichnen.js", "mechanik.js": "../../werkzeug.js" }[f];
      for (const m of s.matchAll(/^import [^;]*?from "([^"]+)"/gms)) if (m[1] !== quelle) no(`${f}: importiert ${m[1]}, erlaubt ist ${quelle ? `nur ${quelle}` : "nichts"}`);
      if (/^import (?!\{[^}]*\} from "[^"]+";$)/m.test(s) || /^import [^;]*\bas\b/m.test(s)) no(`${f}: Importe in einer Zeile als import { … } from "…"; ohne „as“`);
      if (f === "mechanik.js" && /\bMath\.(random|sin|cos|tan|atan2?|exp|pow|hypot|tanh|log|cbrt)\b|\*\*|\bDate\b|\bperformance\b/.test(s.replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, ""))) no("mechanik.js: nicht deterministisch (dsin, dcos, dhypot, rnd(st) … aus werkzeug.js, statt ** malnehmen)");
    }
  }
  if (out.length) return out;
  const rahmen = new Set(inhalte().filter(x => x.art === "rahmen" && x.dateien.includes("bild.js")).map(x => x.id)), glyphen = new Map();
  const stand = new Map(inhalte().map(x => [`${x.art}/${x.id}`, x.status]));
  for (const x of await geladen()) {
    const d = x.daten, no = t => out.push(`${x.pfad}: ${t}`);
    if (d.id !== x.id) no(`daten.js: id ist „${d.id}“, der Ordner heißt „${x.id}“`);
    if (JSON.stringify(JSON.parse(JSON.stringify(d))) !== JSON.stringify(d) || Object.values(d).some(v => typeof v === "function" || v === undefined)) no("daten.js: nur einfache Werte (Zahlen, Text, Listen)");
    for (const [k, ok] of Object.entries(FELDER[x.art])) if (!ok(d[k])) no(`daten.js: ${k} fehlt oder liegt außerhalb des Rahmens (${JSON.stringify(d[k])})`);
    if (x.status === "aktiv") {
      if (!Number.isInteger(d.platz)) no("daten.js: aktive Inhalte brauchen platz (npm run inhalte -- aktiv <art> <id>)");
      const p = `${x.art} ${d.platz}`; if (plaetze.has(p)) no(`daten.js: platz ${d.platz} hat schon ${plaetze.get(p)}`); plaetze.set(p, x.id);
    } else if (d.platz !== undefined) no("daten.js: Vorrat hat keinen platz (den vergibt npm run inhalte -- aktiv)");
    if (x.art === "baelle" && x.status === "aktiv" && /^ {2}path\b/m.test(readFileSync(join(ROOT, x.pfad, "bild.js"), "utf8"))) no("bild.js: im Spiel sind alle Bälle rund, ein eigener Umriss (path) bleibt auf Vorrat");
    if (x.art === "rahmen") {
      if (!["pass", "league", "ach"].includes(d.src)) no("daten.js: src ist pass, league oder ach");
      if (!x.dateien.includes("bild.js") && !rahmen.has(d.style)) no("bild.js fehlt (oder in daten.js style: \"<id>\" eines Rahmens mit eigener Zeichnung)");
    }
    if (x.art === "emojis") { if (!!d.gezeichnet !== x.dateien.includes("bild.js") || !!d.gezeichnet !== !!x.texte) no("gezeichnet: true, bild.js und texte.js gehören zusammen"); if ([...new Intl.Segmenter("de").segment(d.glyph)].length !== 1) no("daten.js: glyph ist genau ein Zeichen"); if (glyphen.has(d.glyph)) no(`daten.js: ${d.glyph} hat schon ${glyphen.get(d.glyph)}`); glyphen.set(d.glyph, x.id); }
    for (const [feld, art] of Object.entries(BRAUCHT)) if (d[feld] !== undefined) {
      const da = stand.get(`${art}/${d[feld]}`);
      if (!da) no(`daten.js: ${feld} „${d[feld]}“ gibt es nicht in js/inhalte/${art}`);
      else if (x.status === "aktiv" && da === "vorrat") no(`daten.js: ${feld} „${d[feld]}“ ist noch auf Vorrat (npm run inhalte -- aktiv ${art} ${d[feld]})`);
    }
    if (x.art === "arenen") {
      if (d.himmel !== undefined && !["aussen", "innen", "weltraum"].includes(d.himmel)) no("daten.js: himmel ist aussen, innen oder weltraum");
    }
    if (x.art === "modi") {
      // der Auftritt zählt zur Wartezeit des Spielers, der Torjubel dauert 3,7 s und lässt sich zuletzt nicht mehr überspringen
      for (const [k, a, b] of [["auftritt", 1, 6], ["jubel", 0, 3.4], ["decke", -260, 200]]) if (d[k] !== undefined && !zahl(a, b)(d[k])) no(`daten.js: ${k} liegt zwischen ${a} und ${b}`);
      if (d.typ !== "mini" && (d.ohneTore || d.ohneBall)) no("daten.js: ohneTore und ohneBall nur für Minispiele (der Computer-Gegner rechnet immer mit Toren und Ball)");
      if (d.typ === "boss" && !/^[a-z]+\.\d$/.test(d.stufe || "")) no("daten.js: stufe fehlt (z. B. \"regional.4\")");
    }
    if (x.art === "koepfe") {
      const summe = d.spd + d.jmp + d.pow; if (summe < 2.95 || summe > 3.3) no(`daten.js: spd + jmp + pow = ${summe.toFixed(2)}, erlaubt sind 3,0 bis 3,25`); const s = d.super || d.id; if (supers.has(s)) no(`daten.js: den Super „${s}“ hat schon ${supers.get(s)}`); supers.set(s, x.id); }
    if (x.texte) for (const l of SPRACHEN) {
      const t = x.texte[l]; if (!t) { no(`texte.js: ${l} fehlt`); continue; }
      const soll = new Set([...(TEXTE[x.art]?.(d) || ["name"]), ...Object.keys(x.texte.de || {})]);
      for (const k of soll) if (!text(t[k])) no(`texte.js: ${l}.${k} fehlt oder ist leer`); else if (x.status === "aktiv" && t[k].includes(OFFEN)) no(`texte.js: ${l}.${k} ist noch die Vorlage`); else if (platzhalter(t[k]) !== platzhalter(x.texte.de?.[k] || "")) no(`texte.js: ${l}.${k} hat andere Platzhalter als Deutsch`);
      for (const k of Object.keys(t)) if (!soll.has(k)) no(`texte.js: ${l}.${k} gibt es auf Deutsch nicht`);
    }
  }
  return out;
}
