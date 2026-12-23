// Sir Schepper: Ritter mit zu lockerem Visier. Der Federbusch ist in Wahrheit seine eigene Frisur, die oben aus dem Helm wächst.
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, mouthStd } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const C = { skin: "#f6c096", hair: "#e62e4d", acc: "#ffc640" };
const GOLD = "#ffc640", OCKER = "#cb8a22", LEDER = "#7b4323", HOLZ = "#ffd873", CREME = "#fff0d2", ROT = C.hair, DUNKEL = "#141c3a";
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const weich = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const hash = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** Form: Rand weiß (optional), Füllung, Kontur */
function form(c, pfad, col, lw, weiss) {
  c.beginPath(); pfad(c); c.lineJoin = c.lineCap = "round";
  if (weiss) { c.lineWidth = lw * 3.4; c.strokeStyle = "#fff"; c.stroke(); }
  if (col) { c.fillStyle = col; c.fill(); }
  if (lw) stroke(c, lw);
}
const linie = (c, lw, col, ...p) => { c.beginPath(); c.moveTo(p[0], p[1]); if (p.length > 4) c.quadraticCurveTo(p[2], p[3], p[4], p[5]); else c.lineTo(p[2], p[3]); c.lineCap = "round"; c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };

// ---------- Haarbusch (Einheiten: Kopfradius = 1, Blick nach rechts) ----------
// a: Startwinkel (0 = nach oben, plus = nach hinten), b: Krümmung, L: Länge, w: halbe Breite
const WURZEL = [-0.56, -0.8];
const BUSCH = {
  "": { a: 0.02, b: 2.6, L: 1.2, w: 0.27, zack: 0.03, wind: 0.12 },
  happy: { a: -0.12, b: 2.9, L: 1.16, w: 0.275, zack: 0.04, wind: 0.2 },
  sad: { a: 1.05, b: 2.1, L: 1.06, w: 0.17, zack: 0.02, wind: 0.05 },
  angry: { a: 0.2, b: 0.5, L: 0.64, w: 0.36, zack: 0.15, wind: 0.05 },
};
function buschPfad(B, t, x0, y0, m = 1) {
  const n = 10, M = []; let x = x0, y = y0;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = B.a + B.b * s + sin(t * 5 - s * 3.2) * B.wind * s;
    M.push([x, y, a, B.w * m * (0.46 + 1.1 * Math.min(s, 0.6)) * Math.min(1, (1 - s) * 2.4) ** 0.8]);
    x -= sin(a) * B.L * m / n; y -= cos(a) * B.L * m / n;
  }
  const rand = v => M.map(([mx, my, a, w], i) => { const q = w + (i > 1 && i < n ? (i % 2 ? B.zack : -B.zack * 0.5) : 0); return [mx - cos(a) * q * v, my + sin(a) * q * v]; });
  const A = rand(1), Z = rand(-1).reverse(), spitz = B.zack > 0.1;
  const zug = (c, Q) => { if (spitz) return Q.forEach(q => c.lineTo(...q)); for (let i = 1; i < Q.length - 1; i++) c.quadraticCurveTo(...Q[i], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); c.lineTo(...Q[Q.length - 1]); };
  return { M, pfad(c) { c.moveTo(...A[0]); zug(c, A); zug(c, Z); c.closePath(); } };
}
function busch(c, P, lw, weiss, fein) {
  form(c, P.pfad, ROT, lw, weiss); if (weiss) return;
  for (const [q, col, w] of fein ? [[-0.5, "#a81637", 0.09], [0.42, "#ff7d8f", 0.075]] : [[0.3, "#ff7d8f", 0.1]]) {
    c.beginPath(); P.M.forEach(([x, y, a, b], i) => { if (i > 1 && i < 9) c.lineTo(x - cos(a) * -b * -q, y + sin(a) * b * q); });
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
  }
}

