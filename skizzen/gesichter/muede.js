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

/** Sichel, nach rechts offen: glatter Innenbogen, nur eine kleine Nase */
const MOND = P("M.66 -.2C.6 -.5 .3 -.62 .04 -.58C-.36 -.52 -.6 -.2 -.58 .18C-.56 .58 -.22 .83 .16 .81C.54 .79 .8 .56 .8 .2C.7 .42 .56 .5 .44 .44C.36 .4 .32 .32 .32 .24C.45 .22 .44 .06 .31 .06C.3 -.1 .44 -.22 .66 -.2Z");
/** Schlafmuetze, der Zipfel steht nach hinten ab; p = Schwung */
const muetze = p => P(`M.5 -.38C.5 -.66 .22 -.86 -.1 -.84C-.46 -.82 -.78 -.72 ${-0.9 - p * 0.3} ${-0.36 + p}L${-0.7 - p * 0.3} ${-0.28 + p}Q-.62 -.46 -.44 -.46L-.44 -.18Z`);

/** Schweres, gerades Lid: zu = 0.5 schlaefrig .. 1 geschlossen */
function auge(c, x, y, s, zu) {
  if (zu > 0.85) { zug(c, P(`M${x - s} ${y + s * 0.1}Q${x} ${y + s * 1.15} ${x + s} ${y + s * 0.1}`), 0.085); return; }
  const p = oval(x, y, s * 0.92, s), h = y - s + 2 * s * zu, lid = `M${x - s} ${h}H${x + s}`;
  fuell(c, p, "#fff");
  drin(c, p, () => { fuell(c, oval(x + s * 0.12, y + s * 0.3 * (zu > 0.3), s * 0.54), INK); if (zu > 0) fuell(c, P(`${lid}V${y - 2 * s}H${x - s}Z`), "#ffd27a"); fuell(c, oval(x - s * 0.06, h + s * 0.42, s * 0.18), "#fff"); if (zu > 0.1) zug(c, P(lid), 0.075); });
  zug(c, p);
}

export const varianten = [
  { idee: "Mondsichel gähnt riesig, nickt ein und schreckt hoch, wenn die Schlafblase platzt",
    draw(c, r, t) {
      const u = mod1(t / 2), wach = weich(0.76, 0.79, u) * (1 - weich(0.86, 0.94, u)), platzt = u - 0.76;
      const g = 1 - weich(0.24, 0.36, u) + weich(0.9, 1, u), nick = weich(0.32, 0.6, u) * (1 - weich(0.76, 0.79, u));
      const p = 0.05 * Math.sin(u * TAU) + 0.07 * nick - 0.14 * wach, q = 0.29 * weich(0.38, 0.72, u) + 0.012 * Math.sin(u * TAU * 4), bx = 0.36 + q * 0.75, by = 0.2 + q * 0.3;
      c.save(); c.scale(r * 0.97, r * 0.97); c.lineJoin = c.lineCap = "round"; c.rotate(-0.12 * g + 0.4 * nick - 0.14 * wach); c.translate(0.06, 0.02 + 0.04 * nick - 0.03 * wach); c.scale(0.94, 0.94);
      const kappe = muetze(p), bund = P("M-.45 -.23Q0 -.42 .5 -.38"), st = stern(-0.84 - p * 0.3, -0.22 + p, 0.16, p * 5);
      zug(c, bund, 0.4, "#fff"); rand(c, MOND, kappe, st); zug(c, bund, 0.27); zug(c, P(`M${-0.6 - p * 0.15} ${-0.3 + p / 2}L-.68 .0`), 0.06, "#fff");
      fuell(c, MOND, lauf(c, -0.5, -0.5, 0.5, 0.8, "#fffbe0", "#ffe795", "#f4b04f"));
      drin(c, MOND, () => {
        for (const [x, y, s] of [[-0.3, 0.6, 0.1], [0.42, 0.66, 0.08]]) fuell(c, oval(x, y, s, s * 0.85), "rgba(222,140,50,.45)");
        fuell(c, oval(-0.42, 0.33, 0.11, 0.08), "rgba(255,110,110,.5)");
      });
      zug(c, MOND);
      // Maul: beim Gaehnen riesig, im Schlaf ein ruhiger Bogen, beim Schreck ein kleines O
      const o = Math.max(g, wach * 0.3);
      if (o > 0.12) { const maul = oval(-0.08, 0.46 + 0.03 * g, 0.08 + 0.13 * o, 0.03 + 0.21 * o); fuell(c, maul, "#6b1740"); drin(c, maul, () => fuell(c, oval(-0.08, 0.52 + 0.2 * g, 0.18, 0.14), "#ff7f9f")); zug(c, maul, 0.07); } else zug(c, P("M-.2 .43Q-.08 .54 .06 .43"), 0.085);
      const zu = 1 - wach, ay = 0.1 - 0.03 * g; auge(c, -0.34, ay, 0.145, zu); auge(c, 0.01, ay - 0.01, 0.145, zu);
      form(c, kappe, lauf(c, 0.2, -0.8, -0.7, -0.1, "#b79bff", "#8a62ff", "#7046ea"));
      fuell(c, stern(0.2, -0.6, 0.11, 0.2), "#ffe14d"); fuell(c, stern(-0.2, -0.5, 0.11, -0.25), "#ffe14d"); zug(c, P("M-.34 -.7Q-.22 -.76 -.08 -.76"), 0.06, "rgba(255,255,255,.75)");
      zug(c, bund, 0.25); zug(c, bund, 0.15, "#fff"); form(c, st, "#ffd62e", 0.06);
      // Schlafblase haengt vor allem an der Nase, hell und durchsichtig
      if (u > 0.4 && platzt < 0) { const b = oval(bx, by, q); fuell(c, b, "rgba(200,241,255,.9)"); zug(c, b, 0.05, "#2f7fc4"); zug(c, P(`M${bx - q * 0.55} ${by}Q${bx - q * 0.5} ${by - q * 0.5} ${bx} ${by - q * 0.55}`), 0.06, "#fff"); }
      if (platzt >= 0 && platzt < 0.12) for (let i = 0; i < 4; i++) { const a = i * 0.8 - 0.9, d = 0.2 + platzt * 1.4, z = setz(tropfen(0, 0, 0.075 * (1 - platzt * 5)), 0.5 + Math.cos(a) * d, 0.16 + Math.sin(a) * d, a - TAU / 4); zug(c, z, 0.05, "#2f7fc4"); fuell(c, z, "#c4f0ff"); }
      c.restore();
    } },
];
