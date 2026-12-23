// Werkzeug für Schuhe (js/inhalte/schuhe/*/bild.js, angeboten über js/inhalte/zeichnen.js). Maße in Einheiten des Schuh-Radius
import { stroke } from "./paint.js";

/** Form füllen und mit dunkler Kontur nachziehen; build legt den Pfad an */
export function schuhTeil(ctx, build, fill, w) { build(); ctx.fillStyle = fill; ctx.fill(); stroke(ctx, w); }
/** Einzelne Striche [x0, y0, x1, y1] */
export function schuhLinien(ctx, col, w, segs) { ctx.beginPath(); segs.forEach(([a, b, c, d]) => { ctx.moveTo(a, b); ctx.lineTo(c, d); }); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
/** fn nur innerhalb der Form build zeichnen */
export function schuhMaske(ctx, build, fn) { ctx.save(); build(); ctx.clip(); fn(); ctx.restore(); }
/** Verlauf von oben (y0) nach unten (y1): [[Stelle 0..1, Farbe], …] */
export function schuhVerlauf(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
/** Verlauf von hinten (x0) nach vorn (x1) */
export function schuhVerlaufQuer(ctx, x0, x1, stops) { const g = ctx.createLinearGradient(x0, 0, x1, 0); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
