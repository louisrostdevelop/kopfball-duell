// Skizze Sterneköchin (Fassung a): die Kochmütze ist ein Soufflé – geht auf bei Freude, fällt zusammen bei Trauer, dampft bei Wut
import { INK, TAU, circ, shade, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead, mouthStd, star } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const ROT = "#f0303c", GOLD = "#ffcf2e", HAAR = "#8c2440", SIRUP = "#f39a1d", TEIG = "#f6c56b", KRUSTE = "#c9772b";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const phase = (k, a, b) => clamp((k - a) / (b - a)), weich = k => k * k * (3 - 2 * k);
const feder = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-5 * k) * Math.cos(k * 11);

// ---------- Mütze ----------
// Stützpunkte in Kopfradien (Blick nach rechts): Ansatz, dann drei Bäusche. VOLL: prall, SCHLAFF: nach hinten umgekippt
const VOLL = [-0.76, -0.82, -1.62, -0.92, -1.6, -1.86, -0.8, -1.8, -0.62, -2.38, 0.5, -2.42, 0.68, -1.84, 1.6, -1.92, 1.62, -0.92, 0.76, -0.82];
const SCHLAFF = [-0.76, -0.82, -1.02, -0.86, -1.02, -0.18, -1.36, -0.12, -1.95, -0.06, -1.98, -1.3, -0.74, -1.26, -0.1, -1.44, 0.86, -1.3, 0.76, -0.82];
const HUT = { "": { h: 0.78, w: 0.88, s: 0, l: -0.05 }, happy: { h: 1.04, w: 1.02, s: 0, l: 0 }, sad: { h: 1, w: 0.92, s: 1, l: 0 }, angry: { h: 0.72, w: 0.78, s: 0, l: 0 } };
function muetze(x, y, r, dir, o) {
  const m = o.mood || "", t = o.t || 0, H = { ...HUT[m], ...(o.hut || {}) };
  const wipp = m === "happy" ? 0.05 * Math.sin(t * 9) : m === "angry" ? 0.02 * Math.sin(t * 24) : 0.018 * Math.sin(t * 2.4);
  const lehn = H.l + (m === "angry" ? 0.025 * Math.sin(t * 17) : 0.03 * Math.sin(t * 1.9 + 1)) * (1 - H.s * 0.5);
  const P = [];
  for (let i = 0; i < VOLL.length; i += 2) {
    const px = mix(VOLL[i], SCHLAFF[i], H.s), py = mix(VOLL[i + 1], SCHLAFF[i + 1], H.s), v = -(py + 0.82);
    P.push(x + dir * r * (px * mix(1, H.w - wipp * 0.6, clamp(v * 3)) + lehn * v), y + r * (-0.82 - v * (H.h + wipp)));
  }
  return { P, H, m };
}
const bausch = (c, P) => { c.beginPath(); c.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 6) c.bezierCurveTo(...P.slice(i, i + 6)); c.closePath(); };
const band = (c, x, y, r) => {
  c.beginPath(); c.moveTo(x - r * 0.93, y - r * 0.47); c.quadraticCurveTo(x, y - r * 0.92, x + r * 0.93, y - r * 0.47);
  c.quadraticCurveTo(x + r * 0.95, y - r * 0.7, x + r * 0.82, y - r * 0.9); c.quadraticCurveTo(x, y - r * 1.24, x - r * 0.82, y - r * 0.9);
  c.quadraticCurveTo(x - r * 0.95, y - r * 0.7, x - r * 0.93, y - r * 0.47); c.closePath();
};
const wolke = (c, x, y, r, lw) => { circ(c, x, y, r); c.lineWidth = lw * 2.6; c.strokeStyle = "#fff"; c.stroke(); };
function dampf(c, x, y, r, lw, t) {   // zwei Strahlen aus dem Mützenbund wie beim Schnellkochtopf
  const L = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (t * 1.1 + i / 3) % 1; L.push([x + s * r * (1.0 + p * 0.72), y - r * (0.52 + p * 0.42 - 0.05 * Math.sin(p * 9)), r * (0.07 + 0.19 * p ** 0.7) * Math.min(1, (1 - p) * 5), p]); }
  L.sort((a, b) => b[3] - a[3]);
  for (const [a, b, q] of L) wolke(c, a, b, q, lw);
  for (const [a, b, q] of L) { circ(c, a, b, q); c.fillStyle = "#e3f0ff"; c.fill(); stroke(c, lw * 0.7); }
}

