// Werkzeug für Köpfe (js/inhalte/koepfe/<id>/bild.js, über js/inhalte/zeichnen.js) und der Aufbau, den alle Köpfe teilen:
// Hinterkopf (back) -> Sticker-Rand -> Haut -> Gesicht (face) -> Vorderteil (front). Das Gesicht wird beschrieben statt
// gezeichnet; Augen, Brauen und Mund kommen aus gesicht.js und machen alle Mienen (mienen.js) mit.
import { INK, TAU, circ, shade, stroke } from "./paint.js";
import { box } from "./layers.js";
import { auge, brauen, flaeche, haende, inKopf, lidfarben, linie, mund, oval, svgPfad, zugabe } from "./gesicht.js";
import { grob } from "./mienen.js";

/** Haarkappe: Kreisabschnitt des Kopfs von Winkel from bis to */
export function capPath(ctx, x, y, r, from, to, inset) { ctx.beginPath(); ctx.arc(x, y, r - inset, from, to); ctx.closePath(); }
/** Kleiner Stern mit Kontur (Haarspange, Glitzer) */
export function kopfStern(ctx, x, y, r, col, lw) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = lw * 0.6; ctx.strokeStyle = INK; ctx.stroke();
}
// Form mit optionalem weißem Sticker-Rand (für Teile, die über den Kopf hinausragen)
export function blob(ctx, build, fill, lw, white) {
  build();
  if (white) { ctx.lineWidth = lw * 2.8; ctx.strokeStyle = "#fff"; ctx.stroke(); }
  ctx.fillStyle = fill; ctx.fill(); stroke(ctx, lw);
}
// Weißer Sticker-Rand nur außerhalb des Kopfes (für Haare/Teile, die über den Kopfrand ragen)
export function whiteOutside(ctx, x, y, r, build, lw) {
  ctx.save(); ctx.beginPath(); ctx.rect(x - r * 3, y - r * 3, r * 6, r * 6); ctx.arc(x, y, r, 0, TAU); ctx.clip("evenodd");
  build(); ctx.lineWidth = lw * 2.8; ctx.strokeStyle = "#fff"; ctx.stroke();
  ctx.restore();
}
export function blobOut(ctx, x, y, r, build, fill, lw) {
  whiteOutside(ctx, x, y, r, build, lw);
  build(); ctx.fillStyle = fill; ctx.fill(); stroke(ctx, lw);
}
export function headClip(ctx, x, y, r, lw) { ctx.save(); circ(ctx, x, y, r - lw); ctx.clip(); }
export function skinGrad(ctx, c, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, shade(c.skin, 0.25)); g.addColorStop(0.7, c.skin); g.addColorStop(1, shade(c.skin, -0.22));
  return g;
}
// Kinn, das nahtlos aus dem Kopf wächst: hinten mit Sticker-Rand vorzeichnen, im Gesicht mit derselben Haut übermalen.
// outer() zeichnet nur die Außenkante (Start und Ende auf dem Kopfrand).
export function jawBack(ctx, outer, lw) {
  ctx.beginPath(); outer(); ctx.closePath();
  ctx.lineWidth = lw * 2.8; ctx.strokeStyle = "#fff"; ctx.stroke();
  ctx.fillStyle = INK; ctx.fill();
}
export function jawCover(ctx, c, x, y, r, outer, lw) {
  ctx.beginPath(); outer(); ctx.closePath(); ctx.fillStyle = skinGrad(ctx, c, x, y, r); ctx.fill();
  ctx.beginPath(); outer(); stroke(ctx, lw);
}

