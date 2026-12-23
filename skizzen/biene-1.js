// Bienenkönigin, Entwurf 1: „Majestät Bienenkorb“. Die Turmfrisur IST ein Bienenkorb, in dem eine kleine Zofe wohnt;
// oben kippelt das Krönchen, über die Stirn tropft Honig. Reine Canvas-2D-Zeichnung ohne Abhängigkeiten.
// Gezeichnet wird in Kopfeinheiten (r = 1) und nach rechts blickend, dir = -1 spiegelt.
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { haut: "#ffd766", hautHell: "#fff0ae", hautTief: "#efa52c", honig: "#ff9f12", honigHell: "#ffc93d", honigTief: "#d96c00", band: "#5a2440", bandHell: "#8d4263", gold: "#ffe14d", lila: "#8a3ffc", lilaHell: "#c79bff", lippe: "#d81e6a", fluegel: "#d9f4ff" };
const F = FARBE;

const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const line = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const fill = (c, col) => { c.fillStyle = col; c.fill(); };
const mix = (a, b, k) => a + (b - a) * k;
export const hex = (c, x, y, s, rot = 0) => { c.beginPath(); for (let k = 0; k < 6; k++) { const a = rot + k * TAU / 6; c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } c.closePath(); };
const pille = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x - w + h, y - h); c.lineTo(x + w - h, y - h); c.arc(x + w - h, y, h, -Math.PI / 2, Math.PI / 2); c.lineTo(x - w + h, y + h); c.arc(x - w + h, y, h, Math.PI / 2, Math.PI * 1.5); c.closePath(); };

/** Kleine Zofe (Arbeiterbiene): fliegt in der Meister-Animation und im Super mit; s = Körperlänge halbe */
export function drawZofe(c, x, y, s, o = {}) {
  const L = o.lw ?? Math.max(1.4, s * 0.17), t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(o.dir || 1, 1); c.rotate(o.rot || 0); c.lineJoin = c.lineCap = "round";
  const f = Math.sin(t * 9) * 0.22;
  const leib = () => { c.beginPath(); c.ellipse(-s * 0.12, 0, s, s * 0.74, 0, 0, TAU); };
  const flg = a => { c.beginPath(); c.save(); c.translate(-s * 0.1, -s * 0.55); c.rotate(a); c.ellipse(0, -s * 0.55, s * 0.36, s * 0.62, 0, 0, TAU); c.restore(); };
  for (const a of [-0.75 - f, 0.12 + f]) { flg(a); line(c, L * 2.8, "#fff"); }
  leib(); line(c, L * 2.8, "#fff");
  for (const a of [-0.75 - f, 0.12 + f]) { flg(a); fill(c, F.fluegel); line(c, L); }
  leib(); fill(c, F.honigHell);
  c.save(); leib(); c.clip(); c.fillStyle = F.band; for (const q of [-0.92, -0.38]) c.fillRect(s * q, -s, s * 0.27, s * 2); c.restore();
  leib(); line(c, L);
  c.beginPath(); c.moveTo(s * 0.5, -s * 0.55); c.quadraticCurveTo(s * 0.6, -s * 1.05, s * 0.95, -s * 1); line(c, L * 0.9);
  circ(c, s * 0.45, -s * 0.12, s * 0.2); fill(c, INK); circ(c, s * 0.52, -s * 0.2, s * 0.075); fill(c, "#fff");
  c.beginPath(); c.arc(s * 0.6, s * 0.16, s * 0.17, 0.2, 2.2); line(c, L * 0.7);
  if (o.horn) { // Fanfare
    c.beginPath(); c.moveTo(s * 0.8, s * 0.08); c.lineTo(s * 1.6, -s * 0.14); c.quadraticCurveTo(s * 1.95, -s * 0.2, s * 2.1, -s * 0.62); c.lineTo(s * 2.3, s * 0.55); c.quadraticCurveTo(s * 2.0, s * 0.24, s * 1.65, s * 0.22); c.lineTo(s * 0.8, s * 0.26); c.closePath();
    line(c, L * 2.8, "#fff"); fill(c, F.gold); line(c, L);
  }
  c.restore();
}

