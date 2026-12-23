// Graf Schlürf: Vampir mit Riesentomate als Hut und Kringel-Strohhalm im Mund. Reine Canvas-2D-Zeichnung, keine Abhängigkeiten.
// drawKopf(ctx, x, y, r, o)  o = { dir, mood: "" | happy | sad | angry, blink, t }
// Zusätzlich für Animationen (alle freiwillig): voll (Tomate 0 leer .. 1 prall), schluck (Schluckklumpen im Halm 0..1),
// backe (0..1), gold (0..1 Meistertomate), halm ("" | troete | weg), troete (0..1), hut {x,y,a} (Tomate fliegt), augen ("weit")
export const INK = "#0a1230", TAU = Math.PI * 2;
export const COL = { haut: "#d8caf0", haar: "#2c1c4d", tomate: "#ff4b2e", blatt: "#39b54a", halm: "#ff3b3b", saft: "#ff5a2c" };

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16), k = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
  return `rgb(${k(n >> 16 & 255)},${k(n >> 8 & 255)},${k(n & 255)})`;
}
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const ink = (c, w) => { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
const lerp = (a, b, k) => a + (b - a) * k;
/** Pfad in r-Einheiten, vorne = +x */
function P(c, r, cmds) {
  c.beginPath();
  for (const [k, ...v] of cmds) { const p = v.map(n => n * r); if (k === "M") c.moveTo(...p); else if (k === "L") c.lineTo(...p); else if (k === "Q") c.quadraticCurveTo(...p); else if (k === "C") c.bezierCurveTo(...p); else c.closePath(); }
}
/** weißer Sticker-Rand nur außerhalb des Kopfes */
function rand(c, r, lw, build) { c.save(); c.beginPath(); c.rect(-r * 4, -r * 4, r * 8, r * 8); c.arc(0, 0, r, 0, TAU); c.clip("evenodd"); build(); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); c.restore(); }
const glanz = (c, x, y, s, a = 0.8, d = -0.6) => { c.beginPath(); c.ellipse(x, y, s, s * 0.5, d, 0, TAU); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); };

// ---------- Halm: Punktefolge zeichnen (Kopf und Super benutzen dieselbe Funktion) ----------
export function bez(a, b, c, d, n = 14) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return o; }
export function bogen(x, y, r, a0, a1, n = 26) { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; }
export function laenge(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; }
export function punkt(p, s) { for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= d || i === p.length - 1) { const k = d ? Math.min(1, s / d) : 0; return [lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k), Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])]; } s -= d; } return [0, 0, 0]; }
const zug = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
/** teile: Teilstücke, später gezeichnete liegen oben (Kringel). w Breite, lw Kontur, st Streifenlänge, lauf Versatz */
export function halm(c, teile, w, lw, { st = w * 0.75, lauf = 0, weiss = true, rot = COL.halm, glas = "#fff", nurRand = false } = {}) {
  c.save(); c.lineJoin = "round"; c.lineCap = "butt";
  if (weiss) for (const t of teile) { zug(c, t); c.lineWidth = w + lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); }
  if (nurRand) { c.restore(); return; }
  let von = 0;
  teile.forEach((t, i) => {
    if (i) { const v = teile[i - 1].slice(-3, -1); t = v.concat(t); von -= laenge(v.concat([t[2]])); }   // Naht überlappen
    c.lineCap = "butt"; zug(c, t); c.lineWidth = w + lw * 2; c.strokeStyle = INK; c.stroke();
    zug(c, t); c.lineWidth = w; c.strokeStyle = glas; c.stroke();
    c.setLineDash([st, st]); c.lineDashOffset = von - lauf; c.strokeStyle = rot; c.stroke(); c.setLineDash([]);
    von += laenge(t);
    // Schatten unten, Licht oben: rund statt flach
    c.save(); c.globalAlpha = 0.16; c.translate(0, w * 0.26); zug(c, t); c.lineWidth = w * 0.42; c.strokeStyle = INK; c.stroke(); c.restore();
    c.save(); c.globalAlpha = 0.75; c.translate(-w * 0.12, -w * 0.2); zug(c, t); c.lineWidth = w * 0.16; c.strokeStyle = "#fff"; c.stroke(); c.restore();
  });
  c.restore();
}

