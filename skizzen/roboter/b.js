// Toastbert: ein Roboter, der aus einem Toaster gebaut ist. Die Toasts zeigen seine Laune, das Kabel wedelt wie ein Schwanz,
// und aus dem Mund fährt ein Scherenarm mit gelbem Spülhandschuh.
import { INK, TAU, circ } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const ROT = "#ff5546", ROT_H = "#ff9384", ROT_D = "#c42a35", CHROM = "#dfe8f5", CHROM_D = "#93a3c0", GELB = "#ffd633", GELB_D = "#f0a81c", GLUT = "#ff9a2e";
const TOAST = { gold: ["#c97a2b", "#ffd98c", "#f5bd63"], braun: ["#8a4a1e", "#d9924a", "#b96f30"], kohle: ["#2b2430", "#5a4c55", "#463b45"], ehre: ["#e39a10", "#fff09a", "#ffd23c"] };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, weich = k => { k = cl(k); return k * k * (3 - 2 * k); };
const TIEF = Math.PI / 2;

function ink(c, w, col = INK) { c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
function weg(c, P) { c.beginPath(); c.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 4) c.quadraticCurveTo(P[i], P[i + 1], P[i + 2], P[i + 3]); }
function stern(c, x, y, r, col, w, z = 4, q = 0.36, a = 0) {
  c.beginPath(); for (let i = 0; i < z * 2; i++) { const R = i % 2 ? r * q : r, b = a - TIEF + i * Math.PI / z; c.lineTo(x + Math.cos(b) * R, y + Math.sin(b) * R); }
  c.closePath(); c.fillStyle = col; if (w) ink(c, w); c.fill();
}
/** Dampfwolke in Einheiten des Aufrufers */
function dampf(c, x, y, r, a, w, col = "#fff") {
  c.save(); c.globalAlpha *= a; c.beginPath();
  for (const [u, v, q] of [[-0.7, 0.15, 0.6], [0, -0.3, 0.8], [0.7, 0.1, 0.62], [0, 0.35, 0.6]]) { c.moveTo(x + u * r + q * r, y + v * r); c.arc(x + u * r, y + v * r, q * r, 0, TAU); }
  ink(c, w * 2); c.fillStyle = col; c.fill(); c.restore();
}

// ---------- Toastscheibe: Mitte 0,0, Breite b; oben zwei Beulen ----------
function brot(c, b) {
  const h = b * 0.5;
  c.beginPath(); c.moveTo(-h * 0.8, h); c.lineTo(-h * 0.8, -h * 0.12);
  c.bezierCurveTo(-h * 1.3, -h * 0.3, -h * 1.15, -h * 1.06, -h * 0.5, -h * 1.02); c.quadraticCurveTo(0, -h * 0.72, h * 0.5, -h * 1.02);
  c.bezierCurveTo(h * 1.15, -h * 1.06, h * 1.3, -h * 0.3, h * 0.8, -h * 0.12); c.lineTo(h * 0.8, h);
  c.quadraticCurveTo(h * 0.78, h * 1.14, h * 0.6, h * 1.14); c.lineTo(-h * 0.6, h * 1.14); c.quadraticCurveTo(-h * 0.78, h * 1.14, -h * 0.8, h); c.closePath();
}
function toast(c, x, y, a, b, art, lw, { weiss = false, butter = false } = {}) {
  const [rand, hell, mitte] = TOAST[art];
  c.save(); c.translate(x, y); c.rotate(a);
  if (weiss) { brot(c, b); ink(c, lw * 2.8, "#fff"); }
  brot(c, b); c.fillStyle = rand; c.fill(); ink(c, lw);
  c.save(); c.scale(0.76, 0.76); c.translate(0, b * 0.015); brot(c, b); c.fillStyle = mitte; c.fill(); c.clip();
  c.translate(-b * 0.06, -b * 0.07); brot(c, b * 0.98); c.fillStyle = hell; c.fill(); c.restore();
  c.fillStyle = rand; c.globalAlpha = 0.55; for (const [u, v] of [[-0.2, -0.22], [0.24, -0.3], [0.2, 0.02], [-0.24, 0.12]]) { circ(c, u * b, v * b, b * 0.028); c.fill(); } c.globalAlpha = 1;
  if (butter) { // zerlaufende Butter
    c.beginPath(); c.moveTo(-0.2 * b, -0.2 * b); c.lineTo(0.17 * b, -0.24 * b); c.lineTo(0.2 * b, 0.06 * b); c.quadraticCurveTo(0.17 * b, 0.22 * b, 0.1 * b, 0.07 * b); c.lineTo(-0.02 * b, 0.07 * b); c.quadraticCurveTo(-0.08 * b, 0.32 * b, -0.12 * b, 0.08 * b); c.lineTo(-0.18 * b, 0.07 * b); c.closePath();
    ink(c, lw * 0.9); c.fillStyle = "#fff27a"; c.fill();
    c.fillStyle = "#fffbd2"; c.fillRect(-0.13 * b, -0.16 * b, 0.13 * b, 0.05 * b);
  }
  c.restore();
}

