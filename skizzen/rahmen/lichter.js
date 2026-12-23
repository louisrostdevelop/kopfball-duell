// Rahmen "Lichter": Winter, Tannengrün mit Schnee, Lichterkette und Schleife. Einheit = Avatar-Radius, Mitte 0/0.
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const PI = Math.PI, cos = Math.cos, sin = Math.sin;
const G = ["#0f5a3c", "#1c8450", "#3bb568"], LAMPEN = ["#ffd23f", "#ff4d5e", "#3fc8ff", "#ff8a2b"];
const V = (idee, fn) => ({ idee, draw(c, f, x, y, r, t, lw, L) { c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(c, t ?? 0, lw / r, L, r < 24); c.restore(); } });
const strich = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Weißer Rand und Kontur für eine Gruppe von Pfaden, danach werden sie gefüllt */
function sticker(c, pfade, lw) { for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) pfade.forEach(p => { p(c); strich(c, lw * w, col); }); }
/** Tannenzweig als gezackte Zunge */
const zweig = (x, y, rot, len, w, n = 4) => c => {
  const p = (u, v) => [x + cos(rot) * u - sin(rot) * v, y + sin(rot) * u + cos(rot) * v], z = [];
  for (let i = 0; i < n; i++) { const u = i / n, b = w * (1 - u * 0.65); z.push([(u + 0.1) * len, b * 0.55], [(u + 0.02) * len + len * 0.2, b]); }
  c.beginPath(); c.moveTo(...p(0, 0)); z.forEach(([u, v]) => c.lineTo(...p(u, v))); c.lineTo(...p(len, 0)); z.reverse().forEach(([u, v]) => c.lineTo(...p(u, -v))); c.closePath();
};
/** Lämpchen: h = Helligkeit 0..1; Glühen als weicher Hof */
function lampe(c, x, y, rot, s, col, h, lw) {
  if (h > 0.05) { const g = c.createRadialGradient(x, y, s * 0.5, x, y, s * 3.1); g.addColorStop(0, col); g.addColorStop(1, col + "00"); c.globalAlpha = h * 0.95; c.fillStyle = g; circ(c, x, y, s * 3.1); c.fill(); c.globalAlpha = 1; }
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.roundRect(-s * 0.45, -s * 1.25, s * 0.9, s * 0.8, s * 0.2); c.fillStyle = "#1d3557"; c.fill(); strich(c, lw * 0.6, INK);
  c.beginPath(); c.moveTo(0, s * 1.35); c.bezierCurveTo(-s * 1.35, s * 0.4, -s * 0.95, -s * 0.8, 0, -s * 0.8); c.bezierCurveTo(s * 0.95, -s * 0.8, s * 1.35, s * 0.4, 0, s * 1.35);
  c.fillStyle = col; c.fill(); c.globalAlpha = 0.2 * (1 - h); c.fillStyle = "#5a1050"; c.fill(); c.globalAlpha = h * 0.8; c.fillStyle = "#fffbe0"; circ(c, 0, 0.1 * s, s * 0.6); c.fill(); c.globalAlpha = 1;
  c.beginPath(); c.moveTo(0, s * 1.35); c.bezierCurveTo(-s * 1.35, s * 0.4, -s * 0.95, -s * 0.8, 0, -s * 0.8); c.bezierCurveTo(s * 0.95, -s * 0.8, s * 1.35, s * 0.4, 0, s * 1.35); strich(c, lw * 0.7, INK);
  c.restore(); c.fillStyle = "#fff"; circ(c, x - s * 0.32, y - s * 0.3, s * 0.2); c.fill();
}
/** ruhiges Nacheinander: eine weiche Welle läuft in 4 s einmal durch alle n Lämpchen, zwei Wellenberge */
const glimm = (t, k, n) => 0.12 + 0.88 * Math.pow((1 + cos((t / 4 - k / n) * TAU * 1 + (k % 2) * PI)) / 2, 2);
function schleife(c, x, y, s, rot, wehen, lw) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const band = d => k => { k.beginPath(); k.moveTo(0, 0); k.quadraticCurveTo(d * s * 0.5, s * 0.35, d * s * (0.72 + wehen * d), s * 1.05); k.lineTo(d * s * (0.98 + wehen * d), s * 0.72); k.lineTo(d * s * (1.28 + wehen * d), s * 0.72); k.quadraticCurveTo(d * s * 0.9, s * 0.1, 0, -s * 0.1); k.closePath(); };
  const oese = d => k => { k.beginPath(); k.moveTo(0, 0); k.bezierCurveTo(d * s * 0.4, -s * 0.85, d * s * 1.45, -s * 0.95, d * s * 1.35, -s * 0.15); k.bezierCurveTo(d * s * 1.4, s * 0.6, d * s * 0.5, s * 0.5, 0, 0); k.closePath(); };
  const knoten = k => { k.beginPath(); k.roundRect(-s * 0.27, -s * 0.3, s * 0.54, s * 0.58, s * 0.2); };
  sticker(c, [band(-1), band(1), oese(-1), oese(1), knoten], lw);
  for (const d of [-1, 1]) { band(d)(c); c.fillStyle = "#b8142f"; c.fill(); strich(c, lw * 0.8, INK); }
  for (const d of [-1, 1]) {
    oese(d)(c); const g = c.createLinearGradient(0, -s * 0.8, 0, s * 0.5); g.addColorStop(0, "#ff5468"); g.addColorStop(1, "#d81e3c"); c.fillStyle = g; c.fill(); strich(c, lw * 0.8, INK);
    c.beginPath(); c.moveTo(d * s * 0.35, -s * 0.12); c.quadraticCurveTo(d * s * 0.8, -s * 0.36, d * s * 1.02, -s * 0.1); c.quadraticCurveTo(d * s * 0.8, s * 0.2, d * s * 0.35, -s * 0.12); c.fillStyle = "#8f0d25"; c.fill();
  }
  knoten(c); c.fillStyle = "#ff5468"; c.fill(); strich(c, lw * 0.8, INK); c.fillStyle = "#ffc2c8"; c.beginPath(); c.ellipse(-s * 0.08, -s * 0.13, s * 0.1, s * 0.06, 0, 0, TAU); c.fill();
  c.restore();
}
/** Schneehaube auf dem Bogen von a0 bis a1: außen glatt und bauchig, innen in Tropfen */
const haube = (a0, a1, R, d, n) => c => {
  const w = a1 - a0, P = (a, r) => [cos(a) * r, sin(a) * r]; c.beginPath(); c.moveTo(...P(a0, R - d * 0.35));
  c.quadraticCurveTo(...P(a0 + 0.01, R + d * 0.25), ...P(a0 + w * 0.14, R + d * 0.3)); for (let i = 1; i <= 8; i++) c.lineTo(...P(a0 + w * (0.14 + 0.72 * i / 8), R + d * 0.38)); c.quadraticCurveTo(...P(a1 - 0.01, R + d * 0.25), ...P(a1, R - d * 0.35));
  for (let i = 0; i < n; i++) { const b = a1 - w * i / n, e = a1 - w * (i + 1) / n, tief = d * (0.75 + 0.5 * ((i * 7 + 2) % 3) / 2); c.bezierCurveTo(...P(b - w / n * 0.05, R - tief * 1.25), ...P(e + w / n * 0.05, R - tief * 1.25), ...P(e, R - d * 0.35)); }
  c.closePath();
};
function schnee(c, pfad, lw) {
  pfad(c); c.fillStyle = "#b9dcf6"; c.fill(); strich(c, lw * 0.8, INK);
  c.save(); pfad(c); c.clip(); c.translate(-0.015, -0.04); pfad(c); c.fillStyle = "#fff"; c.fill(); c.restore(); pfad(c); strich(c, lw * 0.8, INK);
}
/** Kabel als Welle um den Ring */
function kabel(c, R, amp, n, lw, a0 = 0, a1 = TAU) { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = a0 + (a1 - a0) * i / 90, r = R + amp * cos(a * n); c.lineTo(cos(a) * r, sin(a) * r); } strich(c, lw * 0.75, "#08281f"); }

