// Tor: Rahmen und Netz aus dem Stoff der Arena (arena-stoff.js). Nach einem Treffer biegen sich Pfosten und Latte wie
// Gummi, ein heller Streifen läuft vom Eck durch den Rahmen, das Netz legt sich um den Ball. Nur Optik: Lage und Maße
// kommen fertig herein (g, siehe goalGeom in render.js).
import { G } from "../../content/config.js";
import { INK, TAU, shade } from "./paint.js";
import { stoff } from "./arena-stoff.js";
import { brocken } from "./brocken.js";

export const WACKELN = 0.6;   // so lange schwingt der Rahmen, danach steht er wieder genau gerade

/** Punkt auf der Biegelinie von a nach b, deren Mitte um m ausgelenkt ist */
const auf = (a, b, m, k) => (1 - k) ** 2 * a + 2 * (1 - k) * k * ((a + b) / 2 + 2 * m) + k * k * b;

// ---------- Muster auf der Stange: Teile in Richtung der Stange, h halbe Dicke, T Farben, i laufende Nummer ----------
const strich = (c, f, w) => { c.lineWidth = w; c.strokeStyle = f; c.stroke(); };
const punkt = (c, x, y, r, f, rand) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); if (rand) strich(c, INK, rand); };
const MUSTER = {
  band: { ab: 34, alle: 66, mal(c, h, T) {   // Manschette
    c.beginPath(); c.rect(-9, -h - 2.5, 18, h * 2 + 5); c.fillStyle = T.ton; c.fill(); strich(c, INK, 2.8); c.beginPath(); c.moveTo(-5, -h + 1); c.lineTo(5, -h + 1); strich(c, "rgba(255,255,255,.75)", 2.4);
  } },
  schelle: { ab: 24, alle: 46, mal(c, h, T) { c.beginPath(); c.rect(-4.5, -h - 1.5, 9, h * 2 + 3); c.fillStyle = T.ton; c.fill(); strich(c, INK, 2.4); } },
  knoten: { ab: 18, alle: 34, mal(c, h, T, i) {
    c.beginPath(); c.ellipse(0, 0, 4, h + 2.5, 0, 0, TAU); c.fillStyle = T.farbe; c.fill(); strich(c, INK, 2.4);
    if (i % 2) { c.beginPath(); c.moveTo(9, -h + 1); c.lineTo(21, -h + 3); strich(c, T.ton, 2); }
  } },
  zapfen: { ab: 12, alle: 24, mal(c, h, T, i, liegt) {
    c.beginPath(); c.moveTo(-5, -h + 2); c.lineTo(4, h - 3); strich(c, T.ton, 2);
    if (!liegt) return;
    c.beginPath(); c.moveTo(-6, h * liegt); c.lineTo(0, liegt * (h + 11 + (i * 5) % 9)); c.lineTo(6, h * liegt); c.closePath(); c.fillStyle = T.hell; c.fill(); strich(c, INK, 2.2);
  } },
  kreuz: { ab: 10, alle: 19, mal(c, h, T, i) { const s = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(-9, -h * 0.8 * s); c.lineTo(9, h * 0.8 * s); strich(c, T.ton, 2.4); } },
  riss: { ab: 14, alle: 32, mal(c, h, T, i) { const s = i % 2 ? 1 : -1; c.beginPath(); c.moveTo(-12, -3 * s); c.lineTo(-4, 2 * s); c.lineTo(3, -2 * s); c.lineTo(12, 3 * s); strich(c, T.ton, 4.6); strich(c, T.ton2, 2); } },
  warn: { ab: 14, alle: 22, mal(c, h, T) { c.beginPath(); c.moveTo(-3, -h); c.lineTo(5, -h); c.lineTo(1, h); c.lineTo(-7, h); c.closePath(); c.fillStyle = T.ton; c.fill(); } },
  pocken: { ab: 16, alle: 25, mal(c, h, T, i) { const y = i % 2 ? h * 0.8 : -h * 0.8; punkt(c, 0, y, 4.6, T.ton, 2.2); punkt(c, 0, y, 1.6, T.ton2); } },
  nieten: { ab: 12, alle: 22, mal(c, h, T) { punkt(c, 0, 0, 3, T.ton, 1.8); } },
  ringel: { ab: 12, alle: 24, mal(c, h, T) { c.beginPath(); c.moveTo(-8, -h); c.quadraticCurveTo(0, -h, 2, 0); c.quadraticCurveTo(3, h, 11, h); c.lineTo(1, h); c.quadraticCurveTo(-7, h, -8, 0); c.closePath(); c.fillStyle = T.ton; c.fill(); } },
  ranke: { ab: 10, alle: 17, mal(c, h, T, i) {
    const s = i % 2 ? 1 : -1;
    if (i % 3 === 1) { c.beginPath(); c.moveTo(6, -h); c.lineTo(6, h); strich(c, "rgba(40,54,34,.6)", 2.2); }
    c.save(); c.translate(0, s * h * 0.7); c.rotate(s * 0.9); brocken(c, "blatt", 7, i % 3 ? T.ton2 : T.ton, INK, 1.4); c.restore();
  } },
};

