// Schattentheater: alles besteht aus Bernsteinlicht und violettem Scherenschnitt. Grundbausteine sind die Schattentiere
// (hase, vogel, kroko), das ausgeschnittene Loch (loch) und die Fingerflügel, die Hände und Vogel gemeinsam haben.
import * as K from "../kit.js";
const { INK, TAU, FT, G, M, W, ell, shape, box, lin, linX, at, mix, clamp, smooth, eo, back, inside, streu, star, poly, glow, strich, feld, aus, rohr, layer } = K;

// ---------- Farbwelt ----------
const V0 = "#210f3a", V1 = "#321a58", V2 = "#472878", V3 = "#6240a0", V4 = "#9170d0", A0 = "#fff6cf", A1 = "#ffdd7a", A2 = "#ffb83f", A3 = "#f28c2c", A4 = "#b8501f", GOLD = "#f0b84a", GOLDD = "#a8662a";
const HAND = "#f2a868", HANDD = "#c06c40";

// ---------- Bausteine ----------
const mond = (x, y, r, rot = 0) => c => { c.moveTo(x + Math.cos(rot - 1.1) * r, y + Math.sin(rot - 1.1) * r); c.arc(x, y, r, rot - 1.1, rot + 1.1, true); c.quadraticCurveTo(x - Math.cos(rot) * r * 0.42, y - Math.sin(rot) * r * 0.42, x + Math.cos(rot - 1.1) * r, y + Math.sin(rot - 1.1) * r); c.closePath(); };
/** ausgeschnittenes Loch, durch das Licht fällt: dunkle Schnittkante, Fläche, Papierdicke oben */
function loch(c, p, col, lw) {
  c.save(); c.lineJoin = "round"; c.beginPath(); p(c); strich(c, lw * 1.7, "#1c0b38"); c.restore();
  c.beginPath(); p(c); c.fillStyle = col; c.fill();
  c.save(); c.beginPath(); p(c); c.clip(); c.translate(0, -lw * 0.25); c.beginPath(); p(c); strich(c, lw * 0.9, "rgba(200,84,20,.5)"); c.restore();
}
const linie = (c, w, col, ...pts) => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) pts[i].length > 2 ? c.quadraticCurveTo(...pts[i]) : c.lineTo(...pts[i]); strich(c, w, col); };
const voll = (c, col, ...p) => { c.fillStyle = col; for (const q of p) { c.beginPath(); q(c); c.fill(); } };
/** Hase, steht auf 0,0, etwa 104 hoch, schaut nach rechts. o.pfoten: "" | verschraenkt | winkt */
function hase(c, f, l, o = {}) {
  c.save(); c.lineCap = c.lineJoin = "round"; const w = o.ohr || 0;
  linie(c, 11, f, [1, -68], [-9 - w * 6, -84, -9 - w * 14, -99]); linie(c, 11, f, [11, -70], [12, -86, 9 + w * 10, -103]);
  voll(c, f, ell(-2, -25, 21, 26), ell(8, -57, 19, 16.5), ell(-23, -15, 8), ell(7, -4, 19, 5.5));
  if (o.pfoten === "verschraenkt") { linie(c, 9, f, [12, -36], [31, -34], [22, -25]); linie(c, 3, l, [3, -29], [14, -34, 24, -27]); linie(c, 3, l, [6, -21], [15, -23, 22, -31]); }
  else if (o.pfoten === "winkt") linie(c, 9, f, [12, -38], [30, -42, 37 + Math.sin(o.t || 0) * 5, -62]);
  else linie(c, 9, f, [10, -34], [24, -33]);
  if (l) { if (o.froh) { linie(c, 3.4, l, [8, -58], [12, -65, 16, -58]); linie(c, 3.4, l, [11, -49.5], [17, -45, 22, -51]); } else if (o.trotz) { linie(c, 3.6, l, [9, -62], [18, -58]); linie(c, 3, l, [15, -49], [19, -52, 23, -49]); } else voll(c, l, ell(14, -59, 3.2)); linie(c, 2.6, l, [1, -74], [-6, -86, -8, -95]); }
  c.restore();
}
/** Vogel im Flug, Mitte 0,0, etwa 100 breit, fliegt nach rechts */
function vogel(c, f, l, k = 0) {
  voll(c, f, ell(0, 4, 27, 14, 0.08), ell(27, -6, 12), poly([[36, -11], [53, -4], [36, 1]]), poly([[-20, 0], [-54, -8], [-46, 4], [-56, 12], [-20, 12]]));
  voll(c, f, q => { q.moveTo(-14, 2); q.quadraticCurveTo(-34, -30 + k * 30, -30, -48 + k * 60); q.lineTo(-18, -38 + k * 50); q.lineTo(-10, -47 + k * 60); q.lineTo(-2, -34 + k * 46); q.lineTo(8, -40 + k * 52); q.quadraticCurveTo(16, -18, 16, 2); q.closePath(); });
  if (l) voll(c, l, ell(29, -8, 2.8));
}
/** Krokodil, steht auf 0,0, reicht von x -92 bis 84, schaut nach rechts; auf = Maulwinkel */
function kroko(c, f, l, auf = 0.5) {
  voll(c, f, q => { q.moveTo(-90, -4); q.quadraticCurveTo(-56, -10, -40, -27); q.quadraticCurveTo(-10, -40, 24, -32); q.lineTo(30, -6); q.lineTo(-34, -5); q.quadraticCurveTo(-64, 2, -90, -4); q.closePath(); });
  c.beginPath(); for (let i = 0; i < 6; i++) { const x = -60 + i * 14, y = -17 - Math.sin((i + 1) / 6 * 2) * 14; c.moveTo(x - 7, y + 4); c.lineTo(x, y - 9); c.lineTo(x + 8, y + 2); } c.fillStyle = f; c.fill();
  voll(c, f, box(-34, -10, 14, 12, 4), box(8, -10, 14, 12, 4));
  const zahn = (y, d) => { c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(34 + i * 12, y); c.lineTo(39 + i * 12, y + d); c.lineTo(44 + i * 12, y); } c.fillStyle = f; c.fill(); };
  voll(c, f, poly([[18, -20], [80, -13], [84, -7], [74, -3], [18, -3]])); zahn(-15, -8);
  at(c, 22, -20, -auf, 1, () => { c.translate(-22, 20); voll(c, f, q => { q.moveTo(14, -18); q.lineTo(16, -34); q.quadraticCurveTo(28, -47, 38, -33); q.lineTo(74, -29); q.quadraticCurveTo(87, -28, 84, -19); q.lineTo(20, -17); q.closePath(); }); zahn(-20, 8); if (l) voll(c, l, ell(28, -35, 3.4)); });
}
const krone = c => { c.moveTo(-26, 0); c.lineTo(-33, -30); c.lineTo(-15, -15); c.lineTo(0, -40); c.lineTo(15, -15); c.lineTo(33, -30); c.lineTo(26, 0); c.closePath(); };

