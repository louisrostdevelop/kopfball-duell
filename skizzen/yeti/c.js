// Monti, der Yeti, dessen Kopf ein Berg im Alpenglühen ist. Auf ihm wohnt ein winziger Skifahrer.
// Gezeichnet in Einheiten des Kopfradius (r = 1), x zeigt immer in Blickrichtung.
import { INK, TAU } from "/js/ui/render/paint.js";
import { drawBall } from "/js/ui/render/art.js";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), weich = u => { u = cl(u); return u * u * (3 - 2 * u); };
const HAUT = "#7a63d6", HAUT_L = "#a08cf0", HAUT_D = "#5a45b0", JACKE = "#12cfc0", GOLD = "#ffc928", SCHATTEN = "#d9548f";
const linie = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const rund = (c, x, y, a, b = a, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
/** Zotteln entlang einer Punktreihe [x, y, Spitze x, Spitze y] bis zum nächsten Punkt */
function zotteln(c, P) { P.forEach((p, i) => { const q = P[i + 1]; if (!q) return; c.quadraticCurveTo((p[0] + p[2]) / 2 + (p[2] - q[0]) * 0.18, (p[1] + p[3]) / 2, p[2], p[3]); c.quadraticCurveTo((q[0] + p[2]) / 2, (q[1] + p[3]) / 2, q[0], q[1]); }); }

/** Berg: Gipfelpunkte je Stimmung. hoch 1 = normal */
function gipfel(o) {
  const t = o.t || 0, m = o.mood, h = (o.hoch || 1) * (m === "angry" ? 1.06 : m === "sad" ? 0.84 : 1) + (m === "happy" ? 0.03 * Math.sin(t * 9) : 0.012 * Math.sin(t * 2.4));
  const n = m === "sad" ? -0.16 : m === "angry" ? 0.05 + 0.012 * Math.sin(t * 17) : 0.02 * Math.sin(t * 2.4 + 1);
  const y = v => -0.8 + (v + 0.8) * h;
  return { sx: 0.06 + n, sy: y(-1.47), kx: -0.68 + n * 0.5, ky: y(-1.2), tx: -0.43 + n * 0.4, ty: y(-0.98), ax: 0.5 + n * 0.4, ay: y(-1.0), bx: 0.62 + n * 0.3, by: y(-0.95) };
}
function umriss(c, B, o) {
  const t = o.t || 0, froh = o.mood === "happy" ? 0.05 : o.mood === "angry" ? 0.045 : 0.02;
  c.beginPath(); c.moveTo(-0.97, -0.34); c.lineTo(-0.86, -0.62); c.lineTo(-0.79, -0.72); c.lineTo(B.kx, B.ky); c.lineTo(B.tx, B.ty); c.lineTo(B.sx, B.sy); c.lineTo(B.ax, B.ay); c.lineTo(B.bx, B.by); c.lineTo(0.88, -0.58); c.lineTo(0.98, -0.34);
  // Fell rundherum, Spitzen hängen und schwingen
  const P = [], n = 9, a0 = -0.34, a1 = Math.PI + 0.34, straff = o.mood === "angry" ? 1.37 : o.mood === "sad" ? 1.2 : 1.29;
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, b = a + (a1 - a0) / n * 0.55, w = froh * Math.sin(t * (o.mood === "happy" ? 9 : 3) + i * 1.3), l = i % 2 ? straff : straff - 0.07;
    P.push([Math.cos(a) * 1.03, Math.sin(a) * 1.02, Math.cos(b) * l + w, Math.min(1.2, Math.sin(b) * l + 0.07 * Math.abs(Math.cos(b)))]);
  }
  zotteln(c, P); c.closePath();
}
/** Skifahrer: 0,0 = Mitte der Ski */
function skifahrer(c, x, y, w, s, art = "") {
  c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); c.lineCap = c.lineJoin = "round";
  const ski = () => { c.beginPath(); c.moveTo(-1.05, 0); c.lineTo(0.95, 0); c.quadraticCurveTo(1.25, -0.02, 1.35, -0.3); };
  const arm = art === "jubel" || art === "hilfe" ? [[-0.75, -2], [0.85, -2.05]] : [[-0.8, -0.75], [0.95, -0.95]];
  const leib = () => { c.beginPath(); c.moveTo(-0.15, -0.1); c.lineTo(0.2, -0.5); c.lineTo(-0.12, -0.95); };
  const arme = () => { c.beginPath(); c.moveTo(arm[0][0], arm[0][1]); c.lineTo(0.02, -1.15); c.lineTo(arm[1][0], arm[1][1]); };
  const kopf = () => rund(c, 0.16, -1.78, 0.52);
  // weißer Rand, Kontur, Farbe
  ski(); linie(c, 1.0, "#fff"); leib(); linie(c, 1.6, "#fff"); arme(); linie(c, 1.05, "#fff"); kopf(); linie(c, 1.0, "#fff");
  ski(); linie(c, 0.52); leib(); linie(c, 1.12); arme(); linie(c, 0.66); kopf(); linie(c, 0.52);
  ski(); linie(c, 0.2, GOLD); leib(); linie(c, 0.66, JACKE); arme(); linie(c, 0.26, JACKE);
  kopf(); c.fillStyle = "#ff5a3c"; c.fill(); c.beginPath(); c.moveTo(0.1, -1.72); c.lineTo(0.62, -1.72); linie(c, 0.34, "#fff"); c.beginPath(); c.moveTo(0.25, -1.72); c.lineTo(0.62, -1.72); linie(c, 0.2, INK);
  if (art === "pokal") pokal(c, 0.1, -3.1, 1);
  c.restore();
}
function pokal(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  const f = () => { c.beginPath(); c.moveTo(-0.75, -0.9); c.lineTo(0.75, -0.9); c.quadraticCurveTo(0.7, 0.2, 0.15, 0.3); c.lineTo(0.2, 0.6); c.lineTo(0.5, 0.85); c.lineTo(-0.5, 0.85); c.lineTo(-0.2, 0.6); c.lineTo(-0.15, 0.3); c.quadraticCurveTo(-0.7, 0.2, -0.75, -0.9); c.closePath(); };
  const h = () => { c.beginPath(); c.arc(-0.75, -0.4, 0.35, 0.6, 5.4); c.moveTo(1.05, -0.6); c.arc(0.75, -0.4, 0.35, -2.2, 2.5); };
  f(); linie(c, 1, "#fff"); h(); linie(c, 0.95, "#fff"); h(); linie(c, 0.55); h(); linie(c, 0.2, GOLD); f(); linie(c, 0.5); c.fillStyle = GOLD; c.fill();
  c.beginPath(); c.moveTo(-0.4, -0.65); c.quadraticCurveTo(-0.38, -0.2, -0.15, 0); linie(c, 0.18, "#fff6c8"); c.restore();
}
function fahne(c, B, o, lw) {
  const t = o.t || 0, m = o.mood, x = B.sx - 0.01, y = B.sy + 0.04, h = 0.33, w = m === "happy" ? 13 : m === "angry" ? 15 : 5, amp = m === "sad" ? 0 : m === "happy" ? 0.05 : 0.03;
  const stab = () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); };
  const tuch = () => { c.beginPath(); c.moveTo(x, y - h); if (m === "sad") { c.quadraticCurveTo(x - 0.14, y - h + 0.02, x - 0.13, y - h + 0.27); c.lineTo(x, y - h + 0.2); } else { c.quadraticCurveTo(x - 0.17, y - h - 0.05 + amp * Math.sin(t * w), x - 0.4, y - h + 0.11 + amp * Math.sin(t * w + 1.5)); c.quadraticCurveTo(x - 0.2, y - h + 0.14 + amp * Math.sin(t * w), x, y - h + 0.25); } c.closePath(); };
  stab(); linie(c, lw * 2.7, "#fff"); tuch(); linie(c, lw * 2.6, "#fff"); stab(); linie(c, lw * 1.1); tuch(); c.fillStyle = JACKE; c.fill(); linie(c, lw * 0.8);
}
const brocken = (c, x, y, s, lw) => { rund(c, x, y, s); linie(c, lw * 2.2, "#fff"); linie(c, lw); c.fillStyle = "#fff"; c.fill(); rund(c, x + s * 0.2, y + s * 0.3, s * 0.45); c.fillStyle = "#cfd8ff"; c.fill(); };

