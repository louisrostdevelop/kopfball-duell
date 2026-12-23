// Schwerer als Elefant: Der Ball auf der Wippe reicht nicht. Dann setzt sich ein Spatz dazu, und der Elefant hebt ab.
import * as K from "../kit.js";
const { COL, FT, G, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, inside, lin, mix, poly, rng, rohr, schatten, shape, smooth, staub, strich } = K;
const L = 5, GRAU = "#8d9bb8", GRAUL = "#b7c3da", GRAUD = "#62708f", ROSA = "#ff9db4", ROSAD = "#e0708f", OCKER = "#e2a94a", OCKERL = "#f6cf7a", OCKERD = "#a96f28", HOLZ = "#a5622f", HOLZL = "#d3914f", HOLZD = "#6d3b1b", BAST = "#ffe0a3", GRUEN = "#8fae3a";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const figur = (c, ch, col, r, o = {}) => { drawHead(c, ch, 0, -r, r, { dir: 1, look: 0, t: 1, ...o }); drawWornShoe(c, undefined, (o.dir || 1) * r * 0.16, -r * 0.08 + (o.sy || 0), r * 0.4, o.dir || 1, col, o.srot || 0, 1); };
/** Weiche Kurve durch Punkte */
const kurve = (P, n = 8) => { const o = [], g = i => P[clamp(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const f = j / n; o.push([0, 1].map(k => { const [a, b, e, h] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return b + 0.5 * f * (e - a + f * (2 * a - 5 * b + 4 * e - h + f * (3 * (b - e) + h - a))); })); } o.push(P[P.length - 1]); return o; };
/** Schlauch, der von w0 auf w1 schmaler wird: Ränder und Mitte */
const schlauch = (pts, w0, w1) => { const li = [], re = [], n = pts.length - 1; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = mix(w0, w1, i / n), nx = (b[1] - a[1]) / d * w, ny = -(b[0] - a[0]) / d * w; li.push([x + nx, y + ny]); re.push([x - nx, y - ny]); }); return { li, re }; };

const PX = 610, PY = -96, HALB = 335, UNTENE = 0.27, KRACH = -0.3, RB = 46, BD = -274, PLUMPS = 0.52, BUMS = 0.88;
/** Winkel der Wippe: Elefant landet, Ball ändert nichts, Spatz kippt alles */
const winkel = t => {
  if (t < 0.2) return 0.02;
  if (t < BUMS) return UNTENE * back((t - 0.2) / 0.12) - 0.018 * Math.sin(clamp((t - PLUMPS) / 0.16, 0, 1) * Math.PI);
  const k = t - BUMS; return mix(UNTENE, KRACH, Math.min(1, k / 0.075) ** 1.5) + (k > 0.075 ? Math.sin((k - 0.075) * 42) * 0.035 * Math.exp(-(k - 0.075) * 11) : 0);
};
const aufBalken = (a, d, n) => [PX + Math.cos(a) * d + Math.sin(a) * n, PY + Math.sin(a) * d - Math.cos(a) * n];