// ---------- Hände und ihr Vogel: gleiche Flügel aus vier Fingern ----------
const FINGER = [[92, -40, 196, -150, 330, -158, 64], [116, -18, 250, -98, 404, -90, 68], [120, 14, 250, -28, 398, -6, 64], [100, 42, 206, 28, 322, 68, 54]];
/** Finger: gebogen, zur Spitze schmaler */
const finger = ([a, b, e, g, h, i, w], z = 0, sp = 0.62) => c => {
  const l = [], m = []; let wi = 0; for (let k = 0; k <= 12; k++) { const t = k / 12, x = (1 - t) ** 2 * a + 2 * t * (1 - t) * e + t * t * h, y = (1 - t) ** 2 * b + 2 * t * (1 - t) * g + t * t * i, dx = (1 - t) * (e - a) + t * (h - e), dy = (1 - t) * (g - b) + t * (i - g), d = Math.hypot(dx, dy), r = w / 2 * mix(1, sp, t) * (1 + 0.06 * Math.sin(t * 9)) + z; wi = Math.atan2(dy, dx); l.push([x - dy / d * r, y + dx / d * r]); m.push([x + dy / d * r, y - dx / d * r]); }
  l.forEach((q, k) => (k ? c.lineTo(...q) : c.moveTo(...q))); c.arc(h, i, w / 2 * sp * (1 + 0.06 * Math.sin(9)) + z, wi + Math.PI / 2, wi - Math.PI / 2, true); m.reverse().forEach(q => c.lineTo(...q)); c.closePath();
};
const fluegel = (c, d, k, fn) => { c.save(); c.scale(d, 1); c.translate(30, 0); c.rotate(-k * 0.2); c.scale(1 - Math.abs(k) * 0.05, 1); c.translate(-30, 0); fn(); c.restore(); };
/** Riesenschatten: Vogel mit Fingerflügeln, Mitte 0,0, Spannweite etwa 940; die Krallen halten den Ball bei 0,KB */
function schattenvogel(c, f, l, k) {
  c.lineCap = c.lineJoin = "round";
  for (const d of [-1, 1]) fluegel(c, d, k, () => { voll(c, f, q => { q.moveTo(0, -46); q.quadraticCurveTo(70, -78, 130, -66); q.quadraticCurveTo(170, 0, 132, 69); q.quadraticCurveTo(60, 88, 0, 76); q.closePath(); }); c.save(); c.scale(1.14, 1); for (const q of FINGER) voll(c, f, finger(q, 0, 0.5)); c.restore(); });
  for (const [x, y] of [[-196, 104], [-178, 134], [-142, 154]]) linie(c, 25, f, [-14, 44], [-70, 84, x, y]);
  voll(c, f, ell(0, 18, 56, 84), ell(26, -88, 41, 38), q => { q.moveTo(-34, -20); q.quadraticCurveTo(-26, -84, 10, -118); q.lineTo(52, -60); q.quadraticCurveTo(36, -30, 44, 0); q.closePath(); }, q => { q.moveTo(56, -110); q.quadraticCurveTo(92, -104, 112, -78); q.quadraticCurveTo(82, -72, 56, -62); q.closePath(); });
  for (const [x, y] of [[4, -146], [-14, -136]]) linie(c, 13, f, [16, -110], [x + 4, -128, x, y]);
  voll(c, l, ell(38, -92, 8.5)); 
  voll(c, l, mond(0, 24, 25, -0.4), star(30, 2, 5, 12));
}
const KB = 176;
/** kräftige Beine; je Fuß greift eine lange Kralle außen um den Ball, eine kurze vorn darüber (Ballmitte 0,KB, Radius 59) */
const krallen = (c, f) => { c.lineCap = c.lineJoin = "round"; for (const d of [-1, 1]) {
  voll(c, f, poly([[d * 4, 66], [d * 56, 58], [d * 70, 118], [d * 34, 132]]), ell(d * 53, 128, 21, 18, d * 0.5));
  const kralle = (a0, a1, r0, r1, b) => voll(c, f, q => { const n = 14, l = i => { const k = i / n, a = mix(a0, a1, k), z = mix(r0, r1, k), h = b / 2 * Math.sqrt(1 - k ** 1.6); return [a, z, h]; }; for (let i = 0; i <= n; i++) { const [a, z, h] = l(i), P = [d * Math.cos(a) * (z + h), KB + Math.sin(a) * (z + h)]; i ? q.lineTo(...P) : q.moveTo(...P); } for (let i = n; i >= 0; i--) { const [a, z, h] = l(i); q.lineTo(d * Math.cos(a) * (z - h), KB + Math.sin(a) * (z - h)); } q.closePath(); });
  kralle(-0.95, 0.8, 72, 56, 25); kralle(-0.95, -0.62, 62, 24, 24);
} };
/** die echten Hände, gleiche Haltung; Maßstab wie der Vogel */
function haende(c, k) {
  c.lineCap = c.lineJoin = "round"; const L = 13;
  for (const d of [-1, 1]) fluegel(c, d, k, () => {
    // Unterarm und Samtärmel
    const arm = poly([[34, 30], [128, 30], [176, 170], [82, 200]]); shape(c, arm, HAND, INK, 2 * L); voll(c, HANDD, poly([[96, 40], [128, 30], [176, 170], [136, 186]]));
    const p = poly([[62, 172], [200, 126], [330, 460], [130, 500]]); shape(c, p, V3, INK, L); inside(c, p, () => { voll(c, V2, poly([[168, 120], [220, 100], [400, 500], [270, 500]])); voll(c, V4, poly([[84, 160], [104, 156], [190, 500], [160, 500]])); });
    shape(c, poly([[54, 158], [192, 108], [206, 146], [68, 200]]), GOLD, INK, L); linie(c, 7, "#ffe9a8", [66, 168], [186, 124]);
    const hand = q => { q.moveTo(22, -26); q.quadraticCurveTo(64, -84, 122, -72); q.quadraticCurveTo(176, 0, 138, 66); q.quadraticCurveTo(84, 110, 34, 60); q.closePath(); };
    c.beginPath(); hand(c); strich(c, 2 * L, INK);
    for (const q of FINGER) { c.beginPath(); finger(q)(c); strich(c, 2 * L, INK); }
    voll(c, HAND, hand);
    for (const q of [...FINGER].reverse()) {
      const [a, b, e, g, h, i, w] = q; shape(c, finger(q), HAND, INK, 6); inside(c, finger(q), () => { linie(c, w * 0.5, HANDD, [a, b + w * 0.55], [e, g + w * 0.52, h + 20, i + w * 0.42]); linie(c, w * 0.16, "#ffe2b0", [a + 40, b - w * 0.42], [e, g - w * 0.22, h, i - w * 0.17]); });
      c.save(); c.translate(h, i - 3); c.rotate(Math.atan2(i - g, h - e)); shape(c, box(-6, -11, 26, 21, 10), "#ffe9cf", HANDD, 4); c.restore();
      const kx = mix(mix(a, e, 0.58), mix(e, h, 0.58), 0.58), ky = mix(mix(b, g, 0.58), mix(g, i, 0.58), 0.58); linie(c, 5, HANDD, [kx - 5, ky - w * 0.2], [kx + 4, ky, kx - 2, ky + w * 0.2]);
    }
    inside(c, hand, () => { voll(c, HAND, ell(84, -2, 62, 66)); linie(c, 26, HANDD, [30, 74], [100, 98, 150, 40]); });
    linie(c, 7, HANDD, [62, 46], [96, 34, 104, -8]);
  });
  // eingehakte Daumen: rund, mit Nagel wie die Finger, am Ballen ohne Kante in die Hand übergehend
  for (const d of [-1, 1]) {
    const q = [d * 92, 34, d * 26, 2, -d * 34, -96, 62], p = finger(q, 0, 0.74);
    c.beginPath(); p(c); strich(c, 2 * L, INK); voll(c, HAND, p);
    inside(c, p, () => { linie(c, 24, HANDD, [d * 84, 66], [d * 6, 30, -d * 56, -86]); linie(c, 8, "#ffe2b0", [d * 62, 4], [d * 24, -14, -d * 10, -84]); });
    voll(c, HAND, ell(d * 94, 40, 40, 36)); linie(c, 6, HANDD, [d * 66, 66], [d * 94, 72, d * 118, 50]);
        at(c, -d * 32, -100, -d * 0.52, 1, () => shape(c, box(-12, -16, 24, 28, 12), "#ffe9cf", HANDD, 4));
  }
}
/** Messingscheinwerfer, steht auf 0,0, strahlt nach oben; auf 0..1 = Klappen offen */
function lampe(c, s, auf = 1) {
  c.save(); c.scale(s, s); c.lineJoin = c.lineCap = "round";
  if (auf > 0.2) glow(c, 0, -90, 74 * auf, "255,244,190", 0.7);
  shape(c, box(-40, -12, 80, 15, 7), V3, INK, 5);
  linie(c, 17, INK, [-37, -44], [-37, -14, 0, -12], [37, -14, 37, -44]); linie(c, 7, GOLDD, [-37, -44], [-37, -14, 0, -12], [37, -14, 37, -44]);
  // Klappen, Linse, Gehäuse mit Lüftungsschlitzen
  for (const d of [-1, 1]) at(c, d * 27, -76, d * mix(-1.45, 0.42, auf), 1, () => shape(c, poly([[-5, 0], [5, 0], [9, -38], [-9, -38]]), V3, INK, 5));
  shape(c, ell(0, -76, 25, 17), auf > 0.2 ? A0 : GOLDD, INK, 5);
  const p = q => { q.moveTo(-28, -74); q.lineTo(-25, -38); q.quadraticCurveTo(-22, -20, 0, -19); q.quadraticCurveTo(22, -20, 25, -38); q.lineTo(28, -74); q.closePath(); };
  shape(c, p, linX(c, -28, 28, [[0, "#ffe69a"], [0.45, GOLD], [1, GOLDD]]), INK, 5);
  loch(c, star(0, -46, 5, 12), auf > 0.2 ? A0 : V1, 3); shape(c, box(-34, -80, 68, 13, 6), "#ffd978", INK, 5);
  for (const d of [-1, 1]) shape(c, ell(d * 36, -46, 6.5), GOLD, INK, 4);
  c.restore();
}
/** Motte in Dreiviertelansicht, sitzt auf 0,0, etwa 130 hoch, schaut nach rechts; w = Neigung des Opernglases (negativ: nach oben) */
function motte(c, s, t, w = -0.6) {
  const f = "#d3bff4", fd = "#8d6cc4", lw = 5, z = Math.sin(t * 9) * 0.03;
  c.save(); c.scale(s, s); c.lineCap = c.lineJoin = "round";
  const fl = (x, y, g, d) => at(c, x, y, d * z, g, () => { c.scale(d, 1); shape(c, q => { q.moveTo(0, -6); q.quadraticCurveTo(50, -38, 66, 2); q.quadraticCurveTo(62, 46, 30, 58); q.quadraticCurveTo(8, 50, 0, 20); q.closePath(); }, fd, INK, lw); voll(c, A1, ell(38, 8, 12)); voll(c, V1, ell(38, 8, 5.5)); });
  fl(12, -52, 0.62, 1); fl(-12, -56, 1, -1);
  shape(c, ell(0, -28, 24, 30), f, INK, lw); c.beginPath(); for (const y of [-26, -14]) { c.moveTo(-13, y); c.quadraticCurveTo(2, y + 8, 17, y); } strich(c, 4, fd);
  // Fühler schwingen nach hinten, weg vom Glas
  for (const [x, h, e] of [[-14, 0, -46], [2, 6, -20]]) for (const [b, col] of [[11, INK], [4.5, A1]]) { linie(c, b, col, [x, -100], [x - 2, -128 - h, x + e + 14, -136 - h]); c.beginPath(); for (let i = 0; i < 3; i++) { const u = 0.5 + i * 0.24, X = (1 - u) ** 2 * x + 2 * u * (1 - u) * (x - 2) + u * u * (x + e + 14), Y = -100 * (1 - u) ** 2 - 2 * u * (1 - u) * (128 + h) - u * u * (136 + h); c.moveTo(X, Y); c.lineTo(X - 5, Y + 9); c.moveTo(X, Y); c.lineTo(X - 3, Y - 9); } strich(c, b, col); }
  shape(c, ell(0, -80, 31, 28), f, INK, lw); voll(c, "rgba(255,255,255,.45)", ell(-14, -93, 8, 5, -0.5));
  const kr = [[-20, -51, 9], [-7, -46, 11], [9, -46, 11], [22, -52, 8]]; for (const [x, y, q] of kr) shape(c, ell(x, y, q), "#fff3dc", INK, lw * 1.6); for (const [x, y, q] of kr) voll(c, "#fff3dc", ell(x, y, q));
  // ein großes Auge, das andere steckt hinter dem Glas
  const bx = Math.cos(w), by = Math.sin(w); shape(c, ell(-3, -83, 12, 13.5), "#fff", INK, 4); voll(c, INK, ell(-3 + bx * 4.5, -83 + by * 5, 6.5, 7.5)); voll(c, "#fff", ell(-1 + bx * 4.5, -86 + by * 5, 2.4));
  voll(c, "#f59ab0", ell(-14, -67, 5, 3.4)); linie(c, 4, INK, [2, -65], [9, -60, 15, -66]);
  // Opernglas mit Stiel steht deutlich ab
  const gx = 27, gy = -84, hx = gx + bx * 20 - by * 16, hy = gy + by * 20 + bx * 16; linie(c, 13, INK, [19, -36], [38, -34], [hx, hy + 14]); linie(c, 5.5, f, [19, -36], [38, -34], [hx, hy + 14]); linie(c, 11, INK, [hx, hy + 14], [hx, hy - 6]); linie(c, 4.5, GOLDD, [hx, hy + 14], [hx, hy - 6]);
  at(c, gx, gy, w, 1, () => { for (const y of [-10, 9]) { shape(c, poly([[-6, y - 7], [36, y - 11], [36, y + 11], [-6, y + 7]]), GOLD, INK, 4.5); linie(c, 4, "#ffe9a8", [2, y - 3], [26, y - 5]); shape(c, ell(37, y, 5.5, 11.5), A0, INK, 4); } });
  c.restore();
}
/** Katze von vorn (Loge) */
function katze(c, s, f, fd, blick, t) {
  c.save(); c.scale(s, s); shape(c, ell(0, -20, 30, 34), f, INK, 5);
  shape(c, q => { q.moveTo(-32, -62); q.lineTo(-30, -104); q.lineTo(-10, -88); q.quadraticCurveTo(0, -91, 10, -88); q.lineTo(30, -104); q.lineTo(32, -62); q.quadraticCurveTo(28, -36, 0, -36); q.quadraticCurveTo(-28, -36, -32, -62); }, f, INK, 5);
  for (const d of [-1, 1]) { shape(c, ell(d * 13, -66, 9, 10), A1, INK, 3.5); voll(c, INK, ell(d * 13 + blick * 4, -64, 3.4, 7)); }
  voll(c, "#ff9d8a", poly([[-4, -55], [4, -55], [0, -50]])); linie(c, 3, INK, [-8, -46], [-4, -42, 0, -48], [4, -42, 8, -46]); voll(c, fd, ell(-20, -88, 4, 7), ell(20, -88, 4, 7)); c.restore();
}

