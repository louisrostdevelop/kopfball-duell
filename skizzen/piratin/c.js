// Käpt'n Welle: Ihre Haare sind das Meer, und ihr Piratenhut ist ein Schiff, das darin schwimmt.
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, headClip, mouthStd, whiteOutside } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const C = { skin: "#d99a6c", hair: "#1583d8" };
const ROT = "#ec3150", GOLD = "#ffc933", HOLZ = "#8a4527", CREME = "#fff3d2";
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ph = (k, a, b) => cl((k - a) / (b - a));
const sm = p => p * p * (3 - 2 * p);
const lerp = (a, b, p) => a + (b - a) * p;
const jit = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };

// Seegang je Stimmung: See (hell, dunkel), Wellenhöhe, Tempo, Schiff (Neigung, Tiefgang), Segel (Wind 0..1)
const SEE = {
  "":    { hell: "#3db5ff", tief: "#0f62c4", amp: 0.07, v: 2.2, neig: 0, tief2: 0, wind: 0.55 },
  happy: { hell: "#5cdcff", tief: "#1482e0", amp: 0.075, v: 5, neig: -0.08, tief2: -0.07, wind: 0.8 },
  sad:   { hell: "#86a9c9", tief: "#466c99", amp: 0.018, v: 1.1, neig: 0.27, tief2: 0.15, wind: 0 },
  angry: { hell: "#3a6cf0", tief: "#22248f", amp: 0.13, v: 7, neig: -0.17, tief2: -0.04, wind: 1.1 },
};