// ---------- Kopf ----------
// zusätzlich zu o: hub (Höhe der Toasts, 1 = ganz draußen, 0 = im Schacht), leer (ohne Toasts), mund: "luke" | "toast"
function roboter(c, x, y, r, o = {}) {
  const dir = o.dir || 1, m = o.mood || "", t = o.t || 0, L = dir, w = Math.max(2, r * 0.085) / r;
  const hub = o.hub ?? (m === "happy" ? 1.02 + Math.abs(Math.sin(t * 5)) * 0.2 : m === "sad" ? 0.3 : m === "angry" ? 0.66 + Math.sin(t * 16) * 0.02 : 0.76 + Math.sin(t * 2.4) * 0.03);
  const art = o.art || (m === "sad" ? "kohle" : m === "angry" ? "braun" : "gold");
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  const scheiben = weiss => { if (o.leer) return;
    const s = m === "happy" ? Math.sin(t * 5) * 0.06 : 0;
    toast(c, -0.43, -0.46 - hub * 0.68, -0.36 - s, 0.8, art, w, { weiss });
    toast(c, 0.31, -0.44 - hub * 0.92, 0.2 + s, 0.88, art, w, { weiss, butter: art === "gold" });
  };
  // Kabel mit Stecker: wedelt froh, hängt traurig, steht wütend steif ab
  const kabel = m === "happy" ? [-0.85, 0.4, -1.42, 0.62, -1.3, 0.02 + Math.sin(t * 11) * 0.1] : m === "sad" ? [-0.8, 0.45, -1.32, 0.1, -1.3, 0.62] : m === "angry" ? [-0.85, 0.4, -1.2, 0.3, -1.34, -0.2] : [-0.85, 0.42, -1.4, 0.72, -1.33, 0.12 + Math.sin(t * 3) * 0.04];
  const sa = m === "sad" ? Math.PI : m === "angry" ? -0.35 + Math.sin(t * 16) * 0.04 : m === "happy" ? 0.1 + Math.sin(t * 11) * 0.45 : 0.1 + Math.sin(t * 3) * 0.12;
  const kopfW = () => circ(c, 0, 0, 1), hebelY = o.hub !== undefined ? mix(0.3, -0.32, cl(o.hub)) : m === "sad" ? 0.3 : m === "angry" ? 0 : -0.24;
  const kabelZ = weiss => {
    weg(c, kabel); if (weiss) ink(c, w * 4.6, "#fff"); ink(c, w * 2.3); ink(c, w * 0.9, "#6c7aa6");
    c.save(); c.translate(kabel[4], kabel[5]); c.rotate(sa);
    const steck = () => { c.beginPath(); c.moveTo(-0.07, 0.05); c.lineTo(-0.19, -0.1); c.lineTo(-0.19, -0.27); c.lineTo(0.19, -0.27); c.lineTo(0.19, -0.1); c.lineTo(0.07, 0.05); c.closePath(); };
    const pin = () => { c.beginPath(); c.moveTo(-0.09, -0.29); c.lineTo(-0.09, -0.46); c.moveTo(0.09, -0.29); c.lineTo(0.09, -0.46); };
    if (weiss) { steck(); ink(c, w * 2.8, "#fff"); pin(); ink(c, w * 3.6, "#fff"); }
    pin(); ink(c, w * 1.8); ink(c, w * 0.75, CHROM); steck(); c.fillStyle = "#5b69ff"; c.fill(); ink(c, w); c.beginPath(); c.moveTo(-0.1, -0.18); c.lineTo(0.1, -0.18); ink(c, w * 0.6, "#a9b2ff");
    c.restore();
  };
  // Hebel an der Vorderseite
  const hebel = () => { c.beginPath(); c.roundRect(0.88, hebelY - 0.1, 0.36, 0.2, 0.09); };
  kabelZ(true); scheiben(true);
  hebel(); ink(c, w * 2.8, "#fff");
  kopfW(); c.lineWidth = w * 2.8; c.strokeStyle = "#fff"; c.stroke();
  scheiben(false); kabelZ(false);
  hebel(); c.fillStyle = GELB; c.fill(); ink(c, w); c.beginPath(); c.moveTo(1.08, hebelY - 0.04); c.lineTo(1.15, hebelY - 0.04); ink(c, w * 0.6, "#fff6c2");
  // Blech
  kopfW(); c.fillStyle = INK; c.fill();
  circ(c, 0, 0, 1 - w); const g = c.createRadialGradient(-0.35 * L, -0.4, 0.1, 0, 0, 1.05); g.addColorStop(0, ROT_H); g.addColorStop(0.62, ROT); g.addColorStop(1, ROT_D); c.fillStyle = g; c.fill();
  c.save(); circ(c, 0, 0, 1 - w); c.clip();
  if (m === "angry") { const h = c.createLinearGradient(0, -0.9, 0, 0); h.addColorStop(0, "rgba(255,190,40,.75)"); h.addColorStop(1, "rgba(255,190,40,0)"); c.fillStyle = h; c.fillRect(-1, -1, 2, 1); }
  c.beginPath(); c.moveTo(-0.52, -1); c.quadraticCurveTo(-0.72, 0, -0.5, 1); ink(c, w * 0.55, ROT_D);   // Blechnaht mit Nieten
  for (const [u, v] of [[-0.8, -0.16], [-0.62, 0.55], [0.78, 0.42]]) { circ(c, u, v, 0.055); c.fillStyle = CHROM; c.fill(); ink(c, w * 0.5); }
  c.beginPath(); c.arc(0, 0, 0.8, L > 0 ? 3.45 : -0.75, L > 0 ? 3.9 : -0.3); ink(c, w * 1.1, "rgba(255,255,255,.6)");
  // Drehregler als Wange: zeigt die Laune
  circ(c, -0.7, 0.22, 0.155); c.fillStyle = CHROM; c.fill(); ink(c, w * 0.7);
  const ra = m === "happy" ? 0.9 : m === "sad" ? -2.4 : m === "angry" ? 2.2 : 0; c.beginPath(); c.moveTo(-0.7, 0.22); c.lineTo(-0.7 + Math.sin(ra) * 0.1, 0.22 - Math.cos(ra) * 0.1); ink(c, w * 0.75, ROT_D);
  c.restore();
  // Schacht: hinten dunkel, Toasts stecken drin, vorne Chromlippe
  const sy = -0.76, sw = 0.72, sh = 0.17;
  c.beginPath(); c.ellipse(0, sy, sw, sh, 0, 0, TAU); c.fillStyle = CHROM; c.fill(); ink(c, w);
  c.beginPath(); c.ellipse(0, sy, sw - 0.1, sh - 0.065, 0, 0, TAU); c.fillStyle = m === "angry" || o.glut ? GLUT : "#3a2034"; c.fill(); ink(c, w * 0.6);
  c.save(); c.beginPath(); c.rect(-3, -6, 6, 6 + sy); c.ellipse(0, sy, sw - 0.13, sh - 0.075, 0, 0, Math.PI); c.clip(); c.beginPath(); c.moveTo(0, 0);
  c.beginPath(); c.moveTo(-3, -6); c.lineTo(3, -6); c.lineTo(3, -1.0); c.lineTo(sw - 0.13, sy); c.ellipse(0, sy, sw - 0.13, sh - 0.075, 0, 0, Math.PI); c.lineTo(-3, -1.0); c.closePath(); c.clip();
  scheiben(false); c.restore();
  c.beginPath(); c.ellipse(0, sy, sw - 0.02, sh - 0.01, 0, 0.35, Math.PI - 0.35); ink(c, w * 0.5, "#fff");
  // Rauch
  if (m === "angry") for (const [i, u] of [[0, -0.86], [1, 0.9]]) { const k = (t * 0.8 + i * 0.5) % 1; dampf(c, u + (i ? 0.1 : -0.1) * k, -0.95 - k * 0.5, 0.2 * Math.sin((0.15 + k * 0.85) * Math.PI), 1, w * 0.6); }
  if (m === "sad") { const s = Math.sin(t * 2) * 0.05; c.save(); c.translate(0.75, -1.12); weg(c, [0, 0, 0.16 + s, -0.12, 0, -0.24, -0.16 - s, -0.36, 0.02, -0.48]); ink(c, w * 2.1); ink(c, w * 0.9, "#c9d0dc"); c.restore(); }
  gesicht(c, m, t, w, L, o);
  c.restore();
}

