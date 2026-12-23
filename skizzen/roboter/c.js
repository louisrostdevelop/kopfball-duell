// Schraubert: ein Roboter, bei dem wirklich eine Schraube locker ist. Seine Schraube ist Stimmungsanzeige und Super zugleich.
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const LACK = "#ee4136", GELB = "#ffc83a", STAHL = "#c9d6ea", GLUT = "#ffb52e", LICHT = "#5ff2e0", KUPFER = "#ffc83a", ERDE = "#6b3f24";
const { sin, cos, PI, min, max, abs, floor } = Math;
const klemm = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const weich = (k, a, b) => { const x = klemm((k - a) / (b - a)); return x * x * (3 - 2 * x); };
const misch = (a, b, k) => a + (b - a) * k;
const streu = i => [(i * 0.618034) % 1, (i * 0.7320508) % 1];

// ---------- Schraube: steht bei 0,0 und zeigt nach oben. L: Schaft, w: halbe Schaftbreite, R: Kopf, spitze: Länge der Spitze unten ----------
function schraube(c, L, w, R, lw, { spin = 0, spitze = 0, farbe = STAHL, weiss = false, kopf = true } = {}) {
  const schaft = () => { c.beginPath(); c.moveTo(-w, -L); c.lineTo(-w, 0); if (spitze) c.lineTo(0, spitze); c.lineTo(w, 0); c.lineTo(w, -L); c.closePath(); };
  const huh = R * 0.62, hut = () => {
    c.beginPath(); c.moveTo(-w * 1.1, -L + R * 0.12); c.quadraticCurveTo(-R * 0.98, -L - R * 0.02, -R, -L - huh * 0.72);
    c.ellipse(0, -L - huh * 0.72, R, R * 0.4, 0, PI, TAU); c.quadraticCurveTo(R * 0.98, -L - R * 0.02, w * 1.1, -L + R * 0.12); c.closePath();
  };
  // Gewinde: schräge Wülste, die mit spin am Schaft entlanglaufen
  const n = w * 1.12, rillen = f => {
    const ph = (((spin / TAU) % 1) + 1) % 1;
    for (let y = -L - n + ph * n; y < spitze * 0.8; y += n) {
      if (y < -L + (kopf ? R * 0.1 : 0) || (!spitze && y > -n * 0.25)) continue;
      const b = y > 0 ? w * (1 - y / spitze) : w;
      c.beginPath(); c.moveTo(-b * 1.28, y + n * 0.2); c.lineTo(b * 1.28, y - n * 0.2); f();
    }
  };
  c.lineJoin = c.lineCap = "round";
  if (weiss) {
    c.strokeStyle = "#fff"; schaft(); c.lineWidth = lw * 2.8 + w * 0.4; c.stroke();
    if (kopf) { hut(); c.lineWidth = lw * 3.4; c.stroke(); }
    return;
  }
  const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, shade(farbe, 0.45)); g.addColorStop(0.45, farbe); g.addColorStop(1, shade(farbe, -0.4));
  schaft(); c.fillStyle = g; c.fill(); stroke(c, lw);
  rillen(() => { c.lineWidth = n * 0.44 + lw * 1.3; c.strokeStyle = INK; c.stroke(); });
  rillen(() => { c.lineWidth = n * 0.44; c.strokeStyle = g; c.stroke(); });
  if (!kopf) return;
  const h = c.createLinearGradient(-R, 0, R, 0); h.addColorStop(0, shade(farbe, 0.35)); h.addColorStop(0.4, farbe); h.addColorStop(1, shade(farbe, -0.42));
  hut(); c.fillStyle = h; c.fill(); stroke(c, lw);
  const oy = -L - huh * 0.72;
  c.beginPath(); c.ellipse(0, oy, R, R * 0.4, 0, 0, TAU); c.fillStyle = shade(farbe, 0.5); c.fill(); stroke(c, lw * 0.8);
  c.save(); c.translate(0, oy); c.scale(1, 0.4); c.rotate(spin * 0.5 + 0.5); c.beginPath();   // Kreuzschlitz dreht mit
  c.moveTo(-R * 0.62, 0); c.lineTo(R * 0.62, 0); c.moveTo(0, -R * 0.62); c.lineTo(0, R * 0.62); c.lineWidth = R * 0.3; c.strokeStyle = INK; c.stroke(); c.restore();
}
function zahnrad(c, x, y, r, a, farbe, lw, weiss, n = 8) {
  c.beginPath();
  for (let i = 0; i < n; i++) { const b = a + i * TAU / n, s = TAU / n; for (const [d, q] of [[-0.3, 0.76], [-0.2, 1], [0.2, 1], [0.3, 0.76]]) c.lineTo(x + cos(b + d * s) * r * q, y + sin(b + d * s) * r * q); }
  c.closePath(); c.lineJoin = "round";
  if (weiss) { c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); return; }
  c.fillStyle = farbe; c.fill(); stroke(c, lw);
  circ(c, x, y, r * 0.36); c.fillStyle = shade(farbe, 0.4); c.fill(); stroke(c, lw * 0.8);
}
function mutter(c, x, y, r, a, farbe) {
  c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + cos(a + i * PI / 3) * r, y + sin(a + i * PI / 3) * r); c.closePath();
  c.fillStyle = farbe; c.fill(); stroke(c, max(1.4, r * 0.28)); circ(c, x, y, r * 0.36); c.fillStyle = INK; c.fill();
}
/** Feder entlang einer Kurve P(u) */
function feder(c, P, n, b, lw, weiss) {
  c.lineJoin = c.lineCap = "round"; c.beginPath();
  for (let i = 0; i <= n * 8; i++) {
    const u = i / (n * 8), [x, y] = P(u), [x2, y2] = P(u + 0.01), d = Math.hypot(x2 - x, y2 - y) || 1, s = sin(u * n * TAU) * b, v = cos(u * n * TAU) * b * 0.25;
    c.lineTo(x - (y2 - y) / d * s + (x2 - x) / d * v, y + (x2 - x) / d * s + (y2 - y) / d * v);
  }
  if (weiss) { c.lineWidth = lw * 4.6; c.strokeStyle = "#fff"; c.stroke(); return; }
  c.lineWidth = lw * 2.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 0.95; c.strokeStyle = "#eef4ff"; c.stroke();
}