/** Krönchen: Fußpunkt (x,y), halbe Breite w */
export function drawKrone(c, x, y, w, rot, lw, white = true) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = c.lineCap = "round";
  const h = w * 1.25, P = () => { c.beginPath(); c.moveTo(-w * 0.86, 0); c.lineTo(-w * 1.12, -h * 0.72); c.lineTo(-w * 0.5, -h * 0.42); c.lineTo(0, -h * 1.05); c.lineTo(w * 0.5, -h * 0.42); c.lineTo(w * 1.12, -h * 0.72); c.lineTo(w * 0.86, 0); c.quadraticCurveTo(0, w * 0.22, -w * 0.86, 0); c.closePath(); };
  const K = [[-w * 1.12, -h * 0.76], [0, -h * 1.1], [w * 1.12, -h * 0.76]], kr = w * 0.2;
  if (white) { P(); line(c, lw * 2.9, "#fff"); for (const [a, b] of K) { circ(c, a, b, kr + lw * 1.4); fill(c, "#fff"); } }
  P(); const g = c.createLinearGradient(-w, -h, w * 0.6, 0); g.addColorStop(0, "#fff6b0"); g.addColorStop(0.45, F.gold); g.addColorStop(1, "#ffb300"); fill(c, g); line(c, lw);
  for (const [a, b] of K) { circ(c, a, b, kr); fill(c, F.lilaHell); line(c, lw * 0.75); }
  hex(c, 0, -h * 0.3, w * 0.28, Math.PI / 6); fill(c, F.lila); line(c, lw * 0.65);
  circ(c, -w * 0.08, -h * 0.36, w * 0.07); fill(c, "#fff");
  c.restore();
}

/**
 * o: { dir, mood: "" | happy | sad | angry, blink, t }
 * dazu nur für Animationen: streck (Turm 1 = normal), schief (Turm neigt sich), kroneY / kroneR (Krönchen hebt ab, dreht),
 * zofe (0 versteckt .. 1 schaut heraus), schwung (Flügel 0 .. 1), kroneWeg, still (weniger Bewegung)
 */