function gesicht(c, m, t, w, L, o) {
  const look = o.look ?? (L > 0 ? 0 : Math.PI), lx = Math.cos(look) * L, ly = Math.sin(look);
  // zwei verschieden große Lampenaugen in Chromringen
  for (const [ex, ey, R, s] of [[-0.23, -0.12, 0.225, -1], [0.4, -0.14, 0.295, 1]]) {
    circ(c, ex, ey, R + 0.075); c.fillStyle = CHROM; c.fill(); ink(c, w * 0.75);
    circ(c, ex, ey, R - 0.015); c.fillStyle = m === "happy" ? "#fff6c9" : "#fff"; c.fill(); ink(c, w * 0.5);
    c.save(); circ(c, ex, ey, R - 0.015); c.clip();
    if (m === "happy") { c.beginPath(); c.arc(ex, ey + R * 0.42, R * 0.62, Math.PI * 1.08, Math.PI * 1.92); ink(c, w * 1.15); }
    else {
      const q = m === "sad" ? 0.46 : m === "angry" ? 0.4 : 0.5, px = ex + lx * R * 0.34, py = ey + (ly * 0.36 + (m === "sad" ? 0.22 : m === "angry" ? 0.12 : 0)) * R;
      circ(c, px, py, R * q); c.fillStyle = INK; c.fill(); circ(c, px - L * R * 0.16, py - R * 0.18, R * 0.17); c.fillStyle = "#fff"; c.fill();
      if (m === "sad") { circ(c, px + L * R * 0.16, py + R * 0.17, R * 0.1); c.fill(); }
      // Blechlid
      const a = o.blink ? 1 : m === "sad" ? 0.36 : m === "angry" ? 0.4 : s < 0 ? 0.24 : 0, nei = o.blink ? 0 : m === "sad" ? s * 0.42 : m === "angry" ? -s * 0.5 : -0.06;
      if (a) { c.translate(ex, ey - R + a * R * 2); c.rotate(nei); c.beginPath(); c.rect(-R * 2, -R * 3, R * 4, R * 3); c.fillStyle = "#e8453f"; c.fill(); ink(c, w * 0.85); }
    }
    c.restore();
    if (o.blink && m !== "happy") { c.beginPath(); c.arc(ex, ey - R * 0.3, R * 0.75, 0.5, Math.PI - 0.5); ink(c, w); }
  }
  // Mund
  c.save(); c.translate(0.14, 0.5);
  if (o.mund === "luke") { luke(c, w); }
  else if (m === "happy" || o.mund === "toast") {
    const mund = () => { c.beginPath(); c.moveTo(-0.42, -0.15); c.quadraticCurveTo(0, -0.05, 0.42, -0.15); c.quadraticCurveTo(0.36, 0.33, 0, 0.33); c.quadraticCurveTo(-0.36, 0.33, -0.42, -0.15); c.closePath(); };
    mund(); c.fillStyle = "#6e1430"; c.fill(); c.save(); c.clip();
    c.beginPath(); c.ellipse(0.04, 0.32, 0.25, 0.17, 0, 0, TAU); c.fillStyle = "#ff8fa0"; c.fill(); ink(c, w * 0.5);
    zahn(c, -0.13, -0.15, 0.15, 0.2, w); zahn(c, 0.06, -0.15, 0.15, 0.2, w); c.restore(); mund(); ink(c, w);
    if (o.mund === "toast") { c.save(); toast(c, 0.1, 0.12, 0.25, 0.62, "gold", w); c.restore(); }
  } else if (m === "sad") {
    const z = Math.sin(t * 9) * 0.015; weg(c, [-0.28, 0.14 + z, -0.2, -0.06, -0.09, 0.05, 0, 0.13, 0.09, 0.04, 0.2, -0.06, 0.29, 0.14 - z]); ink(c, w * 1.1);
    const k = (t * 0.7) % 1; c.save(); c.translate(0.52, -0.3 + k * 0.42); c.beginPath(); c.moveTo(0, -0.15); c.bezierCurveTo(0.16, 0.06, 0.1, 0.17, 0, 0.17); c.bezierCurveTo(-0.1, 0.17, -0.16, 0.06, 0, -0.15); c.closePath(); ink(c, w * 1.2); c.fillStyle = "#6fd3ff"; c.fill(); circ(c, -0.03 * L, 0.05, 0.03); c.fillStyle = "#fff"; c.fill(); c.restore();
  } else if (m === "angry") {
    c.beginPath(); c.roundRect(-0.36, -0.11, 0.72, 0.29, 0.09); c.fillStyle = CHROM; c.fill(); ink(c, w);
    c.beginPath(); c.moveTo(-0.34, 0.035); for (let i = 0; i < 6; i++) c.lineTo(-0.28 + i * 0.115, i % 2 ? -0.02 : 0.09); c.lineTo(0.35, 0.03); ink(c, w * 0.7);
  } else {
    zahn(c, 0.04, 0.03, 0.15, 0.17, w); weg(c, [-0.32, -0.02, -0.02, 0.17, 0.36, -0.1]); ink(c, w * 1.15);
    c.beginPath(); c.moveTo(0.31, -0.16); c.lineTo(0.41, -0.05); ink(c, w * 0.8);
  }
  c.restore();
}
function zahn(c, x, y, b, h, w) { c.beginPath(); c.roundRect(x, y, b, h, 0.03); c.fillStyle = "#fff"; c.fill(); ink(c, w * 0.6); }
function luke(c, w) { c.beginPath(); c.roundRect(-0.36, -0.24, 0.84, 0.56, 0.16); c.fillStyle = CHROM; c.fill(); ink(c, w); c.beginPath(); c.roundRect(-0.27, -0.155, 0.68, 0.39, 0.1); c.fillStyle = "#3a1330"; c.fill(); ink(c, w * 0.6); }

