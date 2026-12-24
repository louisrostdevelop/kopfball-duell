// Krake: Sie taucht im Wasser unter dem Rettungsring auf und winkt abwechselnd mit beiden Armen, dann duckt sie sich weg und es spritzt
import {
  bei, box, clamp, ell, INK, inside, rahmenForm, rahmenFuell, rahmenLinie, rahmenRaum, rahmenTeile, rahmenVerlauf, shape, smooth, TAU,
} from "../../zeichnen.js";

const { sin, cos, PI, max } = Math, LILA = "#a566ff", DUNKEL = "#7a3cf0", NAPF = "#ffd0f3", LICHT = "#e0c4ff";

// ---------- Rettungsring: rot mit vier großen weißen Feldern, je zwei links und rechts neben dem Gesicht ----------
const MITTE = 1.14, DICK = 0.5, HALB = 0.27, FELDER = [-0.62, 0.28, PI - 0.28, PI + 0.62];
/** Hell in der Mitte, dunkler zu beiden Kanten: wirkt wie ein praller Reifen */
const wulst = (c, hell, farbe, tief) => {
  const g = c.createRadialGradient(-0.05, -0.07, MITTE - DICK / 2, -0.05, -0.07, MITTE + DICK / 2);
  for (const [o, f] of [[0, tief], [0.35, farbe], [0.6, hell], [0.8, farbe], [1, tief]]) g.addColorStop(o, f);
  return g;
};
function ring(c, l) {
  const band = (R, a, b, breite, farbe) => { c.beginPath(); c.arc(0, 0, R, a, b); rahmenLinie(c, breite, farbe); };
  band(MITTE, 0, TAU, DICK + l * 3.6, "#fff"); band(MITTE, 0, TAU, DICK + l * 1.9, INK);
  band(MITTE, 0, TAU, DICK, wulst(c, "#ff6f73", "#ff3f4f", "#c81f45"));
  c.lineCap = "butt";
  const weiss = wulst(c, "#ffffff", "#eef3ff", "#a9bbec");
  for (const w of FELDER) { band(MITTE, w - HALB - l * 0.45, w + HALB + l * 0.45, DICK, INK); band(MITTE, w - HALB, w + HALB, DICK, weiss); }
  c.lineCap = "round"; band(1.28, PI * 1.27, PI * 1.6, 0.06, "rgba(255,255,255,.85)");
}

// ---------- Arme ----------
/** Arm entlang einer Mittellinie: Start, Richtung, Krümmung kruemm(u); dick am Körper, schmal und rund an der Spitze. Näpfe auf der Innenseite */
function arm(c, l, { x, y, dir, lang, dick, kruemm, naepfe }) {
  const n = 36, links = [], rechts = [], punkte = [], licht = []; let px = x, py = y, w = dir;
  for (let i = 0; i <= n; i++) {
    const u = i / n, b = dick * (1 - 0.62 * u) * Math.sqrt(Math.min(1, 0.05 + (1 - u) * 14)), nx = -sin(w) * b, ny = cos(w) * b;
    links.push([px + nx, py + ny]); rechts.unshift([px - nx, py - ny]);
    if (i > 8 && i < 34) licht.push([px - nx * 0.5, py - ny * 0.5]);
    if (i > 4 && i < 34 && i % naepfe === 0) punkte.push([px + nx * 0.5, py + ny * 0.5, b * 0.42]);
    px += cos(w) * lang / n; py += sin(w) * lang / n; w += kruemm(u) / n;
  }
  const linie = k => licht.forEach(q => k.lineTo(...q));
  rahmenTeile(c, l, [[k => { for (const q of [...links, ...rechts]) k.lineTo(...q); k.closePath(); }, LILA]]);
  shape(c, linie, null, LICHT, 0.04);
  c.beginPath(); for (const [a, b, r] of punkte) { c.moveTo(a + r, b); ell(a, b, r)(c); } rahmenFuell(c, NAPF);
}
/** Langer Arm: läuft außen am Ring hoch und rollt sich nach außen ein; wink biegt ihn, roll dreht die Spitze auf und zu */
const langerArm = (wink, roll) => ({
  x: 0.78, y: 1.42, dir: -0.6, lang: 2.05, dick: 0.14, naepfe: 3,
  kruemm: u => (u < 0.48 ? -2.25 + wink * 4 : 7 * smooth((u - 0.48) / 0.1) + (u > 0.7 ? 8 + roll : 0)),
});