// ---------- Bühne ----------
/** Samtvorhang links (für rechts gespiegelt): Außenkante x=0, oben b breit, bei yk von der Goldkordel gerafft */
function vorhang(c, b, y0, y1, yk, kb) {
  const rand = (k, y) => { const u = y < yk ? smooth((yk - y) / (yk - y0)) : 0; return y < yk ? mix(kb, b, Math.pow((yk - y) / (yk - y0), 0.62)) * k : mix(kb, b * 0.78, smooth((y - yk) / (y1 - yk) * 1.05)) * k; };
  const weg = k => { const l = []; for (let i = 0; i <= 30; i++) { const y = mix(y0, y1, i / 30); l.push([rand(k, y), y]); } return l; };
  const aussen = q => { q.moveTo(-60, y0); weg(1).forEach(p => q.lineTo(...p)); q.lineTo(-60, y1); q.closePath(); };
  shape(c, aussen, V1, null);
  inside(c, aussen, () => {
    for (let i = 7; i >= 0; i--) { const k0 = i / 8, a = weg(k0), d = weg(k0 + 0.066), e = weg(k0 + 0.03); voll(c, V3, q => { a.forEach((p, j) => (j ? q.lineTo(...p) : q.moveTo(...p))); [...d].reverse().forEach(p => q.lineTo(...p)); q.closePath(); }); voll(c, "rgba(145,112,208,.75)", q => { a.forEach((p, j) => (j ? q.lineTo(...p) : q.moveTo(...p))); [...e].reverse().forEach(p => q.lineTo(...p)); q.closePath(); }); }
    c.beginPath(); weg(0.985).forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); strich(c, 11, A3);
    c.fillStyle = linX(c, -40, b, [[0, "rgba(20,6,44,.75)"], [0.6, "rgba(20,6,44,.12)"], [1, "rgba(255,150,50,.12)"]]); c.fillRect(-60, y0, b + 80, y1 - y0);
  });
  c.beginPath(); weg(1).forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); strich(c, 6, INK);
  // Kordel mit Quaste
  linie(c, 24, INK, [-60, yk - 14], [kb * 0.5, yk + 20, kb + 5, yk - 4]); linie(c, 14, GOLD, [-60, yk - 14], [kb * 0.5, yk + 20, kb + 5, yk - 4]);
  c.save(); c.setLineDash([4, 11]); linie(c, 14, GOLDD, [-60, yk - 14], [kb * 0.5, yk + 20, kb + 5, yk - 4]); c.restore();
  at(c, kb - 12, yk + 12, 0, 1, () => { shape(c, poly([[-13, 18], [13, 18], [20, 70], [-20, 70]]), GOLD, INK, 5); c.beginPath(); for (const x of [-8, 0, 8]) { c.moveTo(x * 0.8, 26); c.lineTo(x * 1.3, 66); } strich(c, 3, GOLDD); shape(c, ell(0, 8, 14), "#ffd978", INK, 5); });
}
/** Schabracke: Bögen mit Goldfransen */
function schabracke(c, x0, x1, y0, y1, n) {
  const b = (x1 - x0) / n, p = q => { q.moveTo(x0, y0); for (let i = 0; i < n; i++) q.quadraticCurveTo(x0 + (i + 0.5) * b, y1 + (y1 - y0) * 0.7, x0 + (i + 1) * b, y1 - 14); q.lineTo(x1, y0); q.closePath(); };
  shape(c, p, V2, INK, 22); c.beginPath(); p(c); strich(c, 11, GOLD); inside(c, p, () => { c.fillStyle = lin(c, y0, y1 + 20, [[0, V0], [1, V3]]); c.fillRect(x0, y0, x1 - x0, y1 - y0 + 90); c.beginPath(); for (let i = 0; i < n; i++) for (const k of [0.25, 0.55]) { c.moveTo(x0 + i * b - 10, y0 + (y1 - y0) * k * 0.6); c.quadraticCurveTo(x0 + (i + 0.5) * b, y1 + (y1 - y0) * (k * 0.9 - 0.2), x0 + (i + 1) * b + 10, y0 + (y1 - y0) * k * 0.6); } strich(c, 6, "rgba(20,6,44,.45)"); });
}
/** Loge an der Seitenwand, Brüstung oben bei 0,0 */
function loge(c, b) {
  shape(c, q => { q.moveTo(-b, 0); q.quadraticCurveTo(0, 16, b, 0); q.quadraticCurveTo(b * 0.98, 52, b * 0.55, 72); q.quadraticCurveTo(0, 90, -b * 0.55, 72); q.quadraticCurveTo(-b * 0.98, 52, -b, 0); q.closePath(); }, lin(c, 0, 84, [[0, V3], [1, V0]]), INK, 6);
  loch(c, mond(0, 42, 17, -0.5), A1, 5); loch(c, star(-b * 0.52, 34, 4.5, 11), A1, 4); loch(c, star(b * 0.52, 34, 4.5, 11), A1, 4);
  linie(c, 24, INK, [-b - 6, -2], [0, 16, b + 6, -2]); linie(c, 13, GOLD, [-b - 6, -2], [0, 16, b + 6, -2]); linie(c, 4, "#ffe9a8", [-b, -5], [0, 12, b, -5]);
}
/** Papierkulisse auf der Leinwand: Hügel, Bäume, Schloss aus dunklerem Bernstein */
function papierwald(c, x0, x1, y, f1, f2) {
  voll(c, f1, q => { q.moveTo(x0, y); q.lineTo(x0, y - 120); q.quadraticCurveTo(mix(x0, x1, 0.14), y - 210, mix(x0, x1, 0.3), y - 80); q.quadraticCurveTo(mix(x0, x1, 0.5), y - 30, mix(x0, x1, 0.7), y - 80); q.quadraticCurveTo(mix(x0, x1, 0.86), y - 210, x1, y - 120); q.lineTo(x1, y); q.closePath(); });
  const baum = (x, h, f) => voll(c, f, poly([[x, y - h], [x + h * 0.17, y - h * 0.62], [x + h * 0.09, y - h * 0.62], [x + h * 0.25, y - h * 0.3], [x + h * 0.13, y - h * 0.3], [x + h * 0.32, y], [x - h * 0.32, y], [x - h * 0.13, y - h * 0.3], [x - h * 0.25, y - h * 0.3], [x - h * 0.09, y - h * 0.62], [x - h * 0.17, y - h * 0.62]]));
  for (const [u, h] of [[0.06, 230], [0.94, 240], [0.18, 150], [0.82, 140]]) baum(mix(x0, x1, u), h, f2);
  voll(c, f2, q => { q.moveTo(x0, y); q.lineTo(x0, y - 40); q.quadraticCurveTo(mix(x0, x1, 0.25), y - 58, mix(x0, x1, 0.42), y - 12); q.lineTo(mix(x0, x1, 0.58), y - 12); q.quadraticCurveTo(mix(x0, x1, 0.75), y - 58, x1, y - 40); q.lineTo(x1, y); q.closePath(); });
}
const T0 = 2, P0 = [M - 400, 548], ZIEL = [W - 330, G - 18];   // Takt im Standbild; Abschuss; Landeplatz
const flugk = t => ((t % 5) + 5) % 5;
/** Ort des Vogels: holt den Ball links ab und trägt ihn vor das rechte Tor */
const vort = q => { const k = smooth((q - 0.9) / 2.4), z = q > 3.6 ? smooth((q - 3.6) / 1.2) : 0; return [mix(mix(M - 190, M + 215, k), M - 190, z), -14 + Math.sin(q * 5) * 7]; };
const VS = 0.78, balla = q => {
  if (q < 0.9) { const k = q / 0.9, z = vort(0.9); return [mix(P0[0], z[0], k), mix(P0[1], z[1] + KB * VS, 1 - (1 - k) ** 2)]; }
  if (q < 3.1) { const v = vort(q); return [v[0], v[1] + KB * VS]; }
  const v = vort(3.1), k = Math.min(1, (q - 3.1) / 0.7); return [mix(v[0], ZIEL[0], k), mix(v[1] + KB * VS, ZIEL[1], k * k)];
};

const arena = {
  bg(b, R) {
    b.lineJoin = b.lineCap = "round"; const B = R.x1 - R.x0;
    b.fillStyle = lin(b, R.y0, FT, [[0, "#e07a24"], [0.35, "#ffad3c"], [0.7, "#ffc353"], [1, "#e88730"]]); b.fillRect(R.x0, R.y0, B, FT - R.y0);
    glow(b, M + 40, 0, 760, "255,248,205", 1, 0.62);
    // Stoff: feine Falten, Naht und ein Flicken
    for (let i = 0; i < 9; i++) { const x = 260 + i * 156; b.fillStyle = linX(b, x - 40, x + 40, [[0, "rgba(190,80,20,0)"], [0.5, "rgba(190,80,20,.13)"], [0.55, "rgba(255,255,220,.16)"], [1, "rgba(255,255,220,0)"]]); b.fillRect(x - 40, R.y0, 80, FT - R.y0); }
    papierwald(b, 150, W - 150, FT, "rgba(226,120,36,.6)", "#cf6a26");
    // Bühnenboden: helle Dielen
    K.boden(b, R, "#ffd796", "#f6c480", "rgba(255,250,226,.85)", "#2a1046");
    b.save(); b.beginPath(); b.rect(R.x0, FT, B, R.y1 - FT); b.clip(); b.beginPath(); for (let i = -10; i < 27; i++) { const x = i * W / 16; b.moveTo(K.at3(x, FT), FT); b.lineTo(K.at3(x, R.y1), R.y1); } strich(b, 3, "rgba(120,58,40,.4)");
    b.beginPath(); for (let i = -6; i < 24; i++) { const u = streu(i + 30)[0], y = FT + 16 + u * 290, x0 = K.at3(i * W / 16, y), x1 = K.at3((i + 1) * W / 16, y); b.moveTo(x0, y); b.lineTo(x1, y); } strich(b, 3, "rgba(120,58,40,.4)"); b.restore();
    glow(b, M, FT + 30, 720, "255,206,130", 0.55, 0.26);
    b.fillStyle = linX(b, R.x0, R.x1, [[0, "rgba(50,18,84,.55)"], [0.2, "rgba(50,18,84,0)"], [0.8, "rgba(50,18,84,0)"], [1, "rgba(50,18,84,.55)"]]); b.fillRect(R.x0, FT, B, R.y1 - FT);
    // Vorhänge
    for (const d of [1, -1]) at(b, d > 0 ? 0 : W, 0, 0, d, () => vorhang(b, 330, R.y0, FT + 4, 176, 150), 1);
    schabracke(b, R.x0 - 40, R.x1 + 40, R.y0 - 20, -222, 9);
    // Bühnenkante hinten
    shape(b, box(R.x0 - 20, FT - 9, B + 40, 17, 4), V2, INK, 5); b.fillStyle = GOLD; b.fillRect(R.x0, FT - 6, B, 4);
  },
  mid(c, s) {
    c.lineJoin = c.lineCap = "round"; const t = s.t, q = flugk(t), [vx, vy] = vort(q), k = Math.sin(t * 5.2 + 0.4);
    // die Schatten der Spieler führen ein Eigenleben: links streckt er schon die Zunge heraus, rechts greift er zu spät nach dem Ball
    const ch = i => s.st?.p?.[i]?.ch || "nala", F = "#b4521f", hop = Math.abs(Math.sin(t * 5));
    inside(c, q => q.rect(200, -260, W - 400, FT - 9 + 260), () => {
      // je Durchgang ein anderer Unfug: Zunge raus, jonglieren, gähnen
      const n = Math.floor(t / 5) % 3; at(c, 420, 246 - (n < 2 ? hop : 0) * 12, Math.sin(t * 5) * 0.05 - 0.06, 1, () => { schattenkopf(c, ch(0), 0, 0, 74, 1, F, A1, ["frech", "stolz", "staunt"][n]); arm(c, F, 17, [-62, 22], [-118, 20], [-122, -44]); hand(c, F, -122, -50, -0.25 + Math.sin(t * 9) * 0.2, 0.62);
        if (n === 1) { arm(c, F, 17, [62, 22], [118, 20], [122, -44]); hand(c, F, 122, -50, 0.25, 0.62); for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; voll(c, F, ell(mix(-122, 122, k), -84 - Math.sin(k * Math.PI) * 130, 13)); } } });
      at(c, 1420, 248, -0.08, 1, () => { schattenkopf(c, ch(1), 0, 0, 74, -1, F, A1, "staunt"); arm(c, F, 17, [-58, 20], [-104, 0], [-112, -62]); hand(c, F, -113, -68, -0.35 + Math.sin(t * 7) * 0.15, 0.62); });
    });
    // Lichtkegel, Schatten, Hände, Lampe
    const lx = vx, ly = FT - 14; c.fillStyle = lin(c, -200, ly, [[0, "rgba(255,252,220,0)"], [0.5, "rgba(255,252,220,.4)"], [1, "rgba(255,252,214,.9)"]]); c.beginPath(); c.moveTo(lx - 26, ly - 40); c.lineTo(lx - 470, -200); c.lineTo(lx + 470, -200); c.lineTo(lx + 26, ly - 40); c.fill();
    glow(c, lx, ly - 60, 190, "255,250,205", 0.9);
    if (s.st?.b) glow(c, s.st.b.x, s.st.b.y, 190, "255,253,230", 1);
    inside(c, q => q.rect(lx - 300, 0, 600, FT - 9), () => at(c, lx, 236, 0, 0.45, () => haende(c, k)));
    c.save(); c.beginPath(); c.rect(lx - 200, FT - 9, 400, 17); c.clip(); c.fillStyle = V2; c.fillRect(lx - 200, FT - 9, 400, 17); c.fillStyle = GOLD; c.fillRect(lx - 200, FT - 6, 400, 4); linie(c, 4, INK, [lx - 200, FT - 8], [lx + 200, FT - 8]); linie(c, 5, INK, [lx - 200, FT + 8], [lx + 200, FT + 8]); c.restore();
    voll(c, "rgba(70,24,60,.3)", ell(lx, FT + 76, 56, 9)); at(c, lx, FT + 76, 0, 1, () => lampe(c, 0.72));
    // Logen: links gucken zwei Katzen zu, rechts schaut die Motte in die Laterne
    at(c, 118, 44, 0, 1, () => { at(c, -46, 0, 0, 1, () => katze(c, 0.86, "#7c57b8", V1, 0.9, t)); at(c, 40, 0, 0.05, 1, () => katze(c, 0.8, "#f2a24e", A4, 0.9, t)); loge(c, 104); });
    at(c, W - 126, 44, 0, 1, () => {
      // Laterne hoch und weit weg vom Kopf, das Opernglas zeigt genau hinein
      at(c, 76, -92, Math.sin(t * 1.4) * 0.03, 1, () => { linie(c, 9, INK, [0, -160], [0, -138]); linie(c, 4, GOLD, [0, -170], [0, -138]); glow(c, 0, -98, 140, "255,220,120", 0.85 + Math.sin(t * 3) * 0.08);
        shape(c, poly([[-22, -132], [22, -132], [30, -72], [-30, -72]]), A1, INK, 5); voll(c, A0, ell(0, -96, 11, 17)); shape(c, poly([[-14, -146], [14, -146], [28, -130], [-28, -130]]), GOLD, INK, 5); shape(c, box(-32, -74, 64, 11, 4), GOLD, INK, 5); });
      at(c, -28, 4, 0, 1.08, () => motte(c, 1, t, -0.86)); loge(c, 104);
    });
  },
};

