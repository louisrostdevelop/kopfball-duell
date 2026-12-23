// Werkzeug für Köpfe (js/inhalte/koepfe/<id>/bild.js, über js/inhalte/zeichnen.js) und der Aufbau, den alle Köpfe teilen:
// Hinterkopf (back) -> Sticker-Rand -> Haut -> Gesicht (face) -> Vorderteil (front). Das Gesicht wird beschrieben statt
// gezeichnet; eigene Augen, Brauen und Münder machen den Witz vieler Köpfe aus.
import { INK, TAU, circ, shade, stroke } from "./paint.js";
import { box } from "./layers.js";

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
// o: { dir, look (Winkel), mood: "" | happy | sad | angry, blink, effort, frozen, t }
/** Kopf nach einer Stilbeschreibung S = { back, face, front }; c: Daten des Kopfs (skin, hair, acc) */
export function drawStyledHead(ctx, c, S, x, y, r, o = {}) {
  const dir = o.dir || 1, lw = Math.max(2, r * 0.085);
  ctx.save();
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (S.back) S.back(ctx, c, x, y, r, dir, lw, o);
  circ(ctx, x, y, r + lw * 1.4); ctx.fillStyle = "#fff"; ctx.fill();
  circ(ctx, x, y, r); ctx.fillStyle = INK; ctx.fill();
  circ(ctx, x, y, r - lw); ctx.fillStyle = skinGrad(ctx, c, x, y, r); ctx.fill();
  face(ctx, c, S.face || {}, x, y, r, dir, lw, o);
  if (S.front) S.front(ctx, c, x, y, r, dir, lw, o);
  if (o.frozen) {
    ctx.globalAlpha = 0.55; circ(ctx, x, y, r + lw); ctx.fillStyle = "#bdf3ff"; ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = "#fff"; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.55); ctx.lineTo(x - r * 0.2, y - r * 0.75); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Gesicht ----------
// F: { eye: std|side|dot|socket|shades|slim, lid (0..1), eyeY, eyeS, eyeGap, brow: std|heavy|dots|flat|none, browCol,
//      blush (Standard an), under(ctx,…) vor den Augen, mouth(ctx,…) statt Standard-Mund }
function face(ctx, c, F, x, y, r, dir, lw, o) {
  const fx = x + dir * r * 0.14;
  const ey = y - r * 0.02 + (F.eyeY || 0) * r, es = r * 0.22 * (F.eyeS || 1);
  const kind = F.eye || "std";
  const look = o.look ?? (kind === "side" ? (dir > 0 ? Math.PI * 0.92 : Math.PI * 0.08) : (dir > 0 ? 0 : Math.PI));
  const mood = o.mood || (o.effort ? "angry" : "");
  const P = { fx, ey, es, look, mood, gap: r * 0.27 * (F.eyeGap || 1) };
  if (F.under) F.under(ctx, c, x, y, r, dir, lw, o, P);
  if (F.blush !== false) {
    ctx.globalAlpha = 0.35; ctx.fillStyle = F.blushCol || "#ff7a8a";
    circ(ctx, fx - r * 0.42, y + r * 0.28, r * 0.12); ctx.fill(); circ(ctx, fx + r * 0.42, y + r * 0.28, r * 0.12); ctx.fill();
    ctx.globalAlpha = 1;
  }
  eyes(ctx, c, F, kind, r, dir, lw, o, P);
  brows(ctx, c, F, r, lw, P);
  if (F.mouth) F.mouth(ctx, c, x, y, r, dir, lw, o, P);
  else mouthStd(ctx, fx, y + r * 0.42, r, dir, lw, mood, 1);
}

function eyes(ctx, c, F, kind, r, dir, lw, o, P) {
  const { fx, ey, es, look, mood, gap } = P;
  if (kind === "shades" || kind === "slim") return; // Brille zeichnet der Stil selbst
  [-1, 1].forEach(s => {
    const ex = fx + s * gap;
    if (o.blink || mood === "happy") {
      ctx.beginPath();
      if (mood === "happy") ctx.arc(ex, ey + es * 0.3, es * 0.7, Math.PI * 1.1, Math.PI * 1.9);
      else { ctx.moveTo(ex - es * 0.7, ey); ctx.lineTo(ex + es * 0.7, ey); }
      stroke(ctx, lw * 0.9);
      return;
    }
    if (kind === "dot") {
      circ(ctx, ex + Math.cos(look) * es * 0.12, ey + Math.sin(look) * es * 0.1, es * (mood === "sad" ? 0.26 : 0.32)); ctx.fillStyle = INK; ctx.fill();
      return;
    }
    if (kind === "socket") {
      ctx.beginPath(); ctx.ellipse(ex, ey, es * 0.9, es * (mood === "sad" ? 0.45 : 0.62), 0, 0, TAU);
      ctx.fillStyle = shade(c.skin, -0.5); ctx.fill();
      circ(ctx, ex + Math.cos(look) * es * 0.35, ey + Math.sin(look) * es * 0.18, es * 0.17); ctx.fillStyle = mood === "angry" ? "#ff6b4a" : "#eaf2ff"; ctx.fill();
      return;
    }
    ctx.beginPath(); ctx.ellipse(ex, ey, es * 0.82, es, 0, 0, TAU);
    ctx.fillStyle = "#fff"; ctx.fill();
    const reach = kind === "side" ? 0.48 : 0.32;
    const px = ex + Math.cos(look) * es * reach, py = ey + Math.sin(look) * es * 0.38;
    circ(ctx, px, py, es * (mood === "sad" ? 0.38 : 0.46)); ctx.fillStyle = INK; ctx.fill();
    circ(ctx, px - es * 0.15, py - es * 0.18, es * 0.14); ctx.fillStyle = "#fff"; ctx.fill();
    const lid = Math.min(0.75, (F.lid ?? (kind === "side" ? 0.4 : 0)) + (mood === "sad" ? 0.15 : 0) + (mood === "angry" ? 0.1 : 0));
    if (lid > 0) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, es * 0.82, es, 0, 0, TAU); ctx.clip();
      const ly = ey - es + es * 2 * lid;
      ctx.fillStyle = F.lidCol ? F.lidCol(c) : shade(c.skin, -0.08); ctx.fillRect(ex - es, ey - es - 2, es * 2, ly - (ey - es) + 2);
      ctx.beginPath(); ctx.moveTo(ex - es, ly); ctx.lineTo(ex + es, ly); stroke(ctx, lw * 1.1);
      ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(ex, ey, es * 0.82, es, 0, 0, TAU); stroke(ctx, lw * (F.liner ? 1.3 : 0.6));
    if (F.liner) { ctx.beginPath(); ctx.moveTo(ex + s * es * 0.72, ey - es * 0.35); ctx.lineTo(ex + s * es * 1.2, ey - es * 0.75); stroke(ctx, lw * 1.1); }
  });
}