// ---------- Elefant (schaut nach +x) ----------
function bein(c, x, y, w, l, dunkel) {
  const p = q => { q.moveTo(-31, -18); q.lineTo(-32, l - 14); q.quadraticCurveTo(-34, l, -20, l); q.lineTo(24, l); q.quadraticCurveTo(38, l, 35, l - 14); q.lineTo(32, -18); q.closePath(); };
  at(c, x, y, w, 1, () => { form(c, p, dunkel ? GRAUD : GRAU, () => { if (!dunkel) { fleck(c, -30, l * 0.6, 15, l, GRAUD); fleck(c, 14, l * 0.4, 8, l * 0.5, GRAUL); } for (const f of [-10, 9, 27]) shape(c, ell(f, l + 1, 9, 10), "#fff3e2", INK, 3); }); });
}
function elefant(c, o) {
  const { schock: z, t, weh } = o, B = (steh, flug) => mix(steh, flug, z) + z * Math.sin(t * 22 + flug * 5) * 0.09;
  // Schwanz
  const sw = kurve([[-128, -22], mix2([-158, 0], [-146, -34], z), mix2([-160, 44], [-164, -56], z), mix2([-168, 62], [-184, -66], z)]);
  c.beginPath(); sw.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 17, INK); strich(c, 8, GRAU);
  at(c, ...sw[sw.length - 1], mix(1.4, 3.3, z), 1, () => shape(c, q => { q.moveTo(-6, -8); q.quadraticCurveTo(26, -20, 34, -6); q.lineTo(24, 0); q.lineTo(36, 10); q.quadraticCurveTo(14, 18, -6, 8); q.closePath(); }, "#3f4a68", INK, 4));
  bein(c, -58, 52, B(0, 0.42), 98, true); bein(c, 88, 48, B(0, -1.12), 102, true);
  const leib = q => { q.moveTo(-138, -10); q.bezierCurveTo(-138, -112, -60, -124, 10, -112); q.bezierCurveTo(100, -106, 138, -50, 130, 18); q.bezierCurveTo(118, 92, -10, 108, -74, 90); q.bezierCurveTo(-122, 76, -138, 40, -138, -10); };
  bein(c, -96, 50, B(0, 1.02), 100); bein(c, 56, 60, B(0, -0.52), 92);
  form(c, leib, lin(c, -120, 104, [[0, GRAUL], [0.35, GRAU], [0.75, GRAU], [1, GRAUD]]), () => {
    fleck(c, -40, -98, 74, 13, "rgba(255,255,255,.4)", -0.05);
    c.beginPath(); c.moveTo(-126, 40); c.quadraticCurveTo(-96, 20, -66, 36); c.moveTo(-20, 74); c.quadraticCurveTo(20, 86, 58, 70); strich(c, 4, "rgba(60,70,100,.5)");
  }, L + 1);
  // Kopf
  at(c, 104, -58, mix(0.02, -0.2, z) + (o.nick || 0), 1.12, () => {
    const ohr = (f, k) => at(c, f * 44, -14, f * mix(0.16, -0.5, z) + f * z * Math.sin(t * 24) * 0.12, k, () => {
      const p = q => { q.moveTo(0, -30); q.bezierCurveTo(f * 26, -86, f * 118, -84, f * 122, -14); q.bezierCurveTo(f * 124, 40, f * 78, 92, f * 48, 74); q.bezierCurveTo(f * 26, 62, f * 14, 40, 0, 34); q.closePath(); };
      form(c, p, GRAU, () => { fleck(c, f * 60, 80, 70, 26, GRAUD); fleck(c, f * 62, -68, 44, 9, GRAUL, f * 0.05); }, L + 1);
      const i = q => { q.moveTo(f * 14, -18); q.bezierCurveTo(f * 36, -62, f * 100, -58, f * 102, -10); q.bezierCurveTo(f * 102, 30, f * 74, 68, f * 52, 56); q.bezierCurveTo(f * 34, 44, f * 24, 26, f * 14, 20); q.closePath(); };
      shape(c, i, ROSA, null); inside(c, i, () => fleck(c, f * 30, 10, 34, 70, ROSAD));
    });
    at(c, mix(0, -26, z), mix(0, -34, z), -0.95 * z, 1, () => ohr(1, mix(0.72, 0.58, z))); ohr(-1, mix(0.95, 1.14, z));
    const kopf = q => { q.moveTo(0, -78); q.bezierCurveTo(48, -80, 76, -46, 72, -4); q.bezierCurveTo(70, 34, 42, 58, 8, 58); q.bezierCurveTo(-34, 58, -66, 34, -66, -8); q.bezierCurveTo(-66, -50, -40, -78, 0, -78); };
    // Mund offen vor Schreck
    form(c, kopf, lin(c, -78, 58, [[0, GRAUL], [0.45, GRAU], [1, GRAUD]]), () => { fleck(c, -12, -64, 34, 8, "rgba(255,255,255,.5)", -0.12); for (const x of [-42, 60]) fleck(c, x, 18, 13, 9, "rgba(255,120,150,.55)"); }, L + 1);
    if (z > 0.3) shape(c, ell(8, 44, 19 * z, 15 * z), "#7a2440", INK, 4);
    for (const [x, w] of [[-14, 0.25], [mix(44, 36, z), -0.25]]) at(c, x - 6 * z, 40, w, 1, () => shape(c, q => { q.moveTo(-8, -6); q.quadraticCurveTo(-9, 20, 2, 27); q.quadraticCurveTo(11, 14, 8, -6); q.closePath(); }, "#fff6e4", INK, 4));
    // Augen: gelangweilt halb zu oder rund wie Teller
    for (const x of [mix(-20, -38, z), mix(36, 13, z)]) {
      const r = mix(15, 21, z), y = -20 - 4 * z; shape(c, ell(x, y, r, r * 1.1), "#fff", INK, 4);
      const bx = mix(5, 4, z), by = mix(5, 7, z) - (o.oben || 0) * 7; shape(c, ell(x + bx, y + by, mix(7.5, 6, z)), INK, null); shape(c, ell(x + bx + 2, y + by - 3, 2.4), "#fff", null);
      if (z < 0.5) { inside(c, ell(x, y, r + 1, r * 1.1 + 1), () => { c.fillStyle = GRAU; c.fillRect(x - 30, y - 30, 60, mix(29, 0, z * 2)); }); c.beginPath(); c.moveTo(x - r, y - 1); c.lineTo(x + r, y - 1); strich(c, 4.5, INK); shape(c, ell(x, y, r, r * 1.1), null, INK, 4); }
      c.beginPath(); const h = z * 26; c.moveTo(x - 15, y - 25 - h * 0.65); c.quadraticCurveTo(x, y - 27 - h * 1.1, x + 15, y - 25 - h * 0.65); strich(c, 7, INK);
    }
    // Rüssel: hängt oder wird zum Fragezeichen
    const R0 = [[12, 10], [22, 46], [26, 84], [32, 116], [58, 126], [72, 108], [70, 100]], R1 = [[44, 6], [86, 32], [132, 34], [164, 6], [172, -32], [200, -62], [240, -56]];
    const pts = kurve(R0.map((p, i) => mix2(p, R1[i], z))), { li, re } = schlauch(pts, mix(23, 25, z), mix(14, 10, z));
    const p = q => { li.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); const e = pts[pts.length - 1], f = li[li.length - 1]; const w = Math.atan2(f[1] - e[1], f[0] - e[0]); q.arc(e[0], e[1], mix(14, 10, z), w, w + Math.PI, false); [...re].reverse().forEach(([x, y]) => q.lineTo(x, y)); q.arc(pts[0][0], pts[0][1], mix(23, 25, z), 0.4, Math.PI * 2 - 0.4); };
    c.beginPath(); p(c); c.closePath(); strich(c, 12, INK); c.fillStyle = GRAU; c.fill();
    inside(c, p, () => { c.beginPath(); re.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); strich(c, 11, z > 0.5 ? GRAUD : GRAUD); c.beginPath(); for (let i = 8; i < pts.length - 5; i += 5) { c.moveTo(...li[i]); c.lineTo(mix(li[i][0], re[i][0], 0.55), mix(li[i][1], re[i][1], 0.55)); } strich(c, 3.5, "rgba(50,60,90,.6)"); });
    const e = pts[pts.length - 1]; shape(c, ell(e[0], e[1], mix(6, 5, z), 5), "#4a3350", null);
  });
}
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

