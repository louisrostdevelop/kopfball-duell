// Sir Schepper: Ritter mit zu lockerem Visier. Der Federbusch ist in Wahrheit seine eigene Frisur, die oben aus dem Helm wächst.
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, mouthStd } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const C = { skin: "#f2b98c", hair: "#e62e4d", acc: "#ffc640" };
const STAHL = ["#f4f8ff", "#b9c8de", "#7488a8"], MESSING = "#ffc640", CREME = "#fff0d2";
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

// ---------- Haarbusch (Einheiten: Kopfradius = 1, Blick nach rechts) ----------
const BUSCH = {
  "": { a: 0.0, b: 3.0, L: 1.75, w: 0.27, zack: 0.035, wind: 0.2 },
  happy: { a: -0.2, b: 2.0, L: 1.65, w: 0.31, zack: 0.05, wind: 0.4 },
  sad: { a: 1.1, b: 2.0, L: 1.6, w: 0.17, zack: 0.02, wind: 0.06 },
  angry: { a: 0.1, b: 0.75, L: 1.2, w: 0.36, zack: 0.17, wind: 0.05 },
};
function buschPfad(B, t, x0, y0, breite = 1, len = 1) {
  const n = 12, M = []; let x = x0, y = y0;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = B.a + B.b * s + sin(t * 5 - s * 3.2) * B.wind * s;
    M.push([x, y, a, B.w * breite * (0.42 + 1.15 * Math.min(s, 0.62)) * Math.min(1, (1 - s) * 2.4) ** 0.8]);
    x -= sin(a) * B.L * len / n; y -= cos(a) * B.L * len / n;
  }
  const rand = v => M.map(([mx, my, a, w], i) => { const q = w + (i > 2 && i < n ? (i % 2 ? B.zack : -B.zack * 0.5) : 0); return [mx - cos(a) * q * v, my + sin(a) * q * v]; });
  const A = rand(1), Z = rand(-1);
  return { M, pfad(c) {
    c.moveTo(...A[0]);
    const zug = Q => { if (B.zack > 0.1) return Q.forEach(q => c.lineTo(...q)); for (let i = 1; i < Q.length - 1; i++) c.quadraticCurveTo(...Q[i], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); c.lineTo(...Q[Q.length - 1]); };
    zug(A); zug(Z.reverse()); Z.reverse();
    c.closePath();
  } };
}
function busch(c, mood, t, lw, weiss, x0 = -0.3, y0 = -0.9) {
  const B = BUSCH[mood] || BUSCH[""], P = buschPfad(B, t, x0, y0);
  form(c, P.pfad, C.hair, lw, weiss);
  if (weiss) return;
  c.save(); c.beginPath(); P.pfad(c); c.clip();
  [[0.45, "#ff7285", 0.075], [-0.1, "#ff5a70", 0.05], [-0.55, "#a81637", 0.09]].forEach(([q, col, w]) => {
    c.beginPath(); P.M.forEach(([x, y, a, b], i) => { const X = x + cos(a) * b * q, Y = y - sin(a) * b * q; if (i > 1 && i < 11) c.lineTo(X, Y); });
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
  });
  c.restore(); c.beginPath(); P.pfad(c); stroke(c, lw);
}

