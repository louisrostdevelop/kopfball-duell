// Ballonhund muss mal: aufgepumpt, verknotet, Bein hoch am Torpfosten. Es kommt nur Konfetti, und der Kleine macht mit.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, mix, poly, rng, rohr, shape, smooth, strich } = K, M = K.M;
const L = 5, BLAU = ["#1f57f0", "#1236b4", "#6d9bff"], BLAU2 = ["#1746cc", "#0e2b93", "#4a7cf0"], PINK = ["#ff4f93", "#c92468", "#ffa3c6"], GELB = "#ffd62e";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];
const hand = (c, x, y, r = 17) => shape(c, ell(x, y, r, r * 0.94), "#fff", INK, 4.5);
const bez = (a, b, d, u) => { const v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * d[0], v * v * a[1] + 2 * u * v * b[1] + u * u * d[1]]; };

/** Pralles Ballonstück von a nach b, an beiden Enden eingedreht; Licht kommt immer von links oben */
function wurst(c, [x1, y1, x2, y2], r0, F) {
  const l = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), r = Math.min(r0, l * 0.52), v = -0.5 * Math.sin(a) + 0.85 * Math.cos(a) >= 0 ? 1 : -1;
  if (l < 6) return;
  at(c, x1, y1, a, 1, () => {
    const e = r * 0.95, p = q => { q.moveTo(0, 0); q.bezierCurveTo(r * 0.02, -r * 0.8, e * 0.45, -r, e, -r); q.lineTo(l - e, -r); q.bezierCurveTo(l - e * 0.45, -r, l - r * 0.02, -r * 0.8, l, 0); q.bezierCurveTo(l - r * 0.02, r * 0.8, l - e * 0.45, r, l - e, r); q.lineTo(e, r); q.bezierCurveTo(e * 0.45, r, r * 0.02, r * 0.8, 0, 0); q.closePath(); };
    form(c, p, F[0], () => {
      fleck(c, l / 2, r * 0.98, l * 0.62, r * 0.62, F[1]); fleck(c, l / 2, r * 0.86, l * 0.36, r * 0.09, F[2]);
      fleck(c, l * 0.48, -r * 0.62, l * 0.4, r * 0.3, F[2]);
      c.beginPath(); c.moveTo(Math.min(e * 0.75, l * 0.36), -r * 0.6); c.lineTo(Math.max(l * 0.45, l - e * 1.9), -r * 0.6); strich(c, r * 0.25, "#fff"); fleck(c, l - e * 0.85, -r * 0.56, r * 0.13, r * 0.13, "#fff");
    }, L + 1);
  }, v);
}
function knoten(c, x, y, rot, k, F) { at(c, x, y, rot, k, () => { form(c, poly([[2, 0], [30, -17], [24, 0], [30, 17]]), F[1]); shape(c, ell(3, 0, 9, 11), F[0], INK, 4); }); }

// D schiebt den Hund weit nach links, damit Gegner und Torpfosten frei stehen. Der fertige Hund: je Teil Anfang und Ende, Dicke; hinten = abgewandte Seite. Reihenfolge = Reihenfolge im langen Ballon
const HUND = [
  ["schwanz", [366, -286, 392, -418], 25, 0], ["beinH", [372, -215, 368, 0], 45, 1], ["bein", [330, -215, 318, 0], 47, 0], ["bauch", [306, -232, 690, -238], 72, 0],
  ["vornH", [668, -215, 712, 0], 45, 1], ["vorn", [640, -215, 630, 0], 47, 0], ["hals", [680, -262, 716, -452], 48, 0], ["ohrH", [728, -452, 752, -618], 38, 1], ["ohr", [716, -452, 640, -606], 40, 0], ["schnauze", [708, -450, 930, -428], 59, 0],
];
const D = 212, GEG = 166, PFOSTEN = -150; for (const h of HUND) { h[1][0] += D; h[1][2] += D; }
const HOCH = [346 + D, -236, 240 + D, -398, 98 + D, -432]; // das gehobene Bein: Hüfte, Knie, Fuß
const MALE = ["ohrH", "vornH", "beinH", "bauch", "schwanz", "hals", "vorn", "bein", "ohr", "schnauze"];
const schlange = (u, t) => [330 + u * 590, -mix(70, 205, smooth(u * 3.2)) + Math.sin(u * 10.5 + 0.6) * 46 * Math.min(1, u * 4) - 8 * Math.sin(t * 13 + u * 14)];

