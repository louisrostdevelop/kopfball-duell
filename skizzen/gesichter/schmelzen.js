// Laune „Schmelzen“ (Schleife 2 s)
/* global Path2D, DOMMatrix */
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
const weich = (a, b, u) => { const k = Math.min(1, Math.max(0, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
const mod1 = x => ((x % 1) + 1) % 1;
const bei = (c, x, y, w, fn) => { c.save(); c.translate(x, y); c.rotate(w); fn(); c.restore(); };
const setz = (p, x, y, w = 0, h = 1) => { const q = new Path2D(), k = Math.cos(w), s = Math.sin(w); q.addPath(p, new DOMMatrix([k, s, -s * h, k * h, x, y])); return q; };
const tropfen = (x, y, s) => P(`M${x} ${y - s * 1.9}Q${x + s} ${y - s * 0.7} ${x + s} ${y}A${s} ${s} 0 0 1 ${x - s} ${y}Q${x - s} ${y - s * 0.7} ${x} ${y - s * 1.9}Z`);
/** Auge wie bei den Koepfen: weiss, grosse Pupille, zwei Glanzpunkte */
const auge = (c, x, y, s, lx = 0, ly = 0) => {
  const p = oval(x, y, s * 0.88, s), px = x + lx * s, py = y + ly * s;
  form(c, p, "#fff", 0.06); fuell(c, oval(px, py, s * 0.54), INK); fuell(c, oval(px - s * 0.17, py - s * 0.2, s * 0.2), "#fff"); fuell(c, oval(px + s * 0.2, py + s * 0.2, s * 0.1), "#fff");
};

/** Runde Kugel, die unten offen in ihre Pfuetze zerlaeuft; s = wie weit sie eingesunken ist, q = Wabern */
const eis = (s, q) => P(`M0 ${-0.5 + s}C.34 ${-0.5 + s} .56 ${-0.26 + s} .56 ${0.02 + s}C.56 .26 .4 .34 .44 .45C.48 .54 .84 .44 ${0.84 + q} .6C${0.84 + q} .74 .64 .68 .52 .74C.4 .82 .3 .84 .16 .8C.04 .77 -.1 .8 -.2 .82C-.36 .85 -.44 .74 -.56 .74C-.7 .74 ${-0.84 - q} .72 ${-0.84 - q} .59C-.82 .46 -.56 .54 -.45 .44C-.4 .34 -.56 .26 -.56 ${0.02 + s}C-.56 ${-0.26 + s} -.34 ${-0.5 + s} 0 ${-0.5 + s}Z`);
const TUETE = "M-.33 .02L-.05 -.42Q0 -.48 .05 -.42L.33 .02Q0 .12 -.33 .02Z";
const streusel = (c, x, y, w, col) => bei(c, x, y, w, () => { zug(c, P("M-.055 0H.055"), 0.13); zug(c, P("M-.055 0H.055"), 0.07, col); });

export const varianten = [
  { idee: "Eiskugel zerläuft unter ihrer Waffel, lächelt tapfer und reißt sich wieder zusammen",
    draw(c, r, t) {
      const u = mod1(t / 2 + 0.15), w = Math.sin(t * TAU / 2), sinkt = weich(0, 0.78, u) * (1 - weich(0.82, 0.92, u)), ruck = weich(0.82, 0.9, u) * (1 - weich(0.9, 1, u));
      const s = 0.17 * sinkt - 0.04 * ruck, z = 0.01 * Math.sin(t * TAU * 4) * sinkt, y = s * 0.9;
      c.save(); c.scale(r * 0.98, r * 0.98); c.lineJoin = c.lineCap = "round"; c.translate(0, 0.02);
      const k = eis(s, 0.02 * w), tuete = P(TUETE), hx = 0.1 + 0.08 * sinkt, hy = -0.4 + s, hw = 0.18 + 0.24 * sinkt;
      rand(c, k, setz(tuete, hx, hy, hw));
      fuell(c, k, lauf(c, -0.3, -0.4, 0.3, 0.8, "#d2fff8", "#5fe6da", "#2cc4c4"));
      drin(c, k, () => {
        // Schatten der Kugel und helle Bahnen, die ohne Kontur in die Pfuetze laufen
        fuell(c, P("M.62 -.3C.5 .2 .3 .42 -.3 .5C.1 .6 .3 .54 .52 .5Z"), "rgba(0,110,130,.28)");
        for (const [x, b, v] of [[-0.36, 0.12, 0], [0.34, 0.1, 0.5]]) { const h = 0.52 + 0.17 * weich(0, 0.8, mod1(u + v)) * (1 - weich(0.8, 1, mod1(u + v))); zug(c, P(`M${x} .3V${h}`), b, "#b4fbf1"); }
        zug(c, P("M-.7 .59Q-.6 .56 -.52 .6M.6 .58Q.68 .56 .74 .59M-.12 .7Q0 .67 .12 .7"), 0.055, "#fff");
      });
      zug(c, P(`M-.44 ${0.14 + y}Q-.47 ${-0.06 + y} -.36 ${-0.21 + y}`), 0.085, "#fff");
      streusel(c, -0.2, -0.31 + y, -0.5, "#ff5fa2"); streusel(c, 0.45, -0.03 + y, 1.2, "#ffd62e"); streusel(c, -0.62 - 0.02 * w, 0.64, 0.4, "#ffd62e"); streusel(c, 0.34 + 0.02 * w, 0.72, -0.3, "#ff5fa2");
      auge(c, -0.21, 0.02 + y, 0.185, 0.1, -0.1); auge(c, 0.18, 0.02 + y, 0.185, -0.04, -0.1);
      // Tapferes Laecheln mit drei grossen Zaehnen
      const my = 0.31 + y * 0.75, mund = P(`M-.26 ${my - 0.04 + z}Q0 ${my + 0.03 - z} .24 ${my - 0.04 - z}Q.22 ${my + 0.17} 0 ${my + 0.17}Q-.23 ${my + 0.17} -.26 ${my - 0.04 + z}Z`);
      fuell(c, mund, "#fff"); drin(c, mund, () => zug(c, P(`M-.09 ${my - 0.1}V${my + 0.2}M.08 ${my - 0.1}V${my + 0.2}`), 0.035)); zug(c, mund, 0.065);
      bei(c, hx, hy, hw, () => {
        fuell(c, tuete, lauf(c, -0.3, 0, 0.3, 0, "#ffd07a", "#f09a35", "#b9601a"));
        drin(c, tuete, () => zug(c, P("M-.4 -.18L0 .2M-.26 -.42L.3 .14M.4 -.18L0 .2M.26 -.42L-.3 .14"), 0.045, "#a04f16")); zug(c, tuete);
      });
      // Schweisstropfen rinnt an der Schlaefe ueber die Kugel
      const q = 0.09 * weich(0.05, 0.25, u) * (1 - weich(0.72, 0.8, u)); if (q > 0.055) form(c, tropfen(-0.5, -0.12 + 0.34 * u, q), "#a8d8ff", 0.045);
      c.restore();
    } },
];