// ---------- Silhouetta ----------
const TURM = [[-0.86, -0.5], [-1.16, -0.92], [-0.76, -0.98], [-1.06, -1.44], [-0.62, -1.42], [-0.78, -1.92], [-0.34, -1.78], [-0.12, -2.42], [0.2, -1.84], [0.62, -2.0], [0.5, -1.5], [0.98, -1.5], [0.72, -1.04], [1.12, -0.94], [0.86, -0.5]].map(([x, y]) => [x, -0.5 + (y + 0.5) * 0.9]), ANSATZ = [[0.62, -0.3], [0.4, -0.56], [0.16, -0.32], [-0.1, -0.57], [-0.36, -0.32], [-0.6, -0.54], [-0.78, -0.3]];
const turmPfad = c => { [...TURM, ...ANSATZ].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
const LICHT = { "": [A1, "255,190,70"], happy: ["#fff7c0", "255,230,120"], angry: ["#ff5a33", "255,70,30"], sad: ["#8b6cb4", "120,90,170"] };
const drehung = (mo, t) => (mo === "sad" ? -1.92 + Math.sin(t * 3) * 0.05 : mo === "angry" ? 0.13 + Math.sin(t * 24) * 0.012 : mo === "happy" ? Math.sin(t * 6) * 0.05 : 0);
/** Turmfrisur um die Niete gedreht, in Einheiten von r */
function turm(c, x, y, r, dir, lw, mo, t) {
  const w = drehung(mo, t), l = lw / r, col = LICHT[mo][0];
  c.save(); c.translate(x, y); c.scale(dir * r, r); c.translate(-0.72, -0.5); c.rotate(w); c.translate(0.72, 0.5);
  const auf = mo === "angry" ? 1.06 : 1; c.scale(auf, auf);
  K.blob(c, () => { c.beginPath(); turmPfad(c); }, lin(c, -2.4, -0.3, [[0, "#5a349a"], [0.6, V1], [1, "#2a1450"]]), l, false);
  inside(c, turmPfad, () => { c.beginPath(); TURM.slice(0, 8).forEach(([a, b], i) => (i ? c.lineTo(a + 0.1, b + 0.09) : c.moveTo(a + 0.1, b))); strich(c, l * 0.9, V4); });
  loch(c, mond(-0.06, -1.14, 0.3, -0.4), col, l * 0.8); loch(c, mond(-0.14, -1.68, 0.14, -0.4), col, l * 0.55); loch(c, star(0.46, -1.24, 0.06, 0.145), col, l * 0.5); loch(c, star(-0.56, -1.12, 0.05, 0.12), col, l * 0.5);
  c.restore();
  // Messingniete
  const nx = x - dir * r * 0.72, ny = y - r * 0.5; shape(c, ell(nx, ny, r * 0.15), GOLD, INK, lw * 0.75); voll(c, "#fff0b4", ell(nx - r * 0.04, ny - r * 0.05, r * 0.05));
}
const augen = (c, x, y, r, dir, mo, col, lw, look, zu) => {
  for (const s of [-1, 1]) {
    const ex = x + dir * r * 0.14 + s * r * 0.32, ey = y + r * 0.02;
    if (mo === "happy" || zu) { loch(c, q => { q.moveTo(ex - r * 0.23, ey + r * 0.1); q.quadraticCurveTo(ex, ey - r * 0.36, ex + r * 0.23, ey + r * 0.1); q.quadraticCurveTo(ex, ey - r * 0.1, ex - r * 0.23, ey + r * 0.1); q.closePath(); }, col, lw * 0.8); continue; }
    if (mo === "angry") { loch(c, q => { q.moveTo(ex - s * r * 0.26, ey + r * 0.13); q.lineTo(ex + s * r * 0.27, ey - r * 0.16); q.quadraticCurveTo(ex + s * r * 0.2, ey + r * 0.16, ex - s * r * 0.26, ey + r * 0.13); q.closePath(); }, col, lw * 0.8); continue; }
    const h = mo === "sad" ? 0.2 : 0.29, p = q => { q.moveTo(ex - r * 0.25, ey + (mo === "sad" ? -s * 0.02 + 0.03 : 0.03) * r); q.quadraticCurveTo(ex - s * r * 0.05, ey - h * 1.55 * r, ex + r * 0.25, ey + 0.03 * r); q.quadraticCurveTo(ex, ey + h * 1.45 * r, ex - r * 0.25, ey + 0.03 * r); q.closePath(); };
    loch(c, p, col, lw * 0.8);
    inside(c, p, () => { const px = ex + Math.cos(look) * r * 0.075, py = ey + Math.sin(look) * r * 0.07 + (mo === "sad" ? r * 0.07 : 0); voll(c, INK, ell(px, py, r * 0.125, r * 0.15)); voll(c, "#fff", ell(px - r * 0.04, py - r * 0.055, r * 0.04)); });
    if (mo !== "sad") { c.beginPath(); for (const i of [0, 1]) { const w = -Math.PI / 2 + s * (0.65 + i * 0.42); c.moveTo(ex + Math.cos(w) * r * 0.3, ey + Math.sin(w) * r * 0.29); c.lineTo(ex + Math.cos(w) * r * 0.39, ey + Math.sin(w) * r * 0.38); } strich(c, lw * 0.6, col); }
  }
};
const kopfstil = {
  back(c, ch, x, y, r, dir, lw, o) {
    const mo = o.mood || (o.effort ? "angry" : ""), t = o.t || 0;
    if (mo === "happy") { // Lichtstrahlen durch alle Löcher
      c.save(); c.translate(x, y - r * 0.25); c.rotate(t * 0.35); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); const l = r * (i % 2 ? 1.95 : 2.35); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0.3, "rgba(255,226,110,.95)"); g.addColorStop(1, "rgba(255,226,110,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(l, -r * 0.2); c.lineTo(l, r * 0.2); c.fill(); } c.restore();
    }
    if (mo === "angry") glow(c, x, y - r * 0.5, r * 2.2, "255,70,30", 0.6);
    const w = drehung(mo, t); c.save(); c.translate(x, y); c.scale(dir * r, r); c.translate(-0.72, -0.5); c.rotate(w); c.translate(0.72, 0.5); if (mo === "angry") c.scale(1.06, 1.06); c.beginPath(); turmPfad(c); strich(c, lw / r * 3.3, "#fff"); c.restore();
  },
  face: {
    eye: "shades", brow: "none", blush: false,
    under(c, ch, x, y, r, dir, lw, o, P) {
      const mo = P.mood || "", [col, rgb] = LICHT[mo], fx = P.fx;
      K.headClip(c, x, y, r, lw);
      if (mo !== "sad") glow(c, fx, y + r * 0.2, r * 1.05, rgb, mo === "" ? 0 : 0.4);
      c.beginPath(); c.arc(x, y, r * 0.86, Math.PI * 0.95, Math.PI * 1.45); strich(c, lw * 0.7, "rgba(190,160,240,.55)");
      if (mo === "sad") { // Kerzenrest hinter dem Papier unten links
        c.fillStyle = "rgba(16,6,40,.38)"; c.fillRect(x - r, y - r, 2 * r, 2 * r); glow(c, x - dir * r * 0.5, y + r * 0.42, r * 0.75, "255,180,60", 0.95);
      }
      c.restore();
      augen(c, x, y, r, dir, mo, col, lw, P.look, o.blink);
      if (mo !== "sad") for (const s of [-1, 1]) loch(c, star(fx + s * r * 0.58, y + r * 0.36, r * 0.055, r * 0.135), col, lw * 0.5);
      else { const kx = x - dir * r * 0.5, ky = y + r * 0.62, f = Math.sin((o.t || 0) * 7) * r * 0.02; shape(c, box(kx - r * 0.11, ky - r * 0.16, r * 0.22, r * 0.24, r * 0.05), "#fff3cf", INK, lw * 0.6); shape(c, q => { q.moveTo(kx + f, ky - r * 0.5); q.quadraticCurveTo(kx + r * 0.15, ky - r * 0.26, kx, ky - r * 0.19); q.quadraticCurveTo(kx - r * 0.15, ky - r * 0.26, kx + f, ky - r * 0.5); }, "#ffc23d", INK, lw * 0.5); }
    },
    mouth(c, ch, x, y, r, dir, lw, o, P) {
      const mo = P.mood || "", col = LICHT[mo][0], mx = P.fx + (mo === "sad" ? dir * r * 0.06 : 0), my = y + r * 0.44;
      if (mo === "happy") { const p = q => { q.moveTo(mx - r * 0.38, my - r * 0.08); q.quadraticCurveTo(mx, my + r * 0.08, mx + r * 0.38, my - r * 0.08); q.quadraticCurveTo(mx + r * 0.24, my + r * 0.4, mx, my + r * 0.4); q.quadraticCurveTo(mx - r * 0.24, my + r * 0.4, mx - r * 0.38, my - r * 0.08); q.closePath(); }; loch(c, p, col, lw * 0.8); inside(c, p, () => voll(c, V2, box(mx - r * 0.1, my - r * 0.1, r * 0.09, r * 0.2, 1), box(mx + r * 0.06, my - r * 0.1, r * 0.09, r * 0.2, 1))); }
      else if (mo === "angry") loch(c, q => { q.moveTo(mx - r * 0.32, my); for (let i = 1; i < 6; i++) q.lineTo(mx - r * 0.32 + i * r * 0.107, my + (i % 2 ? -0.09 : 0.04) * r); q.lineTo(mx + r * 0.32, my + r * 0.02); for (let i = 5; i >= 0; i--) q.lineTo(mx - r * 0.32 + i * r * 0.107, my + (i % 2 ? 0.06 : 0.2) * r); q.closePath(); }, col, lw * 0.6);
      else if (mo === "sad") loch(c, q => { q.moveTo(mx - r * 0.2, my + r * 0.2); q.quadraticCurveTo(mx, my - r * 0.16, mx + r * 0.2, my + r * 0.2); q.quadraticCurveTo(mx, my + r * 0.04, mx - r * 0.2, my + r * 0.2); q.closePath(); }, col, lw * 0.6);
      else loch(c, q => { q.moveTo(mx - r * 0.24, my - r * 0.02); q.quadraticCurveTo(mx, my + r * 0.12, mx + r * 0.26, my - r * 0.07); q.quadraticCurveTo(mx + r * 0.06, my + r * 0.32, mx - r * 0.24, my - r * 0.02); q.closePath(); }, col, lw * 0.7);
    },
  },
  front(c, ch, x, y, r, dir, lw, o) {
    const mo = o.mood || (o.effort ? "angry" : ""), t = o.t || 0;
    if (mo === "sad") { c.save(); c.translate(x, y); c.scale(dir * r, r); c.beginPath(); c.moveTo(0.1, -0.88); for (let i = 0; i < 4; i++) { c.lineTo(0.18 + i * 0.13, -1.1 + i * 0.06); c.lineTo(0.25 + i * 0.13, -0.86 + i * 0.06); } strich(c, lw / r, INK); c.restore(); }
    turm(c, x, y, r, dir, lw, mo, t);
  },
};
/** Schatten von Silhouetta: nur Umriss mit ausgeschnittenem Gesicht */
function kopfschatten(c, x, y, r, dir, f, l, mo = "happy") {
  voll(c, f, ell(x, y, r * 1.02)); c.save(); c.translate(x, y); c.scale(dir * r, r); voll(c, f, turmPfad); voll(c, l, mond(-0.06, -1.14, 0.3, -0.4), star(0.46, -1.24, 0.06, 0.145)); c.restore();
}

