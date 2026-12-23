// Rahmen "Bauklotz": Ring aus bunten Bogenklötzen mit Türmen und Tor, davor fährt eine Holzeisenbahn. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin;
const ROT = "#f5423d", GELB = "#ffc928", BLAU = "#2f8bff", GRUEN = "#35c25e", LILA = "#a45cf0", HOLZ = "#f0c283";
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };
/** Weißer Rand und Kontur um eine Gruppe von Pfaden */
function sticker(c, lw, pfade) { for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) for (const p of pfade) { p(c); strich(c, lw * w, col); } }
const box = (x, y, w, h, r = 0.03) => c => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const eck = (...p) => c => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); };
/** Lackierter Klotz: helle Kante oben links, dunkle unten rechts */
function klotz(c, p, col, lw) {
  p(c); fuell(c, shade(col, -0.24)); c.save(); c.clip(); c.translate(-0.028, -0.028); p(c); fuell(c, shade(col, 0.45)); c.translate(0.046, 0.046); p(c); c.clip(); c.translate(-0.036, -0.036); p(c); fuell(c, col); c.restore();
  p(c); strich(c, lw, INK);
}
/** Eingeprägte Zeichen: 0 Stern, 1 Punkt, 2 Herz */
function zeichen(c, art, s, col) {
  c.beginPath();
  if (art === 0) for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = s * (i % 2 ? 0.55 : 1.15); c.lineTo(cos(a) * r, sin(a) * r); }
  else if (art === 1) c.arc(0, 0, s * 0.8, 0, TAU);
  else { c.moveTo(0, s); c.bezierCurveTo(-s * 1.8, -s * 0.2, -s * 0.8, -s * 1.4, 0, -s * 0.4); c.bezierCurveTo(s * 0.8, -s * 1.4, s * 1.8, -s * 0.2, 0, s); }
  c.closePath(); fuell(c, col);
}
const abstand = (a, b) => Math.abs(((a - b) % TAU + TAU + PI) % TAU - PI);
const an = (c, x, y, rot, fn) => { c.save(); c.translate(x, y); c.rotate(rot); fn(); c.restore(); };

// ---------- Burg ----------
const N = 12, R0 = 0.95, R1 = 1.24, RING = [ROT, HOLZ, BLAU, GELB, GRUEN, HOLZ];
const bogen = (a, r1) => c => { const h = TAU / N / 2; c.beginPath(); c.arc(0, 0, r1, a - h, a + h); c.arc(0, 0, R0, a + h, a - h, true); c.closePath(); };
const ring = c => circ(c, 0, 0, R1);
/** Turm in drei Stufen, d = Seite; das Fähnchen weht stärker, wenn der Zug kommt (nah 0..1) */
function turm(d, nah, t) {
  const X = d * 1.2, w = sin(t * 5 + d) * (0.02 + 0.03 * nah), y = -0.56 - nah * 0.03;
  return [
    [c => { c.beginPath(); c.moveTo(X, y); c.lineTo(X, -0.86); c.bezierCurveTo(X - d * 0.1, -0.9 + w, X - d * 0.18, -0.8 - w, X - d * 0.3, -0.78 + w); c.lineTo(X - d * 0.24, -0.71 + w); c.bezierCurveTo(X - d * 0.18, -0.6 - w, X - d * 0.1, -0.66 + w, X, -0.62); c.closePath(); }, d < 0 ? GELB : GRUEN],
    [box(X - 0.24, 0.16, 0.48, 0.32), d < 0 ? BLAU : ROT], [box(X - 0.2, -0.15, 0.4, 0.31), d < 0 ? GELB : GRUEN],
    [eck([X - 0.27, -0.15], [X - 0.03, y], [X + 0.03, y], [X + 0.27, -0.15]), d < 0 ? ROT : BLAU],
  ];
}
const ZINNEN = [-0.33, -0.17, -0.17, -0.06, -0.06, 0.06, 0.06, 0.17, 0.17, 0.33].map((x, i) => [x, i % 4 > 1 ? 1.11 : 1.02]);
const TOR = [[eck([-0.33, 1.44], ...ZINNEN, [0.33, 1.44]), LILA], ...[-1, 1].flatMap(d => [[box(d * 0.36 - 0.11, 1.2, 0.22, 0.27), d < 0 ? GELB : GRUEN], [box(d * 0.36 - 0.13, 1.03, 0.26, 0.17), d < 0 ? ROT : BLAU]])];
const DURCHGANG = c => { c.beginPath(); c.moveTo(-0.17, 1.47); c.lineTo(-0.17, 1.34); c.arc(0, 1.34, 0.17, PI, 0); c.lineTo(0.17, 1.47); c.closePath(); };