// ---------- Schiff ---------- Einheit 1 = Kopfradius, Nullpunkt = Mitte der Wasserlinie, Bug nach rechts
function rumpf(c) {
  c.beginPath(); c.moveTo(-1.0, -0.52);
  c.quadraticCurveTo(-0.86, -0.5, -0.72, -0.4); c.quadraticCurveTo(0, -0.2, 0.68, -0.38);
  c.quadraticCurveTo(0.95, -0.46, 1.16, -0.62);
  c.quadraticCurveTo(1.08, 0.02, 0.66, 0.2); c.lineTo(-0.66, 0.2); c.quadraticCurveTo(-0.98, 0.0, -1.0, -0.52); c.closePath();
}
function segel(c, wind, t) {
  const b = 0.1 + wind * 0.2, z = Math.sin(t * 5) * 0.025 * (0.4 + wind);
  c.beginPath();
  if (wind <= 0.01) { // Flaute: hängt schlaff
    c.moveTo(-0.44, -0.86); c.lineTo(0.44, -0.86); c.quadraticCurveTo(0.3, -0.62, 0.4, -0.42);
    c.quadraticCurveTo(0.2, -0.5, 0.06, -0.38); c.quadraticCurveTo(-0.12, -0.5, -0.36, -0.4); c.quadraticCurveTo(-0.28, -0.64, -0.44, -0.86);
  } else {
    c.moveTo(-0.46, -0.9); c.lineTo(0.46, -0.9); c.quadraticCurveTo(0.5 + b + z, -0.62, 0.54, -0.33);
    c.quadraticCurveTo(0.05 + b, -0.45 + z, -0.5, -0.33); c.quadraticCurveTo(-0.44 + b + z, -0.62, -0.46, -0.9);
  }
  c.closePath();
}
function wimpel(c, wind, t) {
  const w = Math.sin(t * 7) * 0.04 * (0.3 + wind), h = wind <= 0.01;
  c.beginPath(); c.moveTo(0, -1.12);
  if (h) { c.quadraticCurveTo(0.08, -1.06, 0.08, -0.92); c.lineTo(0, -0.95); }
  else { c.quadraticCurveTo(0.16, -1.18 + w, 0.36, -1.05 + w); c.quadraticCurveTo(0.16, -1.0 - w, 0, -0.96); }
  c.closePath();
}
function schiffRand(c, lw, wind, t) {
  c.save(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.8; c.lineJoin = c.lineCap = "round";
  rumpf(c); c.stroke(); segel(c, wind, t); c.stroke(); wimpel(c, wind, t); c.stroke();
  c.beginPath(); c.moveTo(0, -0.3); c.lineTo(0, -1.12); c.lineWidth = lw * 3.4; c.stroke(); c.restore();
}
function schiffHinten(c, lw, wind, t) {
  c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.moveTo(0, -0.2); c.lineTo(0, -1.12); stroke(c, lw * 1.7);
  wimpel(c, wind, t); c.fillStyle = GOLD; c.fill(); stroke(c, lw * 0.7);
  segel(c, wind, t); c.fillStyle = ROT; c.fill();
  c.save(); segel(c, wind, t); c.clip();
  c.fillStyle = "rgba(90,0,50,.28)"; c.fillRect(-0.7, -0.47, 1.6, 0.2);
  // Das Schatzkreuz
  const cx = wind > 0.01 ? 0.04 + wind * 0.13 : 0, s = 0.145;
  c.beginPath(); c.moveTo(cx - s, -0.66 - s); c.lineTo(cx + s, -0.66 + s); c.moveTo(cx + s, -0.66 - s); c.lineTo(cx - s, -0.66 + s);
  c.strokeStyle = CREME; c.lineWidth = 0.105; c.stroke();
  c.beginPath(); c.moveTo(-0.36, -0.82); c.lineTo(-0.1, -0.82); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 0.05; c.stroke();
  c.restore();
  segel(c, wind, t); stroke(c, lw * 0.85);
}
function schiffVorn(c, lw, luken) {
  rumpf(c); const g = c.createLinearGradient(0, -0.5, 0, 0.2); g.addColorStop(0, shade(HOLZ, 0.14)); g.addColorStop(1, shade(HOLZ, -0.35)); c.fillStyle = g; c.fill();
  c.save(); rumpf(c); c.clip();
  c.beginPath(); c.moveTo(-1.0, -0.47); c.quadraticCurveTo(-0.86, -0.46, -0.72, -0.36); c.quadraticCurveTo(0, -0.16, 0.68, -0.34); c.quadraticCurveTo(0.95, -0.42, 1.16, -0.58);
  c.strokeStyle = GOLD; c.lineWidth = 0.2; c.stroke();
  c.beginPath(); c.moveTo(-1.0, -0.36); c.quadraticCurveTo(-0.84, -0.32, -0.7, -0.24); c.quadraticCurveTo(0, -0.05, 0.68, -0.23); c.quadraticCurveTo(0.95, -0.3, 1.16, -0.45);
  stroke(c, lw * 0.5); c.restore();
  rumpf(c); stroke(c, lw);
  [-0.46, 0.02, 0.5].forEach((x, i) => { const y = -0.03 - Math.abs(x) * 0.12; circ(c, x, y, luken ? 0.1 : 0.075); c.fillStyle = luken ? "#ffe98a" : INK; c.fill(); c.lineWidth = lw * 0.55; c.strokeStyle = luken ? INK : GOLD; c.stroke(); });
}
/** Ganzes Schiff frei im Raum; ball(c) zeichnet etwas ins Deck (zwischen Segel und Bordwand) */
function schiff(c, x, y, s, dir, neig, wind, t, ball, luken) {
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.rotate(neig);
  const lw = 0.08; schiffRand(c, lw, wind, t); schiffHinten(c, lw, wind, t);
  if (ball) { c.save(); c.scale(1 / s, 1 / s); ball(c); c.restore(); }
  schiffVorn(c, lw, luken); c.restore();
}

// ---------- Kopf ----------
const lok = (c, x, y, r, dir, f) => { c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round"; f(); c.restore(); };
function wasser(c, S, o) { const g = c.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, S.hell); g.addColorStop(0.75, S.tief); g.addColorStop(1, shade(S.tief, -0.2)); return g; }
const hoehe = (S, o, x) => Math.sin(x * 6.2 - (o.t || 0) * S.v) * S.amp;

function haarHinten(c, S, o) {
  const w = Math.sin((o.t || 0) * S.v * 0.8) * (0.02 + S.amp * 0.5), st = o.mood === "sad" ? 0.32 : o.mood === "angry" ? -0.16 : 0;
  // Brecher am Hinterkopf: läuft nach hinten aus und rollt sich am Ende ein
  const pfad = () => {
    c.beginPath(); c.moveTo(0.1, -0.95); c.bezierCurveTo(-0.7, -1.12, -1.14, -0.75, -1.08, -0.1);
    c.bezierCurveTo(-1.08, 0.1, -1.06, 0.3, -1.16, 0.4 + w);                                      // Tal vor dem Kamm
    c.bezierCurveTo(-1.24, 0.46 + w, -1.36, 0.36 + w, -1.26, 0.2 + w + st * 0.6);                  // eingerollte Spitze
    c.bezierCurveTo(-1.44, -0.06 + w + st, -1.78, 0.12 + w + st, -1.66, 0.52 + w);                // Kamm
    c.bezierCurveTo(-1.54, 0.94 + w, -0.95, 1.12, -0.35, 0.98); c.closePath();
  };
  pfad(); c.strokeStyle = "#fff"; c.lineWidth = 0.24; c.stroke(); c.fillStyle = wasser(c, S, o); c.fill();
  c.save(); pfad(); c.clip();
  c.strokeStyle = "#fff"; c.lineWidth = 0.23; c.beginPath(); c.moveTo(-1.26, 0.22 + w + st * 0.6); c.bezierCurveTo(-1.44, -0.05 + w + st, -1.77, 0.13 + w + st, -1.66, 0.5 + w); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 0.06;
  c.beginPath(); c.moveTo(-1.42, 0.5 + w); c.bezierCurveTo(-1.32, 0.76 + w, -1.08, 0.72, -0.98, 0.45); c.stroke();
  c.restore(); pfad(); stroke(c, 0.085);
  // kleine Welle vorn am Kinn
  const v = () => { c.beginPath(); c.moveTo(0.7, -0.6); c.bezierCurveTo(1.12, -0.5, 1.2, -0.1, 1.14, 0.16); c.bezierCurveTo(1.12, 0.3, 1.24, 0.34, 1.32, 0.24 - w); c.bezierCurveTo(1.44, 0.5 - w, 1.16, 0.7, 0.86, 0.56); c.closePath(); };
  v(); c.strokeStyle = "#fff"; c.lineWidth = 0.24; c.stroke(); c.fillStyle = wasser(c, S, o); c.fill(); stroke(c, 0.085);
}
// Meer vorn: oben Wellengang, unten drei eingerollte Brecher als Pony
function meer(c, S, o) {
  const h = x => hoehe(S, o, x), spitz = o.mood === "angry" ? 0.07 : 0;
  c.beginPath(); c.moveTo(-1.08, 0.24);
  c.bezierCurveTo(-1.16, -0.3, -1.14, -0.55, -1.0, -0.72 + h(-1));
  for (let i = 1; i <= 8; i++) { const x0 = -1 + (i - 1) * 0.25, x1 = -1 + i * 0.25; const y1 = -0.72 - (1 - x1 * x1) * 0.12 + h(x1); c.quadraticCurveTo((x0 + x1) / 2, -0.78 - (1 - ((x0 + x1) / 2) ** 2) * 0.12 + h((x0 + x1) / 2) - spitz, x1, y1); }
  c.bezierCurveTo(1.12, -0.5, 1.12, -0.3, 1.06, -0.04);
  c.bezierCurveTo(1.0, -0.24, 0.9, -0.36, 0.76, -0.42); c.bezierCurveTo(0.68, -0.32, 0.56, -0.3, 0.46, -0.36);
  c.bezierCurveTo(0.36, -0.46, 0.22, -0.5, 0.1, -0.48); c.bezierCurveTo(0.02, -0.34, -0.14, -0.3, -0.28, -0.38);
  c.bezierCurveTo(-0.38, -0.46, -0.5, -0.46, -0.6, -0.42); c.bezierCurveTo(-0.64, -0.24, -0.76, -0.2, -0.84, -0.14); c.bezierCurveTo(-0.86, 0.02, -0.94, 0.14, -1.08, 0.24); c.closePath();
}
function schaum(c, S, o) {
  const h = x => hoehe(S, o, x);
  c.save(); meer(c, S, o); c.clip();
  c.beginPath(); c.moveTo(-1.3, 0.4); for (let i = 0; i <= 26; i++) { const x = -1.17 + i * 0.09; c.lineTo(x, -0.5 - (1 - x * x) * 0.1 - Math.abs(Math.sin(x * 3.4 + (o.t || 0) * S.v * 0.35)) * (0.07 + S.amp * 0.6)); } c.lineTo(1.3, 0.4); c.closePath();
  c.globalAlpha = 0.55; c.fillStyle = S.tief; c.fill(); c.globalAlpha = 1; c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.055; c.stroke();
  c.strokeStyle = "#fff"; c.lineWidth = o.mood === "sad" ? 0.1 : 0.17; c.beginPath();
  for (let i = 0; i <= 20; i++) { const x = -1.05 + i * 0.105; c.lineTo(x, -0.75 - (1 - x * x) * 0.12 + h(x)); } c.stroke();
  if (o.mood !== "sad") { c.fillStyle = "#fff"; for (let i = 0; i < 6; i++) { const x = -0.86 + i * 0.35; circ(c, x, -0.66 - (1 - x * x) * 0.12 + h(x), 0.05 + 0.035 * jit(i)); c.fill(); } }
  c.restore();
}
const stil = {
  back(c, _c, x, y, r, dir, lw, o) { const S = SEE[o.mood || ""]; lok(c, x, y, r, dir, () => haarHinten(c, S, o)); },
  face: {
    blushCol: "#ff5f6d", brow: "none", eyeS: 1.06,
    under(c, _c, x, y, r, dir, lw, o, P) { // Sommersprossen
      c.fillStyle = "rgba(130,62,30,.6)";
      [[-0.5, 0.2], [-0.4, 0.27], [-0.32, 0.19], [0.5, 0.2], [0.4, 0.27], [0.32, 0.19]].forEach(([a, b]) => { circ(c, P.fx + a * r, y + b * r, r * 0.026); c.fill(); });
    },
    mouth(c, _c, x, y, r, dir, lw, o, P) {
      const mx = P.fx, my = y + r * 0.46, m = P.mood;
      if (m) return mouthStd(c, mx, my, r, dir, lw, m, m === "happy" ? 1.15 : m === "angry" ? 1.35 : 1.15);
      // schiefes Grinsen mit Goldzahn
      c.beginPath(); c.moveTo(mx - dir * r * 0.24, my); c.quadraticCurveTo(mx + dir * r * 0.06, my + r * 0.3, mx + dir * r * 0.32, my - r * 0.1); c.quadraticCurveTo(mx + dir * r * 0.05, my + r * 0.06, mx - dir * r * 0.24, my); c.closePath();
      c.fillStyle = "#fff"; c.fill(); stroke(c, lw * 0.8);
      c.fillStyle = GOLD; c.fillRect(mx + dir * r * 0.08 - r * 0.045, my + r * 0.035, r * 0.09, r * 0.075);
    },
  },
  front(c, _c, x, y, r, dir, lw, o) {
    const S = SEE[o.mood || ""], t = o.t || 0, L = 0.085, froh = o.mood === "happy";
    // Augenklappe: hinteres Auge; bei Freude hochgeschoben (darunter ist alles gesund, sie trägt sie nur zum Angeben)
    const ax = 0.14 - 0.285, ay = froh ? -0.45 : -0.03;
    lok(c, x, y, r, dir, () => {
      headClip(c, 0, 0, 1, L);
      c.beginPath(); c.moveTo(-1.05, froh ? -0.18 : 0.12); c.quadraticCurveTo(-0.6, ay - 0.02, ax, ay - 0.1); c.quadraticCurveTo(0.5, froh ? -0.52 : -0.4, 1.0, -0.62); stroke(c, 0.075);
      c.beginPath(); c.moveTo(ax - 0.25, ay - 0.17); c.quadraticCurveTo(ax, ay - 0.27, ax + 0.25, ay - 0.19); c.bezierCurveTo(ax + 0.27, ay + 0.1, ax + 0.12, ay + 0.27, ax, ay + 0.27); c.bezierCurveTo(ax - 0.14, ay + 0.27, ax - 0.28, ay + 0.08, ax - 0.25, ay - 0.17); c.closePath();
      c.fillStyle = "#2a2147"; c.fill(); stroke(c, 0.06);
      c.beginPath(); c.moveTo(ax - 0.14, ay - 0.1); c.quadraticCurveTo(ax - 0.02, ay - 0.16, ax + 0.08, ay - 0.13); c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 0.045; c.stroke();
      c.restore();
    });
    // Schiff und Meer
    lok(c, x, y, r, dir, () => {
      const neig = S.neig + Math.sin(t * S.v * 0.9) * (0.02 + S.amp * 0.7), sy = -0.78 + S.tief2 + Math.sin(t * S.v) * S.amp * 0.5;
      whiteOutside(c, 0, 0, 1, () => meer(c, S, o), L);
      if (!o.ohneSchiff) {
        c.save(); c.beginPath(); c.rect(-3, -4, 6, 8); c.arc(0, 0, 0.99, 0, TAU); c.clip("evenodd");
        c.translate(0.0, sy); c.rotate(neig); c.scale(0.92, 0.92); schiffRand(c, L, S.wind, t); c.restore();
        c.save(); c.beginPath(); c.rect(-3, -4, 6, 3.42); c.clip(); c.translate(0.0, sy); c.rotate(neig); c.scale(0.92, 0.92); schiffHinten(c, L, S.wind, t); schiffVorn(c, L, o.mood === "angry"); c.restore();
      }
      meer(c, S, o); c.fillStyle = wasser(c, S, o); c.fill(); schaum(c, S, o); meer(c, S, o); stroke(c, L);
      if (o.mood === "angry") [[-1.12, -1.0], [1.1, -0.98]].forEach(([a, b], i) => tropfen(c, a, b + Math.sin(t * 5 + i) * 0.05, 0.1, L * 0.6));
      // Goldohrring
      const sw = Math.sin(t * S.v) * 0.1; c.save(); c.translate(-0.93, 0.36); c.rotate(sw);
      c.beginPath(); c.arc(0, 0.15, 0.135, 0, TAU); stroke(c, 0.15); c.strokeStyle = GOLD; c.lineWidth = 0.075; c.stroke(); c.restore();
    });
    // Braue über dem freien Auge
    if (!froh) lok(c, x, y, r, dir, () => { const n = { "": [-0.33, -0.36], sad: [-0.42, -0.27], angry: [-0.15, -0.4] }[o.mood || ""];
      c.beginPath(); c.moveTo(0.21, n[0]); c.quadraticCurveTo(0.42, (n[0] + n[1]) / 2 - 0.05, 0.64, n[1]); c.strokeStyle = shade(S.tief, -0.45); c.lineWidth = o.mood === "sad" ? 0.1 : 0.13; c.stroke(); });
  },
};
function tropfen(c, x, y, s, lw) { c.beginPath(); c.moveTo(x, y - s * 1.5); c.quadraticCurveTo(x + s * 1.3, y + s, x, y + s); c.quadraticCurveTo(x - s * 1.3, y + s, x, y - s * 1.5); c.closePath(); c.strokeStyle = "#fff"; c.lineWidth = lw * 3; c.stroke(); c.fillStyle = "#7fe0ff"; c.fill(); stroke(c, lw); }
const kopf = (c, x, y, r, o = {}) => drawStyledHead(c, C, stil, x, y, r, o);

// ---------- Super ----------
function muenze(c, x, y, r, dreh = 0) { const w = Math.max(0.25, Math.abs(Math.cos(dreh))); c.beginPath(); c.ellipse(x, y, r * w, r, 0, 0, TAU); c.fillStyle = GOLD; c.fill(); stroke(c, Math.max(1.4, r * 0.22)); if (w > 0.5) { c.beginPath(); c.ellipse(x, y, r * w * 0.55, r * 0.55, 0, 0, TAU); c.strokeStyle = "#d98a00"; c.lineWidth = r * 0.16; c.stroke(); } }
function kreuz(c, x, y, s) { // liegt perspektivisch auf dem Rasen
  c.save(); c.translate(x, y); c.scale(1, 0.5); c.lineCap = "round";
  for (const [w, f] of [[34, INK], [26, CREME], [15, ROT]]) { c.strokeStyle = f; c.lineWidth = w * s; c.beginPath(); c.moveTo(-38 * s, -38 * s); c.lineTo(38 * s, 38 * s); c.moveTo(38 * s, -38 * s); c.lineTo(-38 * s, 38 * s); c.stroke(); }
  c.restore();
}
function spritzer(c, x, y, p, n, s) { // Fontäne aus Rasen-Gischt
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i++) { const a = lerp(-2.7, -0.44, (i + 0.5) / n), v = (0.7 + jit(i) * 0.6) * s; const px = x + Math.cos(a) * (v * p * 1.1 + 62), py = y + Math.sin(a) * v * (p * 2.2 - p * p * 1.9); circ(c, px, Math.min(py, y), (5 + jit(i + 9) * 7) * (1 - p * 0.55)); c.fillStyle = i % 3 ? "#eafff0" : "#7df09a"; c.fill(); stroke(c, 2.5); }
}
function bugwelle(c, x, y, dir, t) { // Rasen schlägt Wellen um das Segel
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = "round";
  c.beginPath(); c.moveTo(-150, 10); c.quadraticCurveTo(-100, -6 + Math.sin(t * 9) * 3, -70, 4); c.quadraticCurveTo(-46, -18, -22, -2); c.quadraticCurveTo(20, -14, 44, -4);
  c.quadraticCurveTo(66, -44, 98, -30); c.quadraticCurveTo(82, -24, 90, -6); c.quadraticCurveTo(98, 8, 118, 12); c.quadraticCurveTo(0, 32, -150, 10); c.closePath();
  c.fillStyle = "#2fc765"; c.fill(); stroke(c, 5);
  c.strokeStyle = "#fff"; c.lineWidth = 7; c.beginPath(); c.moveTo(48, -6); c.quadraticCurveTo(68, -38, 90, -29); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(-128, 8); c.quadraticCurveTo(-98, -1, -72, 9); c.quadraticCurveTo(-46, -8, -22, 6); c.stroke(); c.restore();
}