const A = V("Dicker Tannenkranz, Schneehauben, Schleife; ein Klumpen Schnee rutscht ab", (c, t, lw, L, klein) => {
  if (L === "back") {
    const n = klein ? 16 : 20, reihe = (R, len, w, dreh, off) => Array.from({ length: n }, (_, k) => { const a = (k + off) * TAU / n; return zweig(cos(a) * R, sin(a) * R, a + dreh, len, w, 3); });
    const au = reihe(1.18, 0.33, 0.14, 0.62, 0), mi = reihe(1.11, 0.3, 0.11, 0.95, 0.5), li = reihe(1.06, 0.27, 0.08, 0.45, 0.2), ring = k => circ(k, 0, 0, 1.24);
    sticker(c, [ring, ...au], lw); ring(c); c.fillStyle = G[0]; c.fill();
    au.forEach(p => { p(c); c.fillStyle = G[0]; c.fill(); }); mi.forEach(p => { p(c); c.fillStyle = G[1]; c.fill(); }); if (!klein) li.forEach(p => { p(c); c.fillStyle = G[2]; c.fill(); });
    [[-3.05, -2.3, 4], [-2.12, -1.0, 5], [-0.82, -0.12, 4]].forEach(([a, b, m]) => schnee(c, haube(a, b, 1.4, 0.21, m), lw));
    if (!klein) for (const [a, s] of [[0.62, 0.1], [2.5, 0.11], [2.0, 0.075]]) schnee(c, k => { k.beginPath(); k.ellipse(cos(a) * 1.36, sin(a) * 1.36 - 0.07, s * 1.35, s * 0.72, 0, 0, TAU); }, lw);
    circ(c, 0, 0, 1); strich(c, lw, INK);
    kabel(c, 1.17, 0.045, 5, lw);
    const m = klein ? 6 : 10; for (let k = 0; k < m; k++) { const a = (k + 0.5) * TAU / m, r = 1.17 + (k % 2 ? -0.03 : 0.05); if (Math.abs(a - PI / 2) < 0.2) continue; lampe(c, cos(a) * r, sin(a) * r, a - PI / 2, klein ? 0.12 : 0.088, LAMPEN[k % 4], glimm(t, k, m), lw); }
    return;
  }
  const u = (t % 4) / 1.1; // Schneeklumpen rutscht rechts vom Kranz
  if (u > 0.02 && u < 1 && !klein) { const x = 1.36 + u * 0.05, y = -0.1 + u * u * 0.72; c.globalAlpha = Math.min(1, (1 - u) * 4); for (const [dx, dy, s] of [[0, 0, 0.05], [0.05, -0.12 * u - 0.03, 0.028], [-0.05, -0.18 * u - 0.03, 0.022]]) { circ(c, x + dx, y + dy, s); strich(c, lw * 0.8, INK); c.fillStyle = "#fff"; c.fill(); } c.globalAlpha = 1; }
  schleife(c, 0, 1.24, 0.25, sin(t * 1.6) * 0.03, sin(t * 1.6) * 0.06, lw);
});