// ---------- Scherenarm von (x0,y0) nach (x1,y1), n Kreuze, h halbe Höhe ----------
function schere(c, x0, y0, x1, y1, n, h, d, schmal = 0) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, s = L / n;
  const H = i => h * (schmal ? cl((i * s + 12) / schmal) : 1);
  c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.lineCap = c.lineJoin = "round";
  for (const [v, col, hell] of [[1, "#8697bd", "#b9c6e0"], [-1, "#dfe8f5", "#fff"]]) {
    for (let i = 0; i < n; i++) { const q = v * (i % 2 ? 1 : -1), a = q * H(i), e = -q * H(i + 1); c.beginPath(); c.moveTo(i * s, a); c.lineTo((i + 1) * s, e); ink(c, d * 1.85); ink(c, d, col); c.beginPath(); c.moveTo((i + 0.2) * s, mix(a, e, 0.2) - d * 0.18); c.lineTo((i + 0.8) * s, mix(a, e, 0.8) - d * 0.18); ink(c, d * 0.25, hell); }
  }
  for (let i = 0; i <= n; i++) for (const v of i < n ? [-1, 1, 0] : [-1, 1]) { circ(c, (i + (v ? 0 : H(i) / (H(i) + H(i + 1)))) * s, v * H(i), d * 0.62); c.fillStyle = ROT; ink(c, d * 0.6); c.fill(); }
  c.restore();
}