/** Stange mit Kontur, Schatten- und Lichtkante; dim: weiter hinten dunkler; o: { muster, bx, by (Auslenkung der Mitte), puls } */
function stange(c, T, x1, y1, x2, y2, w, dim, o = {}) {
  const { bx = 0, by = 0 } = o, l = Math.hypot(x2 - x1, y2 - y1), mx = (x1 + x2) / 2 + bx * 2, my = (y1 + y2) / 2 + by * 2;
  // Lichtkante immer oben oder links
  let nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
  if (ny > 0.05 || (Math.abs(ny) <= 0.05 && nx > 0)) { nx = -nx; ny = -ny; }
  const zug = (f, b, v = 0) => { c.beginPath(); c.moveTo(x1 + nx * v, y1 + ny * v); c.quadraticCurveTo(mx + nx * v, my + ny * v, x2 + nx * v, y2 + ny * v); strich(c, f, b); };
  c.lineCap = c.lineJoin = "round";
  if (T.saum) { c.globalAlpha = 0.55; zug(T.saum, w + 9.5); c.globalAlpha = 1; }
  zug(INK, w + 5.5); zug(shade(T.dunkel, -dim), w); zug(shade(T.farbe, -dim), w * 0.7, w * 0.14); zug(shade(T.hell, -dim), w * 0.2, w * 0.24);
  if (!o.muster) return;
  const h = w / 2, rot = Math.atan2(y2 - y1, x2 - x1), liegt = Math.abs(x2 - x1) > Math.abs(y2 - y1) ? Math.sign(x2 - x1) : 0;
  const an = (s, mal) => { c.save(); c.translate(auf(x1, x2, bx, s / l), auf(y1, y2, by, s / l)); c.rotate(rot); mal(); c.restore(); };
  const M = MUSTER[T.muster];
  for (let s = M.ab, i = 0; s < l - 6; s += M.alle, i++) an(s, () => M.mal(c, h, T, i, liegt));
  // Puls: heller Streifen, der vom Eck aus wandert
  if (o.puls > 0 && o.puls < 1.2) {
    c.beginPath(); let an2 = false;
    for (let k = Math.max(0, o.puls - 0.2); k <= Math.min(1, o.puls); k += 0.05) { c[an2 ? "lineTo" : "moveTo"](auf(x1, x2, bx, k), auf(y1, y2, by, k)); an2 = true; }
    strich(c, "#ffd21f", w * 0.9); strich(c, "#ffffff", w * 0.45);
  }
}

