// Laune „Schwindlig“ (Schleife 2 s)
/* global Path2D */
import { INK, TAU } from "/js/ui/render/paint.js";

// ---------- Hilfen: Einheit ist r, Formen bleiben innerhalb 0.86, damit Kontur und weisser Rand in den Radius passen ----------
const P = d => new Path2D(d);
const oval = (x, y, a, b = a) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, TAU); return p; };
const fuell = (c, p, col) => { c.fillStyle = col; c.fill(p); };
const zug = (c, p, w = 0.06, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(p); };
const form = (c, p, col, w) => { fuell(c, p, col); zug(c, p, w); };
/** Weisser Sticker-Rand und dunkle Aussenkontur um alle Teile zusammen */
const rand = (c, ...teile) => { for (const p of teile) zug(c, p, 0.28, "#fff"); for (const p of teile) zug(c, p, 0.14); };
const lauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((k, i) => g.addColorStop(i / (f.length - 1), k)); return g; };
const drin = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
const bei = (c, x, y, w, fn) => { c.save(); c.translate(x, y); c.rotate(w); fn(); c.restore(); };
const stern = (x, y, s, w = 0, n = 10, tief = 0.52) => { const p = new Path2D(); for (let i = 0; i < n; i++) { const a = w - TAU / 4 + i * TAU / n, q = i % 2 ? s * tief : s; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); return p; };

// Kreisel um 0/0: Griff, Kuppel mit Gesicht, Ring, hoher spitzer Kegel
const GRIFF = P("M-.07 -.55V-.67C-.22 -.67 -.22 -.84 0 -.84C.22 -.84 .22 -.67 .07 -.67V-.55Z");
const KUPPEL = P("M-.6 .22C-.72 -.3 -.44 -.6 0 -.6C.44 -.6 .72 -.3 .6 .22Z");
const RING = P("M-.6 .15H.6A.075 .075 0 0 1 .6 .3H-.6A.075 .075 0 0 1 -.6 .15Z");
const KEGEL = P("M-.54 .25H.54C.46 .46 .2 .56 .05 .8Q0 .86 -.05 .8C-.2 .56 -.46 .46 -.54 .25Z");
const TEILE = [GRIFF, KEGEL, KUPPEL, RING];
const MUND = P("M-.25 -.05Q-.17 -.13 -.09 -.07T.07 -.07T.25 -.06C.27 .08 .16 .12 .06 .1C-.04 .08 -.08 .13 -.16 .1C-.24 .07 -.26 .02 -.25 -.05Z");

/** Spiralauge mit einer dicken Windung; d = Drehsinn */
function spirale(c, x, y, s, w, d) {
  form(c, oval(x, y, s), "#fff", 0.065); const p = new Path2D();
  for (let i = 0; i <= 20; i++) { const a = d * (i / 20 * 1.25 * TAU + w), q = s * 0.68 * i / 20; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } zug(c, p, s * 0.27);
}

export const varianten = [
  { idee: "Brummkreisel eiert immer wilder, bis er fast umfällt, Sterne kreisen",
    draw(c, r, t) {
      const w = t * TAU / 2, u = ((t / 2) % 1 + 1) % 1, k = Math.sin(Math.min(1, u / 0.66) * TAU / 4) * Math.min(1, (1 - u) / 0.34), nei = (0.14 + 0.36 * k * k) * Math.sin(w * 2 + 0.3);
      c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      bei(c, 0, 0.8 * (1 - Math.cos(nei)), nei, () => {
        c.translate(0, 0.08); c.scale(0.9, 0.9);
        rand(c, ...TEILE); form(c, GRIFF, lauf(c, -0.2, 0, 0.2, 0, "#a57bff", "#6a35e0")); fuell(c, KEGEL, "#6d35e6");
        // Schraege Streifen wandern um den Kegel, helle Felder um den Ring
        const um = (n, v, fn) => { for (let i = 0; i < n; i++) { const a = (w * v + i * TAU / 2 / n) % (TAU / 2) - TAU / 4, b = Math.min(TAU / 4, a + TAU / 4 / n); fn(Math.sin(a), Math.sin(b)); } };
        drin(c, KEGEL, () => um(2, 2, (x, y) => fuell(c, P(`M${x * 0.6} .2H${y * 0.6}Q${y * 0.4 - 0.1} .5 -.02 .88H-.06Q${x * 0.4 - 0.1} .5 ${x * 0.6} .2Z`), "#ffd92e")));
        zug(c, KEGEL); form(c, KUPPEL, lauf(c, -0.5, -0.5, 0.6, 0.2, "#ff86b0", "#ff4f86", "#e2336f")); zug(c, P("M-.46 -.4Q-.36 -.49 -.24 -.52"), 0.07, "rgba(255,255,255,.85)");
        fuell(c, RING, "#fff1cf"); drin(c, RING, () => um(3, 2, (x, y) => fuell(c, P(`M${x * 0.7} .1H${y * 0.7}V.35H${x * 0.7}Z`), "#8a55ff"))); zug(c, RING);
        const x = 0.03 * Math.cos(w * 2); spirale(c, x - 0.245, -0.22, 0.22, w * 2, 1); spirale(c, x + 0.245, -0.22, 0.22, w * 2, -1);
        c.translate(x, 0.06); c.scale(1.12, 1.08); fuell(c, MUND, "#5a1038"); drin(c, MUND, () => fuell(c, oval(0.05, 0.1, 0.16, 0.1), "#ffb3c8")); zug(c, MUND, 0.06);
      });
      // Drei Sterne auf einer klaren Ellipse um den Griff, immer ganz zu sehen, hinten kleiner
      bei(c, 0.3 * Math.sin(nei), -0.58, nei * 0.5, () => {
        for (const i of [0, 1, 2]) { const a = w + i * TAU / 3 + 0.5, v = Math.sin(a), p = stern(Math.cos(a) * 0.47, v * 0.09, 0.12 + 0.035 * v, w + i); zug(c, p, 0.18, "#fff"); zug(c, p, 0.11); fuell(c, p, "#ffd92e"); }
      });
      c.restore();
    } },
];
