// Tannenkranz mit dicker Schneehaube und Schleife: ein Lauflicht wandert durch sechs Lampen, oben hüpft ein Rotkehlchen
import { INK, TAU, box, circ, ell, glow, inside, rahmenFuell, rahmenPunkt, rahmenRand, rahmenRaum, rahmenSchattiert, shape, strich } from "../../zeichnen.js";

const { PI, abs, cos, sin } = Math;
const KRANZ = 1.27;
/** Lampenfarben: [aus, an, Schein]; auch aus bleiben sie satt, das Leuchten kommt aus Kern und Lichthof */
const FARBEN = [["#e0a020", "#ffd21f", "255,205,40"], ["#d02c40", "#ff4256", "255,70,90"], ["#1c80d6", "#38adff", "60,170,255"]];
// Winkel der Lampen: seitlich und unten, wo keine Frisur sie verdeckt; ganz unten sitzt die Schleife
const LAMPEN = [-0.22, 0.34, 0.9, 2.24, 2.8, 3.36];

// Unter Schneehaube und Schleife bleiben die Büschel kurz, sonst schauen einzelne Krümel hervor
const verdeckt = a => cos(a + 2) > 0.5 || sin(a) > 0.95;
/** Geschlossener Kranz aus n breiten, im Uhrzeigersinn geneigten Tannenbüscheln */
const bueschel = (n, tal, spitze, versatz) => c => {
  const ort = (u, R) => rahmenPunkt((u + versatz) * TAU / n, R);
  c.moveTo(...ort(0, tal));
  for (let k = 0; k < n; k++) {
    const R = spitze - (verdeckt((k + 0.66 + versatz) * TAU / n) ? 0.2 : 0);
    c.quadraticCurveTo(...ort(k + 0.36, tal + (R - tal) * 0.3), ...ort(k + 0.66, R));
    c.quadraticCurveTo(...ort(k + 0.76, tal + (R - tal) * 0.35), ...ort(k + 1, tal));
  }
  c.closePath();
};
const AUSSEN = bueschel(18, 1.33, 1.57, 0), INNEN = bueschel(18, 1.17, 1.4, 0.5);
/** Breite grüne Masse: Büschel mit Lichtkante, darauf ein hellerer Ring mit derselben Neigung */
function kranz(c, lw) {
  rahmenRand(c, lw, [AUSSEN]);
  rahmenSchattiert(c, AUSSEN, "#0a5c34", "#168a45", -0.02, -0.04);
  c.beginPath(); INNEN(c); rahmenFuell(c, "#4bd86f");
}

/** Schneehaube von etwa 10 bis 1 Uhr: außen vier dicke Wülste, innen weiche Nasen; beide Kanten folgen dem Ring */
const VON = -2.86, WEIT = 1.72, WUELSTE = 4;
const HAUBE = c => {
  const kante = (u, R) => c.lineTo(...rahmenPunkt(VON + WEIT * u, R)), flach = u => sin(PI * u) ** 0.18;
  for (let i = 0; i <= 48; i++) { const u = i / 48; kante(u, 1.3 + flach(u) * (0.09 + 0.12 * abs(sin(u * PI * WUELSTE)) ** 0.7)); }
  for (let i = 48; i >= 0; i--) { const u = i / 48; kante(u, 1.3 - flach(u) * (0.07 + 0.07 * sin(u * PI * 6) ** 2)); }
  c.closePath();
};
function schnee(c, lw) {
  rahmenRand(c, lw, [HAUBE], 3.4, 2);
  rahmenSchattiert(c, HAUBE, "#5a9fe8", "#e6f4ff", -0.02, -0.085, "#a9d3fb", 0.05);
  c.beginPath();
  for (let k = 0; k < WUELSTE - 1; k++) { const a = VON + WEIT * (k + 0.38) / WUELSTE; c.moveTo(...rahmenPunkt(a, 1.43)); c.lineTo(...rahmenPunkt(a + 0.1, 1.445)); }
  strich(c, 0.075, "#fff");
}

const glas = s => c => {
  c.moveTo(0, s * 1.3); c.bezierCurveTo(-s * 1.5, s * 0.5, -s * 1.1, -s * 0.85, 0, -s * 0.85);
  c.bezierCurveTo(s * 1.1, -s * 0.85, s * 1.5, s * 0.5, 0, s * 1.3);
};
/** Lampe, Spitze nach außen; an 0..1: heller Kern und Lichthof blenden sich über das farbige Glas */
function lampe(c, a, s, [aus, hell, rgb], an, lw) {
  c.save(); c.translate(...rahmenPunkt(a, KRANZ)); c.rotate(a - PI / 2); c.scale(1 + an * 0.14, 1 + an * 0.14);
  if (an > 0.05) glow(c, 0, s * 0.2, s * 2.7, rgb, an);
  shape(c, box(-s * 0.5, -s * 1.25, s, s * 0.8, s * 0.2), "#26466f", INK, lw * 0.8);
  shape(c, glas(s), aus, INK, lw * 0.95);
  c.save(); c.globalAlpha *= an; shape(c, glas(s * 0.86), hell, null); shape(c, ell(0, s * 0.12, s * 0.52, s * 0.64), "#fffbd6", null); c.restore();
  shape(c, ell(-s * 0.42, -s * 0.2, s * 0.19, s * 0.31, 0.4), "#ffffffe0", null); c.restore();
}