/** Umriss eines beliebigen Kopfs als Scherenschnitt, Radius 100, Mitte bei 330,330 */
const bilder = new Map();
function kopfbild(ch, col) {
  const key = ch + col; if (bilder.has(key)) return bilder.get(key);
  const cv = document.createElement("canvas"); cv.width = 990; cv.height = 795; const c = cv.getContext("2d"); c.scale(1.5, 1.5); c.lineJoin = c.lineCap = "round";
  K.drawHead(c, ch, 330, 330, 100, { dir: 1, mood: "", t: 0 }); c.globalCompositeOperation = "source-in"; c.fillStyle = col; c.fillRect(0, 0, 660, 530); bilder.set(key, cv); return cv;
}
/** Höhe, auf der eine Krone aufliegt, in Einheiten von r: oberster Punkt des Umrisses */
const hoehen = new Map();
function kopfhoehe(ch) {
  if (hoehen.has(ch)) return hoehen.get(ch);
  const cv = kopfbild(ch, V0), d = cv.getContext("2d").getImageData(495 - 105, 0, 210, 495).data; let i = 3; while (i < d.length && d[i] < 128) i += 4;
  const h = 3.3 - Math.floor(i / 4 / 210) / 150; hoehen.set(ch, h); return h;
}
const arm = (c, f, w, a, b, e) => { c.save(); c.lineCap = "round"; linie(c, w, f, a, [...b, ...e]); c.restore(); };
/** offene Hand als Schatten, Handgelenk 0,0, Finger nach oben, etwa 66 hoch; zu: Zeigehand, die etwas hält */
const hand = (c, f, x, y, rot, s, zu) => at(c, x, y, rot, s, () => { c.lineCap = "round"; voll(c, f, ell(0, -14, 20, 22)); for (const [a, l] of zu ? [[-0.95, 40], [0.95, 40]] : [[-0.42, 56], [-0.13, 64], [0.16, 62], [0.46, 52], [1.15, 42]]) linie(c, 12, f, [Math.sin(a) * 12, -14 - Math.cos(a) * 8], [Math.sin(a) * l, -10 - Math.cos(a) * l]); }, Math.abs(s));
/** Schatten eines Spielers mit eigenem Gesicht. mo: froh | frech | staunt | trotz | stolz */
function schattenkopf(c, ch, x, y, r, dir, f, l, mo, o = {}) {
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(dir * r / 100, r / 100); c.lineCap = c.lineJoin = "round";
  if (o.schuh) at(c, 2, 126, 0, 37, () => { voll(c, f, box(-1.12, 0.5, 2.56, 0.32, 0.14), ch === "weltkopf" ? schuhPfadZu : q => { q.moveTo(-1, -0.9); q.lineTo(0.1, -0.9); q.quadraticCurveTo(0.4, -0.2, 1.1, -0.1); q.quadraticCurveTo(1.5, 0.05, 1.44, 0.6); q.lineTo(-1.1, 0.6); q.closePath(); }); if (ch === "weltkopf") voll(c, l, mond(-0.42, 0.04, 0.24, -0.4), star(0.24, 0.12, 0.08, 0.19)); else linie(c, 0.13, l, [-0.95, 0.42], [1.3, 0.42]); });
  c.drawImage(kopfbild(ch, f), -330, -330, 660, 530);
  if (ch === "weltkopf") voll(c, l, mond(-6, -114, 28, -0.4), mond(-14, -168, 13, -0.4), star(46, -124, 6, 14), star(-56, -112, 5, 12));
  const bogen = ex => linie(c, 11, l, [ex - 21, 6], [ex, -34, ex + 21, 6]), lachen = q => { q.moveTo(-28, 32); q.quadraticCurveTo(16, 46, 60, 32); q.quadraticCurveTo(50, 80, 16, 80); q.quadraticCurveTo(-18, 80, -28, 32); q.closePath(); };
  if (mo === "froh") { bogen(-20); bogen(50); voll(c, l, lachen); }
  else if (mo === "frech") { bogen(-20); voll(c, l, ell(50, -8, 17, 21)); voll(c, f, ell(55, -5, 8, 11)); voll(c, l, lachen); shape(c, box(8, 48, 30, 52, 15), f, l, 6); linie(c, 5, l, [23, 58], [23, 80]); }
  else if (mo === "staunt") { for (const ex of [-20, 50]) { voll(c, l, ell(ex, -10, 20, 25)); voll(c, f, ell(ex + 7, -20, 9, 11)); } voll(c, l, ell(20, 50, 17, 21)); }
  else if (mo === "stolz") { bogen(-20); bogen(50); linie(c, 11, l, [-16, 42], [22, 74, 56, 36]); }
  else { linie(c, 12, l, [-42, -20], [-4, -4]); linie(c, 12, l, [72, -20], [34, -4]); linie(c, 11, l, [-8, 58], [18, 32, 44, 58]); }
  c.restore();
}

// ---------- Schuh und Ball ----------
const schuhPfad = c => { c.beginPath(); c.moveTo(-1.04, 0.6); c.quadraticCurveTo(-1.16, 0, -0.98, -0.72); c.quadraticCurveTo(-0.5, -0.56, -0.02, -0.72); c.quadraticCurveTo(0.26, -0.24, 0.92, -0.16); c.quadraticCurveTo(1.5, -0.1, 1.56, -0.5); c.bezierCurveTo(1.58, -0.86, 1.2, -0.86, 1.2, -0.6); c.bezierCurveTo(0.9, -0.98, 1.5, -1.3, 1.86, -0.9); c.bezierCurveTo(2.2, -0.4, 1.86, 0.6, 1.1, 0.6); c.closePath(); };
const schuhPfadZu = c => { const b = c.beginPath; c.beginPath = () => {}; schuhPfad(c); c.beginPath = b; };
const schuh = {
  outline: s => [() => schuhPfad(s.c), () => { s.c.beginPath(); s.c.roundRect(-1.12, 0.5, 2.56, 0.32, 0.14); }],
  draw(s, t = 0, lw) {
    const c = s.c;
    // wandernde Lichtflecken auf dem Boden
    c.save(); for (let i = 0; i < 4; i++) { const k = (i / 4 + t * 0.12) % 1, x = -1.5 + k * 3.6; c.beginPath(); star(x, 1.13, 0.1, 0.25 * Math.sin(k * Math.PI) + 0.02, 5, -1.57, 0.5)(c); c.fillStyle = "#ffd75e"; c.fill(); } c.restore();
    schuhPfad(c); c.fillStyle = lin(c, -0.9, 0.7, [[0, V3], [1, V1]]); c.fill();
    c.save(); schuhPfad(c); c.clip();
    // Laternenseite: Papierfenster mit Streben
    c.beginPath(); c.moveTo(-0.84, -0.42); c.quadraticCurveTo(-0.4, -0.3, 0.0, -0.4); c.quadraticCurveTo(0.3, -0.02, 0.98, 0.06); c.quadraticCurveTo(0.96, 0.4, 0.8, 0.46); c.lineTo(-0.84, 0.46); c.closePath(); const g = c.createRadialGradient(-0.2, 0.1, 0.05, -0.1, 0.1, 1.1); g.addColorStop(0, A0); g.addColorStop(0.45, A1); g.addColorStop(1, A3); c.fillStyle = g; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke();
    voll(c, V1, mond(-0.42, 0.04, 0.27, -0.4), star(0.16, 0.12, 0.085, 0.2), star(0.62, 0.24, 0.055, 0.13));
    c.beginPath(); c.moveTo(1.3, 0.3); c.quadraticCurveTo(1.86, 0.1, 1.78, -0.5); c.strokeStyle = V4; c.lineWidth = lw * 0.7; c.stroke(); c.restore();
    schuhPfad(c); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    shape(c, ell(1.2, -0.54, 0.15), A1, INK, lw * 0.75);
    c.beginPath(); c.moveTo(-1.0, -0.68); c.quadraticCurveTo(-0.5, -0.52, -0.02, -0.68); c.lineWidth = lw * 2.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 1.1; c.strokeStyle = GOLD; c.stroke();
    c.beginPath(); c.roundRect(-1.12, 0.5, 2.56, 0.32, 0.14); c.fillStyle = GOLD; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
  },
};
const IKO = [[0, 0, 1], ...[0, 1, 2, 3, 4].map(i => [Math.cos(i * TAU / 5 - Math.PI / 2) * 0.894, Math.sin(i * TAU / 5 - Math.PI / 2) * 0.894, 0.447]), ...[0, 1, 2, 3, 4].map(i => [Math.cos((i + 0.5) * TAU / 5 - Math.PI / 2) * 0.894, Math.sin((i + 0.5) * TAU / 5 - Math.PI / 2) * 0.894, -0.447]), [0, 0, -1]];
const tier = (c, i, f, l) => { const n = i % 4; if (n === 0) at(c, 0, 0.27, 0, 0.0056, () => hase(c, f, l)); else if (n === 1) at(c, 0.01, 0.05, 0, 0.0062, () => vogel(c, f, l)); else if (n === 2) at(c, 0, 0.14, 0, 0.0039, () => kroko(c, f, l, 0.5)); else voll(c, f, mond(0.03, 0, 0.23, -0.4)); };
const ball = {
  under(c, r) { glow(c, 0, 0, r * 2.3, "255,236,150", 0.9); voll(c, "#fff", ell(0, 0, r * 1.14)); },
  shade: 0.25,
  draw(c, r, s) {
    const a = (s.a - 0.4) * 0.6, ca = Math.cos(a), sa = Math.sin(a);
    c.save(); c.scale(r, r); const g = c.createRadialGradient(-0.3, -0.4, 0.1, 0, 0, 1); g.addColorStop(0, "#8a5fd0"); g.addColorStop(1, V2); c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
    // zwölf Fenster auf der Kugel, um die Hochachse gedreht
    const dreh = ([x, y, z]) => [x * ca + z * sa, y, -x * sa + z * ca];
    IKO.map((p, i) => [dreh(p), p, i]).filter(q => q[0][2] > 0.12).sort((p, q) => p[0][2] - q[0][2]).forEach(([p, , i]) => {
      const [x, y, z] = p, n = Math.hypot(x, z) || 1, u = [z / n, 0], v = [-x * y / n, n];   // Ost und Süd auf der Kugel
      c.save(); c.transform(u[0], u[1], v[0], v[1], x * 0.97, y * 0.97);
      const w = poly([0, 1, 2, 3, 4].map(k => [Math.cos(k * TAU / 5 - Math.PI / 2) * 0.6, Math.sin(k * TAU / 5 - Math.PI / 2) * 0.6]));
      c.lineJoin = "round"; c.beginPath(); w(c); const h = c.createRadialGradient(0, 0, 0.05, 0, 0, 0.56); h.addColorStop(0, "#fffdf0"); h.addColorStop(0.65, "#fff3cd"); h.addColorStop(1, A1); c.fillStyle = h; c.fill(); strich(c, 0.05, INK);
      tier(c, i, V0, null); c.restore();
    });
    c.restore();
  },
};