/** Bob mit nach außen gedrehten Spitzen, z hebt sie an */
function bob(c, x, y, r, z) {
  c.beginPath(); c.moveTo(x, y - r * 0.95);
  for (const s of [1, -1]) {
    const X = v => x + s * r * v, Y = v => y + r * v;
    if (s > 0) { c.bezierCurveTo(X(1.1), Y(-0.95), X(1.2), Y(-0.1), X(1.2), Y(0.16)); c.quadraticCurveTo(X(1.24), Y(0.4), X(1.4), Y(0.34 - z)); c.quadraticCurveTo(X(1.3), Y(0.84), X(0.7), Y(0.86)); }
    else { c.lineTo(X(0.7), Y(0.86)); c.quadraticCurveTo(X(1.3), Y(0.84), X(1.4), Y(0.34 - z)); c.quadraticCurveTo(X(1.24), Y(0.4), X(1.2), Y(0.16)); c.bezierCurveTo(X(1.2), Y(-0.1), X(1.1), Y(-0.95), x, Y(-0.95)); }
  }
  c.closePath();
}
const spitzen = (m, t) => (m === "happy" ? 0.1 : m === "sad" ? -0.1 : 0) + 0.025 * Math.sin(t * 2.4);
const STIL = {
  back(c, C, x, y, r, dir, lw, o) {
    const m = o.mood || "", t = o.t || 0, z = spitzen(m, t);
    if (m === "angry") dampf(c, x, y, r, lw, t);
    bob(c, x, y, r, z); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke();
  },
  face: {
    eyeS: 1.14, eyeGap: 1.06, eyeY: 0.06, brow: "std", browW: 1.15, browCol: () => shade(HAAR, -0.25),
    under(c, C, x, y, r, dir, lw, o, P) {
      if (P.mood === "angry") { const g = c.createLinearGradient(0, y - r * 0.6, 0, y + r * 0.5); g.addColorStop(0, "rgba(240,48,40,.62)"); g.addColorStop(1, "rgba(240,48,40,0)"); circ(c, x, y, r - lw); c.fillStyle = g; c.fill(); }
      // Mehl auf der Wange
      c.fillStyle = "rgba(255,255,255,.92)";
      for (const [a, b, q] of [[-0.56, 0.42, 0.085], [-0.47, 0.5, 0.06], [-0.64, 0.53, 0.045]]) { circ(c, x + dir * r * a, y + r * b, r * q); c.fill(); }
    },
    mouth(c, C, x, y, r, dir, lw, o, P) {
      const mx = P.fx, my = y + r * 0.46, m = P.mood;
      if (m === "happy") {
        c.beginPath(); c.moveTo(mx - r * 0.34, my - r * 0.08); c.quadraticCurveTo(mx, my + r * 0.62, mx + r * 0.34, my - r * 0.08); c.closePath();
        c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(mx, my + r * 0.25, r * 0.17, r * 0.13, 0, 0, TAU); c.fillStyle = "#ff7c8e"; c.fill();
        c.fillStyle = "#fff"; c.fillRect(mx - r * 0.4, my - r * 0.1, r * 0.8, r * 0.1); c.restore();
        c.beginPath(); c.moveTo(mx - r * 0.34, my - r * 0.08); c.quadraticCurveTo(mx, my + r * 0.62, mx + r * 0.34, my - r * 0.08); c.closePath(); stroke(c, lw * 0.85);
      } else if (m === "") {   // Zunge im Mundwinkel: schmeckt ab
        c.beginPath(); c.moveTo(mx + dir * r * 0.05, my + r * 0.05); c.quadraticCurveTo(mx + dir * r * 0.1, my + r * 0.25, mx + dir * r * 0.21, my + r * 0.16); c.quadraticCurveTo(mx + dir * r * 0.27, my + r * 0.08, mx + dir * r * 0.2, my - r * 0.03); c.closePath();
        c.fillStyle = "#ff7c8e"; c.fill(); stroke(c, lw * 0.7);
        c.beginPath(); c.moveTo(mx - dir * r * 0.22, my - r * 0.02); c.quadraticCurveTo(mx, my + r * 0.14, mx + dir * r * 0.27, my - r * 0.07); stroke(c, lw);
      } else mouthStd(c, mx, my, r, dir, lw, m, 1.1);
    },
  },
  front(c, C, x, y, r, dir, lw, o) {
    const { P, H, m } = muetze(x, y, r, dir, o);
    // Haare liegen über dem weißen Kopfrand
    c.save(); c.beginPath(); c.rect(x - r * 4, y - r * 4, r * 8, r * 8); c.arc(x, y, r, 0, TAU); c.clip("evenodd");
    bob(c, x, y, r, spitzen(m, o.t || 0)); c.fillStyle = C.hair; c.fill(); stroke(c, lw);
    c.strokeStyle = shade(C.hair, 0.3); c.lineWidth = lw * 0.7;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 1.12, y + r * 0.42); c.quadraticCurveTo(x + s * r * 1.2, y + r * 0.58, x + s * r * 1.27, y + r * 0.54); c.stroke(); }
    c.restore();
    // Pony unter dem Bund
    c.save(); circ(c, x, y, r - lw * 0.5); c.clip();
    c.beginPath(); c.moveTo(x - dir * r * 1.1, y + r * 0.22); c.quadraticCurveTo(x - dir * r * 0.72, y - r * 0.02, x - dir * r * 0.62, y - r * 0.36);
    c.quadraticCurveTo(x + dir * r * 0.1, y - r * 0.44, x + dir * r * 0.36, y - r * 0.7); c.quadraticCurveTo(x + dir * r * 0.78, y - r * 0.4, x + dir * r * 1.1, y + r * 0.06);
    c.lineTo(x + dir * r * 1.2, y - r * 1.2); c.lineTo(x - dir * r * 1.2, y - r * 1.2); c.closePath(); c.fillStyle = C.hair; c.fill(); stroke(c, lw * 0.8); c.restore();
    circ(c, x, y, r - lw * 0.5); stroke(c, lw);
    // Halstuch
    const tuch = () => { c.beginPath(); c.moveTo(x - r * 0.82, y + r * 0.62); c.quadraticCurveTo(x, y + r * 1.2, x + r * 0.82, y + r * 0.62); c.quadraticCurveTo(x + r * 0.74, y + r * 0.86, x + r * 0.5, y + r * 1.02); c.quadraticCurveTo(x, y + r * 1.32, x - r * 0.5, y + r * 1.02); c.quadraticCurveTo(x - r * 0.74, y + r * 0.86, x - r * 0.82, y + r * 0.62); c.closePath(); };
    const wz = r * 0.05 * Math.sin((o.t || 0) * (m === "happy" ? 9 : 2.4)), K = [x + dir * r * 0.16, y + r * 1.04];
    const zipfel = () => { c.beginPath(); c.moveTo(...K); c.lineTo(K[0] - r * 0.36, K[1] + r * 0.2 + wz); c.lineTo(K[0] - r * 0.13, K[1] + r * 0.36 + wz); c.closePath(); c.moveTo(...K); c.lineTo(K[0] + r * 0.36, K[1] + r * 0.17 - wz); c.lineTo(K[0] + r * 0.16, K[1] + r * 0.36 - wz); c.closePath(); };
    // weißer Rand nur außerhalb des Kopfes, für Mütze, Bund und Tuch gemeinsam
    c.save(); c.beginPath(); c.rect(x - r * 4, y - r * 5, r * 8, r * 9); c.arc(x, y, r, 0, TAU); c.clip("evenodd");
    c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; bausch(c, P); c.stroke(); band(c, x, y, r); c.stroke(); tuch(); c.stroke(); zipfel(); c.stroke(); c.restore();
    tuch(); c.fillStyle = ROT; c.fill(); stroke(c, lw);
    c.fillStyle = "#fff"; for (const [a, b] of [[-0.52, 0.91], [-0.24, 1.03], [0.58, 0.88]]) { circ(c, x + dir * r * a, y + r * b, r * 0.05); c.fill(); }
    zipfel(); c.fillStyle = ROT; c.fill(); stroke(c, lw * 0.9); c.beginPath(); c.ellipse(x + dir * r * 0.16, y + r * 1.04, r * 0.16, r * 0.13, 0, 0, TAU); c.fillStyle = "#ff6a66"; c.fill(); stroke(c, lw * 0.9);
    // Bausch
    bausch(c, P); c.fillStyle = "#fffdf6"; c.fill(); c.save(); c.clip();
    const top = Math.min(P[7], P[9], P[13]);
    c.save(); c.translate(-r * 0.2, -r * 0.2); c.beginPath(); c.rect(x - r * 4, y - r * 5, r * 8, r * 9);
    c.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 6) c.bezierCurveTo(...P.slice(i, i + 6)); c.closePath();
    c.fillStyle = m === "angry" ? "#ffb3a6" : "#c9d9f5"; c.fill("evenodd"); c.restore();   // Schatten unten rechts
    if (H.s < 0.5) {   // Falten
      c.beginPath();
      for (const s of [-1, 0, 1]) { c.moveTo(x + s * r * 0.36, y - r * 0.95); c.quadraticCurveTo(x + s * r * 0.4, y - r * 1.2, x + s * r * 0.5 + dir * H.l * r, y - r * (0.82 + (s ? 0.58 : 0.72) * H.h)); }
      stroke(c, lw * 0.6);
    } else { c.beginPath(); c.moveTo(x - dir * r * 0.72, y - r * 1.0); c.quadraticCurveTo(x - dir * r * 1.05, y - r * 1.05, x - dir * r * 1.22, y - r * 0.72); c.moveTo(x - dir * r * 0.1, y - r * 1.0); c.quadraticCurveTo(x - dir * r * 0.3, y - r * 1.2, x - dir * r * 0.6, y - r * 1.14); stroke(c, lw * 0.6); }
    c.restore(); bausch(c, P); stroke(c, lw);
    if (H.s < 0.5) { c.beginPath(); for (const [i, a, b] of [[6, 0.2, 0.26], [12, -0.2, 0.26]]) { c.moveTo(P[i], P[i + 1]); c.quadraticCurveTo(P[i] + dir * r * a * 0.2, P[i + 1] + r * 0.16, P[i] + dir * r * a, P[i + 1] + r * b); } stroke(c, lw * 0.8); }
    band(c, x, y, r); c.fillStyle = ROT; c.fill(); c.save(); c.clip(); c.lineWidth = r * 0.12; c.strokeStyle = "#ff8a80"; c.beginPath(); c.moveTo(x - r * 0.82, y - r * 0.82); c.quadraticCurveTo(x, y - r * 1.16, x + r * 0.1, y - r * 1.0); c.stroke(); c.restore();
    band(c, x, y, r); stroke(c, lw);
    // Goldstern vorn auf dem Bund
    c.save(); c.translate(x + dir * r * 0.14, y - r * 0.87); c.rotate(m === "happy" ? 0.12 * Math.sin((o.t || 0) * 9) : m === "sad" ? -dir * 0.3 : 0);
    const S = r * (m === "happy" ? 0.36 : 0.32); star(c, 0, 0, S, GOLD, lw * 1.25); c.beginPath(); c.moveTo(-S * 0.3, -S * 0.12); c.lineTo(-S * 0.02, -S * 0.42); c.strokeStyle = "#fff6c0"; c.lineWidth = lw * 0.7; c.stroke(); c.restore();
  },
};
const FARBE = { skin: "#eab183", hair: HAAR };
const kopf = (c, x, y, r, o = {}) => drawStyledHead(c, FARBE, STIL, x, y, r, o);

