// Pokus, der Zauberlehrling: viel zu großer Hut, Segelohren halten ihn fest, und in der Hutspitze wohnt ein Frosch.
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const C = { skin: "#eeb27f", hair: "#4a2540", hut: "#7a3df0", hutD: "#4d1fb0", hutH: "#a578ff", band: "#35d9c8", frosch: "#8be03a", froschD: "#4fa51c" };
const LW = 0.085, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ph = (k, a, b) => cl((k - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const weich = k => k * k * (3 - 2 * k);

// Teil in Einheiten: weiss = nur Sticker-Rand, sonst Fläche und Kontur
function teil(c, build, fill, lw, weiss) {
  c.beginPath(); build(c); c.lineJoin = c.lineCap = "round";
  if (weiss) { c.lineWidth = lw * 3.4; c.strokeStyle = "#fff"; c.stroke(); return; }
  c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
}
const lokal = (c, x, y, sx, sy, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(sx, sy); fn(c); c.restore(); };
const E = (x, y, rx, ry = rx, a = 0) => c => { c.moveTo(x + rx * Math.cos(a), y + rx * Math.sin(a)); c.ellipse(x, y, rx, ry, a, 0, TAU); };
function funkel(c, x, y, s, col = "#ffe14d", a = 0, lw = 3) { // vierzackiger Glitzerstern
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath();
  for (let i = 0; i < 8; i++) { const q = i % 2 ? s * 0.36 : s, w = i * Math.PI / 4; c.lineTo(Math.cos(w) * q, Math.sin(w) * q); }
  c.closePath(); c.lineJoin = "round"; c.lineWidth = lw * 2; c.strokeStyle = INK; c.stroke(); c.fillStyle = col; c.fill(); c.restore();
}
function wolke(c, x, y, s, col = "#cdb0ff", dreh = 0) {
  const T = [0, 1, 2, 3, 4, 5, 6].map(i => [x + Math.cos(i * TAU / 7 + dreh) * s * 0.66, y + Math.sin(i * TAU / 7 + dreh) * s * 0.55, s * (0.36 + (i * 37 % 10) * 0.014)]);
  c.fillStyle = INK; T.forEach(q => { circ(c, q[0], q[1], q[2] + 4); c.fill(); });
  c.fillStyle = col; T.forEach(q => { circ(c, q[0], q[1], q[2]); c.fill(); }); circ(c, x, y, s * 0.6); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)"; T.forEach(q => { circ(c, q[0] - q[2] * 0.2, q[1] - q[2] * 0.25, q[2] * 0.5); c.fill(); });
}

// ---------- Frosch (Einheit: halbe Kopfbreite) ----------
function frosch(c, m, lw, w, o = {}) {
  if (o.ganz) { // springt frei: Beine, Bauch, Arme
    const g = o.streck ?? 1;
    [-1, 1].forEach(s => {
      const bein = q => { q.moveTo(s * 0.4, 1.05); q.lineTo(s * (0.95), 1.05 + 0.3 * g); q.lineTo(s * 0.7, 1.35 + 0.65 * g); q.lineTo(s * 1.15, 1.5 + 0.65 * g); };
      const arm = q => { q.moveTo(s * 0.5, 0.75); q.lineTo(s * 1.15, 0.3); q.lineTo(s * 1.3, -0.35); };
      for (const [b, d] of [[bein, 0.34], [arm, 0.28]]) for (const [col, k] of w ? [["#fff", d + lw * 3.4]] : [[INK, d + lw * 1.8], [C.frosch, d]]) { c.beginPath(); b(c); c.lineJoin = c.lineCap = "round"; c.lineWidth = k; c.strokeStyle = col; c.stroke(); }
    });
    teil(c, E(0, 0.8, 0.66, 0.62), C.frosch, lw, w); if (!w) { c.beginPath(); E(0, 0.9, 0.42, 0.4)(c); c.fillStyle = "#e6ffb0"; c.fill(); }
  }
  if (m === "angry") [-1, 1].forEach(s => teil(c, E(s * 0.82, 0.22, 0.44, 0.42), "#d9f59a", lw, w)); // Backen aufgeblasen
  [-1, 1].forEach(s => teil(c, E(s * 0.52, -0.62, 0.4), C.frosch, lw, w));
  teil(c, E(0, 0, 1, 0.74), C.frosch, lw, w);
  if (w) return;
  c.fillStyle = C.frosch; [-1, 1].forEach(s => { circ(c, s * 0.52, -0.56, 0.35); c.fill(); });
  c.beginPath(); E(-0.45, -0.28, 0.26, 0.09, -0.3)(c); c.fillStyle = "rgba(255,255,255,.5)"; c.fill();
  [-1, 1].forEach(s => {
    const x = s * 0.52, y = -0.64;
    if (m === "happy") { c.beginPath(); c.arc(x, y + 0.12, 0.22, Math.PI * 1.05, Math.PI * 1.95); c.lineWidth = lw * 1.1; c.strokeStyle = INK; c.stroke(); }
    else {
      circ(c, x, y, 0.29); c.fillStyle = "#fff"; c.fill(); circ(c, x + (m === "sad" ? 0 : 0.07), y + (m === "sad" ? 0.09 : 0.02), 0.17); c.fillStyle = INK; c.fill();
      if (m) { c.save(); circ(c, x, y, 0.31); c.clip(); c.translate(x, y - (m === "sad" ? 0.12 : 0.1)); c.rotate(s * (m === "sad" ? 0.4 : -0.45)); c.fillStyle = C.froschD; c.fillRect(-0.6, -0.6, 1.2, 0.6); c.restore(); }
    }
    c.beginPath(); E(s * 0.72, 0.08, 0.14, 0.1)(c); c.fillStyle = "rgba(255,110,120,.6)"; c.fill();
  });
  c.beginPath(); c.lineWidth = lw; c.strokeStyle = INK;
  if (m === "happy") { c.moveTo(-0.5, 0.02); c.quadraticCurveTo(0, 0.85, 0.5, 0.02); c.closePath(); c.fillStyle = "#a3283f"; c.fill(); c.stroke(); }
  else { const b = m === "sad" ? -0.22 : m === "angry" ? 0 : 0.3; c.moveTo(-0.52, 0.18 - b * 0.4); c.quadraticCurveTo(0, 0.18 + b, 0.52, 0.18 - b * 0.4); c.stroke(); }
}
function froschWelt(c, x, y, s, m, dir = 1, a = 0, o = { ganz: 1 }) { for (const w of [1, 0]) lokal(c, x, y, s * dir, s, a, q => frosch(q, m, 0.13, w, o)); }
// Rollentausch: der Lehrling steckt winzig in der Hutspitze
function mini(c, m, lw, w) {
  [-1, 1].forEach(s => teil(c, E(s * 1.0, 0.0, 0.24, 0.27), C.skin, lw, w));
  teil(c, E(0, -0.1, 0.92, 0.88), C.skin, lw, w);
  teil(c, q => { q.moveTo(-0.9, -0.3); q.lineTo(-0.75, -0.95); q.lineTo(-0.4, -0.9); q.lineTo(-0.2, -1.4); q.lineTo(0.12, -0.98); q.lineTo(0.55, -1.25); q.lineTo(0.65, -0.8); q.lineTo(0.9, -0.36); q.lineTo(0.6, -0.55); q.lineTo(0.3, -0.42); q.lineTo(0, -0.62); q.lineTo(-0.35, -0.42); q.lineTo(-0.6, -0.55); q.lineTo(-0.9, -0.36); q.closePath(); }, C.hair, lw, w);
  if (w) return;
  [-1, 1].forEach(s => { circ(c, s * 0.38, -0.04, 0.32); c.fillStyle = "#fff"; c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke(); circ(c, s * 0.34, 0.03, 0.14); c.fillStyle = INK; c.fill(); });
  c.beginPath(); E(0, 0.46, 0.13, 0.13)(c); c.fillStyle = "#7a1f2b"; c.fill(); c.lineWidth = lw * 0.7; c.stroke();
}

// ---------- Hut (Ursprung: Mitte der Krempe, Einheit: Kopfradius) ----------
// P: { len, a0, a1, a2 (Biegung), v (Krempe vorn tiefer), auf (Krempe außen hoch), beule 0..1, bewohner: ""|frosch|mini, mood }
function achse(P) {
  const n = 26, S = []; let x = 0, y = -0.02;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = P.a0 + P.a1 * s + P.a2 * s ** 3;
    let w = 0.8 * (1 - s) ** 1.2 + 0.17 * s + 0.028 * Math.sin(s * 21) * (1 - s);
    if (P.beule != null) w += Math.max(0, 0.44 - w * 0.55) * Math.exp(-(((s - P.beule) / 0.2) ** 2));
    S.push({ x, y, a, w, nx: Math.cos(a), ny: Math.sin(a) }); x += Math.sin(a) * P.len / n; y -= Math.cos(a) * P.len / n;
  }
  return S;
}
const mantel = (S, i0, i1) => c => {
  for (let i = i0; i <= i1; i++) c.lineTo(S[i].x - S[i].nx * S[i].w, S[i].y - S[i].ny * S[i].w);
  for (let i = i1; i >= i0; i--) c.lineTo(S[i].x + S[i].nx * S[i].w, S[i].y + S[i].ny * S[i].w);
  c.closePath();
};
function krempe(P) {
  const v = P.v, u = P.auf, W = 1.36;
  return c => { c.moveTo(-W, -0.06 - u); c.bezierCurveTo(-0.95, -0.34, 0.95, -0.34, W, -0.1 - u); c.bezierCurveTo(W + 0.1, 0.06 - u, 0.62, 0.22, 0.12, 0.24 + v); c.bezierCurveTo(-0.45, 0.27 , -W - 0.12, 0.17 - u, -W, -0.06 - u); c.closePath(); };
}
function hut(c, P, w, licht) {
  const S = achse(P), e = S[S.length - 1], lw = LW;
  if (P.bewohner) lokal(c, e.x + Math.sin(e.a) * 0.13, e.y - Math.cos(e.a) * (P.gross || 0.31) * 0.42, P.gross || 0.31, P.gross || 0.31, e.a * 0.55, q => (P.bewohner === "mini" ? mini : frosch)(q, P.mood, P.bewohner === "mini" ? 0.13 : 0.2, w));
  teil(c, mantel(S, 0, 26), C.hut, lw, w);
  if (!w) {
    c.save(); c.beginPath(); mantel(S, 0, 26)(c); c.clip();
    // Schatten und Licht
    c.beginPath(); S.forEach(q => c.lineTo(q.x - licht * q.nx * q.w * 0.35, q.y - licht * q.ny * q.w * 0.35)); [...S].reverse().forEach(q => c.lineTo(q.x - licht * q.nx * q.w * 1.2, q.y - licht * q.ny * q.w * 1.2)); c.closePath(); c.fillStyle = "rgba(50,10,130,.38)"; c.fill();
    c.beginPath(); S.slice(8, 20).forEach(q => c.lineTo(q.x + licht * q.nx * q.w * 0.55, q.y + licht * q.ny * q.w * 0.55)); c.strokeStyle = C.hutH; c.lineWidth = 0.1; c.stroke();
    // Knautschfalten
    [[14, 1], [18, -1]].forEach(([i, s]) => { const q = S[i]; c.beginPath(); c.moveTo(q.x + s * q.nx * q.w, q.y + s * q.ny * q.w); c.quadraticCurveTo(q.x + s * q.nx * q.w * 0.3, q.y + 0.08, q.x - s * q.nx * q.w * 0.15, q.y - 0.02); c.lineWidth = 0.055; c.strokeStyle = INK; c.stroke(); });
    c.beginPath(); mantel(S, 0, 8)(c); c.fillStyle = C.band; c.fill(); c.lineWidth = lw * 0.75; c.strokeStyle = INK; c.stroke();
    c.beginPath(); S.slice(0, 8).forEach(q => c.lineTo(q.x + licht * q.nx * q.w * 0.75, q.y)); c.lineWidth = 0.1; c.strokeStyle = "#c4fff4"; c.stroke();
    c.restore();
    // Flicken mit groben Stichen
    const f = S[13]; lokal(c, f.x + 0.06, f.y, 1, 1, f.a + 0.2, q => {
      q.beginPath(); for (let n = 0; n < 10; n++) { const a = -Math.PI / 2 + n * Math.PI / 5, d = n % 2 ? 0.125 : 0.25; q.lineTo(Math.cos(a) * d, Math.sin(a) * d); } q.closePath(); q.lineJoin = "round"; q.fillStyle = "#ffd42e"; q.fill(); q.lineWidth = 0.055; q.strokeStyle = INK; q.stroke();
      q.beginPath(); for (const n of [0, 2, 4, 6, 8]) { const a = -Math.PI / 2 + n * Math.PI / 5; q.moveTo(Math.cos(a) * 0.17, Math.sin(a) * 0.17); q.lineTo(Math.cos(a) * 0.32, Math.sin(a) * 0.32); } q.lineWidth = 0.045; q.stroke();
    });
    c.beginPath(); mantel(S, 0, 26)(c); c.lineWidth = lw; c.stroke();
  }
  teil(c, krempe(P), C.hut, lw, w);
  if (!w) { c.beginPath(); c.moveTo(licht * 1.12, -0.05 - P.auf); c.quadraticCurveTo(licht * 0.85, 0.09 - P.auf * 0.5, licht * 0.45, 0.12); c.lineWidth = 0.075; c.strokeStyle = C.hutH; c.stroke(); }
}
function hutWelt(c, x, y, r, dir, a, P, sq = 1) { for (const w of [1, 0]) lokal(c, x, y, r * dir / Math.sqrt(sq), r * sq, a, q => hut(q, P, w, -dir)); }