function zeichne(c, X, Y, r, o = {}) {
  const dir = o.dir || 1, m = o.mood || "", t = o.t || 0, lw = Math.max(1.7, r * 0.08) / r, klein = r < 17;
  c.save(); c.translate(X, Y); c.scale(r * dir, r); c.lineJoin = c.lineCap = "round";
  const B = gipfel(o), oben = B.sy, u = () => umriss(c, B, o);
  // Dahinter: Lawine der Wut
  if (o.fahne !== false) fahne(c, B, o, klein ? lw * 0.8 : lw * 0.72);
  if (m === "angry" && !klein) for (let i = 0; i < 6; i++) { const k = (t * 0.7 + i / 6) % 1, s = i % 2 ? 1 : -1, x = s > 0 ? B.sx + 0.18 + k * 0.98 : B.kx - 0.02 - k * 0.55; brocken(c, x, (s > 0 ? B.sy + 0.12 + k * 1.05 : B.ky + k * 0.95) - Math.abs(Math.sin(k * 9)) * 0.14 - 0.06, (0.07 + 0.035 * (i % 3)) * Math.min(1, (1 - k) * 5, k * 8), lw * 0.6); }
  u(); linie(c, lw * 2.8, "#fff"); 
  const g = c.createLinearGradient(-0.2 * dir, oben, 0.25 * dir, 1.15); g.addColorStop(0, "#ffffff"); g.addColorStop(0.3, "#ffe6d2"); g.addColorStop(0.55, "#ffb3b8"); g.addColorStop(0.8, "#f77fb4"); g.addColorStop(1, "#c95fd0");
  c.fillStyle = g; c.fill();
  c.save(); u(); c.clip();
  // Schattenseiten des Bergs (Licht oben links, auch gespiegelt)
  c.fillStyle = "rgba(214,84,160,.36)";
  const kante = (x, y, q, w) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + dir * 0.05, y + 0.3); c.lineTo(x - dir * 0.05, y + 0.42); c.lineTo(x + dir * 0.09, q); c.lineTo(x + dir * w, q); c.closePath(); c.fill(); };
  kante(B.sx, B.sy, -0.3, 0.95); kante(B.kx, B.ky, -0.45, 0.42);
  // Schneekappen mit gezacktem Rand
  const kappe = (x, y, k) => { c.beginPath(); c.moveTo(x, y - 0.05); c.lineTo(x - 0.62 * k, y + 0.62 * k); c.lineTo(x - 0.3 * k, y + 0.45 * k); c.lineTo(x - 0.16 * k, y + 0.7 * k); c.lineTo(x + 0.04 * k, y + 0.46 * k); c.lineTo(x + 0.2 * k, y + 0.66 * k); c.lineTo(x + 0.32 * k, y + 0.42 * k); c.lineTo(x + 0.66 * k, y + 0.6 * k); c.closePath(); c.fillStyle = "#fff"; c.fill(); linie(c, lw * 0.5);
    c.save(); c.clip(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + dir * 0.03, y + k); c.lineTo(x + dir * k, y + k); c.closePath(); c.fillStyle = "#c9d6ff"; c.fill(); c.restore(); };
  kappe(B.kx, B.ky, 0.4); kappe(B.sx, B.sy, 0.74);
  // Fellsträhnen und Randschatten
  if (!klein) {
    c.beginPath(); for (const [x, y, s] of [[-0.93, 0.12, 1], [-0.98, 0.42, 1], [-0.8, 0.72, 1], [-0.5, 0.95, 1], [0.98, 0.1, -1], [0.95, 0.5, -1], [0.72, 0.85, -1], [0.2, 1.03, -1], [-0.14, 1.04, 1]]) { c.moveTo(x, y - 0.1); c.quadraticCurveTo(x + 0.01 * s, y + 0.04, x - 0.07 * s, y + 0.1); } linie(c, lw * 0.55, SCHATTEN);
    c.beginPath(); c.arc(0, 0, 1, dir > 0 ? Math.PI * 0.97 : 0.03, dir > 0 ? Math.PI * 1.13 : -0.13, dir < 0); linie(c, lw * 0.9, "rgba(255,255,255,.7)");
  }
  c.restore(); u(); linie(c, lw);
  gesicht(c, o, m, t, lw, dir, klein);
  // Skifahrer auf dem Vorderhang
  if (!klein && o.ski !== false) {
    const hang = Math.atan2(B.ay - B.sy, B.ax - B.sx), s = 0.135;
    if (m === "sad") { // kopfüber im Schnee: nur die Ski schauen heraus und strampeln
      const x = (B.sx + B.ax) / 2 + 0.03, y = (B.sy + B.ay) / 2 + 0.03;
      for (const f of [-1, 1]) { const z = f * 0.42 + 0.1 * Math.sin(t * 5 + f); const st = () => { c.beginPath(); c.moveTo(x + f * 0.03, y); c.lineTo(x + f * 0.06 + 0.05, y - 0.2); }, sk = () => { c.beginPath(); c.moveTo(x + f * 0.06 + 0.05 - 0.15 * Math.cos(z), y - 0.22 - 0.15 * Math.sin(z)); c.lineTo(x + f * 0.06 + 0.05 + 0.17 * Math.cos(z), y - 0.22 + 0.17 * Math.sin(z)); };
        st(); linie(c, lw * 2.1, "#fff"); sk(); linie(c, lw * 2.1, "#fff"); st(); linie(c, lw * 1.3); st(); linie(c, lw * 0.6, JACKE); sk(); linie(c, lw * 1.1); sk(); linie(c, lw * 0.4, GOLD); }
      rund(c, x + 0.02, y + 0.03, 0.15, 0.075, hang); c.fillStyle = "#fff"; c.fill(); linie(c, lw * 0.6);
    } else if (m === "happy") { const k = (t * 0.8 + 0.7) % 1; skifahrer(c, B.sx + 0.16 + k * 0.75, B.sy + 0.12 + k * 0.62 - Math.sin(k * Math.PI) * 0.46, hang * (0.2 + k * 0.6) - 0.25, s, "jubel", t); }
    else { const k = (t * (m === "angry" ? 0.9 : 0.35) + (m === "angry" ? 0.75 : 0.2)) % 1, e = Math.min(1, k * 7, (1 - k) * 7), q = 0.18 + k * 0.72; skifahrer(c, B.sx + (B.ax - B.sx) * q + 0.045, B.sy + (B.ay - B.sy) * q - 0.055, hang, s * e, m === "angry" ? "hilfe" : "", t); }
  }
  c.restore();
}