function flosse(c, x, y, s, neig, t) { // unter dem Rasen: nur das Segel schaut heraus
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(neig); const lw = 0.055; c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = lw * 2.8;
  segel(c, 1.1, t); c.stroke(); wimpel(c, 1.1, t); c.stroke(); schiffHinten(c, lw, 1.1, t); c.restore();
}
const KOPF_Y = 586;
function superBild(c, k, F) {
  const { G, W, GOAL_W, dir } = F, t = k * 1.8;
  c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
  const S = 420, V = 1320, X0 = 478, Y0 = 560, X1 = V - 180, X2 = V + 220, TOR = W - GOAL_W;
  const flug = ph(k, 0.06, 0.35), tauch = ph(k, 0.35, 0.58), sprung = ph(k, 0.58, 0.8), netz = ph(k, 0.8, 1);
  const bogen = p => [lerp(X0, X1, p), lerp(Y0, G - 20, p) - Math.sin(p * Math.PI) * 150];
  // Schatzkarten-Weg: Striche bis zum Kreuz. Was schon befahren ist, verblasst zu Gischt.
  const an = ph(k, 0, 0.05), weg = [];
  for (let i = 0; i < 13; i++) { const p = i / 13, a = bogen(p + 0.012), b = bogen(p + 0.05); weg.push([a, b, flug > p]); }
  for (let i = 0; i < 8; i++) { const x = lerp(X1 + 14, X2 - 46, i / 7.4); weg.push([[x, G + 14], [x + 28, G + 14], tauch * (X2 - X1) > x - X1]); }
  if (sprung < 1) { c.lineCap = "round"; const kz = 0.9 + 0.12 * Math.sin(t * 9);
    kreuz(c, X2, G + 12, kz * (an ** 0.5 || 0.01));
    weg.forEach(([a, b, vorbei], i) => { if (i / weg.length > an * 1.05) return; if (vorbei) { c.globalAlpha = 0.8; for (const q of [a, b]) { circ(c, q[0], q[1], 4 + jit(i) * 3); c.fillStyle = "#e8fbff"; c.fill(); } c.globalAlpha = 1; return; }
      for (const [w, f] of [[21, INK], [15, CREME], [9, ROT]]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } });
  }
  // Köpfe
  const weit = k > 0.05 && k < 0.88;
  const hops = netz > 0 ? Math.abs(Math.sin(netz * Math.PI * 1.5)) * 46 : 0;
  kopf(c, S, KOPF_Y - hops, 54, { dir: 1, look: 0, mood: netz > 0 ? "happy" : weit ? "angry" : "", t, ohneSchiff: weit });
  verteidiger(c, V, KOPF_Y - Math.sin(ph(k, 0.4, 0.58) * Math.PI) * 60, 54, k, flug, tauch, sprung);
  // Schiff + Ball
  const wank = Math.sin(t * 8) * 0.05;
  const ball = (cc) => drawBall(cc, "klassik", 6, -30, 24, t * 3);
  if (k <= 0.05) drawBall(c, "klassik", 512, 600, 24, 0);
  else if (flug < 1) { const [x, y] = bogen(flug), [x3, y3] = bogen(flug + 0.02); schiff(c, x, y + 14, 74, 1, Math.atan2(y3 - y, x3 - x) * 0.75 + wank, 1, t, ball); }
  else if (tauch < 1) {
    const x = lerp(X1, X2, tauch), tief = Math.min(1, tauch * 6, (1 - tauch) * 9);
    c.save(); c.beginPath(); c.rect(0, 0, W, G + 6); c.clip(); flosse(c, x, G + 4 + 46 + 60 * (1 - tief), 138, wank + 0.04, t); c.restore();
    bugwelle(c, x, G + 4, 1, t);
    spritzer(c, X1, G, ph(tauch, 0, 0.45), 9, 90);
  } else {
    const p = sprung, bx = lerp(X2, TOR + 50, p), by = G - 10 - Math.sin(Math.min(1, p * 0.8) * Math.PI) * 150 - p * 20;
    // Schiff springt wie ein Delfin heraus und taucht wieder ab, der Ball fliegt ins Tor
    const sp = ph(k, 0.58, 0.84);
    spritzer(c, X2, G, ph(k, 0.58, 0.84), 13, 130);
    if (sp < 1) { c.save(); c.beginPath(); c.rect(0, 0, W, G + 8); c.clip(); schiff(c, X2 + sp * 20, G + 40 - Math.sin(sp * Math.PI) * 86, 80, 1, lerp(-0.6, 0.35, sp), 1, t, null); c.restore(); bugwelle(c, X2, G + 6, 1, t); }
    if (p < 1) for (let i = 1; i <= 6; i++) { const q = p - i * 0.09; if (q > 0) muenze(c, lerp(X2, TOR + 50, q), G - 10 - Math.sin(Math.min(1, q * 0.8) * Math.PI) * 150 - q * 20, 12 - i, i + t * 6); }
    const f = netz; drawBall(c, "klassik", bx + Math.min(18, f * 90), f > 0 ? Math.min(G - 24, by + f * f * 420) : by, 24, t * 7);
    if (f > 0) for (let i = 0; i < 16; i++) { // Schatz im Netz
      const a = lerp(-2.9, -0.3, i / 15), v = 90 + jit(i) * 110, px = TOR + 45 + Math.cos(a) * v * f * 1.1, py = 560 + Math.sin(a) * v * f * 1.9 + 210 * f * f; muenze(c, px, Math.min(G - 8, py), 8 + jit(i + 4) * 7, i + t * 5); }
  }
  c.restore();
}
function verteidiger(c, x, y, r, k, flug, tauch, sprung) {
  const lw = r * 0.085; circ(c, x, y, r + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, x, y, r); c.fillStyle = "#b9c2d3"; c.fill(); circ(c, x, y, r - lw / 2); stroke(c, lw);
  const d = sprung > 0.15 ? 1 : -1, unten = tauch > 0 && sprung <= 0.15 ? 1 : 0, fx = x + d * r * 0.14;
  [-1, 1].forEach(s => { c.beginPath(); c.ellipse(fx + s * r * 0.27, y - 2, r * 0.18, r * 0.22, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, fx + s * r * 0.27 + (unten ? (tauch > 0.5 ? 3 : -3) : d * 4), y - 2 + unten * 5, r * 0.1); c.fillStyle = INK; c.fill(); });
  if (tauch > 0) { c.beginPath(); c.ellipse(fx, y + r * 0.46, r * 0.11, r * 0.14, 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); stroke(c, 3); } else { c.beginPath(); c.moveTo(fx - 10, y + r * 0.45); c.lineTo(fx + 10, y + r * 0.45); stroke(c, lw); }
}

