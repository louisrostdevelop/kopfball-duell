// Giraffenrutsche: Savanne im Abendglühen. Zwei Giraffen trinken abwechselnd aus der Pfütze in der Feldmitte. Der gesenkte
// Hals ist eine feste Wasserrutsche: Der Ball saust hinunter und springt von der Stirn im Bogen zum Gegner. Vögel rutschen mit.
import * as K from "../kit.js";
const { FT, G, INK, M, TAU, W, at, box, clamp, ell, glow, inside, lin, linX, mix, poly, rng, shape, smooth, strich } = K;

// ---------- Ablauf: beide Hälften sind gespiegelt, H Sekunden versetzt ----------
const P = 6, H = 3, OBEN_AN = 0.9, NACKEN = 2.55, KICK = 3;
const bruch = x => x - Math.floor(x);
const uhr = t => ((t % P) + P) % P;
/** 0 = Hals oben, 1 = trinkt; seite 0 links, 1 rechts */
const senkung = (t, seite) => { const u = uhr(t - seite * H); return smooth((u - 0.15) / 0.7) * (1 - smooth((u - 2.65) / 0.65)); };

// ---------- Körperbau (linke Giraffe, die rechte ist gespiegelt) ----------
const GR = Math.PI / 180, N = 44;
const schulter = k => [mix(212, 222, k), mix(-84, -30, k)];
const neigung = k => mix(-4, 5, k) * GR;
/** Mittellinie des Halses: Punkte mit Richtung und halber Breite */
function hals(k) {
  const [sx, sy] = schulter(k), L = mix(470, 672, k), p = []; let x = sx + mix(-6, -8, k), y = sy + mix(112, 14, k);
  for (let i = 0; i <= N; i++) {
    const u = i / N, hoch = -66 + 122 * mix(clamp((u - 0.12) / 0.88, 0, 1), smooth((u - 0.12) / 0.88), 0.5), tief = 58 - 22 * smooth(u * 1.02), a = mix(hoch, tief, k) * GR;
    p.push({ x, y, a, b: mix(94, mix(38, 45, k), 1 - (1 - u) ** mix(1.4, 1.7, k)) * mix(mix(0.8, 0.35, k), 1, smooth(u / 0.17)) }); x += Math.cos(a) * L / N; y += Math.sin(a) * L / N;
  }
  return p;
}
const aufHals = (p, u, v) => { const q = clamp(u, 0, 1) * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, A = p[i], B = p[i + 1], a = mix(A.a, B.a, f), b = mix(A.b, B.b, f); return [mix(A.x, B.x, f) + Math.sin(a) * -v * b, mix(A.y, B.y, f) + Math.cos(a) * v * b, a]; };
const KOPFROT = k => mix(48, 55, k) * GR;
/** Rutschbahn vom Rücken über den Nacken bis zur Stirn: Mittellinie [x, y, Richtung], gleichmäßig verteilt */
const BN = 90;
function bahn(k) {
  const p = hals(k), [sx, sy] = schulter(k), r = neigung(k), e = p[N], kr = KOPFROT(k), roh = [];
  for (const [x, y] of [[16, -30], [50, -10]]) roh.push([sx + x * Math.cos(r) - y * Math.sin(r), sy + x * Math.sin(r) + y * Math.cos(r)]);
  for (let u = 0.2; u < 0.97; u += 0.05) { const q = aufHals(p, u, -1); roh.push([q[0] - Math.sin(q[2]) * 20, q[1] + Math.cos(q[2]) * 20]); }
  for (const [x, y] of [[20, -60], [54, -70], [86, -86], [104, -114], [106, -150]]) roh.push([e.x + x * Math.cos(kr) - y * Math.sin(kr), e.y + x * Math.sin(kr) + y * Math.cos(kr)]);
  const gleich = (a, n) => { const l = [0]; for (let i = 1; i < a.length; i++) l.push(l[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1])); const z = []; let j = 1; for (let i = 0; i <= n; i++) { const d = l[l.length - 1] * i / n; while (j < a.length - 1 && l[j] < d) j++; const f = clamp((d - l[j - 1]) / (l[j] - l[j - 1]), 0, 1); z.push([mix(a[j - 1][0], a[j][0], f), mix(a[j - 1][1], a[j][1], f)]); } return z; };
  let z = gleich(roh, BN); for (let w = 0; w < 14; w++) z = z.map((q, i) => i && i < BN ? [(z[i - 1][0] + 2 * q[0] + z[i + 1][0]) / 4, (z[i - 1][1] + 2 * q[1] + z[i + 1][1]) / 4] : q);
  return gleich(z, BN).map((q, i, a) => { const A = a[Math.max(0, i - 1)], B = a[Math.min(BN, i + 1)]; return [q[0], q[1], Math.atan2(B[1] - A[1], B[0] - A[0])]; });
}
/** Ort auf der Bahn, v Pixel quer (negativ = außen) */
const auf = (z, u, v = 0) => { const q = clamp(u, 0, 1) * BN, i = Math.min(BN - 1, Math.floor(q)), f = q - i, a = mix(z[i][2], z[i + 1][2], f); return [mix(z[i][0], z[i + 1][0], f) - Math.sin(a) * v, mix(z[i][1], z[i + 1][1], f) + Math.cos(a) * v, a]; };
const band = (z, von, bis, v0, v1) => { const a = [], b = []; for (let i = 0; i <= 60; i++) { const u = mix(von, bis, i / 60); a.push(auf(z, u, v0).slice(0, 2)); b.unshift(auf(z, u, v1).slice(0, 2)); } return [...a, ...b]; };
const UNTEN = bahn(1), S0 = 0.06, rutsch = (u, v = 0) => auf(UNTEN, u, v);
/** Weg des Balls auf der Bahn: 0 am Rücken, 1 an der Stirn */
const weg = u => mix(S0, 1, clamp((u - OBEN_AN) / (NACKEN - OBEN_AN), 0, 1) ** 1.3);
const qu = (a, k, b, u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * k[0] + u * u * b[0], v * v * a[1] + 2 * v * u * k[1] + u * u * b[1]]; };
const START = rutsch(S0), ENDE = rutsch(1), FANG = [1152, 612], SPRUNG = [1030, 236], ANNAHME = [W - FANG[0], FANG[1]], LOB = [900, -330];

const C0 = { fell: "#ffc14d", hell: "#ffe39a", dunkel: "#e8923a", fleck: "#c4552b", fleck2: "#9c3a26", maehne: "#8c2f2a", maehne2: "#d4553c", schnauze: "#ffe9c0", schnauze2: "#f6c79a", horn: "#6b2430", ink: INK, fern: "#df8a3c", fern2: "#f0b878" };
const misch = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("");
/** Gehobener Hals: weiter weg, im Abenddunst blasser */
const DUNST = Array.from({ length: 11 }, (_, i) => Object.fromEntries(Object.entries(C0).map(([n, f]) => [n, misch(f, "#ffb884", i / 10 * (n === "ink" ? 0.3 : 0.42))])));
let C = C0;