function lange(c, e, t, r) { // der noch glatte Ballon
  const p = q => { for (let k = 0; k <= 60; k++) { const [x, y] = schlange(k / 60 * e, t); k ? q.lineTo(x, y) : q.moveTo(x, y); } };
  c.beginPath(); p(c); strich(c, r * 2 + 6, INK); strich(c, r * 2 - 6, BLAU[1]);
  for (const [dx, dy, w, col] of [[-1, -5, r * 1.5, BLAU[0]], [-3, -r * 0.42, r * 0.62, BLAU[2]], [-3, -r * 0.5, r * 0.22, "#fff"]]) { c.save(); c.translate(dx, dy); if (col === "#fff") c.setLineDash([90, 26, 14, 40]); c.beginPath(); p(c); strich(c, w, col); c.restore(); }
}
/** Publikum und Videowand abdunkeln, damit die Szene davor steht */
function dunkel(c, k) { c.save(); c.fillStyle = K.lin(c, -300, 340, [[0, `rgba(9,14,48,${0.62 * k})`], [0.8, `rgba(9,14,48,${0.55 * k})`], [1, `rgba(9,14,48,${0.2 * k})`]]); c.fillRect(-300, -400, W + 600, 730); c.beginPath(); box(M - 166, -30, 332, 176, 12)(c); c.fillStyle = `rgba(12,18,58,${0.8 * k})`; c.fill(); c.restore(); }
/** Ganze Figur im Zustand t */
function hund(c, t, r0) {
  const lift = back((t - 0.86) / 0.17), wippe = t > 1 ? Math.sin(t * 9) * 4 : 0, T = {};
  HUND.forEach(([n, z, r], i) => {
    const k0 = clamp((t - 0.4 - (9 - i) * 0.016) / 0.12, 0, 1), k = k0 < 1 ? back(k0) : 1, u1 = i / 10, u2 = (i + 1) / 10, a = schlange(u1, t), b = schlange(u2, t);
    let zz = z; if (n === "bein") zz = z.map((v, j) => mix(v, j < 2 ? HOCH[j] : HOCH[j + 2] + (j === 3 ? wippe : 0), lift));
    if (n === "schwanz") zz = [z[0], z[1], z[2] + wippe * 3, z[3]];
    const h = -Math.sin(k0 * Math.PI) * 45;
    T[n] = { z: [mix(a[0], zz[0], k), mix(a[1], zz[1], k) + h, mix(b[0], zz[2], k), mix(b[1], zz[3], k) + h], r: mix(r0, r, k), k };
  });
  const lehn = 0.035 * lift;
  at(c, 368 + D, 0, lehn, 1, () => {
    c.translate(-368 - D, 0);
    for (const n of MALE) {
      const { z, r, k } = T[n], hin = HUND.find(q => q[0] === n)[3];
      if (n === "schwanz") { knoten(c, mix(z[0], z[2], k > 0.5 ? 1.16 : 0), mix(z[1], z[3], k > 0.5 ? 1.16 : 0), k > 0.5 ? -1.25 : Math.PI, 1, BLAU2); wurst(c, z, r, BLAU); if (k > 0.5) shape(c, ell(z[0], z[1], 21, 12), BLAU[1], INK, L); if (k > 0.5) { shape(c, ell(z[2] + 5, z[3] - 10, 34 * k), BLAU[0], INK, L + 1); fleck(c, z[2] + 12, z[3] + 6, 20, 11, BLAU[1], -0.4); fleck(c, z[2] - 8, z[3] - 24, 9, 6, "#fff", -0.6); } }
      else if (n === "bein" && lift > 0.01) { // mit Knick am Knie nach hinten abgespreizt
        const kx = mix((z[0] + z[2]) / 2, HOCH[2], lift), ky = mix((z[1] + z[3]) / 2, HOCH[3] + wippe * 0.4, lift);
        wurst(c, [kx, ky, z[2], z[3]], 42, BLAU); wurst(c, [z[0], z[1], kx, ky], 50, BLAU);
      } else wurst(c, z, r, hin ? BLAU2 : BLAU);
      if (n === "schnauze") gesicht(c, z, k, t);
    }
  });
}
function gesicht(c, z, k, t, gr = 1) {
  const a = Math.atan2(z[3] - z[1], z[2] - z[0]), pf = smooth((t - 0.98) / 0.08);
  knoten(c, z[2] - 2, z[3], a, 1.15 * gr, PINK);
  if (k < 0.7) return;
  at(c, z[0], z[1], a, gr, () => {
    // Augen schauen ganz unschuldig weg und nach oben
    for (const [x, y, r] of [[92, -56, 27], [44, -60, 31]]) { shape(c, ell(x, y, r, r * 1.12), "#fff", INK, L); fleck(c, x + r * 0.4 * pf + 2, y - r * 0.46 * pf, r * 0.46, r * 0.5, INK); fleck(c, x + r * 0.55 * pf + 2, y - r * 0.64 * pf, r * 0.16, r * 0.16, "#fff"); }
    c.beginPath(); c.moveTo(14, -104 - pf * 14); c.quadraticCurveTo(40, -122 - pf * 16, 66, -106 - pf * 14); c.moveTo(82, -100 - pf * 12); c.quadraticCurveTo(100, -112 - pf * 14, 118, -96 - pf * 10); strich(c, 7, INK);
    fleck(c, 74, 12, 20, 12, "rgba(255,120,180,.75)");
    if (pf > 0.3) shape(c, ell(176, 22, 13, 15), "#0b1f6e", INK, L); else { c.beginPath(); c.moveTo(132, 26); c.quadraticCurveTo(156, 40, 180, 22); strich(c, 6, INK); }
  });
}
function note(c, x, y, k, col, doppelt) {
  at(c, x, y, 0.14, k, () => {
    const p = q => { q.moveTo(10, 0); q.lineTo(10, -48); if (doppelt) { q.lineTo(48, -56); q.lineTo(48, -8); } else q.quadraticCurveTo(16, -34, 30, -28); };
    c.beginPath(); p(c); strich(c, 15, INK); for (const x0 of doppelt ? [0, 38] : [0]) shape(c, ell(x0, x0 ? -8 : 0, 14, 11, -0.3), col, INK, 4.5); c.beginPath(); p(c); strich(c, 7, col);
  });
}