// ---------- Wippe ----------
function scheibe(c, x, y, r) { form(c, ell(x, y, r), HOLZ, () => { fleck(c, x, y, r - 9, r - 9, BAST); }, L + 1); for (const k of [0.62, 0.4, 0.18]) { c.beginPath(); c.arc(x + 1, y, r * k, 0.3, TAU - 0.2); strich(c, 3, HOLZL); } c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * 0.6, y - r * 0.35); strich(c, 3, HOLZD); }
function balken(c) {
  const p = q => { q.moveTo(-HALB, -13); q.lineTo(HALB, -15); q.quadraticCurveTo(HALB + 16, 2, HALB, 17); q.lineTo(-HALB, 15); q.quadraticCurveTo(-HALB - 14, 0, -HALB, -13); };
  form(c, p, HOLZ, () => { c.fillStyle = HOLZL; c.fillRect(-HALB - 20, -20, HALB * 2 + 40, 13); c.fillStyle = HOLZD; c.fillRect(-HALB - 20, 8, HALB * 2 + 40, 12); const z = rng(4); c.beginPath(); for (let i = 0; i < 14; i++) { const x = -HALB + 20 + i * 47, y = z(-4, 6); c.moveTo(x, y); c.lineTo(x + z(14, 32), y + z(-1, 1)); } strich(c, 3.4, HOLZD); }, L + 1);
  for (const x of [-26, 26]) form(c, box(x - 9, -21, 18, 42, 5), OCKERL, () => { c.beginPath(); for (let y = -16; y < 22; y += 8) { c.moveTo(x - 9, y + 4); c.lineTo(x + 9, y - 2); } strich(c, 3, OCKERD); }, 4);
}
function gras(c, x, k, z) { for (const [dx, h, b] of [[-15, 30, -13], [15, 32, 12], [0, 46, 1]]) shape(c, q => { q.moveTo(x + dx - 8, 8); q.quadraticCurveTo(x + dx - 6, -h * 0.5 * k, x + dx + b + z, -h * k); q.quadraticCurveTo(x + dx + 8, -h * 0.4 * k, x + dx + 9, 8); q.closePath(); }, dx ? "#d8c04a" : "#f3e06a", INK, 4); }