// ---------- Helm ----------
const fenster = c => {
  c.moveTo(-0.46, -0.24); c.quadraticCurveTo(-0.44, -0.46, -0.1, -0.5); c.quadraticCurveTo(0.45, -0.54, 0.78, -0.4);
  c.quadraticCurveTo(0.9, 0, 0.78, 0.36); c.quadraticCurveTo(0.62, 0.72, 0.2, 0.76); c.quadraticCurveTo(-0.24, 0.76, -0.42, 0.46); c.quadraticCurveTo(-0.52, 0.1, -0.46, -0.24); c.closePath();
};
function stahl(c, dir, x = 0, y = 0, r = 1) {
  const g = c.createRadialGradient(x - dir * r * 0.4, y - r * 0.5, r * 0.08, x, y, r * 1.1);
  g.addColorStop(0, STAHL[0]); g.addColorStop(0.55, STAHL[1]); g.addColorStop(1, STAHL[2]); return g;
}
const niete = (c, x, y, r, lw) => { circ(c, x, y, r); c.fillStyle = MESSING; c.fill(); stroke(c, lw * 0.55); };
/** Helmschale; loch: Gesichtsfenster offen lassen (false: dunkles Inneres) */
function schale(c, dir, lw, loch = true) {
  c.beginPath(); c.arc(0, 0, 1 - lw, 0, TAU); fenster(c); c.fillStyle = stahl(c, dir); c.fill("evenodd");
  if (!loch) { c.beginPath(); fenster(c); c.fillStyle = "#2a3350"; c.fill(); }
  c.save(); c.beginPath(); c.arc(0, 0, 1 - lw, 0, TAU); fenster(c); c.clip("evenodd");
  // Schatten unten, Kamm oben, Messingband ums Fenster
  c.beginPath(); c.arc(-0.18, -0.2, 1.02, 0, TAU); c.rect(2, -2, -4, 4); c.fillStyle = "rgba(38,52,92,.28)"; c.fill();
  c.beginPath(); fenster(c); c.lineWidth = 0.27; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.27 - lw * 1.1; c.strokeStyle = MESSING; c.stroke();
  c.beginPath(); c.moveTo(-0.95, 0.12); c.quadraticCurveTo(-0.82, -0.72, -0.2, -0.93); c.lineWidth = lw * 0.6; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke();
  c.restore();
  c.beginPath(); fenster(c); stroke(c, lw * 0.8);
  // Beule mit Pflaster
  c.save(); c.translate(-0.72, 0.36); c.rotate(-0.5);
  form(c, q => q.roundRect(-0.17, -0.075, 0.34, 0.15, 0.07), "#ffd9a8", lw * 0.6); c.fillStyle = "#e9a56c"; c.fillRect(-0.06, -0.05, 0.12, 0.1); c.restore();
}
// Visier: Hundsgugel-Schnabel, dreht um die Schraube an der Schläfe. auf: 0 zu, 1 offen
const DREH = [-0.62, -0.46], WEIT = 0.9;
function visierLage(c, auf) { const s = mix(1, 0.74, clamp(auf)); c.translate(DREH[0], DREH[1] - 0.09 * auf); c.rotate(-auf * WEIT); c.scale(s, s); c.translate(-DREH[0], -DREH[1]); }
const visierPfad = c => {
  c.moveTo(-0.66, -0.4); c.quadraticCurveTo(-0.3, -0.62, 0.2, -0.56); c.quadraticCurveTo(0.72, -0.5, 0.98, -0.26); c.lineTo(1.36, 0.2);
  c.quadraticCurveTo(1.42, 0.3, 1.3, 0.36); c.lineTo(0.72, 0.74); c.quadraticCurveTo(0.2, 0.9, -0.28, 0.7); c.quadraticCurveTo(-0.56, 0.4, -0.7, -0.08); c.quadraticCurveTo(-0.78, -0.3, -0.66, -0.4); c.closePath();
};
const schlitz = c => { c.moveTo(-0.3, -0.12); c.quadraticCurveTo(0.35, -0.24, 0.98, -0.08); c.lineTo(1.04, 0.12); c.quadraticCurveTo(0.35, 0.08, -0.28, 0.16); c.closePath(); };
function visier(c, dir, lw, auf, look, augen) {
  c.save(); visierLage(c, auf);
  const g = c.createLinearGradient(-0.2, -0.6, 0.5, 0.9); g.addColorStop(0, "#ffffff"); g.addColorStop(0.45, "#c9d6e9"); g.addColorStop(1, "#8295b5");
  form(c, visierPfad, g, lw);
  c.save(); c.beginPath(); visierPfad(c); c.clip();
  c.beginPath(); c.moveTo(1.4, 0.24); c.quadraticCurveTo(0.8, 0.34, -0.6, 0.26); c.lineTo(-0.6, 1); c.lineTo(1.4, 1); c.closePath(); c.fillStyle = "rgba(50,68,116,.2)"; c.fill();
  c.beginPath(); c.moveTo(-0.42, -0.4); c.quadraticCurveTo(0.2, -0.52, 0.8, -0.28); c.lineWidth = lw * 0.9; c.strokeStyle = "#fff"; c.stroke();
  c.restore();
  form(c, schlitz, "#141c3a", lw * 0.7);
  if (augen) { // Augen funkeln im Schlitz
    c.save(); c.beginPath(); schlitz(c); c.clip();
    for (const s of [-1, 1]) {
      const ex = 0.18 + s * 0.27;
      c.beginPath(); c.ellipse(ex, 0.0, 0.2, 0.2, 0, 0, TAU); c.fillStyle = "#fff"; c.fill();
      circ(c, ex + cos(look) * 0.08, 0.02 + sin(look) * 0.05, 0.085); c.fillStyle = INK; c.fill();
      c.beginPath(); c.moveTo(ex - 0.24, -0.22 + (s < 0 ? -0.04 : 0.17)); c.lineTo(ex + 0.24, -0.22 + (s < 0 ? 0.17 : -0.04)); c.lineTo(ex + 0.24, -0.4); c.lineTo(ex - 0.24, -0.4); c.closePath(); c.fillStyle = "#141c3a"; c.fill();
    }
    c.restore(); c.beginPath(); schlitz(c); stroke(c, lw * 0.7);
  }
  // Atemlöcher: sehen zu wie ein grimmiger Mund aus
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const u = i - 1.5; circ(c, 0.44 + u * 0.19, 0.38 + j * 0.17 + u * u * 0.022, 0.05); c.fillStyle = INK; c.fill(); }
  c.restore();
  niete(c, ...DREH, 0.13, lw); c.beginPath(); const a = -auf * WEIT + 0.5; c.moveTo(DREH[0] - cos(a) * 0.07, DREH[1] - sin(a) * 0.07); c.lineTo(DREH[0] + cos(a) * 0.07, DREH[1] + sin(a) * 0.07); stroke(c, lw * 0.5);
}
/** Wie weit ist das Visier offen? Es rutscht ruckweise zu und schnappt wieder hoch */
function offen(mood, t) {
  if (mood === "angry") return Math.max(0, 0.03 * sin(t * 17));
  if (mood === "happy") return 1.1 + 0.07 * sin(t * 9);
  if (mood === "sad") return 0.98 + 0.02 * sin(t * 2);   // offen genug für den Dackelblick
  const u = (t / 3.8 + 0.1) % 1;
  if (u < 0.55) return 1 + 0.012 * sin(t * 15);
  if (u < 0.7) return mix(1, 0.86, weich((u - 0.55) / 0.03));
  if (u < 0.86) return mix(0.86, 0.6, weich((u - 0.7) / 0.03));
  const v = (u - 0.86) / 0.14; return 1 - 0.4 * Math.exp(-v * 9) * cos(v * 16);
}

