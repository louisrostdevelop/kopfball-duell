// Zeichenhilfen für das Ideenbuch: alles aus dem Spiel, was man zum Zeichnen braucht
import { COL, G, GOAL_W, GOAL_H, W, rand } from "/js/content/config.js";
import { drawBall, drawHead, drawWornShoe } from "/js/ui/render/art.js";
import { INK, TAU, circ, shade, stroke } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu, tile } from "/js/ui/render/layers.js";
import { mouthStd, smirk, blob, blobOut, whiteOutside, headClip, capPath } from "/js/ui/render/meme-heads.js";
import { TEILE } from "/js/ui/render/render.js";
export { COL, G, GOAL_W, GOAL_H, W, rand, drawBall, drawHead, drawWornShoe, INK, TAU, circ, shade, stroke, back, blit, box, clamp, ell, eo, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, streu, tile, mouthStd, smirk, blob, blobOut, whiteOutside, headClip, capPath };
export const FT = 330;                 // hintere Feldkante (dort trifft der Boden auf die Kulisse)
export const M = W / 2;                // Feldmitte
/** Boden wie im Spiel: Streifen in Perspektive, Linien, vordere Kante. Alles unter FT wird gefüllt. */
export const boden = (b, R, c1, c2, linien = "rgba(255,255,255,.6)", unten = "#0c1a3a") => { TEILE.pitch(b, R, c1, c2, null); if (linien) TEILE.fieldLines(b, linien, R); TEILE.front(b, R, "", unten, "", true); };
export const { pitch, fieldLines, front } = TEILE;
/** x in der Bodenebene: Ort x (vordere Linie) auf Bildhöhe y; tiefe(y) = Verkleinerung nach hinten */
export const tiefe = y => 1 - 0.18 * (G - y) / (G - FT);
export const at3 = (x, y) => M + (x - M) * tiefe(y);
/** Versetzt, gedreht, skaliert zeichnen */
export const at = (c, x, y, rot, sc, fn, sy = sc) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sc !== 1 || sy !== 1) c.scale(sc, sy); fn(); c.restore(); };
export const mix = (a, b, k) => a + (b - a) * k;
export const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Linie mit dunkler Kontur */
export const rohr = (c, path, w, col) => { c.beginPath(); path(c); strich(c, w + 8, INK); strich(c, w, col); };
export const auge = (c, x, y, r, blick = 0.3) => { shape(c, ell(x, y, r, r * 1.12), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(x + r * blick, y + r * 0.1, r * 0.5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + r * blick + r * 0.18, y - r * 0.1, r * 0.17, 0, TAU); c.fill(); };
export const schatten = (c, x, w, a = 0.3, y = G + 3) => { c.fillStyle = `rgba(0,0,20,${a})`; c.beginPath(); c.ellipse(x, y, w, w * 0.14, 0, 0, TAU); c.fill(); };
// ---------- Toranimationen (wie js/ui/render/goalfx-neu.js) ----------
export const ENDE = 1.6, L = 5;
/** 0,0 = Fuß der Torlinie, x ins Feld, y nach oben negativ, für beide Tore gespiegelt */
export const feld = (c, s, fn) => { c.save(); c.translate(s.dir > 0 ? GOAL_W : W - GOAL_W, G); c.scale(s.dir * s.gr, s.gr); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
export const welt = (s, x, y) => ({ x: (s.dir > 0 ? GOAL_W : W - GOAL_W) + s.dir * x * s.gr, y: G + y * s.gr });
export const aus = (s, d = 0.22) => smooth((s.dur - s.t) / d);
export const einmal = (s, name, t0, fn) => { if (s.t >= t0 && !s[name]) { s[name] = true; fn(); } };
export const staub = (s, a, x, breite, n, col = "rgba(255,255,255,.6)") => { for (let i = 0; i < a.n(n); i++) { const u = rand(-1, 1), p = welt(s, x + u * breite, -8); a.P({ type: "smoke", ...p, vx: u * s.dir * 260, vy: rand(-120, -20), life: rand(0.4, 0.75), size: rand(12, 24), col, drag: 3 }); } };