// ---------- Hals, Beine, Rumpf ----------
const rand = (p, von, bis, v0, v1) => { const a = [], b = []; for (let i = 0; i <= 40; i++) { const u = mix(von, bis, i / 40); a.push(aufHals(p, u, v0).slice(0, 2)); b.unshift(aufHals(p, u, v1).slice(0, 2)); } return [...a, ...b]; };
/** Streifen entlang des Halses, der von Rand v0 aus zwischen u = von und voll auf v1 anwächst */
const keil = (p, von, voll, v0, v1) => { const a = [], b = []; for (let i = 0; i <= 40; i++) { const u = mix(von, 1, i / 40); a.push(aufHals(p, u, v0).slice(0, 2)); b.unshift(aufHals(p, u, mix(v0, v1, smooth((u - von) / (voll - von)))).slice(0, 2)); } return [...a, ...b]; };
const HFLECK = (() => { const r = rng(19), aus = []; for (const [v, h, off] of [[0.02, 0.24, 0], [0.62, 0.27, 0.5]]) for (let i = 0; i < 10; i++) { const u = 0.035 + (i + off) * 0.097, w = 0.036; if (u > 0.98 || u < 0.06) continue; const z = [[-1, -0.7], [-0.2, -1], [0.95, -0.8], [1, 0.35], [0.35, 1], [-0.8, 0.8]].map(([a, b]) => [u + a * w * r(0.75, 1.1), v + b * h * r(0.75, 1.1)]); aus.push(z); } return aus; })();
const weich = (c, pts, col, w = 12) => { c.beginPath(); poly(pts)(c); c.fillStyle = col; c.fill(); c.lineJoin = "round"; strich(c, w, col); };
function halsMalen(c, p, k) {
  // Mähne: schmaler Saum aus kurzen Büscheln, endet vor der Rutschenlippe
  const n = 17, h = mix(17, 40, k), von = mix(0.2, 0.17, k), bis = mix(0.97, 0.84, k), a = (u, w) => { const [x, y, r] = aufHals(p, u, -1); return [x + Math.sin(r) * w, y - Math.cos(r) * w]; };
  shape(c, d => { d.moveTo(...a(von, -16)); d.lineTo(...a(von, h * 0.5)); for (let i = 0; i < n; i++) { const u = i / n, e = (i + 1) / n; d.quadraticCurveTo(...a(mix(von, bis, mix(u, e, 0.5)), h * 1.22), ...a(mix(von, bis, e), h * 0.8)); } d.lineTo(...a(bis, -16)); for (let i = 10; i >= 0; i--) d.lineTo(...a(mix(von, bis, i / 10), -16)); d.closePath(); }, C.maehne, C.ink, 7);
  const form = poly(rand(p, 0, 1, -1, 1));
  shape(c, form, C.fell, C.ink, 12);
}
function halsInnen(c, p, k) {
  const form = poly(rand(p, 0, 1, -1, 1));
  inside(c, form, () => {
    c.fillStyle = C.fell; c.fillRect(-400, -700, 2400, 1500);
    c.fillStyle = C.dunkel; c.beginPath(); poly(keil(p, 0.02, 0.3, 1.1, 0.72))(c); c.fill();
    for (const f of HFLECK) weich(c, f.map(([u, v]) => aufHals(p, u, v).slice(0, 2)), C.fleck, 9);
    c.globalAlpha *= 0.32; c.fillStyle = "#7a1f35"; c.beginPath(); poly(keil(p, 0.02, 0.3, 1.1, 0.66))(c); c.fill(); c.globalAlpha /= 0.32;
    c.save(); c.globalAlpha *= 1 - k; c.fillStyle = C.hell; c.beginPath(); poly(keil(p, 0.06, 0.26, -1.1, -0.6))(c); c.fill(); c.restore();
  });
}
/** Wasserrutsche: heller Wulstrand, türkise Rinne, fließende Glanzstriche; r = wie weit das Wasser schon gelaufen ist */
function rinne(c, k, t) {
  const r = smooth((k - 0.5) / 0.46), z = bahn(k), u = 0.002 + r * 0.998;
  if (r > 0.02) {
    shape(c, poly(band(z, 0, u, -40, 40)), "#fff3d0", INK, 12);
    c.fillStyle = "#e9b987"; c.beginPath(); poly(band(z, 0.004, u - 0.002, 33, 39))(c); c.fill();
    const innen = poly(band(z, 0.008, u - 0.004, -29, 29)); shape(c, innen, "#22c3c4", "#0e7f93", 5);
    inside(c, innen, () => {
      c.fillStyle = "#1199a8"; c.beginPath(); poly(band(z, 0, u, -31, -17))(c); c.fill(); c.fillStyle = "#7cf0e2"; c.beginPath(); poly(band(z, 0, u, 19, 31))(c); c.fill();
      for (let i = 0; i < 9; i++) { const e = bruch(i / 9 + t * 0.55), v = [2, -9, 11][i % 3]; if (e > u - 0.06) continue; c.beginPath(); for (let j = 0; j <= 6; j++) c[j ? "lineTo" : "moveTo"](...auf(z, e + j * 0.009, v).slice(0, 2)); strich(c, 5, "#e8fffa"); }
    });
  }
  // Noch trocken: Die Rutsche liegt aufgerollt auf dem Rücken und rollt sich beim Bücken ab
  if (r < 0.97) { const q = mix(46, 14, r), [x, y, a] = auf(z, u, -q * 0.62); 
    // Dicke der Rolle und ein loses Ende, damit man sie als aufgewickelte Bahn erkennt
    const dick = d => { d.moveTo(x - q * 0.5, y - q * 0.87); d.lineTo(x - q * 0.5 + q * 0.62, y - q * 0.87 - q * 0.3); d.arc(x + q * 0.62, y - q * 0.3, q, -2.0, 1.1); d.lineTo(x + q * 0.46, y + q * 0.89); d.closePath(); }; shape(c, dick, "#1199a8", INK, 8);
    if (r < 0.02) shape(c, d => { d.moveTo(x + q * 0.2, y + q * 0.98); d.quadraticCurveTo(x + q * 1.1, y + q * 1.05, x + q * 1.75, y + q * 0.5); d.lineTo(x + q * 1.95, y + q * 0.85); d.quadraticCurveTo(x + q * 1.2, y + q * 1.5, x - q * 0.1, y + q * 1.0); d.closePath(); }, "#22c3c4", INK, 7);
    at(c, x, y, a + r * 14, 1, () => { shape(c, ell(0, 0, q), "#fff3d0", INK, 8); shape(c, ell(0, 0, q * 0.76), "#22c3c4", null); c.beginPath(); for (let i = 0; i <= 40; i++) { const e = i / 40, w = e * TAU * 1.8, h = q * (0.1 + 0.66 * e); c.lineTo(Math.cos(w) * h, Math.sin(w) * h); } strich(c, q * 0.15, "#fff3d0"); }); }
}
function bein(c, hx, hy, fx, fy, fern) {
  const a = Math.atan2(fy - hy, fx - hx), nx = -Math.sin(a), ny = Math.cos(a), q = (u, v) => [mix(hx, fx, u) + nx * v, mix(hy, fy, u) + ny * v];
  const B = [[0, 50], [0.2, 38], [0.46, 21], [0.54, 24], [0.6, 24], [0.68, 16], [0.88, 15], [0.94, 21], [1, 22]], pts = [...B.map(([u, b]) => q(u, -b)), ...B.slice().reverse().map(([u, b]) => q(u, b))];
  const f = d => { d.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x, y] = pts[i]; d.quadraticCurveTo(x0, y0, (x0 + x) / 2, (y0 + y) / 2); } d.lineTo(...pts[pts.length - 1]); d.closePath(); };
  shape(c, f, fern ? C.fern : C.fell, C.ink, 12);
  inside(c, f, () => {
    c.fillStyle = fern ? C.fern2 : C.schnauze; c.beginPath(); poly([q(0.64, -60), q(0.7, 60), q(1.1, 60), q(1.1, -60)])(c); c.fill();
    for (const [u, v, r] of [[0.16, -20, 17], [0.2, 16, 15], [0.31, -10, 14], [0.36, 16, 10], [0.44, -6, 10], [0.57, 6, 9]]) { const [x, y] = q(u, v); weich(c, [q(u - r / 420, v - r * 0.6), q(u - r / 600, v + r * 0.7), q(u + r / 380, v + r * 0.5), q(u + r / 440, v - r * 0.7)], fern ? C.fleck2 : C.fleck, 7); }
    c.fillStyle = "rgba(122,31,53,.28)"; c.beginPath(); poly([q(0, 8), q(0, 90), q(1, 90), q(1, 6)])(c); c.fill();
  });
  at(c, fx, fy, 0, 1, () => { shape(c, d => { d.moveTo(-23, -12); d.lineTo(22, -12); d.lineTo(34, 16); d.lineTo(-30, 16); d.closePath(); }, "#5a2030", C.ink, 6); c.beginPath(); c.moveTo(4, 0); c.lineTo(6, 14); strich(c, 4, C.ink); });
}
const RUMPF = d => { d.moveTo(-470, -70); d.bezierCurveTo(-330, -104, -170, -78, -64, -42); d.bezierCurveTo(-20, -30, 40, -28, 74, 6); d.bezierCurveTo(116, 60, 112, 130, 70, 176); d.bezierCurveTo(20, 226, -80, 214, -190, 196); d.bezierCurveTo(-300, 184, -400, 200, -470, 210); d.closePath(); };
const RFLECK = (() => { const r = rng(8), a = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const x = -440 + i * 66 + (j % 2) * 33, y = -62 + j * 60, n = 6, w = r(0, 6), z = []; for (let q = 0; q < n; q++) { const e = w + q * TAU / n; z.push([x + Math.cos(e) * r(19, 26), y + Math.sin(e) * r(16, 23)]); } a.push(z); } return a; })();