// ---------- Die lockere Schraube auf dem Kopf (r = 1 Kopfradius, schon gespiegelt) ----------
function lockere(c, r, lw, mood, t, o, weiss) {
  const R = r * 0.43, w = r * 0.17;
  if (o.leer) {   // Schraube ist unterwegs: nur die Feder wippt aus dem Loch
    const q = sin(t * 9) * 0.16; feder(c, u => [r * (-0.1 + q * u * u), -r * (0.86 + 0.62 * u)], 4, r * 0.15, lw * 0.8, weiss); return;
  }
  c.save();
  if (mood === "sad") {         // hängt an der Feder herunter wie eine welke Blume
    const q = sin(t * 2) * 0.05;
    feder(c, u => [r * (-0.05 - 0.72 * u * u), -r * (0.86 + 1.25 * u - 0.78 * u * u)], 5, r * 0.13, lw * 0.75, weiss);
    c.translate(-r * 0.76, -r * 1.33); c.rotate(-2.15 + q); schraube(c, r * 0.36, w, R, lw, { spin: 0.6, weiss });
  } else if (mood === "happy") { // springt auf der Feder
    const h = 0.5 + sin(t * 8) * 0.09, q = sin(t * 5) * 0.1;
    feder(c, u => [r * (-0.08 + q * u), -r * (0.86 + h * u)], 3, r * 0.17, lw * 0.8, weiss);
    c.translate(r * (-0.08 + q), -r * (0.84 + h)); c.rotate(q * 1.6); schraube(c, r * 0.3, w, R, lw, { spin: t * 5, weiss });
  } else if (mood === "angry") { // dreht sich glühend fest
    c.translate(-r * 0.08 + sin(t * 40) * r * 0.012, -r * 0.8); schraube(c, r * 0.22, w * 1.1, R * 1.06, lw, { spin: -t * 11, farbe: GLUT, weiss });
  } else {                       // steht schief halb draußen und wackelt
    c.translate(-r * 0.12, -r * 0.8); c.rotate(-0.36 + sin(t * 3.1) * 0.07 + (o.kipp || 0)); schraube(c, r * 0.54, w, R, lw, { spin: t * 1.2, weiss });
  }
  c.restore();
}
function auge(c, x, y, s, r, lw, mood, o, blickX, blickY, seite) {
  // Blech-Augenbraue mit Scharnier: kippt mit der Laune (keine Brille)
  const hoch = mood === "happy" ? 1.5 : mood === "angry" ? 0.98 : 1.36, nei = mood === "angry" ? seite * -0.42 : mood === "sad" ? seite * 0.42 : seite * -0.04 - 0.05;
  const braue = () => { c.save(); c.translate(x, y - s * hoch); c.rotate(nei); c.beginPath(); c.roundRect(-s * 1.0, -s * 0.2, s * 2, s * 0.4, s * 0.12); c.fillStyle = "#dfe8f6"; c.fill(); stroke(c, lw * 0.75); c.restore(); };
  if (mood === "happy") {   // lachende Bögen, hell auf Rot
    c.lineCap = "round"; for (const [b, f] of [[s * 0.42 + lw * 1.7, INK], [s * 0.42, "#fff"]]) { c.beginPath(); c.arc(x, y + s * 0.45, s * 0.76, PI * 1.08, PI * 1.92); c.lineWidth = b; c.strokeStyle = f; c.stroke(); }
    braue(); return;
  }
  circ(c, x, y, s); c.fillStyle = "#fff"; c.fill();
  c.save(); circ(c, x, y, s); c.clip();
  const px = x + blickX * s * 0.34, py = y + blickY * s * 0.36 + (mood === "sad" ? s * 0.14 : 0), p = s * (mood === "angry" ? 0.46 : mood === "sad" ? 0.52 : 0.56);
  if (o.blink) { c.fillStyle = shade(LACK, -0.06); c.fillRect(x - s, y - s, s * 2, s * 2); c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); stroke(c, lw * 1.1); }
  else {
    circ(c, px, py, p); c.fillStyle = INK; c.fill(); circ(c, px, py, p * 0.7); c.lineWidth = p * 0.22; c.strokeStyle = mood === "angry" ? "#ff7a2e" : "#1fb8c9"; c.stroke();
    circ(c, px - p * 0.34, py - p * 0.38, p * 0.32); c.fillStyle = "#fff"; c.fill();
    const lid = mood === "angry" ? 0.42 : mood === "sad" ? 0.38 : seite > 0 ? 0 : 0.2, kipp = mood === "angry" ? seite * -0.42 : mood === "sad" ? seite * 0.42 : -0.06;
    if (lid) { c.translate(x, y - s + s * 2 * lid); c.rotate(kipp); c.fillStyle = shade(LACK, -0.12); c.fillRect(-s * 2, -s * 3, s * 4, s * 3); c.beginPath(); c.moveTo(-s * 2, 0); c.lineTo(s * 2, 0); stroke(c, lw * 1.15); }
  }
  c.restore(); circ(c, x, y, s); stroke(c, lw * 0.85); braue();
}
function mund(c, x, y, r, lw, mood, t) {
  const licht = (w = 0.85) => { c.lineWidth = lw * w; c.strokeStyle = LICHT; c.stroke(); };
  c.lineCap = c.lineJoin = "round";
  if (mood === "happy") {     // Klappe weit auf, innen leuchtet es
    c.beginPath(); c.moveTo(x - r * 0.4, y - r * 0.1); c.lineTo(x + r * 0.4, y - r * 0.1); c.quadraticCurveTo(x + r * 0.36, y + r * 0.36, x, y + r * 0.36); c.quadraticCurveTo(x - r * 0.36, y + r * 0.36, x - r * 0.4, y - r * 0.1); c.closePath();
    c.fillStyle = "#12305a"; c.fill(); c.save(); c.clip(); circ(c, x, y + r * 0.4, r * 0.25); c.fillStyle = LICHT; c.fill();
    c.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { c.beginPath(); c.rect(x - r * 0.4 + i * r * 0.2, y - r * 0.14, r * 0.2, r * 0.16); c.fill(); stroke(c, lw * 0.5); } c.restore();
    c.beginPath(); c.moveTo(x - r * 0.4, y - r * 0.1); c.lineTo(x + r * 0.4, y - r * 0.1); c.quadraticCurveTo(x + r * 0.36, y + r * 0.36, x, y + r * 0.36); c.quadraticCurveTo(x - r * 0.36, y + r * 0.36, x - r * 0.4, y - r * 0.1); c.closePath(); stroke(c, lw); return;
  }
  const b = mood === "angry" ? 0.38 : 0.32, h = mood === "angry" ? 0.15 : 0.125;
  c.beginPath(); c.roundRect(x - r * b, y - r * h, r * b * 2, r * h * 2, r * (mood === "angry" ? 0.05 : 0.12)); c.fillStyle = mood === "angry" ? "#fff" : "#12305a"; c.fill();
  if (mood === "angry") { c.beginPath(); c.moveTo(x - r * b, y); for (let i = 1; i <= 8; i++) c.lineTo(x - r * b + i * r * b / 4, y + (i === 8 ? 0 : i % 2 ? r * 0.07 : -r * 0.07)); stroke(c, lw * 0.75); }
  else if (mood === "sad") { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(x + (i / 12 - 0.5) * r * 0.46, y + r * 0.03 - sin(i / 12 * PI) * r * 0.05 + sin(i * 2 + t * 8) * r * 0.018); licht(); }
  else { c.beginPath(); c.moveTo(x - r * 0.2, y - r * 0.02); c.quadraticCurveTo(x + r * 0.04, y + r * 0.1, x + r * 0.21, y - r * 0.045); licht(1.05); }
  c.beginPath(); c.roundRect(x - r * b, y - r * h, r * b * 2, r * h * 2, r * (mood === "angry" ? 0.05 : 0.12)); stroke(c, lw * 0.9);
}

