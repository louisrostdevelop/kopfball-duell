// Boden: was Schritte, Sprünge, Landungen, Grätschen und der Ball aufreißen (Krone, Brocken, Abdruck, je Arena aus
// arena-stoff.js), dazu die Schatten von Spieler und Ball. Alles liegt hinter Figuren und Ball.
import { G } from "../../content/config.js";
import { INK, TAU } from "./paint.js";
import { stoff } from "./arena-stoff.js";
import { wurf, zufall } from "./brocken.js";

const KRONE = 44;       // höchste Krone: bis zum Mund der Figur, nie darüber
const FLUG = 66;        // so hoch fliegen Brocken einer vollen Landung
const SCHRITT = 74;     // Weg zwischen zwei Tritten beim Laufen
const RUTSCH = 46;      // Weg zwischen zwei Fahnen beim Rutschen
const LAUF = 170;       // ab diesem Tempo stiebt es
const GROSS = [5, 8.5]; // Größe der Brocken
const flug = wurf(120), kronen = [], abdruecke = [];
const weg = [{ x: 0, d: 0 }, { x: 0, d: 0 }];
let S = null, ruhig = false, viel = true;

export function bodenLeer() { flug.leer(); kronen.length = abdruecke.length = 0; }
function altern(l, dt) { for (let i = l.length - 1; i >= 0; i--) if ((l[i].t += dt) > l[i].dur) l.splice(i, 1); }
/** Je Bild; spieler: laufen und rutschen lassen Spuren zurück (null in der Wiederholung) */
export function bodenTick(dt, arena, spieler, calm, high) {
  S = stoff(arena); ruhig = calm; viel = high;
  flug.tick(dt); altern(kronen, dt); altern(abdruecke, dt);
  if (!S) bodenLeer();
  if (!S || !spieler || !dt) return;
  for (const p of spieler) {
    const w = weg[p.i], d = Math.sign(p.x - w.x); w.d += Math.min(40, Math.abs(p.x - w.x)); w.x = p.x;
    const rutscht = p.slide > 0;
    if (!p.onG || Math.abs(p.vx) < LAUF) { w.d = 0; continue; }
    if (w.d < (rutscht ? RUTSCH : SCHRITT)) continue;
    w.d = 0; staub(p.x, p.y + 55 * p.sc, { art: rutscht ? "fahne" : "schritt", dir: d });
  }
}