// ---------- Gelber Spülhandschuh. Ursprung: Handgelenk, Finger nach +x; s = Größe (1 = passt um den Ball) ----------
const glied = (c, P, w, col = GELB) => { c.lineCap = "round"; weg(c, P); ink(c, w + 9); return () => { weg(c, P); ink(c, w, col); }; };
function stulpe(c) {
  c.beginPath(); c.moveTo(-6, -15); c.lineTo(17, -13); c.lineTo(17, 13); c.lineTo(-6, 15); c.closePath(); ink(c, 9); c.fillStyle = GELB_D; c.fill();
  c.beginPath(); c.roundRect(-13, -20, 12, 40, 5); ink(c, 9); c.fillStyle = GELB; c.fill(); c.fillStyle = "#fff3a8"; c.fillRect(-10, -14, 3, 13);
}
/** Greift den Ball: Ballmitte liegt bei (54,0) */
function handHinten(c) { stulpe(c); c.beginPath(); c.ellipse(24, 0, 17, 24, 0, 0, TAU); ink(c, 9); c.fillStyle = GELB; c.fill(); }
function handVorn(c) {
  const F = [[22, -14, 28, -35, 56, -29], [22, 15, 30, 37, 60, 28], [20, 2, 30, 14, 45, 12]].map(P => glied(c, P, 12)); F.forEach(f => f());
  c.beginPath(); c.ellipse(20, 0, 11, 17, 0, 0, TAU); c.fillStyle = GELB; c.fill();
  weg(c, [30, -24, 40, -32, 52, -31]); ink(c, 3, "#fff3a8");
}
/** Daumen hoch: Faust mit Daumen nach "oben" (-y); hoch: Drehung schon beim Aufrufer */
function daumen(c) {
  stulpe(c); const d = glied(c, [30, -8, 28, -30, 34, -44], 15); c.beginPath(); c.roundRect(12, -20, 42, 42, 13); ink(c, 9); d(); c.fillStyle = GELB; c.beginPath(); c.roundRect(12, -20, 42, 42, 13); c.fill();
  for (const v of [-7, 2, 11]) { c.beginPath(); c.moveTo(38, v); c.lineTo(52, v); ink(c, 3.4); }
  weg(c, [30, -24, 28, -34, 32, -42]); ink(c, 3, "#fff3a8");
}
/** Offene Hand, trägt etwas auf der Handfläche (Finger nach +x) */
function offen(c, sp = 1) {
  stulpe(c); const F = [[20, -14, 34, -30 * sp, 40, -36 * sp], [26, -8, 48, -14 * sp, 60, -17 * sp], [28, 3, 48, 5, 62, 5 * sp], [22, 12, 40, 26 * sp, 50, 27 * sp]].map(P => glied(c, P, 12));
  c.beginPath(); c.ellipse(24, 0, 17, 20, 0, 0, TAU); ink(c, 9); F.forEach(f => f()); c.fillStyle = GELB; c.beginPath(); c.ellipse(24, 0, 17, 20, 0, 0, TAU); c.fill();
}

