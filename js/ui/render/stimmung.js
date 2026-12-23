// Wetter und Tageszeit der Arenen, nur Optik: legt eine Stimmung über die fertige Kulisse. Die Arenen wissen nichts davon.
// Auf Vorrat: Gezeichnet wird eine Variante nur, wenn render() sie über opts.stimmung bekommt (Name aus stimmungen/<arena>.js).
// Eine Variante (alle Felder freiwillig):
//   himmel(b, R)   ersetzt den Himmel; alles davor (Häuser, Berge) bleibt stehen. Wirkt nur, wo bg ihn abgibt
//                  (bg(b, R, himmel)); R.oben und R.tafel: Oberkante des Bilds, Unterkante der Anzeige
//   ton            [[Mischart, Farbe oder lin-Stufen [[y, Farbe], …]], …]: färbt den festen Hintergrund um, einmal je Bildgröße
//   grund(b, R)    Ruhendes am Himmel, einmal in den festen Hintergrund (Sterne, Wolkenbank): Die bewegte Kulisse steht davor
//   karte          Lichtkarte über Kulisse und Boden (Spieler, Ball, Tore und Anzeige liegen darüber und bleiben, wie sie sind)
//     art          Mischart: "multiply" dunkelt ab (Standard), "screen" hellt auf
//     ton          Grundfarbe [oben, hintere Feldkante, Boden]
//     feld         [rgb, Stärke] Licht auf der Feldmitte
//     lampen       [x ab Mitte, y, Radius, rgb, Stärke, Höhe (1 = rund)]: hier bleibt es hell; auch als R => […]
//   ohne           [Namen]: was die Kulisse dabei weglässt (moewen, wolken, rauch, erde)
//   zwischen       { Ort: (c, s) => … }: malt mitten in der Kulisse, was von ihr verdeckt sein oder sich mit ihr bewegen muss. Orte:
//                  wagen (Zug, vor den Güterwagen, hinter Kakteen und Masten), katze (Tisch, Ursprung Kopfmitte), becher (Tisch, Ursprung Standfuß)
//   boden(b, R)    fester Glanz auf dem Boden, unter den Feldlinien
//   mal(c, s, t)   Bewegtes je Bild hinter Toren und Spielern; s wie bei den Arenen (arena-plus.js), t steht bei „Weniger Bewegung“
import { FT, REF, at, mitte } from "./stimmungen/teile.js";
import { glow, lin } from "./layers.js";
import { stadion } from "./stimmungen/stadion.js";
import { strand } from "./stimmungen/strand.js";
import { neon } from "./stimmungen/neon.js";
import { eis } from "./stimmungen/eis.js";
import { mond } from "./stimmungen/mond.js";
import { vulkan } from "./stimmungen/vulkan.js";
import { skate } from "./stimmungen/skate.js";
import { tiefsee } from "./stimmungen/tiefsee.js";
import { backrooms } from "./stimmungen/backrooms.js";
import { zug } from "./stimmungen/zug.js";
import { tisch } from "./stimmungen/tisch.js";
import { tempel } from "./stimmungen/tempel.js";

export const STIMMUNGEN = { stadion, strand, neon, eis, mond, vulkan, skate, tiefsee, backrooms, zug, tisch, tempel };

/** Variante oder null (heutige Stimmung); unbekannte Namen und Arenen: null */
export const stimmungVon = (arena, name) => (name && Object.hasOwn(STIMMUNGEN, arena) && Object.hasOwn(STIMMUNGEN[arena], name) ? STIMMUNGEN[arena][name] : null);

/** Name der Stimmung aus dem Spiel-Seed (beide Seiten gleich, "" = heutige). Noch nicht eingeschaltet: Der Owner gibt die
 *  Varianten erst frei, dann reicht die App das Ergebnis als opts.stimmung an render() weiter. */