// ---------- Requisiten ----------
/** Pfannkuchen um 0,0, Halbmesser 46*s; ball: Drehwinkel des Balls, der in der Mitte im Teig steckt */
function pfannkuchen(c, x, y, s, a, { ball = null, haeng = 0, butter = false } = {}) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  const rand = () => { c.beginPath(); c.moveTo(-50, haeng); c.bezierCurveTo(-46, -17, 46, -17, 50, haeng); c.bezierCurveTo(56, 12 + haeng, 40, 22 + haeng * 0.3, 0, 22); c.bezierCurveTo(-40, 22 + haeng * 0.3, -56, 12 + haeng, -50, haeng); c.closePath(); };
  rand(); c.lineWidth = 16; c.strokeStyle = "#fff"; c.stroke(); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = TEIG; c.fill();
  const oben = () => { c.beginPath(); c.moveTo(-47, haeng * 0.8); c.bezierCurveTo(-40, -15, 40, -15, 47, haeng * 0.8); c.bezierCurveTo(44, 13 + haeng * 0.3, -44, 13 + haeng * 0.3, -47, haeng * 0.8); c.closePath(); };
  oben(); c.fillStyle = KRUSTE; c.fill(); c.save(); oben(); c.clip(); c.fillStyle = "#e29a45"; c.beginPath(); c.ellipse(-6, -4, 36, 9, 0, 0, TAU); c.fill(); c.restore();
  if (ball != null) {
    c.save(); c.beginPath(); c.rect(-60, -60, 120, 60); c.ellipse(0, 0, 29, 9, 0, 0, Math.PI); c.clip(); drawBall(c, "klassik", 0, -7, 24, ball); c.restore();
    c.beginPath(); c.ellipse(0, 1, 27, 9, 0, 0.05, Math.PI - 0.05); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = SIRUP; c.stroke();
  }
  if (butter) { c.beginPath(); c.moveTo(-26, -3); c.bezierCurveTo(-22, -13, 24, -13, 28, -2); c.bezierCurveTo(30, 6, 22, 5, 20, 14); c.bezierCurveTo(18, 22, 10, 21, 10, 12); c.bezierCurveTo(8, 4, -26, 8, -26, -3); c.closePath(); c.fillStyle = SIRUP; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(-12, -6); c.lineTo(-10, -18); c.lineTo(10, -18); c.lineTo(13, -6); c.closePath(); c.fillStyle = "#fff09a"; c.fill(); c.stroke(); }
  c.restore();
}
/** Pfanne von der Seite, Mitte der Pfanne bei 0,0, Stiel nach hinten (-dir) */
function pfanne(c, x, y, s, a, dir) {
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.rotate(a); c.lineJoin = c.lineCap = "round";
  const teile = [[() => { c.beginPath(); c.moveTo(-46, 2); c.lineTo(-104, -14); }, 0], [() => { c.beginPath(); c.moveTo(-54, -8); c.lineTo(54, -8); c.quadraticCurveTo(50, 20, 34, 20); c.lineTo(-34, 20); c.quadraticCurveTo(-50, 20, -54, -8); c.closePath(); }, 1]];
  teile[0][0](); c.lineWidth = 28; c.strokeStyle = "#fff"; c.stroke(); teile[1][0](); c.lineWidth = 16; c.stroke();
  teile[0][0](); c.lineWidth = 20; c.strokeStyle = INK; c.stroke(); c.lineWidth = 11; c.strokeStyle = "#7a4a2b"; c.stroke();
  teile[1][0](); c.fillStyle = ROT; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.ellipse(0, -8, 54, 9, 0, 0, TAU); c.fillStyle = "#39415f"; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-38, 6); c.quadraticCurveTo(-34, 13, -26, 13); c.lineWidth = 5; c.strokeStyle = "#ff9a90"; c.stroke();
  c.restore();
}
const tropfen = (c, x, y, r, col = SIRUP) => { circ(c, x, y, r); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); circ(c, x - r * 0.3, y - r * 0.3, r * 0.28); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); };

