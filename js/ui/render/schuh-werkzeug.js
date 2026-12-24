// Werkzeug für Schuhe (js/inhalte/schuhe/*/bild.js, angeboten über js/inhalte/zeichnen.js). Maße in Einheiten des Schuh-Radius
import { layer } from "./layers.js";
import { TAU, stroke } from "./paint.js";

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

// Alle folgenden Hilfen beginnen den Pfad selbst; Formen sind c => … wie box, ell, star, poly (layers.js) oder () => …
/** Verlauf von oben (y0) nach unten (y1) aus gleichmäßig verteilten Farben, mindestens zwei */
export const schuhFarben = (c, y0, y1, ...farben) => schuhVerlauf(c, y0, y1, farben.map((f, i) => [i / (farben.length - 1), f]));
/** Geschlossene Form aus Punkten: erst [x, y], dann je [x, y] Linie, [cx, cy, x, y] Bogen oder [ax, ay, bx, by, x, y] Bézier */
export const schuhForm = (...punkte) => c => {
  c.beginPath();
  for (const p of punkte) { if (p.length === 2) c.lineTo(...p); else if (p.length === 4) c.quadraticCurveTo(...p); else c.bezierCurveTo(...p); }
  c.closePath();
};
/** Mehrere Kreise [x, y, r] als eine Form (Wolke, Schaum, Plüschbund), jeder um plus größer: erst mit plus in INK füllen, dann ohne in Farbe gibt eine gemeinsame Kontur */
export const schuhBallen = (kreise, plus = 0) => c => { c.beginPath(); for (const [x, y, r] of kreise) { c.moveTo(x + r + plus, y); c.arc(x, y, r + plus, 0, TAU); } };
/** Form füllen, innen(c) darauf beschnitten malen, zuletzt die dunkle Kontur darüber */
export function schuhTeilInnen(c, form, fill, lw, innen) {
  c.beginPath(); form(c); c.fillStyle = fill; c.fill();
  c.save(); c.clip(); innen(c); c.restore();
  c.beginPath(); form(c); stroke(c, lw);
}
/** Weißer Rand hinter beweglichen Teilen, die über den Schuh ragen: vor dem Teil selbst zeichnen */
export function schuhRand(c, lw, ...formen) { for (const f of formen) { c.beginPath(); f(c); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); } }
/** Offener Strich in Farbe und Breite; pfad: c => … oder Punkte [[x, y], …] */
export function schuhStrich(c, col, w, pfad) { c.beginPath(); if (typeof pfad === "function") pfad(c); else for (const [x, y] of pfad) c.lineTo(x, y); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
/** Ein geschwungener Strich von (x0, y0) über (cx, cy) nach (x1, y1): Glanz, Naht, Mund */
export const schuhBogen = (c, col, w, x0, y0, cx, cy, x1, y1) => schuhStrich(c, col, w, () => { c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); });
/** Laufspur: fn(a, g, p) an jedem n-ten Fußpunkt (id % n === rest), Ursprung dort; a = Alter 0..1, g = Größe 0..1 (wächst kurz, schrumpft am Ende) */
export function schuhJeder(c, pts, n, rest, fn) {
  for (const p of pts) {
    if (p.id % n !== rest || p.age > 0.5) continue;
    const g = Math.min(1, (p.age + 0.02) / 0.06, (0.5 - p.age) / 0.14) * Math.min(1, p.k); if (g < 0.05) continue;
    c.save(); c.translate(p.x, p.y); c.lineJoin = c.lineCap = "round"; fn(p.age / 0.5, g, p); c.restore();
  }
}
/** Unbewegtes vorgezeichnet (mit blit aufkopieren), so fein wie der Schuh gerade erscheint; in Stufen, damit Wachsen nicht jedes Bild neu malt.
 *  name beginnt mit der id, feld = [x0, y0, x1, y1] */
export function schuhEbene(c, name, lw, [x0, y0, x1, y1], malen) {
  const m = c.getTransform(), fein = 2 ** (Math.ceil(Math.log2(Math.hypot(m.a, m.b)) * 2) / 2), mass = layer("schuh-mass", 0, 0, 1, 1, () => {}).sc;
  return layer(`${name}-${fein}-${lw.toFixed(2)}`, x0, y0, x1, y1, malen, fein / mass);
}
/** Kurzer Auftritt in der Schleife: 0..1 ab Sekunde ab über dauer, sonst 0; wiederholt sich alle takt Sekunden */
export function schuhMoment(t, takt, ab, dauer) { const u = (t % takt - ab) / dauer; return u > 0 && u < 1 ? u : 0; }