// ---------- Super ----------
/** Weg des Balls 0..1 über die Flugzeit u 0..1: vor auf 60 %, zurück auf 33 %, laden, durchziehen */
export function bahn(u) {
  if (u < 0.3) return 0.6 * Math.sin(u / 0.3 * TIEF);
  if (u < 0.46) return mix(0.6, 0.33, weich((u - 0.3) / 0.16));
  if (u < 0.55) return 0.33;
  return mix(0.33, 1, cl((u - 0.55) / 0.45) ** 1.15);
}
function gegner(c, x, y, r, m, look) {
  c.save(); c.translate(x, y); circ(c, 0, 0, r + 6); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, r); c.fillStyle = INK; c.fill(); circ(c, 0, 0, r - 4.6);
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, 5, 0, 0, r); g.addColorStop(0, "#d5dbe8"); g.addColorStop(1, "#8f99b0"); c.fillStyle = g; c.fill(); c.lineCap = "round";
  for (const s of [-1, 1]) { circ(c, -7 + s * 15, -4, 13); c.fillStyle = "#fff"; c.fill(); ink(c, 3); circ(c, -7 + s * 15 + Math.cos(look) * 5, -4 + Math.sin(look) * 6, 5.5); c.fillStyle = INK; c.fill(); }
  c.beginPath(); if (m === "oh") { c.ellipse(-7, 25, 8, 10, 0, 0, TAU); c.fillStyle = INK; c.fill(); } else if (m === "hm") { c.moveTo(-18, 26); c.quadraticCurveTo(-12, 19, -7, 25); c.quadraticCurveTo(-2, 31, 5, 24); ink(c, 4.5); } else { c.moveTo(-16, 23); c.lineTo(2, 23); ink(c, 4.5); }
  c.restore();
}
function super_(c, k, F) {
  const { W, G, GOAL_W, dir } = F; c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
  const hx = 420, hy = G - 54, u = cl((k - 0.04) / 0.76), t = k * 2, y = G - 30, x0 = hx + 88, x1 = W - GOAL_W * 0.42, x = mix(x0, x1, bahn(u)), nach = cl((k - 0.8) / 0.16);
  const zurueck = u > 0.3 && u < 0.46, laden = u >= 0.42 && u < 0.55, los = u >= 0.55, my = hy + 27, mx = hx + 12;
  // Schatten
  c.fillStyle = "rgba(5,20,30,.28)"; for (const [X, q] of [[hx, 58], [1350, 50], [x, 30]]) { c.beginPath(); c.ellipse(X, G + 4, q, 9, 0, 0, TAU); c.fill(); }
  // Reifenspur aus Krümeln: zeigt, wie weit der Ball schon vorn war
  const weit = x0 + (x1 - x0) * Math.max(bahn(Math.min(u, 0.3)), bahn(u));
  for (let i = 0, X = x0 - 10; X < weit - 20; X += 34, i++) { const z = (i * 7919 % 13) / 13; c.fillStyle = i % 3 ? "#ffcf7a" : "#c97a2b"; c.beginPath(); c.ellipse(X, G + 6 + z * 14, 6 + z * 3, 4.5, z * 3, 0, TAU); ink(c, 3.5); c.fill(); }
  // Verteidiger fällt auf die Finte herein und springt zu früh
  const s = cl((k - 0.33) / 0.41), gy = hy - 215 * 4 * s * (1 - s), luft = s > 0 && s < 1;
  // Schütze: Toasts sinken beim Laden und springen beim Losschießen: das Signal für den Verteidiger
  const hub = laden || zurueck ? mix(0.75, 0.12, weich((u - 0.3) / 0.14)) : los ? 1 + 0.45 * Math.abs(Math.cos((u - 0.55) * 9)) * (nach ? 0.6 : 1) : 0.8 + u;
  roboter(c, hx, hy, 54, { dir: 1, look: 0, mood: los ? "happy" : "", t, hub, glut: laden || zurueck, mund: "luke" });
  // Arm
  const handX = x - 54, L = handX - mx;
  if (nach <= 0 || k < 0.8) hand(x, y);
  else { const r = weich(nach), hx2 = mix(handX, W - GOAL_W - 95, r), hy2 = mix(y, y - 46, r); torEffekt(); schere(c, mx, my, hx2 - 8, hy2, 12, 14, 9, 75); c.save(); c.translate(hx2, hy2); c.rotate(-0.08); c.scale(1.45, 1.45); daumen(c); c.restore(); }
  lippe();
  if (luft) for (const q of [-26, 0, 26]) { c.beginPath(); c.moveTo(1350 + q, gy + 74); c.lineTo(1350 + q, gy + 98 + (q ? 0 : 14)); c.lineCap = "round"; ink(c, 7, "rgba(255,255,255,.75)"); }
  gegner(c, 1350, gy, 54, luft ? "oh" : k > 0.75 ? "hm" : k > 0.12 ? "oh" : "", k > 0.75 ? 0.1 : Math.atan2(y - gy, x - 1350));
  c.restore();

  function hand(bx, by) {
    if (los || (u < 0.3 && u > 0.02)) for (const [q, l] of [[-30, 90], [34, 60]]) { c.beginPath(); c.moveTo(bx - 70, by + q - 8); c.lineTo(bx - 70 - l * (los ? 1.5 : 1), by + q - 8); c.lineCap = "round"; ink(c, 6, "rgba(255,255,255,.85)"); }
    if (zurueck || laden) for (const [q, l] of [[-20, 80], [0, 120], [20, 70]]) { c.beginPath(); c.moveTo(bx + 46, by + q); c.lineTo(bx + 46 + l, by + q); c.lineCap = "round"; ink(c, 6, "rgba(255,255,255,.85)"); }
    schere(c, mx, my, bx - 62, by, Math.max(1, Math.min(12, Math.round(L / 22))), mix(25, 13, cl(L / 1100)), 9, 75);
    c.save(); c.translate(bx - 54, by); handHinten(c); c.restore();
    circ(c, bx, by, 28); c.fillStyle = "#fff7cf"; c.fill(); drawBall(c, "klassik", bx, by, 24, bx / 24);
    c.save(); c.translate(bx - 54, by); handVorn(c); c.restore();
  }
  function lippe() { c.save(); c.translate(hx + 0.14 * 54, hy + 27); c.beginPath(); c.moveTo(-15, -4); c.lineTo(-15, 7); c.quadraticCurveTo(-15, 13, -9, 13); c.lineTo(17, 13); ink(c, 8); ink(c, 4, CHROM); c.restore(); }
  function torEffekt() { // Toastregen im Tor
    const p = nach, X = W - GOAL_W * 0.5; drawBall(c, "klassik", X + 6, G - 26, 24, x1 / 24 + p);
    for (const [i, vx, h, a] of [[0, -62, 190, -0.6], [1, -12, 235, 0.3], [2, 30, 170, 0.8]]) toast(c, X + vx * p, G - 60 - h * Math.sin(p * 0.62 * Math.PI), a * p * 1.4, 50, "gold", 4.4, { weiss: true, butter: i === 1 });
    for (const [dx, dy, r] of [[-80, -70, 15], [40, -130, 13], [38, -72, 10]]) stern(c, X + dx, G + dy - 40, r * (0.6 + p * 0.5), "#fff27a", 5);
  }
}

