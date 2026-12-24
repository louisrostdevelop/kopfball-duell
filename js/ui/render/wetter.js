// Wetter und Tageszeit der Arenen, nur Aussehen: legt eine Stimmung über die fertige Kulisse. Welche es gibt, steht im Ordner
// der Arena (js/inhalte/arenen/<id>/wetter.js, freiwillig); ohne die Datei bleibt die Kulisse, wie sie ist.
// Eine Stimmung (alle Felder freiwillig):
//   himmel(b, R)   ersetzt den Himmel; alles davor (Häuser, Berge) bleibt stehen. Wirkt nur, wo bg nach R.himmel fragt.
//                  R.oben und R.tafel: Oberkante des Bilds, Unterkante der Anzeige
//   ton            [[Mischart, Farbe oder lin-Stufen [[y, Farbe], …]], …]: färbt den festen Hintergrund um, einmal je Bildgröße
//   grund(b, R)    Ruhendes am Himmel, einmal in den festen Hintergrund (Sterne, Wolkenbank): Die bewegte Kulisse steht davor
//   karte          Lichtkarte über Kulisse und Boden (Spieler, Ball, Tore und Anzeige liegen darüber und bleiben, wie sie sind)
//     art          Mischart: "multiply" dunkelt ab (Standard), "screen" hellt auf
//     ton          Grundfarbe [oben, hintere Feldkante, Boden]
//     feld         [rgb, Stärke] Licht auf der Feldmitte
//     lampen       [x ab Mitte, y, Radius, rgb, Stärke, Höhe (1 = rund)]: hier bleibt es hell; auch als R => […]
//   ohne           [Namen]: was die Kulisse dabei weglässt; bild.js fragt in bg nach R.ohne, in mid nach s.ohne
//   zwischen       { Ort: (c, s) => … }: malt mitten in der Kulisse, was von ihr verdeckt sein oder sich mit ihr bewegen muss;
//                  bild.js ruft s.zwischen?.<Ort>?.(c, s) an der passenden Stelle
//   boden(b, R)    fester Glanz auf dem Boden, unter den Feldlinien
//   mal(c, s, t)   Bewegtes je Bild hinter Toren und Spielern; s wie in mid, dazu oben, tafel, ball, hi und bild (die Zeichnung der
//                  Arena); t steht bei „Weniger Bewegung“
import { W0 } from "../../content/config.js";
import { WETTER } from "../../inhalte/_erzeugt/wetter.js";
import { FT, feldX } from "./arena-werkzeug.js";
import { glow, lin } from "./layers.js";
import { wetterMitte } from "./wetter-werkzeug.js";

const von = arena => (Object.hasOwn(WETTER.arenen, arena) ? WETTER.arenen[arena] : {});
/** Stimmung oder null (Kulisse wie in bild.js); unbekannte Namen und Arenen: null */
export const wetterVon = (arena, name) => (name && Object.hasOwn(von(arena), name) ? von(arena)[name] : null);
/** Alle Namen einer Arena, vorn "" für die Kulisse ohne Wetter */
export const wetterNamen = arena => ["", ...Object.keys(von(arena))];
/** Name der Stimmung aus einer Zahl: gleiche Zahl, gleiches Wetter, alle etwa gleich oft */
export function wetterAus(arena, zahl) {
  const namen = wetterNamen(arena);
  let n = (zahl ^ 0x9e3779b9) >>> 0;
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0; n = Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0;
  return namen[((n ^ (n >>> 16)) >>> 0) % namen.length];
}

// ---------- Lichtkarte ----------
// Klein gezeichnet und groß aufkopiert. Der Boden wird damit einmal eingefärbt (ruht im Hintergrund), je Bild nur der Teil
// darüber: dort bewegt sich die Kulisse. NAHT liegt unter allem, was hinten auf dem Feld steht.
const NAHT = FT + 44, FEIN = 0.16;
let karte = null, naht = NAHT;

export function wetterFreigeben() { if (karte) karte.width = karte.height = 0; karte = null; }