// ---------- Spatz: ganz wichtig ----------
function spatz(c, x, y, k, flieg, t, stolz) { for (const rand of [true, false]) spatzBild(c, x, y, k, flieg, t, stolz, rand); }
function spatzBild(c, x, y, k, flieg, t, stolz, rand) {
  const fl = Math.sin(t * 34) * flieg, teil = (pfad, col, innen, lw) => (rand ? shape(c, pfad, "#fff", "#fff", 13) : form(c, pfad, col, innen, lw));
  at(c, x, y, flieg * -0.25, k, () => {
    c.beginPath(); for (const f of [-5, 5]) { c.moveTo(f, -10); c.lineTo(f + 1, 0); c.lineTo(f + 6, 0); } strich(c, rand ? 12 : 4, rand ? "#fff" : INK);
    teil(poly([[-12, -20], [-34, -26 - 8 * stolz], [-31, -14 - 8 * stolz], [-10, -11]]), "#7a4a28", null, 3.5);
    teil(q => { q.moveTo(-14, -20); q.bezierCurveTo(-16, -42, -4, -46, 6, -42); q.bezierCurveTo(26 + 7 * stolz, -38, 24 + 5 * stolz, -8, 4, -7); q.bezierCurveTo(-8, -7, -14, -12, -14, -20); }, "#c07a3e", () => fleck(c, 17, -20, 13 + 4 * stolz, 18, "#fff0d2"), 4);
    teil(ell(5, -51, 16, 14.5), "#c07a3e", () => { fleck(c, 5, -64, 18, 8, "#7a3f1c"); fleck(c, 12, -43, 11, 6, "#fff0d2"); }, 4);
    teil(poly([[19, -56], [36, -52], [19, -46]]), "#ffb627", null, 3.5);
    if (!rand) {
      if (stolz > 0.5) { c.beginPath(); c.arc(11, -52, 4.6, Math.PI * 1.05, Math.PI * 1.95); strich(c, 3.6, INK); } else { shape(c, ell(11, -53, 5, 5.6), "#fff", INK, 2.6); shape(c, ell(12.4, -52.5, 2.3), INK, null); }
      c.beginPath(); c.moveTo(4, -61); c.lineTo(16, -63); strich(c, 3.4, INK);
    }
    // Flügel: flattert oder in die Hüfte gestemmt
    if (flieg > 0.3) teil(q => { q.moveTo(-6, -34); q.quadraticCurveTo(-24, -44 - fl * 34, -42, -38 - fl * 44); q.quadraticCurveTo(-18, -12 - fl * 8, 8, -24); q.closePath(); }, "#8a5228", null, 3.6);
    else teil(q => { q.moveTo(-2, -36); q.quadraticCurveTo(-27, -34, -21, -21); q.lineTo(1, -15); q.quadraticCurveTo(-9, -22, 2, -28); q.closePath(); }, "#8a5228", null, 3.6);
  });
}
/** Gerade Tempolinie: unten breit, oben spitz */
function tempo(c, x0, y0, x1, y1, b) { const p = poly([[x0 - b, y0], [x1, y1], [x0 + b, y0]]); shape(c, p, INK, INK, 8); shape(c, p, "#fff", "#fff", 1.5); }
/** Flache helle Staubwolke mit Puffrand */
function puff(c, x, y, r, k) {
  if (k <= 0 || k >= 1) return; const g = r * (0.55 + 0.6 * eo(k)) * (1 - 0.7 * k ** 3), B = [[-1.25, 0, 0.42], [-0.62, -0.26, 0.58], [0.12, -0.4, 0.68], [0.82, -0.18, 0.54], [1.35, 0.04, 0.36]];
  const p = d => { c.beginPath(); for (const [a, b, q] of B) { c.moveTo(x + a * g + q * g + d, y + b * g); c.arc(x + a * g, y + b * g, q * g + d, 0, TAU); } };
  p(4); c.fillStyle = INK; c.fill(); p(0); c.fillStyle = "#e6cd98"; c.fill(); c.save(); p(0); c.clip(); c.translate(-g * 0.05, -g * 0.17); p(0); c.fillStyle = "#fffaea"; c.fill(); c.restore();
}
function zeigehand(c, x, y, r) { at(c, x, y, r, 1, () => { rohr(c, q => { q.moveTo(-34, 6); q.quadraticCurveTo(-16, 8, 0, 2); }, 11, "#fff"); rohr(c, q => { q.moveTo(8, -3); q.lineTo(31, -6); }, 9, "#fff"); form(c, box(-9, -13, 27, 27, 11), "#fff", () => fleck(c, 4, 14, 18, 7, "#cfd8ea"), 4); c.beginPath(); c.moveTo(6, -4); c.lineTo(30, -6); strich(c, 8, "#fff"); c.beginPath(); c.moveTo(12, 3); c.lineTo(17, 3); c.moveTo(11, 9); c.lineTo(15, 9); strich(c, 3, INK); }); }