function gesicht(c, o, m, t, lw, dir, klein) {
  const fx = 0.14, ey = 0.02, es = 0.25, blick = o.look ?? (dir > 0 ? 0 : Math.PI), lx = Math.cos(blick) * dir, ly = Math.sin(blick);
  // Gesicht mit Fellrand
  const maske = () => { c.beginPath(); const P = [], n = 16; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * TAU, b = a + Math.PI / n, q = i % 2 ? 0.9 : 0.86; P.push([fx + Math.cos(a) * 0.72, 0.17 + Math.sin(a) * 0.62, fx + Math.cos(b) * 0.72 * q, 0.17 + Math.sin(b) * 0.62 * q]); } c.moveTo(P[0][0], P[0][1]); zotteln(c, P); c.closePath(); };
  maske(); const g = c.createRadialGradient(fx - 0.25 * dir, -0.1, 0.05, fx, 0.15, 0.8); g.addColorStop(0, HAUT_L); g.addColorStop(0.65, HAUT); g.addColorStop(1, HAUT_D); c.fillStyle = g; c.fill(); linie(c, lw * 0.75);
  if (!klein) for (const s of [-1, 1]) { rund(c, fx + s * 0.47, 0.36, 0.13, 0.09); c.fillStyle = "rgba(255,120,170,.75)"; c.fill(); }
  for (const s of [-1, 1]) {
    const x = fx + s * 0.285;
    if (o.blink || m === "happy") { c.beginPath(); if (m === "happy") c.arc(x, ey + 0.1, 0.18, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(x - 0.17, ey + 0.03); c.lineTo(x + 0.17, ey + 0.03); } linie(c, lw * 1.15); continue; }
    rund(c, x, ey, es * 0.92, es); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip();
    const px = x + lx * 0.075, py = ey + ly * 0.08 + (m === "sad" ? 0.05 : 0); rund(c, px, py, m === "angry" ? 0.105 : 0.135); c.fillStyle = INK; c.fill(); rund(c, px - 0.045 * dir, py - 0.05, 0.045); c.fillStyle = "#fff"; c.fill();
    if (m === "sad") { rund(c, px + 0.03, py + 0.06, 0.03); c.fillStyle = "#9fe8ff"; c.fill(); }
    if (m === "angry" || m === "sad") { c.beginPath(); const i = m === "angry" ? 0.0 : -0.17, a = m === "angry" ? -0.2 : -0.03; c.moveTo(x - 0.3, -0.5); c.lineTo(x + 0.3, -0.5); c.lineTo(x + 0.3, s > 0 ? ey + a : ey + i); c.lineTo(x - 0.3, s > 0 ? ey + i : ey + a); c.closePath(); c.fillStyle = HAUT_D; c.fill(); linie(c, lw * 0.7); }
    c.restore(); rund(c, x, ey, es * 0.92, es); linie(c, lw * 0.7);
  }
  // Schneewechten als Brauen
  for (const s of [-1, 1]) {
    c.save(); c.translate(fx + s * 0.31, ey - 0.33 + (m === "happy" ? -0.05 + 0.015 * Math.sin(t * 9) : m === "angry" ? 0.09 : m === "sad" ? 0.0 : 0)); c.rotate(s * (m === "angry" ? -0.42 : m === "sad" ? 0.42 : 0.06)); if (m === "angry") c.translate(-s * 0.02, 0);
    c.scale(s, 1); c.beginPath(); c.moveTo(-0.24, 0.02); c.quadraticCurveTo(-0.24, -0.12, -0.08, -0.12); c.quadraticCurveTo(0.12, -0.17, 0.27, -0.03); c.lineTo(0.35, 0.09); c.lineTo(0.2, 0.05); c.lineTo(0.17, 0.13); c.lineTo(0.05, 0.06); c.lineTo(-0.02, 0.12); c.lineTo(-0.1, 0.06); c.quadraticCurveTo(-0.22, 0.09, -0.24, 0.02); c.closePath();
    c.fillStyle = "#fff"; c.fill(); linie(c, lw * 0.72); c.restore();
  }
  // Nase
  rund(c, fx + 0.03, 0.27, 0.105, 0.07); c.fillStyle = "#ff9fc4"; c.fill(); linie(c, lw * 0.65); if (!klein) { rund(c, fx + 0.03 - 0.03 * dir, 0.25, 0.03, 0.018); c.fillStyle = "#fff"; c.fill(); }
  // Mund, immer mit den zwei kleinen Eckzähnen von unten
  const zahn = (x, y, h) => { c.beginPath(); c.moveTo(x - 0.055, y); c.quadraticCurveTo(x - 0.03, y - h, x, y - h); c.quadraticCurveTo(x + 0.03, y - h, x + 0.055, y); c.closePath(); c.fillStyle = "#fff"; c.fill(); linie(c, lw * 0.5); };
  const mx = fx + 0.02, my = 0.47;
  if (m === "happy") {
    const f = () => { c.beginPath(); c.moveTo(mx - 0.36, my - 0.08); c.quadraticCurveTo(mx, my + 0.0, mx + 0.36, my - 0.08); c.quadraticCurveTo(mx + 0.3, my + 0.27, mx, my + 0.27); c.quadraticCurveTo(mx - 0.3, my + 0.27, mx - 0.36, my - 0.08); c.closePath(); };
    f(); c.fillStyle = "#4a1748"; c.fill(); c.save(); c.clip(); rund(c, mx + 0.02, my + 0.27, 0.2, 0.12); c.fillStyle = "#ff6f9c"; c.fill(); zahn(mx - 0.2, my + 0.2, 0.15); zahn(mx + 0.2, my + 0.2, 0.15); c.restore(); f(); linie(c, lw * 0.85);
  } else if (m === "sad") { c.beginPath(); c.moveTo(mx - 0.2, my + 0.13); c.quadraticCurveTo(mx, my - 0.1, mx + 0.2, my + 0.13); linie(c, lw * 1.05); zahn(mx + 0.09, my + 0.07, 0.1);
    // Träne friert als Eiszapfen
    const l = 0.24 + 0.03 * Math.sin(t * 2); c.beginPath(); c.moveTo(fx - 0.47, 0.2); c.lineTo(fx - 0.3, 0.2); c.quadraticCurveTo(fx - 0.33, 0.2 + l * 0.5, fx - 0.385, 0.2 + l * 1.35); c.quadraticCurveTo(fx - 0.44, 0.2 + l * 0.5, fx - 0.47, 0.2); c.closePath(); c.fillStyle = "#a9ecff"; c.fill(); linie(c, lw * 0.6);
  } else if (m === "angry") { const b = 0.015 * Math.sin(t * 17), f = () => { c.beginPath(); c.moveTo(mx - 0.27, my + 0.15); c.quadraticCurveTo(mx - 0.25, my - 0.06 + b, mx, my - 0.06 + b); c.quadraticCurveTo(mx + 0.25, my - 0.06 + b, mx + 0.27, my + 0.15); c.quadraticCurveTo(mx, my + 0.2, mx - 0.27, my + 0.15); c.closePath(); };
    f(); c.fillStyle = "#4a1748"; c.fill(); linie(c, lw * 0.85); zahn(mx - 0.15, my + 0.165, 0.16); zahn(mx + 0.15, my + 0.165, 0.16);
  } else { c.beginPath(); c.moveTo(mx - 0.24, my - 0.02); c.quadraticCurveTo(mx + 0.02, my + 0.16, mx + 0.27, my - 0.05); linie(c, lw * 1.05); zahn(mx - 0.12, my + 0.055, 0.11); zahn(mx + 0.14, my + 0.055, 0.11); }
}