function maleKarte({ ton, feld, lampen = [] }, R) {
  const cv = document.createElement("canvas"), w = R.x1 - R.x0, h = R.y1 - R.y0, m = wetterMitte();
  cv.width = Math.ceil(w * FEIN); cv.height = Math.ceil(h * FEIN);
  const c = cv.getContext("2d"); c.setTransform(cv.width / w, 0, 0, cv.height / h, -R.x0 * cv.width / w, -R.y0 * cv.height / h);
  const y = v => (v - R.y0) / h;
  c.fillStyle = lin(c, R.y0, R.y1, [[0, ton[0]], [y(FT - 24), ton[1]], [y(FT + 20), ton[2]], [1, ton[2]]]); c.fillRect(R.x0, R.y0, w, h);
  c.globalCompositeOperation = "lighter";
  for (const [x, ly, r, rgb, a, sy = 1] of typeof lampen === "function" ? lampen(R) : lampen) glow(c, m + feldX(x), ly, r, rgb, a, sy);
  if (feld) { c.beginPath(); c.rect(R.x0, FT, w, h); c.clip(); glow(c, m, 540, feldX(W0 * 0.62), feld[0], feld[1], 0.42); }
  return cv;
}
function legeKarte(c, v, R, y0, y1, bild = karte, yb = R.y0, yh = R.y1 - R.y0) {
  c.save(); c.beginPath(); c.rect(R.x0, y0, R.x1 - R.x0, y1 - y0); c.clip();
  c.globalCompositeOperation = v.karte.art || "multiply"; c.imageSmoothingQuality = "low"; c.drawImage(bild, R.x0, yb, R.x1 - R.x0, yh); c.restore();
}

/** Festen Hintergrund umfärben und ergänzen, gleich nachdem die Arena ihn gezeichnet hat */
export function wetterGrund(b, R, v) {
  b.save();
  for (const [art, farbe] of v.ton || []) {
    b.globalCompositeOperation = art;
    b.fillStyle = typeof farbe === "string" ? farbe : lin(b, R.y0, R.y1, farbe.map(([y, f]) => [Math.min(1, Math.max(0, (y - R.y0) / (R.y1 - R.y0))), f]));
    b.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
  }
  b.globalCompositeOperation = "source-over"; v.grund?.(b, R); b.restore();
}
/** steht: Die Kulisse bewegt sich nicht, die Lichtkarte passt also ganz in den Hintergrund.
 *  Boden fertig malen: Lichtkarte, Glanz und noch einmal die Feldlinien (linien), damit sie nie blasser sind als sonst */
export function wetterBoden(b, R, v, linien, steht = false) {
  wetterFreigeben();
  if (v.karte) {
    karte = maleKarte(v.karte, R);
    const m = b.getTransform(); naht = steht ? R.y0 : (Math.round(NAHT * m.d + m.f) - m.f) / m.d;   // auf ganzen Bildpunkten, sonst sieht man sie
    legeKarte(b, v, R, naht, R.y1 + 9);
    // Den Teil über der Kulisse schon in der Größe des Hintergrunds: Vergrößern in jedem Bild wäre teuer
    if (!steht) {
      const gross = document.createElement("canvas"), g = gross.getContext("2d"), h = naht - R.y0; gross.width = b.canvas.width; gross.height = Math.max(1, Math.round(h * m.d));
      g.drawImage(karte, 0, 0, karte.width, karte.height * h / (R.y1 - R.y0), 0, 0, gross.width, gross.height); karte.width = karte.height = 0; karte = gross;
    }
  }
  if (v.boden) { b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip(); v.boden(b, R); b.restore(); }
  linien?.();
}
/** Je Bild, gleich nach der Kulisse; R: Fläche des Hintergrunds */
export function wetterMalen(c, s, R, v) {
  if (karte && naht > R.y0) legeKarte(c, v, R, R.y0, naht, karte, R.y0, naht - R.y0);
  if (v.mal) { c.save(); c.lineCap = c.lineJoin = "round"; v.mal(c, s, s.calm ? 2 : s.t); c.restore(); }
}