// ---------- Kopf ----------
/** Was back, face und front in o bekommen: die Miene als grobe Stimmung ("" | happy | sad | angry), Blick und Lid daraus abgelesen */
const einfach = (o, dir) => ({ ...o, mood: grob(o), look: o.look ?? (o.mimik ? Math.atan2(o.mimik.blick.y, o.mimik.blick.x) : dir > 0 ? 0 : Math.PI), blink: o.blink ?? (o.mimik?.lid ?? o.lid ?? 0) > 0.5 });
const LIDER = new WeakMap();
/** Eigene Mienen eines Gesichts; das ältere lid (0..1) wird zur Ruhelage der Lider */
function mienenVon(F) {
  const lid = F.lid ?? (F.eye === "side" ? 0.4 : 0);
  if (F.mienen || !lid) return F.mienen;
  if (!LIDER.has(F)) LIDER.set(F, { ruhe: { oben: Math.min(0.75, lid) } });
  return LIDER.get(F);
}
/** Kopf nach einer Stilbeschreibung S = { back, face, front }; c: Daten des Kopfs (skin, hair, acc), o wie bei drawHead (art.js) */
export function drawStyledHead(ctx, c, S, x, y, r, o0 = {}) {
  const dir = o0.dir || 1, lw = Math.max(2, r * 0.085), F = S.face || {}, eigene = mienenVon(F), o = einfach(o0, dir);
  if (F.eye === "side" && o0.look === undefined) o0 = { ...o0, look: dir > 0 ? Math.PI * 0.92 : Math.PI * 0.08 };
  ctx.save();
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (o0.mimik) inKopf(ctx, c, x, y, r, o0, eigene, K => haende(K, o0.mimik.haende, true));
  if (S.back) S.back(ctx, c, x, y, r, dir, lw, o);
  circ(ctx, x, y, r + lw * 1.4); ctx.fillStyle = "#fff"; ctx.fill();
  circ(ctx, x, y, r); ctx.fillStyle = INK; ctx.fill();
  circ(ctx, x, y, r - lw); ctx.fillStyle = skinGrad(ctx, c, x, y, r); ctx.fill();
  const P = face(ctx, c, F, x, y, r, dir, lw, o, o0, eigene);
  if (S.front) S.front(ctx, c, x, y, r, dir, lw, o);
  if (o.frozen) {
    ctx.globalAlpha = 0.55; circ(ctx, x, y, r + lw); ctx.fillStyle = "#bdf3ff"; ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = "#fff"; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.55); ctx.lineTo(x - r * 0.2, y - r * 0.75); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  inKopf(ctx, c, x, y, r, o0, eigene, K => zugabe(K, o0, { x: P.gap / r, y: (P.ey - y) / r, rx: P.es * 0.82 / r, ry: P.es / r }));
  ctx.restore();
}

// ---------- Gesicht ----------
// F: { eye: std|side|dot|socket|shades|slim, lid (0..1), eyeY, eyeS, eyeGap, brow: std|heavy|dots|flat|none, browCol,
//      browAb (Brauen erst ab dieser Neigung), liner, blush (Standard an), mienen: eigene Werte (mienen.js),
//      under(ctx,…) vor den Augen, mouth(ctx,…) statt Standard-Mund }
// P für under und mouth: fx, ey, es, gap (Lage der Augen in Bildpunkten), mood (grobe Stimmung), M (weiche Mienenwerte, erst in mouth)
function face(ctx, c, F, x, y, r, dir, lw, o, o0, eigene) {
  const P = { fx: x + dir * r * 0.14, ey: y - r * 0.02 + (F.eyeY || 0) * r, es: r * 0.22 * (F.eyeS || 1), look: o.look, mood: o.mood, gap: r * 0.27 * (F.eyeGap || 1) };
  if (F.under) F.under(ctx, c, x, y, r, dir, lw, o, P);
  if (F.blush !== false) {
    ctx.globalAlpha = 0.35; ctx.fillStyle = F.blushCol || "#ff7a8a";
    circ(ctx, P.fx - r * 0.42, y + r * 0.28, r * 0.12); ctx.fill(); circ(ctx, P.fx + r * 0.42, y + r * 0.28, r * 0.12); ctx.fill();
    ctx.globalAlpha = 1;
  }
  inKopf(ctx, c, x, y, r, o0, eigene, K => {
    P.M = K.M; K.gx = 0.14;
    const u = P.es / r, ey = (P.ey - y) / r, gap = P.gap / r;
    // die Brille bei shades und slim zeichnet der Stil selbst
    if (F.eye !== "shades" && F.eye !== "slim" && !o0.leer) for (const s of [-1, 1]) augeVon(K, F, 0.14 + s * gap, ey, u, s);
    if (F.brow === "none" || Math.abs(K.M.bt) < (F.browAb || 0)) return;
    const col = F.browCol ? F.browCol(c) : F.brow === "dots" ? c.hair : shade(c.hair, -0.3);
    if (F.brow === "dots") for (const s of [-1, 1]) { const p = oval(0.14 + s * (gap - u * 0.22 * K.M.bt), ey - u * (1.55 + 0.2 * K.M.bh), u * 0.36, u * 0.27); flaeche(ctx, p, col); linie(ctx, p, K.w * 0.45); }
    else brauen(K, { x: gap, y: ey - u * 1.5, l: u * (F.brow === "heavy" ? 1.0 : 0.85), h: u * (F.brow === "heavy" ? 0.42 : F.brow === "flat" ? 0.22 : 0.3), col });
  });
  if (o0.leer) return P;
  if (F.mouth) F.mouth(ctx, c, x, y, r, dir, lw, o, P);
  else mouthStd(ctx, P.fx, y + r * 0.42, r, dir, lw, P.M, 1);
  return P;
}
/** Ein Auge der Art F.eye mit Mitte (x, y) und Größe u */
function augeVon(K, F, x, y, u, s) {
  const { c, M, blick } = K, zu = M.oben > 0.84 || M.bogen > 0.52 || M.kneif > 0.52;
  if (F.eye === "dot") flaeche(c, oval(x + blick.x * u * 0.25, y + blick.y * u * 0.2, u * 0.34 * M.pup, u * (M.oben > 0.9 || M.bogen ? 0.08 : 0.36 * M.pup)), INK);
  else if (F.eye === "socket" && !zu) {
    flaeche(c, oval(x, y, u * 0.9, u * 0.62 * (1 - M.oben * 0.5)), shade(K.C.skin, -0.5));
    flaeche(c, oval(x + blick.x * u * 0.4, y + blick.y * u * 0.2, u * 0.17), M.bt > 0.7 ? "#ff6b4a" : "#eaf2ff");
  } else {
    auge(K, { x, y, rx: u * 0.86, ry: u * 1.05, s, ...lidfarben(K.C.skin) });
    if (F.liner && M.bogen < 0.5) linie(c, svgPfad(`M${x + s * u * 0.72} ${y - u * 0.35} L${x + s * u * 1.2} ${y - u * 0.75}`), K.w * 1.1);
  }
}