// ---------- Netz ----------
/** Netz über dem Viereck A (oben vorn), B (oben hinten), C (unten hinten), E (unten vorn) als ein Pfad; druck: siehe beule */
function netz(c, A, B, C, E, nx, ny, form, druck) {
  const pt = (u, v) => {
    const ax = A[0] + (B[0] - A[0]) * u, ay = A[1] + (B[1] - A[1]) * u, bx = E[0] + (C[0] - E[0]) * u, by = E[1] + (C[1] - E[1]) * u;
    return beule(ax + (bx - ax) * v, ay + (by - ay) * v, druck);
  };
  const linie = (u0, v0, u1, v1, n) => { for (let i = 0; i <= n; i++) c[i ? "lineTo" : "moveTo"](...pt(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n)); };
  const fein = druck ? 3 : 1;
  c.beginPath();
  if (form === "karo") {
    for (let i = 1; i < nx; i++) linie(i / nx, 0, i / nx, 1, druck ? 24 : 1);
    for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {   // durchhängende Schnur
      const p = pt(i / nx, j / ny), q = pt((i + 1) / nx, j / ny), m = pt((i + 0.5) / nx, j / ny); c.moveTo(...p); c.quadraticCurveTo(m[0], m[1] + 3, q[0], q[1]);
    }
  } else if (form === "wabe") {
    for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) {
      const u0 = (i + (j % 2 ? 0.5 : 0)) / nx; if (u0 > 1) continue;
      linie(u0, (j + 0.25) / ny, u0, Math.min(1, (j + 0.8) / ny), fein);
      if (j < ny - 1) for (const d of [-0.5, 0.5]) { const u = u0 + d / nx; if (u >= 0 && u <= 1) linie(u0, (j + 0.8) / ny, u, (j + 1.25) / ny, fein); }
    }
  } else {
    for (const d of [1, -1]) for (let k = -ny; k <= nx + ny; k++) for (let j = 0; j < ny; j++) {
      const u0 = (k + d * j) / nx, u1 = u0 + d / nx; if (Math.min(u0, u1) >= -1e-9 && Math.max(u0, u1) <= 1 + 1e-9) linie(u0, j / ny, u1, (j + 1) / ny, fein);
    }
  }
}
/** Netzpunkt unter dem Druck des Balls: { x, y Ort, r Halbmesser des Balls, k Stärke, d ins Feld } drückt die Maschen auseinander und nach hinten */
function beule(x, y, druck) {
  if (!druck) return [x, y];
  const dx = x - druck.x, dy = y - druck.y, f = Math.min(1.1, druck.k) * Math.exp(-(dx * dx + dy * dy) / 5200);
  return [x + (dx * 0.6 - druck.d * 52) * f, y + dy * 0.6 * f];
}
function garn(c, N, a, k = 1) { c.lineCap = c.lineJoin = "round"; c.globalAlpha = a * 0.5; strich(c, INK, N[2] * k + 1.8); c.globalAlpha = a; strich(c, N[1], N[2] * k); c.globalAlpha = 1; }

// ---------- Tor ----------
/** So weit gibt der hintere Pfosten in seiner Mitte nach, wenn der Ball ins Netz drückt */
export const pfostenWeicht = druck => (druck ? -druck.d * Math.min(1, druck.k) * 16 : 0);
/** Hinter dem Ball: Rückwand, hinteres Seitennetz, Dach und hinterer Rahmen, etwas dunkler als vorn; der hintere
 *  Pfosten gibt unter dem Druck des Balls nach.
 *  g: Lage, o: { arena, team, wob: Sekunden seit dem Treffer am Rahmen, druck: Ball im Netz oder null, calm } */
