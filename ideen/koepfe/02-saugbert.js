// Saugbert: kugelrunder Staubsauger mit Schlauchnase, der den Rasen samt Tor zu sich heranzieht.
import * as K from "../kit.js";
const { drawBall, INK, TAU, W, ell, shape, inside, lin, rng, mix, box, smooth, shade } = K;
const ROT = "#ee3f2e", ROT2 = "#b3202a", ROT3 = "#ff8a6e", STAUB = "#e8d3ab", STAUB2 = "#c9ac7a", GUMMI = "#262b3f";

// ---------- Schlauch mit Rippen und Düse (überall gleich, Maße in der Einheit des Aufrufers) ----------
const bez = (P, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]; };
function schlauch(c, P, w, L, o = {}) {
  const N = 44, li = [], re = [], mi = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, [x, y] = bez(P, u), [x1, y1] = bez(P, Math.max(0, u - 0.01)), [x2, y2] = bez(P, Math.min(1, u + 0.01)), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
    let b = w * 0.5; for (const q of o.beulen || []) b *= 1 + 0.5 * Math.exp(-((u - q) ** 2) / 0.0042);
    li.push([x + nx * b, y + ny * b]); re.push([x - nx * b, y - ny * b]); mi.push([x, y, nx, ny, b]);
  }
  const form = K.poly(li.concat([...re].reverse())), [ex, ey, nx, ny] = mi[N], a = Math.atan2(-nx, ny);
  const kopf = k => { k.moveTo(-0.05, -0.62); k.lineTo(0.3, -0.62); k.bezierCurveTo(0.5, -0.66, 0.55, -1.3, 0.92, -1.36); k.lineTo(1.12, -1.36); k.lineTo(1.12, 1.36); k.lineTo(0.92, 1.36); k.bezierCurveTo(0.55, 1.3, 0.5, 0.66, 0.3, 0.62); k.lineTo(-0.05, 0.62); k.closePath(); };
  const duese = fn => { c.save(); c.translate(ex, ey); c.rotate(a); const s = w * (o.duese || 1); c.scale(s, s); fn(L / s); c.restore(); };
  if (o.rand) { c.beginPath(); form(c); c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; c.stroke(); duese(q => { c.beginPath(); kopf(c); c.lineWidth = q * 2.9; c.strokeStyle = "#fff"; c.stroke(); }); if (o.nurRand) return; }
  shape(c, ell(P[0][0], P[0][1], w * 0.5), null, INK, L * 1.9);        // runder Anfang, sitzt im Nasenring
  shape(c, form, null, INK, L * 1.9); shape(c, ell(P[0][0], P[0][1], w * 0.5), "#b3bbd0", null); shape(c, form, "#cdd3e2", null);
  inside(c, form, () => {
    c.lineCap = "butt"; c.beginPath(); mi.forEach(([x, y, a1, b1, b], i) => { const s = b1 > 0 ? 1 : -1; c[i ? "lineTo" : "moveTo"](x + a1 * b * 0.55 * s, y + b1 * b * 0.55 * s); }); c.lineWidth = w * 0.42; c.strokeStyle = "#98a1ba"; c.stroke();
    c.beginPath(); mi.forEach(([x, y, a1, b1, b], i) => { const s = b1 > 0 ? -1 : 1; c[i ? "lineTo" : "moveTo"](x + a1 * b * 0.5 * s, y + b1 * b * 0.5 * s); }); c.lineWidth = w * 0.24; c.strokeStyle = "#fff"; c.stroke();
    const n = o.rippen || 11; c.lineWidth = L * 0.62; c.strokeStyle = "#4a536e"; c.beginPath(); for (let i = 1; i < n; i++) { const [x, y, a1, b1, b] = mi[Math.round(i * N / n)]; c.moveTo(x + a1 * b * 1.1, y + b1 * b * 1.1); c.lineTo(x - a1 * b * 1.1, y - b1 * b * 1.1); } c.stroke();
  });
  duese(q => {
    shape(c, kopf, "#414863", null);
    inside(c, kopf, () => { c.fillStyle = "#6d7694"; c.beginPath(); c.moveTo(0, -0.45); c.lineTo(0.35, -0.45); c.quadraticCurveTo(0.62, -0.6, 0.86, -1.2); c.lineTo(0.7, -0.3); c.lineTo(0, -0.18); c.fill(); c.fillStyle = ROT; c.fillRect(0.0, -1, 0.2, 2); c.fillStyle = "#11162c"; c.fillRect(0.94, -2, 0.4, 4); });
    shape(c, kopf, null, INK, q); if (o.maul) { shape(c, ell(1.1, 0, 0.36, 1.4), "#59627f", INK, q); shape(c, ell(1.13, 0, 0.25, 1.17), "#0a0e20", INK, q * 0.7); return; } c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(1.12, i * 0.3); c.lineTo(1.32, i * 0.31); } c.lineWidth = q * 0.8; c.strokeStyle = INK; c.stroke();
  });
  return { x: ex, y: ey, a };
}
const wolke = (c, x, y, s, L, a = 1) => { c.save(); c.globalAlpha *= a; const p = k => { for (const [dx, dy, r] of [[-0.55, 0.12, 0.42], [0, -0.18, 0.55], [0.58, 0.1, 0.44], [0.05, 0.26, 0.5]]) { k.moveTo(x + (dx + r) * s, y + dy * s); k.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } }; c.beginPath(); p(c); c.lineWidth = L * 1.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = STAUB; c.fill(); c.fillStyle = "#fff3d8"; c.beginPath(); c.arc(x - 0.1 * s, y - 0.3 * s, 0.28 * s, 0, TAU); c.fill(); c.restore(); };
const socke = (c, x, y, s, rot, L) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const p = k => { k.moveTo(-0.2, -0.1); k.lineTo(0.2, -0.1); k.lineTo(0.2, 0.55); k.quadraticCurveTo(0.24, 0.68, 0.5, 0.74); k.quadraticCurveTo(0.68, 0.84, 0.56, 1.02); k.quadraticCurveTo(0.3, 1.14, 0, 1.04); k.quadraticCurveTo(-0.2, 0.94, -0.2, 0.62); k.closePath(); }; c.beginPath(); p(c); c.lineWidth = L / s * 2.8; c.strokeStyle = "#fff"; c.stroke(); shape(c, p, "#ffd84a", null); inside(c, p, () => { c.fillStyle = "#2fb0c9"; for (const y0 of [0.02, 0.28, 0.54]) c.fillRect(-0.4, y0, 0.8, 0.13); c.beginPath(); c.arc(0.58, 0.92, 0.2, 0, TAU); c.fill(); }); shape(c, p, null, INK, L / s); c.restore(); };