// ---------- Torjubel: Toasts fliegen hoch, drehen sich, einer landet im Mund ----------
function torreaktion(c, r, k, dir) {
  c.save(); c.scale(dir, 1); const t = k * 2.2, duck = k < 0.22 ? weich(k / 0.22) : 0, f = cl((k - 0.22) / 0.56), flug = f > 0 && f < 1, da = f >= 1;
  const hop = flug ? Math.sin(f * Math.PI) * r * 0.3 : da ? Math.abs(Math.sin((k - 0.78) * 14)) * r * 0.08 : 0;
  c.fillStyle = "rgba(5,10,40,.35)"; c.beginPath(); c.ellipse(0, r * 1.22, r * (0.95 - hop / r), r * 0.13, 0, 0, TAU); c.fill();
  c.save(); c.translate(0, r * 1.12); c.scale(1 + duck * 0.12, 1 - duck * 0.16); c.translate(0, -r * 1.12 - hop);
  roboter(c, 0, 0, r, { dir: 1, look: -TIEF, mood: k < 0.22 ? "" : flug && f < 0.7 ? "" : "happy", t, hub: k < 0.22 ? mix(0.7, 0.1, duck) : 0, leer: flug, art: "gold", glut: k < 0.22, mund: da ? "toast" : flug && f < 0.7 ? "" : undefined, blink: k < 0.22 && duck > 0.9 });
  c.restore();
  if (flug) {
    const H = Math.sin(f * Math.PI), y0 = -r * 1.1;
    for (const q of [-0.45, 0, 0.45]) { c.beginPath(); c.moveTo(q * r, y0 - r * 0.25 - hop); c.lineTo(q * r * 1.15, y0 - r * 0.25 - hop - r * 0.38 * (1 - f)); c.lineCap = "round"; ink(c, 3.4, "rgba(255,255,255,.8)"); }
    toast(c, mix(-0.2, -0.62, H) * r, y0 - H * r * 1.35, -f * TAU, r * 0.92, "gold", r * 0.085, { weiss: true });
    toast(c, mix(0.2, 0.62, H) * r, y0 + r * 0.15 - H * r * 1.1, f * TAU, r * 0.92, "gold", r * 0.085, { weiss: true, butter: true });
  }
  if (da) for (const [u, v, q] of [[-1.25, -1.2, 0.2], [1.3, -1.05, 0.25], [1.32, 0.75, 0.14]]) stern(c, u * r, v * r, q * r * (0.8 + 0.2 * Math.sin(t * 8 + u)), "#fff27a", 4);
  c.restore();
}