// ---------- Helm ----------
const fenster = c => {
  c.moveTo(-0.52, -0.24); c.quadraticCurveTo(-0.5, -0.5, -0.12, -0.56); c.quadraticCurveTo(0.45, -0.6, 0.8, -0.42);
  c.quadraticCurveTo(0.92, 0, 0.8, 0.4); c.quadraticCurveTo(0.62, 0.77, 0.18, 0.79); c.quadraticCurveTo(-0.28, 0.78, -0.47, 0.48); c.quadraticCurveTo(-0.57, 0.1, -0.52, -0.24); c.closePath();
};
const niete = (c, x, y, r, lw) => { circ(c, x, y, r); c.fillStyle = GOLD; c.fill(); stroke(c, lw * 0.6); };
/** Helmschale; loch: Gesichtsfenster offen lassen (false: dunkles Inneres). Einziger Verlauf des Helms. */
function schale(c, lw, fein, loch = true) {
  const g = c.createRadialGradient(-0.4, -0.5, 0.08, 0, 0, 1.1); g.addColorStop(0, "#f4f8ff"); g.addColorStop(0.55, "#b9c8de"); g.addColorStop(1, "#7488a8");
  c.beginPath(); c.arc(0, 0, 1 - lw, 0, TAU); fenster(c); c.fillStyle = g; c.fill("evenodd");
  if (!loch) { c.beginPath(); fenster(c); c.fillStyle = "#2a3350"; c.fill(); }
  if (fein) { // Schattensichel unten hinten, Lichtkante
    c.beginPath(); c.arc(0, 0, 1 - lw, PI * 0.45, PI * 0.98); c.quadraticCurveTo(-0.72, 0.6, -0.14, 0.91); c.closePath(); c.fillStyle = "rgba(38,52,92,.28)"; c.fill();
    linie(c, lw * 0.65, "rgba(255,255,255,.85)", -0.84, -0.02, -0.82, -0.42, -0.6, -0.62);
  }
  // Messingrahmen ums Fenster: Tinte, Gold
  c.beginPath(); fenster(c); if (fein) { c.lineWidth = 0.21; c.strokeStyle = INK; c.stroke(); } c.lineWidth = fein ? 0.21 - lw * 0.9 : 0.12; c.strokeStyle = fein ? GOLD : OCKER; c.stroke();
  if (fein) { // Lederriemen mit Schnalle, hält den Helm hinten am Rahmen
    c.save(); c.beginPath(); c.arc(0, 0, 1 - lw * 0.5, 0, TAU); c.clip(); c.translate(-0.76, 0.33); c.rotate(-0.3);
    form(c, q => q.rect(-0.4, -0.085, 0.62, 0.17), LEDER, lw * 0.6); linie(c, lw * 0.3, "#b9774a", -0.3, -0.035, 0.2, -0.035);
    form(c, q => q.roundRect(-0.085, -0.125, 0.19, 0.25, 0.04), GOLD, lw * 0.6); form(c, q => q.rect(-0.02, -0.05, 0.06, 0.1), LEDER, lw * 0.35); c.restore();
  }
}
// Visier: Schnabel, dreht um die Schraube an der Schläfe. auf: 0 zu, 1 offen. Offen wird es perspektivisch flacher.
// Die Lage gilt nur beim Pfadbauen (Punkte werden sofort umgerechnet), so bleibt die Konturbreite überall gleich.
const DREH = [-0.66, -0.4], WEIT = 0.7;
const inV = (auf, fn) => q => { const a = Math.max(0, auf); q.save(); q.translate(DREH[0] + 0.1 * a, DREH[1] - 0.23 * a); q.rotate(-auf * WEIT); q.scale(1 - 0.16 * a, 1 - 0.47 * a); q.translate(-DREH[0], -DREH[1]); fn(q); q.restore(); };
const visierPfad = c => {
  c.moveTo(-0.72, -0.42); c.quadraticCurveTo(-0.3, -0.66, 0.24, -0.6); c.quadraticCurveTo(0.74, -0.54, 0.94, -0.24); c.quadraticCurveTo(1.08, -0.04, 1.4, 0.13);
  c.lineTo(1.4, 0.22); c.quadraticCurveTo(0.98, 0.4, 0.8, 0.72); c.quadraticCurveTo(0.24, 0.98, -0.3, 0.78); c.quadraticCurveTo(-0.62, 0.42, -0.76, -0.08); c.quadraticCurveTo(-0.84, -0.32, -0.72, -0.42); c.closePath();
};
// Sehschlitz: zu hoch genug für böse Augen, offen nur noch ein schmaler Strich
const schlitz = auf => c => { const h = 0.2 * clamp(auf); c.moveTo(-0.36, -0.28 + h); c.quadraticCurveTo(0.3, -0.4 + h, 0.9, -0.22 + h); c.lineTo(1.0, 0.13); c.quadraticCurveTo(0.35, 0.1, -0.3, 0.2); c.closePath(); };
function visier(c, lw, auf, look, augen, fein) {
  form(c, inV(auf, visierPfad), "#d3deee", lw);
  c.beginPath(); inV(auf, q => { q.moveTo(1.34, 0.21); q.quadraticCurveTo(0.7, 0.36, -0.55, 0.3); q.quadraticCurveTo(-0.46, 0.56, -0.26, 0.72); q.quadraticCurveTo(0.24, 0.9, 0.73, 0.67); q.quadraticCurveTo(0.95, 0.36, 1.34, 0.21); })(c); c.fillStyle = "#9fb1cd"; c.fill();
  c.beginPath(); inV(auf, q => { q.moveTo(-0.5, -0.42); q.quadraticCurveTo(0.2, -0.6, 0.76, -0.36); })(c); c.lineWidth = lw * 0.9; c.strokeStyle = "#fff"; c.stroke();
  form(c, inV(auf, schlitz(auf)), DUNKEL, lw * 0.7);
  if (augen) { // böse Augen im Schlitz: Lider schräg nach innen, rote Brauenkante
    c.save(); c.beginPath(); inV(auf, schlitz(auf))(c); c.clip(); c.translate(0, -auf * 0.3);
    for (const s of [-1, 1]) {
      const ex = 0.26 + s * 0.29;
      c.beginPath(); c.ellipse(ex, -0.02, 0.21, 0.2, 0, 0, TAU); c.fillStyle = "#fff"; c.fill();
      circ(c, ex - s * 0.03 + cos(look) * 0.06, 0.02 + sin(look) * 0.05, 0.085); c.fillStyle = INK; c.fill();
      c.beginPath(); c.moveTo(ex + s * 0.3, -0.3); c.lineTo(ex - s * 0.24, 0.0); c.lineTo(ex - s * 0.24, -0.5); c.lineTo(ex + s * 0.3, -0.5); c.closePath(); c.fillStyle = DUNKEL; c.fill();
      linie(c, 0.075, ROT, ex + s * 0.25, -0.27, ex - s * 0.2, -0.03);
    }
    c.restore(); c.beginPath(); inV(auf, schlitz(auf))(c); stroke(c, lw * 0.7);
  }
  if (fein) { // Atemlöcher: sehen zu wie ein grimmiger Mund aus
    c.beginPath(); inV(auf, q => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const u = i - 1.5, X = 0.34 + u * 0.2, Y = 0.44 + j * 0.17 + u * u * 0.02; q.moveTo(X + 0.05, Y); q.arc(X, Y, 0.05, 0, TAU); } })(c); c.fillStyle = INK; c.fill();
  }
  niete(c, DREH[0], DREH[1], fein ? 0.13 : 0.16, lw);
  if (fein) { const a = 0.5 - auf * WEIT; linie(c, lw * 0.5, INK, DREH[0] - cos(a) * 0.07, DREH[1] - sin(a) * 0.07, DREH[0] + cos(a) * 0.07, DREH[1] + sin(a) * 0.07); }
}
/** Wie weit ist das Visier offen? Neutral rutscht es alle 5 s in drei Rucken zu und schnappt wieder hoch */
export function offen(mood, t) {
  if (mood === "angry") return 0.05 * Math.max(0, sin(t * 9));
  if (mood === "happy") return 1.06 + 0.045 * sin(t * 8);
  if (mood === "sad") return 0.64 + 0.015 * sin(t * 2);   // hängt schwer halb über den Augen
  const u = (t / 5 + 0.1) % 1, ruck = a => weich((u - a) / 0.025);
  if (u < 0.88) return 1 - 0.14 * ruck(0.6) - 0.16 * ruck(0.7) - 0.2 * ruck(0.79);
  const v = (u - 0.88) / 0.12; return 1 - 0.5 * Math.exp(-v * 9) * cos(v * 15);
}