export function drawKopf(c, x, y, r, o = {}) {
  const t = o.still ? 0 : o.t || 0, mood = o.mood || "", dir = o.dir || 1, lw = Math.max(2, r * 0.085) / r;
  const klein = r < 32, M = { "": [0, 0, 1], happy: [0.16, 0.05, 1], sad: [-0.85, -0.16, 0.94], angry: [0.1, 0.1, 0] }[mood];
  const streck = o.streck ?? (mood === "sad" ? 0.86 : mood === "happy" ? 1.05 : 1), schief = o.schief ?? (mood === "sad" ? -0.2 : mood === "angry" ? 0.1 : -0.035);
  const zofe = o.zofe ?? M[2], wob = Math.sin(t * 3.1) * 0.02, zit = mood === "angry" ? Math.sin(t * 15) * 0.02 : 0;
  c.save(); c.translate(x, y); c.scale(r * dir, r); c.lineJoin = c.lineCap = "round";

  // ---------- Turmfrisur: vier Rollen, jede sitzt auf der vorigen ----------
  const H = 0.178, R = [[0.86, 0.85], [1.10, 0.80], [1.34, 0.64], [1.56, 0.42]].map(([yy, w], i) => {
    const up = i * 0.262 * streck, n = schief + wob;
    return { x: Math.sin(n * i * 0.55) * up * 1.7 - 0.02, y: -0.84 - up, w: w * mix(1.05, 0.98, streck - 0.5), h: H * mix(1, streck, 0.6) };
  });
  const top = R[3], kw = klein ? 0.36 : 0.32;

  // ---------- dahinter: Flügel und Fühler ----------
  const schw = o.schwung ?? (mood === "happy" ? 0.8 : mood === "sad" ? -0.55 : mood === "angry" ? 0.45 : 0.15), fl = Math.sin(t * 8) * (mood === "sad" ? 0.02 : 0.06);
  const flug = (s, k) => { c.beginPath(); c.save(); c.translate(s * 0.82, 0.16); c.scale(s, 1); c.rotate(-0.5 - schw * 0.62 - fl + k * 0.78); const l = k ? 0.6 : 0.88, b = k ? 0.2 : 0.29;
    c.moveTo(0, 0); c.bezierCurveTo(l * 0.3, -b * 1.25, l * 0.95, -b * 1.3, l, -b * 0.1); c.bezierCurveTo(l, b * 0.8, l * 0.4, b * 0.75, 0, 0); c.closePath(); c.restore(); };
  for (const s of [-1, 1]) for (const k of [1, 0]) { flug(s, k); line(c, lw * 2.8, "#fff"); }
  for (const s of [-1, 1]) for (const k of [1, 0]) {
    flug(s, k); fill(c, k ? "#a9dcf5" : F.fluegel); c.save(); c.clip();
    if (!klein) { c.save(); c.translate(s * 0.82, 0.16); c.scale(s, 1); c.rotate(-0.5 - schw * 0.62 - fl + k * 0.78); for (const [u, v] of [[0.42, -0.08], [0.6, -0.19], [0.6, 0.03], [0.78, -0.08], [0.78, -0.3]]) { hex(c, u, v, 0.115); line(c, lw * 0.35, "rgba(70,140,190,.55)"); } c.restore(); }
    c.restore(); flug(s, k); line(c, lw * 0.95);
  }

  // Fühler (hinter dem Turm verankert): Haltung zeigt die Laune
  const [heb] = M, fw = Math.sin(t * 4) * 0.05 + zit * 2;
  const enden = [];
  const fuehl = s => { const bx = s * 0.6, by = -0.8, ex = s * (mood === "sad" ? 1.5 : mood === "angry" ? 1.12 : 1.3) + fw * 0.5, ey = mood === "angry" ? -1.68 : -1.5 - heb * 0.75 + fw * s; enden[s > 0 ? 1 : 0] = [ex, ey];
    c.beginPath(); c.moveTo(bx, by); if (mood === "angry") { c.lineTo(s * 1.3, -1.12); c.lineTo(s * 1.02, -1.32); c.lineTo(ex, ey); } else c.bezierCurveTo(s * 0.86, -1.14, s * 0.98, mood === "sad" ? -1.5 : -1.36 - heb * 0.4, ex, ey); };
  for (const s of [-1, 1]) { fuehl(s); line(c, lw * 4, "#fff"); circ(c, ...enden[s > 0 ? 1 : 0], 0.15 + lw * 1.3); fill(c, "#fff"); }
  for (const s of [-1, 1]) { fuehl(s); line(c, lw * 1.35); const [a, b] = enden[s > 0 ? 1 : 0]; circ(c, a, b, 0.145); fill(c, F.lila); line(c, lw * 0.85); circ(c, a - 0.05 * dir, b - 0.05, 0.04); fill(c, "#fff"); }


  // Kopf
  circ(c, 0, 0, 1 + lw * 1.4); fill(c, "#fff");
  // Turm: erst alle weißen Ränder
  for (const p of R) { pille(c, p.x, p.y, p.w, p.h); line(c, lw * 2.8, "#fff"); }
  circ(c, 0, 0, 1); fill(c, INK);
  circ(c, 0, 0, 1 - lw);
  const g = c.createRadialGradient(-0.35 * dir, -0.3, 0.1, 0, 0, 1.05); g.addColorStop(0, F.hautHell); g.addColorStop(0.62, F.haut); g.addColorStop(1, F.hautTief); fill(c, g);

  // Wabenmuster läuft vom Hinterkopf und Kinn ins Gesicht aus
  c.save(); circ(c, 0, 0, 1 - lw); c.clip();
  const W = klein ? [[-0.86, 0.3, 1], [-0.62, 0.72, 1]] : [[-0.88, 0.12, 0], [-0.88, 0.42, 1], [-0.62, 0.57, 0], [-0.62, 0.87, 1], [-0.36, 0.72, 0], [-0.1, 0.87, 0], [0.88, 0.42, 0], [0.62, 0.87, 1], [0.88, 0.72, 1], [0.36, 1.02, 1]];
  for (const [u, v, voll] of W) { hex(c, u, v, klein ? 0.24 : 0.172); if (voll) fill(c, "rgba(240,140,10,.75)"); line(c, lw * (klein ? 0.5 : 0.5), "rgba(190,92,0,.85)"); if (voll && !klein) { c.beginPath(); c.moveTo(u - 0.08, v - 0.04); c.lineTo(u - 0.03, v - 0.09); line(c, lw * 0.4, "rgba(255,240,170,.9)"); } }
  c.restore();

  // ---------- Honig-Pony: tropft über die Stirn ----------
  const dr = Math.sin(t * 1.7) * 0.025 + (mood === "sad" ? 0.07 : 0);
  const pony = () => { c.beginPath(); c.moveTo(-0.95, -0.34); c.quadraticCurveTo(-0.9, -0.2, -0.85, -0.02 + dr); c.quadraticCurveTo(-0.79, 0.1 + dr, -0.72, -0.02 + dr); c.quadraticCurveTo(-0.7, -0.34, -0.55, -0.42);
    c.quadraticCurveTo(-0.44, -0.46, -0.4, -0.38 - dr); c.quadraticCurveTo(-0.33, -0.27 - dr, -0.26, -0.4); c.quadraticCurveTo(-0.1, -0.62, 0.22, -0.56); c.quadraticCurveTo(0.62, -0.5, 0.74, -0.24); c.quadraticCurveTo(0.8, -0.1 - dr, 0.87, -0.2 - dr); c.quadraticCurveTo(0.95, -0.3, 0.93, -0.4); c.lineTo(0.8, -0.9); c.lineTo(-0.8, -0.9); c.closePath(); };
  c.save(); circ(c, 0, 0, 1 - lw * 0.4); c.clip(); pony();
  const hg = c.createLinearGradient(0, -0.9, 0, 0); hg.addColorStop(0, F.honigHell); hg.addColorStop(0.5, F.honig); hg.addColorStop(1, F.honigTief); fill(c, hg); line(c, lw * 0.85); c.restore();
  if (!klein) { c.beginPath(); c.moveTo(-0.84, -0.3); c.quadraticCurveTo(-0.82, -0.2, -0.805, -0.09 + dr); line(c, lw * 0.5, "rgba(255,246,200,.85)"); c.beginPath(); c.moveTo(-0.02, -0.67); c.quadraticCurveTo(0.3, -0.68, 0.55, -0.52); line(c, lw * 0.6, "rgba(255,246,200,.85)"); }

  gesicht(c, mood, o.blink, lw, dir, klein, t);

  // Rollen
  for (const [i, p] of [...R.entries()]) {
    pille(c, p.x, p.y, p.w, p.h); const hell = i % 2 === 0;
    const q = c.createLinearGradient(0, p.y - p.h, 0, p.y + p.h); q.addColorStop(0, hell ? "#ffd75a" : F.bandHell); q.addColorStop(0.45, hell ? F.honig : F.band); q.addColorStop(1, hell ? "#e07a00" : "#3b1430"); fill(c, q);
    if (!klein) { c.save(); c.clip(); for (let k = -3; k <= 3; k++) { const u = p.x + k * p.w * 0.3; c.beginPath(); c.moveTo(u - 0.06, p.y - p.h); c.quadraticCurveTo(u + 0.05, p.y, u - 0.02, p.y + p.h); line(c, lw * 0.3, hell ? "rgba(150,70,0,.5)" : "rgba(255,190,220,.22)"); } c.restore();
      c.beginPath(); c.moveTo(p.x - dir * p.w * 0.72, p.y - p.h * 0.42); c.lineTo(p.x - dir * p.w * 0.3, p.y - p.h * 0.5); line(c, lw * 0.65, hell ? "rgba(255,250,215,.95)" : "rgba(255,215,235,.6)"); }
    pille(c, p.x, p.y, p.w, p.h); line(c, lw * 0.95);
  }
  // Einflugloch mit Zofe
  const lx = (R[1].x + R[2].x) / 2 + 0.1, ly = (R[1].y + R[2].y) / 2, lr = 0.225;
  circ(c, lx, ly, lr); fill(c, "#250a22"); c.save(); c.clip();
  if (zofe > 0.02) { const zy = ly + lr * 2 * (1 - zofe) + 0.02; circ(c, lx, zy, 0.175); fill(c, F.honigHell); line(c, lw * 0.6);
    for (const s of [-1, 1]) { if (mood === "happy") { c.beginPath(); c.arc(lx + s * 0.075 + 0.01, zy, 0.042, Math.PI, 0); line(c, lw * 0.45); } else { circ(c, lx + s * 0.075 + 0.015, zy - 0.015, klein ? 0.055 : 0.05); fill(c, INK); if (!klein) { circ(c, lx + s * 0.075 + 0.028, zy - 0.034, 0.018); fill(c, "#fff"); } }
      if (!klein) { circ(c, lx + s * 0.125, zy + 0.05, 0.03); fill(c, "rgba(255,84,112,.75)"); } }
    c.beginPath(); if (mood === "sad") c.arc(lx + 0.01, zy + 0.1, 0.04, Math.PI + 0.1, -0.1); else c.arc(lx + 0.01, zy + 0.05, 0.04, 0.1, Math.PI - 0.1); line(c, lw * 0.35); }
  else for (const s of [-1, 1]) { circ(c, lx + s * 0.075, ly + 0.01, 0.038); fill(c, F.gold); }   // nur Augen im Dunkeln
  c.restore(); circ(c, lx, ly, lr); line(c, lw * 1.5, F.gold); circ(c, lx, ly, lr + lw * 0.8); line(c, lw * 0.6); circ(c, lx, ly, lr - lw * 0.7); line(c, lw * 0.4);

  if (!o.kroneWeg) drawKrone(c, top.x + 0.05 + (o.kroneX || 0), top.y - top.h * 0.75 - (o.kroneY || 0), kw, (mood === "sad" ? -0.42 : mood === "angry" ? 0.3 : 0.17) + wob * 2 + (o.kroneR || 0), lw * (klein ? 0.8 : 0.85));
  c.restore();
}