/** o wie im Vertrag, dazu: leer (Schraube unterwegs), dreh (Winkel: Kopf dreht sich um die eigene Achse), kipp (Schraube kippt) */
function kopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, lw = max(1.6, r * 0.085), mood = o.mood || (o.effort ? "angry" : ""), t = o.t || 0, look = o.look ?? (dir > 0 ? 0 : PI), dreh = o.dreh || 0;
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = "round";
  const rad = t * (mood === "angry" ? -3.5 : mood === "sad" ? 0.25 : 1), ohr = w => zahnrad(c, -r * 1.02, r * 0.1, r * 0.4, rad, KUPFER, lw, w, 7);
  if (mood === "angry" && !o.leer) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {   // Dampf
    const u = (t * 0.9 + i / 2) % 1; c.globalAlpha = 1 - u * u; circ(c, s * r * (0.5 + u * 0.4) - r * 0.06, -r * (1.02 + u * 0.42), r * (0.1 + 0.12 * u)); c.fillStyle = "#fff"; c.fill(); stroke(c, lw * 0.55); c.globalAlpha = 1;
  }
  lockere(c, r, lw, mood, t, o, true); ohr(true);
  circ(c, 0, 0, r + lw * 1.4); c.fillStyle = "#fff"; c.fill();
  ohr(false); lockere(c, r, lw, mood, t, o, false);
  circ(c, 0, 0, r); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-r * 0.35 * dir, -r * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, "#ff8a70"); g.addColorStop(0.6, LACK); g.addColorStop(1, "#a81f33");
  circ(c, 0, 0, r - lw); c.fillStyle = g; c.fill();
  c.save(); circ(c, 0, 0, r - lw * 0.9); c.clip();
  // Unterkiefer aus Stahl
  const k = mood === "happy" ? 0.16 : 0.2, kiefer = () => { c.beginPath(); c.moveTo(-r * 1.1, r * k); c.quadraticCurveTo(0, r * (k + 0.2), r * 1.1, r * k); c.lineTo(r * 1.1, r * 1.1); c.lineTo(-r * 1.1, r * 1.1); c.closePath(); };
  const kg = c.createLinearGradient(-r * dir, 0, r * dir, r); kg.addColorStop(0, "#eaf1fc"); kg.addColorStop(0.5, "#aebdd6"); kg.addColorStop(1, "#6d7da0"); kiefer(); c.fillStyle = kg; c.fill(); stroke(c, lw * 0.8);
  // Kragen, aus dem die Schraube kommt
  c.beginPath(); c.ellipse(-r * 0.09, -r * 0.95, r * 0.44, r * 0.19, 0, 0, TAU); c.fillStyle = mood === "angry" ? GLUT : "#8fa0c0"; c.fill(); stroke(c, lw * 0.8);
  // Gesicht wandert beim Drehen um die Kugel herum
  const teil = (px, f) => { const a = Math.asin(klemm(px, -0.95, 0.95)) + dreh, q = cos(a); if (q < 0.12) return; c.save(); c.translate(sin(a) * r, 0); c.scale(min(1, q / Math.sqrt(1 - px * px)), 1); f(); c.restore(); };
  if (cos(dreh) < 0.55) for (const p of [-0.45, 0, 0.45]) { const a = p + dreh + PI, q = cos(a); if (q > 0.1) { c.beginPath(); c.roundRect(sin(a) * r - r * 0.06 * q, -r * 0.45, r * 0.12 * q, r * 0.5, r * 0.05 * q); c.fillStyle = INK; c.fill(); } }   // Lüftungsschlitze hinten
  const bx = cos(look) * dir, by = sin(look), my = r * 0.57;
  for (const s of [-0.78, 0.86]) teil(s, () => { circ(c, 0, r * 0.52, r * 0.055); c.fillStyle = "#56668a"; c.fill(); });
  teil(0.12, () => mund(c, 0, my, r, lw, mood, t));
  teil(-0.29, () => auge(c, 0, -r * 0.06, r * 0.245, r, lw, mood, o, bx, by, -1));
  teil(0.4, () => auge(c, 0, -r * 0.08, r * 0.31, r, lw, mood, o, bx, by, 1));
  if (mood === "sad") teil(0.4, () => { const u = (t * 0.7) % 1, ty = r * (0.26 + u * 0.4); c.beginPath(); c.moveTo(r * 0.22, ty - r * 0.17); c.quadraticCurveTo(r * 0.36, ty + r * 0.06, r * 0.22, ty + r * 0.08); c.quadraticCurveTo(r * 0.08, ty + r * 0.06, r * 0.22, ty - r * 0.17); c.fillStyle = "#3a2a55"; c.fill(); c.lineWidth = lw * 0.4; c.strokeStyle = "#fff"; c.stroke(); });   // Öltropfen
  c.beginPath(); c.ellipse(-r * 0.62 * dir, -r * 0.52, r * 0.17, r * 0.075, -0.8 * dir, 0, TAU); c.fillStyle = "rgba(255,255,255,.8)"; c.fill();
  c.restore();
  if (o.frozen) { c.globalAlpha = 0.55; circ(c, 0, 0, r + lw); c.fillStyle = "#bdf3ff"; c.fill(); }
  c.restore();
}

