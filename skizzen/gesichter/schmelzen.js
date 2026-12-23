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

/** Kugel, deren Unterkante in Laufnasen [x, Breite, Laenge] ausläuft (von rechts nach links) */
const kugel = (q, nasen) => P(`M${-0.52 - q} .4C-.62 .02 -.48 ${-0.42 - q} 0 ${-0.42 - q}C.48 ${-0.42 - q} .62 .02 ${0.52 + q} .4${nasen.map(([x, b, h]) => `Q${x + b} .44 ${x + b} ${0.44 + h}A${b} ${b} 0 0 1 ${x - b} ${0.44 + h}Q${x - b} .47 ${x - b * 1.5} .47`).join("")}Z`);
const lache = q => P(`M-.5 .42C-.66 .42 -.68 .52 -.76 .53C${-0.88 - q} .56 ${-0.84 - q} .7 -.68 .69C-.54 .68 -.52 .8 -.34 .81C-.16 .82 -.14 .74 0 .75C.14 .76 .16 .85 .32 .83C.46 .81 .42 .72 .56 .72C.7 .73 ${0.82 + q} .7 ${0.82 + q} .58C${0.82 + q} .48 .64 .52 .5 .42Z`);
const TUETE = "M-.33 .02L-.05 -.44Q0 -.5 .05 -.44L.33 .02L.24 -.02L.17 .05L.07 0L-.02 .07L-.11 .01L-.2 .05L-.26 -.01Z";
const REST = "M-.34 -.02Q-.42 .08 -.3 .09Q-.24 .16 -.15 .1Q-.06 .17 .03 .1Q.12 .18 .2 .09Q.38 .12 .34 -.02Z";
const schoko = (c, x, y, w) => bei(c, x, y, w, () => { form(c, P("M-.08 -.05H.08V.05H-.08Z"), "#6b3218", 0.05); zug(c, P("M-.05 -.025H.03"), 0.03, "#b8693a"); });

/** Tapfer zusammengebissene Zaehne, z = Zittern */
function grinsen(c, x, y, z) {
  const p = P(`M${x - 0.27} ${y - 0.1 + z}Q${x} ${y - 0.02 - z} ${x + 0.27} ${y - 0.1 - z}Q${x + 0.3} ${y + 0.13} ${x} ${y + 0.13}Q${x - 0.3} ${y + 0.13} ${x - 0.27} ${y - 0.1 + z}Z`);
  fuell(c, p, "#fff"); drin(c, p, () => zug(c, P(`M${x - 0.3} ${y + 0.035 + z}Q${x} ${y + 0.07} ${x + 0.3} ${y + 0.035 - z}M${x - 0.13} ${y - 0.2}V${y + 0.2}M${x} ${y - 0.2}V${y + 0.2}M${x + 0.13} ${y - 0.2}V${y + 0.2}`), 0.035)); zug(c, p, 0.07);
}

export const varianten = [
  { idee: "Eiskugel zerläuft unter ihrer Waffel und beißt die Zähne zusammen",
    draw(c, r, t) {
      const u = mod1(t / 2 + 0.3), v = mod1(u + 0.5), w = Math.sin(t * TAU / 2), q = 0.015 * w, z = 0.012 * Math.sin(t * TAU * 4);
      const rutscht = weich(0, 0.75, u) * (1 - weich(0.8, 0.92, u)), wachs = k => 0.09 * weich(0, 0.7, k) * (1 - weich(0.75, 1, k)), hx = 0.12 + 0.07 * rutscht, hy = -0.42 + 0.03 * rutscht, hw = 0.24 + 0.2 * rutscht;
      c.save(); c.scale(r * 0.98, r * 0.98); c.lineJoin = c.lineCap = "round"; c.translate(0, 0.01);
      const see = lache(q), k = kugel(q, [[0.39, 0.09, 0.08 + wachs(u)], [-0.03, 0.08, 0.13 + wachs(v) / 2], [-0.37, 0.11, 0.06 + wachs(v)]]), tuete = P(TUETE), rest = P(REST);
      const f = weich(0.05, 0.2, v) * (1 - weich(0.72, 0.8, v)), fall = tropfen(0.56 + 0.16 * weich(0, 0.45, v), -0.14 + 0.98 * v * v, 0.068 * f);
      zug(c, fall, 0.28 * f, "#fff"); zug(c, fall, 0.14 * f); rand(c, see, k, setz(tuete, hx, hy, hw), setz(rest, hx, hy, hw));
      fuell(c, see, "#b9fbf4");
      drin(c, see, () => { c.save(); c.translate(0.05, 0.05); fuell(c, k, "#45c9cc"); c.restore(); zug(c, P("M-.72 .6Q-.66 .57 -.6 .6M.62 .6Q.7 .58 .73 .62M-.3 .74Q-.24 .76 -.18 .75"), 0.055, "#fff"); });
      schoko(c, -0.62, 0.64 + q, 0.3 + w * 0.1); schoko(c, 0.22, 0.76 - q, -0.2 - w * 0.1);
      form(c, k, lauf(c, -0.4, -0.35, 0.45, 0.6, "#c8fff6", "#4fe0d4", "#12a3ad"));
      zug(c, P("M-.46 .3Q-.49 .12 -.45 -.02"), 0.08, "rgba(255,255,255,.9)");
      auge(c, -0.22, 0.07, 0.19, 0.08, -0.1); auge(c, 0.2, 0.07, 0.19, -0.08, -0.1);
      zug(c, P(`M-.42 ${-0.11 + z}Q-.3 -.16 -.2 -.24M.4 ${-0.11 - z}Q.28 -.16 .18 -.23`), 0.075); grinsen(c, -0.01, 0.4, z);
      bei(c, hx, hy, hw, () => {
        form(c, rest, lauf(c, 0, -0.05, 0, 0.2, "#e6fffb", "#7deee4"));
        fuell(c, tuete, lauf(c, -0.3, 0, 0.3, 0, "#ffd07a", "#f09a35", "#b9601a"));
        drin(c, tuete, () => zug(c, P("M-.36 -.1L-.1 .16M-.3 -.3L.16 .16M-.2 -.46L.4 .14M.36 -.1L.1 .16M.3 -.3L-.16 .16M.2 -.46L-.4 .14"), 0.045, "#a04f16")); zug(c, tuete);
      });
      const s = 0.085 * weich(0, 0.2, u) * (1 - weich(0.75, 0.9, u)); if (s > 0.03) form(c, tropfen(-0.5, 0 + 0.24 * u, s), "#8fdcff", 0.05);
      zug(c, fall, 0.12 * f); fuell(c, fall, "#4fe0d4");
      if (v > 0.74) { c.globalAlpha = (1 - v) / 0.26; zug(c, oval(0.67, 0.59, 0.05 + 0.4 * (v - 0.74), 0.02 + 0.15 * (v - 0.74)), 0.04, "#fff"); }
      c.restore();
    } },
];