// ---------- Tomate ----------
export function tomate(c, r, lw, { voll = 1, gold = 0, weiss = true, wackel = 0 } = {}) {
  const f = lerp(0.74, 1, voll), b = r * lerp(0.92, 1, voll), h = r * 0.84 * f, m = r * 0.84 - h;   // leer: sackt zusammen, wird faltig
  const col = gold ? "#ffc61a" : voll < 0.4 ? "#e8553a" : COL.tomate;
  const form = () => { c.beginPath(); c.moveTo(0, m - h * 0.8);
    c.bezierCurveTo(b * 0.38, m - h * 1.16, b * 1.06, m - h * 0.86, b * 1.04, m + h * 0.05); c.bezierCurveTo(b * 1.02, m + h * 0.76, b * 0.5, m + h, 0, m + h);
    c.bezierCurveTo(-b * 0.5, m + h, -b * 1.02, m + h * 0.76, -b * 1.04, m + h * 0.05); c.bezierCurveTo(-b * 1.06, m - h * 0.86, -b * 0.38, m - h * 1.16, 0, m - h * 0.8); c.closePath(); };
  // Kelch: fünf spitze Blätter, die über die Schultern hängen
  const y0 = m - h * 0.84, sp = [[-0.98, 0.3], [-0.42, 0.62], [0.2, 0.66], [0.86, 0.3], [0.34, -0.1], [-0.46, -0.08]], tl = [[-0.5, 0.24], [-0.1, 0.27], [0.36, 0.25], [0.4, 0.02], [-0.06, -0.04], [-0.42, 0.03]];
  const blatt = () => { c.beginPath(); c.moveTo(tl[5][0] * r, y0 + tl[5][1] * r); sp.forEach(([u, v], i) => { const q = tl[i], v2 = v + wackel * 0.03 * (i % 2 ? 1 : -1); c.quadraticCurveTo((u + (tl[(i + 5) % 6][0])) * 0.5 * r, y0 + (tl[(i + 5) % 6][1] - 0.04 + (v2 - tl[(i + 5) % 6][1]) * 0.35) * r, u * r, y0 + v2 * r); c.quadraticCurveTo((u + q[0]) * 0.5 * r, y0 + (q[1] + 0.02 + (v2 - q[1]) * 0.35) * r, q[0] * r, y0 + q[1] * r); }); c.closePath(); };
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  if (weiss) { form(); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); blatt(); c.stroke(); }
  form(); const g = c.createRadialGradient(-b * 0.35, m - h * 0.35, r * 0.08, 0, m, b * 1.2); g.addColorStop(0, shade(col, 0.42)); g.addColorStop(0.35, col); g.addColorStop(1, shade(col, -0.32)); c.fillStyle = g; c.fill();
  c.save(); form(); c.clip();
  c.strokeStyle = shade(col, -0.3); c.lineWidth = lw * 0.6;
  if (voll < 0.4) { for (const k of [-0.25, 0.22]) { c.beginPath(); c.moveTo(k * r, m - h * 0.45); c.quadraticCurveTo(k * r * 1.5, m, k * r * 0.8, m + h * 0.6); c.stroke(); } }
  c.beginPath(); c.ellipse(-b * 0.7, m + h * 0.12, r * 0.12, r * 0.25 * f, 0.3, 0, TAU); c.fillStyle = "rgba(255,255,255,.78)"; c.fill(); circ(c, -b * 0.6, m + h * 0.52, r * 0.055); c.fill();
  c.restore(); form(); ink(c, lw);
  blatt(); c.fillStyle = gold ? "#7ddc4a" : voll < 0.4 ? "#7a9c4a" : COL.blatt; c.fill(); ink(c, lw * 0.75);
  c.beginPath(); c.moveTo(-r * 0.05, m - h * 0.78); c.quadraticCurveTo(-r * 0.02, m - h * 1.05, -r * 0.26, m - h * 1.3); c.lineWidth = lw * 2.3; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 1.1; c.strokeStyle = "#2b8f3c"; c.stroke();
  c.restore();
}