// ---------- Gesicht ----------
function mund(c, _, x, y, r, dir, lw, o, P) {
  const mx = P.fx + dir * r * 0.02, my = y + r * 0.42, m = P.mood;
  c.fillStyle = "#c9763f"; for (const [a, b] of [[-0.4, 0.17], [-0.3, 0.22], [0.4, 0.17], [0.3, 0.22]]) { circ(c, P.fx + a * r, y + b * r, r * 0.026); c.fill(); }
  if (m === "sad") { // zitternde Lippe
const z = 0.012 * sin((o.t || 0) * 11) * r; c.beginPath(); c.moveTo(mx - r * 0.2, my + r * 0.16 + z); c.bezierCurveTo(mx - r * 0.14, my - r * 0.07, mx + r * 0.1, my - r * 0.09 - z, mx + r * 0.2, my + r * 0.16 - z); stroke(c, lw); return;
  }
  if (m === "angry") { mouthStd(c, mx, my, r, dir, lw, m, 1); return; }
  if (m === "happy") {
    const p = q => { q.moveTo(mx - r * 0.36, my - r * 0.12); q.quadraticCurveTo(mx, my - r * 0.04, mx + r * 0.36, my - r * 0.12); q.quadraticCurveTo(mx + r * 0.3, my + r * 0.28, mx, my + r * 0.28); q.quadraticCurveTo(mx - r * 0.3, my + r * 0.28, mx - r * 0.36, my - r * 0.12); q.closePath(); };
    form(c, p, "#6d1830", 0); c.save(); c.beginPath(); p(c); c.clip();
    c.beginPath(); c.ellipse(mx, my + r * 0.28, r * 0.2, r * 0.13, 0, 0, TAU); c.fillStyle = "#ff7f92"; c.fill();
    for (const s of [-1, 1]) form(c, q => q.rect(mx + (s < 0 ? -0.21 : 0.055) * r, my - r * 0.14, r * 0.155, r * 0.17), "#fff", lw * 0.4);   // Zahnlücke
    c.restore(); form(c, p, null, lw * 0.85); return;
  }
  // stolzes schiefes Grinsen mit einem Zahn
  c.beginPath(); c.moveTo(mx - dir * r * 0.22, my + r * 0.02); c.quadraticCurveTo(mx + dir * r * 0.05, my + r * 0.2, mx + dir * r * 0.28, my - r * 0.07); stroke(c, lw);
  form(c, q => q.rect(mx + dir * r * 0.02 - r * 0.055, my + r * 0.09, r * 0.11, r * 0.11), "#fff", lw * 0.55);
}
const einheit = (c, x, y, r, dir, fn) => { c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
function tuelle(c, lw) { c.save(); c.translate(-0.3, -0.93); c.rotate(-0.3); form(c, q => q.roundRect(-0.21, -0.13, 0.42, 0.2, 0.07), MESSING, lw * 0.8); c.restore(); }

const STIL = {
  face: { browCol: () => "#b81c3c", brow: "heavy", browW: 0.85, eyeY: 0.02, mouth: mund },
  back(c, _, x, y, r, dir, lw0, o) {
    const lw = lw0 / r, m = o.mood || "", t = o.t || 0, auf = o.auf ?? offen(m, t);
    einheit(c, x, y, r, dir, () => {
      if (o.busch !== false) busch(c, m, t, lw, true);
      if (o.helm !== false) { c.save(); visierLage(c, auf); form(c, visierPfad, "#fff", lw, true); c.restore(); }
      if (o.busch !== false) busch(c, m, t, lw);
    });
  },
  front(c, _, x, y, r, dir, lw0, o) {
    const lw = lw0 / r, m = o.mood || "", t = o.t || 0, auf = o.auf ?? offen(m, t), look = o.look ?? (dir > 0 ? 0 : PI);
    einheit(c, x, y, r, dir, () => {
      if (o.helm === false) { // darunter: plattgedrückte Frisur
        const h = q => { q.arc(0, 0, 1, PI * 0.93, PI * 1.93); q.quadraticCurveTo(0.7, -0.5, 0.5, -0.58); q.quadraticCurveTo(0.36, -0.42, 0.16, -0.62); q.quadraticCurveTo(0, -0.42, -0.24, -0.6); q.quadraticCurveTo(-0.5, -0.4, -0.62, -0.1); q.quadraticCurveTo(-0.8, 0.1, -0.97, 0.2); q.closePath(); };
        form(c, h, C.hair, lw); c.beginPath(); c.arc(0, 0, 0.8, PI * 1.12, PI * 1.45); c.lineWidth = 0.06; c.strokeStyle = "#ff7285"; c.stroke(); return;
      }
      schale(c, dir, lw); tuelle(c, lw);
      visier(c, dir, lw, auf, dir > 0 ? look : PI - look, m === "angry" && auf < 0.3 && !o.blink);
      if (m === "sad") { const u = (t * 0.6) % 1; form(c, q => { const X = 0.62, Y = 0.18 + u * 0.34, s = 0.07; q.moveTo(X, Y - s * 1.7); q.quadraticCurveTo(X + s * 1.5, Y + s, X, Y + s); q.quadraticCurveTo(X - s * 1.5, Y + s, X, Y - s * 1.7); }, "#7fdcff", lw * 0.5); }
      if (m === "angry") for (let i = 0; i < 2; i++) { // Dampf aus den Atemlöchern
        const u = (t * 0.9 + i * 0.5) % 1; form(c, q => { q.arc(1.3 + u * 0.3, 0.02 - u * 0.5, (0.1 + u * 0.12) * Math.min(1, u * 8, (1 - u) * 3.5), 0, TAU); }, "#fff", lw * 0.6); }
    });
  },
};
function kopf(c, x, y, r, o = {}) { c.save(); drawStyledHead(c, C, STIL, x, y, r, o); c.restore(); }
/** Leerer Helm für sich (fliegt beim Jubel hoch) */
function helm(c, x, y, r, dir, auf, dreh) {
  c.save(); c.translate(x, y); c.rotate(dreh); const lw = Math.max(2, r * 0.085) / r;
  einheit(c, 0, 0, r, dir, () => {
    c.save(); visierLage(c, auf); form(c, visierPfad, "#fff", lw, true); c.restore();
    circ(c, 0, 0, 1 + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, 1); c.fillStyle = INK; c.fill();
    schale(c, dir, lw, false); tuelle(c, lw); visier(c, dir, lw, auf, 0, false);
  }); c.restore();
}

// ---------- Steckenpferd: Stab = gestreifte Turnierlanze ----------
/** Mitte = Sitzfläche; s: Maßstab (1: Ball r 24 sitzt darauf), Blick nach rechts */
function pferd(c, s, t, lach = 0) {
  const lw = 4.2;
  c.save(); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  const stab = q => q.roundRect(-84, -6.5, 146, 13, 6);
  form(c, stab, CREME, lw, true); 
  c.save(); c.beginPath(); stab(c); c.clip(); c.fillStyle = C.hair; for (let x = -90; x < 66; x += 26) { c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 12, 8); c.lineTo(x + 20, -8); c.lineTo(x + 8, -8); c.fill(); } c.restore();
  form(c, stab, null, lw);
  // Holzrad hinten
  form(c, q => q.arc(-78, 5, 13, 0, TAU), "#c98544", lw, true); circ(c, -78, 5, 3.5); c.fillStyle = INK; c.fill();
  c.translate(62, 0); c.rotate(-0.06 + sin(t * 9) * 0.05);
  // Mähne aus Wolle
  const zotteln = [[-22, 8, 11], [-26, -9, 12], [-24, -27, 12], [-15, -43, 12], [0, -53, 10]];
  for (const w of [1, 0]) for (const [x, y, r] of zotteln) form(c, q => q.arc(x - 3 + sin(t * 9 + y) * 2, y, r, 0, TAU), C.hair, lw, w);
  const p = q => {
    q.moveTo(-20, 17); q.quadraticCurveTo(-22, -26, -5, -42); q.lineTo(1, -62); q.quadraticCurveTo(12, -56, 13, -42); q.quadraticCurveTo(33, -32, 50, -16);
    q.quadraticCurveTo(62, -4, 53, 6); q.quadraticCurveTo(42, 14, 26, 4); q.quadraticCurveTo(15, 0, 14, 17); q.closePath();
  };
  if (lach) form(c, q => { q.moveTo(36, 4); q.quadraticCurveTo(35, 24, 44, 24); q.quadraticCurveTo(53, 23, 49, 4); q.closePath(); }, "#ff7f92", lw * 0.8, true);
  form(c, p, CREME, lw, true);
  c.save(); c.beginPath(); p(c); c.clip(); c.fillStyle = "#f3c996"; c.beginPath(); c.ellipse(54, 2, 18, 22, 0.3, 0, TAU); c.fill(); c.fillStyle = "rgba(160,90,50,.2)"; c.fillRect(-30, 6, 60, 14); c.restore();
  form(c, p, null, lw);
  c.beginPath(); c.moveTo(31, -28); c.quadraticCurveTo(24, -14, 29, 5); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = MESSING; c.stroke();   // Zaumzeug
  circ(c, 51, -8, 2.6); c.fillStyle = INK; c.fill();
  circ(c, 11, -24, 8.5); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, 14, -23, 4.4); c.fillStyle = INK; c.fill(); circ(c, 12.6, -25, 1.6); c.fillStyle = "#fff"; c.fill();
  c.restore();
}
/** Ball mit Mini-Helmkappe als Reiter */
function reiter(c, x, y, r, rot, t) {
  c.save(); c.translate(x, y); c.rotate(rot); circ(c, 0, 0, r * 1.16); c.fillStyle = "#fff"; c.fill(); drawBall(c, "klassik", 0, 0, r, 0.3);
  c.scale(r, r);
  const P = buschPfad({ a: 0, b: 2.1, L: 1.25, w: 0.24, zack: 0.05, wind: 0.3 }, t * 1.6, -0.1, -1.2); form(c, P.pfad, C.hair, 0.13, true);
  const h = q => { q.moveTo(-0.8, -0.72); q.quadraticCurveTo(-0.62, -1.36, 0, -1.38); q.quadraticCurveTo(0.62, -1.36, 0.8, -0.72); q.quadraticCurveTo(0, -1.02, -0.8, -0.72); q.closePath(); };
  form(c, h, "#c3d0e4", 0.14); c.beginPath(); c.moveTo(-0.45, -1.02); c.quadraticCurveTo(-0.3, -1.18, 0, -1.2); c.lineWidth = 0.12; c.strokeStyle = "#fff"; c.stroke();
  c.restore();
}
const hufeisen = (c, x, y, s, a, platt = 1) => {
  c.save(); c.translate(x, y); c.scale(1, platt); c.rotate(a); c.beginPath(); c.arc(0, 0, s, PI * 0.72, PI * 2.28); c.lineCap = "round";
  c.lineWidth = s * 0.95; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * 0.52; c.strokeStyle = MESSING; c.stroke(); c.restore();
};
const wolke = (c, x, y, r, a = 1) => { c.save(); c.globalAlpha *= a; form(c, q => { for (const [dx, dy, m] of [[-0.9, 0.2, 0.6], [0, -0.15, 0.85], [0.95, 0.25, 0.55]]) { q.moveTo(x + (dx + m) * r, y + dy * r); q.arc(x + dx * r, y + dy * r, m * r, 0, TAU); } }, null, 0); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#f6e3b8"; c.fill(); c.restore(); };

// ---------- Bahn des Supers: reine Funktion der Zeit ----------
const LEN = [130, 180, 230, 280, 330], DAU = [0.36, 0.32, 0.28, 0.24, 0.2], SITZ = 594, HOCH = 40;
/** Weg und Höhe nach T Sekunden: je Sprung erst 22 % der Zeit Hufe am Boden (nur 6 % Weg), dann der Satz. Ab Sprung 6 wie Sprung 5 */
function galopp(T) {
  let i = 0, d = 0; T = Math.max(0, T);
  while (T >= DAU[Math.min(i, 4)]) { T -= DAU[Math.min(i, 4)]; d += LEN[Math.min(i, 4)]; i++; }
  const u = T / DAU[Math.min(i, 4)], v = clamp((u - 0.22) / 0.78);
  return { d: d + LEN[Math.min(i, 4)] * (u < 0.22 ? 0.06 * u / 0.22 : 0.06 + 0.94 * v), y: SITZ - HOCH * 4 * v * (1 - v), i, u, v };
}

function gegner(c, x, y, r, dir, look, staun) {
  circ(c, x, y, r + 6); c.fillStyle = "#fff"; c.fill(); circ(c, x, y, r); c.fillStyle = "#b7bfcd"; c.fill(); stroke(c, 5);
  for (const s of [-1, 1]) { const ex = x + dir * 8 + s * 15; circ(c, ex, y - 4, 12); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, ex + cos(look) * 5, y - 4 + sin(look) * 5, 5); c.fillStyle = INK; c.fill(); }
  c.beginPath(); if (staun) c.ellipse(x + dir * 8, y + 25, 7, 9, 0, 0, TAU); else { c.moveTo(x + dir * 8 - 9, y + 23); c.lineTo(x + dir * 8 + 9, y + 23); } if (staun) { c.fillStyle = "#4a2140"; c.fill(); } stroke(c, 4);
}