// ---------- Kopf: Ursprung am Nacken, +x zur Schnauze ----------
/** o: blick [x,y] im Kopf, zu = Lid 0..1, sauf = trinkt, ohr = Wackeln */
function kopf(c, x, y, rot, s, o, lage) {
  at(c, x, y, rot, s, () => {
    const lw = 7;
    if (!lage) {
    // hinteres Ohr und Hörner
    at(c, 14, -44, mix(-2.2, -2.95, o.k) + o.ohr, 1, () => shape(c, d => { d.moveTo(0, -10); d.quadraticCurveTo(40, -30, 74, 0); d.quadraticCurveTo(34, 20, 0, 12); d.closePath(); }, C.dunkel, C.ink, lw));
    for (const [hx, hy, r, f] of [[mix(96, 134, o.k), -36, mix(-0.92, -0.5, o.k), 1], [mix(26, 96, o.k), mix(-46, -38, o.k), mix(-1.7, -0.86, o.k), 0]]) at(c, hx, hy, r, 1, () => { shape(c, box(-6, -10, 78, 20, 9), f ? C.dunkel : C.fell, C.ink, lw); shape(c, ell(76, 0, 17, 16), C.horn, C.ink, lw); c.fillStyle = "#a8475a"; c.beginPath(); c.arc(80, 5, 5, 0, TAU); c.fill(); });
    const schaedel = d => { d.moveTo(-22, -40); d.bezierCurveTo(10, -66, 66, -66, 98, -44); d.bezierCurveTo(130, -30, 160, -40, 190, -34); d.bezierCurveTo(222, -28, 226, 18, 204, 36); d.bezierCurveTo(176, 56, 140, 46, 112, 50); d.bezierCurveTo(70, 62, 10, 66, -22, 40); d.closePath(); };
    shape(c, schaedel, C.fell, C.ink, 12);
    inside(c, schaedel, () => {
      c.fillStyle = C.dunkel; c.beginPath(); c.ellipse(50, 66, 120, 26, -0.06, 0, TAU); c.fill();
      c.fillStyle = C.schnauze; c.beginPath(); c.ellipse(196, 2, 66, 58, 0, 0, TAU); c.fill();
      c.fillStyle = C.schnauze2; c.beginPath(); c.ellipse(190, 50, 70, 20, -0.1, 0, TAU); c.fill();
      for (const [a, b, r] of [[4, 24, 13], [30, 42, 10], [-6, -14, 11], [112, -34, 11]]) weich(c, [[a - r, b - r * 0.5], [a, b - r], [a + r, b - r * 0.2], [a + r * 0.4, b + r], [a - r * 0.8, b + r * 0.6]], C.fleck, 5);
      c.fillStyle = "#fff0bf"; c.beginPath(); c.ellipse(60, -58, 60, 12, 0, 0, TAU); c.fill();
      c.fillStyle = "rgba(255,90,90,.5)"; c.beginPath(); c.ellipse(108, 26, 21, 14, 0, 0, TAU); c.fill();
    });
    c.fillStyle = C.fell; c.beginPath(); c.ellipse(-16, 2, 20, 33, 0, 0, TAU); c.fill(); return; }
    c.fillStyle = C.ink; c.beginPath(); c.ellipse(198, -14, 5, 9, 0.5, 0, TAU); c.fill();
    if (o.sauf) { // dicke Backe voller Wasser
      c.fillStyle = C.fell; c.beginPath(); c.arc(140, 28, 34, 0, TAU); c.fill(); c.beginPath(); c.arc(140, 28, 34, -0.1, 2.75); strich(c, 7, C.ink);
      c.fillStyle = "rgba(255,90,90,.5)"; c.beginPath(); c.ellipse(140, 34, 19, 15, 0, 0, TAU); c.fill(); c.fillStyle = "#fff3cf"; c.beginPath(); c.ellipse(132, 12, 11, 6, -0.3, 0, TAU); c.fill();
    } else { c.beginPath(); c.moveTo(208, 16); c.quadraticCurveTo(176, 32, 146, 12); strich(c, 6, C.ink); }
    // Auge: steht waagerecht im Bild; ein halbrundes Lid, drei Wimpern am äußeren Ende
    at(c, 78, 4, -rot + o.neig, 1, () => {
      const R = 29, ly = mix(-R, R, o.zu), E = ell(0, 0, R, R), h = Math.sqrt(Math.max(0, R * R - ly * ly)); shape(c, E, "#fff", C.ink, lw);
      inside(c, E, () => { const [bx, by] = o.blick, x = bx * 9, y = by * 9; c.fillStyle = C.ink; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 6, y + 1 - 7 * (1 - o.zu * 1.4), 6.5, 0, TAU); c.fill(); c.beginPath(); c.arc(x - 6, y + 8, 3, 0, TAU); c.fill();
        c.fillStyle = C.dunkel; c.beginPath(); c.moveTo(-40, -40); c.lineTo(40, -40); c.lineTo(40, ly); c.quadraticCurveTo(0, ly - 14, -40, ly + 2); c.fill(); });
      c.beginPath(); c.ellipse(0, 0, R, R, 0, 0, TAU); strich(c, lw, C.ink);
      c.beginPath(); c.moveTo(-h - 2, ly); c.quadraticCurveTo(0, ly - 14, h, ly); strich(c, 8, C.ink);
      c.beginPath(); for (const [a, d, e, f] of [[-h, 0, -h - 19, -9], [-h, 2, -h - 21, 6], [-h + 3, 5, -h - 14, 19]]) { c.moveTo(a, ly + d); c.quadraticCurveTo((a + e) / 2, ly + (d + f) / 2 + 5, e, ly + f); } strich(c, 6.5, C.ink);
    });
    // vorderes Ohr
    at(c, 2, -6, 2.5 - o.ohr, 1, () => { shape(c, d => { d.moveTo(0, -13); d.quadraticCurveTo(44, -34, 82, 2); d.quadraticCurveTo(38, 24, 0, 14); d.closePath(); }, C.fell, C.ink, lw); c.fillStyle = "#ff9d7e"; c.beginPath(); c.ellipse(38, -2, 22, 8, 0.05, 0, TAU); c.fill(); });
  });
}
function giraffe(c, t, seite, ball) {
  const k = senkung(t, seite), p = hals(k), [sx, sy] = schulter(k), r = neigung(k), q = (x, y) => [sx + x * Math.cos(r) - y * Math.sin(r), sy + x * Math.sin(r) + y * Math.cos(r)];
  const unterHals = f => { const [x, y] = q(f.reduce((a, z) => a + z[0], 0) / 6, f.reduce((a, z) => a + z[1], 0) / 6); return p.some(z => Math.hypot(z.x - x, z.y - y) < z.b + 16); };
  C = DUNST[Math.round((1 - k) * 10)];
  c.save(); if (seite) { c.translate(W, 0); c.scale(-1, 1); }
  // Schatten am Boden
  c.fillStyle = "rgba(140,48,60,.26)"; c.beginPath(); c.ellipse(mix(200, 250, k), 412, mix(210, 250, k), 16, 0, 0, TAU); c.fill();
  if (k > 0.3) { c.globalAlpha = smooth((k - 0.3) / 0.7); c.beginPath(); c.moveTo(420, 412); c.quadraticCurveTo(640, 500, 760, 640); c.lineTo(850, 640); c.quadraticCurveTo(720, 470, 480, 404); c.fill(); c.globalAlpha = 1; }
  bein(c, ...q(-34, 120), mix(140, 96, k), mix(384, 392, k), true);
  at(c, sx, sy, r, 1, () => shape(c, RUMPF, C.fell, C.ink, 12));
  bein(c, ...q(38, 120), mix(262, 416, k), mix(398, 404, k), false);
  halsMalen(c, p, k);
  at(c, sx, sy, r, 1, () => inside(c, RUMPF, () => {
    c.fillStyle = C.fell; c.fillRect(-480, -120, 640, 380); for (const f of RFLECK) if (!unterHals(f)) weich(c, f, C.fleck, 9);
    c.fillStyle = "rgba(122,31,53,.3)"; c.beginPath(); c.moveTo(-480, 120); c.quadraticCurveTo(-150, 130, 60, 150); c.lineTo(130, 260); c.lineTo(-480, 260); c.fill();
    c.beginPath(); c.moveTo(-470, -62); c.bezierCurveTo(-330, -96, -170, -70, -64, -34); strich(c, 12, "#ffeeb8");
  }));
  halsInnen(c, p, k);
  const e = p[N], kr = KOPFROT(k), bx = seite ? W - ball.x : ball.x, dx = bx - e.x - Math.cos(kr) * 70, dy = ball.y - e.y - Math.sin(kr) * 70, l = Math.hypot(dx, dy) || 1, X = dx / l, Y = dy / l;
  const zw = uhr(t * 1 + seite * 1.7) % 2.9;
  const ko = lage => kopf(c, e.x, e.y, kr, 1, { blick: [mix(X, 0.25, k), mix(Y, 0.45, k)], zu: zw < 0.16 ? 0.95 : mix(0.14, 0.44, k), neig: mix(0.05, -0.12, k), sauf: k > 0.6, k, ohr: Math.sin(t * 3 + seite) * 0.1 }, lage);
  ko(0); rinne(c, k, t); ko(1); C = C0;
  c.restore();
  return k;
}
const tropfen = (c, x, y, q) => at(c, x, y, 0, 1, () => shape(c, d => { d.moveTo(0, -q * 2); d.bezierCurveTo(q * 1.2, 0, q, q * 1.2, 0, q * 1.2); d.bezierCurveTo(-q, q * 1.2, -q * 1.2, 0, 0, -q * 2); }, "#7ff0e4", C.ink, 4));