// Je Art: [Seiten, Abstand, halbe Breite, Höhe 0..1, Neigung nach hinten, Brocken, Wurfweite, Abdruck], jeweils [leicht, voll]
const ARTEN = {
  schritt: { ab: [22, 22], breit: [17, 17], hoch: [0.3, 0.3], neig: 1, brocken: [0.25, 0.25], weit: 36, druck: [17, 17], hinten: true },
  sprung:  { ab: [30, 34], breit: [26, 30], hoch: [0.42, 0.55], neig: 0.4, brocken: [0.35, 0.5], weit: 40, druck: [34, 34] },
  landung: { ab: [36, 58], breit: [24, 46], hoch: [0.4, 1], neig: 0.7, brocken: [0.35, 1], weit: 74, druck: [38, 62] },
  rutsch:  { ab: [70, 70], breit: [66, 66], hoch: [0.62, 0.62], neig: 2.1, brocken: [1.5, 1.5], weit: 130, druck: [80, 80], hinten: true },
  fahne:   { ab: [58, 58], breit: [38, 38], hoch: [0.42, 0.42], neig: 1.8, brocken: [0.3, 0.3], weit: 70, druck: [30, 30], hinten: true },
  ball:    { ab: [13, 20], breit: [14, 24], hoch: [0.22, 0.5], neig: 0.7, brocken: [0.15, 0.4], weit: 40, druck: [18, 26] },
};
/** Boden aufreißen bei (x, y); art aus ARTEN, kraft 0..1, dir: Laufrichtung */
export function staub(x, y, { art = "landung", kraft = 0.5, dir = 1 } = {}) {
  if (!S) return;
  const B = S.boden, A = ARTEN[art], k = Math.max(0, Math.min(1, kraft)), von = ([a, b]) => a + (b - a) * k;
  const menge = (viel ? 1 : 0.5) * (ruhig ? 0.5 : 1), h = von(A.hoch) * KRONE * B.hoch * (ruhig ? 0.7 : 1), ab = von(A.ab), breit = von(A.breit);
  const wuchs = art === "fahne" ? zufall(0.65, 1.3) : 1;   // jede Wolke der Rutschspur anders
  for (const s of A.hinten ? [-dir] : [-1, 1]) {
    kronen.push({ x: x + s * ab, y, b: breit * wuchs, h: h * wuchs, neig: s * A.neig, spitz: !!A.hinten, dur: (0.24 + 0.16 * von(A.hoch)) * B.dauer, t: 0, saat: zufall(0, 9) });
    for (let i = 0, n = Math.floor(B.n * von(A.brocken) * menge + zufall(0, 1)); i < n; i++) {
      flug.neu({ x: x + s * (ab + zufall(-breit, breit) * 0.9), y: y - 4 - h * zufall(0.05, 0.7), y1: y + zufall(0, 8), weit: s * A.weit * zufall(0.25, 1), hoch: FLUG * B.flug * Math.max(0.3, von(A.hoch)) * zufall(0.45, 1), g: B.g, form: B.teil, col: B.farben[i % B.farben.length], tusche: B.tusche, s: zufall(...B.gross || GROSS) });
    }
  }
  if (abdruecke.length > 20) abdruecke.shift();
  abdruecke.push({ x: x - (A.hinten ? dir * ab * 0.6 : 0), y: y + 5, b: von(A.druck), t: 0, dur: 1.5 });
}
/** Ein Schuss in Bodennähe reißt vor dem Schuh Brocken mit, die weit auseinander nach vorn fliegen */
export function aufreissen(x, dir, kraft) {
  if (!S) return;
  const B = S.boden, [klein, gross] = B.gross || GROSS, n = Math.max(4, Math.round(B.n * (0.3 + 0.5 * kraft) * (viel && !ruhig ? 1 : 0.5)));
  for (let i = 0; i < n; i++) {
    const u = (i + zufall(0.2, 0.8)) / n;
    flug.neu({ x: x + dir * (u * 76 - 34), y: G + 4, y1: G + zufall(0, 10), weit: dir * (20 + u * (90 + 130 * kraft)), hoch: FLUG * B.flug * (i % 2 ? 0.3 : 0.6 + 0.6 * kraft) * zufall(0.8, 1.1), g: B.g * 1.4, form: B.teil, col: B.farben[i % B.farben.length], tusche: B.tusche, s: zufall(klein, gross) * 1.35 });
  }
}