// ---------- Flugbahn (dieselbe Regel wie im Spiel, in Schritten von 1/120 s) ----------
const WURF = 0.32, WELLE = 0.76, OBEN = 350, HUB = 90, LANGSAM = 600, SCHNELL = 1240, ANFLUG = 300;
function flug(F) {   // für dir = 1, Punkte { t, x, y, a }
  const gl = F.W - F.GOAL_W, dt = 1 / 120, B = []; let x = 496, y = 540, t = 0, zy = 0;
  const y0 = y;
  while (x < gl + 48 && t < 3) {
    let vx, vy;
    if (t < WURF) { const u = t / WURF; vx = 380; vy = -(y0 - OBEN) / WURF * 2 * (1 - u); }
    else if (gl - x > ANFLUG) { const f = (t - WURF) / WELLE * TAU; vy = HUB * TAU / WELLE * Math.sin(f); vx = LANGSAM + (SCHNELL - LANGSAM) * (1 - Math.cos(f)) / 2; }
    else { zy ||= y; vx = 860; const u = (x - (gl - ANFLUG)) / (ANFLUG + 48), ziel = F.latte + (F.G - F.latte) * 0.55; vy = (ziel - zy) * (0.45 + 1.1 * u) * vx / (ANFLUG + 48); }
    const salto = t < WURF ? TAU * 1 * (t / WURF) : 0;
    B.push({ t, x, y, a: t < WURF ? salto : Math.atan2(vy, vx) * 0.55 - 0.1, vx, vy }); x += vx * dt; y += vy * dt; t += dt;
  }
  return B;
}