export function stimmungAusSeed(arena, seed) {
  const namen = ["", ...Object.keys(STIMMUNGEN[arena] || {})];
  let n = (seed ^ 0x9e3779b9) >>> 0;
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0; n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0;
  return namen[((n ^ (n >>> 16)) >>> 0) % namen.length];
}

// ---------- Lichtkarte ----------
// Klein gezeichnet und groß aufkopiert. Der Boden wird damit einmal eingefärbt (ruht im Hintergrund), je Bild nur der Teil
// darüber: dort bewegt sich die Kulisse. NAHT liegt unter allem, was hinten auf dem Feld steht.
const NAHT = FT + 44, FEIN = 0.16;
let karte = null, naht = NAHT;

export function stimmungFreigeben() { if (karte) karte.width = karte.height = 0; karte = null; }

function maleKarte({ ton, feld, lampen = [] }, R) {
  const cv = document.createElement("canvas"), w = R.x1 - R.x0, h = R.y1 - R.y0, m = mitte();
  cv.width = Math.ceil(w * FEIN); cv.height = Math.ceil(h * FEIN);
  const c = cv.getContext("2d"); c.setTransform(cv.width / w, 0, 0, cv.height / h, -R.x0 * cv.width / w, -R.y0 * cv.height / h);
  const y = v => (v - R.y0) / h;
  c.fillStyle = lin(c, R.y0, R.y1, [[0, ton[0]], [y(FT - 24), ton[1]], [y(FT + 20), ton[2]], [1, ton[2]]]); c.fillRect(R.x0, R.y0, w, h);
  c.globalCompositeOperation = "lighter";
  for (const [x, ly, r, rgb, a, sy = 1] of typeof lampen === "function" ? lampen(R) : lampen) glow(c, m + at(x), ly, r, rgb, a, sy);
  if (feld) { c.beginPath(); c.rect(R.x0, FT, w, h); c.clip(); glow(c, m, 540, at(REF * 0.62), feld[0], feld[1], 0.42); }
  return cv;
}
function legeKarte(c, v, R, y0, y1) {
  c.save(); c.beginPath(); c.rect(R.x0, y0, R.x1 - R.x0, y1 - y0); c.clip();
  c.globalCompositeOperation = v.karte.art || "multiply"; c.imageSmoothingQuality = "low"; c.drawImage(karte, R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0); c.restore();
}

/** Festen Hintergrund umfärben und ergänzen, gleich nachdem die Arena ihn gezeichnet hat */
export function stimmungGrund(b, R, v) {
  b.save();
  for (const [art, farbe] of v.ton || []) {
    b.globalCompositeOperation = art;
    b.fillStyle = typeof farbe === "string" ? farbe : lin(b, R.y0, R.y1, farbe.map(([y, f]) => [Math.min(1, Math.max(0, (y - R.y0) / (R.y1 - R.y0))), f]));
    b.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
  }
  b.globalCompositeOperation = "source-over"; v.grund?.(b, R); b.restore();
}
/** Boden fertig malen: Lichtkarte, Glanz und noch einmal die Feldlinien (linien), damit sie nie blasser sind als sonst */
export function stimmungBoden(b, R, v, linien) {
  stimmungFreigeben();
  if (v.karte) {
    karte = maleKarte(v.karte, R);
    const m = b.getTransform(); naht = (Math.round(NAHT * m.d + m.f) - m.f) / m.d;   // auf ganzen Bildpunkten, sonst sieht man sie
    legeKarte(b, v, R, naht, R.y1 + 9);
  }
  if (v.boden) { b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip(); v.boden(b, R); b.restore(); }
  linien?.();
}
/** Je Bild, gleich nach der Kulisse; R: Fläche des Hintergrunds */
export function stimmungMalen(c, s, R, v) {
  if (karte) legeKarte(c, v, R, R.y0, naht);
  if (v.mal) { c.save(); c.lineCap = c.lineJoin = "round"; v.mal(c, s, s.calm ? 2 : s.t); c.restore(); }
}