// Haltung von Hut und Bewohner je Stimmung
function haltung(o) {
  const t = o.t || 0, m = o.mood || "", w = Math.sin(t * 2.6), z = Math.sin(t * 9);
  const P = m === "happy" ? { y: -0.72 - 0.09 * Math.abs(Math.sin(t * 5)), rot: 0.1 + w * 0.05, len: 1.3, a0: 0.12, a1: -0.3, a2: -0.5 + w * 0.25, v: 0, auf: 0.14 }
    : m === "sad" ? { y: -0.17, rot: -0.03, len: 1.72, a0: 0.2, a1: -1.5, a2: -1.55 + w * 0.1, v: 0, auf: -0.12 }
    : m === "angry" ? { y: -0.3, rot: 0, len: 1.4, a0: 0.03, a1: 0.05 + z * 0.03, a2: -0.08, v: 0.16, auf: 0.2 }
    : { y: -0.36, rot: -0.07 + w * 0.015, len: 1.47, a0: 0.42, a1: -0.95, a2: -1.35 + w * 0.15, v: 0, auf: 0 };
  return { bewohner: "frosch", mood: m, x: 0, ...P, ...(o.hut || {}) };
}

// ---------- Kopf ----------
const zahnMund = (c, x, y, b, h, lw) => { // breites Lachen mit Zahnlücke
  const M = () => { c.beginPath(); c.moveTo(x - b, y); c.quadraticCurveTo(x, y - b * 0.12, x + b, y); c.quadraticCurveTo(x + b * 0.72, y + h, x, y + h); c.quadraticCurveTo(x - b * 0.72, y + h, x - b, y); c.closePath(); };
  M(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); M(); c.clip();
  c.beginPath(); c.ellipse(x, y + h * 1.02, b * 0.6, h * 0.42, 0, 0, TAU); c.fillStyle = "#ff7f92"; c.fill();
  c.fillStyle = "#fff"; c.fillRect(x - b * 0.6, y - 1, b * 0.5, h * 0.4); c.fillRect(x + b * 0.2, y - 1, b * 0.42, h * 0.4); c.restore(); M(); stroke(c, lw * 0.85);
};
const STIL = {
  back(c, _, x, y, r, dir, lw, o) {
    lokal(c, x, y, r * dir, r, 0, q => { ohren(q, o, 1); haar(q, 1); });
  },
  face: {
    eyeY: 0.17, eyeS: 1.2, eyeGap: 1.04, brow: "none", blush: false,
    under(c, _, x, y, r, dir, lw, o, P) {
      c.globalAlpha = 0.42; c.fillStyle = o.mood === "angry" ? "#ff3b3b" : "#ff6f80"; const g = o.mood === "angry" ? 0.19 : 0.14;
      [-1, 1].forEach(s => { circ(c, P.fx + s * r * 0.55, y + r * 0.5, r * g); c.fill(); }); c.globalAlpha = 1;
    },
    mouth(c, _, x, y, r, dir, lw, o, P) {
      const mx = P.fx, my = y + r * 0.58, m = o.staun ? "staun" : o.mood || "";
      // Stupsnase
      c.beginPath(); c.arc(mx + dir * r * 0.02, y + r * 0.34, r * 0.085, 0.1, Math.PI - 0.1); stroke(c, lw * 0.7);
      if (m === "staun") { c.beginPath(); c.ellipse(mx, my + r * 0.12, r * 0.13, r * 0.17, 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); stroke(c, lw * 0.85); }
      else if (m === "happy") zahnMund(c, mx, my - r * 0.06, r * 0.36, r * 0.34, lw);
      else if (m === "sad") { // Schnute mit zitternder Lippe, dicke Träne
        const z = Math.sin((o.t || 0) * 11) * r * 0.012;
        c.beginPath(); c.moveTo(mx - r * 0.2, my + r * 0.17 + z); c.quadraticCurveTo(mx - r * 0.08, my - r * 0.05, mx, my + r * 0.05); c.quadraticCurveTo(mx + r * 0.08, my - r * 0.05, mx + r * 0.2, my + r * 0.17 - z); stroke(c, lw);
        c.beginPath(); c.moveTo(mx - r * 0.09, my + r * 0.22); c.lineTo(mx + r * 0.09, my + r * 0.22); stroke(c, lw * 0.7);
        const tx = mx + dir * r * 0.5, ty = y + r * 0.52 + r * 0.06 * Math.sin((o.t || 0) * 3);
        c.beginPath(); c.moveTo(tx, ty - r * 0.22); c.bezierCurveTo(tx + r * 0.2, ty + r * 0.06, tx + r * 0.1, ty + r * 0.18, tx, ty + r * 0.18); c.bezierCurveTo(tx - r * 0.1, ty + r * 0.18, tx - r * 0.2, ty + r * 0.06, tx, ty - r * 0.22); c.fillStyle = "#6fd3ff"; c.fill(); stroke(c, lw * 0.6);
      } else if (m === "angry") { // Zähne zusammengebissen, Lücke bleibt
        const Z = () => { c.beginPath(); c.moveTo(mx - r * 0.3, my + r * 0.2); c.quadraticCurveTo(mx, my - r * 0.2, mx + r * 0.3, my + r * 0.2); c.quadraticCurveTo(mx, my + r * 0.27, mx - r * 0.3, my + r * 0.2); c.closePath(); }; Z(); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); c.fillStyle = "#7a1f2b"; c.fillRect(mx - r * 0.02, my - r * 0.1, r * 0.11, r * 0.5); c.beginPath(); c.moveTo(mx - r * 0.13, my - r * 0.1); c.lineTo(mx - r * 0.13, my + r * 0.4); stroke(c, lw * 0.5); c.restore(); Z(); stroke(c, lw * 0.85);
      } else { // konzentriert: Zunge im Mundwinkel
        const zx = mx + dir * r * 0.17, zy = my + r * 0.06;
        c.save(); c.translate(zx, zy); c.rotate(-dir * 0.45 + Math.sin((o.t || 0) * 3) * 0.12); c.beginPath(); c.moveTo(-r * 0.09, 0); c.lineTo(-r * 0.09, r * 0.1); c.arc(0, r * 0.1, r * 0.09, Math.PI, 0, true); c.lineTo(r * 0.09, 0); c.closePath(); c.fillStyle = "#ff7f92"; c.fill(); stroke(c, lw * 0.75); c.restore();
        c.beginPath(); c.moveTo(mx - dir * r * 0.24, my); c.quadraticCurveTo(mx, my + r * 0.16, mx + dir * r * 0.3, my - r * 0.04); stroke(c, lw);
      }
    },
  },
  front(c, _, x, y, r, dir, lw, o) {
    lokal(c, x, y, r * dir, r, 0, q => { ohren(q, o, 0); haar(q, 0); });
  },
};
function ohren(c, o, w) { // Segelohren, vom Hut heruntergedrückt
  const d = o.mood === "sad" ? 0.42 : o.mood === "happy" || !o.P ? -0.3 : o.mood === "angry" ? -0.12 : 0.1, z = Math.sin((o.t || 0) * 2.6) * 0.04;
  [-1, 1].forEach(s => lokal(c, s * 0.86, 0.22, s, 1, s * (d + z), q => { q.scale(0.88, 0.88);
    const weg = p => { p.moveTo(-0.02, -0.26); p.bezierCurveTo(0.22, -0.52, 0.66, -0.36, 0.56, 0.02); p.bezierCurveTo(0.48, 0.32, 0.16, 0.42, -0.04, 0.24); };
    teil(q, weg, C.skin, LW, w);
    if (w) return;
    q.beginPath(); q.moveTo(0.1, -0.14); q.bezierCurveTo(0.26, -0.3, 0.46, -0.2, 0.4, 0.02); q.bezierCurveTo(0.34, 0.18, 0.2, 0.2, 0.12, 0.12); q.closePath(); q.fillStyle = "#e58a72"; q.fill();
  }));
}
function haar(c, w) { // Zauselhaar, eine Strähne ist beim Üben grün geworden
  teil(c, q => {
    q.moveTo(-0.95, 0.1); q.lineTo(-1.06, -0.34); q.lineTo(-0.88, -0.44); q.lineTo(-0.86, -0.82); q.lineTo(-0.58, -0.8); q.lineTo(-0.42, -1.16); q.lineTo(-0.14, -0.97); q.lineTo(0.12, -1.24); q.lineTo(0.3, -0.95); q.lineTo(0.66, -1.04); q.lineTo(0.7, -0.72);
    q.lineTo(0.98, -0.6); q.lineTo(0.94, -0.3); q.lineTo(0.97, 0.08); q.lineTo(0.8, -0.2); q.lineTo(0.64, -0.26); q.lineTo(0.5, -0.5); q.lineTo(0.28, -0.3); q.lineTo(0.08, -0.52); q.lineTo(-0.22, -0.28); q.lineTo(-0.4, -0.48); q.lineTo(-0.68, -0.2); q.closePath();
  }, C.hair, LW, w);
  if (w) return;
  teil(c, q => { q.moveTo(-0.12, -0.95); q.lineTo(0.12, -1.24); q.lineTo(0.28, -0.95); q.lineTo(0.28, -0.32); q.lineTo(0.08, -0.52); q.closePath(); }, C.frosch, LW * 0.8, 0);
}
function kopf(c, x, y, r, o = {}) {
  const P = o.hut === false ? null : haltung(o), dir = o.dir || 1, q = { ...o, P };
  const mitHut = w => lokal(c, x + P.x * r * dir, y + P.y * r, r * dir, r, P.rot * dir, k => hut(k, P, w, -dir));
  if (P) mitHut(1);
  c.save();
  if (P && P.y > -0.6) { const a = P.rot * dir, q = (u, v) => c.lineTo(x + (u * Math.cos(a) - v * Math.sin(a)) * r, y + (P.y + u * Math.sin(a) + v * Math.cos(a)) * r); c.beginPath(); q(-4, -0.04); q(4, -0.04); q(4, 5); q(-4, 5); c.clip(); } // was unter dem Hut steckt, bleibt drunter
  drawStyledHead(c, C, STIL, x, y, r, q); c.restore();
  if (P) mitHut(0);
  if (P && o.mood === "angry") [-1, 1].forEach(s => { // Dampf aus den Ohren
    const k = ((o.t || 0) * 0.9 + (s > 0 ? 0.45 : 0)) % 1, g = r * 0.14 * Math.sin(Math.PI * Math.sqrt(k)), X = x + s * r * (1.5 + k * 0.12), Y = y + r * (0.12 - k * 0.32), T = [[0, 0, 1], [s * 1.15, -0.5, 0.85], [s * 0.7, 0.6, 0.65]];
    if (g > r * 0.06) for (const [d, col] of [[r * 0.055, INK], [0, "#fff"]]) for (const a of T) { circ(c, X + a[0] * g, Y + a[1] * g, a[2] * g + d); c.fillStyle = col; c.fill(); }
  });
}

