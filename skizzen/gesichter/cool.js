// Laune „Cool“ (Schleife 2 s)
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
const weich = (a, b, u) => { const k = Math.min(1, Math.max(0, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
const mod1 = x => ((x % 1) + 1) % 1;
const bei = (c, x, y, w, fn) => { c.save(); c.translate(x, y); c.rotate(w); fn(); c.restore(); };
const stern = (x, y, s, w = 0, n = 10, tief = 0.52) => { const p = new Path2D(); for (let i = 0; i < n; i++) { const a = w - TAU / 4 + i * TAU / n, q = i % 2 ? s * tief : s; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); return p; };
const tropfen = (x, y, s) => P(`M${x} ${y - s * 1.9}Q${x + s} ${y - s * 0.7} ${x + s} ${y}A${s} ${s} 0 0 1 ${x - s} ${y}Q${x - s} ${y - s * 0.7} ${x} ${y - s * 1.9}Z`);
/** Auge wie bei den Koepfen: weiss, grosse Pupille, zwei Glanzpunkte */
const auge = (c, x, y, s, lx = 0, ly = 0) => {
  const p = oval(x, y, s * 0.88, s), px = x + lx * s, py = y + ly * s;
  form(c, p, "#fff", 0.06); fuell(c, oval(px, py, s * 0.54), INK); fuell(c, oval(px - s * 0.17, py - s * 0.2, s * 0.2), "#fff"); fuell(c, oval(px + s * 0.2, py + s * 0.2, s * 0.1), "#fff");
};

/** Vieleck mit runden Ecken [x, y, Radius] */
const rund = (...e) => { const p = new Path2D(), n = e.length, [a, b] = [e[n - 1], e[0]]; p.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); e.forEach(([x, y, q], i) => p.arcTo(x, y, ...e[(i + 1) % n].slice(0, 2), q)); p.closePath(); return p; };
const WUERFEL = rund([-0.7, -0.44, 0.13], [-0.46, -0.68, 0.16], [0.72, -0.68, 0.3], [0.72, 0.36, 0.17], [0.46, 0.64, 0.17], [-0.7, 0.64, 0.24]);
const VORN = rund([-0.7, -0.44, 0.2], [0.46, -0.44, 0.24], [0.46, 0.64, 0.2], [-0.7, 0.64, 0.24]);
// Frostkappe: laeuft ueber die Oberkante und haengt in Zapfen herunter
const FROST = P("M-.8 -.5H.52V-.02Q.47 .08 .41 -.02Q.4 -.22 .3 -.29Q.2 -.33 0 -.32T-.4 -.31Q-.5 -.29 -.52 -.1Q-.58 .02 -.64 -.1L-.8 -.14Z");
const GLAS = s => P(`M${s * 0.06} -.18L${s * 0.5} -.21Q${s * 0.59} -.2 ${s * 0.57} -.08Q${s * 0.53} .21 ${s * 0.32} .21Q${s * 0.08} .2 ${s * 0.06} -.18Z`);
/** Glanzband wandert schraeg von links nach rechts, u = 0..1 */
const glanz = (c, u, a) => { if (u > 0 && u < 1) { c.save(); c.translate(-1.4 + u * 2.8, 0); fuell(c, P("M.3 -1H.52L-.08 1H-.3ZM.62 -1H.7L.1 1H.02Z"), `rgba(255,255,255,${a})`); c.restore(); } };

/** Spiegelbrille um 0/0 mit Buegel ueber die Seitenflaeche */
function brille(c, u) {
  const g = [GLAS(-1), GLAS(1)], alle = [P("M.54 -.13L.77 -.3"), P("M-.1 -.1Q0 -.17 .1 -.1"), ...g];
  for (const p of alle) zug(c, p, 0.19); for (const p of alle) zug(c, p, 0.09, "#ffd92e");
  const farbe = lauf(c, 0, -0.2, 0, 0.2, "#7a2ff0", "#ff3f8e", "#ffae2e");
  for (const p of g) { fuell(c, p, farbe); drin(c, p, () => glanz(c, u, 0.9)); }
  fuell(c, P("M-.45 -.13L-.33 -.14L-.41 .05Q-.47 .02 -.45 -.13ZM.17 -.13L.29 -.14L.2 .06Q.15 0 .17 -.13Z"), "rgba(255,255,255,.55)");
}

export const varianten = [
  { idee: "Eiswürfel schiebt die Spiegelbrille hoch und zwinkert",
    draw(c, r, t) {
      const u = mod1(t / 2), w = Math.sin(u * TAU), hoch = weich(0.34, 0.44, u) * (1 - weich(0.84, 0.93, u)), zwinkert = u > 0.52 && u < 0.78;
      const strahl = Math.max(0, 1 - Math.min(u, 1 - u) / 0.13), gl = mod1(u + 0.12) / 0.42, tr = mod1(u + 0.45), faellt = weich(0.6, 1, tr);
      const k = weich(0.1, 0.45, tr) * (1 - weich(0.86, 0.94, tr)) + 1e-3, tropf = tropfen(-0.34, 0.69 + 0.1 * faellt, 0.085 * k), m = 0.07 * hoch - 0.03;
      c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.rotate(-0.05 + 0.05 * w - 0.05 * hoch); c.translate(0, 0.02);
      if (k > 0.3) zug(c, tropf, 0.28 * k, "#fff"); rand(c, WUERFEL); if (k > 0.3) zug(c, tropf, 0.14 * k); fuell(c, WUERFEL, "#f4fdff");
      drin(c, WUERFEL, () => {
        fuell(c, P("M.4 -.38L.76 -.74V.4L.36 .74Z"), lauf(c, 0.4, -0.5, 0.7, 0.4, "#5bc0f8", "#1d78d6"));
        zug(c, P("M.61 -.02V.24"), 0.055, "rgba(255,255,255,.6)"); zug(c, P("M.4 -.4L.64 -.62"), 0.05);
      });
      fuell(c, VORN, lauf(c, -0.6, -0.4, 0.3, 0.65, "#d2f7ff", "#86dbfd", "#3fa9ee"));
      drin(c, VORN, () => {
        // Durchs Eis sieht man die hinteren Kanten, dazu Lichtbrechung
        fuell(c, P("M-.7 .64L-.44 .4H.46V.64Z"), "rgba(20,100,200,.25)"); zug(c, P("M-.7 .64L-.44 .4H.46M-.44 .4V-.4"), 0.045, "rgba(255,255,255,.6)");
        fuell(c, P("M.46 .02V.34L.1 .64H-.12Z"), "rgba(255,255,255,.3)"); fuell(c, FROST, "#fff");
      });
      zug(c, VORN); if (k > 0.3) fuell(c, tropf, "#8fdfff");
      auge(c, -0.36, 0.02, 0.2, 0.14, 0);
      if (zwinkert) zug(c, P("M-.06 .06Q.11 -.12 .28 .06M.28 .06L.35 .0"), 0.095); else auge(c, 0.11, 0.02, 0.2, 0.14, 0);
      // Schiefes Grinsen, rechts hochgezogen, mit Zaehnen
      const mund = P(`M-.3 ${0.41 - m / 2}Q0 ${0.46 - m / 2} .27 ${0.31 - m}Q.24 ${0.55 - m / 2} -.02 ${0.55 - m / 2}Q-.2 ${0.54 - m / 2} -.3 ${0.41 - m / 2}Z`);
      form(c, mund, "#fff", 0.07); zug(c, P(`M.22 ${0.27 - m}Q.31 ${0.27 - m} .33 ${0.35 - m}`), 0.065);
      drin(c, WUERFEL, () => glanz(c, gl, 0.45));
      bei(c, -0.12 + 0.03 * hoch, -0.05 - 0.44 * hoch, -0.03 - 0.05 * hoch, () => { c.scale(0.98, 0.95 - 0.1 * hoch); brille(c, gl); });
      if (strahl > 0.25) { const s = stern(0.36, -0.14, 0.3 * weich(0, 1, strahl), u * TAU / 2, 8, 0.26); zug(c, s, 0.1); fuell(c, s, "#fff"); }
      c.restore();
    } },
];