// ---------- Gesicht ----------
function mund(c, _, x, y, r, dir, lw, o, P) {
  const mx = P.fx + dir * r * 0.02, m = P.mood, my = y + r * (m === "sad" ? 0.52 : 0.43), klein = r <= 24;
  if (m !== "sad") for (const s of [-1, 1]) { // zwei getrennte Brauen, die vordere keck hochgezogen
    const ex = P.fx + s * (P.gap + r * 0.015), h = P.ey - P.es * (m === "happy" ? 1.0 : 1.13) - (s === dir ? r * 0.035 : 0), n = m === "angry" ? 0.07 : m === "happy" ? -0.02 : -0.012;
    linie(c, r * (klein ? 0.1 : 0.115), "#b81c3c", ex - s * r * 0.13, h + n * r, ex, h - r * 0.05, ex + s * r * 0.15, h - n * r + r * 0.02);
  }
  if (m === "sad") for (const s of [-1, 1]) { // Lider hängen nach außen
    const ex = P.fx + s * P.gap, e = P.es; c.save(); c.beginPath(); c.ellipse(ex, P.ey, e * 0.82, e, 0, 0, TAU); c.clip();
    form(c, q => { q.moveTo(ex - s * e * 1.2, P.ey - e * 1.15); q.lineTo(ex + s * e * 1.2, P.ey + e * 0.25); q.lineTo(ex + s * e * 1.2, P.ey - e * 2); q.lineTo(ex - s * e * 1.2, P.ey - e * 2); q.closePath(); }, "#e3a679", lw * 0.8); c.restore();
  }
  if (m === "sad") { const z = 0.012 * sin((o.t || 0) * 11) * r; c.beginPath(); c.moveTo(mx - r * 0.2, my + r * 0.15 + z); c.bezierCurveTo(mx - r * 0.14, my - r * 0.07, mx + r * 0.1, my - r * 0.09 - z, mx + r * 0.2, my + r * 0.15 - z); stroke(c, lw); return; }
  if (o.staun) return;   // Staunmund zeichnet die Torreaktion
  if (m === "angry") { mouthStd(c, mx, my, r, dir, lw, m, 1); return; }
  if (m === "happy") {
    const p = q => { q.moveTo(mx - r * 0.36, my - r * 0.14); q.quadraticCurveTo(mx, my - r * 0.06, mx + r * 0.36, my - r * 0.14); q.quadraticCurveTo(mx + r * 0.3, my + r * 0.27, mx, my + r * 0.27); q.quadraticCurveTo(mx - r * 0.3, my + r * 0.27, mx - r * 0.36, my - r * 0.14); q.closePath(); };
    form(c, p, "#6d1830", 0); c.save(); c.clip();
    c.beginPath(); c.ellipse(mx, my + r * 0.27, r * 0.2, r * 0.13, 0, 0, TAU); c.fillStyle = "#ff7f92"; c.fill();
    c.fillStyle = "#fff"; c.fillRect(mx - r * 0.36, my - r * 0.18, r * 0.72, r * 0.17);
    if (!klein) c.fillStyle = "#6d1830", c.fillRect(mx + dir * r * 0.13 - r * 0.05, my - r * 0.18, r * 0.1, r * 0.2);   // Zahnlücke, seitlich
    c.restore(); form(c, p, null, lw * 0.85); return;
  }
  if (klein) { c.beginPath(); c.moveTo(mx - dir * r * 0.27, my + r * 0.02); c.quadraticCurveTo(mx + dir * r * 0.06, my + r * 0.3, mx + dir * r * 0.34, my - r * 0.07); stroke(c, lw * 0.9); return; }   // klein: nur ein breites Grinsen
  // stolzes schiefes Grinsen, ein Zahn blitzt seitlich heraus
  c.beginPath(); c.moveTo(mx - dir * r * 0.22, my); c.quadraticCurveTo(mx + dir * r * 0.05, my + r * 0.2, mx + dir * r * 0.3, my - r * 0.08); stroke(c, lw);
  form(c, q => q.rect(mx + dir * r * 0.15 - r * 0.055, my + r * 0.055, r * 0.11, r * 0.11), "#fff", lw * 0.55);
}
const einheit = (c, x, y, r, dir, fn) => { c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
function tuelle(c, lw) { c.save(); c.translate(WURZEL[0], WURZEL[1]); c.rotate(-0.5); form(c, q => q.roundRect(-0.2, -0.13, 0.4, 0.2, 0.07), GOLD, lw * 0.8); c.restore(); }
/** Dampf: eine Wolke aus einem Pfad (Kontur zuerst, dann Füllung darüber) */
const BALLEN = [[-0.8, 0.12, 0.55], [-0.1, -0.35, 0.72], [0.72, 0.05, 0.6], [0, 0.3, 0.55]];
function wolke(c, x, y, r, a = 1, col = "#fff", w = 0.3) {
  if (r <= 0 || a <= 0) return; const g = c.globalAlpha; c.globalAlpha = g * a; c.beginPath();
  for (const [dx, dy, m] of BALLEN) { c.moveTo(x + (dx + m) * r, y + dy * r); c.arc(x + dx * r, y + dy * r, m * r, 0, TAU); }
  c.lineWidth = r * w * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = col; c.fill(); c.globalAlpha = g;
}
/** Goldene Klapper-Bögen (Klonk), k 0..1 */
function klapper(c, x, y, r, k, seiten = [-2.6, -0.45]) {
  if (k <= 0 || k >= 1) return; c.save(); const f = clamp((1 - k) * 2.5); c.lineCap = "round";
  for (const [w, col] of [[0.17, INK], [0.085, GOLD]]) { c.beginPath(); for (const a of seiten) for (let i = 0; i < 2; i++) { const R = r * (1.3 + k * 0.25 + i * 0.24), h = 0.26 + i * 0.05; c.moveTo(x + cos(a - h) * R, y + sin(a - h) * R); c.arc(x, y, R, a - h, a + h); } c.lineWidth = w * r * f; c.strokeStyle = col; c.stroke(); }
  c.restore();
}

// o zusätzlich: auf (Visier fest vorgeben), wipp (0..1: kurzer Ausschlag bei Landung und Schuss), helm/busch false = weglassen
const lage = (o, m, t) => (o.auf ?? offen(m, t)) - 0.3 * clamp(o.wipp || 0) * (m === "angry" ? -0.5 : 1) - (o.effort && !o.mood ? 0.18 : 0);
const STIL = {
  face: { browCol: () => "#b81c3c", brow: "none", eyeY: 0.07, eyeS: 1.14, eyeGap: 1.05, mouth: mund },
  back(c, _, x, y, r, dir, lw0, o) {
    const lw = lw0 / r, m = o.mood || "", t = o.t || 0, auf = lage(o, m, t);
    einheit(c, x, y, r, dir, () => {
      const P = o.busch !== false && buschPfad(BUSCH[m] || BUSCH[""], t, WURZEL[0], WURZEL[1]);
      if (P) busch(c, P, lw, true);
      if (o.helm !== false) form(c, inV(auf, visierPfad), "#fff", lw, true);
      if (P) busch(c, P, lw, false, r > 24);
    });
  },
  front(c, _, x, y, r, dir, lw0, o) {
    const lw = lw0 / r, m = o.mood || "", t = o.t || 0, auf = lage(o, m, t), look = o.look ?? (dir > 0 ? 0 : PI), fein = r > 24;
    einheit(c, x, y, r, dir, () => {
      if (o.helm === false) { // darunter: plattgedrückte Frisur
        form(c, q => { q.arc(0, 0, 1, PI * 0.93, PI * 1.93); q.quadraticCurveTo(0.7, -0.5, 0.5, -0.62); q.quadraticCurveTo(0.36, -0.46, 0.16, -0.66); q.quadraticCurveTo(0, -0.46, -0.24, -0.64); q.quadraticCurveTo(-0.5, -0.4, -0.62, -0.1); q.quadraticCurveTo(-0.8, 0.1, -0.97, 0.2); q.closePath(); }, ROT, lw);
        c.beginPath(); c.arc(0, 0, 0.8, PI * 1.12, PI * 1.45); c.lineWidth = 0.06; c.strokeStyle = "#ff7d8f"; c.stroke(); return;
      }
      schale(c, lw, fein); tuelle(c, lw);
      if (m === "sad") { const u = (t * 0.6) % 1; form(c, q => { const X = 0.66, Y = 0.28 + u * 0.3, s = 0.085; q.moveTo(X, Y - s * 1.7); q.quadraticCurveTo(X + s * 1.5, Y + s, X, Y + s); q.quadraticCurveTo(X - s * 1.5, Y + s, X, Y - s * 1.7); }, "#7fdcff", lw * 0.55); }
      visier(c, lw, auf, dir > 0 ? look : PI - look, m === "angry" && auf < 0.35 && !o.blink, fein);
      if (m === "angry") for (let i = 0; i < 2; i++) { const u = (t * 0.8 + i * 0.5 + 0.1) % 1; wolke(c, 1.12 + u * 0.1, -0.12 - u * 0.62, (0.1 + u * 0.08) * Math.min(1, u * 7, (1 - u) * 4), 1, "#fff", 0.32); }
    });
  },
};
const KLEIN = { ...STIL, face: { ...STIL.face, eyeS: 1.3, eyeGap: 1.12, eyeY: 0.09, blush: false } };   // unter 48 px: größere Augen, weniger Kleinkram
const trist = S => ({ ...S, face: { ...S.face, eyeY: 0.15, lid: -0.15 } }), STIL_T = trist(STIL), KLEIN_T = trist(KLEIN);   // traurig: Augen tiefer, sie lugen unter dem Visier hervor
function kopf(c, x, y, r, o = {}) { const T = o.mood === "sad"; drawStyledHead(c, C, r > 24 ? (T ? STIL_T : STIL) : T ? KLEIN_T : KLEIN, x, y, r, o); }
/** Leerer Helm für sich (fliegt beim Jubel hoch) */
function helm(c, x, y, r, dir, auf, dreh) {
  c.save(); c.translate(x, y); c.rotate(dreh); const lw = Math.max(2, r * 0.085) / r;
  einheit(c, 0, 0, r, dir, () => {
    form(c, inV(auf, visierPfad), "#fff", lw, true); circ(c, 0, 0, 1 + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, 1); c.fillStyle = INK; c.fill();
    schale(c, lw, true, false); tuelle(c, lw); visier(c, lw, auf, 0, false, true);
  }); c.restore();
}

// ---------- Steckenpferd: Stab = gestreifte Turnierlanze ----------
/** Nur der Stab mit Rad, von x0 bis x1, Mitte y=0 */
function stab(c, x0, x1, lw) {
  const p = q => q.roundRect(x0, -5.5, x1 - x0, 11, 5);
  form(c, p, HOLZ, lw, true); c.beginPath(); for (let x = x0 + 17; x < x1 - 12; x += 24) { c.moveTo(x, 5); c.lineTo(x + 7, 5); c.lineTo(x + 12, -5); c.lineTo(x + 5, -5); } c.fillStyle = ROT; c.fill(); form(c, p, null, lw * 0.85);
  form(c, q => q.arc(x0 + 3, 3, 9.5, 0, TAU), "#c98544", lw, true); circ(c, x0 + 3, 3, 2.8); c.fillStyle = INK; c.fill();
}
/** Pferdekopf; 0,0 = Halsansatz, reicht von x -36 bis 57 und y -70 bis 18; hals: so viel länger nach unten (leicht nach hinten) */
function pferdekopf(c, t, lw = 4.4, hals = 0) {
  const Z = [...(hals ? [[-26, 22, 9]] : []), [-22, 6, 11], [-25, -10, 12], [-23, -27, 12], [-14, -43, 12], [0, -53, 9]];
  form(c, q => { for (const [x, y, r] of Z) { const X = x - 2 + sin(t * 9 + y) * 1.6; q.moveTo(X + r, y); q.arc(X, y, r, 0, TAU); } }, ROT, lw, true);
  c.beginPath(); for (const [x, y, r] of Z) { const X = x - 2 + sin(t * 9 + y) * 1.6; c.moveTo(X + r - 1.5, y); c.arc(X, y, r - 1.5, 0, TAU); } c.fillStyle = ROT; c.fill();
  const p = q => {
    q.moveTo(-18 - hals * 0.3, 17 + hals); q.quadraticCurveTo(-20, -26, -5, -42); q.lineTo(-3, -69); q.quadraticCurveTo(12, -61, 14, -42); q.quadraticCurveTo(33, -32, 49, -16);
    q.quadraticCurveTo(60, -4, 52, 6); q.quadraticCurveTo(42, 14, 27, 5); q.quadraticCurveTo(17, 2, 15 - hals * 0.15, 17 + hals); q.closePath();
  };
  form(c, q => { q.moveTo(8, -44); q.lineTo(17, -67); q.quadraticCurveTo(27, -56, 23, -39); q.closePath(); }, "#c47a35", lw, true);   // hinteres Ohr
  form(c, q => { q.moveTo(35, 4); q.quadraticCurveTo(35, 21, 43, 21); q.quadraticCurveTo(51, 20, 48, 4); q.closePath(); }, "#ff7f92", lw * 0.8, true);
  form(c, p, "#e29a52", lw, true);
  c.beginPath(); c.moveTo(39, -22); c.quadraticCurveTo(33, -8, 37, 7); c.quadraticCurveTo(46, 9, 51, 5); c.quadraticCurveTo(57, -4, 48, -15); c.closePath(); c.fillStyle = CREME; c.fill();
  c.beginPath(); p(c); stroke(c, lw);
  linie(c, 7.5, INK, 32, -27, 26, -12, 30, 5); linie(c, 3.4, GOLD, 32, -27, 26, -12, 30, 5);
  form(c, q => { q.moveTo(-3, -46); q.quadraticCurveTo(8, -58, 20, -44); q.quadraticCurveTo(24, -36, 27, -37); q.quadraticCurveTo(21, -28, 12, -36); q.quadraticCurveTo(2, -32, -3, -46); }, ROT, lw * 0.75);   // Schopf
  form(c, q => { q.moveTo(1, -49); q.lineTo(1, -61); q.quadraticCurveTo(8, -56, 8, -48); q.closePath(); }, "#ffc9a0", 0);
  circ(c, 48, -7, 2.7); c.fillStyle = INK; c.fill();
  circ(c, 14, -20, 8.5); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, 17, -19, 4.6); c.fillStyle = INK; c.fill(); circ(c, 15.5, -21, 1.6); c.fillStyle = "#fff"; c.fill();
}
/** Mini-Helmkappe mit Haarbüschel; 0,0 = Ballmitte, r = Ballradius; los: abgefallen, mit Sehschlitz und Rand */
export function miniHelm(c, r, t, los) {
  c.save(); c.scale(r, r); const P = buschPfad({ a: 0.25, b: 2, L: 0.95, w: 0.2, zack: 0.04, wind: 0.3 }, t, -0.12, -1.3); form(c, P.pfad, ROT, 0.13, true);
  form(c, q => { q.moveTo(-0.7, -0.86); q.quadraticCurveTo(-0.52, -1.46, 0, -1.48); q.quadraticCurveTo(0.52, -1.46, 0.7, -0.86); q.quadraticCurveTo(0, -1.1, -0.7, -0.86); q.closePath(); }, "#c3d0e4", 0.14, true);
  if (los) { form(c, q => { q.moveTo(-0.72, -0.9); q.lineTo(0.72, -0.9); q.quadraticCurveTo(0.8, -0.6, 0.6, -0.36); q.quadraticCurveTo(0, -0.2, -0.6, -0.36); q.quadraticCurveTo(-0.8, -0.6, -0.72, -0.9); q.closePath(); }, "#9fb1cd", 0.14, true); form(c, q => q.roundRect(-0.5, -0.86, 1.0, 0.2, 0.08), INK, 0); linie(c, 0.12, GOLD, -0.52, -0.42, 0, -0.27, 0.52, -0.42); return c.restore(); }
  linie(c, 0.11, "#fff", -0.38, -1.12, -0.26, -1.28, 0, -1.3); c.restore();
}
/** Der Ball auf dem Steckenpferd: Ballmitte 0,0, r 24. Der Pferdekopf schaut über den Ball hinweg; der Ball liegt vorn und ist der Treffer. ein: 0..1 Stab schiebt sich hinten heraus */
export function ballpferd(c, x, y, neig, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(neig); const e = o.ein ?? 1;
  c.save(); c.translate(0, 14); stab(c, mix(-24, -74, e), 38, 3.8); c.translate(21, -25); c.rotate(-0.06 + sin(t * 9) * 0.05); pferdekopf(c, t, 4.6, 14); c.restore();
  circ(c, 0, 0, 30); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, 26.5); c.fillStyle = INK; c.fill(); drawBall(c, "klassik", 0, 0, 24, o.rot ?? 0.3, 1, null, { t });
  if (o.helm !== false) { c.save(); c.rotate(-0.55); miniHelm(c, 24, t); c.restore(); } c.restore();
}
const hufeisen = (c, x, y, s, a, platt = 1) => {
  c.save(); c.translate(x, y); c.scale(1, platt); c.rotate(a); c.beginPath(); c.arc(0, 0, s, PI * 0.72, PI * 2.28); c.lineCap = "round";
  c.lineWidth = s * 0.95; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * 0.52; c.strokeStyle = GOLD; c.stroke(); c.restore();
};
const STAUB = "#f6e3b8";