function rotkehlchen(c, x, y, s, t, lw) {
  const p = t % 3, hopp = p < 0.35 ? sin(p / 0.35 * PI) : 0, neig = sin(t * 0.9) > 0.2 ? -0.16 : 0.1, zu = t % 2.3 > 2.15;
  c.save(); c.translate(x, y - hopp * 0.06); c.scale(s, s); lw /= s; c.rotate(0.12);
  c.beginPath(); c.moveTo(-0.3, 0.85); c.lineTo(-0.3, 1.2); c.moveTo(0.22, 0.85); c.lineTo(0.22, 1.2); strich(c, lw * 1.1, INK);
  const schwanz = k => { k.beginPath(); k.moveTo(0.6, 0.1); k.lineTo(1.5, 0.42 - hopp * 0.5); k.lineTo(1.32, 0.85 - hopp * 0.5); k.lineTo(0.5, 0.65); k.closePath(); }, leib = k => { k.beginPath(); k.ellipse(0, 0.1, 0.98, 0.92, 0, 0, TAU); };
  sticker(c, [schwanz, leib], lw); schwanz(c); c.fillStyle = "#6b4630"; c.fill(); strich(c, lw * 0.7, INK); leib(c); c.fillStyle = "#96653f"; c.fill();
  c.save(); leib(c); c.clip(); c.fillStyle = "#fff4e2"; c.beginPath(); c.ellipse(-0.3, 0.75, 0.85, 0.6, 0, 0, TAU); c.fill(); c.fillStyle = "#ff6b2b"; c.beginPath(); c.ellipse(-0.55, 0.1, 0.72, 0.62, neig, 0, TAU); c.fill(); c.restore();
  c.beginPath(); c.ellipse(0.42, 0.2, 0.42, 0.3, 0.5 - hopp * 0.9, 0, TAU); c.fillStyle = "#6b4630"; c.fill(); strich(c, lw * 0.6, INK);
  c.save(); c.rotate(neig); c.beginPath(); c.moveTo(-0.88, -0.22); c.lineTo(-1.34, -0.02); c.lineTo(-0.88, 0.12); c.closePath(); c.fillStyle = "#ffc83a"; c.fill(); strich(c, lw * 0.7, INK);
  if (zu) { c.beginPath(); c.arc(-0.42, -0.3, 0.17, 0.2, PI - 0.2); strich(c, lw * 0.9, INK); } else { circ(c, -0.42, -0.28, 0.2); c.fillStyle = INK; c.fill(); circ(c, -0.49, -0.36, 0.075); c.fillStyle = "#fff"; c.fill(); }
  c.restore(); c.restore();
}
const B = V("Schlanker Zweigring, Tannengrün wächst sichelförmig von der Schleife, oben hüpft ein Rotkehlchen", (c, t, lw, L, klein) => {
  if (L === "back") {
    const mitte = 2.25, n = 11, zw = []; // Sichel unten links
    for (let i = n - 1; i >= 0; i--) for (const d of [-1, 1]) { const u = i / n, a = mitte + d * (0.08 + u * 1.75), q = 1 - u * 0.62; if (klein && i % 2) continue;
      zw.push([zweig(cos(a) * 1.12, sin(a) * 1.12, a + d * 0.9, 0.46 * q, 0.165 * q, 3), 0], [zweig(cos(a) * 1.08, sin(a) * 1.08, a + d * 1.2, 0.4 * q, 0.12 * q, 3), 1 + i % 2]); }
    const ring = k => { circ(k, 0, 0, 1.1); };
    for (const [w, col] of [[0.17 + lw * 3.6, "#fff"], [0.17 + lw * 1.7, INK]]) { ring(c); strich(c, w, col); if (col === INK) continue; zw.forEach(([p]) => { p(c); strich(c, lw * 3.6, "#fff"); }); }
    ring(c); strich(c, 0.17, "#8a5530");
    if (!klein) for (let s = 0; s < 2; s++) { c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, r = 1.1 + 0.055 * sin(a * 9 + s * PI); c.lineTo(cos(a) * r, sin(a) * r); } strich(c, 0.042, s ? "#5b351d" : "#c98a52"); }
    schnee(c, haube(-2.5, -1.2, 1.24, 0.17, 5), lw); schnee(c, haube(-0.55, 0.25, 1.23, 0.15, 3), lw);
    zw.forEach(([p]) => { p(c); strich(c, lw * 1.5, INK); }); zw.forEach(([p, g]) => { p(c); c.fillStyle = G[g]; c.fill(); });
    if (!klein) for (const [a, s] of [[2.98, 0.09], [3.42, 0.075], [1.35, 0.07]]) { c.beginPath(); c.ellipse(cos(a) * 1.3, sin(a) * 1.3 - 0.05, s * 1.5, s * 0.75, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); strich(c, lw * 0.7, INK); }
    const m = klein ? 6 : 10; for (let k = 0; k < m; k++) { const a = 2.75 + (k + 0.3) * 5.4 / m, r = 1.14 + (k % 2 ? 0.05 : -0.03); if (Math.abs(a - TAU + 0.85) < 0.2 || Math.abs(a - TAU - mitte) < 0.3) continue; lampe(c, cos(a) * r, sin(a) * r + 0.03, sin(t * 1.3 + k) * 0.12, klein ? 0.12 : 0.088, LAMPEN[k % 4], glimm(t, k, m), lw); }
    return;
  }
  schleife(c, cos(2.25) * 1.2, sin(2.25) * 1.2, 0.27, 0.35 + sin(t * 1.6) * 0.03, sin(t * 1.6) * 0.06, lw);
  rotkehlchen(c, 0.82, -1.08, 0.19, t, lw);
});