/**
 * Gemeinsamer Mund um (mx, my) in Bildpunkten. m: weiche Mienenwerte (P.M) oder eine Stimmung als Wort, k: Größe,
 * zahn: Farbe der Zähne, eigene: Mienen für die Stimmung als Wort
 */
export function mouthStd(ctx, mx, my, r, dir, lw, m, k, zahn, eigene) {
  const wort = typeof m !== "object";
  inKopf(ctx, null, mx, my, r, { dir, mood: wort ? m : "" }, eigene, K => mund({ ...K, M: wort ? K.M : m, w: lw / r }, 0, 0.04, { b: 0.25 * k, h: 0.42 * k, unten: 0.42 * k, zahn }));
}
const GRINSEN = { ruhe: { s: 0.5, schief: 0.7, w: 0.95 }, jubel: { s: 0.55, schief: 0.9, o: 0, hoch: 0 }, traurig: { s: 0, w: 0.95 } }, GRINSEN_ZAHN = { ...GRINSEN, jubel: { z: 1, w: 1.6, o: 0.8, hoch: 0.4 } };
/** Selbstsicheres, schiefes Grinsen zur Stimmung mood; teeth: beim Jubel mit Zähnen */
export function smirk(ctx, mx, my, r, dir, lw, mood, teeth) { mouthStd(ctx, mx, my, r, dir, lw, mood, 1, undefined, teeth ? GRINSEN_ZAHN : GRINSEN); }

