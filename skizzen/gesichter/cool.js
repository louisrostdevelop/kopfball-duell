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

const WUERFEL = "M-.54 -.42L-.36 -.61Q-.32 -.66 -.25 -.66L.55 -.66Q.68 -.66 .68 -.53L.68 .25Q.68 .32 .63 .38L.44 .56Q.38 .62 .3 .62L-.55 .62Q-.7 .62 -.7 .47L-.7 -.2Q-.7 -.27 -.65 -.32Z";
const VORN = "M-.55 -.42H.27Q.42 -.42 .42 -.27V.47Q.42 .62 .27 .62H-.55Q-.7 .62 -.7 .47V-.27Q-.7 -.42 -.55 -.42Z";
const FROST = "M-.8 -.5H.5V-.3Q.4 -.18 .32 -.3Q.24 -.36 .16 -.31Q.06 -.24 -.02 -.33Q-.14 -.36 -.22 -.31Q-.34 -.22 -.42 -.31Q-.5 -.36 -.54 -.24Q-.62 -.06 -.8 -.2Z";
const GLAS = s => `M${s * 0.07} -.16L${s * 0.47} -.2Q${s * 0.56} -.2 ${s * 0.55} -.1Q${s * 0.53} .2 ${s * 0.32} .2Q${s * 0.09} .2 ${s * 0.07} -.16Z`;
/** Glanzband wandert schraeg von links nach rechts, u = 0..1 */
const glanz = (c, u, a) => { if (u > 0 && u < 1) { c.save(); c.translate(-1.4 + u * 2.8, 0); fuell(c, P("M.3 -1H.52L-.08 1H-.3ZM.62 -1H.7L.1 1H.02Z"), `rgba(255,255,255,${a})`); c.restore(); } };

/** Spiegelbrille um 0/0, der Buegel laeuft perspektivisch ueber die Seitenflaeche */
function brille(c, u) {
  const g = [P(GLAS(-1)), P(GLAS(1))], steg = P("M-.1 -.09Q0 -.17 .1 -.09"), buegel = P("M.54 -.13L.76 -.33"), alle = [buegel, steg, ...g];
  for (const p of alle) zug(c, p, 0.19); for (const p of alle) zug(c, p, 0.09, "#ffd92e");
  const farbe = lauf(c, 0, -0.2, 0, 0.2, "#7a2ff0", "#ff3f8e", "#ffae2e");
  for (const p of g) { fuell(c, p, farbe); drin(c, p, () => glanz(c, u, 0.9)); }
  fuell(c, P("M-.43 -.12L-.31 -.13L-.39 .05Q-.45 .02 -.43 -.12ZM.18 -.12L.3 -.13L.21 .06Q.16 0 .18 -.12Z"), "rgba(255,255,255,.55)");
}

export const varianten = [
  { idee: "Eiswürfel lupft die Spiegelbrille und zwinkert",
    draw(c, r, t) {
      const u = mod1(t / 2), w = Math.sin(u * TAU), tief = weich(0.36, 0.46, u) * (1 - weich(0.8, 0.88, u)), zwinkert = u > 0.54 && u < 0.76;
      const strahl = Math.max(0, 1 - Math.min(u, 1 - u) / 0.13), gl = mod1(u + 0.12) / 0.42, tr = mod1(u + 0.45), ey = -0.07 - 0.08 * tief;
      c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.rotate(-0.06 + 0.04 * w); c.translate(0.01, 0.02);
      const um = P(WUERFEL), vorn = P(VORN), faellt = weich(0.6, 1, tr), k = Math.max(0.01, weich(0.1, 0.45, tr) * (1 - weich(0.86, 0.94, tr))), tropf = tropfen(-0.4, 0.67 + 0.1 * faellt, 0.08 * k);
      zug(c, tropf, 0.28 * k, "#fff"); rand(c, um); zug(c, tropf, 0.14 * k); fuell(c, um, "#f2fdff");
      drin(c, um, () => {
        fuell(c, P("M.36 -.36L.72 -.72V.4L.3 .7Z"), lauf(c, 0.4, -0.5, 0.7, 0.4, "#5bc0f8", "#1d78d6"));
        zug(c, P("M.6 .02V.24"), 0.05, "rgba(255,255,255,.55)"); zug(c, P("M.37 -.37L.68 -.66"), 0.05);
      });
      form(c, vorn, lauf(c, -0.6, -0.4, 0.3, 0.65, "#c4f3ff", "#7bd6fc", "#3fa9ee"), 0.06);
      drin(c, vorn, () => {
        fuell(c, P(FROST), "#fff"); zug(c, P("M-.62 .5Q-.62 .54 -.56 .54H.24Q.34 .54 .34 .44V.1"), 0.07, "rgba(24,110,200,.35)");
        // Riss und eingeschlossene Luftblasen
        zug(c, P("M-.7 .22L-.58 .27L-.61 .36L-.47 .42"), 0.045, "#fff");
        for (const [x, y, q] of [[0.29, 0.33, 0.055], [0.22, 0.48, 0.04], [0.32, 0.46, 0.025]]) zug(c, oval(x, y - 0.02 * w, q), 0.03, "#eafcff");
      });
      zug(c, vorn); fuell(c, tropf, "#8fdfff");
      auge(c, -0.37, ey, 0.19, 0.12, 0.05);
      if (zwinkert) zug(c, P("M-.08 -.12Q.09 -.4 .26 -.12"), 0.11); else auge(c, 0.09, ey, 0.19, 0.12, 0.05);
      zug(c, P(`M-.38 ${0.4 + 0.05 * tief}Q-.14 ${0.58 + 0.04 * tief} .08 ${0.36 + 0.05 * tief}`), 0.08); zug(c, P(`M.04 ${0.32 + 0.05 * tief}Q.11 ${0.33 + 0.05 * tief} .12 ${0.4 + 0.05 * tief}`), 0.055);
      drin(c, um, () => glanz(c, gl, 0.5));
      bei(c, -0.14, -0.09 + 0.23 * tief, -0.03 + 0.06 * tief, () => { c.scale(0.98, 0.9); brille(c, gl); });
      if (strahl > 0.25) { const s = stern(0.36, -0.25, 0.3 * weich(0, 1, strahl), u * TAU / 2, 8, 0.26); zug(c, s, 0.1); fuell(c, s, "#fff"); }
      c.restore();
    } },
];