const band = (s, d, w) => c => {
  c.moveTo(0, -s * 0.1); c.quadraticCurveTo(d * s * 0.45, s * 0.35, d * s * (0.55 + d * w), s * 0.98); c.lineTo(d * s * (1.15 + d * w), s * 0.72);
  c.quadraticCurveTo(d * s * 0.9, s * 0.1, 0, -s * 0.1); c.closePath();
};
const oese = (s, d) => c => {
  c.moveTo(0, 0); c.bezierCurveTo(d * s * 0.4, -s * 0.9, d * s * 1.5, -s, d * s * 1.4, -s * 0.15);
  c.bezierCurveTo(d * s * 1.45, s * 0.65, d * s * 0.5, s * 0.55, 0, 0); c.closePath();
};
function schleife(c, s, t, lw) {
  const w = sin(t * 1.6) * 0.06, knoten = box(-s * 0.3, -s * 0.33, s * 0.6, s * 0.64, s * 0.22), seiten = [-1, 1];
  c.save(); c.translate(0, KRANZ); c.rotate(w * 0.5);
  rahmenRand(c, lw, [...seiten.flatMap(d => [band(s, d, w), oese(s, d)]), knoten]);
  for (const d of seiten) shape(c, band(s, d, w), "#c1172f", INK, lw * 0.8);
  for (const d of seiten) {
    shape(c, oese(s, d), "#f5334c", INK, lw * 0.8); shape(c, ell(d * s * 0.72, -s * 0.08, s * 0.3, s * 0.17, d * -0.15), "#a30f28", null);
    shape(c, ell(d * s * 0.85, -s * 0.5, s * 0.25, s * 0.07, d * 0.1), "#ffa3ad", null);
  }
  shape(c, knoten, "#ff5468", INK, lw * 0.8); c.restore();
}

const LEIB = c => { c.moveTo(-0.95, 0); c.bezierCurveTo(-1, -1.25, 0.75, -1.3, 0.92, -0.1); c.bezierCurveTo(1.1, 1.15, -0.9, 1.25, -0.95, 0); c.closePath(); };
const SCHNABEL = c => { c.moveTo(-0.84, -0.28); c.lineTo(-1.32, -0.06); c.lineTo(-0.84, 0.12); c.closePath(); };
/** Rotkehlchen: hüpft alle 4 s zweimal, schlägt dabei mit dem Flügel und blinzelt danach */
function vogel(c, x, y, s, t, lw) {
  const p = t % 4, hopp = p < 0.8 ? abs(sin(p / 0.8 * TAU)) : 0, zu = p > 2.3 && p < 2.48, atem = sin(t * 2.2) * 0.02, w = lw / s;
  const schwanz = k => { k.moveTo(0.6, 0.1); k.lineTo(1.3, 0.2 - hopp * 0.25); k.lineTo(1.28, 0.62 - hopp * 0.25); k.lineTo(0.5, 0.75); k.closePath(); };
  c.save(); c.translate(x, y - hopp * 0.09); c.scale(s * (1 + atem - hopp * 0.05), s * (1 - atem + hopp * 0.07)); c.rotate(0.14);
  rahmenRand(c, w, [schwanz, LEIB, SCHNABEL]); shape(c, schwanz, "#6d452c", INK, w * 0.8); shape(c, LEIB, "#a56c42", null);
  inside(c, LEIB, () => { shape(c, ell(-0.2, 0.92, 0.9, 0.45), "#fff3df", null); shape(c, ell(-0.42, 0.1, 0.92, 0.76), "#ff5a1f", null); });
  shape(c, LEIB, null, INK, w * 0.85); shape(c, SCHNABEL, "#ffc93a", INK, w * 0.8);
  shape(c, ell(0.6, 0.12 - hopp * 0.15, 0.33, 0.27, 0.5 - hopp * 1.3), "#7d5033", INK, w * 0.7);
  if (zu) { c.beginPath(); c.arc(-0.32, -0.3, 0.18, 0.2, PI - 0.2); strich(c, 0.12, INK); }
  else { circ(c, -0.32, -0.3, 0.23); rahmenFuell(c, INK); circ(c, -0.4, -0.39, 0.09); rahmenFuell(c, "#fff"); }
  c.restore();
}

/** Zwei Lichter laufen hintereinander durch die Kette (jede Lampe geht alle 2 s einmal an); im Standbild leuchten alle */
const helligkeit = (k, t) => (t === undefined ? 0.85 : Math.max(0, cos((t / 2 - k / 3) * TAU)) ** 0.5);

export default (ctx, f, x, y, r, t, lw, ebene) => rahmenRaum(ctx, x, y, r, lw, w => {
  const klein = r < 24;
  if (ebene === "back") {
    kranz(ctx, w); schnee(ctx, w);
    if (!klein) { ctx.beginPath(); ctx.arc(0, 0, KRANZ, -0.22, 3.36); strich(ctx, 0.1, INK); strich(ctx, 0.048, "#ffe9a8"); }
    LAMPEN.forEach((a, k) => lampe(ctx, a, klein ? 0.18 : 0.165, FARBEN[k % 3], helligkeit(k, t), w));
  } else { schleife(ctx, klein ? 0.32 : 0.28, t ?? 0, w); vogel(ctx, 1.03, -0.87, klein ? 0.27 : 0.24, t ?? 1, w); }
}, 0.075);
