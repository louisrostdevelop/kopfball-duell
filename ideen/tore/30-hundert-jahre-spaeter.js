// Hundert Jahre später: Alle staunen über das Tor, bis Bäume wachsen. Zum Schluss kommt eine Mäuseklasse und schaut sich die beiden im Museum an.
import * as K from "../kit.js";
const { COL, G, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, glow, inside, lin, mix, poly, rng, rohr, shape, smooth, star, strich } = K;
const L = 5, MOOS = "#7fae3c", MOOSH = "#c3d95a", MOOSD = "#47752c", LAUB = "#5f9a3a", LAUBH = "#b9cf4c", LAUBG = "#f0d65c", LAUBD = "#2f6638", HOLZ = "#8a5634", HOLZH = "#c98a4c", HOLZD = "#573320", GOLD = "#ffc93a", GOLDD = "#c98018", SILBER = "#fffaf0", SILBERD = "#d9cfe0", SILBERS = "#b3a4c6", GRAU = "#a3abc2", GRAUD = "#7d86a3", GRAUS = "#5d6684";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const hand = (c, x, y, r = 16) => form(c, ell(x, y, r, r * 0.94), "#fff", () => fleck(c, x + 2, y + r * 0.8, r, r * 0.45, "#cfd8ea"), 4);
const BAUM = 150, SX = 440, BX = 716, OX = 1008, R = 104;                 // Schütze, Ball, Gegner, Kopfgröße