// ---------- Figur (Einheit = Radius, Blick nach rechts) ----------
function figur(c, mood, t, L, stecker) {
  const froh = mood === "happy", trau = mood === "sad", saugt = mood === "saugt", zorn = mood === "angry", prall = zorn || saugt;
  const at = Math.sin(t * 2.2), bw = saugt ? 1.13 + Math.sin(t * 14) * 0.015 : zorn ? 1.09 : trau ? 1.05 : froh ? 0.97 : 1, bh = saugt ? 1.02 : trau ? 0.9 : froh ? 1.05 : 1, by = 1 - bh;
  const leib = ell(0, by, 1 * bw, bh), rad = s => ell(s * (bw + 0.02), by + 0.02, 0.2, 0.36, s * 0.1);
  const S = froh ? [[0.2, 0.46], [0.95, 0.8], [1.3, 0.0], [0.98 + at * 0.05, -0.86]] : trau ? [[0.2, 0.46], [0.62, 0.34], [0.12, 0.98], [0.5, 0.88]] : zorn ? [[0.2, 0.46], [0.45, 0.32], [0.66, 0.5], [0.98, 0.4]] : saugt ? [[0.1, 0.27], [0.6, 0.3], [0.7, 0.4], [0.9, 0.5]] : [[0.2, 0.46], [0.72, 0.18], [1.04, 0.36], [0.94 + at * 0.05, 0.84]], SW = 0.3;
  const so = { rand: true, rippen: froh ? 12 : trau ? 9 : 10 };
  // Henkel oben
  const he = k => { k.moveTo(-0.46, by - bh * 0.86); k.bezierCurveTo(-0.44, by - bh - 0.32, 0.4, by - bh - 0.34, 0.46, by - bh * 0.86); };
  // kurzes Kabel mit Stecker, der nirgends steckt (nur wenn der Kopf groß genug ist)
  const px = -1.16, py = 0.84, ka = k => { k.moveTo(-0.6, by + 0.7); k.quadraticCurveTo(-0.85, 1.0, px, py); };
  const st = () => { c.save(); c.translate(px, py); c.rotate(-2.75 + (froh ? 0.4 : trau ? -0.7 : 0) + at * 0.08); };
  const stp = k => { k.roundRect(-0.02, -0.15, 0.27, 0.3, 0.07); };
  // weißer Rand um alles
  c.strokeStyle = "#fff"; c.lineWidth = L * 2.9; for (const p of [leib, rad(-1), rad(1)]) { c.beginPath(); p(c); c.stroke(); }
  c.beginPath(); he(c); c.lineWidth = 0.17 + L * 2.9; c.stroke(); if (stecker) { c.beginPath(); ka(c); c.lineWidth = 0.07 + L * 2.9; c.stroke(); st(); c.beginPath(); stp(c); c.rect(0.25, -0.1, 0.15, 0.2); c.lineWidth = L * 2.9; c.stroke(); c.restore(); }
  if (!saugt) schlauch(c, S, SW, L, { ...so, nurRand: true });
  if (froh) for (let i = 0; i < 3; i++) { const q = (t * 0.8 + i / 3) % 1, y = -1.62 - q * 0.5; c.save(); c.globalAlpha *= 1 - q * 0.7; c.beginPath(); c.ellipse(1.0 - q * 0.12, y, 0.2 + q * 0.26, 0.08 + q * 0.09, -0.06, 0, TAU); c.lineWidth = 0.09 + L * 1.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.09; c.strokeStyle = "#ffe9bf"; c.stroke(); c.restore(); }
  if (prall) for (const [x, y, s, k] of [[-0.98, -0.8, 0.25, 0], [1.02, -0.8, 0.25, 2], [1.14, -1.18, 0.13, 3], [-1.08, -1.2, 0.14, 1]]) wolke(c, x * (1 + 0.04 * Math.sin(t * 6 + k)), y + by, s * (1 + 0.1 * Math.sin(t * 7 + k * 2)), L * 0.7);
  if (stecker) { c.beginPath(); ka(c); c.lineWidth = 0.07 + L * 1.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.075; c.strokeStyle = "#6d7694"; c.stroke();
  st(); c.fillStyle = "#e9edf6"; for (const y of [-0.1, 0.05]) shape(c, box(0.22, y, 0.17, 0.055, 0.02), "#ffd23f", INK, L * 0.55); shape(c, stp, "#444c68", INK, L * 0.8); c.restore(); }
  // Henkel: Chrom
  c.beginPath(); he(c); c.lineWidth = 0.17 + L * 1.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.17; c.strokeStyle = "#aab4cc"; c.stroke(); c.lineWidth = 0.06; c.strokeStyle = "#fff"; c.stroke();
  // Rollen als Ohren
  for (const s of [-1, 1]) {
    shape(c, rad(s), GUMMI, INK, L); shape(c, ell(s * (bw + 0.09), by + 0.02, 0.075, 0.16, s * 0.1), "#dfe5f0", null);
  }
  // Gehäuse
  const g = c.createRadialGradient(-0.35, by - 0.45, 0.08, 0, by, 1.12); g.addColorStop(0, ROT3); g.addColorStop(0.35, "#fb5640"); g.addColorStop(0.72, ROT); g.addColorStop(1, ROT2);
  shape(c, leib, g, null);
  inside(c, leib, () => {
    // Stoßleiste unten, Chromstreifen über der Stirn
    c.fillStyle = "#8d1524"; c.beginPath(); c.ellipse(0, by + bh * 1.28, bw * 1.15, bh * 0.55, 0, 0, TAU); c.fill();
    const y0 = by - bh * 0.5; for (const [w, col] of [[0.27, INK], [0.18, "#b7c1d6"], [0.07, "#fff"]]) { c.beginPath(); c.moveTo(-1.3, y0 + 0.24); c.quadraticCurveTo(0.1, y0 - 0.3, 1.3, y0 + 0.24); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    c.save(); c.globalAlpha *= 0.55; c.strokeStyle = "#4f5a78"; c.lineWidth = 0.035; c.beginPath(); c.moveTo(-1.3, y0 + 0.31); c.quadraticCurveTo(0.1, y0 - 0.23, 1.3, y0 + 0.31); c.stroke(); c.restore();
    // Glanzlicht
    c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-0.55, by - bh * 0.62, 0.2, 0.09, -0.75, 0, TAU); c.fill(); c.beginPath(); c.arc(-0.78, by - 0.32, 0.055, 0, TAU); c.fill();
  });
  shape(c, leib, null, INK, L);
  // roter Knopf oben auf dem Chrom
  shape(c, ell(0.1, by - bh * 0.62, 0.12, 0.1), saugt || zorn ? "#ffe14d" : "#7ee06a", INK, L * 0.7);
  // ---- Gesicht ----
  const fx = 0.08, ey = (trau ? -0.04 : saugt ? -0.24 : -0.1) + by * 0.4, my = saugt ? 0.7 : 0.66;
  if (saugt) for (const s of [-1, 1]) { const x = s * 0.82 + 0.03, w = 1 + Math.sin(t * 14) * 0.02, q = c.createRadialGradient(x - 0.14, 0.12, 0.04, x, 0.32, 0.5); q.addColorStop(0, "#ffb49c"); q.addColorStop(0.35, "#ff6a4f"); q.addColorStop(1, "#d92f2a"); shape(c, ell(x, 0.32, 0.45 * w, 0.42 * w), q, INK, L); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(x - 0.17, 0.12, 0.11, 0.06, -0.6, 0, TAU); c.fill(); }
  else if (prall) for (const [x, s] of [[-0.66, -1], [0.86, 1]]) { c.beginPath(); c.arc(x, 0.34, 0.33, s < 0 ? 0.35 : Math.PI * 1.75, s < 0 ? Math.PI * 1.3 : Math.PI * 2.65); c.lineWidth = L * 0.8; c.strokeStyle = INK; c.stroke(); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.ellipse(x - 0.1, 0.2, 0.1, 0.055, -0.5, 0, TAU); c.fill(); }
  else { c.fillStyle = "rgba(255,190,150,.5)"; for (const x of [-0.5, 0.72]) { c.beginPath(); c.ellipse(x, 0.32, 0.15, 0.1, 0, 0, TAU); c.fill(); } }
  for (const s of [-1, 1]) {
    const x = fx + s * 0.305, rx = saugt ? 0.31 : 0.29, ry = saugt ? 0.37 : trau ? 0.32 : 0.36, au = ell(x, ey, rx, ry);
    if (froh) { shape(c, k => { k.moveTo(x - 0.25, ey + 0.14); k.quadraticCurveTo(x, ey - 0.4, x + 0.25, ey + 0.14); }, null, INK, L * 1.25); continue; }
    shape(c, au, "#fff", INK, L * 0.8);
    inside(c, au, () => {
      const pr = saugt ? 0.12 : 0.175, qx = x + (saugt ? 0.09 : trau ? 0.03 : 0.07), qy = ey + (trau ? 0.09 : saugt ? 0.06 : zorn ? 0.05 : 0.03);
      c.fillStyle = INK; c.beginPath(); c.ellipse(qx, qy, pr, pr * 1.15, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(qx - pr * 0.32, qy - pr * 0.42, pr * 0.36, 0, TAU); c.fill();
      const lid = saugt ? null : zorn ? (s < 0 ? [0.36, 0.05] : [0.05, 0.36]) : trau ? (s < 0 ? [0.0, 0.24] : [0.24, 0.0]) : [0.25, 0.25];
      if (lid) { c.beginPath(); c.moveTo(x - 0.35, ey - 0.45); c.lineTo(x + 0.35, ey - 0.45); c.lineTo(x + 0.35, ey - lid[1]); c.lineTo(x - 0.35, ey - lid[0]); c.closePath(); c.fillStyle = "#d42f2a"; c.fill(); c.lineWidth = L * 0.85; c.strokeStyle = INK; c.stroke(); }
    });
  }
  // Mund, unter der Schlauchnase nach links versetzt
  const mx = froh ? -0.18 : -0.24; c.strokeStyle = INK; c.lineWidth = L;
  if (froh) { const m = k => { k.moveTo(mx - 0.36, my - 0.2); k.quadraticCurveTo(mx, my - 0.04, mx + 0.42, my - 0.12); k.quadraticCurveTo(mx + 0.32, my + 0.27, mx + 0.02, my + 0.26); k.quadraticCurveTo(mx - 0.3, my + 0.22, mx - 0.36, my - 0.2); }; shape(c, m, "#6d0f24", null); inside(c, m, () => { c.fillStyle = "#ff8f8f"; c.beginPath(); c.ellipse(mx + 0.04, my + 0.25, 0.2, 0.13, 0, 0, TAU); c.fill(); }); shape(c, m, null, INK, L * 0.9); }
  else if (trau) { c.beginPath(); c.moveTo(mx - 0.2, my + 0.08); c.quadraticCurveTo(mx - 0.02, my - 0.12, mx + 0.16, my + 0.06); c.stroke(); }
  else if (zorn) { shape(c, box(mx - 0.22, my - 0.08, 0.5, 0.2, 0.07), "#fff", INK, L * 0.85); c.beginPath(); for (const q of [-0.05, 0.11]) { c.moveTo(mx + q, my - 0.07); c.lineTo(mx + q, my + 0.11); } c.lineWidth = L * 0.5; c.stroke(); }
  else if (saugt) {
    // zusammengepresster Mund, Grashalme aus beiden Mundwinkeln
    for (const [x, a, h] of [[-0.27, 1.25, 0.36], [-0.26, 0.7, 0.42], [-0.23, 0.15, 0.34]]) { c.save(); c.translate(x, my + 0.02); c.rotate(a); shape(c, k => { k.moveTo(-0.1, 0); k.quadraticCurveTo(-0.11, h * 0.6, 0.03, h); k.quadraticCurveTo(0.13, h * 0.5, 0.1, 0); }, "#8df07a", INK, L * 0.6); c.restore(); }
    c.beginPath(); c.moveTo(-0.22, my + 0.03); c.quadraticCurveTo(-0.1, my - 0.09, 0.05, my); c.quadraticCurveTo(0.2, my + 0.08, 0.32, my - 0.01); c.lineWidth = L * 1.25; c.strokeStyle = INK; c.stroke();
  } else { c.beginPath(); c.moveTo(mx - 0.26, my - 0.1); c.quadraticCurveTo(mx - 0.02, my + 0.18, mx + 0.32, my - 0.02); c.stroke(); shape(c, k => { k.moveTo(mx - 0.02, my + 0.06); k.lineTo(mx + 0.22, my + 0.04); k.quadraticCurveTo(mx + 0.26, my + 0.25, mx + 0.12, my + 0.25); k.quadraticCurveTo(mx, my + 0.25, mx - 0.02, my + 0.06); }, "#ff8f8f", INK, L * 0.7); }
  // Schlauch: Ansatzring, Rohr, Düse
  shape(c, ell(S[0][0], S[0][1], 0.31, 0.3), "#dfe5f0", INK, L * 0.85);
  if (!saugt) {
    schlauch(c, S, SW, L, { rippen: so.rippen }); if (trau) socke(c, 0.92, 0.82, 0.4, -1.05, L * 0.8);
  }
  if (trau) shape(c, k => { k.moveTo(-0.24, 0.24); k.quadraticCurveTo(-0.08, 0.5, -0.24, 0.53); k.quadraticCurveTo(-0.4, 0.5, -0.24, 0.24); }, "#8fe0ff", INK, L * 0.65);
}
let alpha0 = 1;
const malen = (c, x, y, r, dir, mood, t) => { const L = Math.max(2, r * 0.085) / r; c.save(); c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round"; figur(c, mood, t, L, r > 100); c.restore(); };

// ---------- Superbild ----------
// Eigene Nahaufnahme in Bildpunkten 1920 × 1080 über dem fertigen Spielbild (Anzeige bleibt darüber)
const BP = W / 1920, nah = (c, fn) => { c.save(); c.translate(0, 720 - 1080 * BP); c.scale(BP, BP); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const HZ = 372, SX = 238, SY = 728, SR = 148, DX = 672, DY = 772, NX = 948, TOR = 1130, RAND = 1545, VORN = 978;   // Rasenkante, Saugbert, Düsenmund, Gegnerin, Tor, Teppichende, Vorderkante
/** ruhige, dunkle Tribüne: drei Reihen Köpfe und Schultern, davor die Bande */
const raenge = (c, t) => {
  c.fillStyle = lin(c, 0, HZ, [[0, "#0b1338"], [1, "#1b2a66"]]); c.fillRect(0, 0, 1920, HZ);
  const r = rng(77);
  for (let q = 0; q < 4; q++) { const y = 66 + q * 84, s = 27 + q * 2; for (let x = (q % 2) * 40 - 20; x < 1960; x += 80) { const dx = r(-6, 6), h = Math.max(0, Math.sin(t * 5 + x)) * 7, an = c.globalAlpha, f = ["#26387f", "#2d4a94", "#5a3f63", "#23648a", "#31407a"][Math.floor(r(0, 5))], haut = ["#a87f72", "#7d5a58", "#5c4350", "#c09a86"][Math.floor(r(0, 4))]; c.globalAlpha = an;
    shape(c, K.box(x + dx - s * 1.05, y + s * 0.8 - h, s * 2.1, 110, s * 0.8), f, "#0d1538", 5); shape(c, ell(x + dx, y - h, s * 0.8), haut, "#0d1538", 5); inside(c, ell(x + dx, y - h, s * 0.8), () => { c.fillStyle = "#1c1f45"; c.fillRect(x + dx - s, y - h - s, s * 2, s * 0.75); }); } }
  c.fillStyle = lin(c, 0, HZ, [[0, "rgba(9,14,48,.88)"], [0.6, "rgba(9,14,48,.62)"], [1, "rgba(9,14,48,.42)"]]); c.fillRect(0, 0, 1920, HZ);
  c.fillStyle = INK; c.fillRect(0, HZ - 70, 1920, 78); c.fillStyle = lin(c, HZ - 62, HZ, [[0, "#2546b0"], [1, "#182f80"]]); c.fillRect(0, HZ - 62, 1920, 58);
  for (let i = 0; i < 9; i++) shape(c, K.star(90 + i * 218, HZ - 32, 19, 8), i % 2 ? "#ffd23f" : "#ff6a4d", null);
};
const rohr = (c, x1, y1, x2, y2, w, dunkel = 0) => { const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l * w * 0.22, ny = (x2 - x1) / l * w * 0.22, s = (dx, dy, q, col) => { c.beginPath(); c.moveTo(x1 + dx, y1 + dy); c.lineTo(x2 + dx, y2 + dy); c.lineWidth = q; c.strokeStyle = col; c.stroke(); }; s(0, 0, w + 12, INK); s(0, 0, w, shade("#eef3fb", -dunkel)); s(-nx, -ny, w * 0.3, "rgba(20,30,70,.22)"); s(nx, ny, w * 0.28, "#fff"); };
const netz = (c, a, b, d, e, n, m, col, w = 3) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); const p = (u, v) => [mix(mix(a[0], b[0], u), mix(e[0], d[0], u), v), mix(mix(a[1], b[1], u), mix(e[1], d[1], u), v)]; for (let i = -m; i <= n; i++) for (const s of [0, 1]) { const u0 = i / n, u1 = (i + m) / n, f = u => (s ? 1 - u : u); let v0 = 0, v1 = 1, q0 = u0, q1 = u1; if (q0 < 0) { v0 = -q0 / (q1 - q0); q0 = 0; } if (q1 > 1) { v1 = (1 - u0) / (u1 - u0); q1 = 1; } if (v1 <= v0) continue; c.moveTo(...p(f(q0), v0)); c.lineTo(...p(f(q1), v1)); } c.stroke(); };
const BO = 972;
/** Falten: zur Düse hin immer enger und höher; staerke = Hüllkurve, falte = 0..1, vorn und hinten dieselbe Phase */
const staerke = x => { const k = K.clamp((x - DX) / (RAND - DX), 0, 1); return 112 * (1 - k) ** 1.9 * smooth((x - DX + 40) / 90) + 13; };
const falte = (x, t) => 0.5 + 0.5 * Math.cos(TAU * (10.4 * Math.log(1 + Math.max(0, x - DX + 34) / 130) + t * 1.1) / 1.15);
const hoehe = (x, t) => staerke(x) * falte(x, t);
const eng = x => smooth((x - DX + 20) / 330);
const vorn = (x, t) => [x, mix(DY + 62, VORN, eng(x)) - hoehe(x, t)];
const hint = (x, t) => { const k = eng(x); return [mix(x, 960 + (x - 960) * 0.84, k), mix(DY - 14, HZ + 26 + staerke(x), k) - hoehe(x, t)]; };   // Oberkante bleibt unter der Bande
const quer = (x, k, t) => { const a = vorn(x, t), b = hint(x, t); return [mix(a[0], b[0], k), mix(a[1], b[1], k)]; };   // k 0 vorn … 1 hinten
const pfad = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); };
const persp = (x, y) => 960 + (x - 960) * (1 - 0.17 * (BO - y) / (BO - HZ));
function dielen(c) {
  const x0 = 500; c.save(); c.beginPath(); const r = rng(31); c.moveTo(persp(x0, HZ), HZ); for (let i = 0; i <= 26; i++) { const y = HZ + i * 28; c.lineTo(persp(x0, y) + r(-9, 9), y); } c.lineTo(2000, 1100); c.lineTo(2000, HZ); c.closePath(); c.clip();
  for (let i = 0; i < 17; i++) { const a = x0 - 100 + i * 104, b = a + 104; K.poly([[persp(a, HZ), HZ], [persp(b, HZ), HZ], [persp(b, 1100), 1100], [persp(a, 1100), 1100]])((c.beginPath(), c)); c.fillStyle = ["#d79a5b", "#cb8c4e", "#dda566"][(i * 7) % 3]; c.fill(); c.lineWidth = 5; c.strokeStyle = "rgba(84,42,18,.7)"; c.stroke();
    for (const q of [r(400, 640), r(700, 1040)]) { c.beginPath(); c.moveTo(persp(a, q), q); c.lineTo(persp(b, q), q); c.lineWidth = 5; c.stroke(); c.fillStyle = "rgba(70,34,14,.7)"; for (const u of [0.25, 0.75]) for (const e of [-12, 13]) { c.beginPath(); c.arc(persp(a + 104 * u, q + e), q + e, 3.6, 0, TAU); c.fill(); } }
    c.strokeStyle = "rgba(120,66,28,.35)"; c.lineWidth = 3; for (const u of [0.3, 0.62]) { const q = r(420, 960); c.beginPath(); c.moveTo(persp(a + 104 * u, q), q); c.quadraticCurveTo(persp(a + 104 * u + 8, q + 40), q + 40, persp(a + 104 * u, q + 95), q + 95); c.stroke(); } }
  c.fillStyle = lin(c, HZ, HZ + 90, [[0, "rgba(40,14,20,.6)"], [1, "rgba(40,14,20,0)"]]); c.fillRect(0, HZ, 1920, 90);
  c.fillStyle = lin(c, 860, 1080, [[0, "rgba(40,14,20,0)"], [1, "rgba(40,14,20,.4)"]]); c.fillRect(0, 860, 1920, 220);
  c.restore();
  // Abrisskante des liegengebliebenen Rasens
  const q = rng(31); q(); const kante = []; for (let i = 0; i <= 26; i++) { const y = HZ + i * 28; kante.push([persp(x0, y) + (i % 2 ? 14 : -11) + q(-6, 6), y]); }
  pfad(c, kante.map(([x, y]) => [x + 9, y + 5])); c.lineWidth = 24; c.strokeStyle = "rgba(50,20,10,.45)"; c.stroke(); pfad(c, kante); c.lineWidth = 21; c.strokeStyle = INK; c.stroke(); c.lineWidth = 9; c.strokeStyle = "#7be58b"; c.stroke();
}
function teppich(c, t) {
  // Schatten auf den Dielen
  const P = []; for (let x = DX - 18; x <= RAND; x += 4) P.push(x);
  c.fillStyle = "rgba(50,18,10,.4)"; pfad(c, P.map(x => [x + 10, mix(DY + 60, VORN + 40, eng(x))]).concat([[hint(RAND, t)[0] + 40, HZ + 24]], [...P].reverse().map(x => hint(x, t)))); c.fill();
  // Vorderkante: Filzrücken
  pfad(c, P.map(x => vorn(x, t)).concat([...P].reverse().map(x => [x, mix(DY + 52, VORN + 22, eng(x)) - hoehe(x, t) * 0.55]))); c.closePath(); c.fillStyle = "#8a5a34"; c.fill(); c.lineWidth = 14; c.strokeStyle = INK; c.stroke();
  // Umriss, dann Fläche in schmalen Streifen, hell und dunkel nach Neigung
  pfad(c, P.map(x => vorn(x, t)).concat([...P].reverse().map(x => hint(x, t)))); c.closePath(); c.lineWidth = 16; c.strokeStyle = INK; c.stroke();
  let u = t * 90; const ST = 3;
  for (let x = DX - 18; x < RAND; x += ST) {
    const h0 = hoehe(x, t), h1 = hoehe(x + ST, t), n = (h1 - h0) / ST; u += Math.hypot(1, n) * ST * 1;
    const a = vorn(x, t), b = vorn(x + ST + 0.8, t), d = hint(x + ST + 0.8, t), e = hint(x, t), g = K.clamp(n * 0.15, -0.34, 0.26) - 0.16 * (1 - falte(x, t)) * smooth((1100 - x) / 260);
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.closePath(); c.fillStyle = shade(u % 380 < 190 ? "#35c263" : "#27a552", g); c.fill();
  }
  c.save(); c.globalAlpha = 0.9; c.strokeStyle = "#fff"; c.lineWidth = 7;
  pfad(c, P.filter(x => x > 1300).map(x => quer(x, 0.95, t))); c.stroke();
  c.restore();
  // Faltenkämme nachziehen: Licht auf dem Kamm, Schatten im Tal
  for (let x = DX; x < RAND - 20; x += 2) { const a = hoehe(x - 2, t), b = hoehe(x, t), d = hoehe(x + 2, t), n = smooth(staerke(x) / 60); if (b > a && b >= d) { pfad(c, [0, 0.33, 0.66, 1].map(k => quer(x, k, t))); c.lineWidth = 4 + 6 * n; c.strokeStyle = `rgba(200,255,175,${0.25 + 0.55 * n})`; c.stroke(); } if (b < a && b <= d && staerke(x) > 22) { pfad(c, [0, 0.33, 0.66, 1].map(k => quer(x, k, t))); c.lineWidth = 4 + 5 * n; c.strokeStyle = `rgba(4,48,40,${0.25 + 0.6 * n})`; c.stroke(); } }
  // Grashalme an der Abrisskante rechts
  const r = rng(8); for (let i = 0; i < 17; i++) { const [x, y] = quer(RAND, i / 16, t), s = mix(32, 18, i / 16); shape(c, k => { k.moveTo(x - 4, y - s * 0.5); k.lineTo(x + s * r(0.8, 1.3), y - s * 0.1 + r(-4, 4)); k.lineTo(x - 4, y + s * 0.5); }, "#35c263", INK, 6); }
}
/** Tempostrich: läuft nach rechts dünn aus */
const tempo = (c, x, y, l, w) => { const p = k => { k.moveTo(x, y - w / 2); k.quadraticCurveTo(x + l * 0.6, y - w * 0.45, x + l, y); k.quadraticCurveTo(x + l * 0.6, y + w * 0.45, x, y + w / 2); k.quadraticCurveTo(x - w, y, x, y - w / 2); }; shape(c, p, K.linX(c, x, x + l, [[0, "rgba(255,255,255,.95)"], [1, "rgba(255,248,225,.25)"]]), null); };
const ente = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = "round"; const w = 8 / s; shape(c, k => { k.moveTo(-1, -0.2); k.quadraticCurveTo(-0.5, 0.05, -0.1, -0.15); k.lineTo(0.9, -0.1); k.quadraticCurveTo(0.9, 0.7, 0, 0.7); k.quadraticCurveTo(-0.95, 0.7, -1, -0.2); }, "#ffd23f", INK, w); shape(c, ell(0.45, -0.5, 0.48), "#ffe063", INK, w); shape(c, k => { k.moveTo(0.85, -0.6); k.lineTo(1.35, -0.42); k.lineTo(0.85, -0.26); k.closePath(); }, "#ff7a1f", INK, w * 0.8); c.fillStyle = INK; c.beginPath(); c.arc(0.58, -0.62, 0.1, 0, TAU); c.fill(); c.restore(); };