// ---------- Super: Riesenschritt ----------
const T = { landen: 0.25, b1: [0.34, 0.58], a: [0.6, 1.0], b2: [1.02, 1.25], kick: 1.3, tor: 1.6 };
/** Fuß des Riesen aus Pulverschnee. 0,0 = Punkt unter dem großen Zeh (Ballmitte) */
function riesenfuss(c, x, y, w, alpha, fern) {
  if (alpha <= 0) return;
  c.save(); c.translate(x, y); c.rotate(w); c.lineJoin = c.lineCap = "round"; c.globalAlpha = alpha ;
  const bein = () => { c.beginPath(); c.moveTo(-226, -330); c.lineTo(-224, -262); zotteln(c, [[-224, -262, -244, -218], [-222, -208, -244, -162], [-222, -154, -248, -108], [-232, -96, -278, -44], [-252, -48, -284, 14], [-240, 6, -236, 40], [-196, 14, -180, 42], [-140, 12, -112, 40], [-84, 6, -60, 30], [-20, -10, 10, -14]]);
    c.quadraticCurveTo(2, -84, -58, -98); zotteln(c, [[-58, -98, -62, -128], [-86, -128, -70, -172], [-90, -178, -70, -220], [-90, -232, -88, -262]]); c.lineTo(-86, -330); };
  const v = (a, b, d) => { const g = c.createLinearGradient(0, -325, 0, 20); g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, d); return g; };
  const zehen = [[-78, -8, 25], [-40, -18, 30], [6, -44, 38]];
  if (fern) { // der andere Fuß bleibt fast unsichtbar: nur aufgewirbelter Pulverschnee
    bein(); c.fillStyle = v("rgba(255,255,255,0)", "rgba(255,255,255,.22)", "rgba(255,255,255,.45)"); c.fill(); c.setLineDash([16, 15]); linie(c, 7, v("rgba(255,255,255,0)", "rgba(255,255,255,.8)", "#fff")); c.setLineDash([]);
    for (const [a, b, q] of zehen) { rund(c, a, b, q, q * 0.88, -0.25); c.fillStyle = "rgba(255,255,255,.6)"; c.fill(); } c.restore(); return;
  }
  bein(); linie(c, 18, v("rgba(255,255,255,0)", "rgba(255,255,255,.85)", "#fff")); linie(c, 7, v("rgba(10,18,48,0)", "rgba(10,18,48,.85)", INK));
  c.fillStyle = v("rgba(255,255,255,0)", "rgba(255,255,255,.82)", "rgba(255,176,204,.97)"); c.fill();
  c.beginPath(); for (const [a, b] of [[-185, -215], [-140, -180], [-200, -140], [-140, -112], [-220, -72], [-165, -66], [-100, -78], [-190, -20], [-120, -24]]) { c.moveTo(a, b); c.quadraticCurveTo(a + 4, b + 18, a - 12, b + 30); } linie(c, 5, "rgba(150,130,225,.75)");
  // drei runde Zehen
  for (const [a, b, q] of zehen) { rund(c, a, b, q, q * 0.88, -0.25); linie(c, 8); c.fillStyle = HAUT; c.fill(); rund(c, a + q * 0.36, b - q * 0.34, q * 0.42, q * 0.3, 0.7); c.fillStyle = "#ffd9ea"; c.fill(); linie(c, 4); rund(c, a - q * 0.4, b - q * 0.38, q * 0.24, q * 0.14, -0.7); c.fillStyle = HAUT_L; c.fill(); }
  c.restore();
}
/** Fußstapfen auf dem Rasen, u = Alter seit dem Auftreten in s */
function stapfen(c, x, y, u) {
  if (u < 0) return;
  const s = 1 + 0.12 * Math.max(0, 1 - u * 6);
  c.save(); c.translate(x, y); c.scale(s, s * 0.4); c.lineJoin = "round";
  const f = q => { c.beginPath(); c.moveTo(-226 - q, 0); c.bezierCurveTo(-226 - q, -62 - q, -150, -50 - q, -60, -72 - q); c.bezierCurveTo(-6, -78 - q, -2 + q, 72 + q, -56, 74 + q); c.bezierCurveTo(-150, 56 + q, -226 - q, 62 + q, -226 - q, 0); c.closePath(); for (const [a, b, r] of [[34, -58, 31], [62, 2, 24], [48, 52, 20], [10, 92, 17]]) { c.moveTo(a + r + q, b); c.ellipse(a, b, r + q, r + q, 0, 0, TAU); } };
  f(15); c.fillStyle = INK; c.fill(); f(8); c.fillStyle = "#fff"; c.fill(); f(0); c.fillStyle = "#6f7fdc"; c.fill(); c.save(); c.clip(); c.translate(0, 22); f(0); c.fillStyle = "#aebcff"; c.fill(); c.restore();
  c.restore();
}
/** Schneestaub links und rechts beim Auftreten */
function staub(c, x, y, u, g = 1) {
  if (u < 0 || u > 0.4) return; const k = u / 0.4;
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = (i * 0.37) % 1, X = x + s * (90 + (40 + 110 * z) * Math.sqrt(k)) * g, Y = y - Math.sin(k * Math.PI * 0.9) * (30 + 90 * ((i * 0.61) % 1)) * g, r = (9 + 13 * z) * (1 - k) * g; if (r < 1) continue; rund(c, X, Y, r); linie(c, 6); c.fillStyle = i % 3 ? "#fff" : "#cfd8ff"; c.fill(); }
}
const schatten = (c, x, u) => { if (u <= 0 || u >= 1) return; rund(c, x - 100, 652, 60 + 90 * u, 10 + 12 * u); c.fillStyle = `rgba(10,18,48,${0.15 + 0.35 * u})`; c.fill(); };