function spur(c, B, n) {   // Sirupband, das hinten ausläuft und nach unten tropft
  const von = Math.max(0, n - 84), T = B.slice(von, n + 1); if (T.length < 4) return;
  const N = T.length - 1, br = (i, b) => b * Math.max(0.18, Math.min(1, (i / N) * 1.6) ** 0.8);
  const zug = b => { c.beginPath(); T.forEach((p, i) => { const w = br(i, b); c.lineTo(p.x, p.y + 6 - w); }); for (let i = N; i >= 0; i--) c.lineTo(T[i].x, T[i].y + 6 + br(i, b)); c.closePath(); };
  const tr = []; T.forEach((p, i) => { const id = von + i; if (id % 11 || i > N - 5 || i < 8) return; const alt = (N - i) / 84, z = (id * 7 % 5) / 5; tr.push([p.x, p.y + 6, (18 + z * 40) * Math.min(1, alt * 2.4 + 0.15), br(i, 8)]); });
  c.lineCap = c.lineJoin = "round";
  for (const [lw, col] of [[10, INK], [0, SIRUP]]) {
    zug(15); if (lw) { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); } c.fillStyle = col; c.fill();
    for (const [x, y, L, w] of tr) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 12 + L); c.lineWidth = w * 2 + lw; c.strokeStyle = col; c.stroke(); circ(c, x, y + 12 + L, w * 1.35 + lw / 2); c.fillStyle = col; c.fill(); }
  }
  c.beginPath(); T.forEach((p, i) => { if (i > N * 0.25) c.lineTo(p.x, p.y); }); c.lineWidth = 6; c.strokeStyle = "#ffe08a"; c.stroke();
}
const schatten = (c, x, G, w) => { c.fillStyle = "rgba(6,20,40,.32)"; c.beginPath(); c.ellipse(x, G + 4, w, 9, 0, 0, TAU); c.fill(); };
function verteidiger(c, x, y, look, mood) {
  drawStyledHead(c, { skin: "#aeb6c6", hair: "#6c7488" }, { face: { blush: false } }, x, y, 54, { dir: -1, look, mood });
}

