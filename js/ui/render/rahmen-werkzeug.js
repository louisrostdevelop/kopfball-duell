// Werkzeug für Rahmen (js/inhalte/rahmen/*/bild.js, angeboten über js/inhalte/zeichnen.js). x, y = Mitte, r = Radius des Avatars,
// lw = Strichstärke, t = Zeit (ohne t: Standbild)
import { circ, INK, shade, stroke, TAU } from "./paint.js";

/** Ring zwischen den Radien r0 und r1 als Pfad (zum Füllen und als Maske) */
export function rahmenPfad(ctx, x, y, r0, r1) { ctx.beginPath(); ctx.arc(x, y, r1, 0, TAU); ctx.arc(x, y, r0, TAU, 0, true); ctx.closePath(); }

/** Breiter Metallring mit Fase: Glanzkante oben links, Schatten unten rechts, Rille in der Mitte */
export function rahmenMetallring(ctx, x, y, r0, r1, [a, b, c], lw) {
  const w = r1 - r0;
  circ(ctx, x, y, r1 + lw * 1.7); ctx.fillStyle = "#fff"; ctx.fill();
  circ(ctx, x, y, r1 + lw * 0.5); ctx.fillStyle = INK; ctx.fill();
  const g = ctx.createLinearGradient(x - r1, y - r1, x + r1, y + r1); g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, c);
  rahmenPfad(ctx, x, y, r0, r1); ctx.fillStyle = g; ctx.fill();
  ctx.save(); rahmenPfad(ctx, x, y, r0, r1); ctx.clip();
  ctx.globalAlpha = 0.55; ctx.lineWidth = w * 0.22; ctx.strokeStyle = "#fff";
  ctx.beginPath(); ctx.arc(x, y, r1 - w * 0.22, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  ctx.globalAlpha = 0.3; ctx.strokeStyle = "#000";
  ctx.beginPath(); ctx.arc(x, y, r0 + w * 0.2, Math.PI * 0.05, Math.PI * 0.75); ctx.stroke();
  ctx.globalAlpha = 0.35; ctx.lineWidth = lw * 0.5; ctx.strokeStyle = INK; circ(ctx, x, y, r0 + w * 0.5); ctx.stroke();
  ctx.restore();
  ctx.lineWidth = lw; ctx.strokeStyle = INK; circ(ctx, x, y, r0); ctx.stroke();
}
/** Glanzstreifen, der um den Ring läuft */
export function rahmenGlanzlauf(ctx, x, y, r0, r1, t, speed, alpha = 0.6) {
  if (t === undefined || !ctx.createConicGradient) return;
  const a = (t * speed) % TAU;
  ctx.save(); rahmenPfad(ctx, x, y, r0, r1); ctx.clip(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = alpha;
  const g = ctx.createConicGradient(a, x, y);
  g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.03, "rgba(255,255,255,1)"); g.addColorStop(0.08, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r1, y - r1, r1 * 2, r1 * 2); ctx.restore();
}
/** Rotierende Strahlen hinter dem Rahmen */
export function rahmenStrahlen(ctx, x, y, r0, r1, n, col, t, speed, alpha = 0.5) {
  const rot = (t ?? 0) * speed;
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  for (let k = 0; k < n; k++) { const a = rot + k * TAU / n, d = Math.PI / n * 0.55; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r1, a - d, a + d); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
/** Weiches Leuchten */
export function rahmenLeuchten(ctx, x, y, r0, r1, col, alpha) {
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; circ(ctx, x, y, r1); ctx.fill(); ctx.restore();
}
/** Stern mit pts Zacken; lw 0: ohne Kontur */
export function rahmenStern(ctx, x, y, s, col, lw, pts = 5) {
  ctx.beginPath(); for (let k = 0; k < pts * 2; k++) { const a = -Math.PI / 2 + k * Math.PI / pts, rr = k % 2 ? s * 0.45 : s; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); if (lw) stroke(ctx, lw);
}
/** Funkeln: 4-zackige Lichtsterne, die um den Rahmen kreisen und aufblitzen */
export function rahmenFunkeln(ctx, x, y, R, n, t, col, size) {
  if (t === undefined) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < n; k++) {
    const a = t * 0.4 + k * TAU / n, tw = Math.max(0, Math.sin(t * 3 + k * 2.1)), s = size * tw;
    if (s < 0.5) continue;
    const px = x + Math.cos(a) * R, py = y + Math.sin(a) * R;
    ctx.globalAlpha = tw; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(px, py - s); ctx.quadraticCurveTo(px, py, px + s, py); ctx.quadraticCurveTo(px, py, px, py + s); ctx.quadraticCurveTo(px, py, px - s, py); ctx.quadraticCurveTo(px, py, px, py - s); ctx.fill();
  }
  ctx.restore();
}
/** Facettierter Edelstein */
export function rahmenEdelstein(ctx, x, y, s, col, lw) {
  const pts = [[0, -1], [0.75, -0.45], [0.75, 0.35], [0, 1], [-0.75, 0.35], [-0.75, -0.45]];
  ctx.beginPath(); pts.forEach(([u, v]) => ctx.lineTo(x + u * s, y + v * s)); ctx.closePath();
  ctx.lineWidth = lw * 2.6; ctx.strokeStyle = "#fff"; ctx.stroke();
  const g = ctx.createLinearGradient(x - s, y - s, x + s, y + s); g.addColorStop(0, shade(col, 0.6)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.45));
  ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw);
  ctx.beginPath(); ctx.moveTo(x - 0.75 * s, y - 0.45 * s); ctx.lineTo(x, y - 0.1 * s); ctx.lineTo(x + 0.75 * s, y - 0.45 * s); ctx.moveTo(x, y - 0.1 * s); ctx.lineTo(x, y + s);
  ctx.lineWidth = lw * 0.5; ctx.strokeStyle = "rgba(10,18,48,.5)"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 0.45 * s, y - 0.55 * s); ctx.lineTo(x - 0.15 * s, y - 0.75 * s); ctx.lineWidth = lw * 0.8; ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.stroke();
}
/** Flügel aus Federn links und rechts, Ansatz seitlich oben am Ring; flap: leichtes Schlagen */
export function rahmenFluegel(ctx, x, y, r, size, [a, b, c], lw, flap) {
  // Ansatz außen am Ring, Federn fächern nach außen und oben (die oberste zuerst, die unteren liegen darüber)
  [-1, 1].forEach(s => {
    for (let k = 5; k >= 0; k--) {
      const ang = 0.05 + k * 0.19 + flap, len = size * (0.62 + k * 0.09), fw = size * (0.2 - k * 0.012);
      const bx = x + s * (r + size * 0.08), by = y + r * 0.1 - k * r * 0.07;
      const ex = bx + s * Math.cos(ang) * len, ey = by - Math.sin(ang) * len;
      const dx = ex - bx, dy = ey - by, d = Math.hypot(dx, dy) || 1, nx = -dy / d * fw, ny = dx / d * fw;
      ctx.beginPath(); ctx.moveTo(bx - nx * 0.5, by - ny * 0.5);
      ctx.quadraticCurveTo(bx + dx * 0.55 - nx * 1.1, by + dy * 0.55 - ny * 1.1, ex, ey);
      ctx.quadraticCurveTo(bx + dx * 0.6 + nx * 0.9, by + dy * 0.6 + ny * 0.9, bx + nx * 0.5, by + ny * 0.5); ctx.closePath();
      ctx.lineWidth = lw * 2.4; ctx.strokeStyle = "#fff"; ctx.stroke();
      const g = ctx.createLinearGradient(bx, by, ex, ey); g.addColorStop(0, c); g.addColorStop(0.45, b); g.addColorStop(1, a);
      ctx.fillStyle = g; ctx.fill(); stroke(ctx, lw * 0.8);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + dx * 0.8, by + dy * 0.8); ctx.lineWidth = lw * 0.45; ctx.strokeStyle = "rgba(10,18,48,.35)"; ctx.stroke();
    }
  });
}
/** Flammenkranz: drei Schichten runder Flammenzungen, flackert über t */
export function rahmenFlammen(ctx, x, y, R, h, t, [a, b, c], lw) {
  const P = (ang, rr) => [x + Math.cos(ang) * rr, y + Math.sin(ang) * rr];
  [[1, c, 0], [0.72, b, 1.3], [0.45, a, 2.6]].forEach(([k, col, off], layer) => {
    const n = 14, step = TAU / n;
    ctx.beginPath(); ctx.moveTo(...P(-Math.PI / 2, R));
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + i * step, fl = t === undefined ? 0.6 : (Math.sin(t * (6 + layer) + i * 1.9 + off) + 1) / 2;
      const hh = h * k * (0.55 + 0.45 * fl), sway = t === undefined ? 0 : Math.sin(t * 4 + i) * step * 0.12;
      const tip = P(a0 + step * 0.5 + sway, R + hh);
      ctx.quadraticCurveTo(...P(a0 + step * 0.08, R + hh * 0.75), ...tip);
      ctx.quadraticCurveTo(...P(a0 + step * 0.92, R + hh * 0.75), ...P(a0 + step, R));
    }
    ctx.closePath();
    if (layer === 0) { ctx.lineWidth = lw * 2.6; ctx.strokeStyle = "#fff"; ctx.stroke(); }
    ctx.fillStyle = col; ctx.fill(); if (layer === 0) stroke(ctx, lw);
  });
}

/** Metalle als [hell, mittel, dunkel] */
export const RAHMEN_METALL = {
  bronze: ["#ffc999", "#c47a3f", "#6e3a18"], silver: ["#ffffff", "#c9d2e3", "#6c778c"], gold: ["#fff6b0", "#ffcb2b", "#b87800"],
  platinum: ["#f0ffff", "#9ef0ea", "#2f8f8a"], diamond: ["#eef6ff", "#8cc2ff", "#2a52b8"], legend: ["#f6ecff", "#b98cff", "#5a2fc0"],
};