function bahn(t, F) {
  const x0 = 500, tor = F.W - F.GOAL_W, s = (tor - x0) * 0.3, G = F.G - 24, x2 = x0 + 2 * s;
  const schritt = (a, b, [t0, t1], h) => { const u = cl((t - t0) / (t1 - t0)); return { x: a + (b - a) * weich(u), y: G - h * Math.sin(Math.PI * u) ** 0.8, w: u > 0 && u < 1 ? 0.3 * Math.cos(Math.PI * u) * -1 * (u < 0.5 ? -1 : 0.7) : 0 }; };
  let A = t < T.landen ? { x: x0, y: G - 560 * (1 - (t / T.landen) ** 2), w: -0.1 } : schritt(x0, x2, T.a, 215), ball = { x: x0, y: G };
  if (t >= T.a[0]) ball = { x: A.x, y: A.y };
  if (t > 1.12) { const u = cl((t - 1.12) / 0.18), v = cl((t - T.kick) / 0.2); A = { x: x2 - 70 * Math.sin(u * Math.PI * 0.5) * (1 - v) + 120 * v, y: G - 60 * Math.sin(u * Math.PI * 0.5) * (1 - v) - 170 * v, w: 0.35 * u * (1 - v) - 0.55 * v }; }
  if (t > T.kick) { const u = (t - T.kick) / (T.tor - T.kick), zx = tor + 24; ball = u < 1 ? { x: x2 + (zx - x2) * u, y: G - 669 * u + 613 * u * u } : { x: zx + 22 * Math.min(1, (u - 1) * 3), y: Math.min(G, G - 56 + 300 * (u - 1) ** 2) }; }
  const B = t < T.b2[0] ? schritt(x0 - s, x0 + s, T.b1, 250) : schritt(x0 + s, x0 + 3 * s, T.b2, 300);
  return { A, B, ball, x0, x2, s, G, tor, aA: cl(t / 0.06) * cl((1.52 - t) / 0.2), aB: cl((t - T.b1[0]) / 0.06) * cl((1.5 - t) / 0.18) };
}