// ---------- Rahmen ----------
function rahmen(c, f, x, y, r, t = 0, lw, ebene) {
  const L = Math.max(1.5, r * 0.055);
  if (ebene === "back") {
    shape(c, ell(x, y, r * 1.87), "#fff", null); shape(c, ell(x, y, r * 1.8), V2, INK, L);
    // Samtfalten
    c.save(); c.beginPath(); c.arc(x, y, r * 1.8, 0, TAU); c.clip(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; voll(c, i % 2 ? V3 : V1, q => { q.moveTo(x, y); q.arc(x, y, r * 1.82, a, a + TAU / 56); q.closePath(); }); } c.restore();
    c.beginPath(); c.arc(x, y, r * 1.8, 0, TAU); strich(c, L, INK);
    const g = c.createRadialGradient(x, y, r, x, y, r * 1.59); g.addColorStop(0, A3); g.addColorStop(0.35, A1); g.addColorStop(0.7, A0); g.addColorStop(1, A2); shape(c, ell(x, y, r * 1.59), g, INK, L);
    // Scherenschnitte laufen auf dem Innenrand im Kreis, das Krokodil immer knapp hinter dem Ball
    const a0 = t * 0.55 - 0.72, schnapp = Math.abs(Math.sin(t * 4)), geh = (a, s, fn, h = 1.05) => { c.save(); c.translate(x, y); c.rotate(a + a0); c.translate(0, -r * h); c.scale(s * r, s * r); fn(); c.restore(); };
    geh(3.98, 0.0084, () => kroko(c, V0, A1, 0.25 + 0.5 * schnapp), 1.1);
    geh(4.86, 1, () => { voll(c, V0, ell(0, 0, 0.185)); voll(c, A1, star(0, 0, 0.055, 0.12, 5, t * 5)); }, 1.23 + 0.05 * schnapp);
    geh(2.45, 0.0044, () => hase(c, V0, A1, { ohr: Math.sin(t * 8) * 0.4 }), 1.07); geh(1.62, 0.0072, () => vogel(c, V0, A1, 0.25 + Math.sin(t * 7) * 0.25), 1.27);
    geh(5.75, 0.0044, () => hase(c, V0, A1, { ohr: Math.sin(t * 8 + 2) * 0.4 }), 1.07); geh(0.6, 0.0072, () => vogel(c, V0, A1, 0.25 + Math.cos(t * 7) * 0.25), 1.27);
    // Goldkordel
    c.beginPath(); c.arc(x, y, r * 1.59, 0, TAU); strich(c, r * 0.125, INK); c.beginPath(); c.arc(x, y, r * 1.59, 0, TAU); strich(c, r * 0.07, GOLD); c.save(); c.setLineDash([r * 0.045, r * 0.09]); c.beginPath(); c.arc(x, y, r * 1.59, 0, TAU); strich(c, r * 0.07, "#fff0b0"); c.restore();
  } else at(c, x, y + r * 1.66, 0, r, () => { // Schleife mit Quasten
    for (const d of [-1, 1]) { shape(c, poly([[d * 0.1, 0.02], [d * 0.24, 0.0], [d * 0.36, 0.27], [d * 0.14, 0.3]]), GOLD, INK, 0.05); shape(c, ell(d * 0.17, -0.05, 0.16, 0.09, d * -0.3), "#ffd978", INK, 0.05); }
    shape(c, ell(0, -0.03, 0.085), GOLD, INK, 0.05);
  });
}

// ---------- Tor: Große Schatten ----------
// Eine Riesenleinwand fällt vor die ganze Kulisse. Gezeichnet für das rechte Tor in Weltkoordinaten, fürs linke gespiegelt.
const bild = (c, s, fn) => { c.save(); if (s.dir > 0) { c.translate(W, 0); c.scale(-1, 1); } c.lineJoin = c.lineCap = "round"; fn(...[s.pos[s.i], s.pos[1 - s.i]].map(p => (s.dir > 0 ? W - p : p))); c.restore(); };
const LW = [172, 1588], LU = 594, MI = (LW[0] + LW[1]) / 2;
const torszene = {
  dur: K.ENDE, still: 1.2, hoch: 0,
  back(c, s) { bild(c, s, (xs, xg) => {
    const t = s.t, zu = aus(s, 0.18), fall = clamp(back(t / 0.24), 0, 1.02) * zu; if (fall < 0.02) return;
    const [x0, x1] = LW, top = -420, u = top + (LU - top) * fall, mx = (xs + xg) / 2, B = x1 - x0;
    // Saal wird dunkel, nur die Leinwand leuchtet
    const dk = smooth((t - 0.4) / 0.3) * zu; c.fillStyle = `rgba(20,6,46,${0.74 * dk})`; c.fillRect(-400, -500, W + 800, FT + 500); c.fillStyle = `rgba(20,6,46,${0.5 * dk})`; c.fillRect(-400, FT, W + 800, 700);
    c.save(); c.globalAlpha *= zu; glow(c, mx - 60, LU + 20, 760, "255,205,110", 0.75, 0.13); c.restore();
    for (const x of [x0 - 12, x1 + 12]) { linie(c, 26, INK, [x, G - 4], [x, top]); linie(c, 14, GOLD, [x, G - 4], [x, top]); linie(c, 4, "#ffe9a8", [x - 3, G - 4], [x - 3, top]); linie(c, 24, INK, [x - 30, G - 2], [x + 30, G - 2]); linie(c, 12, GOLDD, [x - 30, G - 2], [x + 30, G - 2]); }
    const p = q => { q.moveTo(x0, top); q.lineTo(x1, top); q.lineTo(x1, u); q.lineTo(x0, u); q.closePath(); };
    shape(c, p, A2, INK, 8);
    inside(c, p, () => {
      const an = smooth((t - 0.14) / 0.14), lm = mix(mx - 110, MI, smooth((t - 0.82) / 0.2)), g = c.createRadialGradient(lm, 250, 60, lm, 230, 860); g.addColorStop(0, "#fffdea"); g.addColorStop(0.42, "#ffe79a"); g.addColorStop(0.75, "#ffb748"); g.addColorStop(1, "#d9702a"); c.fillStyle = g; c.fillRect(x0, top, B, u - top);
      for (let i = 0; i < 8; i++) { const x = x0 + 90 + i * 178; c.fillStyle = linX(c, x - 40, x + 40, [[0, "rgba(190,80,20,0)"], [0.5, "rgba(190,80,20,.1)"], [0.55, "rgba(255,255,220,.18)"], [1, "rgba(255,255,220,0)"]]); c.fillRect(x - 40, top, 80, u - top); }
      if (an < 1) { c.fillStyle = `rgba(60,20,70,${0.55 * (1 - an)})`; c.fillRect(x0, top, B, u - top); }
      if (an <= 0) return;
      c.globalAlpha *= an;
      // 1: Schatten wie die Spieler. 2: der Siegerschatten reicht seine Krone hinüber. 3: abgeklatscht, die Krone gehört jetzt dem anderen
      const a = smooth((t - 0.45) / 0.13), b = smooth((t - 0.82) / 0.2), hop = b * Math.abs(Math.sin((t - 1) * 9)) * 14;
      const G1 = [mix(mix(xg - 175, xg - 205, a), MI - 268, b), mix(mix(424, 418, a), 196, b) - hop], S1 = [mix(mix(xs + 160, xs + 168, a), MI + 268, b), mix(mix(430, 424, a), 196, b) - hop], rg = mix(mix(84, 90, a), 136, back(b)), rs = mix(mix(80, 94, a), 136, back(b));
      const mitte = (G1[0] + S1[0]) / 2, f = V0;
      // Gegnerschatten
      schattenkopf(c, s.gegner, ...G1, rg, b > 0.4 ? 1 : a > 0.5 ? 1 : -1, f, A1, b > 0.4 ? "froh" : a > 0.5 ? "staunt" : "trotz", { schuh: 1, rot: -0.05 * b });
      schattenkopf(c, s.ch, ...S1, rs, b > 0.02 || a > 0.5 ? -1 : 1, f, A1, b > 0.4 || a < 0.5 ? "froh" : "stolz", { schuh: 1, rot: 0.05 * b });
      if (b > 0.05) { // Abklatschen, dazwischen bleibt es hell
        const hx = 47, hy = mix(300, 52, b) - hop; c.save(); c.globalAlpha *= smooth(b * 2);
        for (const [d, P, r] of [[1, G1, rg], [-1, S1, rs]]) { const h = [mitte - d * 44, hy]; arm(c, f, 30, [P[0] + d * r * 0.86, P[1] + r * 0.12], [mitte - d * 62, P[1] + 20], h); hand(c, f, h[0], h[1] - 6, d * 0.1, -d * 1.35); const w = [P[0] - d * (r + 92), P[1] - 66 + Math.sin(t * 20 + d) * 8]; arm(c, f, 30, [P[0] - d * r * 0.86, P[1] + r * 0.2], [P[0] - d * (r + 78), P[1] + 60], w); hand(c, f, w[0], w[1] - 4, -d * 0.28, d * 1.25); }
        const k = smooth((b - 0.7) / 0.3); if (k > 0) { c.beginPath(); for (const w of [-0.75, -0.38, 0, 0.38, 0.75]) { const q = Math.abs(w) > 0.5 ? 118 : 108; c.moveTo(mitte + Math.sin(w) * q, hy - 34 - Math.cos(w) * q); c.lineTo(mitte + Math.sin(w) * (q + 40 * k), hy - 34 - Math.cos(w) * (q + 40 * k)); } strich(c, 13, f); }
        c.restore();
      }
      // Hand mit Krone, dann springt die Krone hinüber und schwebt über dem Gegnerschatten
      const hx = mix(S1[0] - 90, mitte + 26, a), hy = mix(430, 372, a), ha = a * (1 - smooth(b * 4)); if (ha > 0.02) { c.save(); c.globalAlpha *= ha; arm(c, f, 24, [S1[0] - rs * 0.86, S1[1] + 22], [mix(S1[0], hx, 0.6), S1[1] + 46], [hx, hy]); hand(c, f, hx, hy, 0, 0.8, true); c.restore(); }
      if (a > 0.05) { // zuletzt sitzt sie schief auf den beiden Haarknoten, ein heller Saum trennt sie vom Kopf
        const sitz = kopfhoehe(s.gegner), kx = mix(hx, G1[0] + rg * 0.02, b), ky = mix(hy - 44, G1[1] - rg * (sitz - 0.15), b) - Math.sin(b * Math.PI) * 70;
        at(c, kx, ky, Math.sin(b * Math.PI) * 0.5 - 0.13 * b, mix(1.3 * a, 2.7, b), () => { if (b > 0.5) { c.beginPath(); krone(c); strich(c, 5, "#ffeaa6"); } voll(c, f, krone); voll(c, A1, ell(0, -12, 5), ell(-15, -10, 3.6), ell(15, -10, 3.6)); }); }
    });
    // Leiste unten
    shape(c, box(x0 - 20, u - 8, B + 40, 19, 9), GOLD, INK, 6); linie(c, 4, "#ffe9a8", [x0 - 8, u - 2], [x1 + 8, u - 2]);
  }); },
  front(c, s) { bild(c, s, (xs, xg) => {
    const t = s.t, zu = aus(s, 0.18), k = back((t - 0.06) / 0.18) * zu; if (k <= 0.05) return;
    at(c, (xs + xg) / 2, G + 34, 0, k, () => lampe(c, 0.92, smooth((t - 0.12) / 0.16)));
    if (t < 0.95) return; const q = back((t - 0.95) / 0.14) * zu; if (q <= 0) return;
    // Schmollwolke beim Gegner, unschuldiges Pfeifen beim Schützen
    at(c, xg - 92, G - 108, 0, q * 1.15, () => { shape(c, r => { r.moveTo(-26, 14); r.bezierCurveTo(-46, 4, -34, -24, -14, -18); r.bezierCurveTo(-4, -40, 28, -32, 24, -12); r.bezierCurveTo(46, -8, 40, 18, 22, 16); r.closePath(); }, V3, INK, 5); linie(c, 5, A0, [-16, 4], [-8, -8], [0, 5], [8, -8], [17, 4]); });
    at(c, xs + 88, G - 74 - Math.sin(t * 8) * 4, 0, q, () => { for (const [x, y] of [[0, 0], [38, -36]]) { linie(c, 13, INK, [x, y], [x, y - 28], [x + 14, y - 22]); shape(c, ell(x - 6, y + 1, 9, 7), A1, INK, 4); linie(c, 5, A1, [x, y], [x, y - 28], [x + 14, y - 22]); } });
  }); },
};