// ---------- Kopf ----------
export function drawKopf(c, x, y, r, o = {}) {
  const dir = o.dir || 1, mood = o.mood || "", t = o.t || 0, lw = Math.max(2, r * 0.085), klein = r < 32;
  const voll = o.voll ?? (mood === "sad" ? 0 : 1), backe = o.backe || 0, form = o.halm || "", weit = o.augen === "weit";
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = "round"; c.lineCap = "round";

  const w = r * 0.15, mx = 0.4, my = 0.43; let H = null;
  if (form === "troete") {
    const k = o.troete ?? 1, L = lerp(0.35, 1.25, k), ex = mx + L, ey = my - 0.2 * k, R = lerp(0.24, 0.12, k);
    H = [bez([mx, my], [mx + L * 0.4, my], [ex - 0.2, ey], [ex, ey]).concat(bogen(ex, ey - R, R, Math.PI / 2, Math.PI / 2 - TAU * lerp(1.0, 0.62, k)))].map(p => p.map(([a, b]) => [a * r, b * r]));
  } else if (form !== "weg") H = teileKopf(mood, t).map(p => p.map(([a, b]) => [a * r, b * r]));
  const HR = () => H && halm(c, H, w * (form === "troete" ? 1.25 : 1), lw * 0.75, { nurRand: true });
  // Ohren: groß, spitz, wippen; bei Trauer hängen sie
  const kipp = (mood === "sad" ? 0.5 : mood === "angry" ? -0.14 : 0) + Math.sin(t * 3) * 0.03 + (o.ohr || 0);
  const ohr = s => {
    c.save(); c.scale(s, 1); c.translate(r * 0.86, r * 0.1); c.rotate(kipp); const k = s > 0 ? (form ? 0.94 : 0.56) : 1;
    const f = () => P(c, r * k, [["M", -0.12, -0.38], ["Q", 0.3, -0.5, 0.74, -0.68], ["Q", 0.7, -0.05, 0.36, 0.2], ["Q", 0.12, 0.36, -0.1, 0.22], ["Z"]]);
    f(); c.lineWidth = lw * 2.8; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = shade(COL.haut, -0.06); c.fill(); ink(c, lw);
    P(c, r * k, [["M", 0.1, -0.24], ["Q", 0.4, -0.36, 0.6, -0.5], ["Q", 0.54, -0.08, 0.28, 0.08], ["Q", 0.14, 0.1, 0.1, -0.24], ["Z"]]); c.fillStyle = "#f59ac0"; c.fill();
    c.restore();
  };
  ohr(-1); HR(); ohr(1);

  // Kugel
  circ(c, 0, 0, r + lw * 1.4); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, r); c.fillStyle = INK; c.fill(); circ(c, 0, 0, r - lw);
  let g = c.createRadialGradient(r * 0.2, -r * 0.1, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, shade(COL.haut, 0.5)); g.addColorStop(0.65, COL.haut); g.addColorStop(1, shade(COL.haut, -0.2)); c.fillStyle = g; c.fill();

  gesicht(c, r, lw, { mood, blink: o.blink, backe, weit, form, zwinker: o.zwinker, klein });

  // Haare: glatt zurück, tiefe Spitze in der Stirn
  const haar = () => P(c, r, [["M", -1.0, 0.1], ["C", -1.12, -0.62, -0.72, -1.1, 0, -1.1], ["C", 0.72, -1.1, 1.1, -0.62, 1.0, 0.0], ["Q", 0.93, -0.3, 0.8, -0.46], ["Q", 0.5, -0.76, 0.14, -0.4], ["Q", -0.32, -0.8, -0.66, -0.44], ["Q", -0.86, -0.22, -0.86, 0.02], ["Q", -0.9, 0.14, -1.0, 0.1], ["Z"]]);
  rand(c, r, lw, haar); haar(); g = c.createLinearGradient(0, -r * 1.1, 0, 0); g.addColorStop(0, shade(COL.haar, 0.2)); g.addColorStop(1, COL.haar); c.fillStyle = g; c.fill(); ink(c, lw);
  if (!klein) for (const [a, b, e, f] of [[-0.72, -0.62, -0.9, -0.3], [0.74, -0.7, 0.9, -0.42]]) { P(c, r, [["M", a, b], ["Q", e, (b + f) / 2 - 0.05, e, f]]); c.lineWidth = lw * 0.6; c.strokeStyle = "#9a7fe0"; c.stroke(); }

  // Tomate
  const hut = o.hut || { x: 0, y: 0, a: 0 };
  c.save(); c.translate(-r * 0.1 + hut.x * r, -r * 1.24 + hut.y * r); c.rotate(-0.14 + hut.a + Math.sin(t * 3) * 0.02);
  const q = 1 + Math.sin(t * 6) * 0.012; c.scale(q, 2 - q); tomate(c, r * 0.6 * (o.prall || 1), lw, { voll, gold: o.gold, wackel: Math.sin(t * 4) }); c.restore();

  // Fliege in Fledermausform (sitzt am Kinn)
  const fl = (o.flug || 0) + Math.sin(t * 5) * 0.05;
  c.save(); c.translate(r * 0.08, r * 1.02);
  for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(-fl); const f = () => P(c, r, [["M", 0.02, -0.07], ["Q", 0.2, -0.13, 0.46, -0.22], ["Q", 0.44, 0.0, 0.5, 0.16], ["Q", 0.4, 0.08, 0.32, 0.15], ["Q", 0.23, 0.05, 0.16, 0.13], ["Q", 0.1, 0.06, 0.02, 0.08], ["Z"]]);
    f(); c.lineWidth = lw * 2.6; c.strokeStyle = "#fff"; c.stroke(); f(); c.fillStyle = "#7b4fe0"; c.fill(); ink(c, lw * 0.85); c.restore(); }
  P(c, r, [["M", -0.1, 0.02], ["L", -0.09, -0.17], ["L", -0.03, -0.11], ["L", 0.03, -0.11], ["L", 0.09, -0.17], ["L", 0.1, 0.02], ["Q", 0, 0.16, -0.1, 0.02], ["Z"]]); c.fillStyle = "#7b4fe0"; c.fill(); ink(c, lw * 0.8);
  c.restore();

  // Halm
  if (form === "troete") { halm(c, H, w * 1.25, lw * 0.8, { lauf: t * r, weiss: false }); lippe(c, r, lw, mx - 0.03, my); }
  else if (H) {
    halm(c, H, w, lw * 0.75, { lauf: t * r * (mood === "sad" ? 0 : 0.7), st: w * 0.95, weiss: false });
    const [ax, ay] = H[0][0]; c.beginPath(); c.ellipse(ax, ay + lw * 0.3, w * 0.85, w * 0.42, -0.1, 0, TAU); c.fillStyle = shade(COL.tomate, -0.62); c.fill();   // Loch in der Tomate
    halm(c, [H[0].slice(0, 5)], w, lw * 0.75, { st: w * 0.95, weiss: false, lauf: t * r * (mood === "sad" ? 0 : 0.7) });
    if (mood === "sad") { const e = H[1].at(-1); c.beginPath(); c.ellipse(e[0], e[1], w * 0.62, w * 0.3, 0.12, 0, TAU); c.fillStyle = "#8d1f2b"; c.fill(); ink(c, lw * 0.75); }
    if (o.schluck != null) { const f = H.flat(), [px, py, a] = punkt(f, laenge(f) * o.schluck); c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.ellipse(0, 0, w * 1.35, w * 1.05, 0, 0, TAU); c.fillStyle = COL.saft; c.fill(); ink(c, lw * 0.75); glanz(c, -w * 0.2, -w * 0.4, w * 0.4); c.restore(); }
    if (mood === "" || mood === "angry" || backe) lippe(c, r, lw, mx, my); else if (mood === "happy") ende(c, r, lw, H[1].at(-1), w, 0.1);
  }
  c.restore();
}
/** Halm in r-Einheiten: aus der Tomate nach oben, vorne ein Kringel, in den Mundwinkel */
function teileKopf(mood, t) {
  const w = Math.sin(t * 3) * 0.015, z = mood === "happy" ? [0.5, 0.42] : [0.4, 0.43];
  if (mood === "sad") {   // schlapp, rutscht aus dem Mund
    return [bez([0.12, -1.42], [0.2, -1.95], [0.62, -1.9], [0.84, -1.62]).concat(bogen(1.05, -1.0, 0.25, -Math.PI * 0.75, Math.PI * 0.6)), bogen(1.05, -1.0, 0.25, Math.PI * 0.6, Math.PI * 2).concat(bez([1.3, -1.0], [1.42, -0.3], [1.3, 0.3], [1.22, 0.86]))];
  }
  const cx = 1.0 + w, cy = -1.28, R = 0.27;
  return [bez([0.12, -1.5], [0.18, -2.0], [0.62, -1.78], [cx, cy - R]).concat(bogen(cx, cy, R, -Math.PI / 2, Math.PI * 0.8)),
    bogen(cx, cy, R, Math.PI * 0.8, Math.PI * 2).concat(mood === "angry" ? [...bez([cx + R, cy], [cx + R + 0.06, -0.6], [1.42, -0.2], [1.2, 0.1], 8), ...bez([1.2, 0.1], [1.34, 0.36], [0.9, 0.5], z, 8)] : bez([cx + R, cy], [cx + R + 0.24, -0.3], [1.3, 0.56], z))];
}
const ende = (c, r, lw, [x, y], w, q) => { c.beginPath(); c.ellipse(x, y, r * q * 0.5, w * 0.62, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); ink(c, lw * 0.75); };
function lippe(c, r, lw, mx, my) { c.beginPath(); c.ellipse(mx * r, my * r, r * 0.08, r * 0.145, 0.05, 0, TAU); c.fillStyle = "#c985c9"; c.fill(); ink(c, lw * 0.75); }