// ---------- Super ----------
/** Ball, durch den die Schraube steckt; rot 0: Kopf oben, Spitze unten */
function schraubball(c, x, y, rot, spin) {
  c.save(); c.translate(x, y); c.rotate(rot);
  for (const weiss of [true, false]) schraube(c, 104, 12, 32, 4.5, { spin, spitze: 44, weiss });
  c.restore();
  circ(c, x, y, 27); c.fillStyle = "#fff"; c.fill(); drawBall(c, "klassik", x, y, 24, spin * 0.25, 1, null, { t: 0 });
}
function erde(c, x, y, k, n, seed, w = 90) {   // Brocken, die im Bogen fliegen
  for (let i = 0; i < n; i++) { const [a, b] = streu(i + seed), u = (k + b) % 1, px = x + (a - 0.5) * 2 * w * u, py = y - (80 + b * 90) * 4 * u * (1 - u) * 0.6, s = 4 + a * 7; c.beginPath(); c.roundRect(px - s, py - s, s * 2, s * 2, s * 0.6); c.fillStyle = i % 3 ? "#8a5530" : "#2fae55"; c.fill(); stroke(c, 3); }
}
function huegel(c, x, h, w, G) { c.beginPath(); c.moveTo(x - w, G + 5); c.quadraticCurveTo(x - w * 0.45, G - h * 0.2, x - w * 0.25, G - h); c.quadraticCurveTo(x, G - h * 1.35, x + w * 0.25, G - h); c.quadraticCurveTo(x + w * 0.45, G - h * 0.2, x + w, G + 5); c.closePath(); c.fillStyle = "#8a5530"; c.fill(); stroke(c, 5);
  c.beginPath(); c.moveTo(x - w * 0.36, G - h * 0.7); c.quadraticCurveTo(x, G - h * 1.5, x + w * 0.36, G - h * 0.7); c.lineWidth = 7; c.strokeStyle = "#49cf6c"; c.stroke(); }