// ---------- Startseite ----------
function hausfront(c, x, b, h, spitz, f) {
  const y = 560 - h; shape(c, box(x, y, b, h + 40, 2), f, INK, 5); shape(c, poly([[x - 16, y + 4], [x + b * spitz, y - 84], [x + b + 16, y + 4]]), V0, INK, 5);
  for (let i = 0; i < 4; i++) for (const u of [0.24, 0.68]) { const wy = y + 34 + i * 92, wx = x + b * u - 16; if (wy > 500) continue; const an = (i * 3 + Math.round(x + u * 9)) % 3 === 0; shape(c, q => { q.moveTo(wx, wy + 48); q.lineTo(wx, wy + 14); q.quadraticCurveTo(wx + 17, wy - 10, wx + 34, wy + 14); q.lineTo(wx + 34, wy + 48); q.closePath(); }, an ? A2 : V0, INK, 4); if (an) linie(c, 4, INK, [wx + 17, wy + 2], [wx + 17, wy + 48]); }
}
/** Zuschauer von hinten: dunkel mit Bernsteinkante. art: Haarform */
function kind(c, x, y, s, art, f) { at(c, x, y, 0, s, () => {
  const haar = q => { if (art === 0) { q.ellipse(0, -70, 42, 40, 0, 0, TAU); q.moveTo(-26, -100); q.arc(-38, -104, 19, 0, TAU); q.moveTo(57, -104); q.arc(38, -104, 19, 0, TAU); } else if (art === 1) { q.moveTo(-44, -66); [[-50, -92], [-34, -94], [-34, -116], [-14, -106], [0, -128], [12, -106], [32, -118], [34, -94], [50, -92], [43, -60], [24, -36], [-24, -36]].forEach(p => q.lineTo(...p)); q.closePath(); } else if (art === 2) { q.moveTo(-44, -20); q.bezierCurveTo(-58, -130, 58, -130, 44, -20); q.closePath(); } else { q.ellipse(0, -72, 42, 40, 0, 0, TAU); q.moveTo(14, -122); q.ellipse(0, -122, 15, 17, 0, 0, TAU); } };
  const koerper = q => { q.moveTo(-68, 40); q.quadraticCurveTo(-66, -30, 0, -34); q.quadraticCurveTo(66, -30, 68, 40); q.closePath(); };
  for (const p of [koerper, haar]) { c.beginPath(); p(c); strich(c, 15, INK); strich(c, 8, A2); c.fillStyle = f; c.fill(); }
  c.beginPath(); koerper(c); c.fill();
}); }
function katzenruecken(c, x, y, s, d, t) { at(c, x, y, 0, s, () => { c.scale(d, 1); const p = q => { q.moveTo(-40, 30); q.quadraticCurveTo(-42, -34, -20, -50); q.lineTo(-30, -96); q.lineTo(-10, -82); q.quadraticCurveTo(0, -85, 10, -82); q.lineTo(30, -96); q.lineTo(20, -50); q.quadraticCurveTo(42, -34, 40, 30); q.closePath(); }; const sw = [[36, 12], [84, 10, 72 + Math.sin(t * 2) * 6, -44]]; linie(c, 25, INK, ...sw); linie(c, 19, A2, ...sw); c.beginPath(); p(c); strich(c, 15, INK); strich(c, 8, A2); c.fillStyle = V0; c.fill(); linie(c, 12, V0, ...sw); }); }
function rad(c, x, y, r, a) {
  shape(c, ell(x, y, r), GOLDD, INK, 7); shape(c, ell(x, y, r * 0.78), V0, INK, 5);
  c.beginPath(); for (let i = 0; i < 8; i++) { const w = a + i * TAU / 8; c.moveTo(x, y); c.lineTo(x + Math.cos(w) * r * 0.8, y + Math.sin(w) * r * 0.8); } strich(c, 15, INK); strich(c, 7, GOLD);
  shape(c, ell(x, y, r * 0.24), GOLD, INK, 5); c.beginPath(); c.arc(x, y, r * 0.89, 3.4, 4.9); strich(c, 5, "#ffe08a");
}
function start(c, t, h) {
  c.lineJoin = c.lineCap = "round";
  c.fillStyle = lin(c, 0, 600, [[0, "#1a0b36"], [0.6, "#4a2880"], [1, "#8a4a90"]]); c.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 40; i++) { const [u, v] = streu(i + 5); voll(c, `rgba(255,232,180,${0.35 + 0.4 * v})`, ell(u * 1280, v * 230, 1.5 + (i % 3) * 0.8)); }
  glow(c, 640, 330, 760, "255,150,50", 0.65, 0.8);
  hausfront(c, -50, 170, 430, 0.5, "#3a2068"); hausfront(c, 100, 150, 340, 0.4, "#4a2a7c"); hausfront(c, 1160, 180, 450, 0.5, "#3a2068"); hausfront(c, 1030, 150, 330, 0.6, "#4a2a7c");
  // Papiermonde an Schnüren
  for (const [x0, y0, x1, y1, n] of [[-10, 56, 216, 112, 2], [1064, 112, 1290, 56, 2]]) {
    const my = 118; linie(c, 6, INK, [x0, y0], [(x0 + x1) / 2, my, x1, y1]); linie(c, 2.5, A2, [x0, y0], [(x0 + x1) / 2, my, x1, y1]);
    for (let i = 1; i <= n; i++) { const k = i / (n + 1), x = (1 - k) ** 2 * x0 + 2 * k * (1 - k) * (x0 + x1) / 2 + k * k * x1, y = (1 - k) ** 2 * y0 + 2 * k * (1 - k) * my + k * k * y1; at(c, x, y, Math.sin(t * 1.5 + i + x) * 0.12, 1, () => { linie(c, 4, INK, [0, 0], [0, 22]); glow(c, 0, 46, 60, "255,210,110", 0.6); shape(c, i === 1 ? mond(4, 48, 27, -0.4) : star(0, 46, 11, 25), i === 1 ? A0 : A1, INK, 5); }); }
  }
  // Pflaster, vom Licht getroffen
  c.fillStyle = lin(c, 540, 720, [[0, "#d9793a"], [0.35, "#8a4078"], [1, "#2a1450"]]); c.fillRect(0, 545, 1280, 175); glow(c, 640, 565, 560, "255,214,110", 0.95, 0.2);
  c.beginPath(); for (let j = 0; j < 5; j++) { const y = 562 + j * j * 5 + j * 14; c.moveTo(0, y); c.lineTo(1280, y); for (let i = -12; i < 13; i++) { const x = 640 + (i + (j % 2) / 2) * (70 + j * 18); c.moveTo(x, y); c.lineTo(640 + (x - 640) * 1.1, y + 14 + j * 10); } } strich(c, 3, "rgba(60,20,70,.4)");
  // Wagen
  const X0 = 272, X1 = 1008, Y0 = 128, Y1 = 492;
  rad(c, X0 + 88, 508, 66, 0.2); rad(c, X1 - 88, 508, 66, 0.5);
  shape(c, box(X0 - 26, Y0 - 24, X1 - X0 + 52, Y1 - Y0 + 58, 16), lin(c, Y0, Y1, [[0, V3], [1, V1]]), INK, 7);
  const lw = box(X0, Y0, X1 - X0, Y1 - Y0, 8); shape(c, lw, A2, INK, 7);
  inside(c, lw, () => {
    const g = c.createRadialGradient(700, 320, 30, 690, 310, 470); g.addColorStop(0, "#fffce6"); g.addColorStop(0.45, A1); g.addColorStop(1, A3); c.fillStyle = g; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    papierwald(c, X0 - 30, X1 + 30, Y1, "rgba(232,128,40,.45)", "rgba(208,100,38,.6)");
    // der Schatten holt schon aus: Schuh weit hinten oben, Grinsen
    const sx = 806, sy = 350, z = Math.sin(t * 2.4) * 0.03, f = V0;
    at(c, sx, sy, -0.46 + z, 0.95, () => {
      kopfschatten(c, 0, 0, 98, 1, f, A1);
      for (const s of [-1, 1]) { const ex = 16 + s * 33; voll(c, A1, q => { q.moveTo(ex - 25, 4); q.quadraticCurveTo(ex, -44, ex + 25, 4); q.quadraticCurveTo(ex, -18, ex - 25, 4); }); }
      voll(c, A1, q => { q.moveTo(-28, 36); q.quadraticCurveTo(20, 58, 62, 22); q.quadraticCurveTo(38, 84, -28, 36); });
    });
    c.beginPath(); for (const [r, a, b] of [[176, 1.5, 2.2], [204, 1.6, 2.15]]) { c.moveTo(sx + Math.cos(a) * r, sy - 58 + Math.sin(a) * r); c.arc(sx, sy - 58, r, a, b); } strich(c, 7, "rgba(150,60,40,.55)");
    linie(c, 25, f, [sx - 58, sy + 34], [sx - 118, sy + 88, sx - 176, sy + 26]);
    at(c, sx - 194, sy + 62, 0.95, 46, () => { schuhPfad(c); c.fillStyle = f; c.fill(); voll(c, f, box(-1.12, 0.5, 2.56, 0.32, 0.14)); voll(c, A1, mond(-0.42, 0.04, 0.27, -0.4), star(0.2, 0.14, 0.085, 0.2)); });
    voll(c, f, ell(944, 446, 34)); voll(c, A1, star(944, 446, 9, 20));
  });
  // Dach mit Zacken und Goldkante
  shape(c, q => { q.moveTo(X0 - 60, Y0 + 2); q.quadraticCurveTo(X0 + 10, 16, X0 + 110, 4); q.lineTo(X1 - 110, 4); q.quadraticCurveTo(X1 - 10, 16, X1 + 60, Y0 + 2); q.closePath(); }, lin(c, 0, Y0, [[0, V3], [1, V1]]), INK, 7);
  const n = 12, b = (X1 - X0 + 120) / n; for (let i = 0; i < n; i++) shape(c, q => { q.moveTo(X0 - 60 + i * b, Y0); q.lineTo(X0 - 60 + (i + 1) * b, Y0); q.quadraticCurveTo(X0 - 60 + (i + 1) * b, Y0 + 40, X0 - 60 + (i + 0.5) * b, Y0 + 40); q.quadraticCurveTo(X0 - 60 + i * b, Y0 + 40, X0 - 60 + i * b, Y0); }, i % 2 ? GOLD : V3, INK, 5);
  shape(c, box(X0 - 68, Y0 - 9, X1 - X0 + 136, 15, 6), GOLD, INK, 5);
  // Silhouetta im Gegenlicht
  c.fillStyle = "rgba(40,10,60,.45)"; c.beginPath(); c.ellipse(438, 588, 140, 16, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(626, 586, 52, 9, 0, 0, TAU); c.fill();
  glow(c, 430, 440, 170, "255,248,205", 0.9); h.kopf(430, 460, 96, { mood: "", look: 0 }); h.ball(626, 544, 40);
  // Publikum
  c.fillStyle = lin(c, 640, 720, [[0, "rgba(28,10,54,0)"], [1, "rgba(28,10,54,.9)"]]); c.fillRect(0, 640, 1280, 80);
  kind(c, 78, 712, 1.12, 1, V0); kind(c, 232, 722, 1, 0, V0); katzenruecken(c, 356, 712, 0.92, -1, t); kind(c, 1232, 716, 1.05, 2, V0); kind(c, 912, 726, 0.98, 3, V0); katzenruecken(c, 446, 722, 0.7, 1, t + 1);
  // Motte auf dem besten Platz: Kissenturm
  for (const [y, w, f] of [[706, 82, V3], [676, 72, A3], [648, 62, V4]]) shape(c, box(1084 - w, y - 16, 2 * w, 34, 16), f, INK, 5);
  at(c, 1086, 634, 0, 1, () => { c.scale(-1, 1); motte(c, 1.12, t, -0.3); });
}