// ---------- Super: Hut-Trick ----------
const FELD = P => ({ bewohner: "", mood: "", len: 1.32, a0: 0.1, a1: -0.25, a2: -0.2, v: 0, auf: 0, ...P });
function grauer(c, x, y, r, dir, look) {
  circ(c, x, y, r * 1.12); c.fillStyle = "#fff"; c.fill(); circ(c, x, y, r); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 4, x, y, r); g.addColorStop(0, "#dfe4ee"); g.addColorStop(1, "#98a2b8"); circ(c, x, y, r * 0.915); c.fillStyle = g; c.fill();
  [-1, 1].forEach(s => { const ex = x + dir * 8 + s * 15; c.beginPath(); c.ellipse(ex, y - 3, 10, 13, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, ex + Math.cos(look) * 4.5, y - 3 + Math.sin(look) * 6, 5.5); c.fillStyle = INK; c.fill(); });
  c.beginPath(); c.ellipse(x + dir * 8, y + 25, 6, 7, 0, 0, TAU); c.fillStyle = "#4a3040"; c.fill(); stroke(c, 3);
}
const ZACK = ["#ffe14d", "#b98bff", C.frosch];
function superZug(c, k, F) {
  const { W, G, dir } = F; c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
  const HR = 72, HX = [926, 1158], hy = G - 14, sx = 420, sy = G - 54;
  const an = 0.52, ein = 0.8, start = { x: HX[0] - 6, y: hy - HR * 1.32 };
  // Wurfbogen durch Hutspitze, Scheitel y 320, Torlinie y 500
  const bogen = q => { const p = q, x = mix(start.x, 1705, p), h = 4 * p * (1 - p); return { x, y: mix(start.y, 545, p) - h * 208 }; };
  // Bodenschatten
  c.fillStyle = "rgba(5,25,40,.28)"; for (const x of [sx, 1350]) { c.beginPath(); c.ellipse(x, G + 2, 50, 9, 0, 0, TAU); c.fill(); }
  // Hut fliegt los und wird unterwegs zu zweien
  const fl = weich(ph(k, 0.1, 0.3)), flug = (i, q) => ({ x: mix(sx, HX[i], q), y: mix(sy - 62, hy, q) - 4 * q * (1 - q) * (i ? 215 : 90) });
  if (fl > 0 && k < 0.37) [0, 1].forEach(i => {
    const a = 1 - ph(k, 0.29, 0.37); c.globalAlpha = a; c.lineCap = "round";
    for (const [w, col] of [[26, INK], [17, "#8f55ff"], [6, "#e4d2ff"]]) { c.beginPath(); for (let j = 0; j <= 20; j++) { const p = flug(i, mix(Math.max(0, fl - 0.6), fl, j / 20)); c.lineTo(p.x, p.y - 34); } c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    for (let j = 1; j < 5; j++) { const p = flug(i, Math.max(0.02, fl - j * 0.13)); funkel(c, p.x, p.y - 34 + (j % 2 ? 26 : -26), 15 - j, ZACK[j % 3], j); }
    c.globalAlpha = 1;
  });
  // Schütze: ohne Hut kommen Zausel und Segelohren raus
  const wirft = k < 0.1;
  kopf(c, sx, sy, 54, { dir: 1, look: 0, t: k * 2.2, mood: k > 0.8 ? "happy" : "", staun: k > an && k < 0.8, hut: wirft ? { y: -1.05 - 0.5 * Math.sin(ph(k, 0, 0.1) * Math.PI), rot: -0.25, bewohner: "", a2: -0.4 } : false });
  // Verteidiger schaut erst ratlos, dann auf den glitzernden Hut, dann dem Ball nach
  const bq = ph(k, an, ein), bp = bogen(bq), dreh = k < 0.36 ? Math.PI + Math.sin(k * 40) * 0.5 : k < an ? 2.85 : Math.atan2(bp.y - (G - 60), bp.x - 1350);
  const sprung = Math.sin(ph(k, 0.6, 0.78) * Math.PI) * 60;
  grauer(c, 1350, sy - sprung, 54, -1, dreh);
  // Hüte
  if (fl > 0) [1, 0].forEach(i => {
    const p = flug(i, fl), echt = i === 0, steht = k > 0.3, sq = steht ? 1 - 0.22 * Math.exp(-(k - 0.3) * 26) * Math.cos((k - 0.3) * 60) : 1;
    const raus = k > an, wack = steht && !raus ? Math.sin(k * 75) * 0.07 : 0;
    if (steht) { c.fillStyle = "rgba(5,25,40,.28)"; c.beginPath(); c.ellipse(p.x, G + 3, 82, 10, 0, 0, TAU); c.fill(); }
    if (echt && steht && !raus) { // der Verrat: goldener Schein
      const g = c.createRadialGradient(p.x, p.y - 45, 10, p.x, p.y - 45, 145); g.addColorStop(0, "rgba(255,226,90,.85)"); g.addColorStop(1, "rgba(255,226,90,0)"); c.fillStyle = g; c.fillRect(p.x - 150, p.y - 195, 300, 215);
    }
    const P = FELD({ beule: echt && k > 0.4 && !raus ? ph(k, 0.4, an) : null, a1: -0.25 + wack * 2, a2: raus && echt ? -0.2 - 1.9 * weich(ph(k, an, 0.66)) : -0.2 });
    if (!echt && (k > 0.45 && !raus || k > 0.7)) { P.bewohner = "frosch"; P.mood = k > 0.7 ? "happy" : ""; }
    hutWelt(c, p.x, p.y, HR, 1, steht ? wack * 0.5 : (i ? 0.5 : -0.4) * Math.sin(fl * Math.PI), P, sq);
    if (echt && steht && !raus) for (let j = 0; j < 7; j++) { // Glitzern steigt auf
      const q = (k * 5 + j / 7) % 1, x = p.x + Math.sin(j * 2.4) * (76 + q * 22), y = p.y - 6 - q * 150; if (q > 0.08 && q < 0.92) funkel(c, x, y, 24 * Math.sin(q * Math.PI) + 3, j % 3 ? "#ffe14d" : "#fff", q * 1.5, 3.5);
    }
  });
  // Falscher Hut: nur der Frosch hüpft heraus und plumpst wieder hinein
  if (k > an && k <= 0.7) { const q = ph(k, an, 0.7); froschWelt(c, HX[1] + 2, hy - HR * 1.55 - 4 * q * (1 - q) * 80, 27, "happy", 1, Math.sin(q * TAU) * 0.25); }
  // Ball
  if (k < 0.1) { const q = ph(k, 0, 0.08); if (q < 1) { const x = mix(512, sx + 4, q), y = mix(G - 90, sy - 70, q) - 4 * q * (1 - q) * 45; drawBall(c, "klassik", x, y, 24, q * 5); funkel(c, x + 34, y + 18, 12, "#ffe14d", 0); } }
  if (k > an) {
    const drin = ph(k, ein, 0.92), x = bp.x, y = bq < 1 ? bp.y : mix(545, G - 24, drin * drin);
    if (k < 0.9) { // Zauberband mit Sternen
      c.globalAlpha = 1 - ph(k, 0.82, 0.9); c.lineCap = "round"; const v = Math.max(0, bq - 0.42);
      for (const [n, w0, col] of [[0, 46, INK], [1, 34, "#7a3df0"], [2, 20, "#ffcf3a"], [3, 8, "#fffbe0"]]) for (let j = 0; j < 26; j++) { const a = bogen(mix(v, bq, j / 26)), b = bogen(mix(v, bq, (j + 1) / 26)); c.lineWidth = w0 * (0.12 + 0.88 * (j + 1) / 26); if (n && j < n * 2) continue; c.strokeStyle = col; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
      for (let j = 0; j < 8; j++) { const q = Math.floor(bq * 16) / 16 - j * 0.0625; if (q < 0.02) continue; const p = bogen(q), n = Math.round(q * 16); funkel(c, p.x + Math.sin(n * 5) * 12, p.y + (n % 2 ? 34 : -34) + j * 3, 17 - j * 1.4, ZACK[n % 3], n, 3.5); }
      c.globalAlpha = 1;
    }
    if (k < 0.64) wolke(c, start.x, start.y - 6, 14 + 26 * ph(k, an, 0.64) , "#d9c4ff", k * 4);
    if (drin >= 0.4) { const e = ph(k, 0.84, 1); for (let j = 0; j < 9; j++) { const a = -Math.PI * (0.08 + j * 0.105), d = 38 + 74 * Math.sqrt(e); funkel(c, 1700 + Math.cos(a) * d * 0.75, G - 50 + Math.sin(a) * d * 1.35, 17 * (1.1 - e * 0.6), ZACK[j % 3], j + e * 2, 3.5); } }
    drawBall(c, "klassik", x, y, 24, bq * 12);
    if (drin >= 0.7) { const q = ph(k, 0.885, 0.95); hutWelt(c, x, y - 15 - (1 - q) * 70, 33, -1, 0.12, FELD({ a2: -1.2 }), 1); } // Ball setzt sich ein Hütchen auf
  }
  c.restore();
}

// ---------- Torjubel: Hut hoch, Hut weg, Hut drüber ----------
function torreaktion(c, r, k, dir) {
  c.save(); c.scale(dir, 1); const hock = Math.sin(ph(k, 0, 0.25) * Math.PI), hoch = Math.sin(ph(k, 0.18, 0.86) * Math.PI), zu = ph(k, 0.86, 1);
  const u = r * 0.12 - hoch * r * 0.1 + hock * r * 0.1, t = k * 2;
  c.translate(0, u); c.scale(1 + hock * 0.06 - hoch * 0.03, 1 - hock * 0.08 + hoch * 0.03);
  const frei = k > 0.2 && k < 0.88;
  if (frei) {
    kopf(c, 0, 0, r, { dir: 1, look: -1.4, mood: k < 0.6 ? "happy" : "", staun: k >= 0.6, t, hut: false });
    const y = -r * (1.05 + hoch * 0.55), q = ph(k, 0.18, 0.86);
    hutWelt(c, 0, y, r * 0.92, 1, Math.sin(q * Math.PI * 2) * 0.3, FELD({ len: 1.05, a1: -0.4 }));
    for (let j = 0; j < 4; j++) funkel(c, (j % 2 ? 1 : -1) * r * 1.5, -r * (0.75 + j * 0.55 * hoch), r * 0.15, ZACK[j % 3], j + k * 3, 2);
    froschWelt(c, mix(-r * 1.3, r * 1.3, weich(ph(q, 0.35, 0.72))), -r * (0.5 + hoch * 1.0 + 1.3 * Math.sin(ph(q, 0.35, 0.72) * Math.PI)), r * 0.27, "happy", 1, mix(-0.4, 0.4, q));
  } else if (k <= 0.2) kopf(c, 0, 0, r, { dir: 1, look: 0, mood: "", t, hut: { y: -0.32 + hock * 0.1, len: 1.15 } });
  else kopf(c, 0, 0, r, { dir: 1, look: 0, mood: "happy", t: 0, hut: { y: mix(-0.72, 0.06, weich(zu)), rot: 0.07, len: 1.35, a0: 0, a1: 0.05, a2: 0, auf: -0.1 } }); // Hut bis zur Nase, nur das Zahnlückengrinsen schaut raus
  c.restore();
}

// ---------- Meister: Spruch geht schief (Rollentausch mit dem Frosch), dann klappt er ----------
function pokal(c, x, y, s) {
  lokal(c, x, y, s, s, 0, q => { for (const w of [1, 0]) {
    [-1, 1].forEach(d => { q.beginPath(); q.ellipse(d * 0.86, -0.1, 0.32, 0.36, 0, 0, TAU); for (const [b, col] of w ? [[0.5, "#fff"]] : [[0.32, INK], [0.15, "#ffc21f"]]) { q.lineWidth = b; q.strokeStyle = col; q.stroke(); } });
    teil(q, p => { p.moveTo(-0.85, -0.6); p.lineTo(0.85, -0.6); p.quadraticCurveTo(0.8, 0.5, 0.18, 0.62); p.lineTo(0.2, 0.9); p.lineTo(0.55, 1.12); p.lineTo(-0.55, 1.12); p.lineTo(-0.2, 0.9); p.lineTo(-0.18, 0.62); p.quadraticCurveTo(-0.8, 0.5, -0.85, -0.6); p.closePath(); }, "#ffc21f", 0.12, w);
  } q.beginPath(); q.moveTo(-0.55, -0.38); q.quadraticCurveTo(-0.5, 0.1, -0.28, 0.28); q.lineWidth = 0.16; q.strokeStyle = "#fff3b0"; q.stroke(); });
}
function meister(c, r, k, dir) {
  c.save(); c.scale(dir, 1); const t = k * 3; c.translate(0, r * 0.55);
  // Lichtkranz
  const gl = ph(k, 0.3, 0.6); if (gl > 0) { c.save(); c.globalAlpha = gl * 0.5; c.rotate(k * 0.8); c.fillStyle = k > 0.8 ? "#ffe14d" : "#b98bff"; for (let j = 0; j < 10; j++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 3.6, j * TAU / 10, j * TAU / 10 + 0.3); c.fill(); } c.restore(); }
  if (k < 0.32) { // Zauberstab-Zweig, Zunge raus, Hut zittert
    const a = Math.sin(k * 45) * 0.16; kopf(c, 0, 0, r, { dir: 1, look: -0.5, mood: "", t, hut: { rot: -0.07 + Math.sin(k * 70) * 0.03 } });
    c.save(); c.translate(r * 1.25, r * 0.75); c.rotate(0.25 + a); c.lineCap = "round"; c.lineJoin = "round";
    for (const [w, col] of [[11, "#fff"], [7, INK], [3.4, "#b9713a"]]) { c.beginPath(); c.moveTo(0, r * 0.25); c.lineTo(r * 0.08, -r * 0.35); c.lineTo(-r * 0.04, -r * 0.75); c.lineTo(r * 0.06, -r * 1.2); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    funkel(c, r * 0.06, -r * 1.4, r * (0.3 + 0.1 * Math.sin(k * 30)), "#ffe14d", k * 6, 2.5); c.restore();
    funkel(c, r * 0.95, -r * 1.6, r * 0.13, "#b98bff", 1, 2); funkel(c, r * 1.75, -r * 1.35, r * 0.13, C.frosch, 0, 2);
  } else if (k < 0.84) { // vertauscht: großer Frosch trägt den Hut, winziger Lehrling guckt oben heraus
    const q = ph(k, 0.46, 0.58), h = Math.abs(Math.sin(k * 14)) * r * 0.08;
    if (k > 0.45) { froschWelt(c, 0, -h + r * 0.05, r * 1.08, k > 0.76 ? "happy" : "", 1, 0, {}); hutWelt(c, 0, -h - r * 1.22, r * 0.8, 1, 0.08, { ...FELD({ len: 1.0 }), gross: 0.5, bewohner: "mini", v: 0 }); }
    if (q <= 0) wolke(c, 0, -r * 0.45, r * (1.25 + ph(k, 0.32, 0.55) * 0.55), "#cdb0ff", k * 3);
    else if (q < 1) for (let j = 0; j < 6; j++) { const a = j * TAU / 6 + 0.5; wolke(c, Math.cos(a) * r * (0.75 + q), -r * 0.45 + Math.sin(a) * r * (0.7 + q * 0.7), r * 0.72 * (1 - q), "#cdb0ff", j); } // Wolke zerfällt in Wölkchen
    if (q < 1) for (let j = 0; j < 5; j++) { const a = -0.3 - j * 0.62; funkel(c, Math.cos(a) * r * 1.65, -r * 0.45 + Math.sin(a) * r * 1.7, r * 0.24 * (1 - q * 0.7), ZACK[j % 3], j + k * 3, 2.5); }
  } else { // klappt: Pokal aus dem Hut, Frosch obendrauf
    const q = weich(ph(k, 0.84, 0.95));
    kopf(c, 0, 0, r, { dir: 1, look: -1.5, mood: "happy", t: 0, hut: { bewohner: "", y: -0.5, rot: 0, len: 0.62, a0: 0, a1: 0, a2: 0 } });
    froschWelt(c, 0, -r * (1.35 + 1.62 * q), r * 0.3, "happy", 1, 0, { ganz: 1, streck: 0.1 });
    pokal(c, 0, -r * (1.0 + 0.95 * q), r * 0.58);
    for (let j = 0; j < 8; j++) { const s = j % 2 ? 1 : -1; funkel(c, s * r * (1.35 + 0.5 * Math.abs(Math.sin(j * 3))), -r * (2.9 - j * 0.42) + ph(k, 0.84, 1) * r * 0.2, r * 0.17, ZACK[j % 3], j + k * 3, 2); }
  }
  c.restore();
}

export default {
  id: "zauberlehrling", name: "Pokus", superName: "Hut-Trick",
  idee: "Zauberlehrling mit viel zu großem Hut: Nur die Segelohren halten ihn, und oben aus der Spitze guckt ein Frosch, der jede Laune mitmacht.",
  regel: "Der Ball verschwindet im Hut, der Hut wird zu zwei Hüten: 60 % und 42 % des Wegs vor dem Tor (mindestens 300 und 170). Ab 0,65 s glitzert der echte 0,5 s lang, dann schießt der Ball oben heraus: aus dem vorderen Hut als Bogen (Scheitel y 320, 0,62 s), aus dem hinteren flach (0,4 s). Aus dem falschen hüpft nur der Frosch.",
  abwehr: "Aufs Glitzern achten: vorderer Hut heißt springen, hinterer heißt unten bleiben; berühren stoppt. Preis: 1,1 s lang Frosch (grün, kann nur hüpfen).",
  kopf, super: superZug, torreaktion, meister,
};