// ---------- Vögel mit Schwimmreifen ----------
function vogel(c, x, y, rot, s, o) {
  at(c, x, y, rot, s, () => {
    c.beginPath(); if (o.sitzt) for (const q of [0, 11]) { c.moveTo(20, -20 + q * 0.6); c.lineTo(50, -21 + q); c.lineTo(53, -30 + q); } else for (const q of [-9, 9]) { c.moveTo(q, -14); c.lineTo(q + (o.stemm || 0), 0); c.lineTo(q + 9 + (o.stemm || 0), 0); } strich(c, 9, INK); strich(c, 4, "#ff9d3c");
    if (o.jubel) at(c, 20, -62, -1.12 + (o.arm + 2.2) * -0.6, 1, () => shape(c, d => { d.moveTo(0, -11); d.quadraticCurveTo(40, -24, 66, -4); d.quadraticCurveTo(36, 16, 0, 11); d.closePath(); }, o.dunkel, INK, 5));
    shape(c, poly([[-18, -34], [-48, -46], [-46, -28], [-18, -20]]), o.dunkel, INK, 5);
    const leib = d => { d.moveTo(0, -92); d.bezierCurveTo(34, -92, 34, -52, 30, -32); d.bezierCurveTo(26, -8, -26, -8, -30, -32); d.bezierCurveTo(-36, -56, -32, -92, 0, -92); d.closePath(); };
    shape(c, leib, o.farbe, INK, 6); inside(c, leib, () => { c.fillStyle = "#fff3d6"; c.beginPath(); c.ellipse(16, -34, 22, 24, 0, 0, TAU); c.fill(); });
    // Schopf oder Badekappe
    if (o.kappe) { const k = d => { d.moveTo(-31, -70); d.bezierCurveTo(-34, -106, 30, -108, 27, -82); d.quadraticCurveTo(0, -88, -31, -70); d.closePath(); }; shape(c, k, o.kappe, INK, 5); inside(c, k, () => { c.beginPath(); c.moveTo(-34, -78); c.quadraticCurveTo(0, -100, 32, -90); strich(c, 6, "#fff"); }); }
    else shape(c, d => { d.moveTo(-4, -90); d.quadraticCurveTo(-22, -100, -24, -114); d.quadraticCurveTo(-8, -112, -2, -102); d.quadraticCurveTo(0, -114, 10, -118); d.quadraticCurveTo(12, -102, 8, -90); d.closePath(); }, o.dunkel, INK, 5);
    // Reifen
    const R = ell(0, -34, 45, 19); shape(c, R, "#fff", INK, 6); inside(c, R, () => { c.fillStyle = o.reif; for (let i = 0; i < 4; i++) { const q = -44 + i * 25; c.beginPath(); poly([[q, -60], [q + 13, -60], [q + 13 + (i - 1.3) * 4, -10], [q + (i - 1.6) * 4, -10]])(c); c.fill(); } c.fillStyle = "rgba(110,20,60,.2)"; c.fillRect(-50, -28, 100, 20); }); shape(c, R, null, INK, 6);
    shape(c, poly([[24, -76], [52, -67], [25, -60]]), "#ffb52e", INK, 5); if (o.jubel) shape(c, poly([[25, -62], [44, -52], [22, -53]]), "#ff8f2e", INK, 4.5);
    shape(c, ell(13, -73, 11, 12), "#fff", INK, 4.5); const [bx, by] = o.blick || [0.5, 0]; c.fillStyle = INK; c.beginPath(); c.arc(13 + bx * 6, -73 + by * 6, 5.4, 0, TAU); c.fill(); if (o.angst) { c.beginPath(); c.moveTo(1, -92); c.lineTo(17, -96); strich(c, 5, INK); }
    // Flügel
    c.save(); c.translate(o.jubel ? -22 : -6, -54); c.rotate(o.arm || 0.9); shape(c, d => { d.moveTo(0, -9); d.quadraticCurveTo(28, -16, o.lang || 36, 0); d.quadraticCurveTo(24, 13, 0, 9); d.closePath(); }, o.dunkel, INK, 5); c.restore();
  });
}
function schlange(c, t, seite) {
  const k = senkung(t, seite), [sx, sy] = schulter(k), r = neigung(k), w = Math.sin(t * 6), z = (1 - k) * 62, q = (x, y) => [sx + x * Math.cos(r) - y * Math.sin(r), sy + x * Math.sin(r) + y * Math.cos(r)];
  const F = seite ? [["#ffd84f", "#e58a1f", "#5b40b4", "#ff5f8a"], ["#ff7f8c", "#c22f4d", "#20b8b0", "#2f7fe0"], ["#6fd0f0", "#2676b8", "#ff5f6e", "#7a55d8"]] : [["#ff5f6e", "#c22f4d", "#20b8b0"], ["#9d82f4", "#5b40b4", "#ffb52e"], ["#2fc4bd", "#168a92", "#ff5f8a"]];
  const reihe = [[-172, -68, { arm: -1.1 + w * 0.25, blick: [0.6, 0.1] }, Math.abs(Math.sin(t * 5)) * 9], [-94, -52, { arm: 0.9, blick: [0.8, 0.3] }, 0], [-18, -36, { arm: 0.5, lang: 42, stemm: -5, blick: [0.9, 0.1] }, 0]];
  c.save(); if (seite) { c.translate(W, 0); c.scale(-1, 1); }
  reihe.forEach(([x, y, o, h], i) => { const [X, Y] = q(x - z * (i ? 1 : 2), y - z * 0.2), [farbe, dunkel, reif, kappe] = F[i]; vogel(c, X + (i === 2 ? w * 2 : 0), Y - h, [0, 0.04, 0.14][i], 0.86, { ...o, farbe, dunkel, reif, kappe }); });
  c.restore();
}
const GELB = { farbe: "#ffe569", dunkel: "#f7a823", reif: "#f0447a", jubel: true, sitzt: true, lang: 56, blick: [0.6, 0.4] };
/** Ein Vogel rutscht mit Abstand hinter dem Ball her */
function rutscher(c, t, seite) {
  const u = uhr(t - seite * H), ab = 0.36, s = weg(u - 0.02) - ab, o = seite ? { ...GELB, kappe: "#ff5f8a" } : GELB, T = 0.5; if (u < 1 || u > NACKEN + T || s < 0.01) return;
  c.save(); if (seite) { c.translate(W, 0); c.scale(-1, 1); }
  if (u > NACKEN) { const f = (u - NACKEN) / T; if (f < 0.4) { const [x, y, a] = rutsch(mix(1 - ab, 1, f / 0.4), 16); vogel(c, x, y, a * 0.5, 0.9, { ...o, arm: -2.45 }); } else { const g = (f - 0.4) / 0.6, [x, y] = qu(rutsch(1, 16), [930, 330], [984, 640], g); vogel(c, x, y, 0, 0.88, { ...o, arm: -2.45 }); } }
  else { const [x, y, a] = rutsch(s, 16); vogel(c, x, y, a * 0.5, 0.9, { ...o, arm: -2.45 + Math.sin(t * 16) * 0.2 }); }
  c.restore();
}
/** Einer ist schon unten und treibt in der Pfütze */
function planscher(c, t) {
  const uh = uhr(t), x = M + 102 * (1 - 2 * smooth((uh - 2.95) / 0.6)) + (uh < 0.6 ? -204 * (1 - smooth(uh / 0.6)) : 0), y = 656 + Math.sin(t * 3) * 2;
  c.save(); c.beginPath(); c.rect(x - 90, y - 130, 180, 130 - 6); c.clip(); vogel(c, x, y + 16, Math.sin(t * 2.2) * 0.06, 0.82, { farbe: "#ff7f8c", dunkel: "#c22f4d", reif: "#2f7fe0", jubel: true, arm: -2.4 + Math.sin(t * 9) * 0.25, lang: 48, blick: [-0.7, -0.6] }); c.restore();
  c.beginPath(); c.ellipse(x, y - 7, 46, 9, 0, 0, Math.PI); strich(c, 5, "#effff8");
  for (const [dx, h, q] of [[-56, 34, 6], [54, 42, 7], [66, 18, 5]]) tropfen(c, x + dx, y - h - Math.abs(Math.sin(t * 4 + dx)) * 8, q);
}