/** Aufgeschnittener Gang mit Gewinde in der Wand, von a (hinten, schmal) bis b (Ball) */
function gang(c, a, b, G, spin, hinten) {
  const o = G + 6, u = G + 72, m = (o + u) / 2, l = b - a; if (l < 8) return;
  const weg = () => { c.beginPath(); c.moveTo(a, m - hinten * 30); c.quadraticCurveTo(a + min(120, l * 0.4), o, a + min(200, l * 0.6), o); c.lineTo(b, o); c.arc(b, m, 33, -PI / 2, PI / 2); c.lineTo(a + min(200, l * 0.6), u); c.quadraticCurveTo(a + min(120, l * 0.4), u, a, m + hinten * 30); c.closePath(); };
  weg(); c.lineJoin = "round"; c.lineWidth = 12; c.strokeStyle = "#fff"; c.stroke(); const g = c.createLinearGradient(0, o, 0, u); g.addColorStop(0, "#3a2015"); g.addColorStop(0.5, ERDE); g.addColorStop(1, "#8a5530"); c.fillStyle = g; c.fill();
  c.save(); weg(); c.clip(); c.lineWidth = 7; c.strokeStyle = "rgba(255,190,120,.34)"; for (let x = b - ((b - 0) % 34) - 34 * 40; x < b + 40; x += 34) { if (x < a - 40) continue; c.beginPath(); c.moveTo(x + 12, o); c.quadraticCurveTo(x - 16, m, x - 4, u); c.stroke(); } c.restore();
  weg(); stroke(c, 5);
}
function superBild(c, k, F) {
  const { G, W, GOAL_W, dir = 1 } = F; c.save(); if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
  const t = k * 2.1, tor = W - GOAL_W, x0 = 640, x1 = tor - 200, unten = G + 39, spin = k * 90;
  let phase, x, y, rot = -0.55;
  if (k < 0.2) { phase = 0; const u = k / 0.2; x = misch(505, x0, u); y = misch(560, G + 4, u) - 4 * 105 * u * (1 - u); rot = misch(-1.5, -0.35, u); }
  else if (k < 0.24) { phase = 1; const u = (k - 0.2) / 0.04; x = misch(x0, x0 + 40, u); y = misch(G + 4, unten, u); rot = misch(-0.35, -0.55, u); }
  else if (k < 0.65) { phase = 1; x = misch(x0 + 40, x1, (k - 0.24) / 0.41); y = unten; }
  else if (k < 0.71) { phase = 2; x = x1 + sin(k * 900) * 3; y = unten; rot = misch(-0.55, -1.0, weich(k, 0.65, 0.71)); }
  else if (k < 0.8) { phase = 3; const u = (k - 0.71) / 0.09; x = misch(x1, W - 62, u); y = misch(unten - 20, 520, u); rot = -1.86; }
  else { phase = 4; x = W - 62; y = misch(520, 560, weich(k, 0.86, 1)); rot = -1.86; }
  // Untergrund: Gang bleibt offen, hinten fällt er zu
  if (k >= 0.235) { const kx = min(x, x1), a = max(x0 - 20, kx - 560 + max(0, k - 0.8) * 1500); if (a < x1 - 10) gang(c, a, max(a, kx), G, spin, 0.3); }
  // aufgeworfener Rasen: ein Wulst, der hinten wieder einsinkt
  if (k > 0.24) { const ende = min(x, x1) - 78, a = max(x0 - 20, ende - 520), ab = 1 - weich(k, 0.82, 0.95); if (ende - a > 30 && ab > 0) {
    const rand = q => 25 * ab * klemm((q - a) / 260) * klemm((ende + 14 - q) / 14) * (0.72 + 0.28 * abs(sin(q * 0.042)));
    c.beginPath(); c.moveTo(a, G + 6); for (let q = a; q <= ende + 14; q += 6) c.lineTo(q, G - rand(q)); c.lineTo(ende + 14, G + 6); c.closePath(); c.fillStyle = "#8a5530"; c.fill(); stroke(c, 5);
    c.beginPath(); for (let q = a + 20; q <= ende; q += 6) c.lineTo(q, G - rand(q)); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = "#5fe07f"; c.stroke(); } }
  // Schütze: ohne Schraube auf dem Kopf
  kopf(c, 420, G - 54 - (k < 0.12 ? sin(k / 0.12 * PI) * 22 : 0), 54, { dir: 1, look: phase === 0 ? 0.1 : 0.15, mood: k > 0.82 ? "happy" : k < 0.14 ? "angry" : "", leer: true, t });
  // Verteidiger: der Schraubenkopf fährt unter ihm durch und lupft ihn
  const lupf = max(0, 1 - abs(x - 1395) / 150) ** 0.7 * (phase === 1 || phase === 2 ? 1 : 0), nach = k > 0.68;
  c.save(); c.translate(1350, G - 54 - lupf * 100); c.rotate(-lupf * 0.22); verteidiger(c, nach ? 1 : -1, nach ? -0.25 : phase === 0 ? PI : PI - klemm((x - 700) / 500) * 0.9, lupf > 0.2 || nach); c.restore();
  // Austrittsloch kündigt sich an, dann Krater
  if (phase === 2) { huegel(c, x1 + 8, 30 + sin(k * 300) * 4 + 26 * weich(k, 0.65, 0.71), 78, G); erde(c, x1, G - 20, k * 9, 6, 3, 60); }
  if (phase >= 3) { c.beginPath(); c.ellipse(x1 + 10, G + 2, 62, 15, 0, 0, TAU); c.fillStyle = "#3a2015"; c.fill(); stroke(c, 5); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(x1 + 10 + s * (50 + i * 15) - 10, G - 12 + i * 5, 20, 16, 7); c.fillStyle = i % 2 ? "#49cf6c" : "#8a5530"; c.fill(); stroke(c, 4); } }
  if (phase === 3 || (phase === 4 && k < 0.88)) {   // Gewinde-Spur: ein Band windet sich um die Schusslinie
    const ax = x1 + 14, ay = G - 6, bx = x - 22, by = y + 6, n = Math.hypot(bx - ax, by - ay), wi = Math.atan2(by - ay, bx - ax); c.save(); c.globalAlpha = 1 - weich(k, 0.82, 0.88); c.translate(ax, ay); c.rotate(wi);
    const strang = (lw, col) => { c.lineWidth = lw; c.strokeStyle = col; c.lineCap = "round"; for (let q = 14; q < n; q += 26) { const h = 9 + 17 * q / n; c.beginPath(); c.moveTo(q - 7, h); c.quadraticCurveTo(q + 11, 0, q + 7, -h); c.stroke(); } };
    strang(17, "#fff"); strang(12, INK); strang(6.5, GELB); c.restore(); if (phase === 3) erde(c, x1 + 10, G - 12, (k - 0.7) * 5, 9, 7, 130);
  }
  if (phase === 4 && k > 0.84) { // im Netz: dreht sich hinein, Muttern springen heraus
    const u = klemm((k - 0.84) / 0.16); c.save(); c.translate(x, y); c.strokeStyle = "#fff"; c.lineCap = "round"; for (let j = 0; j < 4; j++) { c.beginPath(); for (let i = 0; i < 14; i++) { const a = j * TAU / 4 + i * 0.13 + u * 3, d = 32 + i * 2.6; c.lineTo(cos(a) * d, sin(a) * d); } c.lineWidth = 6; c.globalAlpha = 0.9; c.stroke(); } c.globalAlpha = 1; c.restore();
    for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * 0.42 - 0.3, d = 50 + 70 * u; mutter(c, x + cos(a) * d, y + sin(a) * d + 60 * u * u, 10, i + u * 5, i % 2 ? GELB : STAHL); }
  }
  if (phase === 1) erde(c, x - 40, G - 6, k * 14, k < 0.26 ? 9 : 5, 2, 70);
  // Vorhut: Riss im Rasen vor der Schraube
  if (phase === 1 && k > 0.24) { c.beginPath(); c.moveTo(x + 10, G); c.lineTo(x + 34, G - 7); c.lineTo(x + 54, G + 3); c.lineTo(x + 82, G - 3); stroke(c, 5); }
  schraubball(c, x, y, rot, spin);
  if (phase === 1 && k > 0.225 || phase === 2) { const hx = x - 24; for (let i = -2; i <= 2; i++) { c.beginPath(); c.roundRect(hx + i * 17 - 10, G - 8 + abs(i) * 2, 20, 15, 6); c.fillStyle = i % 2 ? "#49cf6c" : "#8a5530"; c.fill(); stroke(c, 3.5); } }
  if (k > 0.19 && k <= 0.225) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(x0 + q * (34 + i * 17) - 11, G - 14 + i * 4, 22, 20, 8); c.fillStyle = i % 2 ? "#49cf6c" : "#8a5530"; c.fill(); stroke(c, 4); }
  c.restore();
}
function verteidiger(c, d, look, schreck) {
  const r = 54; circ(c, 0, 0, r + 6.5); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, r); const g = c.createRadialGradient(-18, -22, 5, 0, 0, r); g.addColorStop(0, "#dfe6f2"); g.addColorStop(1, "#93a0b8"); c.fillStyle = g; c.fill(); stroke(c, 5);
  for (const s of [-1, 1]) { const ex = d * 8 + s * 15, e = schreck ? 14 : 11.5; circ(c, ex, -4, e); c.fillStyle = "#fff"; c.fill(); stroke(c, 3); circ(c, ex + cos(look) * 5, -4 + sin(look) * 6, 5); c.fillStyle = INK; c.fill(); }
  c.beginPath(); if (schreck) { c.ellipse(d * 8, 25, 7, 9, 0, 0, TAU); c.fillStyle = "#7a1f2b"; c.fill(); } else { c.moveTo(d * 8 - 9, 23); c.lineTo(d * 8 + 9, 23); } stroke(c, 4);
}