function brows(ctx, c, F, r, lw, P) {
  const { fx, ey, es, mood, gap } = P, kind = F.brow || "std";
  if (kind === "none" || (F.browMoods && !F.browMoods.includes(mood))) return;
  if (kind === "dots") { // Shiba-Punkte
    [-1, 1].forEach(s => {
      const ex = fx + s * gap;
      const dx = mood === "angry" ? -s * es * 0.25 : mood === "sad" ? s * es * 0.15 : 0;
      const dy = mood === "angry" ? es * 0.25 : mood === "sad" ? -es * 0.1 : 0;
      ctx.beginPath(); ctx.ellipse(ex + dx, ey - es * 1.55 + dy, es * 0.36, es * 0.27, 0, 0, TAU);
      ctx.fillStyle = F.browCol ? F.browCol(c) : c.hair; ctx.fill(); stroke(ctx, lw * 0.45);
    });
    return;
  }
  const heavy = kind === "heavy", flat = kind === "flat";
  const tilt = (mood === "angry" ? 0.32 : mood === "sad" ? -0.3 : 0.05) * (flat ? 0.5 : 1);
  const len = flat ? 0.55 : heavy ? 0.85 : 0.75, by0 = ey - es * (heavy ? 1.25 : 1.35);
  ctx.beginPath();
  [-1, 1].forEach(s => {
    const ex = fx + s * gap;
    ctx.moveTo(ex - es * len, by0 + s * tilt * es);
    ctx.lineTo(ex + es * len, by0 - s * tilt * es);
  });
  ctx.strokeStyle = F.browCol ? F.browCol(c) : shade(c.hair, -0.3);
  ctx.lineWidth = lw * (heavy ? 1.9 : flat ? 0.9 : 1.1) * (F.browW || 1); ctx.stroke();
}

