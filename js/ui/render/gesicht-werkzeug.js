// Werkzeug für gezeichnete Gesichter (js/inhalte/emojis/*/bild.js, angeboten über js/inhalte/zeichnen.js). Maße in
// Einheiten des Gesichts-Radius (vorher c.scale(r, r)). p ist ein Path2D aus gesichtPfad oder eine Funktion c => …, die den Pfad anlegt.
import { INK, TAU, shade } from "./paint.js";

const malen = (c, p, art) => { if (typeof p === "function") { c.beginPath(); p(c); c[art](); } else c[art](p); };

/** Fertiger Pfad aus SVG-Text ("M0 0L…Z") oder aus einer Form wie ell, box, star oder p => { p.moveTo(…); … }; darf beim Laden stehen (ohne Browser null) */
export function gesichtPfad(form) {
  if (typeof Path2D === "undefined") return null;
  if (typeof form !== "function") return new Path2D(form);
  const p = new Path2D(); form(p); return p;
}
/** Pfad füllen; a: Deckkraft */
export function gesichtFlaeche(c, p, col, a = 1) { const vorher = c.globalAlpha; c.globalAlpha = vorher * a; c.fillStyle = col; malen(c, p, "fill"); c.globalAlpha = vorher; }
/** Pfad nachziehen, w breit */
export function gesichtLinie(c, p, w = 0.06, col = INK) { c.lineWidth = w; c.strokeStyle = col; malen(c, p, "stroke"); }
/** Füllen mit dunkler Kontur: mittig auf dem Rand, mit aussen = true ganz außerhalb der Form (dann in voller Breite w) */
export function gesichtForm(c, p, col, w = 0.06, aussen = false) {
  if (aussen) gesichtLinie(c, p, w * 2);
  gesichtFlaeche(c, p, col);
  if (!aussen) gesichtLinie(c, p, w);
}
/** fn nur innerhalb des Pfads zeichnen (wie inside, auch für Path2D) */
export function gesichtInnen(c, p, fn) { c.save(); malen(c, p, "clip"); fn(); c.restore(); }
/** Weißer Sticker-Rand hinter allen Teilen zusammen, danach die dunkle Außenkontur (tinte = 0: keine); Breiten über den Pfadrand gemessen */
export function gesichtRand(c, teile, weiss = 0.28, tinte = 0.14) {
  for (const p of teile) gesichtLinie(c, p, weiss, "#fff");
  if (tinte) for (const p of teile) gesichtLinie(c, p, tinte);
}
/** Teil mit Licht oben links, Schattensichel unten rechts (um sx, sy versetzt) und Kontur w; muster(c) zeichnet darauf beschnitten */
export function gesichtTeil(c, p, [hell, col, dunkel], muster, sx = 0.05, sy = 0.09, w = 0.08) {
  gesichtFlaeche(c, p, dunkel);
  gesichtInnen(c, p, () => {
    let licht = col;
    if (hell !== col) { licht = c.createRadialGradient(-0.35, -0.45, 0.05, -0.1, -0.1, 1.05); licht.addColorStop(0, hell); licht.addColorStop(0.6, col); }
    c.save(); c.translate(-sx, -sy); gesichtFlaeche(c, p, licht); c.restore();
    if (muster) muster(c);
  });
  gesichtLinie(c, p, w);
}
/** Runder Körper aus einer Farbe (#rrggbb) mit Kontur w außen: Licht und Schattensichel um die Mitte (x, y), R ungefähr sein Radius */
export function gesichtKoerper(c, p, col, w, x, y, R) {
  const g = c.createRadialGradient(x - R * 0.4, y - R * 0.5, R * 0.1, x, y, R * 1.3);
  g.addColorStop(0, shade(col, 0.34)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.16));
  gesichtForm(c, p, g, w, true);
  gesichtInnen(c, p, () => {
    c.beginPath(); c.rect(x - 3, y - 3, 6, 6); c.ellipse(x - R * 0.13, y - R * 0.16, R * 1.03, R * 1.03, 0, 0, TAU);
    c.globalAlpha *= 0.2; c.fillStyle = shade(col, -0.75); c.fill("evenodd");
  });
}
/** Auge: s halbe Höhe, bx und by Blick (Anteil von s), pupille ihr Radius (Anteil von s), glanz2 = zweiter kleiner Glanzpunkt */
export function gesichtAuge(c, x, y, s, bx = 0, by = 0, pupille = 0.52, glanz2 = false) {
  const punkt = (px, py, q, col) => gesichtFlaeche(c, k => k.arc(px, py, q, 0, TAU), col), q = s * pupille, px = x + bx * s, py = y + by * s;
  gesichtForm(c, k => k.ellipse(x, y, s * 0.88, s, 0, 0, TAU), "#fff");
  punkt(px, py, q, INK); punkt(px - q * 0.36, py - q * 0.4, q * 0.38, "#fff");
  if (glanz2) punkt(px + q * 0.37, py + q * 0.37, q * 0.19, "#fff");
}
