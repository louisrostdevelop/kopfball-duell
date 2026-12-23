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

// Kreisel mit der Spitze bei 0/0: Griff, Kuppel mit Gesicht, breiter Ring, flacher Kegel, Metallspitze
const GRIFF = P("M-.07 -1.16V-1.4C-.27 -1.4 -.27 -1.61 0 -1.61C.27 -1.61 .27 -1.4 .07 -1.4V-1.16Z");
const KUPPEL = P("M-.7 -.42C-.76 -.92 -.48 -1.22 0 -1.22C.48 -1.22 .76 -.92 .7 -.42Z");
const RING = P("M-.72 -.49H.72A.075 .075 0 0 1 .72 -.34H-.72A.075 .075 0 0 1 -.72 -.49Z");
const KEGEL = P("M-.62 -.38H.62C.5 -.22 .28 -.16 .13 -.12H-.13C-.28 -.16 -.5 -.22 -.62 -.38Z");
const SPITZE = P("M-.12 -.14H.12L.03 .03H-.03Z");
const TEILE = [GRIFF, SPITZE, KEGEL, KUPPEL, RING];

/** Spiralauge mit wenigen, dicken Windungen; d = Drehsinn */
function spirale(c, x, y, s, w, d) {
  form(c, oval(x, y, s), "#fff", 0.065); const p = new Path2D();
  for (let i = 0; i <= 22; i++) { const a = d * (i / 22 * 1.4 * TAU + w), q = s * 0.72 * i / 22; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } zug(c, p, s * 0.28);
}

export const varianten = [
  { idee: "Brummkreisel eiert, bis er fast umfällt, Sterne kreisen",
    draw(c, r, t) {
      const w = t * TAU / 2, nei = 0.22 * Math.sin(w + 0.9), sx = -0.6 * Math.sin(nei), by = 0.8;
      c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round";
      // Zwei Sterne: verweilen links und rechts vom Griff, huschen klein daran vorbei
      const sterne = [0, 1].map(i => { const f = w + i * TAU / 2 - 0.2, a = f - 0.38 * Math.sin(2 * f), v = Math.sin(a); return { v, p: stern(sx + 1.35 * Math.sin(nei) + Math.cos(a) * 0.56, -0.57 + v * 0.07, 0.07 + 0.13 * Math.abs(Math.cos(a)), w + i) }; });
      const male = vorn => { for (const s of sterne) if (s.v > 0 === vorn) { zug(c, s.p, 0.2, "#fff"); zug(c, s.p, 0.12); fuell(c, s.p, "#ffd92e"); } };
      fuell(c, oval(sx, by + 0.03, 0.36, 0.07), "rgba(10,18,48,.35)");
      male(false);
      bei(c, sx, by, nei, () => {
        rand(c, ...TEILE);
        form(c, GRIFF, lauf(c, -0.2, 0, 0.2, 0, "#a57bff", "#6a35e0")); form(c, SPITZE, "#dbe6f5"); fuell(c, KEGEL, "#7d45f2");
        // Helle Felder wandern um den Kegel
        drin(c, KEGEL, () => { for (let i = 0; i < 2; i++) { const a = (w * 2 + i * TAU / 4) % (TAU / 2) - TAU / 4, b = Math.min(TAU / 4, a + 0.75), x = Math.sin(a), y = Math.sin(b); fuell(c, P(`M${x * 0.64} -.45H${y * 0.64}L${y * 0.14} -.1H${x * 0.14}Z`), "#c9a6ff"); } });
        zug(c, KEGEL); form(c, KUPPEL, lauf(c, -0.5, -1.1, 0.6, -0.5, "#ff7aa8", "#ff4f86", "#e2336f")); zug(c, P("M-.46 -1.06Q-.36 -1.13 -.22 -1.15"), 0.07, "rgba(255,255,255,.85)");
        form(c, RING, "#fff1cf");
        const x = 0.03 * Math.cos(w); spirale(c, x - 0.29, -0.89, 0.215, w * 2, 1); spirale(c, x + 0.29, -0.89, 0.215, w * 2, -1);
        zug(c, P(`M${x - 0.22} -.59Q${x - 0.11} -.7 ${x} -.6T${x + 0.22} -.61`), 0.08);
      });
      male(true); c.restore();
    } },
];
