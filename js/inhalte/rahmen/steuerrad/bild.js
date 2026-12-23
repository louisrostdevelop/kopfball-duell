// Steuerrad: Das Rad wird herumgerissen, das Meer schwappt zur Seite und spritzt, der goldene Anker pendelt dagegen
import {
  bei, box, circ, clamp, ell, INK, inside, rahmenFuell, rahmenPfad, rahmenRand, rahmenRaum, rahmenVerlauf, shade, shape, smooth, strich, TAU,
} from "../../zeichnen.js";

const GOLD = "#ffc93c", HOLZ = "#c06a2c", ROT = "#ff3347", GRIFFE = 6, INNEN = 0.9, AUSSEN = 1.36, TAKT = 2.2;

/** Alle 2,2 s ein Umschlag, der nachfedert: Drehwinkel, Pendel des Ankers, Schräglage des Wassers, Seite, Sekunden seitdem */
const steuern = z => {
  const n = Math.floor(z / TAKT), s = z - n * TAKT, seite = n % 2 ? -1 : 1, d = Math.exp(-2.6 * s);
  const ruhe = 0.22 - 0.44 * Math.exp(-3 * s) * (1 + 3 * s); // wandert weich von der alten auf die neue Seite
  return {
    rot: seite * 0.55 * (1 - 2 * d * (Math.cos(6.5 * s) + 0.4 * Math.sin(6.5 * s))), pendel: -seite * 0.6 * Math.exp(-1.5 * s) * Math.sin(5.4 * s),
    schwapp: seite * (ruhe + 0.75 * Math.sin(clamp(s / 1.1, 0, 1) * Math.PI) ** 2), seite, s,
  };
};

// ---------- Rad ----------
/** Gedrechselter Griff entlang +x: kräftiger Fuß im Kranz, Hals, bauchiger Knauf */
const griff = c => {
  c.moveTo(1.27, -0.13); c.quadraticCurveTo(1.41, -0.12, 1.46, -0.085); c.bezierCurveTo(1.53, -0.17, 1.77, -0.17, 1.77, 0);
  c.bezierCurveTo(1.77, 0.17, 1.53, 0.17, 1.46, 0.085); c.quadraticCurveTo(1.41, 0.12, 1.27, 0.13); c.closePath();
};
const griffring = box(1.43, -0.125, 0.085, 0.25, 0.04), beschlag = box(0.95, -0.145, 0.42, 0.29, 0.06), scheibe = ell(0, 0, AUSSEN);
function rad(c, l, rot) {
  const jeder = fn => { for (let k = 0; k < GRIFFE; k++) { const w = rot + k * TAU / GRIFFE - Math.PI / 2; bei(c, 0, 0, w, 1, () => fn(k, w)); } };
  // unten taucht der Griff ganz unter die Welle
  const jederGriff = fn => jeder((k, w) => bei(c, -0.4 * smooth(Math.sin(w) * 3 - 0.9), 0, 0, 1, () => fn(k, w)));
  for (const [weiss, kontur] of [[4.4, 0], [0, 2]]) { jederGriff(() => rahmenRand(c, l, [griff, griffring], weiss, kontur)); rahmenRand(c, l, [scheibe], weiss, kontur); }
  jederGriff((k, w) => {
    const farbe = k ? HOLZ : ROT, licht = Math.sin(w - Math.PI * 0.75) > 0 ? 1 : -1; // Licht bleibt oben links, egal wie das Rad steht
    shape(c, griff, farbe, null); inside(c, griff, () => shape(c, box(1.2, licht > 0 ? -0.25 : 0.05, 0.6, 0.2, 0), shade(farbe, -0.28), null));
    shape(c, griff, null, INK, l); shape(c, ell(1.64, licht * 0.055, 0.06, 0.033), shade(farbe, 0.65), null);
    shape(c, griffring, k ? "#e39a52" : GOLD, INK, l * 0.8);
  });
  rahmenPfad(c, 0, 0, INNEN, AUSSEN); rahmenFuell(c, rahmenVerlauf(c, -1, -1, 1, 1, "#ffc27a", "#eb9a4c", "#cf7830")); strich(c, l, INK);
  circ(c, 0, 0, 1.13); strich(c, 0.035, "#a9581f"); circ(c, 0, 0, AUSSEN - 0.065); strich(c, 0.07, "#ffd595");
  jeder(k => { shape(c, beschlag, GOLD, INK, l); shape(c, ell(1.16, 0, 0.055), k ? "#b9701a" : ROT, null); });
}

