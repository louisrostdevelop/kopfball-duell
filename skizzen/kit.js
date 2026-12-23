// Zeichenhilfen der vorhandenen Szenen (Kopie aus js/ui/render/goalfx-neu.js, nur für die Skizzen exportiert)
import { G, GOAL_W, W, rand } from "/js/content/config.js";
import { drawBall, drawHead } from "/js/ui/render/art.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu, clamp } from "/js/ui/render/layers.js";
import { COL } from "/js/content/config.js";
export { COL, G, GOAL_W, W, rand, drawBall, drawHead, INK, TAU, shade, back, blit, box, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu, clamp };

export const ENDE = 1.6;
export const L = 5;   // Kontur
export const feld = (c, s, fn) => { c.save(); c.translate(s.dir > 0 ? GOAL_W : W - GOAL_W, G); c.scale(s.dir * s.gr, s.gr); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
/** Ort im Feld -> Welt, für Teilchen */
export const welt = (s, x, y) => ({ x: (s.dir > 0 ? GOAL_W : W - GOAL_W) + s.dir * x * s.gr, y: G + y * s.gr });
/** Platz im Feld mit dem größten Abstand zu beiden Spielern; b = halbe Breite der Zeichnung */
export const frei = (s, xs, b) => { const voll = x => s.pos.reduce((n, p) => n + Math.max(0, b + 55 - Math.abs((p - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir - x * s.ende)), 0); return xs.reduce((m, x) => (voll(x) < voll(m) ? x : m)); };
/** 1, kurz vor Schluss weich auf 0 */
export const aus = (s, d = 0.22) => smooth((s.dur - s.t) / d);
export const mix = (a, b, k) => a + (b - a) * k;
export const at = (c, x, y, rot, sc, fn, sy = sc) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sc !== 1 || sy !== 1) c.scale(sc, sy); fn(); c.restore(); };
/** Einmal je Szene, sobald die Zeit t0 erreicht ist */
export const einmal = (s, name, t0, fn) => { if (s.t >= t0 && !s[name]) { s[name] = true; fn(); } };
export const staub = (s, a, x, breite, n, col = "rgba(255,255,255,.6)") => { for (let i = 0; i < a.n(n); i++) { const u = rand(-1, 1), p = welt(s, x + u * breite, -8); a.P({ type: "smoke", ...p, vx: u * s.dir * 260, vy: rand(-120, -20), life: rand(0.4, 0.75), size: rand(12, 24), col, drag: 3 }); } };
export const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Linie mit dunkler Kontur: path zweimal gezogen */
export const rohr = (c, path, w, col) => { c.beginPath(); path(c); strich(c, w + 8, INK); strich(c, w, col); };
export const auge = (c, x, y, r, blick = 0.3) => { shape(c, ell(x, y, r, r * 1.12), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x + r * blick, y + r * 0.1, r * 0.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + r * blick + r * 0.18, y - r * 0.1, r * 0.17, 0, TAU); c.fill(); };

// ---------- Flammen: je Farbe ein Pfad ----------
/** Feuer in der Farbe des Torschützen: links orange, rechts blau */
export const glut = s => (s.i ? ["#1c7dff", "#35d6ff", "#e6fdff"] : ["#ff4a1c", "#ffb01f", "#fff3b0"]);
/** l: Zungen { x, y, w halbe Breite, h Höhe, p Phase } */
export function zungen(c, l, t, farben) {
  const pfad = (kw, kh) => {
    c.beginPath();
    for (const f of l) {
      if (f.h < 6) continue;
      const w = f.w * kw, h = f.h * kh * (1 + 0.1 * Math.sin(t * 13 + f.p)), sw = Math.sin(t * 9 + f.p * 1.7) * f.w * 0.35 * kh, y = f.y || 0;
      c.moveTo(f.x - w, y); c.bezierCurveTo(f.x - w * 1.35, y - h * 0.42, f.x - w * 0.15 + sw, y - h * 0.5, f.x + sw * 1.5, y - h);
      c.bezierCurveTo(f.x + w * 0.35 + sw, y - h * 0.6, f.x + w * 1.35, y - h * 0.42, f.x + w, y); c.quadraticCurveTo(f.x, y + w * 0.4, f.x - w, y);
    }
  };
  pfad(1, 1); strich(c, 11, INK);
  [[1, 1], [0.66, 0.7], [0.34, 0.4]].forEach(([kw, kh], k) => { pfad(kw, kh); c.fillStyle = farben[k]; c.fill(); });
}