export default {
  id: "koechin", name: "Sterneköchin", superName: "Pfannkuchen-Segler",
  idee: "Ihre Kochmütze ist ein Soufflé: Sie geht auf, wenn sie jubelt, sackt zusammen, wenn sie traurig ist, und dampft, wenn sie kocht vor Wut.",
  regel: "Die Pfanne wirft den Ball in 0,32 s auf Höhe y 350, danach segelt er als flache Scheibe: oben schwebt er fast (600 px/s), im Sinkflug wird er schnell (1240 px/s), eine Welle dauert 0,76 s zwischen y 350 und 530. Ab 300 px vor dem Tor gleitet er unter die Latte. Flug etwa 1,5 s.",
  abwehr: "Oben ist er langsam: springen und berühren, oder ihn im Tal mit dem Kopf stoppen. Preis: Der Pfannkuchen klatscht auf den Kopf, 1,1 s nur halb so hoch springen.",
  kopf,
  super(c, k, F) {
    const { W, G } = F; c.save(); if (F.dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
    const B = flug(F), T = B[B.length - 1].t, t = (k - 0.1) / 0.7 * T, n = clamp(Math.round(t * 120), 0, B.length - 1), p = B[n], drin = k > 0.81;
    const los = t >= 0, sx = 400, dx = 1350;
    // Verteidiger springt zu früh (Ball im Tal) und steht wieder, wenn die Scheibe über ihn segelt
    const hu = phase(t, 0.42, 0.92), hy = Math.sin(hu * Math.PI) * 150, dyy = G - 54 - hy;
    schatten(c, sx, G, 50); schatten(c, dx, G, 50 - hy * 0.12); if (!drin) schatten(c, p.x, G, 46 - (G - p.y) * 0.05);
    if (los && !drin) spur(c, B, n);
    const holt = los ? 0 : weich(phase(k, 0, 0.08));
    const jub = drin ? Math.abs(Math.sin(k * 40)) * 24 : 0, blick = Math.atan2(p.y - (G - 54), p.x - sx);
    if (k < 0.45) { const weg = phase(t, 0.5, 0.75), a = los ? -0.5 * Math.sin(Math.min(1, t / 0.3) * Math.PI) : 0.22 * holt; c.globalAlpha = 1 - weg; pfanne(c, 512, 572 + (los ? -26 * Math.sin(Math.min(1, t / 0.3) * Math.PI) : 14 * holt), 0.92, a, 1); c.globalAlpha = 1; }
    kopf(c, sx, G - 54 - jub, 54, { dir: 1, look: blick, mood: drin ? "happy" : los ? "" : "angry", t: k * 3, hut: los && t < 0.35 ? { h: 1.05, l: -0.12 } : {} });
    verteidiger(c, dx, dyy, Math.atan2(p.y - dyy, p.x - dx), drin ? "sad" : "");
    if (los && !drin && t > WURF && p.y < 400) {   // Schwebephase: Luftpolster unter der Scheibe
      const s = clamp((400 - p.y) / 40); c.lineCap = "round"; for (let i = 0; i < 2; i++) for (const [w, col] of [[11, INK], [5, "#fff"]]) { c.beginPath(); c.ellipse(p.x, p.y + 28 + i * 17, 34 - i * 12, 9, 0, 0.35, Math.PI - 0.35); c.globalAlpha = s; c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.globalAlpha = 1;
    }
    if (!drin) pfannkuchen(c, los ? p.x : 512, los ? p.y : 552 + 14 * holt, 1.12, los ? p.a : 0.22 * holt, { ball: los ? t * 5 : 0 });
    else {   // Klatscht ans Netz: Sirupstern, Heidelbeeren, der Pfannkuchen rutscht herunter
      const u = phase(k, 0.81, 1), X = B[B.length - 1].x - 14, Y = B[B.length - 1].y, R = 40 + 62 * feder(u);
      c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, q = R * (i % 2 ? 0.62 : 0.95 + 0.16 * Math.sin(i * 3.7)); c.lineTo(X - 6 + Math.cos(a) * q * 0.72, Y + Math.sin(a) * q); } c.closePath(); c.lineJoin = "round"; c.lineWidth = 26; c.strokeStyle = INK; c.stroke(); c.lineWidth = 15; c.strokeStyle = SIRUP; c.stroke(); c.fillStyle = SIRUP; c.fill();
      for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.42, d = 70 + 95 * u + (i % 3) * 16; tropfen(c, X - 20 + Math.cos(a) * d * 0.85, Y + Math.sin(a) * d + u * u * 70, 11 + (i % 3) * 3, i % 2 ? "#5866e0" : SIRUP); }
      pfannkuchen(c, X - 4, Y + 16 * u, 1.06, -0.12, { ball: 2, haeng: 18 * u });
    }
    c.restore();
  },
  // Tor: Mütze wird zusammengedrückt, macht PLOPP und schießt einen Pfannkuchen hoch, der als Baskenmütze landet
  torreaktion(c, r, k, dir) {
    const druck = weich(phase(k, 0, 0.18)) * (1 - phase(k, 0.18, 0.26)), auf = feder(phase(k, 0.2, 0.6)), f = phase(k, 0.24, 0.78), platt = k >= 0.78 ? 1 - feder(phase(k, 0.78, 1)) : 0;
    const hop = -r * 0.2 * Math.sin(phase(k, 0.22, 0.55) * Math.PI) + r * 0.3, h = 0.78 - 0.36 * druck + 0.24 * auf * (1 - 0.7 * phase(k, 0.74, 0.8)) - 0.18 * platt;
    c.save(); c.translate(0, hop);
    c.save(); c.translate(0, r); c.scale(1 + 0.12 * druck, 1 - 0.14 * druck); c.translate(0, -r);
    kopf(c, 0, 0, r, { dir, look: -Math.PI / 2, mood: k < 0.2 ? "" : "happy", t: k * 2, hut: { h, w: 0.92 + 0.1 * druck + 0.05 * auf, l: 0 } }); c.restore();
    const oben = -r * (0.82 + 1.38 * h);
    if (k > 0.22) {
      const y = f < 1 ? oben - r * 0.05 - r * 0.42 * Math.sin(f * Math.PI) : oben + r * 0.06;
      if (f < 0.5) { c.lineCap = "round"; for (const s of [-1, 0, 1]) { const a = -Math.PI / 2 + s * 0.6; c.beginPath(); c.moveTo(Math.cos(a) * r * 0.9, oben + r * 0.35 + Math.sin(a) * r * 0.45); c.lineTo(Math.cos(a) * r * 1.2, oben + r * 0.35 + Math.sin(a) * r * 0.8); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = GOLD; c.stroke(); } }
      pfannkuchen(c, 0, y, r / 46 * 0.8, f < 1 ? dir * weich(f) * TAU : dir * 0.06, { butter: true, haeng: f < 1 ? 0 : 16 });
    }
    c.restore();
  },
  // Meister: die Servierglocke hebt sich, die Köchin steht auf ihrem Pfannkuchenturm und bekommt drei Sterne
  meister(c, r, k, dir) {
    const auf = weich(phase(k, 0.2, 0.62)), turm = feder(phase(k, 0.3, 0.7)), Y = r * 1.95;
    if (auf > 0) { c.save(); c.globalAlpha = 0.85 * auf; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + k * 0.6; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 3.9, a, a + TAU / 24); c.closePath(); c.fillStyle = i % 2 ? "#7b55c4" : "#a06be0"; c.fill(); } c.restore(); }
    c.beginPath(); c.ellipse(0, Y, r * 2.05, r * 0.3, 0, 0, TAU); c.lineWidth = r * 0.24; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#c4d0e4"; c.fill(); stroke(c, r * 0.1);
    c.beginPath(); c.ellipse(0, Y - r * 0.04, r * 1.6, r * 0.17, 0, 0, TAU); c.fillStyle = "#eef4ff"; c.fill();
    if (auf > 0) {
      const n = 3; for (let i = 0; i < n; i++) pfannkuchen(c, (i % 2 ? 1 : -1) * r * 0.05, Y - r * (0.28 + i * 0.36 * turm), r / 46 * 1.22, 0, { haeng: 3, butter: false });
      kopf(c, 0, Y - r * (0.62 + 0.36 * 2 * turm + 0.72), r, { dir, look: -Math.PI / 2 + dir * 0.6, mood: "happy", t: k * 3, hut: { h: mix(0.4, 1, feder(phase(k, 0.45, 0.85))), w: 0.98, l: 0 } });
      for (let i = 0; i < 3; i++) { const q = feder(phase(k, 0.62 + i * 0.1, 0.8 + i * 0.1)); if (q <= 0) continue; const s = i === 0 ? -1 : i === 1 ? 1 : 0; c.save(); c.translate(s * r * 1.68, s ? -r * 1.75 : -r * 2.72); c.rotate(s * 0.25 + (1 - q)); const S = r * (s ? 0.46 : 0.58) * q; star(c, 0, 0, S * 1.05, "#fff", r * 0.34); star(c, 0, 0, S, GOLD, r * 0.12); c.restore(); }
    }
    if (auf < 1) {   // Glocke
      const gy = Y - r * 0.12 - auf * r * 5.2; c.save(); c.translate(dir * auf * r * 0.5, gy); c.rotate(dir * auf * 0.35 + (k < 0.2 ? 0.03 * Math.sin(k * 60) : 0));
      const g = () => { c.beginPath(); c.moveTo(-r * 1.8, 0); c.bezierCurveTo(-r * 1.8, -r * 3.0, r * 1.8, -r * 3.0, r * 1.8, 0); c.closePath(); };
      circ(c, 0, -r * 2.42, r * 0.24); c.lineWidth = r * 0.26; c.strokeStyle = "#fff"; c.stroke(); g(); c.stroke();
      circ(c, 0, -r * 2.42, r * 0.24); c.fillStyle = GOLD; c.fill(); stroke(c, r * 0.1); g(); c.fillStyle = "#c4d0e4"; c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(-r * 0.35, -r * 0.6, r * 1.35, r * 1.75, 0, 0, TAU); c.fillStyle = "#e6eefb"; c.fill(); c.beginPath(); c.moveTo(-r * 1.2, -r * 0.6); c.quadraticCurveTo(-r * 1.1, -r * 1.5, -r * 0.5, -r * 1.85); c.lineCap = "round"; c.lineWidth = r * 0.2; c.strokeStyle = "#fff"; c.stroke(); c.restore(); g(); stroke(c, r * 0.1);
      c.beginPath(); c.moveTo(-r * 1.95, 0); c.lineTo(r * 1.95, 0); c.lineCap = "round"; c.lineWidth = r * 0.3; c.strokeStyle = INK; c.stroke(); c.lineWidth = r * 0.13; c.strokeStyle = GOLD; c.stroke(); c.restore();
    }
  },
};