// ---------- Tor: der Kopf schraubt sich aus dem Boden hoch, das Gesicht saust im Kreis ----------
function torreaktion(c, r, k, dir) {
  const boden = r * 1.3, hoch = weich(k, 0.05, 0.42) * (1 - weich(k, 0.74, 0.95)), y = misch(boden - r, -r * 0.72, hoch), runden = weich(k, 0.05, 0.55) * 2 - 0 + weich(k, 0.74, 0.95) * 1, st = k > 0.93 ? 1 - sin((k - 0.93) / 0.07 * PI) * 0.1 : 1;
  if (hoch > 0.02) { c.save(); c.translate(0, boden); c.scale(dir, 1); const L = boden - y; for (const weiss of [true, false]) schraube(c, L, r * 0.36, r * 0.4, r * 0.085, { spin: runden * TAU * 2, kopf: false, weiss }); c.restore(); }
  c.beginPath(); c.ellipse(0, boden, r * 0.86, r * 0.17, 0, 0, TAU); c.fillStyle = "#8fa0c0"; if (hoch > 0.02) { c.fill(); stroke(c, r * 0.085); }
  c.save(); c.translate(0, y + r); c.scale(2 - st, st); kopf(c, 0, -r, r, { dir, mood: "happy", t: k * 2.4, dreh: runden * TAU }); c.restore();
  if (hoch > 0.6) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.5 + i * 0.5; c.beginPath(); c.moveTo(s * cos(a) * r * 1.42, y + sin(a) * r * 1.42); c.lineTo(s * cos(a) * r * 1.62, y + sin(a) * r * 1.62); c.lineWidth = r * 0.1; c.strokeStyle = "#fff"; c.lineCap = "round"; c.stroke(); }
}