// ---------- Kronen: Formen des aufgerissenen Bodens ----------
/** Höhe im Lauf der Zeit: schnell hoch, langsam zusammen */
const hoehe = (k, q) => k.h * Math.sin(Math.min(1, 0.3 + q * 0.7) * Math.PI) ** 0.8 + 2;
/** Höhe an der Stelle u (-1..1): zu den Seiten flacher; Fahnen laufen nach hinten spitz aus */
const lauf = (k, u) => (k.spitz ? Math.max(0.06, 0.62 - 0.5 * u * Math.sign(k.neig)) : 1 - u * u * 0.5);
/** Kontur zuerst, dann dunkle Fläche, dann Licht; form(b, h) legt den Pfad an */
function flaeche(c, B, form, b, h) {
  c.lineJoin = "round"; c.beginPath(); form(b, h); c.lineWidth = 5; c.strokeStyle = B.tusche; c.stroke(); c.fillStyle = B.dunkel; c.fill();
  c.beginPath(); form(b * 0.8, h * 0.64); c.fillStyle = B.hell; c.fill();
}
/** Ballen einer Staubwolke von der Figur nach außen: [Ort -1..1, Größe, Höhe], außen kleiner und lockerer */
const BALLEN = [[-0.8, 0.44, 0.34], [-0.2, 0.56, 0.5], [0.36, 0.4, 0.3], [0.78, 0.29, 0.42], [1.12, 0.17, 0.14], [1.34, 0.09, 0.4]];
const KRONEN = {
  /** Grasbüschel: spitze Halme, nach hinten kleiner */
  zacken(c, k, B, q) {
    const n = k.b > 30 ? 5 : 3;
    flaeche(c, B, (b, hh) => {
      c.moveTo(k.x - b, k.y + 4);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) * 2 - 1, sp = hh * lauf(k, u) * (0.6 + 0.4 * Math.abs(Math.sin(i * 2.3 + k.saat))), x = k.x + u * b * 0.86;
        c.quadraticCurveTo(x - b * 0.06, k.y - sp * 0.35, x + (u * 0.5 + k.neig) * sp * 0.8, k.y - sp);
        c.quadraticCurveTo(x + b * 0.1, k.y - sp * 0.3, x + b * 0.15, k.y - sp * 0.18);
      }
      c.lineTo(k.x + b, k.y + 4); c.quadraticCurveTo(k.x, k.y + 10, k.x - b, k.y + 4); c.closePath();
    }, k.b, hoehe(k, q));
  },
  /** Runde Wellen, die sich nach außen überschlagen: Sand */
  welle(c, k, B, q) {
    const s = Math.sign(k.neig);
    flaeche(c, B, (b, hh) => {
      const X = u => k.x + s * u * b, Y = v => k.y - v * hh;
      c.moveTo(X(-1), k.y + 4); c.bezierCurveTo(X(-0.55), Y(0.1), X(-0.4), Y(1), X(0.12), Y(1));
      c.bezierCurveTo(X(0.5), Y(1), X(0.62), Y(0.62), X(0.4), Y(0.5)); c.bezierCurveTo(X(0.3), Y(0.72), X(0.02), Y(0.5), X(0.3), Y(0.2));   // Kamm mit Rolle
      c.bezierCurveTo(X(0.5), Y(0.5), X(0.86), Y(0.5), X(0.8), Y(0.16)); c.quadraticCurveTo(X(0.95), Y(0.05), X(1.12), k.y + 4); c.quadraticCurveTo(k.x, k.y + 10, X(-1), k.y + 4); c.closePath();
    }, k.b, hoehe(k, q));
  },
  /** Kantige Scherben, jede mit heller und dunkler Seite: Eis, Lichtkacheln, Holz */
  scherben(c, k, B, q) {
    const h = hoehe(k, q), n = k.b > 30 ? 4 : 3;
    c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = B.tusche;
    for (const i of n > 3 ? [0, 3, 1, 2] : [0, 2, 1]) {
      const u = i / (n - 1) * 2 - 1, sp = h * lauf(k, u) * (0.7 + 0.45 * Math.abs(Math.sin(i * 2.1 + k.saat))), x = k.x + u * k.b * 0.7, w = k.b * 0.2 + sp * 0.12, kipp = (u * 0.45 + k.neig * 0.5) * sp, y = k.y + 5;
      const kante = (a, z) => { c.beginPath(); c.moveTo(x + a * w, y); c.lineTo(x + a * w * 1.1 + kipp * 0.6, k.y - sp * 0.62); c.lineTo(x + kipp, k.y - sp); c.lineTo(x + z * w * 0.9 + kipp * 0.6, k.y - sp * 0.5); c.lineTo(x + z * w, y); c.closePath(); };
      kante(-1, 1); c.stroke(); c.fillStyle = B.hell; c.fill(); kante(0.1, 1); c.fillStyle = B.dunkel; c.fill();
    }
  },
  /** Zähe Zungen mit runden Köpfen, aus denen Tropfen springen: Lava */
  tropfen(c, k, B, q) {
    const n = k.b > 30 ? 4 : 3;
    flaeche(c, B, (b, hh) => {
      const t = b * 1.5 / n, f = hh / hoehe(k, q);
      c.moveTo(k.x - b, k.y + 4);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) * 2 - 1, sp = hh * lauf(k, u) * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.9 + k.saat))), x = k.x + u * b * 0.72, r = Math.min(t * 0.42, 3 + sp * 0.2), kx = x + (u * 0.4 + k.neig * 0.5) * sp;
        c.quadraticCurveTo(x - r * 0.5, k.y, kx - r, k.y - sp + r); c.arc(kx, k.y - sp + r, r, Math.PI, 0); c.quadraticCurveTo(x + r * 0.5, k.y, x + t / 2, k.y);
      }
      c.lineTo(k.x + b, k.y + 4); c.quadraticCurveTo(k.x, k.y + 10, k.x - b, k.y + 4); c.closePath();
      for (let i = 0; i < 2; i++) { const u = i * 1.1 - 0.5, r = (6.5 - i * 1.5) * (1 - q) * f + 0.1, x = k.x + (u + k.neig * 0.3 * (i + 1)) * b, y = k.y - k.h * (1.15 + 0.5 * q - i * 0.2) * lauf(k, u); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
    }, k.b, hoehe(k, q));
  },
  /** Staub, der als eine Wolke aufquillt, davonzieht und zusammenschrumpft: Beton, Mond, Meeresgrund */
  wolke(c, k, B, q) {
    const auf = 1 - (1 - q) ** 3, zu = q > 0.5 ? 1 - ((q - 0.5) / 0.5) ** 2 : 1, zug = Math.sign(k.neig), flach = Math.max(1, Math.min(2.1, k.b / k.h));
    const ballen = (plus, f, hebt) => {
      c.beginPath();
      BALLEN.forEach(([u, gr, hoch], i) => {
        const ry = k.h * gr * (0.88 + 0.24 * Math.abs(Math.sin(i * 2.4 + k.saat))) * (0.75 + 0.25 * auf) * zu * f + plus;
        if (ry < 1.5) return;
        const x = k.x + zug * u * k.b * (0.8 + 0.3 * auf), y = k.y + 4 - k.h * hoch * (0.6 + 0.4 * auf) - hebt * gr;
        c.moveTo(x + ry * flach, y); c.ellipse(x, y, ry * flach, ry, 0, 0, TAU);
      });
      c.fill();
    };
    c.fillStyle = B.tusche; ballen(2.8, 1, 0); c.fillStyle = B.dunkel; ballen(0, 1, 0); c.fillStyle = B.hell; ballen(0, 0.76, k.h * 0.22);
  },
  /** Weiche Falte mit Fransen: Teppich */
  saum(c, k, B, q) {
    const h = k.h * Math.sin(Math.min(1, 0.3 + q * 0.7) * Math.PI) + 1;
    c.lineCap = "round";
    for (const [f, w] of [[B.tusche, 7.5], [B.farben[0], 3.6]]) {
      c.strokeStyle = f; c.lineWidth = w; c.beginPath();
      for (let i = 0; i < 5; i++) { const u = i / 2 - 1, y = k.y - h * (1 - u * u * 0.8); c.moveTo(k.x + u * k.b * 0.8, y); c.lineTo(k.x + u * k.b * 0.95 + Math.sin(i * 2 + k.saat) * 5, y - h * 0.5 - 3); }
      c.stroke();
    }
    flaeche(c, B, (b, hh) => { c.moveTo(k.x - b, k.y + 4); c.bezierCurveTo(k.x - b * 0.6, k.y - hh * 1.3, k.x + b * 0.6, k.y - hh * 1.3, k.x + b, k.y + 4); c.quadraticCurveTo(k.x, k.y + 9, k.x - b, k.y + 4); c.closePath(); }, k.b, h);
  },
};
/** Abdrücke am Boden, unter den Schatten */
export function malAbdruecke(c) {
  for (const a of abdruecke) {
    const k = Math.min(1, (1 - a.t / a.dur) * 2.5);
    c.fillStyle = `rgba(${S.schatten},${0.34 * k})`; c.beginPath(); c.ellipse(a.x, a.y, a.b, 7, 0, 0, TAU); c.fill();
    c.globalAlpha = 0.5 * k; c.strokeStyle = S.rand; c.lineWidth = 2; c.beginPath(); c.ellipse(a.x, a.y + 1, a.b, 7, 0, 0.2, Math.PI - 0.2); c.stroke(); c.globalAlpha = 1;
  }
}
export function malKronen(c) { for (const k of kronen) KRONEN[S.boden.krone](c, k, S.boden, k.t / k.dur); }
export function malBrocken(c) { flug.mal(c); }