/** Punkt auf dem Teppich, der die Falten nur halb mitmacht: darauf steht das Tor */
const auf = (x, k, t) => { const [a, b] = quer(x, k, t); return [a, b + hoehe(x, t) - staerke(x) * 0.62]; };
function szene(c, t) {
  raenge(c, t);
  // Rasenrest, auf dem Saugbert steht
  c.fillStyle = lin(c, HZ, 1080, [[0, "#1f8f4c"], [0.35, "#33b862"], [1, "#2aa355"]]); c.fillRect(0, HZ, 1920, 720); c.fillStyle = "rgba(0,70,45,.15)"; for (const [a, b] of [[0, 90], [610, 820]]) c.fillRect(0, HZ + a, 700, b - a); K.glow(c, 240, 800, 480, "214,255,150", 0.4, 0.5);
  c.strokeStyle = "rgba(255,255,255,.72)"; c.lineWidth = 8; c.beginPath(); c.moveTo(0, HZ + 44); c.lineTo(620, HZ + 44); c.stroke();
  dielen(c);
  // alter Platz: heller Abdruck und gestricheltes Tor, weit weg vom jetzigen
  const gx = 1662, gb = 214, gh = 430, e = 40, f = 58;
  shape(c, K.poly([[gx - 8, BO + 10], [gx + gb + 10, BO + 10], [gx + gb - e, BO - f], [gx - e, BO - f]]), "#ffe6b8", null);
  c.save(); c.lineCap = "butt"; c.setLineDash([27, 17]); for (const [w, col] of [[20, "rgba(70,30,14,.7)"], [11, "#fff"]]) { c.lineWidth = w; c.strokeStyle = col; for (const q of [[[gx, BO], [gx, BO - gh], [gx + gb, BO - gh], [gx + gb, BO], [gx, BO]], [[gx, BO - gh], [gx - e, BO - gh - f], [gx + gb - e, BO - gh - f], [gx + gb, BO - gh]]]) { pfad(c, q); c.stroke(); } } c.restore();
  // Schleifspuren
  for (const [y, h] of [[BO - 62, 20], [BO + 2, 28]]) { shape(c, K.poly([[gx, y - h / 2], [RAND - 90, y - h * 0.7], [RAND - 90, y + h * 0.7], [gx, y + h / 2]]), "#ffe3b0", null); c.strokeStyle = "rgba(110,52,20,.55)"; c.lineWidth = 4; c.beginPath(); for (const q of [-0.6, 0.1, 0.6]) { c.moveTo(gx, y + q * h * 0.7); c.lineTo(RAND - 90, y + q * h); } c.stroke(); }
  teppich(c, t);
  const wb = Math.sin(t * 20) * 9; for (const [y, l, w] of [[470, 150, 14], [560, 230, 20], [660, 160, 14], [760, 250, 20], [850, 120, 13]]) tempo(c, RAND + 24 - (972 - y) * 0.16 + wb, y, l, w);
  // ---- Tor: steht auf den Falten, kippt nach links ----
  const B = 312, H = 452, k = -92 + Math.sin(t * 9) * 8, u = [auf(TOR, 0.16, t), auf(TOR + B, 0.16, t), auf(TOR + B, 0.42, t), auf(TOR, 0.42, t)];
  u[1][1] = u[0][1] + 34; u[2][1] = u[3][1] + 28; const o = u.map(([x, y], i) => [x + k, y - (i > 1 ? H * 0.9 : H)]), [ul, ur, uhr, uhl] = u, [ol, or, ohr, ohl] = o;
  shape(c, K.poly([[ul[0] - 10, ul[1] + 14], [ur[0] + 6, ur[1] + 16], [ur[0] + 84, ur[1] - 60], [uhr[0] + 60, uhr[1] - 40], uhl]), "rgba(2,34,34,.5)", null);
  shape(c, K.poly([ol, or, ur, ul]), "rgba(6,38,58,.72)", null); shape(c, K.poly([ol, or, ohr, ohl]), "rgba(6,38,58,.55)", null);
  netz(c, ohl, ohr, uhr, uhl, 6, 4, "rgba(255,255,255,.28)", 3); netz(c, ol, or, ohr, ohl, 7, 2, "rgba(255,255,255,.85)", 4);
  rohr(c, ...uhl, ...ohl, 11, 0.12); rohr(c, ...ohr, ...uhr, 11, 0.12); rohr(c, ...ohl, ...ohr, 13, 0.08); rohr(c, ...uhr, ...uhl, 8, 0.12); rohr(c, ...ur, ...uhr, 9, 0.1); rohr(c, ...ul, ...uhl, 9, 0.1);
  netz(c, ol, or, ur, ul, 6, 5, "#ffffff", 4.5);
  rohr(c, ...ol, ...ohl, 14, 0.04); rohr(c, ...or, ...ohr, 14, 0.04); rohr(c, ...ul, ...ur, 10, 0.06);
  pfad(c, [ul, ol, or, ur]); c.lineWidth = 48; c.strokeStyle = INK; c.stroke(); rohr(c, ...or, ...ur, 25); rohr(c, ...ol, ...ul, 25); rohr(c, ...ol, ...or, 27); 
  for (const [[x, y], q] of [[ul, 27], [ur, 30], [[ur[0] + 40, ur[1] + 6], 20]]) wolke(c, x + Math.sin(t * 6) * 4, y + 8, q, 6);
  // Staub und Fundstücke unter dem Rasen
  for (const [x, y, q] of [[1590, 900, 24], [1636, 1000, 30], [1560, 1000, 46], [1584, 420, 24]]) wolke(c, x + Math.sin(t * 5 + x) * 5, y, q, 7);
  socke(c, 1858, 1000, 58, 1.3, 7); ente(c, 1722, 1016, 44);
  // ---- Ball: aus Saugberts Schuss im Bogen auf das nahe Tor ----
  const an = K.clamp(t, 0, 1), bahn = q => [mix(330, 905, q), mix(600, 520, q) - Math.sin(q * Math.PI * 0.84) * 170], [bx, by] = bahn(an);
  const N = 40, li = [], re = []; for (let i = 0; i <= N; i++) { const q = mix(0.1, an, i / N), [x, y] = bahn(q), [a, b] = bahn(q + 0.01), l = Math.hypot(a - x, b - y) || 1, w = 21 * i / N; li.push([x - (b - y) / l * w, y + (a - x) / l * w]); re.unshift([x + (b - y) / l * w, y - (a - x) / l * w]); }
  shape(c, K.poly(li.concat(re)), K.linX(c, 360, bx, [[0, "rgba(255,240,150,0)"], [0.35, "rgba(255,240,150,.75)"], [1, "#fff6c0"]]), null);
  drawBall(c, "klassik", bx, by, 55, t * 5, 1, null, { t });
  // ---- Gegnerin: rutscht auf einer Falte mit und kippt nach hinten ----
  const nr = 112, nx = NX, ny = VORN - 190 - hoehe(NX, t) * 0.5 + Math.sin(t * 9) * 5;
  c.fillStyle = "rgba(0,30,30,.4)"; c.beginPath(); c.ellipse(nx - 6, ny + nr * 1.52, 92, 15, -0.06, 0, TAU); c.fill();
  c.save(); c.translate(nx, ny + nr * 1.2); c.rotate(0.42); c.translate(-nx, -ny - nr * 1.2);
  K.drawHead(c, "nala", nx, ny, nr, { dir: -1, look: Math.PI + 0.5, mood: "sad", t }); K.drawWornShoe(c, undefined, nx - 14, ny + nr * 1.18, nr * 0.38, -1, "#22d3ee", -0.12, t); c.restore();
  // Rutschstriche vor und hinter dem Schuh
  for (const [dx, dy, l] of [[74, 118, 74], [92, 142, 104], [64, 166, 70]]) tempo(c, nx + dx, ny + dy, l, 12);
  // ---- Saugbert mit prallen Backen, Schlauch wächst aus dem Nasenring ----
  c.fillStyle = "rgba(0,40,30,.4)"; c.beginPath(); c.ellipse(SX, 962, 150, 20, 0, 0, TAU); c.fill();
  malen(c, SX, SY, SR, 1, "saugt", t); K.drawWornShoe(c, undefined, SX + 4, SY + SR * 1.27, SR * 0.38, 1, "#ff6b1a", 0, t);
  const rx = SX + 0.1 * SR, ry = SY + 0.27 * SR;
  schlauch(c, [[rx + 4, ry + 2], [rx + 110, ry + 34], [rx + 180, DY + 14], [DX - 92, DY]], 60, 11, { rand: true, rippen: 12, duese: 1.34, maul: true, beulen: [1 - (t * 0.8 + 0.42) % 1, 1 - (t * 0.8 + 0.92) % 1] });
  shape(c, ell(rx + 2, ry + 3, 55, 54), "#dfe5f0", INK, 11);
  schlauch(c, [[rx + 4, ry + 2], [rx + 110, ry + 34], [rx + 180, DY + 14], [DX - 92, DY]], 60, 11, { rippen: 12, duese: 1.34, maul: true, beulen: [1 - (t * 0.8 + 0.42) % 1, 1 - (t * 0.8 + 0.92) % 1] });
  // der Rasen verschwindet im Maul: Teppich noch einmal über die Lippe, links vom Maul abgeschnitten
  inside(c, q => { q.ellipse(DX, DY, 19, 92, 0, Math.PI / 2, Math.PI * 1.5); q.lineTo(DX + 150, DY - 340); q.lineTo(DX + 150, DY + 190); q.closePath(); }, () => teppich(c, t));
  // Sog: Halme fliegen ins Maul
  for (let i = 0; i < 6; i++) { const q = (t * 0.9 + i * 0.41) % 1, a = -1.62 + (i * 0.42) % 0.62, d = mix(290, 130, q * q); c.save(); c.translate(DX + Math.cos(a) * d, DY - 40 + Math.sin(a) * d); c.rotate(i + q * 7); shape(c, z => { z.moveTo(-23, 5); z.quadraticCurveTo(0, -26, 27, 3); z.quadraticCurveTo(0, 12, -23, 5); }, i % 2 ? "#c4ffb0" : "#6fe886", INK, 7); c.restore(); }
}

export default {
  name: "Saugbert", satz: "Frisst Krümel, Socken und Teppiche. Satt war er noch nie.",
  char: { skin: ROT, hair: GUMMI, acc: "#ff6a4d" },
  stil: {
    back(c) { alpha0 = c.globalAlpha; c.globalAlpha = 0; },                         // eigenes Gehäuse statt des runden Kopfs
    face: { eye: "shades", brow: "none", blush: false, mouth() {} },
    front(c, ch, x, y, r, dir, lw, o) { c.globalAlpha = alpha0; malen(c, x, y, r, dir, o.mood || (o.effort ? "angry" : ""), o.t || 0); },
  },
  superName: "Tor, komm her", superSatz: "Saugt den Rasen ein, bis das andere Tor direkt vor ihm steht. Nach vier Sekunden ist er voll.", superFarbe: "#ff6a4d",
  superbild: {
    zeit: 1, arena: "stadion", chars: ["idee", "nala"],
    lage: () => ({ p: [{ x: 400, dir: 1 }, { x: 900, dir: -1 }], b: { x: 700, y: 500 } }),   // verdeckt, die Szene zeichnet alles selbst
    ganzvorn(c, s) { nah(c, () => szene(c, s.t)); },
  },
};