// ---------- Meister: Deckel auf, und drinnen sitzt noch einer ----------
function pokal(c, x, y, s) {
  c.save(); c.translate(x, y); c.lineJoin = "round";
  for (const w of [true, false]) {
    const p = f => { c.beginPath(); f(); if (w) { c.lineWidth = s * 0.36; c.strokeStyle = "#fff"; c.stroke(); } else { c.fillStyle = "#ffd23f"; c.fill(); stroke(c, s * 0.13); } };
    for (const q of [-1, 1]) { c.beginPath(); c.arc(q * s * 0.55, -s * 0.72, s * 0.27, 0, TAU); c.lineWidth = s * (w ? 0.5 : 0.3); c.strokeStyle = w ? "#fff" : INK; c.stroke(); if (!w) { c.lineWidth = s * 0.1; c.strokeStyle = "#ffd23f"; c.stroke(); } }
    p(() => { c.rect(-s * 0.13, -s * 0.45, s * 0.26, s * 0.35); }); p(() => c.roundRect(-s * 0.42, -s * 0.16, s * 0.84, s * 0.22, s * 0.05));
    p(() => { c.moveTo(-s * 0.58, -s * 1.12); c.lineTo(s * 0.58, -s * 1.12); c.quadraticCurveTo(s * 0.52, -s * 0.36, 0, -s * 0.36); c.quadraticCurveTo(-s * 0.52, -s * 0.36, -s * 0.58, -s * 1.12); c.closePath(); });
  }
  c.restore();
}
function meister(c, r, k, dir) {
  const t = k * 3, auf = weich(k, 0.12, 0.34), raus = weich(k, 0.3, 0.6), cy = r * 1.05, schnitt = -r * 0.47, bx = r * 0.86, by = r * 0.2, zitter = k < 0.14 ? sin(k * 300) * r * 0.04 : 0;
  const dreh = weich(k, 0.34, 0.7);
  c.save(); c.translate(zitter, cy); c.scale(dir, 1);
  if (dreh > 0) for (const [x, y, q, s] of [[-1.35, 0.35, 0.72, 1], [1.4, 0.3, 0.72, -1]]) for (const w of [true, false]) zahnrad(c, x * r * dreh, y * r, q * r * (0.4 + 0.6 * dreh), s * t * 1.6, s > 0 ? KUPFER : STAHL, r * 0.085, w, 10);
  // Deckel mit Schraube, am hinteren Rand angeschlagen
  c.save(); c.translate(-r * 0.86, schnitt); c.rotate(-1.45 * auf); c.translate(r * 0.86, -schnitt);
  c.beginPath(); c.rect(-r * 3, -r * 4, r * 6, r * 4 + schnitt + 1); c.clip(); kopf(c, 0, 0, r, { dir: 1, mood: auf > 0.1 ? "" : "happy", t }); c.restore();
  if (auf > 0.02) { c.save(); c.translate(-r * 0.86, schnitt); c.rotate(-1.45 * auf); for (const w of [true, false]) { c.beginPath(); c.ellipse(r * 0.86, 0, bx, by * 0.8 * auf, 0, 0, TAU); if (w) { c.lineWidth = r * 0.24; c.strokeStyle = "#fff"; c.stroke(); } else { c.fillStyle = "#6b1428"; c.fill(); stroke(c, r * 0.085); } } c.restore(); }
  if (auf > 0) {
    c.beginPath(); c.ellipse(0, schnitt, bx + r * 0.05, by + r * 0.05, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.beginPath(); c.ellipse(0, schnitt, bx, by, 0, 0, TAU); c.fillStyle = "#12305a"; c.fill(); stroke(c, r * 0.085);
    c.beginPath(); c.ellipse(0, schnitt + by * 0.3, bx * 0.7, by * 0.55, 0, 0, TAU); c.fillStyle = LICHT; c.fill();
    const h = raus * r * 1.02 + (raus >= 1 ? sin(t * 9) * r * 0.05 : 0), m = r * 0.43;
    if (raus > 0.02) {
      const my = schnitt + m * 0.7 - h; feder(c, u => [0, misch(schnitt + by, my + m * 0.8, u)], 3, r * 0.2, r * 0.065, false);
      kopf(c, 0, my, m, { dir: 1, mood: "happy", t: t + 0.3, leer: true }); if (raus > 0.3) pokal(c, 0, my - m * 1.02 , r * 0.62 * weich(k, 0.4, 0.6));
    }
  }
  c.save(); c.beginPath(); c.moveTo(-r * 3, schnitt); c.lineTo(-bx, schnitt); if (auf > 0) c.ellipse(0, schnitt, bx, by, 0, PI, 0, true); c.lineTo(r * 3, schnitt); c.lineTo(r * 3, r * 3); c.lineTo(-r * 3, r * 3); c.closePath(); c.clip(); kopf(c, 0, 0, r, { dir: 1, mood: "happy", t, leer: true }); c.restore();
  if (auf > 0) { c.beginPath(); c.ellipse(0, schnitt, bx, by, 0, 0, PI); stroke(c, r * 0.085); }
  c.restore();
  if (raus > 0.4) for (let i = 0; i < 12; i++) { const [a, b] = streu(i + 1), u = (k * 1.3 + b) % 1, x = (a - 0.5) * r * 4.3, y = misch(-r * 3.3, r * 2.1, u); if (abs(x) < r * 1.0 && y > -r * 2.4 && y < r * 2.2) continue; mutter(c, x, y, r * 0.13, i + t * 3, [GELB, STAHL, LICHT][i % 3]); }
}

export default {
  id: "schraubert", name: "Schraubert", superName: "Schraube locker",
  idee: "Bei diesem Roboter ist wirklich eine Schraube locker: Sie zeigt seine Laune, und beim Super bohrt sie den Ball unter dem Rasen durch.",
  regel: "Die Schraube bohrt den Ball 0,35 s nach dem Schuss in den Boden. Er fährt mit 1000 px/s unter allen Füßen durch, nur der Schraubenkopf schaut heraus wie eine Haiflosse. 200 px vor dem Tor rüttelt der Boden 0,3 s, dann schießt der Ball mit 1500 px/s schräg nach oben ins Tor.",
  abwehr: "Von oben auf den Schraubenkopf springen: Ball ploppt heraus, kein Preis. Oder den Schuss am Tor blocken: Dann wird man selbst 1,0 s bis zu den Augen in den Rasen geschraubt.",
  kopf, super: superBild, torreaktion, meister,
};
