// Vulkan: Lavaströme, Palmen und Echsen vor glühendem Abendhimmel. Reine Zeichnung, Aufbau wie arena-welten.js; Hindernisse
// zeichnet arena-art.js. Bei Toren bricht der Vulkan aus und wirft Lavabrocken, die Echsen tanzen.
import { blit, bodenX, clamp, ell, eo, feldX, FT, G, glow, INK, inside, JUBEL, layer, lin, linX, poly, rng, shade, shape, sterne, streu, TAU, treffer, trefferRing, W } from "../../zeichnen.js";

const N = "#2c0f26", RAND = 62;                                            // Kontur, Höhe des Kraters
/** Lavaströme: Abstand zur Mitte oben und unten, Höhe unten, Breite */
const STROEME = [[-62, -330, FT - 16, 26], [-18, -120, FT - 30, 18], [34, 150, FT - 26, 20], [84, 400, FT - 12, 26]];


function kette(b, R, y, a, f, col) { b.fillStyle = col; b.beginPath(); b.moveTo(R.x0, FT); for (let x = R.x0; x <= R.x1; x += 10) b.lineTo(x, y - Math.abs(Math.sin(x * f + 1)) * a - Math.abs(Math.sin(x * f * 2.7)) * a * 0.4); b.lineTo(R.x1, FT); b.fill(); }
function berg(b, M) {
  const p = c => { c.moveTo(M - 640, FT); c.quadraticCurveTo(M - 300, 262, M - 196, 150); c.quadraticCurveTo(M - 150, 96, M - 112, RAND); c.lineTo(M - 74, RAND + 9); c.lineTo(M - 34, RAND - 4); c.lineTo(M + 22, RAND + 8); c.lineTo(M + 70, RAND - 3); c.lineTo(M + 112, RAND + 2); c.quadraticCurveTo(M + 156, 100, M + 204, 156); c.quadraticCurveTo(M + 310, 266, M + 640, FT); c.closePath(); };
  shape(b, ell(M, RAND + 2, 104, 18), "#ffd24d", N, 5);
  shape(b, p, linX(b, M - 460, M + 460, [[0, "#5a2145"], [0.5, "#8e3a50"], [1, "#4a1a3e"]]), N, 6);
  inside(b, p, () => {
    b.fillStyle = "rgba(40,10,40,.3)"; for (const [x, w] of [[-214, 40], [-86, 26], [96, 30], [236, 46]]) { b.beginPath(); b.moveTo(M + x * 0.42, RAND); b.lineTo(M + x * 1.5 - w, FT); b.lineTo(M + x * 1.5 + w * 1.6, FT); b.fill(); }
    b.save(); b.globalCompositeOperation = "lighter"; glow(b, M, RAND + 6, 250, "255,120,50", 0.6); b.restore();
    b.strokeStyle = "rgba(255,190,140,.35)"; b.lineWidth = 6; b.beginPath(); b.moveTo(M - 108, RAND + 8); b.quadraticCurveTo(M - 150, 104, M - 196, 158); b.quadraticCurveTo(M - 300, 270, M - 560, FT); b.stroke();
  });
}
const stromPfad = (M, [x0, x1, y1]) => c => { c.moveTo(M + x0, RAND + 6); c.bezierCurveTo(M + x0 * 1.2, RAND + 90, M + x1 * 0.62, y1 - 116, M + x1 * 0.8, y1 - 52); c.quadraticCurveTo(M + x1 * 0.9, y1 - 20, M + x1, y1); };
/** Lava fließt: helle Schollen wandern in den Strömen nach unten */
function stroeme(c, M, t) {
  blit(c, layer("vulkan-strom", M - 460, RAND - 10, M + 460, FT + 16, b => STROEME.forEach(s => { for (const [k, col] of [[12, N], [0, "#ff5a26"], [-9, "#ff9a2e"]]) shape(b, stromPfad(M, s), null, col, s[3] + k); })));
  c.save(); c.lineCap = "round"; c.strokeStyle = "#ffe98a"; STROEME.forEach((s, i) => { c.lineWidth = s[3] * 0.3; c.setLineDash([24, 46]); c.lineDashOffset = -t * 34 - i * 17; c.beginPath(); stromPfad(M, s)(c); c.stroke(); }); c.restore();
}
/** Lavasee zwischen Vulkan und Feld */
function see(b, R) { b.fillStyle = N; b.fillRect(R.x0, FT - 34, R.x1 - R.x0, 40); b.fillStyle = lin(b, FT - 30, FT, [[0, "#ff7a2a"], [1, "#ffc93f"]]); b.fillRect(R.x0, FT - 29, R.x1 - R.x0, 30); const r = rng(4); for (let i = 0; i < 46; i++) { b.fillStyle = i % 2 ? "rgba(255,245,170,.8)" : "rgba(190,40,40,.55)"; b.beginPath(); b.ellipse(r(R.x0, R.x1), r(FT - 24, FT - 8), r(14, 46), r(2, 4), 0, 0, TAU); b.fill(); } }
function boden(b, R, L) {
  const w = R.x1 - R.x0, r = rng(55); b.fillStyle = "#7d4557"; b.fillRect(R.x0, FT, w, R.y1 - FT); L.pitch(b, R, "#83495a", "#774054", null);
  b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  // Basaltplatten, einzelne Fugen glühen
  const ys = [330, 354, 386, 428, 484, 556, 650, 770]; b.lineJoin = "round";
  for (let i = 0; i < ys.length - 1; i++) for (let k = -4; k < 15; k++) {
    const u = (k + (i % 2) * 0.5) * W / 10, v = u + W / 10, a = ys[i], e = ys[i + 1], m = (a + e) / 2, z = W / 60, q = r();
    b.beginPath(); b.moveTo(bodenX(u + z, a), a); b.lineTo(bodenX(v - z, a), a); b.lineTo(bodenX(v, m), m); b.lineTo(bodenX(v - z, e), e); b.lineTo(bodenX(u + z, e), e); b.lineTo(bodenX(u, m), m); b.closePath();
    b.fillStyle = q < 0.3 ? "rgba(255,200,170,.1)" : q < 0.55 ? "rgba(50,10,45,.16)" : "rgba(0,0,0,0)"; b.fill(); b.strokeStyle = q > 0.86 ? "rgba(255,140,60,.75)" : "rgba(52,16,44,.5)"; b.lineWidth = 2 + i * 0.45; b.stroke();
  }
  b.globalCompositeOperation = "lighter"; glow(b, (W / 2), FT + 20, 620, "255,120,50", 0.42, 0.2); b.restore();
  L.fieldLines(b, "rgba(255,236,205,.92)", R);
  // Felskante zum See
  const kante = c => { c.moveTo(R.x0 - 9, FT + 7); for (let x = Math.floor(R.x0 / 46) * 46, i = 0; x < R.x1 + 46; x += 46, i++) c.lineTo(x, FT - 9 - Math.abs(Math.sin(x * 1.7)) * 9); c.lineTo(R.x1 + 9, FT + 7); c.closePath(); }; shape(b, kante, "#5d2c48", N, 5);
  L.front(b, R, "", "#2f1030", "", true);
}
function palme(b, x, y, d, k) {
  b.save(); b.translate(x, y); b.scale(d * k, k); const p = c => { c.moveTo(-15, 0); c.quadraticCurveTo(-4, -110, 40, -204); c.lineTo(56, -198); c.quadraticCurveTo(22, -100, 17, 0); c.closePath(); };
  shape(b, p, linX(b, -15, 50, [[0, "#5a2b3f"], [1, "#a85a4a"]]), N, 6); inside(b, p, () => { b.strokeStyle = "rgba(44,15,38,.5)"; b.lineWidth = 5; for (let i = 0; i < 9; i++) { b.beginPath(); b.moveTo(-20, -14 - i * 22); b.quadraticCurveTo(14, -4 - i * 22, 60, -22 - i * 22); b.stroke(); } });
  for (const [a, l, col] of [[-2.75, 124, "#1f6d5c"], [-0.42, 128, "#1f6d5c"], [-2.2, 118, "#2f9468"], [-0.95, 116, "#2f9468"], [-1.6, 96, "#46b077"], [2.75, 88, "#2f9468"], [0.32, 92, "#2f9468"]]) { b.save(); b.translate(48, -202); b.rotate(a); shape(b, c => { c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -l * 0.34, l, l * 0.1); c.quadraticCurveTo(l * 0.45, l * 0.1, 0, 0); c.closePath(); }, col, N, 4.5); b.restore(); }
  for (const [dx, dy] of [[40, -192], [58, -188]]) shape(b, ell(dx, dy, 10), "#8a4a3a", N, 4); b.restore();
}
function fels(b, x, k) { shape(b, poly([[x - 64 * k, FT + 8], [x - 50 * k, FT - 36 * k], [x - 16 * k, FT - 58 * k], [x + 26 * k, FT - 42 * k], [x + 58 * k, FT + 8]]), linX(b, x - 60, x + 60, [[0, "#6b3048"], [1, "#4a1d3c"]]), N, 5); b.strokeStyle = "#ff8a3a"; b.lineWidth = 4; b.beginPath(); b.moveTo(x - 18 * k, FT - 50 * k); b.lineTo(x - 6 * k, FT - 28 * k); b.lineTo(x - 20 * k, FT - 10); b.moveTo(x - 6 * k, FT - 28 * k); b.lineTo(x + 20 * k, FT - 16 * k); b.stroke(); }
function schale(c, x, t) {
  glow(c, x, FT - 100, 96, "255,180,70", 0.6 + 0.12 * Math.sin(t * 5 + x)); shape(c, poly([[x - 13, FT + 6], [x - 9, FT - 64], [x + 9, FT - 64], [x + 13, FT + 6]]), "#6b3048", N, 5);
  for (const [k, col, lw] of [[1, "#ff6a2a", 4], [0.56, "#ffe070", 0]]) { const f = Math.sin(t * 6 + x) * 5 * k; shape(c, q => { q.moveTo(x - 25 * k, FT - 78); q.quadraticCurveTo(x - 25 * k, FT - 104, x - 9 * k + f, FT - 78 - 54 * k); q.quadraticCurveTo(x - 2, FT - 108, x + 8 * k + f, FT - 78 - 66 * k); q.quadraticCurveTo(x + 28 * k, FT - 104, x + 25 * k, FT - 78); q.closePath(); }, col, lw ? N : null, lw); }
  shape(c, poly([[x - 36, FT - 82], [x + 36, FT - 82], [x + 20, FT - 56], [x - 20, FT - 56]]), "#8f4a58", N, 5);
}
/** Rauch aus dem Krater */
function rauch(c, M, t, mehr) {
  for (let k = 0; k < 10; k++) { const u = (t * 0.055 + k / 10) % 1, r = 30 + u * 78 + mehr * 22; c.fillStyle = `rgba(${mehr ? "120,40,60" : "94,34,84"},${0.72 * Math.sin(u * Math.PI)})`; c.beginPath(); c.arc(M + Math.sin(k * 2.3 + u * 3) * 26 + u * 150, RAND - 16 - u * 250, r, 0, TAU); c.fill(); }
}
/** Ausbruch beim Tor: Fontäne und Brocken im Bogen, kein Blitz */
function ausbruch(c, M, g, calm) {
  const a = clamp((JUBEL - g) / 0.9, 0, 1), h = calm ? 110 : 150 * eo(g / 0.5) * (0.85 + 0.15 * Math.sin(g * 9)); c.globalAlpha = a; glow(c, M, RAND - 30, 300, "255,170,60", 0.8);
  for (const [k, col] of [[1, "#ff5a26"], [0.66, "#ffa52e"], [0.34, "#fff0a0"]]) shape(c, q => { q.moveTo(M - 66 * k, RAND + 6); q.quadraticCurveTo(M - 30 * k, RAND - h * 0.7 * k, M - 40 * k, RAND - h * k); q.quadraticCurveTo(M, RAND - h * 1.36 * k, M + 42 * k, RAND - h * k); q.quadraticCurveTo(M + 30 * k, RAND - h * 0.7 * k, M + 66 * k, RAND + 6); q.closePath(); }, col, k === 1 ? N : null, 5);
  if (!calm) for (let i = 0; i < 14; i++) { const u = g - 0.1 - (i % 5) * 0.3; if (u <= 0 || u > 1.7) continue; const x = M + (i - 6.5) * 56 * u, y = RAND - 20 - (310 + (i * 53) % 90) * u + 250 * u * u; if (y > FT - 30) continue; c.save(); c.translate(x, y); c.rotate(u * 4 + i); shape(c, poly([[-13, -6], [-2, -14], [13, -5], [10, 10], [-7, 12]]), i % 2 ? "#ff7a2a" : "#ffb53a", N, 4); c.restore(); }
  c.globalAlpha = 1;
}
/** Kleine Echsen sonnen sich an der Kante, beim Tor tanzen sie */
function echsen(c, t, g) {
  [[640, 1, "#59c26b"], [712, -1, "#3fb3a0"], [1130, -1, "#59c26b"]].forEach(([x, d, col], i) => {
    const an = g < JUBEL, hop = an ? Math.abs(Math.sin(g * 6 + i)) * 30 * clamp(JUBEL - g, 0, 1) : 0; c.save(); c.translate(feldX(x), FT - 10 - hop); c.scale(d, 1); if (an) c.rotate(Math.sin(g * 6 + i) * 0.16);
    c.lineCap = "round"; const sw = Math.sin(t * 2 + i) * 7; for (const [lw, f] of [[15, N], [8, col]]) { c.lineWidth = lw; c.strokeStyle = f; c.beginPath(); c.moveTo(-16, -6); c.quadraticCurveTo(-42, -2, -50, -18 + sw); c.stroke(); }
    blit(c, layer("vulkan-echse" + i, -30, -56, 42, 8, b => { for (const x0 of [-12, 10]) shape(b, ell(x0, -1, 8, 5), shade(col, -0.2), N, 3.5); shape(b, ell(-2, -14, 21, 14), col, N, 4); shape(b, ell(1, -9, 13, 7), "#fff0b8", null); shape(b, ell(19, -33, 17, 14), col, N, 4); for (const [x0, y0] of [[-14, -26], [-4, -30], [5, -38]]) shape(b, poly([[x0 - 6, y0 + 3], [x0 - 2, y0 - 10], [x0 + 6, y0]]), "#ff8a3a", N, 3); shape(b, ell(23, -38, 6), "#fff", N, 3); b.fillStyle = N; b.beginPath(); b.arc(25, -38, 2.8, 0, TAU); b.fill(); b.lineWidth = 3; b.strokeStyle = N; b.beginPath(); b.arc(24, -30, 8, 0.3, 1.6); b.stroke(); })); c.restore();
  });
}