// ---------- Konfetti ----------
const VIER = ["#ff3f63", "#ffd62e", "#2fd07c", "#35bfff"];
const VON = [262 + D, -196], UEBER = [216, -500], NACH = [30, PFOSTEN];
const stueck = (c, x, y, rot, i, k) => at(c, x, y, rot, k, () => shape(c, i % 5 === 4 ? ell(0, 0, 9.5) : box(-11, -7.5, 22, 15, 2.5), VIER[i % 4], INK, 3.4), k * (0.62 + 0.38 * Math.abs(Math.cos(rot * 1.3))));
/** Bogen, der zum Ende hin breiter wird: zarter, durchsichtiger Schein, darin dicht große Stücke in vier Farben */
function strahl(c, g, t, A = VON, B = UEBER, Z = NACH, n = 19, b0 = 7, b1 = 25, k = 1) {
  if (g <= 0) return;
  const li = [], re = [], N = 40, br = u => mix(b0, b1, u ** 0.9), norm = u => { const [x1, y1] = bez(A, B, Z, u - 0.01), [x2, y2] = bez(A, B, Z, u + 0.01), d = Math.hypot(x2 - x1, y2 - y1); return [-(y2 - y1) / d, (x2 - x1) / d]; };
  for (let q = 0; q <= N; q++) { const u = q / N * g, [x, y] = bez(A, B, Z, u), [nx, ny] = norm(u), w = br(u) + Math.sin(u * 26 - t * 30) * 2.5 * k; li.push([x + nx * w, y + ny * w]); re.push([x - nx * w, y - ny * w]); }
  const p = poly([...li, ...re.reverse()]); c.lineJoin = "round";
  c.beginPath(); p(c); strich(c, 30 * k, "rgba(255,244,190,.12)"); strich(c, 14 * k, "rgba(255,244,190,.16)"); c.fillStyle = "rgba(255,246,216,.38)"; c.fill();
  for (let r = 0; r < n; r++) { const u = ((r + 0.5) / n + t * 0.9) % 1; if (u > g) continue; const m = k < 0.8 || u < 0.16 ? 1 : 2, [nx, ny] = norm(u); for (let j = 0; j < m; j++) { const uu = Math.min(g, u + (j % 2) * 0.03), [x, y] = bez(A, B, Z, uu), q = m === 1 ? 0 : (j / (m - 1) - 0.5) * 2.3 * br(u); stueck(c, x + nx * q, y + ny * q, r * 1.9 + j * 2.3 + t * 5, r + j * 3 + (r >> 2), k * mix(1.25, 1.9, u)); } }
}
function spritzer(c, k, t) { // prallt am Pfosten ab, spritzt zurück ins Feld und perlt an ihm herunter
  if (k <= 0) return; const [x, y] = NACH;
  for (const [a, l] of [[-1.25, 44]]) { const r = 30 + 6 * Math.sin(t * 24 + a * 5), q = p => { p.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); p.lineTo(x + Math.cos(a) * (r + l * k), y + Math.sin(a) * (r + l * k)); }; c.beginPath(); q(c); strich(c, 15, INK); c.beginPath(); q(c); strich(c, 7, "#fff"); }
  for (let i = 0; i < 9; i++) { const u = (i * 0.618 + t * 1.5) % 1, a = -1.35 + (i * 0.381 % 1) * 1.5, v = 84 + (i % 4) * 24; if (u > k) continue; stueck(c, x + Math.cos(a) * v * u * 1.15, y + Math.sin(a) * v * u * 1.4 + 200 * u * u, i + t * 7, i, 1.5); }
  for (let i = 0; i < 3; i++) { const u = (i / 3 + t * 1.1) % 1; if (u < k) stueck(c, 25 + (i % 2) * 5, mix(y + 14, -12, u), 0.3 + i, i, 1.3); }
}
function haufen(c, k) { const z = rng(11); for (let i = 0; i < 20; i++) { const q = z(-1, 1), h = z(), x = 62 + q * 40, top = 34 * (1 - q * q) * k; if (i / 20 < k) stueck(c, x, 8 - h * top, z(0, 6), i, 1.25); } }
/** Der getroffene Pfosten steht frei vor dem Tor und schüttelt sich */
function pfosten(c, t) { at(c, 0, 0, t > 1.09 ? Math.sin(t * 60) * 0.016 : 0, 1, () => { const p = box(-14, -236, 28, 240, 9); c.beginPath(); p(c); strich(c, 20, "rgba(255,255,255,.95)"); form(c, p, "#f7f9ff", () => { c.fillStyle = "#aebbe0"; c.fillRect(-14, -240, 10, 250); }, L + 1); }); }
/** Aufgegangener Knoten am Bauchende: hier kommt es heraus */
function tuelle(c, k) { if (k > 0.02) at(c, 290 + D, -200, Math.PI + 0.42, k * 1.1, () => { form(c, q => { q.moveTo(-6, -9); q.quadraticCurveTo(12, -10, 28, -24); q.quadraticCurveTo(36, 0, 28, 24); q.quadraticCurveTo(12, 10, -6, 9); q.closePath(); }, PINK[0], () => fleck(c, 10, -12, 14, 5, PINK[2], -0.5)); shape(c, ell(28, 0, 8, 22), PINK[1], INK, 4); shape(c, ell(-4, 0, 9, 13), PINK[0], INK, 4); }); }
function schirm(c, k) { // gelber Schirm, von unten gesehen gespannt
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -122); strich(c, 14, INK); strich(c, 6, "#dfe6f2");
  at(c, 0, -116, 0, Math.max(0.12, k), () => {
    const p = q => { q.moveTo(-122, 10); q.bezierCurveTo(-112, -100, 112, -100, 122, 10); for (const x of [122, 41, -41]) q.quadraticCurveTo(x - 40, -18, x - 81, 10); q.closePath(); };
    form(c, p, GELB, () => { c.fillStyle = "#f2a512"; c.beginPath(); c.moveTo(41, 14); c.quadraticCurveTo(46, -60, 0, -76); c.quadraticCurveTo(112, -90, 126, 14); c.fill(); fleck(c, -66, -44, 34, 12, "#fff3a0", -0.7); }, L + 1);
    c.beginPath(); c.moveTo(-41, 8); c.quadraticCurveTo(-36, -52, 0, -72); c.moveTo(41, 8); c.quadraticCurveTo(36, -52, 0, -72); strich(c, 4, INK); shape(c, box(-5, -92, 10, 20, 4), GELB, INK, 4);
  }, 1 * Math.max(0.5, k));
}
// ---------- Kleiner Ballondackel ----------
function dackel(c, t, lift) {
  const w = (z, r, d) => wurst(c, z, r, d ? ["#e23a7d", "#a81a55", "#ff7fae"] : PINK);
  w([26, -58, 6, -104 - Math.sin(t * 16) * 3], 9, 1); w([28, -40, 30, 0], 13, 1); w([148, -40, 156, 0], 13, 1);
  w([14, -52, 162, -52], 24); w([142, -40, 138, 0], 14); w([24, -48, mix(20, -26, lift), mix(0, -84, lift)], 14); w([156, -58, 172, -100], 15); w([172, -98, 150, -58], 14); w([168, -100, 236, -92], 19); knoten(c, 236, -92, 0.1, 0.55, BLAU);
  shape(c, ell(184, -118, 11, 12), "#fff", INK, 4); fleck(c, 188, -121, 5, 5.5, INK);
  c.beginPath(); c.moveTo(153, -64); c.lineTo(174, -58); strich(c, 13, INK); strich(c, 6, GELB);
}
function pumpe(c, druck) {
  form(c, box(-64, -14, 128, 18, 6), "#3a3f66"); for (let i = 0; i < 4; i++) shape(c, box(-44, -14 - (i + 1) * mix(15, 6, druck), 88, mix(15, 6, druck) + 1, 6), i % 2 ? "#ff9a1f" : "#ffb648", INK, 4);
  form(c, box(-56, -30 - 4 * mix(15, 6, druck), 112, 17, 7), "#e8485a", () => { c.fillStyle = "#ff8f97"; c.fillRect(-60, -34 - 4 * mix(15, 6, druck), 120, 9); });
}
function tuete(c) {
  form(c, q => { q.moveTo(-34, -40); q.lineTo(-22, -48); q.lineTo(-11, -40); q.lineTo(0, -48); q.lineTo(11, -40); q.lineTo(22, -48); q.lineTo(34, -40); q.lineTo(38, 38); q.lineTo(-38, 38); q.closePath(); }, "#e9b878", () => { c.fillStyle = "#c98f4e"; c.fillRect(16, -60, 40, 110); c.fillStyle = "#fbd9a4"; c.fillRect(-40, -60, 13, 110); });
  at(c, 0, 4, -0.5, 1, () => { const p = q => { q.moveTo(-13, 0); q.lineTo(13, 0); }; for (const w of [1, 0]) { c.beginPath(); p(c); strich(c, w ? 15 : 8, w ? INK : "#fff"); for (const [x, y] of [[-15, -6], [-15, 6], [15, -6], [15, 6]]) fleck(c, x, y, w ? 10 : 6.5, w ? 10 : 6.5, w ? INK : "#fff"); } });
}

