// Spinnengeschenk: Flauschspinne packt den Ball so liebevoll ein, dass ihn jeder erkennt. Der Schütze ist aus Versehen mit drin.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, mix, poly, rohr, shape, smooth, star, strich } = K;
const LILA = "#9a5bd6", LILAD = "#6a35a6", LILAH = "#c795f4", LILAN = "#7a43b8", GOLD = "#ffc93c", GOLDD = "#e0922a", GOLDH = "#ffeb9a", SEIDE = "#ffffff", SEIDED = "#cdd6f4", BAND = "#e84f8f", BANDD = "#b42f6c", BANDH = "#ff8fbc", HAUT = "#ffe3d3";
const form = (c, pfad, col, innen, lw = 5) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);
/** Bommel: runder Umriss aus kleinen Fellspitzen */
const bommel = (r, n, tief = 0.09, a0 = 0) => q => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * TAU, u = r * (1 + (i % 3 === 1 ? 0.025 : 0)); if (!i) q.moveTo(Math.cos(a) * u, Math.sin(a) * u); else { const m = a - TAU / n * 0.36, k = r * (1 + tief); q.quadraticCurveTo(Math.cos(a - TAU / n * 0.85) * k, Math.sin(a - TAU / n * 0.85) * k, Math.cos(m) * k, Math.sin(m) * k); q.lineTo(Math.cos(a) * u, Math.sin(a) * u); } } q.closePath(); };
const fell = (c, l, col) => { c.beginPath(); for (const [x, y] of l) { c.moveTo(x - 13, y - 5); c.quadraticCurveTo(x - 4, y + 9, x, y - 1); c.quadraticCurveTo(x + 6, y + 9, x + 13, y - 5); } strich(c, 5, col); };