export function torHinten(c, g, o) {
  const { tor: T, netz: N } = stoff(o.arena), { gl, xb, by, fGlT, fGlB, fXbT, fXbB } = g, F = { ...T, saum: null };
  netz(c, [xb, by], fXbT, fXbB, [xb, G], 2, 9, N[0], o.druck); garn(c, N, 0.38, 0.7);
  netz(c, fGlT, fXbT, fXbB, fGlB, 5, 9, N[0], o.druck); garn(c, N, 0.62);
  if (o.druck) {   // gespannte Maschen um den Ball
    c.save(); c.beginPath(); c.arc(o.druck.x - o.druck.d * 14, o.druck.y, 66, 0, TAU); c.clip();
    netz(c, fGlT, fXbT, fXbB, fGlB, 5, 9, N[0], o.druck); garn(c, N, Math.min(1, 0.62 + o.druck.k), 1.7); c.restore();
  }
  netz(c, [gl, by], [xb, by], fXbT, fGlT, 5, 3, N[0]); garn(c, N, 0.42, 0.7);
  stange(c, F, ...fXbB, ...fGlB, 5, 0.25); stange(c, F, xb, G, ...fXbB, 5, 0.25); stange(c, F, ...fXbT, ...fXbB, 6, 0.25, { bx: pfostenWeicht(o.druck) });
  stange(c, F, xb, by, ...fXbT, 5, 0.22); stange(c, F, ...fGlT, ...fXbT, 8, 0.18); stange(c, F, ...fGlB, ...fGlT, 9, 0.18);
}
/** Der Ball hinter dem Pfosten: seine helle Kontur scheint durch */
export function ballAmPfosten(c, g, b) {
  if (Math.abs(b.x - g.gl) > b.r + 8 || b.y < g.by) return;
  c.save(); c.beginPath(); c.rect(g.gl - 9, g.by + 8, 18, G - 22 - g.by); c.clip(); c.beginPath(); c.arc(b.x, b.y, b.r - 1, 0, TAU);
  c.fillStyle = "rgba(255,255,255,.35)"; c.fill(); strich(c, INK, 7); strich(c, "#ffffff", 3.6); c.restore();
}
/** Vor dem Ball: Pfosten und Latte an der Torlinie, vorderes Seitennetz (dünn, der Ball bleibt frei) */
export function torVorn(c, g, o) {
  const { tor, netz: N } = stoff(o.arena), T = { ...tor, ton: tor.ton === "team" ? o.team : tor.ton }, { gl, xb, by, fGlT, d } = g;
  const schwingt = o.wob < WACKELN && !o.calm, b = schwingt ? Math.cos(o.wob * 38) * Math.exp(-o.wob * 5) * (1 - o.wob / WACKELN) * 15 : 0, puls = schwingt ? (o.wob - 0.12) / 0.36 : -1;   // erst wenn der Knall kleiner wird
  c.save(); if (o.druck) { c.beginPath(); c.rect(Math.min(gl, xb), by, Math.abs(gl - xb), G - by); c.arc(o.druck.x, o.druck.y, o.druck.r, 0, TAU); c.clip("evenodd"); }
  netz(c, [gl, by], [xb, by], [xb, G], [gl, G], 5, 9, N[0], o.druck); c.lineCap = "round"; c.globalAlpha = 0.28; strich(c, N[1], 1.4); c.restore();
  stange(c, T, xb, by, xb, G, 6, 0.1); stange(c, T, gl, G, xb, G, 5, 0.12); stange(c, T, gl, by, ...fGlT, 9, 0.06);
  stange(c, T, gl, by, xb, by, 12, 0, { muster: true, by: b, puls: puls * 1.4 });
  stange(c, T, gl, by, gl, G, 13, 0, { muster: true, bx: -d * b * 1.2, puls });
  // Sockel und Eckkugel in Teamfarbe
  c.lineJoin = "round"; c.fillStyle = o.team;
  c.beginPath(); c.moveTo(gl - 13, G + 5); c.lineTo(gl - 10, G - 13); c.lineTo(gl + 10, G - 13); c.lineTo(gl + 13, G + 5); c.quadraticCurveTo(gl, G + 10, gl - 13, G + 5); c.closePath(); c.fill(); strich(c, INK, 3);
  punkt(c, gl, by, 9, o.team, 3); punkt(c, gl - 2.5, by - 3, 2.8, "#fff");
}