function gesicht(c, mood, blink, lw, dir, klein, t) {
  const fx = 0.16, ey = 0.02, gap = 0.31, es = 0.25;
  // Wangen
  for (const s of [-1, 1]) { hex(c, fx + s * 0.52, 0.35, 0.115); fill(c, "rgba(255,84,112,.5)"); }
  for (const s of [-1, 1]) {
    const ex = fx + s * gap;
    const wimp = (yy, up) => { if (klein) { c.beginPath(); c.moveTo(ex + s * es * 0.7, yy); c.lineTo(ex + s * es * 1.35, yy - 0.12 * up); line(c, lw * 1.1); return; } for (const [a, l, h] of [[0.86, 0.6, 0.16], [0.6, 0.62, 0.27]]) { const u = ex + s * es * a; c.beginPath(); c.moveTo(u, yy - (0.86 - a) * 0.35 * Math.abs(up)); c.quadraticCurveTo(u + s * es * l * 0.75, yy - 0.02 * up, u + s * es * l, yy - h * up); line(c, lw * 0.95); } };
    if (mood === "happy") { c.beginPath(); c.arc(ex, ey + 0.09, es * 0.78, Math.PI * 1.06, Math.PI * 1.94); line(c, lw * 1.15); wimp(ey + 0.02, 0.8); continue; }
    if (blink) { c.beginPath(); c.arc(ex, ey - 0.06, es * 0.8, Math.PI * 0.1, Math.PI * 0.9); line(c, lw * 1.15); wimp(ey + 0.06, -0.7); continue; }
    const auge = () => { c.beginPath(); c.ellipse(ex, ey, es * 0.88, es * 1.04, 0, 0, TAU); };
    auge(); fill(c, "#fff"); c.save(); c.clip();
    const px = ex + (mood === "sad" ? 0.03 : 0.075), py = ey + (mood === "sad" ? 0.08 : 0.055);
    circ(c, px, py, es * 0.56); fill(c, F.lila); circ(c, px, py, es * 0.38); fill(c, INK); circ(c, px - 0.045 * dir, py - 0.06, es * 0.19); fill(c, "#fff");
    // lila Lid: hochnäsig halb zu
    const l = mood === "sad" ? [-0.16, 0.1] : mood === "angry" ? [0.02, -0.17] : [-0.045, 0.02], ia = ey - es + es * (0.62 + l[0]), k = s * l[1];
    c.beginPath(); c.moveTo(ex - es, ey - es * 1.2); c.lineTo(ex + es, ey - es * 1.2); c.lineTo(ex + es, ia + k); c.lineTo(ex - es, ia - k); c.closePath(); fill(c, F.lila); c.beginPath(); c.moveTo(ex - es, ia - k); c.lineTo(ex + es, ia + k); line(c, lw * 1.25);
    c.restore(); auge(); line(c, lw * 0.75); wimp(ey - es * 0.38, mood === "sad" ? 0.35 : 1);
  }
  // Brauen: eine hochgezogen
  if (mood !== "happy") for (const s of [-1, 1]) { const ex = fx + s * gap, b = -0.31 - (mood === "" && s > 0 ? 0.075 : 0), q = mood === "sad" ? s * 0.09 : mood === "angry" ? -s * 0.1 : 0; c.beginPath(); c.moveTo(ex - 0.16, b - q + (mood === "" ? 0.03 : 0)); c.quadraticCurveTo(ex, b - (mood === "angry" ? 0 : 0.07), ex + 0.16, b + q + (mood === "" ? 0.03 : 0)); line(c, lw * 1.15, F.band); }
  // Mund
  const my = 0.5;
  if (mood === "happy") {
    c.beginPath(); c.moveTo(fx - 0.29, my - 0.08); c.quadraticCurveTo(fx, my + 0.02, fx + 0.31, my - 0.1); c.quadraticCurveTo(fx + 0.26, my + 0.3, fx, my + 0.3); c.quadraticCurveTo(fx - 0.24, my + 0.28, fx - 0.29, my - 0.08); c.closePath(); fill(c, "#6d1232");
    c.save(); c.clip(); c.beginPath(); c.ellipse(fx + 0.02, my + 0.31, 0.17, 0.12, 0, 0, TAU); fill(c, "#ff7d9c"); c.beginPath(); c.moveTo(fx - 0.3, my - 0.1); c.quadraticCurveTo(fx, my, fx + 0.32, my - 0.12); line(c, 0.13, "#fff"); c.restore();
    c.beginPath(); c.moveTo(fx - 0.29, my - 0.08); c.quadraticCurveTo(fx, my + 0.02, fx + 0.31, my - 0.1); c.quadraticCurveTo(fx + 0.26, my + 0.3, fx, my + 0.3); c.quadraticCurveTo(fx - 0.24, my + 0.28, fx - 0.29, my - 0.08); c.closePath(); line(c, lw * 1.0);
  } else if (mood === "sad") {
    c.beginPath(); c.moveTo(fx - 0.17, my + 0.13); c.quadraticCurveTo(fx - 0.02, my - 0.06, fx + 0.15, my + 0.1); c.quadraticCurveTo(fx, my + 0.2, fx - 0.17, my + 0.13); c.closePath(); fill(c, F.lippe); line(c, lw * 0.8);
    const k = (t * 0.5) % 1; c.beginPath(); const tx = fx - gap - 0.13, ty = ey + 0.42 + k * 0.14; c.moveTo(tx, ty - 0.13); c.quadraticCurveTo(tx + 0.14, ty + 0.07, tx, ty + 0.1); c.quadraticCurveTo(tx - 0.14, ty + 0.07, tx, ty - 0.13); c.closePath(); fill(c, F.honig); line(c, lw * 0.6);
  } else if (mood === "angry") {
    c.beginPath(); c.moveTo(fx - 0.2, my + 0.1); c.quadraticCurveTo(fx - 0.08, my - 0.12, fx + 0.02, my - 0.03); c.quadraticCurveTo(fx + 0.12, my - 0.12, fx + 0.24, my + 0.06); c.quadraticCurveTo(fx + 0.02, my + 0.18, fx - 0.2, my + 0.1); c.closePath(); fill(c, F.lippe); line(c, lw * 0.85); c.beginPath(); c.moveTo(fx - 0.2, my + 0.1); c.quadraticCurveTo(fx, my + 0.02, fx + 0.24, my + 0.06); line(c, lw * 0.6);
  } else {
    // Kussmund mit schiefem Lächeln
    c.beginPath(); c.moveTo(fx - 0.16, my + 0.02); c.quadraticCurveTo(fx - 0.03, my - 0.1, fx + 0.05, my - 0.03); c.quadraticCurveTo(fx + 0.12, my - 0.12, fx + 0.29, my - 0.12); c.quadraticCurveTo(fx + 0.2, my + 0.17, fx + 0.02, my + 0.16); c.quadraticCurveTo(fx - 0.1, my + 0.14, fx - 0.16, my + 0.02); c.closePath(); fill(c, F.lippe); line(c, lw * 0.8);
    c.beginPath(); c.moveTo(fx - 0.16, my + 0.02); c.quadraticCurveTo(fx + 0.08, my + 0.08, fx + 0.29, my - 0.12); line(c, lw * 0.65);
  }
  if (!klein && mood !== "sad") { hex(c, fx + 0.4, 0.55, 0.035); fill(c, INK); }   // Schönheitsfleck, natürlich sechseckig
}