// ---------- Bahn des Supers: reine Funktion der Zeit ----------
export const LEN = [130, 180, 230, 280, 330], DAU = [0.36, 0.32, 0.28, 0.24, 0.2], HALT = 0.12, GESAMT = 1.9;   // Zeit im Ablauf = k * GESAMT, davon 0,12 s Halt
const TIEF = 610, HOCH = 40, STOCK = 0.22;
/**
 * Ballmitte T Sekunden nach dem Start (nach dem Halt). Sprung = 22 % der Zeit Stocken (6 % Weg), dann der Satz; ab Sprung 6 wie Sprung 5.
 * phase: "stock" | "satz" | "tor"; sprung ab 1, u/v = Anteil im Sprung / im Satz, d = Weg. F: { W, GOAL_W, dir }
 */
export function bahn(T, x0, y0, F = {}) {
  const D = F.dir || 1; let i = 0, d = 0, R = Math.max(0, T);
  while (R >= DAU[Math.min(i, 4)] - 1e-9) { R -= DAU[Math.min(i, 4)]; d += LEN[Math.min(i, 4)]; i++; }
  const u = Math.max(0, R) / DAU[Math.min(i, 4)], v = clamp((u - STOCK) / (1 - STOCK));
  d += LEN[Math.min(i, 4)] * (u < STOCK ? 0.06 * u / STOCK : 0.06 + 0.94 * v);
  const h = TIEF - HOCH * 4 * v * (1 - v), y = y0 + (h - y0) * Math.min(1, Math.max(0, T) / DAU[0]);
  let x = x0 + D * d, phase = u < STOCK ? "stock" : "satz";
  if (F.W) { const netz = D > 0 ? F.W - 48 : 48, linie = D > 0 ? F.W - (F.GOAL_W || 112) : F.GOAL_W || 112; if ((x - linie) * D >= -0.01) phase = "tor"; if ((x - netz) * D > 0) x = netz; }
  return { x, y, phase, sprung: i + 1, u, v, d };
}
/** Neigung des Pferds: stocken = vorn runter, Satz = steigen und landen */
const neigung = b => b.phase === "stock" ? 0.09 * sin(b.u / STOCK * PI) : -0.2 * cos(b.v * PI);
/** Spur: rotes Band auf den Sprungbögen, goldene Hufeisen an jedem Absprung, Staub. k: Deckkraft */
export function spur(c, T, x0, y0, F, k = 1) {
  const D = F.dir || 1, ende = Math.min(T, 1.42); if (T <= 0 || k <= 0) return;
  let z = 0, x = x0; const g = c.globalAlpha;
  const P = []; for (let q = Math.max(0, T - 0.5); q < ende; q += 0.022) P.push(bahn(q, x0, y0, F)); P.push(bahn(ende, x0, y0, F));
  if (P.length > 3) for (const [w, col] of [[24, CREME], [15, ROT]]) { // spitz zulaufend
    c.beginPath(); P.forEach((p, i) => c.lineTo(p.x, p.y + 2 - w * 0.5 * i / P.length)); for (let i = P.length - 1; i >= 0; i--) c.lineTo(P[i].x, P[i].y + 2 + w * 0.5 * i / P.length); c.closePath(); c.globalAlpha = g * k * (w > 16 ? 0.8 : 1); c.fillStyle = col; c.fill();
  }
  for (let i = 0; i < 5 && z <= T; i++) {
    const al = T - z, a = clamp((1.15 - al) * 2.5) * k, s = 11 + i * 2.5, f = clamp(1 - al / 0.42);
    if (a > 0) { c.globalAlpha = g * a; hufeisen(c, x - D * 14, 655, s, PI / 2 - D * PI / 2, 0.62); }
    if (f > 0) for (let j = 0; j < 2; j++) { c.globalAlpha = g * k; wolke(c, x - D * (48 + j * 34 + al * 80), 628 - al * 50 - j * 8, (11 + i * 3) * (1 - j * 0.3) * (0.6 + al), f, STAUB, 0.22); }
    x += D * LEN[i]; z += DAU[i];
  }
  c.globalAlpha = g;
}