// ---------- Hintergrund: Sonne und Mond jagen sich, am Ende goldener Abend ----------
function himmel(c, s, t) {
  const H = (K.FT - G) / s.gr, k = smooth((t - 0.7) / 0.2) * aus(s, 0.2), jagd = smooth((t - 0.04) / 0.1) * (1 - smooth((t - 0.72) / 0.12));
  if (jagd > 0.01) {                                         // Sonne und Mond laufen hintereinander über einen Bogen: vor der Sonne Tag, hinter ihr Nacht
    const CX = 726, CY = -74, RX = 440, RY = 292, AB = 1.36, w = 1.87 + t * 5.9, ort = q => [CX + Math.cos(q) * RX, CY - Math.sin(q) * RY], da = q => clamp(q / 0.25, 0, 1) * clamp((Math.PI - q) / 0.25, 0, 1);
    const l = []; for (let i = 0; i < 9; i++) { const q = w - i * AB; if (q > -0.6 && q < Math.PI + 0.9) l.push([q, i % 2]); }
    c.save(); c.globalAlpha *= jagd; const N = 16, hell = x => { let a = 0, b = 0; for (const [q, m] of l) { const g = Math.exp(-(((x - CX) / RX - Math.cos(q)) ** 2) * 5) + 1e-4; a += g; b += g * m; } return a ? smooth((b / a - 0.5) * 2.2 + 0.5) : 0; };
    for (const [mo, f] of [[0, "255,176,60"], [1, "14,14,84"]]) { const g = c.createLinearGradient(-100, 0, 1560, 0); for (let i = 0; i <= N; i++) { const h = hell(mix(-100, 1560, i / N)); g.addColorStop(i / N, `rgba(${f},${mo ? 0.66 * h : 0.3 * (1 - h)})`); } c.fillStyle = g; c.fillRect(-600, -1500, 2800, 1800); }
    for (const [q, m] of l) {                                // Leuchtspur: spitz zulaufender Schweif hinter jedem Gestirn
      const P = [], U = []; for (let i = 0; i <= 18; i++) { const u = i / 18, a = clamp(q - u * 0.86, 0, Math.PI), b = 44 * (1 - u) ** 0.8, n = [Math.cos(a) * (RX + b), Math.cos(a) * (RX - b)]; P.push([CX + n[0], CY - Math.sin(a) * (RY + b)]); U.push([CX + n[1], CY - Math.sin(a) * (RY - b)]); }
      const [x0, y0] = ort(q), [x1, y1] = ort(q - 0.86), g = c.createLinearGradient(x0, y0, x1, y1), f = m ? "190,215,255" : "255,216,90"; g.addColorStop(0, `rgba(${f},.95)`); g.addColorStop(1, `rgba(${f},0)`); c.save(); c.globalAlpha *= da(clamp(q, 0, 2.9)) * smooth(q / 0.8) * smooth((Math.PI + 0.7 - q) / 0.6); c.beginPath(); [...P, ...U.reverse()].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = g; c.fill(); c.restore();
    }
    for (const [q, m] of l) { const a = da(q); if (a < 0.02) continue; const [x, y] = ort(q); c.save(); c.globalAlpha *= a;
      if (m) { glow(c, x, y, 150, "200,220,255", 0.8); form(c, z => { z.arc(x, y, 60, 0.7, 5.2); z.quadraticCurveTo(x - 26, y - 4, x + Math.cos(0.7) * 60, y + Math.sin(0.7) * 60); z.closePath(); }, "#eaf1ff", () => { fleck(c, x - 40, y + 20, 11, 9, "#b9c8ec"); fleck(c, x - 38, y - 18, 8, 7, "#b9c8ec"); }, L + 1); }
      else { glow(c, x, y, 180, "255,220,110", 0.95); shape(c, star(x, y, 56, 80, 12, q * 2), "#ff9d2e", INK, L + 1); form(c, ell(x, y, 50), "#ffd84a", () => fleck(c, x - 12, y - 16, 26, 19, "#fff0a0"), L); }
      c.restore(); }
    c.restore();
  }
  if (k > 0.01) {
    c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, H - 620, H, [[0, "#5a3a8c"], [0.3, "#b04f8e"], [0.58, "#f57f56"], [0.82, "#ffc062"], [1, "#ffe59a"]]); c.fillRect(-700, -1500, 3000, 1500 + H + 2);
    c.fillStyle = "rgba(255,240,180,.16)"; for (let i = 0; i < 12; i++) { const a = Math.PI + (i + 0.3) / 12 * Math.PI; c.beginPath(); c.moveTo(1000, H - 40); c.lineTo(1000 + Math.cos(a) * 1500, H - 40 + Math.sin(a) * 1500); c.lineTo(1000 + Math.cos(a + 0.13) * 1500, H - 40 + Math.sin(a + 0.13) * 1500); c.fill(); }
    glow(c, 1000, H - 60, 520, "255,236,150", 1); fleck(c, 1000, H - 40, 142, 142, "#fff6cf");
    for (const [x, y, w] of [[690, -300, 150], [1250, -330, 190], [1330, -210, 120], [560, -190, 120], [960, -420, 160]]) { fleck(c, x, H + y, w, 13, "#ffb7a0"); fleck(c, x + 40, H + y - 13, w * 0.55, 13, "#ffd3b0"); fleck(c, x - 50, H + y + 8, w * 0.6, 8, "#e8798a"); }
    // Zugewachsene Tribünen: runde Bögen, Moos auf der Kante, Bäumchen obendrauf
    const rang = (x, d) => at(c, x, H, 0, d, () => {
      const p = q => { q.moveTo(-60, 4); q.lineTo(-60, -196); q.lineTo(70, -186); q.lineTo(82, -152); q.lineTo(180, -146); q.lineTo(196, -104); q.lineTo(300, -98); q.lineTo(318, -48); q.lineTo(400, -42); q.lineTo(420, 4); q.closePath(); }; shape(c, p, "#9c5c74", "#5b2c58", 5);
      inside(c, p, () => { c.fillStyle = "#c67a70"; c.fillRect(-80, -200, 520, 16); for (const [bx, by] of [[-20, 0], [70, 0], [160, 0], [250, 0], [340, 0], [-10, -96], [80, -84]]) { c.fillStyle = "#6a3560"; c.beginPath(); c.arc(bx, by - 44 + (bx > 300 ? 22 : 0), 26, Math.PI, TAU); c.lineTo(bx + 26, by); c.lineTo(bx - 26, by); c.fill(); } });
      for (const [a, b, y] of [[-66, 78, -190], [76, 190, -149], [190, 312, -101], [312, 412, -45]]) { c.beginPath(); c.moveTo(a, y - 4); const n = Math.round((b - a) / 24); for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * (b - a) / n; c.quadraticCurveTo(u - 8, y + 18 + 16 * ((i * 7) % 3), u + 12, y - 2); } c.quadraticCurveTo((a + b) / 2, y - 26, a, y - 4); c.fillStyle = "#7f8f45"; c.fill(); strich(c, 4, "#4b4a3c"); }
      for (const [bx, by, r] of [[10, -206, 34], [128, -160, 24], [246, -112, 28]]) { shape(c, box(bx - 5, by, 10, 20, 2), "#6b3d4a", null); shape(c, q => { q.arc(bx, by - r * 0.6, r, 0, TAU); }, "#8a9a48", "#4b4a3c", 4); fleck(c, bx + 8, by - r * 0.9, r * 0.5, r * 0.36, "#d8c460"); }
    }, 1);
    rang(1420, -1); rang(20, 1);
    anzeige(c, s, 1262, H - 262);
    c.beginPath(); c.moveTo(-600, H + 6); for (let x = -600; x < 2200; x += 60) c.quadraticCurveTo(x + 30, H - 34 - 12 * Math.sin(x), x + 60, H + 2); c.lineTo(2200, H + 40); c.lineTo(-600, H + 40); c.closePath(); c.fillStyle = "#86963f"; c.fill(); strich(c, 4, "#4b4a3c");
    // Verwilderter Rasen im Abendlicht
    c.fillStyle = lin(c, H, 170, [[0, "#e9c558"], [0.3, "#b5b445"], [0.75, "#7d9c3c"], [1, "#577a35"]]); c.beginPath(); c.moveTo(-600, H + 4); c.lineTo(2200, H + 4); c.lineTo(2200, 400); c.lineTo(-600, 400); c.fill();
    const z = rng(31); for (let i = 0; i < 54; i++) { const y = mix(H + 26, 60, i / 54), x = z(-120, 1560), g = mix(0.55, 1.25, i / 54); c.beginPath(); for (const d of [-9, 0, 9]) { c.moveTo(x + d * 0.4 * g, y); c.quadraticCurveTo(x + d * 0.7 * g, y - 12 * g, x + d * 1.5 * g, y - (d ? 17 : 24) * g); } strich(c, 4 * g, i % 3 ? "#8fa23c" : "#dcc75a"); if (i % 6 === 0) { fleck(c, x + 14 * g, y - 20 * g, 6 * g, 6 * g, i % 4 ? "#fff3d0" : "#ff9d8a"); fleck(c, x + 14 * g, y - 20 * g, 2.4 * g, 2.4 * g, "#d98a16"); } }
    // Hinterer Torrahmen: rostig, das Netz voller Löcher
    for (const seite of [0, 1]) {
      const u = (x, y) => { const wx = seite ? W - x : x; return [(wx - GOAL_W) / s.gr, (y - G) / s.gr]; }, f = (x, y) => [K.M + (x - K.M) * 0.9733, y - 46], q = (a, b, w, col) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); strich(c, w + 5, INK); strich(c, w, col); };
      const A = f(GOAL_W, 415), B = f(8, 415), C = f(8, G), D = f(GOAL_W, G); c.beginPath(); for (let i = 1; i < 7; i++) { const k1 = i / 7; if (i !== 4) { c.moveTo(...u(mix(A[0], B[0], k1), A[1])); c.lineTo(...u(mix(D[0], C[0], k1), D[1])); } const y = mix(A[1], D[1], k1); c.moveTo(...u(A[0], y)); c.quadraticCurveTo(...u((A[0] + B[0]) / 2, y + 9), ...u(B[0], y)); } strich(c, 2.5, "rgba(255,250,225,.6)");
      q(u(...B), u(...C), 5, "#c9a184"); q(u(...C), u(...D), 4, "#c9a184"); q(u(...A), u(...B), 6, "#d9b596"); q(u(...D), u(...A), 7, "#d9b596"); q(u(8, 415), u(...B), 4, "#c9a184");
    }
    // Lange warme Schatten (die Sonne steht links hinten)
    c.fillStyle = "rgba(70,40,60,.24)"; for (const [x, b, l] of [[BAUM, 60, 300], [SX, 80, 260], [OX, 80, 260], [BX, 50, 200], [1160, 30, 150]]) { c.beginPath(); c.moveTo(x - b, 2); c.lineTo(x + b, 2); c.lineTo(x + b * 0.8 - l * 0.8, 150); c.lineTo(x - b * 0.9 - l * 0.8, 150); c.fill(); }
    c.restore();
  }
}
/** Verrostete Anzeigetafel über der Ruine: 1 : 0, seit 100 Jahren */
function anzeige(c, s, x, y) {
  at(c, x, y, -0.07, 1, () => {
    for (const d of [-88, 92]) rohr(c, q => { q.moveTo(d, 40); q.lineTo(d * 1.04, 250); }, 13, "#8a5a5e");
    form(c, box(-158, -72, 316, 146, 12), "#a5624a", () => { fleck(c, 0, 78, 190, 26, "#7a4040"); fleck(c, -120, -66, 70, 14, "#d9915e"); }, 6);
    form(c, box(-140, -56, 280, 114, 8), "#33224a", () => { c.fillStyle = "rgba(255,190,120,.14)"; c.beginPath(); c.moveTo(-60, -60); c.lineTo(20, -60); c.lineTo(-40, 70); c.lineTo(-120, 70); c.fill(); }, 5);
    at(c, 0, 0, 0, s.dir, () => { c.textAlign = "center"; c.fillStyle = "#ffd76a"; c.font = "62px 'Lilita One'"; c.fillText("1 : 0", 0, 6); c.fillStyle = "#ffe9c0"; c.font = "31px 'Lilita One'"; c.fillText("seit 100 Jahren", 0, 43); }, 1);
    // Spinnwebe in der Ecke, Moos auf der Kante
    const web = () => { c.beginPath(); const O = [-150, -66], Z = [[-52, -62], [-62, -26], [-92, 8], [-146, 34]]; for (const z of Z) { c.moveTo(...O); c.lineTo(...z); } for (const f of [0.4, 0.68, 0.95]) for (let i = 0; i < 3; i++) { const u = (z, g) => mix(O[g], z[g], f), m = f * 0.84; c.moveTo(u(Z[i], 0), u(Z[i], 1)); c.quadraticCurveTo(mix(O[0], (Z[i][0] + Z[i + 1][0]) / 2, m), mix(O[1], (Z[i][1] + Z[i + 1][1]) / 2, m), u(Z[i + 1], 0), u(Z[i + 1], 1)); } }; web(); strich(c, 3.5, "#fff6e4");
    c.beginPath(); c.moveTo(0, -70); for (let i = 0; i < 6; i++) c.quadraticCurveTo(14 + i * 27, -44 - 12 * (i % 2), 27 + i * 27, -68); c.quadraticCurveTo(80, -100, 0, -70); c.fillStyle = "#8f9f4a"; c.fill(); strich(c, 4.5, "#4b4a3c");
  });
}
// ---------- Eiche, 0,0 = Fuß ----------
const wolke = (l, k = 1, dx = 0, dy = 0) => q => { for (const [x, y, r] of l) { q.moveTo(x + dx + r * k, y + dy); q.arc(x + dx, y + dy, r * k, 0, TAU); } };
const KRONE = [[-150, -392, 74], [-86, -452, 82], [14, -482, 88], [122, -470, 84], [218, -424, 76], [290, -372, 60], [-60, -366, 80], [60, -376, 92], [178, -366, 74], [-196, -340, 50]], AST = [[430, -330, 36], [474, -350, 42], [520, -336, 36], [486, -318, 30]];
function laub(c, l, k, t) {
  const b = (x, y, r) => Math.sin(t * 5 + x) * 2; const m = l.map(([x, y, r]) => [x + b(x), y, r]);
  c.beginPath(); wolke(m, k)(c); strich(c, 13, INK); c.beginPath(); wolke(m, k)(c); c.fillStyle = LAUB; c.fill();
  inside(c, wolke(m, k), () => { for (const [x, y, r] of m) { fleck(c, x - r * 0.24, y + r * 0.62, r * 0.96, r * 0.5, LAUBD); } for (const [x, y, r] of m) { fleck(c, x + r * 0.16, y - r * 0.2, r * 0.72, r * 0.6, LAUB); fleck(c, x + r * 0.34, y - r * 0.42, r * 0.42, r * 0.3, LAUBH, 0.5); fleck(c, x + r * 0.5, y - r * 0.52, r * 0.18, r * 0.12, LAUBG, 0.6); } });
  c.beginPath(); for (const [x, y, r] of m) { for (const [dx, dy] of [[-0.4, 0.1], [0.05, 0.42], [-0.1, -0.4]]) { c.moveTo(x + dx * r - 8, y + dy * r); c.quadraticCurveTo(x + dx * r, y + dy * r + 9, x + dx * r + 8, y + dy * r); } } strich(c, 4, LAUBD);
}
function eiche(c, k, t) {
  const b = Math.sqrt(k);
  c.save(); c.scale(mix(0.15, 1, b), k);
  form(c, q => { q.moveTo(-108, 10); q.quadraticCurveTo(-58, -14, -52, -80); q.quadraticCurveTo(-44, -210, -100, -340); q.lineTo(-20, -330); q.quadraticCurveTo(-4, -270, 8, -262); q.quadraticCurveTo(40, -300, 60, -360); q.lineTo(130, -350); q.quadraticCurveTo(108, -300, 96, -282); q.bezierCurveTo(220, -324, 330, -330, 480, -344); q.quadraticCurveTo(500, -330, 480, -324); q.bezierCurveTo(330, -300, 200, -268, 84, -206); q.quadraticCurveTo(52, -180, 58, -90); q.quadraticCurveTo(64, -20, 118, 10); q.quadraticCurveTo(60, 4, 34, 14); q.quadraticCurveTo(0, 0, -30, 16); q.quadraticCurveTo(-60, 0, -108, 10); q.closePath(); }, HOLZ, () => {
    c.fillStyle = HOLZD; c.beginPath(); c.moveTo(-120, 20); c.lineTo(-10, 20); c.quadraticCurveTo(-26, -160, -50, -350); c.lineTo(-120, -350); c.fill(); fleck(c, 54, -100, 13, 120, HOLZH, 0.02); fleck(c, 260, -312, 160, 8, HOLZH, -0.12);
    c.beginPath(); for (const [x, y] of [[-14, -60], [14, -130], [-24, -190], [26, -40]]) { c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 30, x - 2, y - 58); } strich(c, 5, HOLZD);
  }, L + 1);
  form(c, ell(18, -152, 21, 27), HOLZD, () => fleck(c, 18, -146, 15, 20, "#2c1a1c")); fleck(c, 13, -154, 5, 6, "#ffe27a"); fleck(c, 25, -154, 5, 6, "#ffe27a"); fleck(c, 13, -153, 2.2, 3, INK); fleck(c, 25, -153, 2.2, 3, INK);
  c.restore();
}
function efeu(c, P, k, dicht = 5, gr = 1) {                  // Ranke entlang P, wächst mit k
  const n = Math.max(1, Math.round((P.length - 1) * k)); if (k < 0.03) return;
  c.beginPath(); P.slice(0, n + 1).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 11, INK); strich(c, 5, MOOSD);
  const blatt = (x, y, r, w, h) => at(c, x, y, w, r, () => { shape(c, q => { q.moveTo(0, 6); q.quadraticCurveTo(-20, 8, -17, -8); q.quadraticCurveTo(-9, -8, -7, -14); q.quadraticCurveTo(0, -28, 7, -14); q.quadraticCurveTo(9, -8, 17, -8); q.quadraticCurveTo(20, 8, 0, 6); }, h ? MOOSH : MOOS, INK, 3.5); });
  for (let i = 0; i <= n; i++) { const [x, y] = P[i]; blatt(x + (i % 2 ? 11 : -11), y + 3, gr * (0.85 + 0.25 * ((i * 3) % 4) / 3), (i % 2 ? 1 : -1) * 0.9 + 0.2 * Math.sin(i * 5), (i * 5) % 3 === 0); }
}
// ---------- Köpfe mit offenem Mund und Bart ----------
function staunt(c, ch, r, dir, look, alt, farbe, blinzelt) {
  drawHead(c, ch, 0, 0, r, { dir, mood: "", look, t: 1, blink: blinzelt }); const fx = dir * r * 0.14;
  form(c, ell(fx, r * 0.47, r * 0.19, r * 0.23), "#7a1f2b", () => { fleck(c, fx, r * 0.68, r * 0.16, r * 0.12, "#ff7f8d"); c.fillStyle = "#fff"; c.fillRect(fx - r * 0.12, r * 0.2, r * 0.24, r * 0.12); }, 4.5);
  if (alt > 0.05) for (const d of [-1, 1]) at(c, fx + d * r * 0.3, -r * 0.36, d * 0.16, alt, () => { const l = [[-0.2, 0.02, 0.1], [-0.07, -0.04, 0.12], [0.08, -0.04, 0.12], [0.2, 0.03, 0.1], [d * 0.29, 0.1, 0.07]].map(q => q.map(v => v * r)); c.beginPath(); wolke(l)(c); strich(c, 8, INK); c.fillStyle = farbe; c.fill(); });
}
/** Schnurrbart über dem offenen Mund */
const schnauzer = (c, r, dir, k, col, dk) => at(c, dir * r * 0.14, r * 0.27, 0, k, () => form(c, q => { q.moveTo(0, -5); q.bezierCurveTo(-r * 0.12, -r * 0.13, -r * 0.42, -r * 0.08, -r * 0.55, r * 0.16); q.quadraticCurveTo(-r * 0.24, r * 0.16, 0, r * 0.04); q.quadraticCurveTo(r * 0.24, r * 0.16, r * 0.55, r * 0.16); q.bezierCurveTo(r * 0.42, -r * 0.08, r * 0.12, -r * 0.13, 0, -5); q.closePath(); }, col, () => fleck(c, 0, r * 0.16, r * 0.5, r * 0.07, dk), 4.5));
// ---------- Bärte aus einzelnen Strähnen ----------
/** Strähne entlang P: spitz angesetzt, bauchig, w0 breit, zur Spitze w1 */
function locke(P, w0, w1) { const o = [], u = [], n = P.length - 1; P.forEach(([x, y], i) => { const [ax, ay] = P[Math.max(0, i - 1)], [bx, by] = P[Math.min(n, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, q = i / n, w = mix(w0, w1, q ** 1.7) / 2 * mix(0.45, 1, smooth(q * 7)); o.push([x - (by - ay) / l * w, y + (bx - ax) / l * w]); u.push([x + (by - ay) / l * w, y - (bx - ax) / l * w]); }); return poly([...o, ...u.reverse()]); }
function straehnen(c, l, col, dk, sch) {
  for (const p of l) { c.beginPath(); p(c); strich(c, 13, INK); }
  l.forEach((p, i) => { shape(c, p, i === 0 || i === 2 || i === 5 ? dk : col, sch, 4); });
}
const bez = (a, b, c, d, q) => { const p = 1 - q; return [0, 1].map(i => p * p * p * a[i] + 3 * p * p * q * b[i] + 3 * p * q * q * c[i] + q * q * q * d[i]); };
/** Der weiße Bart: fällt breit und weich vom Kinn, biegt vor dem Sockel ab, läuft ganz vorn in Wellen übers Feld und rollt sich vor den Mäusen ein; k = Länge */
function langerBart(c, k, t) {
  const y0 = -R - 6, cx = SX + R * 0.14, f = smooth(k * 1.6), len = 608 * smooth((k - 0.25) / 0.75), P = [], st = 7;
  const wel = x => 41 + Math.sin((x - SX) / 47 - t * 3) * 7 * smooth((x - SX - 60) / 160);
  let x = SX + 20; for (; x < SX + 60 + len; x += st) P.push([x, wel(x)]);
  if (len > 60) { let a = 0, y = P[P.length - 1][1]; for (let i = 0; i < 40; i++) { a -= mix(0.07, 0.36, i / 40); const d = mix(6.4, 4, i / 40); x += Math.cos(a) * d; y += Math.sin(a) * d; P.push([x, y]); } }
  const n = P.length - 1, br = q => mix(34, 4, q ** 1.35) * Math.min(1, 0.4 + k), ob = [], un = []; P.forEach(([px, py], i) => { const [ax, ay] = P[Math.max(0, i - 1)], [bx, by] = P[Math.min(n, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, b = br(i / n); ob.push([px + (by - ay) / l * b, py - (bx - ax) / l * b]); un.push([px - (by - ay) / l * b, py + (bx - ax) / l * b]); });
  const lauf = q => { [...ob, ...[...un].reverse()].forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.closePath(); };
  // Fall vom Kinn: oben so breit wie das Kinn, unten weit ausgestellt mit runden Locken
  const Y = v => mix(y0 + R * 0.62, v > 54 ? 54 + (v - 54) * 0.5 : v, f), S1 = Math.sin(t * 3) * 3, fall = q => {
    q.moveTo(cx - 62, y0 + R * 0.34); q.bezierCurveTo(cx - 92, y0 + R * 0.74, cx - 96 * mix(0.6, 1, f), Y(6), cx - 104 * mix(0.5, 1, f) + S1, Y(30)); q.quadraticCurveTo(cx - 112 * f, Y(58), cx - 74 * f, Y(60)); q.quadraticCurveTo(cx - 62 * f, Y(78), cx - 30 * f, Y(70)); q.quadraticCurveTo(cx - 4, Y(88), cx + 30 * f, Y(75)); q.quadraticCurveTo(cx + 60, Y(88), cx + 100, Y(76)); q.quadraticCurveTo(cx + 160 * f, Y(80), cx + 210 * mix(0.4, 1, f), Y(wel(cx + 210) + 27));
    q.lineTo(cx + 214 * mix(0.4, 1, f), Y(wel(cx + 214) - 26)); q.bezierCurveTo(cx + 130, Y(20), cx + 88, y0 + R * 0.92, cx + 62, y0 + R * 0.34); q.quadraticCurveTo(cx + 40, y0 + R * 0.78, cx, y0 + R * 0.78); q.quadraticCurveTo(cx - 40, y0 + R * 0.78, cx - 62, y0 + R * 0.34); q.closePath(); };
  const teile = len > 60 ? [lauf, fall] : [fall]; for (const p of teile) { c.beginPath(); p(c); strich(c, 13, INK); } for (const p of teile) shape(c, p, SILBER, null);
  if (len > 60) inside(c, lauf, () => { c.beginPath(); P.forEach(([a, b], i) => { const w = br(i / n); c[i ? "lineTo" : "moveTo"](a, b + w * 0.95); }); strich(c, 17, SILBERD); for (const [o, a, e] of [[-0.25, 0.04, 0.8], [0.3, 0.12, 0.62]]) { c.beginPath(); for (let i = Math.round(n * a); i < n * e; i++) c.lineTo(P[i][0], P[i][1] + br(i / n) * o); strich(c, 4.5, SILBERS); } });
  inside(c, fall, () => { c.beginPath(); c.moveTo(cx - 110, Y(66)); c.quadraticCurveTo(cx - 10, Y(80), cx + 220, Y(84)); strich(c, 20, SILBERD); c.beginPath(); c.moveTo(cx - 98, y0 + 60); c.quadraticCurveTo(cx - 90, Y(20), cx - 100, Y(70)); strich(c, 24, SILBERD);
    // wenige geschwungene Strähnen, die der Biegung folgen
    c.beginPath(); for (const [a, h, b, e] of [[-34, 0.86, -52, 52], [-4, 0.92, -6, 58], [28, 0.88, 96, 60], [50, 0.76, 170, 48]]) { c.moveTo(cx + a, y0 + R * h); c.bezierCurveTo(cx + a * 1.25, Y(-6), cx + mix(a, b, 0.35), Y(e - 6), cx + b * f, Y(e)); } strich(c, 5, SILBERS); });
  if (k > 0.75) for (const [a, u] of [[SX + 330, 0], [SX + 585, 1]]) { const g = back((k - 0.75) / 0.2) * (u ? 1.2 : 1.45); at(c, a, wel(a) - 6, a, g, () => { c.beginPath(); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU; c.moveTo(Math.cos(w) * 9 + 6, Math.sin(w) * 9); c.arc(Math.cos(w) * 9, Math.sin(w) * 9, 6, 0, TAU); } strich(c, 6, INK); c.fillStyle = "#ffb3c4"; c.fill(); fleck(c, 0, 0, 6, 6, GOLD); }); }
}
/** Der graue Bart des Gegners fällt gerade herunter und liegt in Locken auf dem Boden, 0,0 = Kopfmitte */
function grauBart(c, k, t) {
  const l = []; for (let j = 0; j < 8; j++) { const v = (j - 3.5) / 3.5, P = [], a = [-R * 0.14 + v * R * 0.5, R * (0.76 - 0.26 * v * v)], yb = R + 8 + (1 - v * v) * 10, e = [a[0] + v * 74 * k, mix(a[1] + 30, yb, k)]; for (let i = 0; i <= 22; i++) { const q = i / 22, [x, y] = bez(a, [a[0] + v * 10, a[1] + 40 * k + 8], [a[0] + v * 16, yb * k + a[1] * (1 - k) + 14 * k], e, q); P.push([x + Math.sin(q * 7 + j * 1.7 + t * 3) * 5 * q, y - 12 * q ** 5 * Math.abs(v) * k]); } l.push([locke(P, 34, 3), Math.abs(v)]); }
  straehnen(c, l.sort((a, b) => b[1] - a[1]).map(q => q[0]), GRAU, GRAUD, GRAUS);
}
function nest(c, k, t) {                                     // 0,0 = Mitte Nest, drei Küken mit offenen Schnäbeln
  if (k <= 0.03) return;
  c.scale(k, k);
  for (const [x, y, r, col, ph] of [[-28, -28, 22, "#ffd85a", 0], [30, -26, 21, "#ffb8a0", 2], [2, -42, 24, "#9fdcf2", 4]]) at(c, x, y + Math.sin(t * 15 + ph) * 3, 0, 1, () => {
    c.beginPath(); for (const d of [-0.4, 0, 0.4]) { c.moveTo(0, -r + 3); c.lineTo(Math.sin(d) * 16, -r - 11); } strich(c, 4.5, INK); form(c, ell(0, 0, r, r), col, () => { fleck(c, 0, r, r, r * 0.5, "rgba(120,50,80,.25)"); fleck(c, r * 0.3, -r * 0.5, r * 0.4, r * 0.28, "rgba(255,255,255,.6)"); }, 4);
    fleck(c, -9, -5, 3.6, 4.4, INK); fleck(c, 9, -5, 3.6, 4.4, INK); shape(c, poly([[-9, 3], [0, -4], [9, 3], [0, 15]]), "#ff8f2e", INK, 3.5); fleck(c, 0, 4, 4.5, 4, "#8a2030");
  });
  form(c, q => { q.moveTo(-66, -16); q.quadraticCurveTo(0, 8, 66, -16); q.quadraticCurveTo(62, 26, 26, 30); q.lineTo(-26, 30); q.quadraticCurveTo(-62, 26, -66, -16); q.closePath(); }, "#b9793e", () => { c.beginPath(); const z = rng(9); for (let i = 0; i < 15; i++) { const x = z(-60, 50), y = z(-8, 28); c.moveTo(x, y); c.lineTo(x + z(18, 34), y + z(-9, 9)); } strich(c, 4, "#7a4522"); fleck(c, 10, -6, 60, 5, "#e8b06a", -0.1); });
  c.beginPath(); for (const [x, y, a, b] of [[-62, -10, -80, -24], [62, -10, 82, -20], [-54, 12, -76, 14], [54, 14, 74, 20]]) { c.moveTo(x, y); c.lineTo(a, b); } strich(c, 9, INK); strich(c, 4, "#b9793e");
}
// ---------- Mäuse, schauen nach +x, 0,0 = Boden ----------
function maus(c, fell, jacke, t, o = {}) {
  const dk = K.shade(fell, -0.2);
  c.beginPath(); c.moveTo(-20, -8); c.bezierCurveTo(-52, 4, -50, -30, -36, -36); strich(c, 10, INK); strich(c, 4.5, "#f29aa8");
  for (const x of [-9, 11]) form(c, ell(x + 3, -3, 12, 6), "#f29aa8", null, 3.5);
  form(c, q => { q.moveTo(-15, -46); q.bezierCurveTo(-32, -26, -28, -5, 0, -5); q.bezierCurveTo(28, -5, 28, -28, 14, -46); q.closePath(); }, jacke, () => { fleck(c, 0, -5, 34, 11, "rgba(40,10,60,.25)"); if (o.rock) { c.fillStyle = "#fff"; for (let i = -2; i < 3; i++) fleck(c, i * 11, -18 + (i % 2) * 7, 2.6, 2.6, "#fff"); } }, 4);
  if (!o.rock) form(c, box(-33, -44, 21, 28, 7), o.ranzen || "#e2452f", () => { c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(-32, -33, 20, 4); }, 4);
  c.save(); c.translate(3, -62 + (o.nick || 0)); c.rotate(o.rot || 0);
  form(c, ell(17, -21, 15, 16), fell, () => fleck(c, 18, -19, 9, 10, "#f7b3bc"), 4);
  form(c, q => { q.moveTo(-22, 0); q.bezierCurveTo(-24, -26, 14, -30, 25, -12); q.quadraticCurveTo(42, -6, 42, 2); q.quadraticCurveTo(30, 22, 2, 20); q.quadraticCurveTo(-20, 20, -22, 0); q.closePath(); }, fell, () => { fleck(c, 6, 19, 30, 8, dk); fleck(c, 28, 9, 18, 9, "#fff1dc"); }, 4);
  form(c, ell(-13, -19, 18, 19), fell, () => fleck(c, -12, -17, 11, 12, "#f7b3bc"), 4);
  fleck(c, 42, -1, 5.5, 5, "#e2506a"); form(c, ell(26, 12, 5.5, o.rock ? 4 : 6.5), "#8a2030", null, 3);
  if (o.rock) { form(c, ell(15, -5, 10, 10), "#eafaff", null, 4); fleck(c, 17, -4, 4, 5, INK); c.beginPath(); c.moveTo(5, -6); c.lineTo(-12, -10); strich(c, 4, INK); form(c, ell(-6, -32, 12, 10), "#d9d3e0", null, 4); }
  else { fleck(c, 14, -5, 6.5, 8, INK); fleck(c, 16, -8, 2.4, 2.8, "#fff"); if (o.kappe) { form(c, q => { q.moveTo(-14, -15); q.quadraticCurveTo(-2, -40, 18, -20); q.lineTo(32, -17); q.lineTo(30, -12); q.quadraticCurveTo(8, -20, -14, -15); q.closePath(); }, o.kappe, null, 4); } }
  c.restore();
}
/** Ball als Ausstellungsstück: hoher Sockel mit Schild, Lichtkegel der Abendsonne, Kordel davor */
function museum(c, s, k, t, moos) {
  const kk = clamp(k, 0, 1.1), BR = mix(34, 58, clamp(k, 0, 1)), HO = 182 * kk, by = -HO - BR + 4;
  if (k > 0.02) {
    c.save(); c.globalAlpha *= clamp(k, 0, 1) * (0.9 + 0.1 * Math.sin(t * 8)); c.fillStyle = lin(c, -640, 10, [[0, "rgba(255,250,205,0)"], [0.4, "rgba(255,250,205,.5)"], [1, "rgba(255,244,180,.32)"]]); c.beginPath(); c.moveTo(BX + 120, -640); c.lineTo(BX + 190, -640); c.lineTo(BX + 112, 6); c.lineTo(BX - 112, 6); c.fill(); fleck(c, BX, 6, 112, 15, "rgba(255,248,200,.5)"); c.restore(); glow(c, BX, by, 130, "255,250,210", 0.8 * clamp(k, 0, 1));
    at(c, BX, 0, 0, 1, () => {
      form(c, box(-72, -20, 144, 28, 5), "#efe0c6", () => { c.fillStyle = "#c4a884"; c.fillRect(-80, 0, 160, 12); }, L); form(c, box(-50, -170, 100, 152, 3), "#fbf1de", () => { c.fillStyle = "#cfb693"; c.fillRect(-52, -172, 26, 160); c.fillStyle = "#fffaf0"; c.fillRect(30, -172, 10, 160); }, L); form(c, box(-66, -184, 132, 20, 5), "#fff6e6", () => { c.fillStyle = "#d8c09c"; c.fillRect(-70, -170, 140, 10); }, L);
      form(c, box(-41, -146, 82, 46, 6), GOLD, () => { c.fillStyle = "#ffe99a"; c.fillRect(-44, -146, 90, 8); }, 4.5); at(c, 0, 0, 0, s.dir, () => { c.font = "34px 'Lilita One'"; c.textAlign = "center"; c.fillStyle = INK; c.fillText("TOR", 0, -111); }, 1);
    }, kk);
  }
  drawBall(c, s.skin, BX, by, BR, 0.35);
  if (moos > 0.03) { const f = BR / 42; inside(c, ell(BX, by, BR + 1), () => { const l = [[-34, -26, 20], [-14, -38, 22], [10, -40, 20], [32, -28, 18], [-42, -4, 14], [40, -8, 12]].map(([x, y, r]) => [BX + x * f, by + (y - 14 * (1 - moos)) * f, r * moos * f]); c.beginPath(); wolke(l)(c); strich(c, 6, MOOSD); c.fillStyle = MOOS; c.fill(); for (const [x, y, r] of l) fleck(c, x + 4, y - 4, r * 0.5, r * 0.4, MOOSH); }); shape(c, ell(BX, by, BR), null, INK, L);
    for (const [x, h, w] of [[-13, 32, -0.2], [15, 23, 0.3]]) at(c, BX + x * f, by - BR + 3, w, moos * f, () => { rohr(c, q => { q.moveTo(0, 4); q.lineTo(0, -h + 10); }, 6, "#fff3dc"); form(c, q => { q.moveTo(-15, -h + 12); q.quadraticCurveTo(-13, -h - 10, 0, -h - 10); q.quadraticCurveTo(13, -h - 10, 15, -h + 12); q.closePath(); }, "#ff6a5a", () => { fleck(c, -5, -h, 3.5, 3, "#fff"); fleck(c, 6, -h + 4, 3, 2.6, "#fff"); }, 4); }); }
  if (k > 0.02) at(c, BX, 8, 0, k, () => {
    c.beginPath(); c.moveTo(-92, -64); c.quadraticCurveTo(0, -4, 92, -64); strich(c, 20, INK); strich(c, 11, "#d6304c");
    for (const x of [-92, 92]) { form(c, q => { q.ellipse(x, 2, 22, 8, 0, 0, TAU); }, GOLDD, null, 4); rohr(c, q => { q.moveTo(x, 0); q.lineTo(x, -70); }, 10, GOLD); form(c, ell(x, -82, 14, 14), GOLD, () => fleck(c, x - 4, -86, 5, 4, "#fff6c0"), 4); }
  });
}
/** Eckfahne steckt in einer Astgabel, großes zerschlissenes Tuch mit Stern; 0,0 = Gabel */
function astfahne(c, s, k, t) {
  const w = Math.sin(t * 6) * 5; at(c, 0, 0, 0, k, () => {
    rohr(c, q => { q.moveTo(-20, 62); q.lineTo(34, -236); }, 12, "#c06a40");
    form(c, q => { q.moveTo(34, -234); q.quadraticCurveTo(84, -262 + w, 122, -236); q.quadraticCurveTo(158, -214, 196, -232 - w); q.lineTo(178, -196); q.lineTo(196, -178); q.lineTo(172, -158); q.lineTo(182, -126 - w); q.quadraticCurveTo(142, -112, 106, -134); q.quadraticCurveTo(66, -152 + w, 18, -128); q.closePath(); }, s.col, () => { fleck(c, 110, -116, 120, 20, "rgba(70,20,40,.28)"); fleck(c, 60, -236, 50, 9, "rgba(255,255,255,.25)", -0.1); shape(c, star(98, -184 + w * 0.4, 14, 33, 5), "#fff6e6", null); }, 5.5);
    form(c, ell(150, -140, 7, 6), "#f5a060", null, 3.5);
    // vordere Zinke der Gabel klemmt den Stock ein
    form(c, q => { q.moveTo(-44, 40); q.quadraticCurveTo(-4, 26, 14, -6); q.quadraticCurveTo(26, -34, 48, -50); q.lineTo(60, -36); q.quadraticCurveTo(42, -16, 34, 6); q.quadraticCurveTo(20, 40, -16, 52); q.closePath(); }, HOLZ, () => fleck(c, 14, 14, 30, 7, HOLZH, -0.9), 5);
    for (const [x, y, a] of [[56, -48, 0.7], [44, -60, -0.2]]) at(c, x, y, a, 1.2, () => shape(c, q => { q.moveTo(0, 4); q.quadraticCurveTo(-13, -10, 0, -28); q.quadraticCurveTo(13, -10, 0, 4); }, LAUBH, INK, 3.5));
  });
}
export default {
  name: "Hundert Jahre später", satz: "Das Tor ist so schön, dass alle hundert Jahre lang weiterstaunen.",
  momente: [0.3, 0.71, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 530, ball: true, react: { opp: "hjWeg", me: "hjWeg" }, reaktionen: { hjWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { feld(c, s, () => himmel(c, s, s.t)); },
    front(c, s, a) {
      const t = s.t, S = startX(s, s.i), O = startX(s, 1 - s.i), gc = COL[s.i ? "p1" : "p2"], weg = aus(s, 0.18), w = smooth((t - 0.38) / 0.5) * weg, da = smooth((t - 0.06) / 0.22);
      einmal(s, "wuchs", 0.42, () => { a.shake(8); K.staub(s, a, 190 * s.gr, 110, 10, "rgba(200,170,110,.8)"); });
      feld(c, s, () => {
        const nah = mix(0.76, 1, smooth((t - 0.76) / 0.14)), ek = nah * back((t - 0.42) / 0.48) * weg, kr = nah * back((t - 0.5) / 0.42) * weg;
        if (ek > 0.02) { K.schatten(c, BAUM + 4, 140 * clamp(ek, 0, 1), 0.28, 8); at(c, BAUM, 0, 0, 1, () => { eiche(c, ek, t); if (kr > 0.05) { at(c, 0, 0, 0, mix(0.2, 1, clamp(kr, 0, 1.1)), () => laub(c, AST, 1, t), ek); at(c, 0, 0, 0, mix(0.2, 1, clamp(kr, 0, 1.1)), () => laub(c, KRONE, 1, t), ek); } }); }
        const fa = back((t - 0.8) / 0.16) * weg; if (fa > 0.03) at(c, BAUM + 392, -346, 0, 1, () => astfahne(c, s, fa, t));
        // Efeu am Tor
        const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
        efeu(c, reihe(12, q => [-2 + Math.sin(q * 9) * 7, 4 - q * 208]), clamp(w * 1.5, 0, 1)); efeu(c, reihe(8, q => [-8 - q * 96, -204 + Math.sin(q * 8) * 6]), clamp(w * 2 - 0.9, 0, 1), 5, 0.9);
        // Blätter rieseln
        if (t > 0.8) for (let i = 0; i < 9; i++) { const q = ((i * 0.37 + t * 0.55) % 1); c.save(); c.globalAlpha *= weg * smooth((t - 0.8) / 0.1) * smooth(q * 8) * smooth((1 - q) * 6); at(c, 60 + i * 128 + Math.sin(q * 9 + i) * 24, mix(-420, -20, q), q * 8 + i, 1, () => shape(c, q2 => { q2.moveTo(-12, 0); q2.quadraticCurveTo(0, -11, 13, 0); q2.quadraticCurveTo(0, 11, -12, 0); }, i % 2 ? LAUBG : "#f0913c", INK, 3)); c.restore(); }
        const sx = mix(S, SX, da), ox = mix(O, OX, da), hs = -Math.sin(da * Math.PI) * 46, y = -R - 6, gz = mix(mix(56 / R, 0.68, da), 1, smooth((t - 0.76) / 0.16)), hy = -(R + 6) * gz;
        for (const x of [sx, ox]) K.schatten(c, x, 92 * gz, 0.28, 4);
        museum(c, s, back((t - 0.84) / 0.16) * weg, t, clamp(w * 1.3 - 0.2, 0, 1));
        // Schütze in ewiger Jubelpose, eine Ranke ums Handgelenk
        const bart = smooth((t - 0.42) / 0.5) * weg, arm = eo((t - 0.1) / 0.16) * smooth((s.dur - t) / 0.12), wip = Math.sin(t * 7) * 0.02 * (t > 0.3 ? 1 : 0);
        at(c, sx, hy + hs, wip, gz, () => {
          for (const d of [-1, 1]) { rohr(c, q => { q.moveTo(d * 84, 6); q.quadraticCurveTo(d * 158, 6, d * 156, -20 - 104 * arm); }, 24, s.col); hand(c, d * 156, -26 - 112 * arm, 27); }
          if (w > 0.4) efeu(c, [[170, -66], [146, -78], [168, -92], [148, -104]], (w - 0.4) * 1.7, 5, 0.85);
          staunt(c, s.ch, R, 1, -0.35, w, SILBER); if (bart < 0.5) drawWornShoe(c, undefined, 15, R * 0.98, 36, 1, s.col, 0, t);
        });
        // Gegner staunt auch noch, auf dem Kopf brüten Vögel
        at(c, ox, hy + hs, -wip, gz, () => { staunt(c, s.gegner, R, -1, Math.PI + 0.35, w, GRAU, t > 1.25 && t < 1.37); if (bart < 0.5) drawWornShoe(c, undefined, -15, R * 0.98, 36, -1, gc, 0, t); if (bart > 0.02) { grauBart(c, bart, t); schnauzer(c, R, -1, bart, GRAU, GRAUD); } at(c, 0, -R - 14, 0, 1.12, () => nest(c, back((t - 0.8) / 0.16) * weg, t)); });
        // Mäuseklasse: drei Kinder in einer Reihe, das vordere fotografiert, das mittlere staunt hinauf zum Ball
        const M = [[1232, "#a99bb8", "#3f8fd6", "#e2452f", 0, -0.12], [1332, "#e6dccf", "#d65a9a", "#f2b63c", "#3fb0b8", -0.5], [1422, "#c9a27c", "#f2b63c", "#8c62c9", "#d6304c", -0.2]];
        M.forEach(([x, f, j, ra, ka, ro], i) => { const an = eo((t - 0.84 - i * 0.025) / 0.2) * weg, l = an < 1; if (an > 0.01) at(c, mix(1800, x, an), -4 - (l ? Math.abs(Math.sin(t * 34 + i)) * 13 : Math.max(0, Math.sin(t * 13 + i * 2)) * 4), 0, -1.12, () => { maus(c, f, j, t, { ranzen: ra, kappe: ka, rot: ro }); if (i === 0) { form(c, box(30, -74, 27, 21, 4), "#3a3f5c", null, 4); form(c, ell(57, -63, 7, 8), "#bfe6ff", null, 3.5); hand(c, 36, -52, 6); } }, 1.12); });
        const bz = smooth((t - 1.2) / 0.03) * (1 - smooth((t - 1.24) / 0.1)); if (bz > 0.02) { glow(c, 1158, -74, 190, "255,255,240", 0.8 * bz); shape(c, star(1158, -74, 12 * bz, 56 * bz, 8, 0.2), "#fff", INK, 4); }
        if (bart > 0.02) { at(c, sx, 0, 0, gz, () => { c.translate(-SX, 0); langerBart(c, bart, t); }); at(c, sx, hy + hs, wip, gz, () => schnauzer(c, R, 1, bart, SILBER, SILBERD)); }
        // Die Lehrerin steht vorn am Sockel und zeigt mit dem Stock auf den Ball
        const an = eo((t - 0.82) / 0.2) * weg; if (an > 0.01) at(c, mix(1720, 862, an), 14 - (an < 0.98 ? Math.abs(Math.sin(t * 30)) * 12 : 0), 0, -1.4, () => { rohr(c, q => { q.moveTo(26, -44); q.lineTo(62, -148 + Math.sin(t * 13) * 4); }, 5.5, "#c98a4c"); maus(c, "#cfc6d8", "#b5476f", t, { rock: true, rot: -0.22 }); hand(c, 27, -46, 7); }, 1.4);
        // Abendlicht von links über allem
        const al = smooth((t - 0.75) / 0.2) * weg; if (al > 0.01) { c.save(); c.globalAlpha *= al; glow(c, 1000, -330, 620, "255,214,120", 0.22, 0.8); c.restore(); }
      });
    },
  },
};