export default {
  name: "Ballonhund muss mal", satz: "Ein Hund aus Luftballon sucht sich den Torpfosten aus. Zum Glück kommt nur Konfetti.",
  momente: [0.35, 0.68, 1.22],
  szene: {
    dur: K.ENDE, still: 1.22, hoch: 372, ball: true, react: { opp: "bhWeg", me: "bhWeg" }, reaktionen: { bhWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { const k = smooth((s.t - 0.86) / 0.2) * aus(s, 0.24); if (k > 0.02) { dunkel(c, k); feld(c, s, () => glow(c, 760, -250, 560, "150,190,255", 0.5 * k, 0.8)); } },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), O = ort(s, 1 - s.i), e = eo((t - 0.04) / 0.33), weg = clamp((t - 1.4) / 0.2, 0, 1), g = smooth((t - 0.97) / 0.13), PX = 268;
      K.einmal(s, "platz", 0.8, () => { a.shake(9); K.staub(s, a, 520 + D, 260, 14); });
      feld(c, s, () => {
        const r0 = mix(14, 37, eo(t / 0.3)), da = smooth((t - 0.6) / 0.2);
        if (t > 0.38) K.schatten(c, 520 + D, 330 * da * (1 - weg), 0.3, 6);
                // Schütze pumpt, springt dann hinüber und hält die Tüte hin
        const sp = smooth((t - 0.42) / 0.23), sp2 = smooth((t - 0.78) / 0.13), SX = mix(PX, 926, sp) + 264 * sp2, SY = -Math.sin(sp * Math.PI) * 90 - Math.sin(sp2 * Math.PI) * 60, druck = 0.5 + 0.5 * Math.sin(t * 40), pump = 1 - smooth((t - 0.36) / 0.06), tk = back((t - 0.9) / 0.16) * (1 - smooth(weg * 1.3));
        const schuetze = () => {
          K.schatten(c, SX, 54 * (1 + SY / 500), 0.3, 3);
          at(c, SX, SY - pump * (52 + 26 * (1 - druck)), sp > 0 && sp < 1 ? -0.3 + sp * 0.5 : 0, 1.08, () => {
            if (tk > 0.02) { const x = mix(-40, -128, tk), y = mix(-40, -92, tk) + Math.sin(t * 10) * 3; rohr(c, q => { q.moveTo(-34, -40); q.quadraticCurveTo(-80, -20, x, y); }, 14, s.col); at(c, x - 8, y - 34, -0.1, tk * 1.05, () => tuete(c)); hand(c, x, y, 17); }
            drawHead(c, s.ch, 0, -56, 54, { dir: -1, mood: t > 0.9 ? "" : "happy", look: t > 0.9 ? Math.PI + 0.35 : 0, t }); drawWornShoe(c, undefined, 9, -7, 21, -1, s.col, 0, 0);
            if (tk > 0.4) { at(c, 60, -112, 0.3, tk, () => shape(c, q => { q.moveTo(0, -20); q.quadraticCurveTo(15, 6, 0, 10); q.quadraticCurveTo(-15, 6, 0, -20); }, "#a9e6ff", INK, 4)); }
          });
        };
        // Gegner: vom Knoten hochgeworfen, landet am Pfosten unter dem Schirm
        const gs = clamp((t - 0.54) / 0.32, 0, 1), GX = mix(O, GEG, smooth(gs)), GY = -Math.sin(gs * Math.PI) * 300, sk = back((t - 0.92) / 0.13) * (1 - smooth(weg * 1.3)), kreis = t > 0.4 && t < 0.56;
        const gegner = () => {
          K.schatten(c, GX, 54 * (1 + GY / 480), 0.3, 3);
          at(c, GX, GY, gs > 0 && gs < 1 ? -gs * TAU : 0, 1.02, () => {
            if (sk > 0.02) at(c, 14, -84, 0.06 + Math.sin(t * 22) * 0.02, 0.66, () => schirm(c, sk));
            drawHead(c, s.gegner, 0, -54, 53, { dir: 1, mood: t > 0.9 ? "" : t > 0.2 ? "sad" : "", look: t > 0.9 ? -0.9 : 0, t }); drawWornShoe(c, undefined, 9, -7, 21, 1, team(1 - s.i), 0, 0);
          });
        };
        // Hund: klein geknotet, dann pumpt er sich zur vollen Größe auf; zum Schluss saust er wie ein losgelassener Ballon davon
        const voll = mix(0.58, 1, back((t - 0.8) / 0.2)) - 0.14 * smooth((t - 1.12) / 0.3), P = 368 + D, FL = 1000 * weg;
        at(c, P + FL * 0.7, -230 * weg - Math.sin(weg * 4) * 330 - weg * 260, -weg * 5, (t < 0.4 ? 1 : mix(1, voll, smooth((t - 0.4) / 0.15))) * (1 - weg * 0.85), () => at(c, -P, 230 * weg, 0, 1, () => {
          if (t < 0.4) {
            if (e > 0.02) { // am Ende des Schlauchs schauen schon Schnauze und Augen heraus
              const u = e * 0.86, [x, y] = schlange(u, t), k = smooth((t - 0.1) / 0.14), z = [x - 26, y, x + 34 + 150 * k, y - 26 * k];
              lange(c, u, t, r0); if (k > 0.05) { for (const [d, f] of [[-0.62, BLAU2], [-0.25, BLAU]]) wurst(c, [x - 8, y - 14, x - 8 + Math.sin(d) * 92 * k, y - 14 - Math.cos(d) * 92 * k], 24, f); wurst(c, z, 52, BLAU); gesicht(c, z, k, t, 0.82); }
            }
          } else { hund(c, t, r0); tuelle(c, back((t - 0.9) / 0.1) * (1 - weg)); }
        }));
        if (t < 0.44) { at(c, PX, 0, 0, 1 * (1 - smooth((t - 0.4) / 0.04)), () => { pumpe(c, druck); }); rohr(c, q => { q.moveTo(PX + 56, -6); q.quadraticCurveTo(PX + 80, -8, 332, -70); }, 9, "#dfe6f2"); }
        const auf = smooth((t - 1.07) / 0.1) * (1 - weg);
        if (g > 0 && !weg) strahl(c, g, t, [P + (VON[0] - P) * voll, VON[1] * voll]);
        if (t > 0.86) pfosten(c, t);
        spritzer(c, auf, t); if (g > 0) haufen(c, smooth((t - 1.08) / 0.2) * (1 - weg));
        // Der kleine Ballondackel an der Leine nimmt den Ball
        const dk = back((t - 0.84) / 0.16) * (1 - weg), dl = back((t - 1.0) / 0.12), DX = 402;
        const bx = t < 0.86 ? mix(-40, 24, eo(t / 0.3)) : mix(24, 338, smooth((t - 0.86) / 0.14));
        K.schatten(c, bx, 28, 0.3, 3); drawBall(c, s.skin, bx, -28 - Math.sin(clamp((t - 0.86) / 0.14, 0, 1) * Math.PI) * 60, 28, bx / 28);
        if (dk > 0.02) {
          K.schatten(c, DX + 130, 120, 0.3, 6); 
          rohr(c, q => { q.moveTo(GX + 30, GY - 74); q.quadraticCurveTo(DX + 50, -205 * dk, DX + 166 * dk, -66 * dk); }, 5, GELB);
          if (dl > 0.5 && !weg) strahl(c, 1, t, [DX + 26, -52], [DX - 28, -168], [342, -58], 6, 4, 9, 0.78);
          at(c, DX, 4, 0, 1.04 * dk, () => dackel(c, t, dl));
        }
        gegner(); schuetze();
        if (t > 1 && !weg) { const n = t * 1.3; [0, 1].forEach(i => { const u = (n + i * 0.5) % 1; note(c, 985 + D + u * 90 + i * 16, -450 - u * 110, Math.min(1, u * 5, (1 - u) * 5) * 1.15, i ? "#ff7fae" : GELB, i); }); }
      });
    },
  },
};