/**
 * Preis „hoppeln“: der Blocker sitzt selbst auf dem Steckenpferd. Wird ÜBER einen fertigen Kopf gezeichnet (Mitte x,y, Radius r).
 * t: Uhr in s (ein Hopser je 0,25 s), k: 0..1 Verlauf des Preises, dir: Blick des Blockers. Den Hopser selbst (25 px) macht die Simulation.
 */
export function preis(c, x, y, r, t, k = 0.5, dir = 1) {
  const ein = weich(k / 0.1), aus = weich((k - 0.9) / 0.1), h = (t / 0.25) % 1, hoch = 4 * h * (1 - h), s = r / 54;
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineJoin = c.lineCap = "round";
  // Staub beim Aufkommen
  if (h < 0.6) for (const q of [-1, 1]) wolke(c, q * (34 + h * 40) - 6, 60 - h * 8, 9 * (0.6 + h), 1 - h / 0.6, STAUB, 0.24);
  const m = Math.max(0.01, mix(0.3, 1, ein) * (1 - aus)); c.save();
  c.translate(0, 34); c.rotate(mix(0.12, -0.16, hoch)); c.scale(m, m);
  // Stab nur neben dem Kopf (er sitzt darauf): Kopfkreis aussparen
  c.save(); c.beginPath(); c.rect(-130, -90, 260, 180); c.arc(0, -34 / m, 58 / m, 0, TAU); c.clip("evenodd"); stab(c, -84, 60, 4.4); c.restore();
  c.save(); c.translate(66, 2); c.rotate(-0.08 + 0.14 * hoch); c.scale(0.86, 0.86); pferdekopf(c, t * 1.4, 5);
  c.restore(); linie(c, 7.5, INK, 90, -11, 56, 26, 22, 4); linie(c, 3.4, GOLD, 90, -11, 56, 26, 22, 4);   // Zügel zum Reiter
  c.restore();
  // Der Mini-Helm des Balls fliegt über den Kopf nach hinten und kullert scheppernd davon
  const q = clamp(k / 0.6); if (q < 1) {
    const f = clamp(q / 0.6), px = 62 - 200 * q, py = q < 0.6 ? mix(-24, 48, f) - 4 * f * (1 - f) * 125 : 48 - Math.abs(sin((q - 0.6) * 15.7)) * 16;
    c.save(); c.translate(px, py); const g = clamp((1 - q) * 6); c.scale(g, g); c.rotate(-q * 9); c.translate(0, 26); miniHelm(c, 28, t, true); c.restore();
  }
  c.restore();
}