export default {
  name: "Schattentheater", satz: "Zwei Hände machen Schattentiere, und die Schatten spielen einfach mit.", zeit: T0,
  arena,
  lage: t => { const q = flugk(t), [x, y] = balla(q); return { p: [{ x: P0[0] - 60, dir: 1, mood: "happy", kick: q < 0.5 ? 1 : 0.5 }, { x: M + 300 + smooth((q - 1.2) / 2) * 110, h: 0, dir: q < 3.2 ? 1 : -1, mood: "", kick: 0.2 }], b: { x, y, vx: q < 0.9 ? 300 : 60, vy: 0, r: 46, a: 0.4 + t * 0.5 - 1 } }; },
  hinten(c, s) {
    const q = flugk(s.t);
    // kräftiger weißer Rand, damit er auch klein sofort auffällt
    voll(c, "#fff", ell(s.b.x, s.b.y, s.b.r + 11));
    // links verblassende Ballspur, rechts kleiner werdende Punkte bis zum Schatten am Landeplatz
    if (q < 3.1) {
      const st = [vort(q)[0], vort(q)[1] + KB * VS], auf = k => [mix(P0[0], st[0], k), mix(P0[1], st[1], 1 - (1 - k) ** 2.2)], ab = k => [mix(st[0], ZIEL[0], k), mix(st[1], ZIEL[1] - 10, k ** 1.9)];
      if (q > 0.2) for (let i = 1; i < 9; i++) { const k = i / 9.6, [x, y] = auf(k), r = 12 + k * 20; if (Math.hypot(x - st[0], y - st[1]) < 92) continue; c.globalAlpha = 0.24 + k * 0.6; voll(c, "rgba(120,60,90,.35)", ell(x, y, r + 5)); voll(c, "#fff8dc", ell(x, y, r)); voll(c, "rgba(145,95,208,.55)", poly([0, 1, 2, 3, 4].map(j => [x + Math.cos(j * TAU / 5 + i) * r * 0.5, y + Math.sin(j * TAU / 5 + i) * r * 0.5]))); } c.globalAlpha = 1;
      // Landeplatz: der Schatten des Laternenballs, seine Fenster leuchten auf den Dielen
      const [zx] = ZIEL, p = 1 + Math.sin(s.t * 5) * 0.05;
      at(c, zx, G + 4, 0, p, () => { glow(c, 0, 0, 125, "255,250,205", 1); voll(c, "rgba(50,20,90,.35)", ell(0, 0, 76, 76)); voll(c, "rgba(44,18,80,.92)", ell(0, 0, 66, 66)); const f5 = (x, y, r, w) => poly([0, 1, 2, 3, 4].map(j => [x + Math.cos(j * TAU / 5 + w) * r, y + Math.sin(j * TAU / 5 + w) * r])); voll(c, A1, f5(0, 0, 25, -1.57)); inside(c, ell(0, 0, 58), () => { for (let j = 0; j < 5; j++) { const w = j * TAU / 5 - 1.57; voll(c, A1, f5(Math.cos(w) * 52, Math.sin(w) * 52, 19, w)); } }); }, p * 0.3);
      // gleich weit entfernte Punkte, zum Ziel hin kleiner
      const l = [ab(0)]; let sum = [0]; for (let i = 1; i <= 80; i++) { l.push(ab(i / 80)); sum.push(sum[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); }
      const N = 11, a = 88, e = sum[80] - 14; for (let i = 0; i < N; i++) { const z = mix(a, e, i / (N - 1)), j = sum.findIndex(v => v >= z), [x, y] = l[j]; shape(c, ell(x, y, mix(13, 5.5, i / (N - 1))), "#fffdf0", INK, 4); }
    }
  },
  vorn(c, s) { const q = flugk(s.t), [x, y] = vort(q); at(c, x, y, Math.sin(s.t * 2.6) * 0.02, VS, () => { schattenvogel(c, V0, A1, Math.sin(s.t * 5.2 + 0.4)); krallen(c, V0); }); },
  kopf: {
    name: "Silhouetta", superName: "Schattenball", superSatz: "Ball und Schatten tauschen die Plätze. Der echte Ball huscht dunkel über den Boden.", superFarbe: A2,
    char: { skin: "#7046bd", hair: V1, acc: A2 }, stil: kopfstil,
    superbild: {
      zeit: 1, arena: "stadion", chars: ["idee", "nala"], ball: "klassik",
      lage: t => ({ p: [{ x: M - 420, dir: 1, mood: "angry", kick: 1 }, { x: M + 250, h: 150 + Math.sin(t * 3) * 14, dir: -1, mood: "happy" }], b: { x: M + 190 + t * 60, y: G - 22, alpha: 0, vx: 0, vy: 0 } }),
      hinten(c, s) {
        // oben die Papierattrappe am Faden, unten der dunkle echte Ball
        const x = M + 190, y = 268 + Math.sin(s.t * 4) * 8, bx = s.b.x + 60;
        linie(c, 8, INK, [x, -290], [x + 10, 0, x, y - 40]); linie(c, 4, "#fff", [x, -290], [x + 10, 0, x, y - 40]);
        for (let i = 1; i < 9; i++) shape(c, ell(mix(M - 350, x - 60, i / 9), mix(540, y + 10, 1 - (1 - i / 9) ** 2), 9), "rgba(255,255,255,.9)", INK, 4);
        at(c, x, y, Math.sin(s.t * 3) * 0.12, 1, () => { shape(c, ell(0, 0, 50), "#fff", null); shape(c, ell(0, 0, 43), "#fff7e2", INK, 6); voll(c, V1, poly([0, 1, 2, 3, 4].map(i => [Math.cos(i * TAU / 5 - 1.57) * 17, Math.sin(i * TAU / 5 - 1.57) * 17]))); c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; c.moveTo(Math.cos(a) * 17, Math.sin(a) * 17); c.lineTo(Math.cos(a) * 41, Math.sin(a) * 41); } strich(c, 5, V1); shape(c, box(-9, -58, 18, 18, 4), GOLD, INK, 4); });
        c.fillStyle = linX(c, M - 330, bx, [[0, "rgba(255,180,60,0)"], [1, "rgba(255,190,70,.9)"]]); c.beginPath(); c.moveTo(M - 330, G + 2); c.quadraticCurveTo(bx - 120, G - 66, bx, G - 62); c.lineTo(bx, G + 8); c.closePath(); c.fill();
      },
      vorn(c, s) { const bx = s.b.x + 60, y = G - 28; glow(c, bx, y, 105, "255,180,60", 0.95); shape(c, ell(bx, y, 38), A1, INK, 5); shape(c, ell(bx, y, 29), V0, null); at(c, bx, y, s.t * 5, 1, () => voll(c, V3, star(0, 0, 8, 18))); c.beginPath(); for (const i of [0, 1, 2]) { c.moveTo(bx + 62 + i * 34, y - 14); c.lineTo(bx + 78 + i * 34, y); c.lineTo(bx + 62 + i * 34, y + 14); } strich(c, 13, INK); strich(c, 6, A1); },
    },
  },
  schuh, ball, rahmen,
  tor: { name: "Große Schatten", satz: "Vorn wird geschmollt, auf der Leinwand sind die Schatten längst Freunde.", momente: [0.35, 0.63, 1.2], szene: torszene },
  knopf: A1, start,
};