function gesicht(c, r, lw, { mood, blink, backe, weit, form, zwinker, klein }) {
  const fx = 0.14 * r, ey = 0.0, es = r * 0.25, gap = r * 0.29;
  // Wangen
  c.fillStyle = "#ff7fae"; c.globalAlpha = 0.5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(fx + s * r * 0.5, r * 0.33, r * (0.13 + backe * 0.08), r * (0.1 + backe * 0.08), 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  if (backe) for (const s of [-1, 1]) { c.beginPath(); c.arc(fx + s * r * 0.46, r * 0.38, r * 0.2 * backe + r * 0.04, s > 0 ? -0.9 : Math.PI - 0.9, s > 0 ? 1.5 : Math.PI + 0.9 + 0.2); c.lineWidth = lw * 0.6; c.strokeStyle = shade(COL.haut, -0.45); c.stroke(); }
  // Augen
  for (const s of [-1, 1]) {
    const ex = fx + s * gap;
    if (mood === "happy" || blink || (zwinker && s > 0)) { c.beginPath(); if (mood === "happy" || zwinker) c.arc(ex, ey + es * 0.4, es * 0.72, Math.PI * 1.08, Math.PI * 1.92); else { c.moveTo(ex - es * 0.75, ey + es * 0.1); c.quadraticCurveTo(ex, ey + es * 0.5, ex + es * 0.75, ey + es * 0.1); } ink(c, lw); continue; }
    const auge = () => { c.beginPath(); c.ellipse(ex, ey, es * 0.86, es * (weit ? 1.16 : 1), 0, 0, TAU); };
    auge(); c.fillStyle = "#fff"; c.fill(); c.save(); auge(); c.clip();
    const px = ex + es * (weit ? 0.12 : 0.28), py = ey + es * (mood === "sad" ? 0.24 : 0.14);
    circ(c, px, py, es * (weit ? 0.36 : 0.52)); c.fillStyle = INK; c.fill();
    c.beginPath(); c.arc(px, py + es * 0.06, es * 0.36, 0.25, Math.PI - 0.25); c.lineWidth = es * 0.16; c.strokeStyle = "#8a5cf0"; if (!klein && !weit) c.stroke();
    circ(c, px - es * 0.17, py - es * 0.2, es * 0.17); c.fillStyle = "#fff"; c.fill(); if (mood === "sad") { circ(c, px + es * 0.18, py + es * 0.2, es * 0.1); c.fill(); }
    // Lider: genießerisch halb zu; schräg bei Wut und Trauer
    const lid = weit ? 0 : mood === "angry" ? 0.36 : mood === "sad" ? 0.3 : 0.34, n = mood === "angry" ? s * -0.42 : mood === "sad" ? s * 0.4 : 0;
    if (lid) { const ly = ey - es + es * 2 * lid; c.beginPath(); c.moveTo(ex - es, ey - es * 1.3); c.lineTo(ex + es, ey - es * 1.3); c.lineTo(ex + es, ly + n * es); c.lineTo(ex - es, ly - n * es); c.closePath(); c.fillStyle = "#a98be0"; c.fill(); ink(c, lw * 0.95); }
    c.restore(); auge(); ink(c, lw * 0.65);
    // zwei Wimpern außen
    if (!weit && !klein) { P(c, 1, [["M", ex + s * es * 0.78, ey - es * 0.42], ["L", ex + s * es * 1.14, ey - es * 0.66]]); ink(c, lw * 0.75); }
  }
  // Brauen: geschwungen, Spitze außen
  const h = weit ? -0.52 : mood === "happy" ? -0.4 : -0.33;
  for (const s of [-1, 1]) { const n = mood === "angry" ? 0.13 : mood === "sad" ? -0.11 : mood === "happy" || weit ? -0.05 : -0.005;
    c.save(); c.translate(fx + s * gap, r * h); c.scale(s, 1); P(c, r, [["M", -0.2, n + 0.03], ["Q", 0.06, -n * 0.6 - 0.12, 0.27, -n - 0.05], ["Q", 0.06, -n * 0.6 - 0.0, -0.19, n + 0.1], ["Z"]]); c.fillStyle = COL.haar; c.fill(); c.lineWidth = lw * 0.5; c.strokeStyle = COL.haar; c.stroke(); c.restore(); }
  // Mund
  const zahn = (x, y, s = 1) => { P(c, r, [["M", x - 0.062 * s, y], ["L", x + 0.062 * s, y], ["Q", x + 0.05 * s, y + 0.1 * s, x, y + 0.17 * s], ["Q", x - 0.05 * s, y + 0.1 * s, x - 0.062 * s, y], ["Z"]]); c.fillStyle = "#fff"; c.fill(); ink(c, lw * 0.5); };
  if (form === "troete") return;
  if (backe) { c.beginPath(); c.moveTo(0.22 * r, 0.43 * r); c.lineTo(0.34 * r, 0.43 * r); ink(c, lw); return; }
  if (mood === "happy") {
    P(c, r, [["M", -0.24, 0.32], ["Q", 0.14, 0.42, 0.52, 0.32], ["Q", 0.5, 0.8, 0.14, 0.8], ["Q", -0.22, 0.8, -0.24, 0.32], ["Z"]]); c.fillStyle = "#5c1a4a"; c.fill();
    c.save(); c.clip(); c.beginPath(); c.ellipse(0.12 * r, 0.8 * r, 0.24 * r, 0.17 * r, 0, 0, TAU); c.fillStyle = "#ff7fae"; c.fill(); c.restore();
    P(c, r, [["M", -0.24, 0.32], ["Q", 0.14, 0.42, 0.52, 0.32], ["Q", 0.5, 0.8, 0.14, 0.8], ["Q", -0.22, 0.8, -0.24, 0.32], ["Z"]]); ink(c, lw * 0.85);
    zahn(-0.06, 0.375, 1.15); zahn(0.25, 0.38, 1.15);
  } else if (mood === "sad") {
    P(c, r, [["M", -0.08, 0.62], ["Q", 0.02, 0.45, 0.14, 0.5], ["Q", 0.27, 0.45, 0.38, 0.61]]); ink(c, lw); zahn(0.03, 0.5, 0.95); zahn(0.26, 0.5, 0.95);
  } else if (mood === "angry") {
    P(c, r, [["M", -0.24, 0.42], ["Q", 0.1, 0.32, 0.4, 0.38], ["L", 0.4, 0.66], ["Q", 0.1, 0.58, -0.2, 0.72], ["Z"]]); c.fillStyle = "#5c1a4a"; c.fill(); ink(c, lw * 0.85); zahn(-0.1, 0.4, 1.3); zahn(0.2, 0.375, 1.3);
  } else {
    P(c, r, [["M", -0.17, 0.36], ["Q", -0.02, 0.56, 0.34, 0.45]]); ink(c, lw); P(c, r, [["M", -0.22, 0.38], ["Q", -0.18, 0.34, -0.12, 0.35]]); ink(c, lw * 0.75); zahn(0.02, 0.475, 1.1);
  }
}

// Meister-Animation (Schleife 2,4 s) und Tor-Reaktion (1,6 s): k = 0..1 -> Zusatzwerte für drawKopf
export const MEISTER = [
  { mood: "", schluck: 0.45, voll: 0.8 },
  { mood: "", backe: 1, augen: "weit", voll: 0, schluck: 0.93 },
  { mood: "", backe: 0.6, voll: 1, prall: 1.22, schluck: 0.12, ohr: -0.2, blink: true },
  { mood: "happy", gold: 1, prall: 1.08, zwinker: true, flug: 0.3 },
];
export const TOR = [
  { augen: "weit", ohr: -0.25, flug: 0.2 },
  { mood: "happy", halm: "troete", troete: 0.2, backe: 0.8, hut: { x: 0, y: -0.35, a: 0.2 }, flug: 0.25 },
  { mood: "happy", halm: "troete", troete: 1, backe: 0.4, hut: { x: -0.1, y: -0.8, a: -2.6 }, flug: 0.3, ohr: -0.3 },
  { mood: "happy", hut: { x: 0, y: 0.06, a: -0.12 }, prall: 1.05, flug: 0.3 },
];