/** Pfosten, Latte und Netz noch einmal vorn über das Gespann (im Spiel macht das goalFront) */
function torVorn(c, F) {
  const x = F.W - F.GOAL_W, X = F.W - 8, G = F.G, L = F.latte; c.save(); c.lineCap = c.lineJoin = "round";
  c.beginPath(); c.rect(x, L, X - x, G - L); c.clip(); c.beginPath(); for (let i = -9; i < 9; i++) for (const s of [0, 1]) { c.moveTo(x + (i + s * 9) * 13, L); c.lineTo(x + (i + 9 - s * 9) * 13, G); } c.lineWidth = 1.5; c.strokeStyle = "rgba(235,242,255,.4)"; c.stroke(); c.restore();
  for (const [ax, ay, bx, by, w] of [[X, L, X, G, 5], [x, G, X, G, 4], [x, L, X, L, 9], [x, L, x, G, 10]]) { linie(c, w + 3, INK, ax, ay, bx, by); linie(c, w, "#b9c0d2", ax, ay, bx, by); linie(c, w * 0.5, "#e4e7ef", ax - w * 0.12, ay - w * 0.12, bx - w * 0.12, by - w * 0.12); }
}

function gegner(c, x, y, r, dir, look, staun) {
  circ(c, x, y, r + 6); c.fillStyle = "#fff"; c.fill(); circ(c, x, y, r); c.fillStyle = "#b7bfcd"; c.fill(); stroke(c, 5);
  for (const s of [-1, 1]) { const ex = x + dir * 8 + s * 15; circ(c, ex, y - 4, 12); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, ex + cos(look) * 5, y - 4 + sin(look) * 5, 5); c.fillStyle = INK; c.fill(); }
  c.beginPath(); if (staun) { c.ellipse(x + dir * 8, y + 25, 7, 9, 0, 0, TAU); c.fillStyle = "#4a2140"; c.fill(); } else { c.moveTo(x + dir * 8 - 9, y + 23); c.lineTo(x + dir * 8 + 9, y + 23); } stroke(c, 4);
}