// ---------- Haare, Schmuck, Zubehör ----------
// Lokales System: Ursprung in der Kopfmitte, vorne = +x, Maße in Vielfachen von r. Die Augen liegen bei y ≈ −0,02 r, die
// Brauen bei ≈ −0,32 r: Haare bleiben darüber.
export function lokal(ctx, x, y, dir, fn) { ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); fn(); ctx.restore(); }
// Pfad aus Befehlen in r-Einheiten: ["M", x, y], ["L", x, y], ["Q", cx, cy, x, y], ["C", …], ["Z"]
export function pfad(ctx, r, cmds) {
  ctx.beginPath();
  for (const [c, ...v] of cmds) {
    const p = v.map(n => n * r);
    if (c === "M") ctx.moveTo(...p); else if (c === "L") ctx.lineTo(...p); else if (c === "Q") ctx.quadraticCurveTo(...p);
    else if (c === "C") ctx.bezierCurveTo(...p); else if (c === "Z") ctx.closePath();
  }
}
// Haarform: Sticker-Rand außerhalb des Kopfes, Füllung (Verlauf von oben hell nach unten), Kontur
export function hair(ctx, r, lw, cmds, col, { white = true, grad = true } = {}) {
  const build = () => pfad(ctx, r, cmds);
  if (white) whiteOutside(ctx, 0, 0, r, build, lw);
  build();
  if (grad) { const g = ctx.createLinearGradient(0, -r * 1.3, 0, r * 0.4); g.addColorStop(0, shade(col, 0.22)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.18)); ctx.fillStyle = g; }
  else ctx.fillStyle = col;
  ctx.fill(); stroke(ctx, lw);
}
// Glanzlinie auf Haaren
export function shine(ctx, r, lw, col, cmds, a = 0.55) {
  pfad(ctx, r, cmds); ctx.strokeStyle = shade(col, a); ctx.lineWidth = lw * 0.55; ctx.stroke();
}
// Band um den Kopf (Stirnband): leicht gewölbt, auf den Kopf beschnitten
export function headband(ctx, r, lw, col, top, h) {
  const edge = (y0) => [["M", -1.1, y0 + 0.06], ["Q", 0.1, y0 - 0.16, 1.1, y0 + 0.08]];
  headClip(ctx, 0, 0, r, lw * 0.5);
  pfad(ctx, r, [...edge(top), ["L", 1.1, top + h + 0.08], ["Q", 0.1, top + h - 0.16, -1.1, top + h + 0.06], ["Z"]]);
  const g = ctx.createLinearGradient(0, r * (top - 0.1), 0, r * (top + h)); g.addColorStop(0, shade(col, 0.25)); g.addColorStop(1, shade(col, -0.12));
  ctx.fillStyle = g; ctx.fill();
  pfad(ctx, r, edge(top)); stroke(ctx, lw * 0.75);
  pfad(ctx, r, edge(top + h)); stroke(ctx, lw * 0.75);
  pfad(ctx, r, edge(top + h * 0.32)); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = lw * 0.5; ctx.stroke();
  ctx.restore();
}
// Glanzpunkt auf runden Teilen; platt: Höhe zur Breite
export function glint(ctx, x, y, s, platt = 0.6) { ctx.beginPath(); ctx.ellipse(x, y, s, s * platt, -0.6, 0, TAU); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fill(); }
// Kette liegt auf dem weißen Sticker-Rand unten am Kopf (Vorderteil, über der Outline)
export function chain(ctx, x, y, r, dir, lw, w, col, links) {
  const cy = y + r * 0.06, cr = r * 1.04;
  ctx.beginPath(); ctx.arc(x, cy, cr, Math.PI * 0.25, Math.PI * 0.75);
  ctx.lineWidth = w + lw * 1.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
  if (links) for (let k = 0; k <= 10; k++) {
    const a = Math.PI * (0.27 + 0.46 * k / 10), px = x + Math.cos(a) * cr, py = cy + Math.sin(a) * cr;
    ctx.beginPath(); ctx.ellipse(px, py, w * 0.42, w * 0.21, a + Math.PI / 2 + (k % 2 ? 0.5 : -0.5), 0, TAU); ctx.strokeStyle = shade(col, -0.35); ctx.lineWidth = lw * 0.45; ctx.stroke();
  }
  return { px: x - dir * r * 0.1, py: cy + cr + w * 0.5 };
}
/** Lockenwickler: Zylinder mit Noppen und einer Haarsträhne darüber */
export function roller(c, x, y, h, w, a, d, lw, [hx, hy, r]) {
  const b = () => { c.beginPath(); box(-w / 2, -h * 0.62, w, h * 1.24, h * 0.4)(c); };
  // Sticker-Rand nur außerhalb des Kopfes
  c.save(); c.beginPath(); c.rect(hx - r * 3, hy - r * 3, r * 6, r * 6); c.arc(hx, hy, r, 0, TAU); c.clip("evenodd");
  c.translate(x, y); c.rotate(a); b(); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); c.restore();
  c.save(); c.translate(x, y); c.rotate(a);
  blob(c, b, d.acc, lw, false);
  c.save(); b(); c.clip();
  c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-w / 2, -h * 0.5, w, h * 0.22);
  c.fillStyle = d.hair; c.fillRect(-w * 0.15, -h, w * 0.3, h * 2); c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-w * 0.15, -h * 0.5, w * 0.3, h * 0.2);
  c.restore();
  c.lineWidth = lw * 0.55; c.strokeStyle = INK; c.beginPath(); c.moveTo(-w * 0.15, -h * 0.6); c.lineTo(-w * 0.15, h * 0.6); c.moveTo(w * 0.15, -h * 0.6); c.lineTo(w * 0.15, h * 0.6); c.stroke();
  b(); stroke(c, lw * 0.9);
  c.restore();
}