// Acht Söckchen, keins passt zum anderen: Grund, Muster, Bund
const SOCKEN = [["#ff5a5f", "#fff", "ring"], ["#35c4b5", "#fff3a8", "punkt"], ["#ffd23f", "#3b7be0", "ring"], ["#ffffff", "#e84f8f", "punkt"], ["#5f8dff", "#fff", "zack"], ["#8bd450", "#2f7d3c", "ring"], ["#ff9440", "#fff", "punkt"], ["#ff9fc6", "#8a3fc0", "zack"]];
/** Bein von P0 über Knie P1 nach P2 mit Socke; fuss: Zehenrichtung oder 0 (dann Pfötchen) */
function bein(c, P0, P1, P2, i, fuss = 0, dunkel = false) {
  const pt = u => { const v = 1 - u; return [v * v * P0[0] + 2 * v * u * P1[0] + u * u * P2[0], v * v * P0[1] + 2 * v * u * P1[1] + u * u * P2[1]]; };
  const zug = (a, b) => { c.beginPath(); for (let k = 0; k <= 10; k++) { const [x, y] = pt(mix(a, b, k / 10)); if (k) c.lineTo(x, y); else c.moveTo(x, y); } };
  const [f, m, art] = SOCKEN[i], [ex, ey] = pt(1);
  zug(0, 1); strich(c, 42, INK); strich(c, 32, dunkel ? LILAN : LILA); c.save(); c.translate(-4, -6); zug(0.05, 0.7); strich(c, 9, dunkel ? LILA : LILAH); c.restore();
  const sohle = q => { q.moveTo(ex - fuss * 20, ey - 20); q.quadraticCurveTo(ex - fuss * 28, ey + 20, ex - fuss * 4, ey + 20); q.lineTo(ex + fuss * 46, ey + 20); q.quadraticCurveTo(ex + fuss * 68, ey - 2, ex + fuss * 36, ey - 16); q.quadraticCurveTo(ex + fuss * 24, ey - 20, ex + fuss * 18, ey - 30); q.closePath(); };
  if (fuss) { c.beginPath(); sohle(c); strich(c, 10, INK); }
  zug(0.66, fuss ? 0.95 : 1); strich(c, 54, INK); strich(c, 44, f); if (fuss) { c.beginPath(); sohle(c); c.fillStyle = f; c.fill(); inside(c, sohle, () => { fleck(c, ex + fuss * 56, ey + 2, 20, 28, m); fleck(c, ex - fuss * 24, ey + 14, 15, 17, m); }); }
  c.save(); c.lineCap = "butt";
  if (art === "ring") for (const u of fuss ? [0.75, 0.85] : [0.76, 0.87]) { zug(u, u + 0.045); strich(c, 44, m); }
  else if (art === "punkt") for (const [u, d] of [[0.76, -10], [0.82, 11], [0.89, -9]]) { const [x, y] = pt(u); fleck(c, x + d, y + d * 0.4, 6.5, 6.5, m); }
  else for (const u of [0.8, 0.92]) { const [x, y] = pt(u), [x2, y2] = pt(u - 0.04), w = Math.atan2(y - y2, x - x2); at(c, x, y, w, 1, () => { c.beginPath(); c.moveTo(-5, -21); c.lineTo(6, -11); c.lineTo(-5, 0); c.lineTo(6, 11); c.lineTo(-5, 21); strich(c, 6, m); }); }
  zug(0.62, 0.69); strich(c, 62, INK); zug(0.633, 0.677); strich(c, 52, "#fff8ea"); c.restore();
}
function schleife(c, r, col = BAND, dk = BANDD, hl = BANDH) { // große Schleife, 0,0 = Knoten
  for (const d of [-1, 1]) form(c, q => { q.moveTo(d * 6, 4); q.quadraticCurveTo(d * r * 0.5, r * 0.4, d * r * 0.55, r * 1.05); q.lineTo(d * r * 0.76, r * 0.82); q.lineTo(d * r * 0.98, r * 0.9); q.quadraticCurveTo(d * r * 0.8, r * 0.2, d * 6, -6); q.closePath(); }, dk);
  for (const d of [-1, 1]) form(c, q => { q.moveTo(0, 0); q.bezierCurveTo(d * r * 0.4, -r * 0.95, d * r * 1.35, -r * 0.95, d * r * 1.28, -r * 0.2); q.bezierCurveTo(d * r * 1.25, r * 0.4, d * r * 0.5, r * 0.3, 0, 0); q.closePath(); }, col, () => { fleck(c, d * r * 0.72, -r * 0.14, r * 0.34, r * 0.17, dk, d * -0.25); fleck(c, d * r * 0.85, -r * 0.6, r * 0.32, r * 0.09, hl, d * 0.2); });
  form(c, box(-r * 0.23, -r * 0.25, r * 0.46, r * 0.46, r * 0.14), col, () => fleck(c, -r * 0.05, -r * 0.14, r * 0.14, r * 0.05, hl));
}
/** Goldpapier: Pünktchen, Rundung aus Licht und Schatten, wenige weiche Falten; r = Größe */
function papier(c, p, r, falten = [], lw = 6) {
  form(c, p, GOLD, () => {
    c.fillStyle = "#f0a32c"; c.beginPath(); c.rect(-r * 2, -r * 2, r * 4, r * 4); c.ellipse(r * 0.16, -r * 0.2, r * 1.06, r * 1.04, 0, 0, TAU, true); c.fill();
    fleck(c, r * 0.4, -r * 0.56, r * 0.38, r * 0.2, GOLDH, 0.6);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = (i + (j & 1) * 0.5) * r * 0.44, y = j * r * 0.35; fleck(c, x, y, r * 0.055, r * 0.055, i + j & 1 ? "#ffffff" : BAND); }
    c.beginPath(); for (const [x0, y0, x1, y1, x2, y2] of falten) { c.moveTo(x0 * r, y0 * r); c.quadraticCurveTo(x1 * r, y1 * r, x2 * r, y2 * r); } strich(c, r * 0.05, "#c67a1e");
  }, lw);
}
const tesa = (c, x, y, w, rot) => at(c, x, y, rot, 1, () => { const p = q => { q.moveTo(-w, -11); q.lineTo(w, -11); q.lineTo(w - 6, -4); q.lineTo(w, 3); q.lineTo(w - 6, 11); q.lineTo(-w, 11); q.lineTo(-w + 6, 4); q.lineTo(-w, -3); q.closePath(); }; shape(c, p, "rgba(233,248,255,.92)", INK, 3.5); c.beginPath(); c.moveTo(-w + 12, -4); c.lineTo(w - 14, -4); strich(c, 3, "#ffffff"); });
const LOCH = 6;
/** Eingewickelter Ball: rund, Papier oben gerafft unter der Schleife, in der Mitte ein Loch mit umgebogenen Fetzen */
function paket(c, s, r, bow) {
  // geraffter Papierschopf über der Schnürung
  form(c, q => { q.moveTo(-r * 0.2, -r * 0.88); q.quadraticCurveTo(-r * 0.24, -r * 1.12, -r * 0.62, -r * 1.42); for (const [x, y] of [[-0.44, -1.4], [-0.3, -1.6], [-0.12, -1.46], [0.04, -1.66], [0.2, -1.46], [0.38, -1.58], [0.46, -1.38], [0.64, -1.38]]) q.lineTo(x * r, y * r); q.quadraticCurveTo(r * 0.24, -r * 1.12, r * 0.2, -r * 0.88); q.closePath(); }, GOLD, () => { c.beginPath(); for (const x of [-0.3, -0.02, 0.28]) { c.moveTo(x * r * 0.3, -r * 0.95); c.quadraticCurveTo(x * r * 0.5, -r * 1.2, x * r * 1.3, -r * 1.5); } strich(c, r * 0.05, "#c67a1e"); }, 6);
  papier(c, q => { q.moveTo(-r * 0.16, -r * 0.98); q.bezierCurveTo(-r * 0.62, -r * 0.94, -r * 1.02, -r * 0.6, -r * 1.02, 0); q.bezierCurveTo(-r * 1.02, r * 0.58, -r * 0.56, r * 1.02, 0, r * 1.02); q.bezierCurveTo(r * 0.56, r * 1.02, r * 1.02, r * 0.58, r * 1.02, 0); q.bezierCurveTo(r * 1.02, -r * 0.6, r * 0.62, -r * 0.94, r * 0.16, -r * 0.98); q.closePath(); }, r, [[-0.1, -0.96, -0.3, -0.8, -0.36, -0.62], [0.1, -0.96, 0.3, -0.8, 0.36, -0.62], [0, -0.96, 0.03, -0.8, 0, -0.68]], 7);
  // Band läuft wie Längengrade um die Kugel
  inside(c, ell(0, 0, r * 1.02, r * 1.02), () => { c.lineCap = "butt"; for (const q0 of [q => { q.moveTo(-r * 0.02, -r); q.quadraticCurveTo(-r * 0.1, 0, -r * 0.02, r * 1.1); }, q => { q.moveTo(-r * 1.1, r * 0.02); q.quadraticCurveTo(0, r * 0.2, r * 1.1, r * 0.02); }]) { c.beginPath(); q0(c); strich(c, r * 0.2 + 9, INK); strich(c, r * 0.2, BAND); strich(c, r * 0.05, BANDH); } });
  shape(c, ell(0, 0, r * 1.02, r * 1.02), null, INK, 7);
  // Loch: erst der Ball mit Schatten vom Papierrand, dann die nach außen gebogenen Fetzen
  const P = [...Array(LOCH)].map((_, i) => { const a = i / LOCH * TAU + [0.15, 0.4, 0.1, 0.3, 0.2, 0.35][i], u = r * [0.5, 0.43, 0.52, 0.45, 0.5, 0.44][i]; return [Math.cos(a) * u, Math.sin(a) * u + r * 0.12, a]; }), loch = q => poly(P)(q);
  c.save(); c.beginPath(); loch(c); c.clip(); c.fillStyle = "#6e3a12"; c.fillRect(-r, -r, r * 2, r * 2); drawBall(c, s.skin, 0, r * 0.14, r * 0.56, 0.5);
  c.fillStyle = "rgba(60,24,20,.45)"; c.beginPath(); c.rect(-r, -r, r * 2, r * 2); c.ellipse(-r * 0.05, r * 0.25, r * 0.46, r * 0.46, 0, 0, TAU, true); c.fill(); c.restore();
  c.beginPath(); loch(c); strich(c, 6, INK);
  P.forEach(([x, y], i) => { // jeder Fetzen klappt nach außen und rollt sich an der Spitze ein
    const [x2, y2] = P[(i + 1) % LOCH], mx = (x + x2) / 2, my = (y + y2) / 2 - r * 0.12, g = Math.hypot(mx, my), nx = mx / g, ny = my / g, l = r * [0.3, 0.2, 0.34, 0.22, 0.3, 0.18][i], w = [0.1, -0.16, -0.08, 0.14, 0.06, -0.1][i] * r, X = mx + nx * l - ny * w, Y = my + r * 0.12 + ny * l + nx * w;
    form(c, q => { q.moveTo(x, y); q.quadraticCurveTo(x + nx * l * 0.5, y + ny * l * 0.5, X, Y); q.quadraticCurveTo(x2 + nx * l * 0.7, y2 + ny * l * 0.7, x2, y2); q.closePath(); }, "#fff6dc", () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); strich(c, r * 0.13, "#e9c98c"); }, 5);
  });
  if (bow > 0.02) at(c, 0, -r * 1.0, 0, bow, () => schleife(c, r * 0.6));
}
/** Rolle Geschenkpapier, liegt auf dem Rasen; Blick auf das Ende mit der Wickelspirale */
function rolle(c, r, dreh) {
  form(c, q => { q.moveTo(0, -r); q.lineTo(-r * 1.9, -r * 1.12); q.bezierCurveTo(-r * 2.7, -r, -r * 2.7, r * 0.7, -r * 1.9, r * 0.8); q.lineTo(0, r); q.closePath(); }, GOLD, () => { c.fillStyle = GOLDD; c.fillRect(-r * 3, r * 0.4, r * 4, r); c.fillStyle = GOLDH; c.fillRect(-r * 3, -r * 0.86, r * 4, r * 0.24); for (let i = 0; i < 9; i++) fleck(c, -r * 0.5 - (i % 3) * r * 0.75 - (i > 2 && i < 6 ? r * 0.36 : 0), -r * 0.45 + Math.floor(i / 3) * r * 0.5, r * 0.12, r * 0.12, i % 2 ? "#fff" : BAND); }, 7);
  form(c, ell(0, 0, r * 0.82, r), "#fff6dc", null, 7); c.beginPath(); for (let i = 0; i <= 40; i++) { const a = dreh + i / 40 * TAU * 2.2, u = 0.16 + i / 40 * 0.62; const x = Math.cos(a) * r * u * 0.82, y = Math.sin(a) * r * u; if (i) c.lineTo(x, y); else c.moveTo(x, y); } strich(c, 6, GOLDD);
}
/** Dünne gewellte Papierbahn durch die Punkte P(u) */
function bahn(c, P, w) {
  const N = 48, l = [...Array(N + 1)].map((_, i) => P(i / N)), zug = () => { c.beginPath(); l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  c.save(); c.lineCap = "butt"; zug(); strich(c, w + 9, INK); strich(c, w, GOLD); c.translate(0, -w * 0.36); zug(); strich(c, w * 0.2, GOLDH); c.restore();
  for (let i = 2; i < N; i += 3) fleck(c, l[i][0], l[i][1] + (i % 2 ? 5 : -4), w * 0.15, w * 0.15, i % 2 ? "#fff" : BAND);
}
/** Halb eingewickelt: unten schon Papier, oben noch Ball. k = wie weit */
function halb(c, s, r, k, dreh) {
  drawBall(c, s.skin, 0, 0, r, dreh); if (k < 0.03) return; const y = mix(1, -0.12, k), h = (x, u) => [x * r, (y + u) * r];
  const p = q => { [h(-1.12, 0.04), h(-0.82, -0.14), h(-0.5, 0.08), h(-0.16, -0.12), h(0.2, 0.1), h(0.52, -0.1), h(0.84, 0.08), h(1.12, -0.06), ].forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.bezierCurveTo(r * 1.1, r * 0.72, r * 0.6, r * 1.08, 0, r * 1.08); q.bezierCurveTo(-r * 0.6, r * 1.08, -r * 1.1, r * 0.72, -r * 1.12, (y + 0.04) * r); q.closePath(); };
  papier(c, p, r, [[-0.4, 0.2, -0.36, 0.5, -0.2, 0.8], [0.5, 0.16, 0.5, 0.5, 0.3, 0.8]], 7);
}
function spinnenKopf(c, t, o) { // 0,0 = Mitte der Bommel, r 178
  const p = bommel(178, 34); form(c, p, LILA, () => { fleck(c, 30, 156, 220, 86, LILAD); fleck(c, -60, -128, 96, 38, LILAH, -0.35); fell(c, [[-118, -60], [-90, -104], [116, -84], [82, -126], [10, -140], [132, 20], [-140, 24]], LILAN); }, 7);
  // Schopf
  for (const [x, a] of [[-26, -0.5], [0, 0], [26, 0.5]]) at(c, x, -174, a + Math.sin(t * 13 + x) * 0.06, 1, () => form(c, q => { q.moveTo(-16, 14); q.quadraticCurveTo(-14, -26, 0, -44); q.quadraticCurveTo(14, -26, 16, 14); q.closePath(); }, LILAH));
  // Gesicht
  for (const d of [-1, 1]) fleck(c, d * 112, 40, 28, 18, "#ff8fbc", 0);
  for (const d of [-1, 1]) {
    const x = d * 62; form(c, ell(x, -26, 55, 61), "#fff", () => fleck(c, x, 34, 60, 18, SEIDED), 6);
    fleck(c, x + o.bx * 17, -20 + o.by * 16, 31, 35, "#4c1f78"); fleck(c, x + o.bx * 19, -20 + o.by * 17, 21, 25, INK); fleck(c, x + o.bx * 17 + 12, -36 + o.by * 16, 11, 12, "#fff"); fleck(c, x + o.bx * 17 - 11, -6 + o.by * 16, 5, 5, "#fff");
    c.beginPath(); c.moveTo(x - 30, -104 + (d < 0 ? 6 : -4) - o.brau * 10); c.quadraticCurveTo(x, -120 - o.brau * 16, x + 30, -104 + (d < 0 ? -4 : 6) - o.brau * 10); strich(c, 11, LILAD);
  }
  // Lesebrille, tief auf der Nase
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 62 - 56, 2); c.lineTo(d * 62 + 56, 2); c.bezierCurveTo(d * 62 + 58, 62, d * 62 - 58, 62, d * 62 - 56, 2); c.closePath(); c.fillStyle = "rgba(190,240,255,.34)"; c.fill(); strich(c, 15, INK); strich(c, 7, GOLD); } c.beginPath(); c.moveTo(-8, 5); c.quadraticCurveTo(0, -5, 8, 5); c.moveTo(-118, 2); c.lineTo(-156, -16); c.moveTo(118, 2); c.lineTo(156, -16); strich(c, 15, INK); strich(c, 7, GOLD);
  // Mund mit zwei Zähnchen
  form(c, q => { q.moveTo(-42, 70); q.quadraticCurveTo(0, 82, 42, 70); q.quadraticCurveTo(38, 116, 0, 116); q.quadraticCurveTo(-38, 116, -42, 70); q.closePath(); }, "#7a1f4a", () => fleck(c, 0, 114, 26, 16, "#ff7f9f"), 5.5);
  for (const d of [-1, 1]) shape(c, q => { q.moveTo(d * 13 - 9, 74); q.lineTo(d * 13 + 9, 74); q.quadraticCurveTo(d * 13 + 7, 94, d * 13, 95); q.quadraticCurveTo(d * 13 - 7, 94, d * 13 - 9, 74); q.closePath(); }, "#fff", INK, 4);
}
/** Schütze aus Versehen mit eingepackt: Papiertüte mit weichem Rissrand, Schleife, Anhänger */
function eingepackt(c, s, k, t) {
  const rand = q => { q.moveTo(-92, -98); q.quadraticCurveTo(-78, -112, -62, -100); q.quadraticCurveTo(-48, -86, -30, -96); q.quadraticCurveTo(-8, -112, 10, -98); q.quadraticCurveTo(28, -84, 46, -98); q.quadraticCurveTo(68, -114, 92, -100); };
  drawHead(c, s.ch, 0, -128, 68, { dir: 1, mood: "", look: -0.5, t });
  c.beginPath(); c.moveTo(-14, -96); c.quadraticCurveTo(12, -108, 34, -92); strich(c, 6, INK);
  const p = q => { rand(q); q.bezierCurveTo(112, -40, 92, 6, 40, 6); q.lineTo(-40, 6); q.bezierCurveTo(-92, 6, -112, -40, -92, -98); q.closePath(); };
  c.save(); c.translate(0, -48); papier(c, q => { q.save?.(); c.translate(0, 48); p(q); c.translate(0, -48); q.restore?.(); }, 100, []); c.restore();
  c.beginPath(); for (const [x, y, u, v] of [[-56, -88, -48, -66], [30, -84, 34, -62], [74, -90, 68, -66]]) { c.moveTo(x, y); c.quadraticCurveTo(x + 6, (y + v) / 2, u, v); } strich(c, 5, "#c67a1e");
  c.beginPath(); rand(c); strich(c, 22, INK); strich(c, 12, "#fff8e2");
  c.save(); c.lineCap = "butt"; c.beginPath(); c.moveTo(-99, -46); c.quadraticCurveTo(0, -30, 99, -48); strich(c, 26, INK); strich(c, 17, BAND); strich(c, 5, BANDH); c.restore();
  // Anhänger mit Ballzeichen hängt seitlich an der Schleife: gemeint war der Ball
  at(c, -50, -196, 0.1 + Math.sin(t * 14) * 0.1, k, () => { rohr(c, q => { q.moveTo(0, 0); q.quadraticCurveTo(-50, -14, -64, 22); }, 4, "#fff"); at(c, -76, 8, 0.12, 0.95, () => { form(c, poly([[12, 14], [40, 32], [40, 88], [-16, 88], [-16, 32]]), "#ffffff", () => { c.fillStyle = SEIDED; c.fillRect(-30, 78, 90, 20); }, 5); drawBall(c, s.skin, 12, 58, 17, 0.4); }); });
  if (k > 0.02) at(c, -16, -196, -0.16, k, () => schleife(c, 48));
}
/** Gedankenblase: die Gegnerin rät völlig falsch */
function toaster(c, t) {
  for (const [x, y, r] of [[-52, 128, 11], [-34, 98, 17]]) shape(c, ell(x, y, r), "#fff", INK, 5);
  form(c, q => { for (const [i, [x, y, r]] of [[-70, 6, 52], [-30, -44, 58], [42, -42, 60], [82, 12, 50], [30, 48, 52], [-36, 46, 48]].entries()) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } }, "#fff", null, 12);
  c.fillStyle = "#fff"; c.beginPath(); for (const [x, y, r] of [[-70, 6, 52], [-30, -44, 58], [42, -42, 60], [82, 12, 50], [30, 48, 52], [-36, 46, 48], [0, 0, 50]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill();
  if (t > 1.3) { // zweiter Versuch: eine Ananas
    for (const [a, l] of [[-0.9, 40], [0.9, 40], [-0.45, 54], [0.45, 54], [0, 62]]) at(c, 0, -20, a, 1, () => form(c, q => { q.moveTo(-11, 4); q.quadraticCurveTo(-13, -l * 0.6, 0, -l); q.quadraticCurveTo(13, -l * 0.6, 11, 4); q.closePath(); }, "#4fae52", null, 5));
    form(c, ell(0, 24, 40, 50), "#ffb93c", () => { fleck(c, 0, 72, 46, 24, GOLDD); c.beginPath(); for (let i = -4; i < 5; i++) { c.moveTo(i * 24 - 60, -40); c.lineTo(i * 24 + 60, 90); c.moveTo(i * 24 + 60, -40); c.lineTo(i * 24 - 60, 90); } strich(c, 4, "#c67a1e"); }, 6); return;
  }
  const h = Math.abs(Math.sin(t * 9)) * 10; for (const x of [-22, 24]) form(c, box(x - 20, -62 - h, 38, 50, 11), "#e9a860", () => { c.fillStyle = "#ffe0a8"; c.beginPath(); box(x - 13, -55 - h, 24, 60, 7)(c); c.fill(); }, 5);
  form(c, box(-58, -26, 118, 78, 20), "#7fd0e8", () => { c.fillStyle = "#4a9cc4"; c.fillRect(-70, 28, 140, 40); c.fillStyle = "#d4f4ff"; c.fillRect(-70, -26, 140, 11); }, 6); rohr(c, q => { q.moveTo(62, -2); q.lineTo(78, -2); }, 9, "#ff7a5c"); for (const x of [-34, 36]) form(c, box(x - 11, 50, 22, 11, 4), INK, null, 3);
}

const X = 556, PX = 946, PY = -300, GX = 976, SX = 170, RP = 120;       // Spinne, Paket, Gegner, Schütze am Ende
export default {
  name: "Spinnengeschenk", satz: "Die Spinne packt den Ball liebevoll ein. Der Gegner tut, als wüsste er nicht, was es ist.",
  momente: [0.3, 0.68, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 372, ball: true, react: { opp: "sgWeg", me: "sgWeg" }, reaktionen: { sgWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) {
      const k = smooth((s.t - 0.85) / 0.25) * aus(s, 0.24); if (k > 0.02) feld(c, s, () => { glow(c, X + 120, -330, 720, "255,206,240", 0.62 * k, 0.8); });
    },
    front(c, s, a) {
      const t = s.t, gr = mix(0.68, 1, smooth((t - 0.84) / 0.18)), S = ort(s, s.i) / gr, O = ort(s, 1 - s.i) / gr, rest = Math.max(0.01, aus(s, 0.16));
      const ab = clamp((t - 1.4) / 0.2, 0, 1) ** 2, weg = ab * -1300, land = smooth((t - 0.36) / 0.1), runter = back(t / 0.26), wirbel = smooth((t - 0.44) / 0.08) * (1 - smooth((t - 0.84) / 0.1)), gib = smooth((t - 0.86) / 0.16), nerv = smooth((t - 0.98) / 0.1);
      K.einmal(s, "land", 0.44, () => { a.shake(10); K.staub(s, a, X * gr, 150, 12, "rgba(230,205,255,.8)"); }); K.einmal(s, "fertig", 0.9, () => { a.shake(12); for (const [x, y] of [[PX, PY], [SX, -120]]) for (let i = 0; i < a.n(9); i++) a.P({ type: "smoke", ...K.welt(s, x, y), vx: K.rand(-300, 300), vy: K.rand(-260, 80), life: K.rand(0.3, 0.55), size: K.rand(10, 20), col: "rgba(255,226,130,.85)", drag: 3 }); });
      feld(c, s, () => {
        if (gib > 0.02) glow(c, 1500, -110, 480, "22,14,70", 0.95 * gib * rest, 0.8);   // Tor hinter der Gegnerin tritt zurück
        c.scale(gr, gr);
        const sk = mix(0.8, 0.92, gib), bx = mix(X + 70, X, gib) + (1 - land) * Math.sin(t * 11) * 14, by0 = mix(mix(-1000, -326, Math.min(1.03, runter)), -330, land) + Math.sin(clamp((t - 0.46) / 0.16, 0, 1) * Math.PI) * 26 - wirbel * Math.abs(Math.sin(t * 24)) * 8, B = (x, y) => [bx + x * sk, y * sk];
        const ph = t * 24, fx = mix(bx + 322, PX, gib), pr = mix(mix(40, 100, smooth((t - 0.44) / 0.16)), RP, gib), fy = mix(-pr - 6 - wirbel * (18 + Math.abs(Math.sin(t * 22)) * 14), PY, gib);
        K.schatten(c, bx, mix(100, 240, land) * (1 - ab), 0.3, 6);
        // Dieselbe Papierbahn läuft zu weit: Rolle, Ball und aus Versehen der Schütze; alles hinter den Socken
        const sx0 = mix(S, SX, smooth(t / 0.42)), bz = smooth((t - 0.5) / 0.1), bw = t < 0.88 ? 1 : 0; if (bz > 0.02 && bw) {
          const ax = 1206; K.schatten(c, ax - 60, 110, 0.3, 4);
          bahn(c, u => [mix(ax - 10, mix(ax - 10, fx + pr * 0.5, bz), u), mix(-18, -30, u) - Math.sin(u * Math.PI) * 26 + Math.sin(u * 12 + ph * 0.5) * 13], 30);
          at(c, ax, -58 * bz, 0, Math.max(0.05, bz), () => rolle(c, 56, ph * 0.5));
          bahn(c, u => [mix(fx - pr * 0.4, sx0 + 40, u * smooth((t - 0.5) / 0.14)), mix(-30, -52, u) + Math.sin(u * 17 - ph * 0.5) * 14], 30);
        }
        // ---- Spinne (in ihrem eigenen Maß sk) ----
        c.save(); c.translate(bx, weg); c.scale(sk, sk);
        if (land < 1 || ab > 0) { c.beginPath(); c.moveTo(-60, by0 - 150); c.lineTo(-60, by0 - 1600); strich(c, 12, INK); strich(c, 6, SEIDE); }
        at(c, -132, by0 - 62, 0, 1, () => { form(c, bommel(146, 30, 0.1, 0.3), LILAN, () => { fleck(c, 20, 110, 190, 90, LILAD); fleck(c, -56, -106, 66, 26, LILA, -0.5); }, 7); at(c, -84, -34, -0.35, 1.25, () => form(c, q => { q.moveTo(0, 30); q.bezierCurveTo(-50, -6, -26, -42, 0, -18); q.bezierCurveTo(26, -42, 50, -6, 0, 30); q.closePath(); }, BANDH, null, 4.5)); });
        // Sechs Standbeine ohne Überkreuzen: hinten dunkel, vorn hell; hängen erst, stehen dann auf Socken
        for (const [dx, wx, kx, ky, i, dunkel] of [[-226, -116, -258, -400, 0, true], [-146, -88, -170, -320, 2, true], [-62, -52, -74, -230, 3, false], [22, 14, 26, -190, 7, false], [112, 70, 130, -230, 1, false], [204, 112, 228, -330, 5, true]]) {
          const h = 1 - land, z = Math.sin(t * 15 + i) * 8 * h, d = dx < 0 ? -1 : 1; bein(c, [wx, by0 + 96], [mix(kx, dx * 1.25, h), mix(ky, by0 + 40, h)], [mix(dx, dx * 0.66, h) + z, mix(-20, by0 + 232 + (i % 2) * 18, h)], i, d, dunkel);
        }
        at(c, 0, by0, (1 - land) * 0.06 + Math.sin(t * 7) * 0.02 + gib * 0.03, 1, () => spinnenKopf(c, t, { bx: mix(0.7, 0.6, gib), by: mix(0.75, 0.2, gib), brau: gib }));
        c.restore();
        c.save(); c.translate(0, 950 * ab);
        // ---- Schütze ----
        const sx = mix(S, SX, smooth(t / 0.42)), gx = mix(O, mix(1390, GX, gib), smooth(t / 0.36)), hop = Math.abs(Math.sin(t * 24)) * 12 * (t < 0.36 ? 1 : 0), lade = back((t - 0.88) / 0.16), schwenk = Math.sin(t * 52) * nerv, zu = smooth((t - 0.56) / 0.18);
        K.schatten(c, sx, mix(78, 124, gib), 0.3, 5);
        if (t < 0.88) {
          at(c, sx, -hop, zu * Math.sin(t * 30) * 0.09, 1, () => { drawHead(c, s.ch, 0, -62 - 34 * zu, 58, { dir: 1, mood: t < 0.6 ? "happy" : "", look: 0, t }); drawWornShoe(c, undefined, 10, -8, 23, 1, s.col, 0, 0); if (zu > 0.05) { const p = q => { q.moveTo(-74, -66 * zu); q.lineTo(-30, -52 * zu); q.lineTo(14, -70 * zu); q.lineTo(74, -56 * zu); q.lineTo(70, 2); q.lineTo(-66, 4); q.closePath(); }; papier(c, p, 80, []); } });
        } else at(c, sx, 0, Math.sin(t * 9) * 0.035, (1.3 + (1 - Math.min(1, lade)) * 0.25), () => eingepackt(c, s, Math.max(0.01, lade), t), 1.3 * Math.max(0.6, lade));
        // ---- Gegner ----
        const rx = fx + schwenk * 9, ry = fy + gib * Math.abs(schwenk) * -4;
        K.schatten(c, gx, 64, 0.34, 5); 
        const arme = nerv > 0.05, gH = [[rx + RP + 2, ry + 26], [rx - RP - 2, ry + 34]];
        if (arme) for (const [i, h] of gH.entries()) rohr(c, q => { const d = i ? -1 : 1; q.moveTo(gx + d * 52, -78); q.quadraticCurveTo(h[0] + d * 34, -120, h[0] + d * 6, h[1] + 8); }, 17, team(1 - s.i));
        at(c, gx, -hop, 0.1 * gib + schwenk * 0.025, 1, () => { drawHead(c, s.gegner, 0, -80, 70, { dir: -1, mood: "", look: gib > 0.5 ? Math.PI * 1.2 : Math.PI, t }); if (nerv > 0.3) form(c, ell(-10, -48, 14, 17), "#6e1d38", () => fleck(c, -10, -37, 11, 7, "#ff8a96"), 4.5); drawWornShoe(c, undefined, -10, -9, 25, -1, team(1 - s.i), 0, 0); });
        // ---- Ball, dann Paket ----
        if (t < 0.88) at(c, fx, fy, wirbel * Math.sin(t * 22) * 0.16, 1, () => halb(c, s, pr, clamp((t - 0.5) / 0.14, 0, 1), t < 0.44 ? 0.4 : 0.4 + (t - 0.44) * 3));
        else { const q = back((t - 0.88) / 0.16); at(c, rx, ry, 0.06 * gib + schwenk * 0.07, mix(1.25, 1, Math.min(1, q)), () => paket(c, s, RP, clamp((t - 0.9) / 0.12, 0, 1) * Math.max(0.2, q)), Math.max(0.7, q)); }
        if (arme) { for (const [x, y] of gH) hand(c, x, y, 24); }
        c.restore();
        // ---- Zwei Arme: tippen, wickeln, überreichen ----
        const tk = Math.sin(clamp((t - 0.2) / 0.18, 0, 1) * Math.PI) * 14, arm = (i, w, tipp, wi, en) => { const e = [0, 1].map(k => mix(mix(tipp[k], wi[k], wirbel), en[k], gib) + (k ? weg * gib : 0)), a0 = [bx + w[0] * sk, by0 * sk + w[1] * sk + weg]; at(c, 0, 0, 0, 1, () => bein(c, a0, [(a0[0] + e[0]) / 2 + (i === 6 ? 172 * gib : 0), Math.min(a0[1], e[1]) - mix(90, i === 4 ? 70 : -128, gib)], e, i)); };
        arm(4, [140, 10], [fx - 6, -pr * 2 - 16 + tk], [fx - pr * 0.5 + Math.cos(ph) * 26, fy - pr - 4 + Math.sin(ph) * 14], [PX - 94, PY - 74]);
        arm(6, [138, 70], [bx + 190, -150], [fx - pr - 12, fy + 16 + Math.cos(ph) * 26], [bx + 84, by0 + 158]);
        if (wirbel > 0.1) { c.save(); c.globalAlpha *= wirbel * 0.85; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(fx, fy, pr + 30, ph * 0.6 + i * Math.PI, ph * 0.6 + i * Math.PI + 0.9); strich(c, 13, INK); strich(c, 6, "#fff"); } c.restore(); }
        const denk = back((t - 1.04) / 0.12); if (denk > 0.02 && rest > 0.9) at(c, 1188, -392, Math.sin(t * 6) * 0.03, denk * 0.8, () => toaster(c, t));
        if (gib > 0.8 && rest > 0.9) for (const [x, y, r] of [[PX - 130, PY - 200, 15], [SX + 128, -300, 13]]) shape(c, star(x, y, r * 0.42, r * (1.1 + Math.sin(t * 12 + x) * 0.15), 4), "#fff7c4", INK, 4);
      });
    },
  },
};