export default {
  id: "ritter", name: "Sir Schepper", superName: "Hü-Hott-Ritt", bahn, preis,
  idee: "Tollkühner Ritter, dem ständig das Visier zufällt. Und der stolze Federbusch? Das ist seine eigene Frisur, die oben aus dem Helm wächst.",
  regel: "Der Ball reitet auf einem Steckenpferd (Stab = Turnierlanze) dicht am Boden: Galoppsprünge von 130/180/230/280/330 in 0,36/0,32/0,28/0,24/0,20 s, je 40 hoch. Vor jedem Satz stockt er kurz (22 % der Zeit). Flug 1,4 s, von 360 auf 1650 px/s.",
  abwehr: "Stehen bleiben oder entgegenlaufen; wer zu früh springt, wird unterritten. Preis: du hoppelst selbst auf dem Steckenpferd, 0,25 s je Galoppsprung des Balls (0,25 bis 1,25 s): 70 % Tempo, kein eigener Sprung. Früh hingehen lohnt sich.",
  kopf,

  super(c, k, F) {
    c.save(); if ((F.dir || 1) < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
    const FF = { ...F, dir: 1 }, G = F.G, X0 = 528, Y0 = 596, zeit = k * GESAMT, T = zeit - HALT, b = bahn(T, X0, Y0, FF), tor = clamp((T - 1.4) / 0.36), t = zeit;
    spur(c, T, X0, Y0, FF, 1 - weich(tor * 1.3));
    // Schütze: Visier knallt zu (Klapper-Bögen), klappt nach dem Abritt wieder auf, am Ende Jubel
    const auf = zeit < 0.5 ? 1 - weich(zeit / 0.06) : zeit < 0.75 ? weich((zeit - 0.5) / 0.12) : undefined, jub = tor > 0 ? Math.abs(sin(tor * PI * 1.5)) * 44 : 0;
    kopf(c, 420, G - 54 - jub, 54, { dir: 1, look: 0, mood: zeit < 0.5 ? "angry" : tor > 0 ? "happy" : "", t: 0.6 + t, auf: tor > 0 ? undefined : auf });
    klapper(c, 420, G - 54, 54, zeit / 0.32, [-2.75]);
    // Verteidiger springt zu früh hoch, der Ball reitet unten durch
    const s = clamp((T - 0.92) / 0.6), vy = G - 54 - 165 * 4 * s * (1 - s), vorbei = b.x > 1350;
    gegner(c, 1350, vy, 54, vorbei ? 1 : -1, Math.atan2(b.y - vy, b.x - 1350), s > 0);
    if (!tor) {
      const ein = weich(zeit / HALT), stau = b.phase === "stock" && T > 0 ? sin(b.u / STOCK * PI) : 0;
      c.fillStyle = "rgba(6,30,24,.3)"; c.beginPath(); c.ellipse(b.x, G + 4, 56, 7, 0, 0, TAU); c.fill();
      c.save(); c.translate(b.x, b.y); c.scale(mix(0.7, 1, ein) * (1 + stau * 0.06), mix(0.7, 1, ein) * (1 - stau * 0.06)); ballpferd(c, 0, 0, T <= 0 ? 0 : neigung(b), t * 1.6, { rot: 0.3, ein: weich(T / 0.22) }); c.restore();
    } else { // im Tor: das Pferd steigt und wiehert, Hufeisen klimpern hoch
      const e = weich(tor * 2), n = sin(Math.min(1, tor * 1.6) * PI);
      wolke(c, b.x - 84 - e * 10, G - 8, 17, 1 - tor * 0.5, STAUB, 0.22); wolke(c, b.x + 12, G - 4, 13, 1 - tor * 0.5, STAUB, 0.22);
      for (let i = 0; i < 6; i++) { const a = -PI * (0.42 + i * 0.1), R = 40 + e * (65 + hash(i) * 45); hufeisen(c, b.x - 34 + cos(a) * R, 590 + sin(a) * R + tor * tor * 40, 10, i + tor * 3); }
      ballpferd(c, mix(b.x, F.W - 87, e), mix(b.y, 606, e) - 14 * n, -0.42 * n - 0.1 * e, t * 1.6, { rot: 0.3 });
    }
    if (b.x > F.W - F.GOAL_W - 110) torVorn(c, FF);
    c.restore();
  },

  // Tor: Der Helm fliegt vor Freude hoch, kurz sieht man die Frisur, dann landet er scheppernd verkehrt herum
  torreaktion(c, r0, k, dir) {
    const t = k * 2.4, r = r0 * 0.9;
    c.save(); c.scale(dir, 1); c.translate(0, r0 * 0.12);
    if (k < 0.2 || k > 0.88) {
      const u = k < 0.2 ? k / 0.2 : (k - 0.88) / 0.12, h = k < 0.2 ? sin(u * PI * 0.5) * r * 0.35 : 0;
      kopf(c, 0, -h, r, { dir: 1, look: 0, mood: "happy", t, auf: k > 0.88 ? mix(0, 1.1, weich(u * 1.6)) : undefined }); if (k < 0.2) klapper(c, 0, -h, r, u); c.restore(); return;
    }
    const fl = clamp((k - 0.2) / 0.42), da = k > 0.62, wack = da ? sin((k - 0.62) * 50) * 0.1 * clamp((0.85 - k) * 5) : 0, stau = da ? 0.1 * Math.exp(-(k - 0.62) * 25) : 0;
    const y = -r * 0.35 * (1 - clamp(fl * 2)), hy = mix(-r * 0.35, -r * 1.1, fl) - 4 * fl * (1 - fl) * r * 1.45;
    c.translate(0, r * stau); c.scale(1 + stau, 1 - stau);
    if (da) { straehne(c, r, [-0.66, -0.36], 0.95, 1.5, 1.2, t); straehne(c, r, [0.68, -0.36], -0.95, -1.5, 1.0, t); }   // Schopf quillt links und rechts unter dem Helm hervor
    kopf(c, 0, y, r, { dir: 1, look: -PI / 2, mood: !da && fl > 0.1 && fl < 0.8 ? "" : "happy", t, helm: false, busch: !da, staun: !da && fl > 0.1 && fl < 0.8 });
    if (fl > 0.1 && fl < 0.8) form(c, q => q.ellipse(r * 0.16, y + r * 0.46, r * 0.15, r * 0.19, 0, 0, TAU), "#6d1830", r * 0.07);
    helm(c, sin(fl * PI) * r * 0.5, hy, r * (da ? 1.04 : 1 - 0.36 * sin(fl * PI)), da ? -1 : 1, 0.05, da ? 0.14 + wack : fl * TAU * 0.96);
    if (da) klapper(c, 0, hy, r, (k - 0.62) / 0.22, [-2.2, -0.6]);
    c.restore();
  },

  // Meister: reitet ein, das Steckenpferd steigt, der Pokal plumpst ihm als goldener Helm auf den Kopf, die Frisur wächst durch
  meister(c, r, k, dir) {
    const t = k * 3, s = r / 34, gal = clamp(k / 0.28), stei = weich((k - 0.28) / 0.12), pl = clamp((k - 0.3) / 0.28), da = k > 0.58;
    c.save(); c.scale(dir * s, s); c.translate(-2, 14); c.scale(0.76, 0.76);
    if (k > 0.55) for (let i = 0; i < 16; i++) { const f = (hash(i) + k * 0.9) % 1; c.save(); c.translate((hash(i + 40) - 0.5) * 185, -150 + f * 215); c.rotate(i + k * 9); c.globalAlpha = clamp((k - 0.55) * 12); c.fillStyle = [ROT, GOLD, CREME, "#8fd0ff"][i % 4]; c.fillRect(-4, -2.5, 8, 5); c.restore(); }
    c.fillStyle = "rgba(10,18,48,.3)"; c.beginPath(); c.ellipse(4, 68, 58, 6, 0, 0, TAU); c.fill();
    const x = mix(-34, 0, weich(gal)), hop = k < 0.28 ? Math.abs(sin(gal * PI * 2.5)) * 14 : 0, auf2 = weich((k - 0.64) / 0.08), w = (-0.4 + 0.2 * auf2) * stei + (da ? sin(k * 20) * 0.03 : 0);
    if (k < 0.3) { wolke(c, x - 60, 60, 8, 1, STAUB, 0.24); wolke(c, x - 76, 50, 5, 1, STAUB, 0.24); }
    const sq = da ? 1 + 0.16 * Math.exp(-(k - 0.58) * 16) * cos((k - 0.58) * 50) : 1;
    c.save(); c.translate(x - 14, 54 - hop); c.rotate(w); c.translate(0, -4 * stei);
    c.save(); c.scale(0.74, 0.74); stab(c, -62, 70, 4.6); c.restore();
    kopf(c, -4, -30, 34, { dir: 1, look: pl > 0 && !da ? -PI / 2 : 0, mood: da || k < 0.3 ? "happy" : "", t, auf: 1.05, helm: !da, busch: !da });
    c.save(); c.translate(49, 2); c.rotate(sin(t * 8) * 0.06); c.scale(0.72, 0.72); pferdekopf(c, t * 2, 5); c.restore();
    if (da) { c.translate(-4, mix(-38, -56, auf2)); c.rotate(-0.1 * auf2 + 0.03 * sin(k * 40) * (1 - auf2)); c.scale(1 / sq, sq); if (auf2 > 0) haar(c, auf2, t); pokal(c); }
    c.restore();
    if (pl > 0 && !da) { c.save(); c.translate(-18, mix(-112, -22, pl * pl)); c.rotate(0.35 * (1 - pl)); pokal(c); c.restore(); }
    if (da) klapper(c, -10, 0, 40, (k - 0.58) / 0.16, [-2.75, -0.5]);
    c.restore();
  },
};
/** Haarsträhne aus dem Busch: Wurzel w (Kopfradien), Winkel a, Krümmung b, Länge L */
function straehne(c, r, w, a, b, L, t) { c.save(); c.scale(r, r); const P = buschPfad({ a, b, L, w: 0.26, zack: 0.04, wind: 0.2 }, t, w[0], w[1]); busch(c, P, 0.085, true); busch(c, P, 0.085, false, true); c.restore(); }
/** Die Frisur wächst natürlich auch durch den Pokal */
function haar(c, k, t) { c.save(); c.translate(0, -46); c.scale(k * 1.2, k * 1.2); straehne(c, 34, [0, 0], -0.95, -1.7, 0.95, t + 1); straehne(c, 34, [0, 0.06], 0.25, 2.3, 1.45, t); c.restore(); }
/** Pokal kopfüber: Kelch wird zum Helm, Fuß zur Spitze */
function pokal(c) {
  const henkel = q => { for (const s of [-1, 1]) { q.moveTo(s * 28, 2); q.bezierCurveTo(s * 50, 8, s * 48, -24, s * 24, -18); } };
  c.lineCap = "round"; c.beginPath(); henkel(c); for (const [w, col] of [[15, "#fff"], [10, INK], [4.5, GOLD]]) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  form(c, q => { q.moveTo(-36, 16); q.quadraticCurveTo(-34, -26, -7, -30); q.lineTo(-5, -38); q.lineTo(-16, -43); q.lineTo(-16, -50); q.lineTo(16, -50); q.lineTo(16, -43); q.lineTo(5, -38); q.lineTo(7, -30); q.quadraticCurveTo(34, -26, 36, 16); q.closePath(); }, GOLD, 3.4, true);
  c.beginPath(); c.moveTo(12, -24); c.quadraticCurveTo(31, -20, 34, 14); c.lineTo(18, 14); c.quadraticCurveTo(20, -10, 12, -24); c.fillStyle = "#e08a1a"; c.fill();
  form(c, q => q.roundRect(-39, 11, 78, 9, 4), "#ffe27a", 3); linie(c, 4, "rgba(255,255,255,.85)", -24, 4, -22, -14, -12, -20);
}