// ---------- Meer: liegt am Kinn an und schlägt an beiden Seiten zu einer flachen Locke über, höher auf der Seite des Umschlags ----------
/** Rechte Hälfte der Oberkante von außen zur Mitte als Bézier-Punkte [x, y, Anteil an der Höhe der Locke] */
const LOCKE = [
  [1.2, 0.93, 0], [1.02, 0.92, 0], [1.02, 0.82, 0.55], [1.17, 0.8, 0.62], [1.26, 0.76, 0.62], [1.36, 0.82, 0.6], [1.42, 0.94, 0.55],
  [1.6, 0.68, 0.7], [1.36, 0.66, 1], [1.1, 0.68, 1], [0.82, 0.7, 1], [0.84, 0.88, 0], [0, 0.93, 0],
];
/** Oberkante von links nach rechts; hoehe(v) = Höhe der Locke auf Seite v */
const oberkante = hoehe => c => {
  const seite = v => LOCKE.map(([x, y, anteil]) => [v * x, y - anteil * hoehe(v)]), punkte = [...seite(-1), ...seite(1).reverse().slice(1)];
  c.moveTo(...punkte[0]); for (let i = 1; i < punkte.length; i += 3) c.bezierCurveTo(...punkte.slice(i, i + 3).flat());
};
const RANDWINKEL = Math.atan2(0.93, 1.2), becken = c => { c.arc(0, 0, 1.52, RANDWINKEL, Math.PI - RANDWINKEL); c.closePath(); };
/** Vordere Welle: runde Buckel, die langsam durchlaufen */
const buckel = vor => c => {
  for (let i = -30; i <= 30; i++) { const x = i / 20; c.lineTo(x, 1.24 - 0.12 * x * x - 0.09 * Math.abs(Math.sin(x * 5.2 + vor))); }
};
function meer(c, l, z, schwapp) {
  const kante = oberkante(v => 0.12 + 0.3 * clamp(0.5 + v * schwapp * 0.62, 0, 1.15)), welle = buckel(z * 1.5);
  const wasser = k => { kante(k); becken(k); };
  rahmenRand(c, l, [wasser], 4.4, 2); shape(c, wasser, "#4cc3ff", null);
  inside(c, wasser, () => {
    shape(c, kante, null, "#fff", 0.21);
    for (let i = -3; i <= 3; i++) { // Schaum hängt in runden Bögen unter der Oberkante
      const x = i * 0.24 + 0.03 * Math.sin(z * 2 + i); shape(c, ell(x, 1 - 0.3 * x ** 2 - 0.15 * x ** 4, 0.12, 0.085), "#fff", null);
    }
    shape(c, k => { welle(k); k.lineTo(1.5, 2); k.lineTo(-1.5, 2); k.closePath(); }, "#1f74ea", null); shape(c, welle, null, "#d9f4ff", 0.06);
  });
  shape(c, wasser, null, INK, l);
}
/** Zwei Tropfen steigen über dem seitlichen Griff auf und fächern aus: [Start x, Start y, Weg nach außen, Höhe, Größe] */
const TROPFEN = [[1.47, -0.43, 0.12, 0.48, 0.125], [1.82, -0.16, 0.17, 0.32, 0.095]];
function gischt(c, l, { seite, s }) {
  const u = (s - 0.35) / 0.8; if (u <= 0 || u >= 1) return;
  for (const [x, y, weit, hoch, dick] of TROPFEN) {
    const g = dick * Math.min(1, u * 6, (1 - u) * 4), form = k => { k.arc(0, 0, g, -1.9, 1.9); k.lineTo(-g * 1.9, 0); k.closePath(); };
    if (g > 0.02) bei(c, seite * (x + weit * u), y - hoch * u * (2 - u), Math.atan2(-hoch * 2 * (1 - u), seite * weit), 1, () => { // Spitze gegen die Flugrichtung
      rahmenRand(c, l * 0.7, [form], 4.4, 2); shape(c, form, "#5fd0ff", null); shape(c, ell(g * 0.3, -seite * g * 0.3, g * 0.34), "#fff", null);
    });
  }
}

// ---------- Anker ----------
const HALB = [
  [0.06, 0.08], [0.06, 0.13], [0.2, 0.13], [0.2, 0.235], [0.06, 0.235], [0.06, 0.46],
  [0.2, 0.42], [0.24, 0.36], [0.16, 0.34], [0.345, 0.18], [0.41, 0.42], [0.35, 0.4],
];
const ankerForm = c => {
  for (const [x, y] of HALB) c.lineTo(x, y);
  c.quadraticCurveTo(0.24, 0.62, 0, 0.64); c.quadraticCurveTo(-0.24, 0.62, -0.35, 0.4);
  for (const [x, y] of [...HALB].reverse()) c.lineTo(-x, y);
  c.closePath();
};
function anker(c, l) {
  const oese = ell(0, 0, 0.11);
  rahmenRand(c, l, [oese, ankerForm], 4, 2); shape(c, oese, "#fff0b0", null); shape(c, ell(0, 0, 0.05), INK, null); shape(c, ankerForm, GOLD, null);
  inside(c, ankerForm, () => { c.beginPath(); c.moveTo(-0.32, 0.46); c.quadraticCurveTo(0.03, 0.8, 0.4, 0.41); strich(c, 0.08, "#f08a24"); });
  shape(c, ankerForm, null, INK, l); c.beginPath(); c.moveTo(-0.015, 0.17); c.lineTo(-0.015, 0.4); strich(c, 0.035, "#fffbe0");
}

export default (ctx, f, x, y, r, t, lw, ebene) => rahmenRaum(ctx, x, y, r, lw, l => {
  const z = t ?? 1.3, lage = steuern(z);
  if (ebene === "back") { rad(ctx, l, lage.rot); return; }
  meer(ctx, l, z, lage.schwapp); gischt(ctx, l, lage); bei(ctx, 0, 1.05, lage.pendel, 0.78, () => anker(ctx, l));
}, 0.055);