export default {
  id: "yeti", name: "Monti", superName: "Riesenschritt",
  idee: "Montis Kopf ist ein Berg im Alpenglühen, und auf ihm wohnt ein winziger Skifahrer, der jede Laune mitmacht.",
  regel: "Ein Riesenfuß aus Pulverschnee klemmt den Ball unter den Zeh und geht damit los: 0,6 s liegt der Ball still (Fuß landet nach 0,25 s), dann ein großer Schritt in 0,4 s (60 % des Wegs, 215 hoch), 0,3 s Pause, dann Lupfer mit 1600 px/s. Im Tor nach 1,6 s.",
  abwehr: "Schatten und Stapfen zeigen jeden Tritt vorher. Ball in der Pause berühren oder den Lupfer im Sprung holen. Der Fuß selbst tut nichts. Preis: bis zum Hals eingeschneit, 1,1 s kein Sprung, Laufen geht.",
  kopf(c, x, y, r, o) { zeichne(c, x, y, r, o); },
  super(c, k, F) {
    const t = k * 2;
    c.save(); if (F.dir < 0) { c.translate(F.W, 0); c.scale(-1, 1); }
    const Z = bahn(t, F), { A, B, ball, x0, x2, s } = Z;
    // Boden: Stapfen und Warnschatten
    stapfen(c, x0, 652, t - T.landen); stapfen(c, x0 + s, 676, t - T.b1[1]); stapfen(c, x2, 652, t - T.a[1]); stapfen(c, x0 + 3 * s, 676, t - T.b2[1]);
    schatten(c, x0, t / T.landen); schatten(c, x0 + s, (t - T.b1[0]) / 0.25); schatten(c, x2, (t - T.b1[1]) / 0.45); schatten(c, x0 + 3 * s, (t - T.a[1]) / 0.25);
    riesenfuss(c, B.x, B.y + 8, B.w, Z.aB, true);
    // Verteidiger schaut dem Fuß nach
    const vx = 1350, vy = F.G - 54, bl = Math.atan2(Math.min(ball.y, t > 0.95 && t < 1.3 ? B.y - 200 : ball.y) - vy, ball.x - vx);
    c.save(); c.lineJoin = "round"; rund(c, vx, vy, 60); c.fillStyle = "#fff"; c.fill(); rund(c, vx, vy, 54); c.fillStyle = INK; c.fill(); rund(c, vx, vy, 49); c.fillStyle = "#aab2c4"; c.fill();
    for (const q of [-1, 1]) { rund(c, vx - 8 + q * 16, vy - 6, 12, 14); c.fillStyle = "#fff"; c.fill(); linie(c, 4); rund(c, vx - 8 + q * 16 + Math.cos(bl) * 5, vy - 6 + Math.sin(bl) * 6, 6); c.fillStyle = INK; c.fill(); }
    rund(c, vx - 8, vy + 26, t > 0.5 ? 8 : 6, t > 0.5 ? 10 : 3); c.fillStyle = INK; c.fill(); c.restore();
    if (t < T.a[0]) riesenfuss(c, A.x, A.y, A.w, Z.aA, false);
    zeichne(c, 420, F.G - 54 - (t > T.tor ? 40 * Math.abs(Math.sin((t - T.tor) * 8)) : 0), 54, { dir: 1, look: Math.atan2(ball.y - F.G + 54, ball.x - 420), mood: t > T.tor ? "happy" : "angry", t });
    // Lupfer: Pulverschnee-Bogen
    if (t > T.kick) {
      const n = 26, bis = Math.min(t, T.tor), P = []; for (let i = 0; i <= n; i++) P.push(bahn(T.kick + 0.001 + (bis - T.kick) * i / n, F).ball);
      const al = cl(1 - (t - T.tor) / 0.25); c.globalAlpha = al; c.lineCap = c.lineJoin = "round";
      for (const [w, col] of [[1.35, INK], [1.15, "#fff"], [0.75, "#ffb3cb"], [0.38, "#fff"]]) for (let i = 1; i <= n; i++) { c.beginPath(); c.moveTo(P[i - 1].x, P[i - 1].y); c.lineTo(P[i].x, P[i].y); c.lineWidth = Math.max(1, 40 * w * (i / n) ** 0.7); c.strokeStyle = col; c.stroke(); }
      c.globalAlpha = 1;
    }
    drawBall(c, "klassik", ball.x, ball.y, 24, (ball.x - x0) / 40);
    if (t >= T.a[0]) riesenfuss(c, A.x, A.y, A.w, Z.aA, false);
    staub(c, x0 - 100, 650, t - T.landen); staub(c, x0 + s - 100, 672, t - T.b1[1]); staub(c, x2 - 100, 650, t - T.a[1]); staub(c, x0 + 3 * s - 100, 672, t - T.b2[1]);
    if (t > T.tor) { // Tor: der Riese stempelt einen Abdruck ins Netz
      const q = t - T.tor, e = cl(q / 0.12), X = Z.tor + 60, Y = 532; c.save(); c.translate(X, Y); c.rotate(-Math.PI / 2); c.scale(0.52 * (1.5 - 0.5 * e), 1.25 * (1.5 - 0.5 * e)); c.globalAlpha = e; stapfen(c, 70, 0, 1); c.restore();
      for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 13), d = 60 + 190 * Math.sqrt(cl(q / 0.5)) * (0.6 + 0.4 * ((i * 0.61) % 1)), R = (9 + 10 * ((i * 0.37) % 1)) * cl(1.3 - q / 0.5); rund(c, X - 20 + Math.cos(a) * d * 0.8, 560 + Math.sin(a) * d * 0.85, R); linie(c, 6); c.fillStyle = i % 3 ? "#fff" : "#ffb3cb"; c.fill(); }
      drawBall(c, "klassik", ball.x, ball.y, 24, (ball.x - x0) / 40);
    }
    c.restore();
  },
  torreaktion(c, r, k, dir) { // Kopf duckt sich, schnellt hoch und schleudert den Skifahrer in einen Salto
    const d = cl(k / 0.2), stauch = k < 0.2 ? Math.sin(d * Math.PI / 2) : k < 0.35 ? 1 - (k - 0.2) / 0.075 : -Math.exp(-(k - 0.35) * 6) * Math.cos((k - 0.35) * 30), sy = 1 - 0.13 * stauch;
    const f = cl((k - 0.2) / 0.65), salto = f > 0 && f < 1, sprung = k > 0.25 ? Math.abs(Math.sin((k - 0.25) * 8.4)) * 0.25 * r * (1 - k * 0.6) : 0;
    c.save(); c.translate(0, r - sprung); c.scale(1 / Math.sqrt(sy), sy); c.translate(0, -r);
    zeichne(c, 0, 0, r, { dir, mood: "happy", t: k * 1.4 + 0.2, ski: false }); c.restore();
    c.save(); c.scale(dir * r, r); const y = salto ? -1.3 - Math.sin(f * Math.PI) * 1.05 : f ? -1.32 : -1.3 + 0.1 * stauch;
    if (salto) for (let i = 1; i < 6; i++) { const g = cl(f - i * 0.055); if (g > 0) { rund(c, 0.42 + 0.16 * Math.sin(g * 6), -1.3 - Math.sin(g * Math.PI) * 1.05, 0.085 - i * 0.012); linie(c, 0.05); c.fillStyle = "#fff"; c.fill(); } }
    skifahrer(c, 0.36 + (salto ? 0.16 * Math.sin(f * 6) : 0.02), y + 0.1, salto ? f * TAU + 0.5 : 0.75, 0.2, k > 0.2 ? "jubel" : "", k); c.restore();
  },
  meister(c, r, k, dir) { // Der Berg wächst, die Sonne geht auf, der Skifahrer trägt den Pokal auf den Gipfel
    const w = weich(k / 0.4), hoch = 1 + 0.62 * w, auf = weich((k - 0.2) / 0.5), e = weich((k - 0.62) / 0.25), t = k * 2;
    const B = gipfel({ hoch, mood: "happy", t }), gy = B.sy * r;
    c.save(); c.translate(0, 0.22 * r);
    if (w > 0) { // Sonne mit Strahlen hinter dem Gipfel
      c.save(); c.translate(0, gy + 1.0 * r * (1 - auf) + 0.35 * r); c.globalAlpha = w;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + k * 0.6; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * (1.35 + 0.65 * e), a, a + 0.26); c.closePath(); c.fillStyle = `rgba(255,214,90,${0.35 + 0.5 * e})`; c.fill(); }
      rund(c, 0, 0, r * (0.75 + 0.18 * e)); linie(c, r * 0.07); c.fillStyle = "#ffd84a"; c.fill(); rund(c, 0, 0, r * (0.55 + 0.18 * e)); c.fillStyle = "#fff0a0"; c.fill(); c.restore();
    }
    zeichne(c, 0, 0, r, { dir, hoch, mood: "happy", t, ski: false, fahne: false });
    c.save(); c.scale(dir * r, r);
    // Aufstieg am Vorderhang, oben Pokal hoch
    const q = 1 - auf, ax = B.sx + (0.86 - B.sx) * q, ay = B.sy + (-0.62 - B.sy) * q; // Weg zum Gipfel
    if (auf < 1) { skifahrer(c, ax + 0.06, ay - 0.05 - 0.05 * Math.abs(Math.sin(k * 60)), -0.85 * -1 * 0.4, 0.17 + 0.03 * e, "", k); if (auf < 0.98) pokal(c, ax + 0.06, ay - 0.62, 0.17); }
    else { skifahrer(c, B.sx, B.sy + 0.02 - 0.06 * Math.abs(Math.sin(k * 20)), 0, 0.21, "jubel", k); pokal(c, B.sx + 0.01, B.sy - 0.72 - 0.06 * Math.abs(Math.sin(k * 20)), 0.24); }
    if (e > 0) for (let i = 0; i < 12; i++) { const z = (i * 0.618) % 1, x = -2.1 + 4.2 * z, y = -2.6 + ((i * 0.37 + k * 1.2) % 1) * 3.4; if (Math.abs(x) < 1.25 && y > -1.7) continue; c.save(); c.translate(x, y); c.rotate(k * 4 + i); c.beginPath(); for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3; c.moveTo(Math.cos(a) * 0.13, Math.sin(a) * 0.13); c.lineTo(-Math.cos(a) * 0.13, -Math.sin(a) * 0.13); } linie(c, 0.13); linie(c, 0.06, i % 2 ? "#fff" : "#8ff5ea"); c.restore(); }
    c.restore(); c.restore();
  },
};