/** Tanne aus zwei Stufen, steht bei y = 0; jede Stufe trägt eine Schneemütze */
function baum(h, w, wieg) {
  return [[0.06, 0.72, 1], [0.44, 1, 0.74]].map(([u0, u1, q]) => { const y0 = -h * u0, y1 = -h * u1, b = w * q, d = wieg * u0, e = wieg * u1; return { y0, y1, b, d, e, p: k => { k.beginPath(); k.moveTo(d - b, y0 - 0.02); k.quadraticCurveTo(e - b * 0.36, y0 * 0.55 + y1 * 0.45, e - 0.018, y1); k.quadraticCurveTo(e, y1 - 0.02, e + 0.018, y1); k.quadraticCurveTo(e + b * 0.36, y0 * 0.55 + y1 * 0.45, d + b, y0 - 0.02); k.quadraticCurveTo(d + b * 0.92, y0 + 0.05, d + b * 0.45, y0 + 0.025); k.quadraticCurveTo(d, y0 + 0.05, d - b * 0.45, y0 + 0.025); k.quadraticCurveTo(d - b * 0.92, y0 + 0.05, d - b, y0 - 0.02); k.closePath(); } }; });
}
const C = V("Kleiner Winterwald: verschneite Tannen rundum, die Lichterkette schwingt von Baum zu Baum", (c, t, lw, L, klein) => {
  if (L === "back") {
    const n = 7, bs = Array.from({ length: n }, (_, k) => { const a = -PI / 2 + (k - (n - 1) / 2) * 0.735; return { a, h: k === 3 ? 0.4 : k % 2 ? 0.44 : 0.39, k }; });
    const an = (b, fn) => { c.save(); c.rotate(b.a + PI / 2); c.translate(0, -1.045); fn(baum(b.h, b.k % 2 ? 0.27 : 0.235, sin(t * 1.1 + b.k * 1.3) * 0.022)); c.restore(); };
    for (const [w, col] of [[3.6, "#fff"], [1.7, INK]]) { bs.forEach(b => an(b, p => p.forEach(q => { q.p(c); strich(c, lw * w, col); }))); circ(c, 0, 0, 1.075); strich(c, lw * w, col); }
    bs.forEach(b => an(b, p => p.forEach((q, i) => {
      const hell = b.k % 2, hh = q.y0 - q.y1; q.p(c); c.fillStyle = hell ? "#1f9155" : "#177548"; c.fill(); c.save(); q.p(c); c.clip();
      c.beginPath(); c.moveTo(q.e, q.y1); c.quadraticCurveTo(q.d - 0.02, q.y0 - hh * 0.4, q.d - q.b * 0.15, q.y0 + 0.08); c.lineTo(q.d - q.b * 1.2, q.y0 + 0.08); c.lineTo(q.d - q.b * 1.2, q.y1); c.closePath(); c.fillStyle = hell ? "#4bcb74" : "#35a862"; c.fill();
      if (i) { const z = q.y1 + hh * 0.42; c.beginPath(); c.moveTo(-0.3, q.y1 - 0.1); c.lineTo(0.3, q.y1 - 0.1); c.lineTo(0.3, z); c.lineTo(q.e + 0.09, z); c.quadraticCurveTo(q.e + 0.05, z - 0.06, q.e + 0.01, z + 0.045); c.quadraticCurveTo(q.e - 0.04, z - 0.06, q.e - 0.09, z); c.lineTo(-0.3, z); c.closePath(); c.fillStyle = "#fff"; c.fill(); }
      c.restore();
      if (!klein) for (const d of [-1, 1]) { c.beginPath(); c.ellipse(q.d + d * q.b * 0.72, q.y0 - 0.025, q.b * 0.24, 0.028, d * 0.35, 0, TAU); c.fillStyle = "#fff"; c.fill(); }
      q.p(c); strich(c, lw * 0.75, INK);
    })));
    circ(c, 0, 0, 1.075); const g = c.createLinearGradient(-0.6, -1, 0.6, 1.1); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#a9d3f3"); c.fillStyle = g; c.fill();
    const m = 1; let nr = 0; // Kette: Bögen zwischen den Bäumen, liegt vor dem Schnee
    for (let i = 0; i <= n; i++) {
      const a0 = i ? bs[i - 1].a : bs[0].a - 0.5, a1 = i < n ? bs[i].a : bs[n - 1].a + 0.5, r = u => 1.25 - (i ? 0 : 0.16 * (1 - u)) - (i < n ? 0 : 0.16 * u) - 0.09 * sin(u * PI) + 0.012 * sin(t * 1.4 + i) * sin(u * PI);
      c.beginPath(); for (let j = 0; j <= 10; j++) { const u = j / 10, a = a0 + (a1 - a0) * u; c.lineTo(cos(a) * r(u), sin(a) * r(u)); } strich(c, lw * 0.75, INK);
      for (let j = 0; j < m; j++) { const u = (j + 0.5) / m, a = a0 + (a1 - a0) * u; lampe(c, cos(a) * (r(u) - 0.01), sin(a) * (r(u) - 0.01), a + PI / 2, klein ? 0.12 : 0.1, LAMPEN[nr % 4], glimm(t, nr++, (n + 1) * m), lw); }
    }
    circ(c, 0, 0, 1); strich(c, lw, INK); return;
  }
  const s = 0.115 + 0.012 * sin(t * 2); c.save(); c.translate(sin(t * 1.1 + 5.2) * 0.02, -1.37); c.rotate(sin(t * 1.1) * 0.1);
  const stern = k => { k.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? s * 0.52 : s; k.lineTo(cos(a) * r, sin(a) * r); } k.closePath(); }; sticker(c, [stern], lw * 0.8); stern(c); c.fillStyle = "#ffd23f"; c.fill(); c.restore();
  schleife(c, 0, 1.2, 0.26, sin(t * 1.6) * 0.03, sin(t * 1.6) * 0.06, lw);
});
export const varianten = [A, B, C];