// ---------- Kopf ----------
const KOPF = rahmenForm("M0-.42C.3-.42.47-.24.45-.02C.43.14.3.18.29.32Q.29.42 0 .42T-.29.32C-.3.18-.43.14-.45-.02C-.47-.24-.3-.42 0-.42Z");
const MUND = rahmenForm("M-.14.13Q0 .17.14.13Q.12.31 0 .31Q-.12.31-.14.13Z");
function kopf(c, l, blick, zu) {
  rahmenTeile(c, l, [[KOPF(), rahmenVerlauf(c, -0.25, -0.4, 0.25, 0.4, "#d9b5ff", LILA, DUNKEL)]]);
  shape(c, ell(-0.25, -0.26, 0.1, 0.045, -0.65), "rgba(255,255,255,.9)", null);
  for (const [x, y, r] of [[0.2, -0.31, 0.04], [0.31, -0.22, 0.028]]) shape(c, ell(x, y, r), DUNKEL, null);
  for (const s of [-1, 1]) {
    shape(c, ell(s * 0.31, 0.1, 0.055), "#ff8fc8", null);
    if (zu) { c.beginPath(); c.arc(s * 0.17, -0.05, 0.1, 1.1 * PI, 1.9 * PI); rahmenLinie(c, max(0.045, l)); continue; }
    shape(c, ell(s * 0.17, -0.07, 0.14), "#fff", INK, l * 0.9); shape(c, ell(s * 0.16 + blick, -0.08, 0.088), INK, null);
    shape(c, ell(s * 0.16 + blick - 0.03, -0.115, 0.034), "#fff", null);
  }
  rahmenFuell(c, "#8c1546", MUND()); rahmenLinie(c, l * 1.1, INK, MUND()); shape(c, ell(0, 0.265, 0.06, 0.032), "#ff7f9f", null);
}

// ---------- Wasser ----------
const welle = (z, tief) => c => {
  for (let i = -20; i <= 20; i++) { const x = i * 0.0575; c.lineTo(x, 1.44 + tief - 0.12 * x * x - 0.06 * (1 - (i / 20) ** 4) * sin(x * 9 + z * 2.2)); }
  c.quadraticCurveTo(0.85, 1.72, 0, 1.74); c.quadraticCurveTo(-0.85, 1.72, -1.15, 1.28 + tief); c.closePath();
};
/** Tropfen fliegen beim Auf- und Abtauchen hoch: [Seite und Weite, Höhe, Größe] */
const TROPFEN = [[-0.75, 0.42, 0.12], [0.72, 0.5, 0.13], [-0.45, 0.4, 0.09], [1.02, 0.3, 0.09]];
function spritzer(c, l, u) {
  if (u <= 0 || u >= 1) return;
  for (const [weit, hoch, dick] of TROPFEN) {
    const s = dick * clamp(u * 6, 0, 1) * clamp((1 - u) * 4, 0, 1), x = weit * (0.7 + 0.6 * u), y = 1.35 - hoch * 4 * u * (1 - u) + 0.1 * u;
    const tropfen = k => {
      k.moveTo(0, -s * 1.7); k.quadraticCurveTo(s, -s * 0.7, s, 0); k.arc(0, 0, s, 0, PI);
      k.quadraticCurveTo(-s, -s * 0.7, 0, -s * 1.7); k.closePath();
    };
    if (s > 0.02) bei(c, x, y, weit * 0.6, 1, () => {
      rahmenTeile(c, l * 0.6, [[tropfen, "#5fd0ff"]]); shape(c, ell(-s * 0.35, -s * 0.1, s * 0.28), "#fff", null);
    });
  }
}

const RUNDE = 4.2, WINKEN = 3.1; // Sekunden: erst winken, dann abtauchen
export default (ctx, f, x, y, r, t, lw, ebene) => rahmenRaum(ctx, x, y, r, lw, l => {
  if (ebene === "back") { ring(ctx, l); return; }
  const z = t ?? 1.3, s = z % RUNDE, tauch = s > WINKEN ? sin((s - WINKEN) / (RUNDE - WINKEN) * PI) ** 2 : 0, ruhe = 1 - tauch;
  shape(ctx, welle(z + 1, -0.05), "#1f8df0", INK, l);
  inside(ctx, box(-2.5, -2, 5, 3.5, 0), () => { // unter der Wellenkante ist sie weg
    for (const seite of [-1, 1]) bei(ctx, -0.12 * tauch * seite, 0.1 * tauch, 0, seite, () => {
      const takt = z * TAU / 1.55 + (seite > 0 ? 0 : PI);
      arm(ctx, l, langerArm(ruhe * 0.2 * sin(takt), 3 * sin(takt - 0.9)));
    }, 1);
    bei(ctx, 0, 1.49 + 0.42 * tauch + 0.02 * sin(z * 4), 0, 0.92 + tauch * 0.1, () => {
      ctx.translate(0, -0.42); kopf(ctx, l, 0.04 * sin(z * 2), tauch > 0.15);
    }, 0.92 - tauch * 0.1);
  });
  const vorn = welle(z, 0.08); rahmenTeile(ctx, l, [[vorn, "#35b4ff"]]);
  inside(ctx, vorn, () => { ctx.translate(0, 0.17); shape(ctx, welle(z, 0.08), "#1f8df0", "#bfefff", 0.05); });
  spritzer(ctx, l, (s - WINKEN - 0.15) / 0.9);
}, 0.085);