// ---------- Eisenbahn: steht bei y = 0, fährt nach +x ----------
function raeder(c, xs, s, dreh, lw) { for (const x of xs) { circ(c, x, -s, s); fuell(c, "#56407c"); strich(c, lw, INK); circ(c, x, -s, s * 0.56); fuell(c, "#ffd84a"); circ(c, x + cos(dreh) * s * 0.5, -s + sin(dreh) * s * 0.5, s * 0.24); fuell(c, "#fff"); } }
const LOK = [[box(0.12, -0.37, 0.11, 0.16, 0.02), GELB], [box(-0.1, -0.26, 0.4, 0.2, 0.08), ROT], [box(-0.27, -0.35, 0.25, 0.29), BLAU], [box(-0.31, -0.41, 0.33, 0.075, 0.03), GELB]];
const LAST = [[c => { c.beginPath(); c.arc(0, -0.21, 0.165, PI, 0); c.closePath(); }, LILA], [eck([-0.18, -0.21], [0, -0.41], [0.18, -0.21]), GRUEN]];
const KASTEN = [[box(-0.21, -0.22, 0.42, 0.155), ROT], [box(-0.21, -0.22, 0.42, 0.155), BLAU]];
function fahrzeug(c, a, teile, xs, dreh, lw, m) {
  an(c, cos(a) * 1.12, sin(a) * 1.12, a + PI / 2, () => {
    c.scale(m, m); const s = teile === LOK ? 0.08 : 0.06, reifen = k => { k.beginPath(); for (const x of xs) { k.moveTo(x + s, -s); k.arc(x, -s, s, 0, TAU); } };
    sticker(c, lw, [...teile.map(p => p[0]), reifen]); for (const [p, col] of teile) klotz(c, p, col, lw * 0.75); raeder(c, xs, s, dreh, lw * 0.75);
    if (teile === LOK) { box(-0.21, -0.285, 0.13, 0.11, 0.025)(c); fuell(c, "#dff6ff"); strich(c, lw * 0.6, INK); }
  });
}

function draw(ctx, f, x, y, r, t = 0, lw, layer) {
  const c = ctx, klein = r < 24, zug = -1 + t * 0.7;
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; lw = Math.min(lw / r, 0.07);
  if (layer === "back") {
    const nah = a => Math.max(0, 1 - abstand(a, zug - 0.3) / 0.7), bau = [...turm(-1, nah(PI), t), ...turm(1, nah(0), t), ...TOR];
    sticker(c, lw, [ring, ...bau.map(p => p[0])]); ring(c); fuell(c, INK);
    for (let k = 0; k < N; k++) { // Klötze geben unter der Bahn etwas nach
      const a = (k + 0.5) * TAU / N, col = RING[k % 6], p = bogen(a, R1 - 0.03 * nah(a));
      klotz(c, p, col, lw * 0.85); if (!klein) an(c, cos(a) * 1.11, sin(a) * 1.11, a + (sin(a) > 0 ? -PI / 2 : PI / 2), () => zeichen(c, k % 3, 0.062, col === GELB || col === HOLZ ? "#d9641c" : "#fff"));
    }
    for (const [p, col] of bau) klotz(c, p, col, lw * 0.85);
    DURCHGANG(c); fuell(c, "#3b1d6e"); strich(c, lw * 0.85, INK);
    if (!klein) for (const d of [-1, 1]) { an(c, d * 1.2, 0.32, 0, () => zeichen(c, d < 0 ? 0 : 2, 0.095, "#fff")); circ(c, d * 1.2, 0.01, 0.075); fuell(c, INK); }
  } else {
    const m = klein ? 1.12 : 1.05, l = Math.min(lw, 0.055), dreh = t * 8, w = klein ? 1 : 2, luecke = 0.45 * m;
    c.beginPath(); c.arc(0, 0, 1.25, zug - luecke * w, zug); strich(c, 0.06, INK);
    for (let i = w; i > 0; i--) fahrzeug(c, zug - luecke * i, [LAST[i - 1], KASTEN[i - 1]], [-0.11, 0.11], dreh, l, m);
    if (!klein) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, s = 0.055 * Math.min(1, u * 5, (1 - u) * 2), a = zug + 0.1 - u * 0.36; if (s > 0.01) { circ(c, cos(a) * 1.52, sin(a) * 1.52, s); strich(c, l * 1.4, INK); fuell(c, "#fff"); } }
    fahrzeug(c, zug, LOK, [-0.16, 0.16], dreh, l, m);
  }
  c.restore();
}
export const varianten = [{ idee: "Burg aus bunten Holzklötzen als Ring, davor dreht eine Holzeisenbahn ihre Runden", draw }];