export default {
  id: "ritter", name: "Sir Schepper", superName: "Hü-Hott-Ritt",
  idee: "Tollkühner Ritter, dem ständig das Visier zufällt. Und der stolze Federbusch? Das ist seine eigene Frisur, die oben aus dem Helm wächst.",
  regel: "Der Ball reitet auf einem Steckenpferd (Stab = Turnierlanze) dicht am Boden: 5 Galoppsprünge, je 40 hoch, 130/180/230/280/330 lang in 0,36/0,32/0,28/0,24/0,20 s. Vor jedem Satz stockt er kurz (22 % der Zeit), so wird er hörbar schneller: von 360 auf 1650. Flug etwa 1,4 s.",
  abwehr: "Stehen bleiben und Kopf hinhalten; wer springt, wird unterritten. Preis: du sitzt selbst auf dem Steckenpferd und hoppelst ungewollt in kleinen Hopsern, 0,25 s je Galoppsprung des Balls (0,25 bis 1,25 s). Früh hingehen lohnt sich.",
  kopf,

  super(c, k, F) {
    const D = F.dir || 1; c.save(); if (D < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
    const G = F.G, X0 = 504, T = (k - 0.1) / 0.7 * 1.4, g = galopp(Math.min(T, 1.4)), tor = weich((k - 0.8) / 0.16), t = k * 2;
    // Spur: Hufeisen an jedem Absprung (Abstände wachsen), Bögen der Sprünge, Staub
    if (T > 0) {
      let d = 0, z = 0;
      const auf = [];
      for (let i = 0; i < 6 && z <= T; i++) { auf.push([d, z, i]); if (i < 5) { d += LEN[i]; z += DAU[i]; } }
      for (const [w] of [[17], [8]]) { // Fähnchenband: folgt den Sprungbögen, wird zum Ball hin breiter
        c.beginPath(); let an = false; for (let a = 0.42; a >= 0; a -= 0.01) { const q = T - a; if (q < 0 || q > 1.4) continue; const h = galopp(q); const y = h.y + 2; if (an) c.lineTo(X0 + h.d - 20, y); else c.moveTo(X0 + h.d - 20, y); an = true; }
        c.lineCap = c.lineJoin = "round"; c.globalAlpha = 1 - tor; c.lineWidth = w; c.strokeStyle = w > 10 ? "rgba(255,240,210,.55)" : "rgba(230,46,77,.85)"; c.stroke(); c.globalAlpha = 1;
      }
      for (const [dx, z0, i] of auf) {
        const al = T - z0, a = clamp((0.95 - al) * 2.5), s = 13 + i * 2; if (dx > 1120 || a <= 0) continue;
        c.globalAlpha = a; hufeisen(c, X0 + dx - 40, G + 9, s, PI / 2, 0.62); hufeisen(c, X0 + dx + 4, G + 19, s, PI / 2, 0.62);
        const f = clamp(1 - al / 0.4); if (f > 0) for (let j = 0; j < 2 + (i > 2); j++) wolke(c, X0 + dx - 70 - j * 36 - al * 90, G - 14 - al * 60 - j * 9, (13 + i * 4) * (1.1 - j * 0.25), f);
        c.globalAlpha = 1;
      }
    }
    // Schütze: Visier knallt zu, danach hopst er im Takt mit und jubelt
    const mood = k < 0.62 ? "angry" : "happy", hops = T > 0 && T < 1.4 ? (SITZ - g.y) * 0.45 : k > 0.8 ? Math.abs(sin((k - 0.8) * 26)) * 40 : 0;
    // Verteidiger springt zu früh hoch, der Ball reitet unten durch
    const s = clamp((k - 0.61) / 0.3), vy = G - 54 - 150 * 4 * s * (1 - s);
    const bx = X0 + g.d; gegner(c, 1350, vy, 54, bx > 1350 ? 1 : -1, bx > 1350 ? 0.7 : Math.atan2(g.y - vy, bx - 1350), k > 0.5);
    // Ball mit Steckenpferd
    const stand = clamp(k / 0.05), neig = T <= 0 ? 0.04 : g.u < 0.22 ? 0.1 * sin(g.u / 0.22 * PI) : -0.3 * cos(g.v * PI);
    if (!tor) {
      const stau = T > 0 && g.u < 0.22 ? 1 - 0.1 * sin(g.u / 0.22 * PI) : 1, y0 = T <= 0 ? mix(520, SITZ, stand * stand) : g.y;
      c.fillStyle = "rgba(6,30,24,.3)"; c.beginPath(); c.ellipse(bx, G + 5, 74, 9, 0, 0, TAU); c.fill();
      c.save(); c.translate(bx, Math.min(y0, SITZ) + 27); c.rotate(neig * 0.75); c.scale(1, stau); pferd(c, 1, t * 2, 1); c.restore();
      c.save(); c.translate(bx, y0); reiter(c, 0, 0, 24, neig * 0.7, t * 3); c.restore();
    } else { // im Tor: Pferd steigt, Netz beult, Hufeisen fliegen
      const x = 1702, y = G - 24;
      for (let i = 0; i < 7; i++) { const a = -PI * (0.12 + i * 0.125), R = 40 + tor * (110 + hash(i) * 50); hufeisen(c, x - 20 + cos(a) * R * 0.9, 560 + sin(a) * R, 11, i + tor * 3); }
      wolke(c, x - 55, G - 12, 24, 1 - tor * 0.3); wolke(c, x + 40, G - 10, 20, 1 - tor * 0.3);
      c.save(); c.translate(x - 22, y - 26); c.rotate(-0.3 - 0.95 * sin(Math.min(1, tor * 1.1) * PI * 0.5)); c.translate(20, 0); pferd(c, 0.95, t * 2, 1); c.restore();
      reiter(c, x - 28 , y - 10 - 34 * sin(tor * PI), 24, -0.2, t * 3);
    }
    kopf(c, 420, G - 54 - hops, 54, { dir: 1, look: 0, mood, t: 1 + t, auf: k < 0.07 ? 1 - weich(k / 0.05) : undefined });
    c.restore();
  },

  // Tor: Der Helm fliegt vor Freude hoch, kurz sieht man die Frisur, dann landet er schief über den Augen
  torreaktion(c, r, k, dir) {
    const t = k * 2.4, lw = Math.max(2, r * 0.085);
    c.save(); c.scale(dir, 1);
    if (k < 0.2 || k > 0.86) { const u = k < 0.2 ? k / 0.2 : (k - 0.86) / 0.14, h = k < 0.2 ? sin(u * PI * 0.5) * r * 0.35 : 0; kopf(c, 0, -h, r, { dir: 1, look: 0, mood: "happy", t, auf: k > 0.86 ? mix(0, 1.1, weich(u * 1.6)) : undefined }); klirr(c, r, k < 0.2 ? u : 0, -h); c.restore(); return; }
    const u = (k - 0.2) / 0.42, fl = clamp(u), wack = k > 0.62 ? sin((k - 0.62) * 50) * 0.1 : 0;
    const y = -r * 0.35 * (1 - clamp(u * 2)), hy = mix(-r * 0.35, -r * 0.8, fl) - 4 * fl * (1 - fl) * r * 1.3;
    kopf(c, 0, y, r, { dir: 1, look: -PI / 2, mood: u < 1 && fl > 0.1 && fl < 0.8 ? "" : "happy", t, helm: false });
    if (u >= 0.1 && u < 0.8) form(c, q => q.ellipse(r * 0.16, y + r * 0.44, r * 0.13, r * 0.17, 0, 0, TAU), "#6d1830", lw * 0.8);
    helm(c, sin(fl * PI) * r * 0.62, hy, r * (k > 0.62 ? 1.04 : 1 - 0.34 * sin(fl * PI)), k > 0.62 ? -1 : 1, 0.05, k > 0.62 ? 0.16 + wack : fl * TAU * 0.9);
    c.restore();
  },

  // Meister: reitet ein, das Steckenpferd steigt, der Pokal plumpst ihm als goldener Helm auf den Kopf
  meister(c, r, k, dir) {
    const t = k * 3, s = r / 34, gal = clamp(k / 0.28), stei = weich((k - 0.28) / 0.12), pl = clamp((k - 0.3) / 0.28), da = k > 0.58;
    c.save(); c.scale(dir * s, s); c.translate(6, 12); c.scale(0.84, 0.84);
    for (let i = 0; i < 16; i++) { const f = (hash(i) + k * 0.9) % 1; if (k < 0.3) break; c.save(); c.translate((hash(i + 40) - 0.5) * 180, -145 + f * 215); c.rotate(i + k * 9); c.fillStyle = [C.hair, MESSING, CREME, "#8fd0ff"][i % 4]; c.fillRect(-3.5, -2, 7, 4.5); c.restore(); }
    c.fillStyle = "rgba(10,18,48,.3)"; c.beginPath(); c.ellipse(0, 68, 56, 6, 0, 0, TAU); c.fill();
    const x = mix(-46, 0, weich(gal)), hop = k < 0.28 ? Math.abs(sin(gal * PI * 2.5)) * 12 : 0, w = (-0.42 + 0.2 * weich((k - 0.78) / 0.08)) * stei + (da ? sin(k * 20) * 0.03 : 0);
    if (k < 0.3) { wolke(c, x - 52, 60, 7, 0.9); }
    const auf2 = weich((k - 0.78) / 0.08), sq = da ? 1 + 0.16 * Math.exp(-(k - 0.58) * 16) * cos((k - 0.58) * 60) : 1;
    c.save(); c.translate(x - 14, 54 - hop); c.rotate(w); c.translate(0, -4 * stei);
    c.save(); c.translate(8, 0); pferd(c, 0.6, t * 2, 1); c.restore();
    kopf(c, -4, -30, 34, { dir: 1, look: pl > 0 && !da ? -PI / 2 : 0, mood: da || k < 0.3 ? "happy" : "", t, auf: 1.1, helm: !da, busch: !da });
    if (da) { c.translate(-4, mix(-36, -58, auf2)); c.rotate(-0.1 * auf2 + 0.03 * sin(k * 40) * (1 - auf2)); c.scale(1 / sq, sq); if (auf2 > 0) haar(c, auf2, t); pokal(c); }
    c.restore();
    if (pl > 0 && !da) { c.save(); c.translate(-18, mix(-108, -22, pl * pl)); c.rotate(0.35 * (1 - pl)); pokal(c); c.restore(); }
    c.restore();
  },
};
/** Die Frisur wächst natürlich auch durch den Pokal */
function haar(c, k, t) { const P = buschPfad({ ...BUSCH.happy, a: 0.1 }, t, 0, 0, 0.8, 0.8); c.save(); c.translate(0, -46); c.scale(34 * k, 34 * k); form(c, P.pfad, C.hair, 0.09, true); c.restore(); }
/** Pokal kopfüber: Kelch wird zum Helm, Fuß zur Spitze */
function pokal(c) {
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 28, 2); c.bezierCurveTo(s * 52, 8, s * 50, -24, s * 24, -18); c.lineWidth = 15; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = MESSING; c.stroke(); }
  const p = q => { q.moveTo(-36, 16); q.quadraticCurveTo(-34, -26, -7, -30); q.lineTo(-5, -40); q.lineTo(-16, -46); q.lineTo(-16, -53); q.lineTo(16, -53); q.lineTo(16, -46); q.lineTo(5, -40); q.lineTo(7, -30); q.quadraticCurveTo(34, -26, 36, 16); q.closePath(); };
  const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, "#ffe680"); g.addColorStop(0.35, "#ffd042"); g.addColorStop(1, "#e08a1a"); form(c, p, g, 3.4, true);
  form(c, q => q.roundRect(-39, 11, 78, 9, 4), "#ffe27a", 3); c.beginPath(); c.moveTo(-24, 4); c.quadraticCurveTo(-22, -14, -12, -20); c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,.85)"; c.stroke();
}
function klirr(c, r, u, y) { if (u <= 0) return; c.save(); c.lineCap = "round"; for (const a of [-2.75, -0.35, -0.05]) { c.beginPath(); c.moveTo(cos(a) * r * 1.5, y + sin(a) * r * 1.5); c.lineTo(cos(a) * r * 1.75, y + sin(a) * r * 1.75); c.lineWidth = r * 0.09; c.strokeStyle = MESSING; c.stroke(); } c.restore(); }