// ---------- Schatten: der Rand bleibt am Boden stehen, die dunkle Fläche füllt ihn, je tiefer Figur oder Ball ----------
const ellipse = (c, x, rx, ry) => { c.beginPath(); c.ellipse(x, G + 4, rx, ry, 0, 0, TAU); };
/** h: Höhe des Fußes über dem Boden */
export function schattenSpieler(c, x, r, h, team) {
  const k = 1 - 0.72 * Math.min(1, h / 330), rx = r * 1.08, ry = 12.5;
  ellipse(c, x, rx, ry); c.fillStyle = `rgba(${S.schatten},.24)`; c.fill();
  ellipse(c, x, rx * k, ry * k); c.fillStyle = `rgba(${S.schatten},.74)`; c.fill();
  ellipse(c, x, rx, ry); c.lineWidth = 6.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = team; c.stroke();
}
export function schattenBall(c, x, r, h, alpha) {
  const k = 1 - 0.42 * Math.min(1, h / 420);
  const luft = Math.min(1, h / 40);
  if (S.licht) { ellipse(c, x, r * 1.25 * k + 9, 9 * k + 5); c.globalAlpha = 0.5 * alpha * luft; c.fillStyle = S.rand; c.fill(); c.globalAlpha = 1; }
  ellipse(c, x, r * 1.25 * k, 9 * k); c.fillStyle = `rgba(${S.schatten},${(S.licht ? 0.95 : 0.78) * alpha})`; c.fill();
  c.globalAlpha = alpha * luft * 0.9; c.lineWidth = S.licht ? 3 : 2; c.strokeStyle = S.rand; c.stroke(); c.globalAlpha = 1;
}
