// Laune „Müde“ (Schleife 2 s)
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
const setz = (p, x, y, w = 0, h = 1) => { const q = new Path2D(), k = Math.cos(w), s = Math.sin(w); q.addPath(p, new DOMMatrix([k, s, -s * h, k * h, x, y])); return q; };
const stern = (x, y, s, w = 0, n = 10, tief = 0.52) => { const p = new Path2D(); for (let i = 0; i < n; i++) { const a = w - TAU / 4 + i * TAU / n, q = i % 2 ? s * tief : s; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); return p; };
const tropfen = (x, y, s) => P(`M${x} ${y - s * 1.9}Q${x + s} ${y - s * 0.7} ${x + s} ${y}A${s} ${s} 0 0 1 ${x - s} ${y}Q${x - s} ${y - s * 0.7} ${x} ${y - s * 1.9}Z`);

/** Weit offene Sichel: Nase, Lippe und Kinn an der Innenkante, k = Kiefer nach unten */
const mond = k => P(`M.36 -.5C.1 -.84 -.56 -.56 -.56 .08C-.56 .56 -.2 .85 .18 .85C.5 .85 .76 .72 .85 ${0.46 + k}C.7 ${0.58 + k} .5 ${0.6 + k} .41 ${0.52 + k}Q.34 ${0.45 + k} .37 ${0.36 + k}Q.27 ${0.29 + k / 2} .32 .17Q.48 .16 .48 .03Q.46 -.09 .32 -.12Q.28 -.24 .36 -.5Z`);
/** Zipfel faellt nach hinten ueber den Ruecken, so bleibt die Sichel vorne frei */
const muetze = p => P(`M.4 -.36C.4 -.72 .1 -.86 -.2 -.84C-.62 -.8 -.86 -.46 ${-0.8 + p} .06L${-0.66 + p} .06C-.7 -.14 -.6 -.24 -.48 -.2Z`);

/** Schweres, gerades Lid: zu = 0.5 schlaefrig .. 1 geschlossen */
function auge(c, x, y, s, zu) {
  if (zu > 0.8) { zug(c, P(`M${x - s} ${y + s * 0.1}Q${x} ${y + s * 1.15} ${x + s} ${y + s * 0.1}`), 0.085); return; }
  const p = oval(x, y, s * 0.92, s), h = y - s + 2 * s * zu, lid = `M${x - s} ${h}H${x + s}`;
  fuell(c, p, "#fff");
  drin(c, p, () => { fuell(c, oval(x + s * 0.12, y + s * 0.42, s * 0.52), INK); fuell(c, P(`${lid}V${y - 2 * s}H${x - s}Z`), "#ffd27a"); fuell(c, oval(x - s * 0.06, h + s * 0.36, s * 0.17), "#fff"); zug(c, P(lid), 0.075); });
  zug(c, p);
}

export const varianten = [
  { idee: "Mondsichel gähnt riesig, nickt ein, die Schlafblase platzt",
    draw(c, r, t) {
      const u = mod1(t / 2), w = Math.sin(u * TAU), p = 0.03 * w, platzt = u - 0.74;
      const g = 1 - weich(0.26, 0.4, u) + weich(0.8, 0.9, u), zu = 1 - 0.48 * weich(0.74, 0.77, u) * (1 - weich(0.82, 0.88, u));
      c.save(); c.scale(r * 0.97, r * 0.97); c.lineJoin = c.lineCap = "round"; c.rotate(-0.08 * g + 0.06 * weich(0.36, 0.7, u) * (1 - weich(0.76, 0.82, u)));
      const m = mond(0.04 * g), kappe = muetze(p), bund = P("M-.5 -.2Q-.1 -.42 .37 -.34"), st = stern(-0.7 + p, 0.16, 0.17, p * 6);
      const q = 0.2 * weich(0.36, 0.7, u) + 0.01 * Math.sin(u * TAU * 3), blase = u > 0.4 && platzt < 0 && oval(0.47 + q * 0.95, 0.1 - q * 0.35, q);
      zug(c, bund, 0.4, "#fff"); rand(c, m, kappe, st, ...(blase ? [blase] : [])); zug(c, bund, 0.27);
      fuell(c, m, lauf(c, -0.5, -0.5, 0.5, 0.8, "#fffbe0", "#ffe795", "#f4b04f"));
      drin(c, m, () => {
        for (const [x, y, s] of [[-0.34, 0.56, 0.1], [0.46, 0.73, 0.07]]) fuell(c, oval(x, y, s, s * 0.85), "rgba(222,140,50,.45)");
        fuell(c, oval(-0.36, 0.27, 0.12, 0.09), "rgba(255,110,110,.5)");
      });
      zug(c, m);
      // Maul: beim Gaehnen riesig, im Schlaf ein ruhiger Bogen
      if (g > 0.12) { const maul = oval(-0.02, 0.4 + 0.05 * g, 0.09 + 0.14 * g, 0.03 + 0.24 * g); fuell(c, maul, "#6b1740"); drin(c, maul, () => fuell(c, oval(-0.02, 0.46 + 0.22 * g, 0.2, 0.16), "#ff7f9f")); zug(c, maul, 0.07); } else zug(c, P("M-.17 .37Q-.03 .5 .13 .37"), 0.085);
      const ay = 0.02 - 0.05 * g; auge(c, -0.29, ay, 0.16, zu); auge(c, 0.13, ay - 0.02, 0.15, zu);
      form(c, kappe, lauf(c, 0.2, -0.8, -0.8, 0, "#b79bff", "#7d55f5", "#5630cc"));
      fuell(c, stern(0.08, -0.59, 0.12, 0.2), "#ffe14d"); fuell(c, stern(-0.4, -0.5, 0.12, -0.25), "#ffe14d"); zug(c, P("M-.42 -.7Q-.3 -.77 -.17 -.77"), 0.06, "rgba(255,255,255,.75)");
      zug(c, bund, 0.25); zug(c, bund, 0.15, "#fff"); form(c, st, "#ffd62e", 0.06);
      if (blase) { const x = 0.47 + q * 0.95, y = 0.1 - q * 0.35; form(c, blase, "#7fd8ff", 0.065); zug(c, P(`M${x - q * 0.5} ${y}Q${x - q * 0.45} ${y - q * 0.45} ${x} ${y - q * 0.5}`), 0.055, "#fff"); }
      if (platzt >= 0 && platzt < 0.12) for (let i = 0; i < 3; i++) { const a = i * 1.1 - 1.2, d = 0.19 + platzt * 0.7, z = setz(tropfen(0, 0, (i === 1 ? 0.07 : 0.055) * (1 - platzt * 5)), 0.58 + Math.cos(a) * d, 0.04 + Math.sin(a) * d, a - TAU / 4); zug(c, z, 0.08); fuell(c, z, "#a5e8ff"); }
      c.restore();
    } },
];