// ---------- Schildkröte als Rutschenwärterin ----------
function schildkroete(c, x, y, t) {
  const w = Math.sin(t * 2.4) * 0.05;
  at(c, x, y, 0, 1, () => {
    c.fillStyle = "rgba(140,48,60,.28)"; c.beginPath(); c.ellipse(0, 4, 104, 13, 0, 0, TAU); c.fill();
    // Schild
    at(c, 64, -34, 0.1 + w, 1, () => {
      shape(c, box(-7, -130, 14, 140, 4), "#a8623a", INK, 6); shape(c, ell(0, -188, 78), "#fff7e2", INK, 9);
      const bogen = d => { d.moveTo(-34, -170); d.quadraticCurveTo(-4, -262, 34, -186); }, spitze = poly([[12, -186], [60, -196], [44, -146]]);
      c.beginPath(); bogen(c); strich(c, 19, "#f0502e"); shape(c, spitze, "#f0502e", "#f0502e", 5);
      shape(c, ell(-34, -164, 23), "#fff", INK, 7); c.beginPath(); for (let i = 0; i < 5; i++) c.lineTo(-34 + Math.sin(i * TAU / 5) * 10, -164 - Math.cos(i * TAU / 5) * 10); c.closePath(); c.fillStyle = INK; c.fill();
    });
    for (const q of [-52, 38]) shape(c, box(q - 16, -26, 34, 30, 12), "#7fbf62", INK, 6);
    shape(c, poly([[60, -24], [98, -6], [60, -8]]), "#7fbf62", INK, 6);
    const p = d => { d.moveTo(-86, -20); d.bezierCurveTo(-84, -100, 60, -104, 66, -20); d.closePath(); };
    shape(c, p, "#c9743c", INK, 7); inside(c, p, () => { for (const [a, b, r] of [[-12, -62, 21], [-54, -44, 17], [32, -44, 17], [-12, -20, 14]]) { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(a + Math.cos(i * TAU / 6) * r, b + Math.sin(i * TAU / 6) * r * 0.85); c.closePath(); c.fillStyle = "#f0a552"; c.fill(); strich(c, 4, "#8a3f2c"); } });
    shape(c, box(-92, -28, 164, 15, 7), "#ffd98c", INK, 6);
    // Arm und Kopf
    c.beginPath(); c.moveTo(44, -24); c.quadraticCurveTo(62, -20, 66, -44); strich(c, 25, INK); strich(c, 14, "#7fbf62");
    at(c, 0, 0, 0, 1, () => {
      c.beginPath(); c.moveTo(-62, -34); c.quadraticCurveTo(-94, -40, -98, -66); strich(c, 38, INK); strich(c, 26, "#7fbf62");
      shape(c, ell(-104, -82, 33, 29), "#8fd070", INK, 7); c.fillStyle = "rgba(255,110,90,.5)"; c.beginPath(); c.ellipse(-92, -70, 9, 6, 0, 0, TAU); c.fill();
      shape(c, ell(-114, -82, 11, 12), "#fff", INK, 4); c.fillStyle = INK; c.beginPath(); c.arc(-116, -81, 6, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(-128, -66); c.quadraticCurveTo(-114, -56, -100, -64); strich(c, 5, INK);
      // Kappe und Pfeife
      shape(c, d => { d.moveTo(-136, -102); d.bezierCurveTo(-134, -138, -76, -138, -74, -102); d.closePath(); }, "#ff4f5e", INK, 6); shape(c, box(-156, -109, 66, 11, 5), "#fff", INK, 5);
    });
  });
}

// ---------- Kulisse ----------
const SONNE = [850, 62, 172];
function akazie(b, x, y, s, col, licht) {
  at(b, x, y, 0, s, () => {
    b.fillStyle = b.strokeStyle = col; b.lineCap = "round"; const ast = (w, ...p) => { b.beginPath(); b.moveTo(p[0], p[1]); b.quadraticCurveTo(p[2], p[3], p[4], p[5]); b.lineWidth = w; b.stroke(); };
    ast(20, 0, 6, 10, -70, -8, -120); ast(12, -6, -112, -30, -160, -84, -196); ast(12, -6, -112, 30, -160, 74, -200); ast(8, 0, -120, -6, -170, 0, -206); ast(7, -40, -166, -50, -190, -44, -210);
    const dach = (cx, cy, w, h, f) => { b.fillStyle = f; b.beginPath(); b.moveTo(cx - w, cy); b.bezierCurveTo(cx - w * 1.02, cy - h * 0.7, cx - w * 0.55, cy - h * 0.8, cx - w * 0.4, cy - h * 0.95); b.bezierCurveTo(cx - w * 0.1, cy - h * 1.35, cx + w * 0.2, cy - h * 1.25, cx + w * 0.4, cy - h); b.bezierCurveTo(cx + w * 0.7, cy - h * 0.9, cx + w * 1.02, cy - h * 0.6, cx + w, cy); for (let i = 1; i <= 8; i++) b.quadraticCurveTo(cx + w - (i - 0.5) * w / 4, cy + 13, cx + w - i * w / 4, cy); b.closePath(); b.fill(); };
    dach(0, -200, 178, 48, col); dach(licht[0] * 14, -219, 140, 24, licht[1]); dach(licht[0] * 4, -206, 156, 24, col); dach(-76, -178, 72, 24, col);
  });
}
function himmel(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#b52a4c"], [0.3, "#e4484f"], [0.6, "#ff7a50"], [0.85, "#ffab62"], [1, "#ffd08a"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  const [x, y, r] = SONNE; glow(b, x, y, 760, "255,205,120", 0.85);
  b.fillStyle = "rgba(255,226,160,.22)"; for (const q of [1.75, 1.4]) { b.beginPath(); b.arc(x, y, r * q, 0, TAU); b.fill(); }
  b.fillStyle = lin(b, y - r, y + r, [[0, "#fffbe6"], [1, "#ffe9a6"]]); b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill();
  const wolke = (x, y, w, h, col) => { b.fillStyle = col; b.beginPath(); b.moveTo(x - w, y); b.quadraticCurveTo(x - w * 0.6, y - h, x - w * 0.2, y - h * 0.9); b.quadraticCurveTo(x + w * 0.2, y - h * 1.9, x + w * 0.5, y - h * 0.8); b.quadraticCurveTo(x + w * 0.8, y - h * 0.8, x + w, y); b.quadraticCurveTo(x, y + h * 0.5, x - w, y); b.fill(); };
  wolke(700, -110, 190, 17, "#ff8d68"); wolke(560, -30, 120, 12, "#ff9a6a"); wolke(1250, 30, 150, 14, "#ffc98a"); wolke(880, 60, 110, 10, "#ffd79a"); wolke(1640, -60, 170, 15, "#ff8060");
}
function ferne(b, R) {
  // Tafelberg
  shape(b, d => { d.moveTo(560, FT); d.lineTo(640, 230); d.lineTo(676, 146); d.lineTo(700, 136); d.lineTo(944, 130); d.lineTo(962, 146); d.lineTo(988, 222); d.lineTo(1090, FT); d.closePath(); }, "#e8694f", null);
  b.fillStyle = "#cf4f4d"; b.beginPath(); poly([[560, FT], [640, 230], [676, 146], [700, 136], [760, 134], [744, 190], [776, 240], [748, FT]])(b); b.fill();
  b.fillStyle = "#ffa061"; b.beginPath(); poly([[944, 130], [962, 146], [988, 222], [1090, FT], [1010, FT], [944, 226], [930, 160]])(b); b.fill();
  b.fillStyle = "#c8484b"; for (const [x, y, w, h] of [[800, 150, 9, 54], [846, 146, 7, 70], [890, 150, 8, 44]]) { b.beginPath(); poly([[x, y], [x + w, y + 4], [x + w * 0.6, y + h]])(b); b.fill(); }
  b.fillStyle = "#ffbb78"; b.fillRect(700, 133, 244, 5);
  b.fillStyle = "#d9584c"; b.beginPath(); b.moveTo(R.x0, FT); b.lineTo(R.x0, 250); b.bezierCurveTo(200, 210, 420, 280, 640, 276); b.bezierCurveTo(900, 292, 1200, 284, 1400, 262); b.bezierCurveTo(1560, 240, 1700, 262, R.x1, 236); b.lineTo(R.x1, FT); b.fill();
  akazie(b, 650, 288, 0.34, "#a63644", [1, "#c94a48"]); akazie(b, 1010, 292, 0.26, "#a63644", [0, "#c94a48"]); akazie(b, 780, 290, 0.22, "#a63644", [1, "#c94a48"]);
  b.fillStyle = "#9b2f45"; b.beginPath(); b.moveTo(R.x0, FT + 4); b.lineTo(R.x0, 296); for (let x = R.x0; x < R.x1 + 30; x += 22) b.quadraticCurveTo(x + 11, 292 + Math.sin(x) * 7, x + 22, 300); b.lineTo(R.x1 + 30, FT + 4); b.fill();
  akazie(b, 1668, 318, 0.95, "#6d1f3d", [-1, "#a03648"]); akazie(b, 66, 318, 0.8, "#6d1f3d", [1, "#a03648"]);
}
const TX = 1062, TW = 156;
const teich = d => { d.moveTo(TX - TW, 346); d.bezierCurveTo(TX - TW, 326, TX - TW * 0.4, 326, TX, 324); d.bezierCurveTo(TX + TW * 0.5, 320, TX + TW, 328, TX + TW, 344); d.bezierCurveTo(TX + TW, 364, TX + TW * 0.4, 364, TX - TW * 0.1, 364); d.bezierCurveTo(TX - TW * 0.6, 368, TX - TW, 364, TX - TW, 346); d.closePath(); };
function sand(b, R) {
  b.fillStyle = lin(b, FT, R.y1, [[0, "#f2b678"], [0.2, "#f9d598"], [0.6, "#ffe9b8"], [1, "#f7d596"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  glow(b, SONNE[0], FT + 60, 620, "255,246,210", 0.7, 0.4);
  const VY = FT - 330 * 0.9, r = rng(23), q = (x, y) => [M + (x - M) * (y - VY) / (G - VY), y];
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Trockenschollen: verschobenes Wabennetz, hinten kleiner
  const YS = [332, 343, 356, 372, 392, 417, 448, 486, 533, 590, 660, 745], k = (i, j) => { const [a, h] = [Math.sin(i * 12.9 + j * 78.2) * 437.5, Math.sin(i * 39.3 + j * 11.1) * 217.1]; return q(i * 62 + (a - Math.floor(a) - 0.5) * 34, YS[j] + ((i + j) % 2 ? -1 : 1) * (YS[j] - 300) * 0.05 + (h - Math.floor(h) - 0.5) * (YS[j] - 300) * 0.07); };
  b.lineCap = b.lineJoin = "round";
  const riss = (P, Q) => { const w = 1.4 + (P[1] - FT) / 95, mx = (P[0] + Q[0]) / 2 + r(-5, 5), my = (P[1] + Q[1]) / 2 + r(-2, 2), z = () => { b.beginPath(); b.moveTo(...P); b.lineTo(mx, my); b.lineTo(...Q); }; b.save(); b.translate(0, w * 0.9); z(); strich(b, w, "rgba(255,253,236,.85)"); b.restore(); z(); strich(b, w, "rgba(196,116,70,.5)"); };
  for (let j = 0; j < YS.length - 1; j++) for (let i = -6; i < 38; i++) {
    if ((i + j) % 2 === 0) { if (r() < 0.24) { b.fillStyle = r() < 0.55 ? "rgba(255,251,228,.7)" : "rgba(240,176,104,.24)"; b.beginPath(); poly([k(i, j), k(i + 1, j), k(i + 2, j), k(i + 2, j + 1), k(i + 1, j + 1), k(i, j + 1)])(b); b.fill(); } if (r() < 0.86) riss(k(i, j), k(i, j + 1)); }
    if (r() < 0.86) riss(k(i, j), k(i + 1, j));
  }
  b.restore();
  // Linien wie mit dem Huf gezogen: Furche mit hellem Rand
  b.save(); b.translate(0, 3.5); K.fieldLines(b, "rgba(255,253,238,.95)", R); b.restore(); b.save(); b.setLineDash([34, 5, 16, 4, 52, 6]); K.fieldLines(b, "rgba(168,78,52,.72)", R); b.restore();
  K.front(b, R, "", "#7a2a30", "", true);
}
function wasserloch(b) {
  // spiegelt den Abendhimmel; Türkis gehört nur der Rutsche und der Trinkpfütze
  b.save(); b.translate(0, 4); shape(b, teich, "#d08a58", "#d08a58", 12); b.restore(); shape(b, teich, lin(b, 322, 366, [[0, "#7b3a7c"], [0.45, "#c9506f"], [1, "#ff9468"]]), "#5c2450", 5);
  inside(b, teich, () => { b.fillStyle = "#ffd9a0"; for (const [x, y, w] of [[-52, 334, 40], [-44, 343, 58], [-56, 352, 34]]) { b.beginPath(); b.ellipse(TX + x, y, w, 2.8, 0, 0, TAU); b.fill(); } });
}
const grasbueschel = (b, x, y, s, col, l) => at(b, x, y, 0, s, () => { for (const [a, h] of [[-0.8, 40], [-0.4, 60], [0, 72], [0.4, 58], [0.85, 38]]) shape(b, d => { d.moveTo(-9 + a * 8, 0); d.quadraticCurveTo(a * 22, -h * 0.6, a * h * 0.8, -h); d.quadraticCurveTo(a * 34 + 6, -h * 0.4, 9 + a * 8, 0); d.closePath(); }, a > 0 ? l : col, INK, 5); });

// ---------- Pfütze ----------
const WASSER = c => lin(c, 620, 682, [[0, "#17a3ac"], [1, "#74ead9"]]);
const PF = [M, 650, 172, 30];
function pfuetze(c, t) {
  const [x, y, w, h] = PF, p = d => { d.moveTo(x - w, y); d.bezierCurveTo(x - w, y - h * 1.1, x - w * 0.4, y - h * 0.8, x - w * 0.1, y - h); d.bezierCurveTo(x + w * 0.5, y - h * 1.3, x + w, y - h * 0.8, x + w, y); d.bezierCurveTo(x + w * 1.02, y + h, x + w * 0.4, y + h * 1.1, x, y + h); d.bezierCurveTo(x - w * 0.6, y + h * 1.2, x - w, y + h * 0.9, x - w, y); d.closePath(); };
  return p;
}
function wellen(c, t, a) {
  inside(c, pfuetze(c, t), () => { for (let i = 0; i < 3; i++) { const f = bruch(t * 0.7 + i / 3); c.beginPath(); c.ellipse(M + a, 640, 26 + f * 100, 5 + f * 18, 0, 0, TAU); c.globalAlpha = 1 - f; strich(c, 5, "#e6fff6"); c.globalAlpha = 1; } });
}

// ---------- Ballspur ----------
const wo = u => u < OBEN_AN ? qu(ANNAHME, LOB, START, u / OBEN_AN) : u < NACKEN ? rutsch(weg(u)) : qu(ENDE, SPRUNG, FANG, (u - NACKEN) / (KICK - NACKEN));
const ballort = t => { const u = uhr(t), [x, y] = wo(u % H); return u < H ? [x, y] : [W - x, y]; };
function spur(c, t) {
  const u = uhr(t) % H, r = uhr(t) >= H; if (u < OBEN_AN || u > KICK) return;
  c.save(); if (r) { c.translate(W, 0); c.scale(-1, 1); }
  const s = weg(u);
  if (u < NACKEN) {
    // Kontaktschatten und ein heller, glatter Schweif
    const l = Math.min(0.3, s - S0), [sx, sy, sa] = rutsch(s, 10), kurve = (x0, w) => { const a = [], b = []; for (let i = 0; i <= 24; i++) { const e = s - x0 - (l - x0) * i / 24, q = w * (1 - i / 24) ** 0.8; a.push(rutsch(e, -q).slice(0, 2)); b.unshift(rutsch(e, q).slice(0, 2)); } return poly([...a, ...b]); };
    if (l > 0.03) { c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); kurve(0, 27)(c); c.fill(); c.fillStyle = "#a5f3ea"; c.beginPath(); kurve(0.03, 11)(c); c.fill(); }
    // Bugwelle: weißer Schaumkragen, der links und rechts über den Rand schwappt
    if (s < 0.96) at(c, sx, sy, sa, 1, () => {
      const B = [[34, 0, 19], [26, 21, 18], [26, -21, 18], [8, 38, 18], [8, -38, 18], [-16, 48, 15], [-16, -48, 15], [-38, 50, 10], [-38, -50, 10]].map(([x, y, q], i) => [x, y, q + Math.sin(t * 13 + i * 2) * 1.5]);
      for (const [d, col] of [[5.5, INK], [0, "#fff"]]) { c.fillStyle = col; for (const [x, y, q] of B) { c.beginPath(); c.arc(x, y, q + d, 0, TAU); c.fill(); } }
      c.fillStyle = "#fff"; c.beginPath(); poly([[-40, -24], [0, -36], [34, 0], [0, 36], [-40, 24]])(c); c.fill();
      c.fillStyle = "#a5f3ea"; for (const v of [-1, 1]) { c.beginPath(); c.ellipse(-14, v * 53, 10, 5, v * 0.5, 0, TAU); c.fill(); }
    });
    for (const v of [-1, 1]) for (const [e, d, q] of [[0.05, 58, 7], [-0.06, 82, 6]]) { const [x, y] = rutsch(s + e, v * d); tropfen(c, x, y, q); }
  }
  c.globalAlpha = clamp((u - OBEN_AN - 0.1) / 0.25, 0, 1);
  // Zielscheibe frei im Sand
  const pu = 1 + Math.sin(t * 6) * 0.04; for (const [q, col] of [[1, "#f0502e"], [0.68, "#fff7e2"], [0.36, "#f0502e"]]) { c.beginPath(); c.ellipse(FANG[0], G + 8, 70 * q * pu, 21 * q * pu, 0, 0, TAU); c.fillStyle = col; c.fill(); if (q === 1) strich(c, 5, INK); }
  // Bogen von der Lippe zur Scheibe: flache Punkte in gleichem Abstand, laufen zum Ziel hin aus
  const bogen = [], Z = [FANG[0], G + 4]; for (let i = 0; i <= 400; i++) bogen.push(qu(ENDE, SPRUNG, Z, i / 400));
  let weit = 0, naechst = 30; const jetzt = (u - NACKEN) / (KICK - NACKEN); for (let i = 1; i <= 400; i++) { weit += Math.hypot(bogen[i][0] - bogen[i - 1][0], bogen[i][1] - bogen[i - 1][1]); if (weit < naechst) continue; naechst += 35; if (i / 400 < jetzt + 0.08 || Math.abs(bogen[i][1] - Z[1]) < 24) continue; c.fillStyle = "#f0502e"; c.beginPath(); c.arc(...bogen[i], mix(13, 7, i / 400), 0, TAU); c.fill(); }
  c.restore();
}

/** Spieler: a = Zeit seit dem eigenen Schuss, Ergebnis als linker Spieler */
const WART = W - 1316, NAH = W - 1222, lauf = a => a < 1.3 ? mix(NAH, 392, smooth(a / 1.3)) : a < 5.2 ? mix(392, WART, smooth((a - 1.3) / 2.2)) : mix(WART, NAH, smooth((a - 5.2) / 0.7));

export default {
  name: "Giraffenrutsche", satz: "Senkt die Giraffe zum Trinken den Hals, saust der Ball darauf wie auf einer Rutsche.",
  zeit: 2,
  arena: {
    bg(b, R) {
      b.save(); b.lineJoin = b.lineCap = "round"; himmel(b, R); ferne(b, R); sand(b, R); wasserloch(b);
      grasbueschel(b, 548, 372, 0.62, "#d98a3c", "#f2b04e");
      b.save(); b.translate(0, 5); shape(b, pfuetze(b), "#c77a4c", "#c77a4c", 14); b.restore(); shape(b, pfuetze(b), WASSER(b), INK, 6); b.restore();
    },
    mid(c, s) {
      const t = s.t; c.save(); c.lineJoin = c.lineCap = "round";
      inside(c, teich, () => { for (let i = 0; i < 4; i++) { const [a, b] = K.streu(i + 3), x = TX - 120 + a * 210 + Math.sin(t * 0.8 + i) * 10; c.beginPath(); c.moveTo(x, 334 + b * 24); c.lineTo(x + 34 + b * 26, 334 + b * 24); strich(c, 3, "rgba(255,226,190,.6)"); } });
      c.restore();
    },
  },
  lage(t) {
    const u = uhr(t), [x, y] = ballort(t), k = a => a > P - 1.1 || a < 0.12 ? 0.75 : 0;
    const a0 = u, a1 = uhr(t - H);
    return { p: [{ x: lauf(a0), dir: 1, kick: k(a0), vx: a0 > 1.3 && a0 < 3.4 ? 260 : undefined }, { x: W - lauf(a1), dir: -1, kick: k(a1), mood: a1 > 4 ? "happy" : "" }], b: { x, y, r: 24 + 10 * smooth((u % H) / OBEN_AN) * (1 - smooth(((u % H) - NACKEN) / 0.4)) } };
  },
  hinten(c, s) {
    const t = s.t, ball = { x: s.b.x, y: s.b.y }, tief = [senkung(t, 0), senkung(t, 1)];
    at(c, 1338, 408, 0, 0.66, () => schildkroete(c, 0, 0, t));
    if (Math.max(...tief) > 0.8) wellen(c, t, tief[0] > tief[1] ? -30 : 30);
    giraffe(c, t, 1, ball); schlange(c, t, 1); giraffe(c, t, 0, ball); schlange(c, t, 0); planscher(c, t);
    // Schnauze taucht ein
    for (const i of [0, 1]) if (tief[i] > 0.85) {
      const p = hals(tief[i])[N], a = 55 * GR, x = (i ? W : 0) + (i ? -1 : 1) * (p.x + Math.cos(a) * 200);
      c.save(); c.globalAlpha = smooth((tief[i] - 0.85) / 0.15); inside(c, pfuetze(c, t), () => { c.fillStyle = WASSER(c); c.beginPath(); c.ellipse(x - (i ? -4 : 4), 672, 84, 30, 0, 0, TAU); c.fill(); });
      for (const z of [0, 0.5]) { const f = bruch(t * 0.8 + z); c.beginPath(); c.ellipse(x, 653, 60 + f * 38, 8 + f * 8, 0, 0.1, Math.PI - 0.1); c.globalAlpha = 1 - f; strich(c, 5, "#effff8"); } c.restore();
    }
    rutscher(c, t, 0); rutscher(c, t, 1); spur(c, t);
    // Spritzer am Maul
    for (const i of [0, 1]) if (tief[i] > 0.92) { const p = hals(tief[i])[N], x = (i ? W : 0) + (i ? -1 : 1) * (p.x + Math.cos(55 * GR) * 200); for (const [dx, h, q] of [[-112, 14, 6], [-136, 34, 7.5], [68, 30, 7], [90, 12, 5.5]]) { const f = Math.abs(Math.sin(t * 4 + dx)); tropfen(c, x + (i ? -1 : 1) * dx, 650 - h - f * 10, q); } }
    // Staub hinter dem, der rennt
    for (const i of [0, 1]) { const a = uhr(t - i * H), d = i ? -1 : 1; if (a < 1.45 || a > 3.3) continue; const e = smooth((a - 1.45) / 0.3) * (1 - smooth((a - 3) / 0.3)), x0 = i ? W - lauf(a) : lauf(a);
      c.save(); c.globalAlpha = e; for (let j = 0; j < 3; j++) { const f = bruch(t * 2.2 + j / 3); shape(c, ell(x0 - d * (56 + f * 78), G - 8 - f * 16, 9 + 12 * f * (1.4 - f), 8 + 10 * f * (1.4 - f)), "#fff3d2", "#b8744a", 4.5); }
      for (const [y, l] of [[-92, 34], [-62, 50], [-34, 36]]) { c.beginPath(); c.moveTo(x0 - d * 86, G + y); c.lineTo(x0 - d * (86 + l), G + y); strich(c, 6, "#b8744a"); } c.restore(); }
  },
  vorn(c, s) {},
};