// ---------- Jubel ----------
function woge(c, y, b, h, t, S, vorn) { // Wasserstreifen, nach unten auslaufend
  c.beginPath(); c.moveTo(-b, y + h); for (let i = 0; i <= 24; i++) { const x = -b + (i / 24) * 2 * b, rand = 1 - Math.abs(x / b) ** 4; c.lineTo(x, y + h - (h + Math.sin(x * 0.11 + t) * h * 0.22) * rand); } c.quadraticCurveTo(0, y + h * 1.75, -b, y + h); c.closePath();
  c.lineJoin = "round"; c.strokeStyle = "#fff"; c.lineWidth = 8; c.stroke(); const g = c.createLinearGradient(0, y, 0, y + h * 1.5); g.addColorStop(0, S.hell); g.addColorStop(1, S.tief); c.fillStyle = g; c.fill(); stroke(c, 3);
  c.beginPath(); for (let i = 3; i <= 21; i++) { const x = -b + (i / 24) * 2 * b, rand = 1 - Math.abs(x / b) ** 4; c.lineTo(x, y + h - (h + Math.sin(x * 0.11 + t) * h * 0.22) * rand + 5); } c.strokeStyle = "#fff"; c.lineWidth = 3.5; c.lineCap = "round"; c.stroke();
}
// Das Schiff verlässt den Kopf und umsegelt sie einmal ganz (hinten kleiner, vorn größer)
function torreaktion(c, r, k, dir) {
  c.save(); c.scale(dir, 1); const t = k * 2.4, p = ph(k, 0.12, 0.88), a = -Math.PI / 2 + sm(p) * TAU, weg = p > 0 && p < 1;
  const hop = Math.abs(Math.sin(k * Math.PI * 3)) * r * 0.16, pos = q => [Math.cos(q) * r * 0.88, lerp(-r * 0.95, r * 0.55, (Math.sin(q) + 1) / 2)];
  const [sx, sy] = pos(a), vorn = Math.sin(a) > -0.15, gr = r * lerp(0.62, 0.86, (Math.sin(a) + 1) / 2), sd = -Math.sin(a) >= 0 ? 1 : -1;
  const spur = teil => { const pk = []; for (let i = 0; i < 40; i++) { const q = a - i * 0.055; if (q < -Math.PI / 2 || (Math.sin(q) > -0.15) !== teil) continue; pk.push([...pos(q), 1 - i / 40]); }
    c.lineCap = "round"; for (const [m, f] of [[0.42, INK], [0.3, "#fff"], [0.15, "#3db5ff"]]) for (let i = 1; i < pk.length; i++) { c.beginPath(); c.moveTo(pk[i - 1][0], pk[i - 1][1] + r * 0.1); c.lineTo(pk[i][0], pk[i][1] + r * 0.1); c.strokeStyle = f; c.lineWidth = r * m * pk[i][2] ** 0.6; c.stroke(); } };
  if (weg) { spur(false); if (!vorn) schiff(c, sx, sy, gr, sd, 0, 1, t); }
  kopf(c, 0, -hop, r, { dir: 1, look: a, mood: "happy", t, ohneSchiff: weg });
  if (weg) { spur(true); if (vorn) schiff(c, sx, sy, gr, sd, Math.sin(t * 9) * 0.08, 1, t); }
  c.restore();
}
// Meister: Aus dem Meer steigt ihr Schiff in groß, sie steht im Bug, das Segel mit dem Kreuz fällt, Gold regnet
function meister(c, r, k, dir) {
  c.save(); c.scale(dir, 1); const t = k * 3, auf = sm(ph(k, 0.0, 0.4)), voll = sm(ph(k, 0.35, 0.65)), s = r * 1.9, y = lerp(r * 3.4, r * 1.25, auf), neig = Math.sin(t * 3) * 0.05;
  const S = SEE.happy;
  c.save(); c.beginPath(); c.rect(-90, -130, 180, 130 + r * 1.62); c.clip();
  c.translate(0, y); c.rotate(neig);
  // Mast und fallendes Großsegel
  const oben = -r * 4.5, sh = r * lerp(0.3, 2.9, voll), b = r * 1.35;
  const sg = () => { c.beginPath(); c.moveTo(-b, oben + r * 0.45); c.lineTo(b, oben + r * 0.45); c.quadraticCurveTo(b * (1.0 + 0.2 * voll), oben + r * 0.45 + sh * 0.5, b * 1.05, oben + r * 0.45 + sh); c.quadraticCurveTo(0, oben + r * 0.45 + sh * 0.86, -b * 1.05, oben + r * 0.45 + sh); c.quadraticCurveTo(-b * (1.0 + 0.2 * voll), oben + r * 0.45 + sh * 0.5, -b, oben + r * 0.45); c.closePath(); };
  c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, oben); stroke(c, 7);
  sg(); c.strokeStyle = "#fff"; c.lineWidth = 9; c.stroke(); c.fillStyle = ROT; c.fill(); c.save(); sg(); c.clip();
  c.strokeStyle = "rgba(90,0,50,.22)"; c.lineWidth = r * 0.3; for (const i of [-1, 0, 1]) { c.beginPath(); c.moveTo(i * r * 0.9, oben); c.lineTo(i * r * 0.95, 0); c.stroke(); } 
  const xs = r * 0.42 * voll, xy = oben + r * 1.12; if (voll > 0.3) { c.beginPath(); c.moveTo(-xs, xy - xs); c.lineTo(xs, xy + xs); c.moveTo(xs, xy - xs); c.lineTo(-xs, xy + xs); c.strokeStyle = CREME; c.lineWidth = r * 0.3; c.stroke(); }
  c.restore(); sg(); stroke(c, 3);
  kopf(c, 0, -r * 1.3 - Math.abs(Math.sin(t * 4)) * r * 0.12 * voll, r * 0.92, { dir: 1, look: -0.6, mood: "happy", t, ohneSchiff: true });
  c.scale(s, s); c.save(); c.scale(1.0, 1); rumpf(c); c.strokeStyle = "#fff"; c.lineWidth = 0.16; c.stroke(); schiffVorn(c, 0.05, true); c.restore(); c.restore();
  woge(c, r * 1.05, 76, r * 0.55, t * 4, S);
  if (voll > 0) for (let i = 0; i < 16; i++) { const q = (jit(i) + voll * 0.7 + t * 0.12) % 1, x = (i % 2 ? 1 : -1) * (44 + jit(i + 20) * 30); if (q * 1.05 < ph(k, 0.4, 0.7) * 1.1) muenze(c, x, -108 + q * 165, 4 + jit(i + 7) * 3, t * 4 + i); }
  c.restore();
}

export default {
  id: "piratin", name: "Käpt'n Welle", superName: "Kurs aufs Kreuz",
  idee: "Ihre Haare sind das Meer, und ihr Piratenhut ist ein echtes Schiff, das darauf segelt. Beim Super legt es ab und taucht unter dem Gegner durch.",
  regel: "Beim Schuss erscheint ein gestrichelter Weg mit rotem Kreuz 220 px hinter dem Gegner (höchstens 100 px vor der Torlinie). Der Ball segelt 0,5 s im Bogen, taucht 180 px vor ihm in den Rasen, fährt 0,4 s darunter durch (nur das Segel schaut heraus) und springt am Kreuz in 0,4 s ins Tor. Das Kreuz bleibt liegen, wo es beim Schuss stand.",
  abwehr: "Vor dem Abtauchen köpfen oder sich aufs Kreuz stellen; unter dem Rasen ist der Ball nicht zu berühren. Preis: 1,1 s seekrank (grünes Gesicht, der Kopf schwankt, 40 % langsamer).",
  kopf, super: superBild, torreaktion, meister,
};