function wolke(c, x, y, r, k) { if (k <= 0 || k >= 1) return; const g = r * (0.5 + 0.7 * eo(k)) * (1 - 0.65 * k * k); c.beginPath(); for (const [a, b, q] of [[0, 0, 1], [0.8, 0.2, 0.7], [-0.8, 0.25, 0.65]]) { c.moveTo(x + a * g + g * q, y + b * g); c.arc(x + a * g, y + b * g, g * q, 0, TAU); } strich(c, 9, INK); c.fillStyle = "#f3d9a4"; c.fill(); c.save(); c.clip(); fleck(c, x, y + g * 0.9, g * 1.9, g * 0.5, "#d3a868"); c.restore(); }

export default {
  name: "Schwerer als Elefant", satz: "Der Ball ist viel zu leicht. Dann setzt sich noch ein Spatz dazu.",
  momente: [0.485, 0.72, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 470, ball: true, react: { opp: "elWeg", me: "elWeg" }, reaktionen: { elWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s) {
      // Savannensonne geht hinter dem Feld auf: ruhiger, heller Grund für den Elefanten, die Videotafel liegt dahinter
      const k = s.t - BUMS, g = eo(k / 0.2) * aus(s, 0.16); if (k <= 0 || g <= 0) return;
      c.save(); c.beginPath(); c.rect(-900, -900, 3600, FT + 900); c.clip(); c.fillStyle = `rgba(52,14,40,${0.55 * g})`; c.fillRect(-900, -900, 3600, FT + 900);
      const p = K.welt(s, 850, 0), y = mix(FT + 420, 92, back(k / 0.24) * aus(s, 0.16));
      for (const [r, col] of [[455, "#c4482f"], [405, "#f0803a"]]) { c.beginPath(); c.arc(p.x, y, r, 0, TAU); c.fillStyle = col; c.globalAlpha = r > 420 ? 0.75 : 1; c.fill(); }
      c.globalAlpha = 1; c.beginPath(); c.arc(p.x, y, 355, 0, TAU); c.fillStyle = lin(c, y - 355, y + 280, [[0, "#ffe07a"], [0.55, "#ffc04e"], [1, "#ff9440"]]); c.fill();
      // Akazie am Horizont
      at(c, p.x - s.dir * 292, FT + 4, 0, g * 1.15, () => { c.fillStyle = "#6b2a2c"; c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(0, -40, -26, -78); c.lineTo(-18, -80); c.quadraticCurveTo(2, -52, 4, -44); c.quadraticCurveTo(10, -66, 34, -80); c.lineTo(40, -76); c.quadraticCurveTo(12, -42, 10, 0); c.fill(); for (const [x, y2, a, b] of [[-28, -86, 48, 13], [38, -84, 44, 12], [4, -100, 58, 14]]) fleck(c, x, y2, a, b, "#6b2a2c"); });
      c.restore();
    },
    front(c, s, a) {
      const t = s.t, w = winkel(t), k = t - BUMS, weg = aus(s, 0.16), auf = back((t - 0.01) / 0.18), colG = [COL.p1, COL.p2][1 - s.i];
      einmal(s, "elefant", 0.21, () => { a.shake(22); staub(s, a, PX + 250, 150, 18, "rgba(240,205,140,.8)"); });
      einmal(s, "bums", BUMS + 0.07, () => { a.shake(26); });
      feld(c, s, () => {
        c.translate(PX, 0); c.scale(weg, weg); c.translate(-PX, 0);
        // Savannenfleck
        const br = 440 * clamp(auf, 0, 1.05); form(c, ell(PX, 6, br, 24), OCKER, () => { fleck(c, PX, 20, br, 16, OCKERD); fleck(c, PX - 60, -6, br * 0.7, 7, OCKERL); }, L);
        for (const [x, g] of [[212, 1.1 * (1 - smooth(k / 0.06))], [505, 0.8], [735, 1.15], [1010, 1.2]]) if (g > 0.05) gras(c, x, g * clamp(auf, 0, 1.2), Math.sin(t * 7 + x) * 3);
        // Kurze Risse und zwei Schollen neben dem Balkenende
        const ende = PX - Math.cos(KRACH) * HALB;
        if (k > 0.06) {
          const g = eo((k - 0.06) / 0.1); c.beginPath(); for (const z of [[[-6, 8], [-34, 14], [-52, 11]], [[4, 14], [-10, 24], [-4, 31]]]) z.forEach(([x, y], i) => (i ? c.lineTo(ende + x * g, y) : c.moveTo(ende + x * g, y))); strich(c, 6, INK);
          for (const [dx, y, h, b, r] of [[-47, 13, 36, 21, -0.16], [-84, 15, 21, 15, -0.3]]) at(c, ende + dx * eo((k - 0.06) / 0.14), y - Math.sin(clamp((k - 0.06) / 0.2, 0, 1) * Math.PI) * 34, r, back((k - 0.06) / 0.12), () => { const p = q => { q.moveTo(-b, 5); q.quadraticCurveTo(-b * 1.05, -h * 0.8, -b * 0.45, -h * 0.92); q.quadraticCurveTo(b * 0.2, -h * 1.12, b * 0.8, -h * 0.72); q.quadraticCurveTo(b * 1.25, -h * 0.2, b, 5); q.closePath(); }; form(c, p, "#a9692c", () => { fleck(c, 0, -h, b * 1.2, 13, "#6cc651"); fleck(c, b * 0.9, -4, b * 0.7, h * 0.6, "#7c4a1e"); }, 5); });
        }
        // Bock aus drei Stämmen
        at(c, PX, 0, 0, clamp(auf, 0.01, 1.2), () => { scheibe(c, -31, -26, 29); scheibe(c, 31, -26, 29); scheibe(c, 0, -62, 29); });
        // Schütze wartet am leeren Ende
        const xs = mix(startX(s, s.i), PX - 462, smooth(t / 0.3)) - 52 * smooth((k - 0.02) / 0.12), hopp = Math.abs(Math.sin(clamp(t / 0.3, 0, 1) * Math.PI * 2)) * 26, ruck = k > 0.07 ? Math.sin(clamp((k - 0.07) / 0.16, 0, 1) * Math.PI) * 30 : 0;
        // Ball: hoher Bogen, plumps, liegt
        const [bx, by] = aufBalken(w, BD, 15 + RB), f = clamp((t - 0.05) / (PLUMPS - 0.05), 0, 1), fx = mix(70, bx, f), fy = mix(-150, by, f) - Math.sin(f * Math.PI) * 330, pl = Math.sin(clamp((t - PLUMPS) / 0.14, 0, 1) * Math.PI);
        const flugbahn = g => [mix(70, bx, g), mix(-150, by, g) - Math.sin(g * Math.PI) * 330], RF = mix(54, RB, smooth((t - PLUMPS + 0.12) / 0.12)), nach = clamp((t - PLUMPS) / 0.1, 0, 1);
        if (f > 0.02 && nach < 1) { // Kometenschweif
          const v = mix(Math.max(0, f - 0.42), f, nach), P = Array.from({ length: 19 }, (_, i) => flugbahn(mix(v, f, i / 18)));
          for (const [m, col, lw] of [[0.86, "#fff", 12], [0.58, "#ffd23f", 0], [0.28, "#ff8a1f", 0]]) { const { li, re } = schlauch(P, 1, RF * m); shape(c, poly([...li, ...re.reverse()]), col, lw ? INK : null, lw); if (lw) shape(c, poly([...li, ...re]), col, null); }
        }
        at(c, PX, PY, w, clamp(auf, 0.01, 1.1), () => balken(c));
        if (t >= PLUMPS) at(c, bx, by + RB, w, 1, () => drawBall(c, s.skin, 0, -RB, RB, 0.4), 1 - 0.12 * pl); else drawBall(c, s.skin, fx, fy, RF, t * 9);
        // Spatz: segelt heran, setzt sich
        if (t > 0.54) {
          const g = smooth((t - 0.54) / (BUMS - 0.54)), hoch = k > 0.07 ? Math.sin(clamp((k - 0.07) / 0.14, 0, 1) * Math.PI) * 16 : 0, [ox, oy] = aufBalken(w, BD, 13 + RB * 2), bahn = u => [mix(ox - 330, ox, u) , mix(oy - 60, oy, u) - Math.sin(u * Math.PI) * 56];
          if (k < 0) { c.save(); c.setLineDash([2, 21]); c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...bahn(i / 24)); strich(c, 14, INK); strich(c, 7.5, "#ffe27a"); c.restore(); }
          const [ax, ay] = k < 0 ? bahn(g) : [ox, oy]; spatz(c, ax, ay - hoch, mix(1.75, 2.05, smooth((k - 0.1) / 0.12)), 1 - smooth((t - BUMS + 0.03) / 0.05), t, smooth((k - 0.12) / 0.08));
        }
        // Strahlenkranz um den stolzen Spatz
        if (k > 0.14) { const g = smooth((k - 0.14) / 0.1), [ox, oy] = aufBalken(KRACH, BD, 192); c.beginPath(); for (let i = 0; i < 6; i++) { const v = -Math.PI * (0.2 + i * 0.105), r = 90 + 4 * Math.sin(t * 9 + i * 2); c.moveTo(ox + Math.cos(v) * r, oy + Math.sin(v) * r); c.lineTo(ox + Math.cos(v) * (r + 20 * g), oy + Math.sin(v) * (r + 20 * g)); } strich(c, 13, INK); strich(c, 6.5, "#ffe27a"); }
        const freu = k > 0.1;
        at(c, xs, -hopp - ruck, freu ? 0.04 : 0, 1, () => { figur(c, s.ch, s.col, 55, { dir: 1, mood: freu ? "happy" : "", look: t < BUMS ? -0.7 : 0, t }); if (freu) zeigehand(c, 66, -70, -0.42 + Math.sin(t * 14) * 0.07); });
        // Elefant und Gegner
        const fall = Math.min(1, t / 0.2) ** 2, z = smooth((k - 0.0) / 0.1), flug = k > 0.03 ? eo((k - 0.03) / 0.27) : 0, sink = k > 0.36 ? (k - 0.36) ** 2 * 160 : 0, quet = 0.1 * Math.sin(clamp((t - 0.2) / 0.16, 0, 1) * Math.PI);
        const [ex, ey] = aufBalken(Math.max(w, 0.02) * (k > 0 ? 1 : 1), 208, 15 + 152), [tx, ty] = [PX + 236, -440];
        const X = mix(ex, tx, flug), Y = mix(mix(-760, ey, fall), ty, flug) + sink + flug * Math.sin(t * 9) * 3, rot = mix(t < 0.2 ? 0 : Math.max(w, 0), 0.1, flug);
        if (flug > 0.3) {
          const [sx, sy] = aufBalken(KRACH, 330, 14), g = smooth((flug - 0.3) / 0.5) * (1 - 0.5 * smooth((k - 0.45) / 0.2));
          for (const [dx, y1, b] of [[-118, 110, 7], [-50, 178, 7], [40, 176, 7], [108, 96, 7]]) { const o = sy + 26; tempo(c, sx + dx, o, sx + dx - 46, mix(o - 10, Y + y1, g), b * g); }
          for (const [dx, dy, r, d] of [[-78, 26, 34, 0], [66, 30, 38, 0.02]]) puff(c, sx + dx * (0.7 + eo(k * 3) * 0.4), sy + dy, r, (k - 0.03 - d) / 0.6);
        }
        const h = clamp((t - 0.02) / 0.24, 0, 1), xg = startX(s, 1 - s.i);
        const geg = () => {
          const sitz = [X + 44 + Math.sin(rot) * 104, Y - 108], frei = eo((k - 0.02) / 0.13);
          // Im Flug hängt sie am Elefantenschwanz und weht hinterher
          const [lx, ly] = [186 * 0.98, (-66 - 148) * 0.98], griff = [X + lx * Math.cos(rot) - ly * Math.sin(rot) + 6, Y + 155 + lx * Math.sin(rot) + ly * Math.cos(rot)], weh = Math.sin(t * 15) * 0.06 * frei, zug = 0.72 + weh, dist = 88;
          const mx = griff[0] + Math.cos(zug) * dist, my = griff[1] + Math.sin(zug) * dist, dr = mix(rot * 0.8, -0.62 + weh, frei);
          const gx = mix(mix(xg, sitz[0], h), mx - Math.sin(dr) * 54, frei), gy = mix(mix(0, sitz[1], h) - Math.sin(h * Math.PI) * 90, my + Math.cos(dr) * 54, frei) - Math.sin(frei * Math.PI) * 30;
          at(c, gx, gy, dr, 1, () => figur(c, s.gegner, colG, 54, { dir: -1, mood: k > 0.03 ? "sad" : "happy", look: k > 0.03 ? 0.5 : Math.PI, srot: -0.25 * frei, sy: 15 * frei, t }));
          if (frei > 0.9) { const n = [Math.cos(zug + Math.PI / 2), Math.sin(zug + Math.PI / 2)]; for (const q of [-1, 1]) { rohr(c, p => { p.moveTo(griff[0] + Math.cos(zug) * 42 + n[0] * q * 26, griff[1] + Math.sin(zug) * 42 + n[1] * q * 26); p.lineTo(griff[0] + q * 7, griff[1]); }, 10, "#fff"); } for (const q of [-1, 1]) form(c, ell(griff[0] + q * 9, griff[1] + q * 3, 13), "#fff", null, 4); }
        };
        if (h < 1) geg();
        at(c, X, Y + 152 * 1.02, rot, mix(1.04, 0.98, flug), () => { c.scale(-1 - quet, 1 - quet); c.translate(0, -148); elefant(c, { schock: z, t, oben: t > 0.4 && t < PLUMPS ? 1 - f : 0, nick: 0.05 * Math.sin(clamp((t - PLUMPS) / 0.3, 0, 1) * Math.PI) }); });
        if (h >= 1) geg();
        for (const [dx, y, r, d] of [[-130, -8, 30, 0], [130, -8, 32, 0.02]]) wolke(c, PX + 262 + dx * (0.8 + eo((t - 0.2) * 3) * 0.4), y, r, (t - 0.2 - d) / 0.34);
      });
    },
  },
};