export function mouthStd(ctx, mx, my, r, dir, lw, mood, k) {
  ctx.beginPath();
  if (mood === "happy") {
    ctx.moveTo(mx - r * 0.3 * k, my - r * 0.06 * k); ctx.quadraticCurveTo(mx, my + r * 0.42 * k, mx + r * 0.3 * k, my - r * 0.06 * k); ctx.closePath();
    ctx.fillStyle = "#7a1f2b"; ctx.fill(); stroke(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(mx - r * 0.22 * k, my - r * 0.02 * k); ctx.lineTo(mx + r * 0.22 * k, my - r * 0.02 * k); ctx.strokeStyle = "#fff"; ctx.lineWidth = lw * 0.9; ctx.stroke();
  } else if (mood === "sad") {
    ctx.arc(mx, my + r * 0.16 * k, r * 0.18 * k, Math.PI * 1.15, Math.PI * 1.85); stroke(ctx, lw);
  } else if (mood === "angry") {
    ctx.rect(mx - r * 0.2 * k, my - r * 0.06 * k, r * 0.4 * k, r * 0.14 * k); ctx.fillStyle = "#fff"; ctx.fill(); stroke(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(mx, my - r * 0.06 * k); ctx.lineTo(mx, my + r * 0.08 * k); stroke(ctx, lw * 0.5);
  } else {
    ctx.moveTo(mx - r * 0.18 * k, my); ctx.quadraticCurveTo(mx + dir * r * 0.02 * k, my + r * 0.14 * k, mx + r * 0.2 * k, my - r * 0.04 * k); stroke(ctx, lw);
  }
}

// Selbstsicheres Grinsen (Chad, Crypto Bro, Sigma)
export function smirk(ctx, mx, my, r, dir, lw, mood, teeth) {
  if (mood === "sad") { ctx.beginPath(); ctx.moveTo(mx - r * 0.2, my + r * 0.04); ctx.lineTo(mx + r * 0.2, my + r * 0.04); stroke(ctx, lw); return; }
  if (mood === "angry" || (teeth && mood === "happy")) {
    const w = mood === "happy" ? 0.3 : 0.24;
    ctx.beginPath(); ctx.moveTo(mx - r * w, my - r * 0.04); ctx.quadraticCurveTo(mx, my + r * (mood === "happy" ? 0.26 : 0.14), mx + r * w, my - r * 0.04 - dir * r * 0.04); ctx.closePath();
    ctx.fillStyle = "#fff"; ctx.fill(); stroke(ctx, lw * 0.8);
    ctx.beginPath(); ctx.moveTo(mx - r * w * 0.85, my + r * 0.02); ctx.lineTo(mx + r * w * 0.85, my + r * 0.02); stroke(ctx, lw * 0.4);
    return;
  }
  const lift = mood === "happy" ? 0.14 : 0.09;
  ctx.beginPath(); ctx.moveTo(mx - dir * r * 0.22, my + r * 0.03);
  ctx.quadraticCurveTo(mx + dir * r * 0.05, my + r * 0.08, mx + dir * r * 0.24, my - r * lift); stroke(ctx, lw);
  ctx.beginPath(); ctx.moveTo(mx + dir * r * 0.24, my - r * lift); ctx.lineTo(mx + dir * r * 0.28, my - r * (lift - 0.05)); stroke(ctx, lw * 0.7);
}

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