export default ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    const w = R.x1 - R.x0, M = (W / 2), r = rng(13);
    if (R.himmel) R.himmel(b, R); else {
      b.fillStyle = lin(b, R.y0, FT, [[0, "#2b1250"], [0.4, "#8a2360"], [0.72, "#f0553f"], [1, "#ffc15a"]]); b.fillRect(R.x0, R.y0, w, FT - R.y0);
      sterne(b, R, r, 36, -60, "255,225,200");
      glow(b, M, RAND, 460, "255,190,90", 0.7);
      // Dunstbänke
      for (const [x, y, l, a] of [[feldX(300), 40, 420, 0.24], [feldX(1480), 6, 460, 0.22], [feldX(1300), 96, 300, 0.2], [feldX(180), 124, 320, 0.2]]) { b.fillStyle = `rgba(255,170,130,${a})`; b.beginPath(); b.ellipse(x, y, l / 2, 14, 0, 0, TAU); b.ellipse(x + l * 0.16, y + 15, l / 3, 9, 0, 0, TAU); b.fill(); }
    }
    kette(b, R, 238, 46, 0.0062, "#c04055"); kette(b, R, 278, 34, 0.0098, "#8f2a52");
    berg(b, M);
    see(b, R);
    boden(b, R, { pitch, fieldLines, front });
    for (const [x, d, k] of [[120, 1, 1], [250, -1, 0.78], [1510, 1, 0.8], [1650, -1, 1.05]]) palme(b, feldX(x), FT + 8, d, k);
    for (const [x, k] of [[430, 1], [1330, 0.9]]) fels(b, feldX(x), k);
  },
  mid(c, s) {
    const t = s.calm ? 2 : s.t, g = s.goalT, M = (W / 2);
    if (!s.ohne?.includes("rauch")) rauch(c, M, t, g < JUBEL && !s.calm ? clamp(JUBEL - g, 0, 1) : 0);
    stroeme(c, M, t);
    if (g < JUBEL) ausbruch(c, M, g, s.calm);
    for (const x of [340, 1423]) schale(c, feldX(x), t);
    if (!s.still || s.st) echsen(c, t, s.calm ? 9 : g);
  },
  air(c, s) { // Glut steigt auf
    const t = s.calm ? 2 : s.t;
    for (let i = 0; i < 46; i++) { const [u, v] = streu(i + 1), x = -200 + u * (W + 400) + Math.sin(t * 1.3 + i) * 20, y = 700 - ((v * 760 + t * (40 + (i % 7) * 14)) % 760); c.fillStyle = `rgba(255,${140 + (i % 5) * 20},60,${0.35 + 0.4 * Math.abs(Math.sin(t * 3 + i))})`; c.fillRect(x, y, 4, 4); }
  },
  lite(c, s) { if (s.goalT < JUBEL) ausbruch(c, (W / 2), s.goalT, s.calm); echsen(c, s.calm ? 2 : s.t, s.calm ? 9 : s.goalT); },
  obs(c, o, q, t) {
    const x = q.x, y = q.y;
    if (o.t === "plat" && o.block) { // Lavafels: kantig, mit glühenden Adern
      const x0 = x - o.w / 2, w = o.w, h = G - y;
      const rock = () => { c.beginPath(); c.moveTo(x0 - 6, G + 2); c.lineTo(x0 + 2, y + 10); c.lineTo(x0 + w * 0.28, y - 2); c.lineTo(x0 + w * 0.62, y + 3); c.lineTo(x0 + w - 2, y + 8); c.lineTo(x0 + w + 6, G + 2); c.closePath(); };
      rock(); c.fillStyle = lin(c, y, G, [[0, "#5a3a32"], [1, "#2a1612"]]); c.fill();
      c.save(); rock(); c.clip();
      c.fillStyle = "rgba(255,255,255,.08)"; c.beginPath(); c.moveTo(x0 + 2, y + 10); c.lineTo(x0 + w * 0.28, y - 2); c.lineTo(x0 + w * 0.36, y + h * 0.5); c.lineTo(x0 + 4, y + h * 0.6); c.fill();
      c.shadowColor = "#ff5a14"; c.shadowBlur = 8; c.strokeStyle = "#ff8a2a"; c.lineWidth = 3; c.lineJoin = "round";
      c.beginPath(); c.moveTo(x0 + w * 0.3, y + 2); c.lineTo(x0 + w * 0.42, y + h * 0.35); c.lineTo(x0 + w * 0.34, y + h * 0.7); c.lineTo(x0 + w * 0.46, G + 2); c.moveTo(x0 + w * 0.42, y + h * 0.35); c.lineTo(x0 + w * 0.7, y + h * 0.5); c.stroke();
      c.shadowBlur = 0; c.restore();
      rock(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      return true;
    }
    if (o.t !== "bump") return false;
    // Magmakugel
    const flash = treffer(o, t), R2 = o.r * (1 + 0.12 * flash);
    const g = c.createRadialGradient(x - R2 * 0.3, y - R2 * 0.3, 2, x, y, R2); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.45, "#ff9a2a"); g.addColorStop(1, "#c2340f");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, R2, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = "rgba(40,10,5,.55)"; [[-0.3, 0.3, 0.22], [0.35, -0.1, 0.18], [0.1, 0.45, 0.14]].forEach(([dx, dy, s]) => { c.beginPath(); c.arc(x + dx * R2, y + dy * R2, s * R2, 0, TAU); c.fill(); });
    trefferRing(c, o, q, flash); return true;
  },
});