// ---------- Meister: der Scherenarm fährt aus dem Schacht und stemmt den goldenen Toast, dazu Toastregen ----------
function meister(c, r, k, dir) {
  c.save(); c.scale(dir, 1); const t = k * 3, auf = weich((k - 0.08) / 0.5), yy = r * 0.95, wipp = Math.sin(k * 26) * (1 - k) * 3 * auf, top = yy - r * 1.05 - auf * r * 1.75 + wipp;
  if (auf > 0.25) { // Strahlen
    c.save(); c.globalAlpha = cl((auf - 0.25) * 1.2) * 0.5; c.translate(0, top - r * 0.8); c.rotate(k * 0.7); c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * 9, Math.sin(a) * r * 9); c.lineTo(Math.cos(a + 0.24) * r * 9, Math.sin(a + 0.24) * r * 9); } c.closePath(); c.fillStyle = "#ffd23c"; c.fill(); c.restore();
  }
  for (let i = 0; i < 8; i++) { // Toastregen
    const q = (k * 1.35 + i * 0.37) % 1.25 - 0.1, X = [-1.95, 1.75, -1.35, 2.05, -1.8, 1.4, -2.1, 1.9][i] * r; if (k < 0.3 + i * 0.03) continue;
    toast(c, X, mix(-r * 3.9, r * 2.5, q), Math.sin(t * 2 + i) + i, r * (0.42 + i % 3 * 0.07), "gold", 2.6);
  }
  c.fillStyle = "rgba(5,10,40,.4)"; c.beginPath(); c.ellipse(0, yy + r * 1.2, r * 1.05, r * 0.14, 0, 0, TAU); c.fill();
  roboter(c, 0, yy, r, { dir: 1, look: -TIEF, mood: k < 0.12 ? "" : "happy", t, leer: true, glut: true, hub: 1 - auf });
  if (auf > 0.02) { schere(c, 0, yy - r * 0.76, 0, top + 4, 4, mix(12, 7.5, auf), 4.6); const z = r / 54; c.save(); c.translate(0, top); c.rotate(-TIEF); c.scale(z, z); offen(c); c.restore();
    toast(c, 0, top - r * 0.92, Math.sin(k * 20) * 0.08, r * 1.15, "ehre", 3.2, { weiss: true }); stern(c, 0, top - r * 0.95, r * 0.3, "#fff", 2.6, 5, 0.5);
    if (auf > 0.8) for (const [u, v, q] of [[-0.72, -1.4, 0.2], [0.74, -0.75, 0.16]]) stern(c, u * r, top + v * r, q * r * (1 + 0.25 * Math.sin(t * 6 + u)), "#fff", 2.4);
  }
  c.restore();
}

export default {
  id: "toastbert", name: "Toastbert", superName: "Schubs-O-Mat",
  idee: "Ein Roboter, der eigentlich ein Toaster ist: Die Toasts hüpfen, wenn er sich freut, und verkohlen, wenn er traurig ist. Aus dem Mund fährt ein Scherenarm mit Spülhandschuh.",
  regel: "Die Hand schiebt den Ball flach (y 610) bis 60 % des Wegs zum Tor, zieht ihn auf 33 % zurück, lädt 0,14 s und schiebt dann in einem Zug ins Tor. Dauer: Weg / 780, mindestens 0,9 s, höchstens 1,6 s.",
  abwehr: "Nicht auf die Finte hereinfallen: Sinken die Toasts, lädt er, springen sie hoch, kommt der Ball. Ball berühren genügt. Preis: Die Hand tätschelt dir dreimal lobend den Kopf, 0,9 s kannst du nicht springen und läufst halb so schnell.",
  kopf(c, x, y, r, o) { roboter(c, x, y, r, { dir: o.dir, look: o.look, mood: o.mood, blink: o.blink, t: o.t }); },
  super: super_, torreaktion, meister,
};
