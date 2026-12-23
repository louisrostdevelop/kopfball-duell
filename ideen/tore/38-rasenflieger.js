// Rasenflieger: Das Spielfeld ist das oberste Blatt vom Rechenblock. Es faltet sich zum Papierflieger, der Schütze fliegt darauf davon.
import * as K from "../kit.js";
const { INK, TAU, COL, GOAL_W, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, eo, feld, inside, lin, mix, poly, shape, smooth, staub, strich } = K;
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
/** Figur mit etwas angehobenem Kopf, damit der Schuh den Mund frei lässt */
const figur = (c, ch, col, r, o = {}) => { const d = o.dir || 1; drawWornShoe(c, undefined, d * r * 0.1, -r * 0.14, r * 0.4, d, col, 0, 1); drawHead(c, ch, 0, -r * 1.3, r, { dir: 1, look: 0, t: 1, ...o }); };
const hand = (c, x, y, r = 16) => { shape(c, ell(x, y, r, r * 0.92), "#fff", INK, 4.5); c.beginPath(); c.moveTo(x - r * 0.3, y - r * 0.1); c.lineTo(x - r * 0.3, y + r * 0.6); c.moveTo(x + r * 0.3, y - r * 0.1); c.lineTo(x + r * 0.3, y + r * 0.6); strich(c, 2.8, INK); };
const GRAS = "#52cc4c", GHELL = "#74e05c", GTIEF = "#2b9443", ERDE = "#8a5636", BLATT = "#fdfcf4", KARO = "#8fcdf2", ROT = "#ff5a5f";
const LG = 345, BR = 196, KIEL = 52;                                   // halbe Länge, halbe Breite des Blatts, Kielhöhe am Heck

// ---------- Falten im Raum: Blatt (u längs, v quer) → Raum → Bild. Jede Fläche bleibt eben, darum reicht je Fläche eine Verzerrung ----------
const dreh = ([x, y, z], [ox, oy, oz], [ax, ay, az], w) => { const n = Math.hypot(ax, ay, az), a = ax / n, b = ay / n, e = az / n, px = x - ox, py = y - oy, pz = z - oz, C = Math.cos(w), S = Math.sin(w), d = (a * px + b * py + e * pz) * (1 - C); return [ox + px * C + (b * pz - e * py) * S + a * d, oy + py * C + (e * px - a * pz) * S + b * d, oz + pz * C + (a * py - b * px) * S + e * d]; };
const N = [LG, 0, 0], S1 = LG - BR, S2 = LG - BR * (1 + Math.SQRT2), M2 = LG - BR * Math.SQRT2;   // erste Falte Nase–S1, zweite Nase–S2 (wie beim echten Falter)
/** Blattpunkt im Raum; ecke: Faltwinkel der Nasenecken, kiel/fl: Winkel von Kiel und Flügel */
function raum(u, v, q, f, istEcke, istFluegel) {
  let p = [u, v, 0]; if (istEcke) p = istEcke === 2 ? dreh(p, N, [S2 - LG, q * BR, 0], -q * f.ecke2) : dreh(p, N, [-BR, q * BR, 0], -q * f.ecke);                 // um die Schräge Nase–Seite klappen
  p = dreh(p, N, [1, 0, 0], q * f.kiel);
  if (istFluegel) { const h = dreh([-LG, q * KIEL, 0], N, [1, 0, 0], q * f.kiel); p = dreh(p, N, [N[0] - h[0], N[1] - h[1], N[2] - h[2]], -q * f.fl); }
  return p;
}
const D = 1500;                                                       // Abstand des Auges: hinten wird es etwas schmaler, wie beim Feld
function bild3(p, o) { let [x, y, z] = p, C = Math.cos(o.eps), S = Math.sin(o.eps); const k = o.g * D / (D + y * C - z * S); return [o.x + x * k, o.y - (z * C + y * S) * k]; }

/** Zeichnung auf dem Blatt; P(u, v) legt jeden Punkt in die Flucht */
const zug = (c, P, pts) => pts.forEach(([u, v], k) => (k ? c.lineTo : c.moveTo).apply(c, P(u, v)));
const kreis = (x, r) => Array.from({ length: 37 }, (_, k) => [x + Math.cos(k / 36 * TAU) * r, Math.sin(k / 36 * TAU) * r]);
const rasenBlatt = (c, P) => {
  c.fillStyle = GRAS; c.fillRect(-3000, -3000, 6000, 6000); c.fillStyle = GHELL; for (let k = 0; k < 10; k += 2) { const a = -LG + k * LG / 5; c.beginPath(); zug(c, P, [[a, -BR], [a + LG / 5, -BR], [a + LG / 5, BR], [a, BR]]); c.fill(); }
  const L = LG - 17, B = BR - 17; c.beginPath(); for (const l of [[[-L, -B], [L, -B], [L, B], [-L, B], [-L, -B]], [[-20, -B], [-20, B]], kreis(-20, 86), [[-L, -112], [-LG + 129, -112], [-LG + 129, 112], [-L, 112]], [[L, -112], [LG - 129, -112], [LG - 129, 112], [L, 112]]]) zug(c, P, l); strich(c, 9, "#fff"); c.fillStyle = "#fff"; c.beginPath(); zug(c, P, kreis(-20, 11)); c.fill();
};
const karoBlatt = (c, P) => {
  c.fillStyle = BLATT; c.fillRect(-3000, -3000, 6000, 6000); c.beginPath(); for (let x = -LG + 16; x < LG; x += 34) zug(c, P, [[x, -BR], [x, BR]]); for (let y = -BR + 26; y < BR; y += 34) zug(c, P, [[-LG, y], [LG, y]]); strich(c, 3, KARO); c.beginPath(); zug(c, P, [[-LG + 67, -BR], [-LG + 67, BR]]); strich(c, 6, ROT);
};
/** Beim Aufklappen wird aus der Faltansicht der klassische Flieger: map.ziel gibt je Fläche den Ort im Bild, o.m mischt */
const ort = (map, u, v, o) => { const p = bild3(map(u, v), o); if (!o.m || !map.ziel) return p; const z = map.ziel(u, v); return [mix(p[0], z[0], o.m), mix(p[1], z[1], o.m)]; };
/** Eine ebene Fläche: Eckpunkte im Blatt, oben Rasen, unten Karo; dick: Kante aus Erde */
function flaeche(c, pts, map, o, licht = 0, dick = 9, karo = false) {
  const Q = (u, v) => ort(map, u, v, o), P = pts.map(([u, v]) => Q(u, v)), m = [0, 1].map(k => pts.reduce((n, p) => n + p[k], 0) / pts.length), O = Q(...m), U = Q(m[0] + 1, m[1]), V = Q(m[0], m[1] + 1), oben = !karo && (U[0] - O[0]) * (V[1] - O[1]) - (U[1] - O[1]) * (V[0] - O[0]) < 0;
  if (dick) { c.save(); c.translate(0, dick); shape(c, poly(P), karo ? "#b9c6dc" : oben ? ERDE : "#b9c6dc", INK, 7); c.restore(); }
  inside(c, poly(P), () => { (oben ? rasenBlatt : karoBlatt)(c, Q); if (licht) { c.fillStyle = licht < 0 ? `rgba(20,50,110,${-licht})` : `rgba(255,255,210,${licht})`; c.fillRect(-3000, -3000, 6000, 6000); } });
  shape(c, poly(P), null, INK, dick ? 6.5 : 5); return P;
}
const bueschel = (c, x, y, g, blume, w) => at(c, x, y, w, g, () => { shape(c, poly([[-15, 4], [-19, -11], [-8, -5], [-3, -20], [4, -6], [15, -14], [14, 4]]), GHELL, INK, 4.5); if (blume) { c.beginPath(); c.moveTo(0, -6); c.lineTo(1, -27); strich(c, 9, INK); strich(c, 4, GTIEF); for (let k = 0; k < 6; k++) { const a = k * TAU / 6; shape(c, ell(1 + Math.cos(a) * 9, -33 + Math.sin(a) * 9, 6.5), "#fff", INK, 3); } c.fillStyle = "#fff"; c.beginPath(); c.arc(1, -33, 10, 0, TAU); c.fill(); shape(c, ell(1, -33, 6), "#ffd23f", null); } });
/** Fliegerbrille und Haube auf dem Kopf (Radius r, Mitte 0,0) */
const brille = (c, r) => { c.beginPath(); c.moveTo(-r * 0.93, -r * 0.18); c.quadraticCurveTo(0, -r * 0.05, r * 0.96, -r * 0.12); strich(c, r * 0.3, INK); strich(c, r * 0.17, "#8a4a2a"); for (const f of [-1, 1]) { const x = r * (0.14 + f * 0.34); shape(c, ell(x, -r * 0.05, r * 0.35, r * 0.33), "#ffc83d", INK, 5); shape(c, ell(x, -r * 0.05, r * 0.25, r * 0.24), "#c8f6ff", INK, 4); c.beginPath(); c.arc(x, -r * 0.02, r * 0.1, 3.5, 5.9); strich(c, 5, INK); c.beginPath(); c.moveTo(x - r * 0.12, -r * 0.08); c.lineTo(x - r * 0.04, -r * 0.18); strich(c, 4, "#fff"); } };
const schal = (c, r, t) => { for (const [d, l] of [[9, 118], [-5, 142]]) { const w = k => Math.sin(t * 17 - k * 5 + d) * 13 * k; c.beginPath(); c.moveTo(-r * 0.5, r * 0.72); for (let j = 1; j <= 12; j++) { const k = j / 12; c.lineTo(-r * 0.5 - l * k, r * 0.72 - 6 * k + d * k * 2.4 + w(k)); } c.lineCap = "butt"; strich(c, 30, INK); strich(c, 20, "#ff4f5e"); c.save(); c.setLineDash([12, 26]); strich(c, 20, "#fff3dc"); c.restore(); c.lineCap = "round"; } c.beginPath(); c.moveTo(-r * 0.66, r * 0.68); c.quadraticCurveTo(0, r * 1.12, r * 0.68, r * 0.66); strich(c, 30, INK); strich(c, 20, "#ff4f5e"); };
/** Missglückter Falter der Gegnerin: krumme Nase, Knitterfalten; 0,0 = Griff am Kiel */
const mini = c => {
  const h = poly([[-70, -26], [-40, -50], [-22, -44], [30, -74], [72, -58], [18, -22]]), v = poly([[-70, -26], [-52, -6], [-30, -16], [6, 8], [62, 4], [40, -16], [18, -22]]), k = poly([[-30, -16], [18, -22], [40, -16], [22, 24], [-4, 14]]);
  for (const p of [h, k, v]) { c.beginPath(); p(c); strich(c, 17, "#fff"); }
  shape(c, k, "#c3d2ea", INK, 5); shape(c, h, GHELL, INK, 5); c.beginPath(); c.moveTo(-36, -38); c.lineTo(-20, -30); c.lineTo(2, -42); c.lineTo(24, -36); c.lineTo(48, -56); strich(c, 4, GTIEF);
  shape(c, v, BLATT, INK, 5); c.beginPath(); c.moveTo(-48, -18); c.lineTo(-26, -20); c.lineTo(-8, -8); c.lineTo(12, -14); c.lineTo(34, -4); strich(c, 3.5, KARO);
};

/** Klassischer Papierflieger, Nase rechts: Nase, Flügelansatz und Flügelecke fern (1) und nah (-1), Kielspitze. Beide Flügel sind gespiegelt, der nahe etwas größer */
const NASE = [350, 0], ANS = { 1: [-322, -24], "-1": [-328, 22] }, ECK = { 1: [-292, -196], "-1": [-376, 190] }, HOCH = { 1: [-300, -178], "-1": [-318, -132] }, KSP = [-372, 44];
function ziele(o, schlag) {
  const w = -0.33 + o.kipp, C = Math.cos(w) * o.zg, S = Math.sin(w) * o.zg, raus = ([x, y]) => [o.zx + x * C - y * S, o.zy + x * S + y * C];
  const zieh = (a, A, b, B) => raus([NASE[0] + a * (A[0] - NASE[0]) + b * B[0], NASE[1] + a * (A[1] - NASE[1]) + b * B[1]]);
  return {
    fluegel: q => (u, v) => { const a = (LG - u) / (2 * LG), A = ANS[q], E = [mix(HOCH[q][0], ECK[q][0], o.offen), mix(HOCH[q][1], ECK[q][1], o.offen) - schlag * 9]; return zieh(a, A, (q * v - KIEL * a) / (BR - KIEL), [E[0] - A[0], E[1] - A[1]]); },
    kiel: q => (u, v) => zieh((LG - u) / (2 * LG), KSP, q * v / KIEL, [ANS[q][0] - KSP[0], ANS[q][1] - KSP[1]]),
    raus,
  };
}
/** Leeres Blatt vom Rechenblock: liegt in der Flucht des Feldes, die Ecke rollt sich ein */
const blattLeer = (c, o, rolle) => {
  const P = (u, v) => bild3([u, v, 0], o), r = 92 * rolle, E = P(-LG, -BR), A = P(-LG + r * 1.25, -BR), B = P(-LG, -BR + r * 1.5), p = poly([P(-LG, BR), P(LG, BR), P(LG, -BR), A, B]);
  c.save(); c.translate(-10, 20); c.fillStyle = "rgba(8,50,40,.4)"; c.beginPath(); poly([P(-LG, BR), P(LG, BR), P(LG, -BR), E])(c); c.fill(); c.restore();
  c.save(); c.translate(0, 10); shape(c, p, "#b9c6dc", INK, 7); c.restore(); inside(c, p, () => karoBlatt(c, P)); shape(c, p, null, INK, 6.5);
  if (rolle > 0.05) {   // aufgerollte Ecke: Rolle entlang der Schnittkante A–B, an einem Ende sieht man die Windung
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), w = Math.atan2(B[1] - A[1], B[0] - A[0]), d = 21 * rolle;
    at(c, A[0], A[1], w, 1, () => { c.fillStyle = "rgba(30,50,110,.28)"; c.beginPath(); c.ellipse(L / 2, -d * 1.1, L * 0.56, d * 1.1, 0, 0, TAU); c.fill(); const p = q => { q.moveTo(-10, -d); q.lineTo(L + 10, -d); q.ellipse(L + 10, 0, d * 0.6, d, 0, -Math.PI / 2, Math.PI / 2); q.lineTo(-10, d); q.ellipse(-10, 0, d * 0.6, d, 0, Math.PI / 2, Math.PI * 1.5); q.closePath(); }; shape(c, p, lin(c, -d, d, [[0, "#fff"], [0.45, "#eaf2ff"], [1, "#a9bbd8"]]), INK, 6); shape(c, ell(-10, 0, d * 0.6, d), "#dfe9f8", INK, 5); c.beginPath(); c.ellipse(-9, 1, d * 0.28, d * 0.5, 0, -1.5, 3.4); strich(c, 4, INK); });
  }
};
const PXS = 62, GXS = 902;                                             // Plätze am Rand, solange gefaltet wird
export default {
  name: "Rasenflieger", satz: "Das Spielfeld faltet sich zum Papierflieger, und der Schütze fliegt darauf davon.",
  momente: [0.4, 0.78, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 385, ball: true, react: { opp: ["daWeg", 0], me: ["daWeg", 0] }, reaktionen: { daWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { const k = smooth((s.t - 0.8) / 0.2) * aus(s, 0.2); if (k > 0) feld(c, s, () => { c.fillStyle = `rgba(14,24,70,${0.62 * k})`; c.beginPath(); box(486, -533, 260, 128, 8)(c); c.fill(); }); },   // Leinwand tritt hinter dem Flieger zurück
    front(c, s, a) {
      const t = s.t, ende = aus(s, 0.2), i = s.i, kP = s.col, kG = i ? COL.p1 : COL.p2, r0 = 54 / s.gr, ruhig = a.calm;
      const rein = eo(t / 0.12), E1 = smooth((t - 0.24) / 0.26), E2 = smooth((t - 0.48) / 0.05), E3 = smooth((t - 0.52) / 0.07), F = smooth((t - 0.58) / 0.09), M1 = smooth((t - 0.61) / 0.1), H = smooth((t - 0.8) / 0.28), wipp = ruhig ? 0 : Math.sin(t * 9) * H, schub = (1 - aus(s, 0.34)) ** 1.7;
      const f = { ecke: E1 * 2.05 + E2 * (Math.PI - 2.05), ecke2: E3 * Math.PI, kiel: F * 1.12, fl: smooth((t - 0.63) / 0.08) * 0.92 }, duck = Math.sin(H * Math.PI);
      // Blatt am Boden, dann Flieger: erst ducken und zurück, dann hinauf
      const o = { x: 478, y: -112 - 30 * F, g: 1.06, eps: 0.6, m: M1, offen: smooth((t - 0.64) / 0.22), kipp: (1 - H) * 0.22 - duck * 0.12 + wipp * 0.025, zx: mix(478, 446, H) - duck * 50 + schub * 1000, zy: mix(-160, -388, H) + wipp * 7 + duck * 18 - schub * 330, zg: mix(0.98, 0.84, H) };
      const Z = ziele(o, wipp);
      einmal(s, "falt", 0.6, () => { a.shake(8); staub(s, a, 640, 90, 8, "rgba(210,250,190,.7)"); }); einmal(s, "start", 0.84, () => { a.shake(12); staub(s, a, 330, 220, 14, "rgba(255,255,255,.7)"); });
      feld(c, s, () => {
        const un = { x: 478, y: mix(-112, -56, H), g: mix(1.11, 1.02, H) * (t < 1.4 ? rein : ende), eps: mix(0.6, 0.43, H) }; if (un.g < 0.02) return;
        blattLeer(c, un, back((t - 0.9) / 0.2) * (t < 1.4 ? 1 : ende));
        // Weicher Schatten in Fliegerform
        if (M1 > 0) { const g = mix(0.9, 0.55, H), sx = (x, y) => [mix(478, 440, H) + schub * 900 + (x * 0.98 + y * 0.1) * g, mix(-92, -44, H) + (y * mix(0.85, 0.42, H) - x * 0.03) * g], S = poly([sx(350, 0), sx(-300, -200), sx(-328, -20), sx(-372, 40), sx(-376, 190)]); inside(c, poly([[-LG, BR], [LG, BR], [LG, -BR], [-LG, -BR]].map(([u, v]) => bild3([u, v, 0], un))), () => { c.fillStyle = c.strokeStyle = `rgba(40,60,125,${0.13 * M1 * ende})`; for (const w of [4, 16, 30]) { c.beginPath(); S(c); c.lineWidth = w; c.fill(); c.stroke(); } }); }
        for (const [u, v, b] of [[-0.75, 1, 1], [-0.1, 1, 0], [0.62, 1, 0]]) { const p = bild3([u * LG, v * BR, 0], un); bueschel(c, p[0], p[1] + (v < 0 ? 12 : 2), 0.95 * clamp(H * 1.4, 0, 1) * ende, b, 0); }
        // Flugspur: ein Bogen vom Blatt zum Heck
        const sp = clamp((t - 0.96) / 0.16, 0, 1); if (sp > 0 && ende > 0.9) { const h = Z.raus([-392, 20]), q0 = [330, -30], q1 = [84, -34], n = 24, zg = () => { c.beginPath(); for (let k = 0; k <= n * sp; k++) { const u = k / n, v = 1 - u; (k ? c.lineTo : c.moveTo).call(c, v * v * q0[0] + 2 * v * u * q1[0] + u * u * h[0], v * v * q0[1] + 2 * v * u * q1[1] + u * u * h[1]); } }; c.save(); c.setLineDash([20, 19]); zg(); strich(c, 17, INK); zg(); strich(c, 9, "#fff"); c.restore(); }
        const karte = (q, e, fl) => { const m = (u, v) => raum(u, v, q, f, e, fl); m.ziel = fl ? Z.fluegel(q) : Z.kiel(q); return m; }, vAuf = u => KIEL * (LG - u) / (2 * LG), gefaltet = E3 > 0, flach = (u, v) => [u, v, 0];
        const kiel = q => { flaeche(c, [[LG, 0], [-LG, 0], [-LG, q * KIEL]], karte(q, 0, false), o, q < 0 ? -0.5 * F : -0.42 * F, 0, true); };
        const fluegel = q => {
          const P = flaeche(c, [[LG, 0], [-LG, q * KIEL], [-LG, q * BR], [S2, q * BR]], karte(q, 0, true), o, q > 0 ? -0.16 * F : 0, 0);
          if (F > 0.2) for (const [z, b, g] of q > 0 ? [[0.3, 0, 0.9], [0.78, 1, 0.95]] : [[0.25, 0, 1], [0.76, 1, 1.05]]) bueschel(c, mix(P[1][0], P[2][0], z), mix(P[1][1], P[2][1], z) + 4, g * F, b, mix(-1.2, -1.45, H));
        };
        const ecke = q => {
          if (E3 >= 1) flaeche(c, [[LG, 0], [M2, q * vAuf(M2)], [S2, q * BR]], karte(q, 0, true), o, q > 0 ? -0.14 : 0, 0, true);
          else if (gefaltet) { flaeche(c, [[LG, 0], [S1, 0], [S1, q * BR * (Math.SQRT2 - 1)]], karte(q, 0, false), o, 0, 0, true); flaeche(c, [[LG, 0], [S1, q * BR], [S2, q * BR]], karte(q, 2, false), o, 0, 6, true); }
          else flaeche(c, [[LG, 0], [LG, q * BR], [S1, q * BR]], karte(q, 1, false), o, 0, 6);
        };
        const falt = (u, hoch) => { const p = raum(u, 0, 1, f, false, false), b = bild3([p[0], p[1], p[2] + hoch], o), z = Z.fluegel(-1)(u, -vAuf(u)); return [mix(b[0], z[0], M1), mix(b[1], z[1], M1)]; };
        const neig = (-0.33 + o.kipp) * M1, px0 = startX(s, i), gx0 = startX(s, 1 - i), weg = smooth(t / 0.26), rut = smooth((t - 0.54) / 0.18), sitzP = falt(-10, 0), sitzB = falt(-232, 10);
        // Ball rollt ins Feld und in die Falte; im Flug sitzt er angeschnallt als Passagier hinten
        const br = clamp(t / 0.3, 0, 1), bz = smooth((t - 0.5) / 0.18), bx = mix(mix(-30, 262, eo(br)), sitzB[0] + 8 * H, bz), by = mix(mix(-60, -92, br), sitzB[1] - mix(20, 32, H), bz) - Math.sin(bz * Math.PI) * 40;
        const ball = () => at(c, bx, by, neig, 1, () => { drawBall(c, s.skin, 0, 0, mix(30, 40, H), mix(br * 7, 7.4, bz)); });
        const gurt = () => { const gk = back((t - 0.98) / 0.1); if (gk > 0.02) at(c, bx, by, neig, 1, () => { const g = () => { c.beginPath(); c.moveTo(-44 * gk, 34); c.quadraticCurveTo(-34, -4, 0, 2); c.quadraticCurveTo(34, -4, 44 * gk, 34); }; g(); strich(c, 19, INK); g(); strich(c, 10, "#ff4f5e"); shape(c, box(-11, -8, 22, 20, 4), "#ffc83d", INK, 4.5); }); };
        const schuetze = () => {
          const x = mix(mix(px0, PXS, weg), sitzP[0], rut), y = mix(14 * weg, sitzP[1] + mix(4, 16, H), rut) - Math.sin(rut * Math.PI) * 120, br1 = back((t - 0.8) / 0.12), rP = mix(mix(r0, 56, weg), 72, H);
          at(c, x, y, neig * 0.6 + Math.sin(rut * Math.PI) * -0.25, 1, () => {
            if (br1 > 0.02) at(c, 0, -rP * 1.3, 0, 1, () => { c.save(); c.globalAlpha *= clamp(br1, 0, 1); schal(c, rP, t); c.restore(); });
            figur(c, s.ch, kP, rP, { dir: 1, mood: t > 0.6 ? "happy" : "", look: 0, t }); if (br1 > 0.02) at(c, -rP * 0.02, -rP * 1.86, -0.05, clamp(br1, 0.02, 1.3) * 0.9, () => brille(c, rP));
          });
        };
        if (F > 0) {   // weißer Rand hebt den Flieger von der Tribüne ab
          const F1 = [[LG, 0], [-LG, KIEL], [-LG, BR], [S2, BR]], F2 = F1.map(([u, v]) => [u, -v]), R = (m, l) => l.map(([u, v]) => ort(m, u, v, o));
          c.save(); c.globalAlpha *= F; for (const P of [R(karte(1, 0, true), F1), R(karte(-1, 0, true), F2), R(karte(-1, 0, false), [[LG, 0], [-LG, 0], [-LG, -KIEL]])]) { c.beginPath(); poly(P)(c); strich(c, 27, "#fff"); } c.restore();
        }
        if (F <= 0.02) {   // noch flach: Rasenblatt liegt auf dem Rechenblock
          const e = gefaltet ? S2 : S1, oo = { ...o, g: o.g * rein }; flaeche(c, [[-LG, -BR], [e, -BR], [LG, 0], [e, BR], [-LG, BR]], flach, oo, 0, 10); ecke(1);
          const kl = clamp((t - 0.1) / 0.16, 0, 1), L2 = (u0, v0, u1, v1) => { const p = bild3([u0, v0, 0], o), q = bild3([mix(u0, u1, kl), mix(v0, v1, kl), 0], o); c.save(); c.setLineDash([20, 16]); c.beginPath(); c.moveTo(...p); c.lineTo(...q); strich(c, 13, INK); strich(c, 7, "#fff36b"); c.restore(); };
          if (kl > 0) { L2(LG, 0, -LG, 0); L2(LG, 0, S2, BR); L2(LG, 0, S2, -BR); }
          ecke(-1); ball(); schuetze();
        } else { fluegel(1); ecke(1); kiel(1); schuetze(); ball(); gurt(); kiel(-1); fluegel(-1); ecke(-1); }
        // Faltpfeile wie auf einer Bastelanleitung
        const pfeil = (x, y, k, w, g) => { if (g > 0.02) at(c, x, y, 0, g, () => { const z = () => { c.beginPath(); c.moveTo(...k[0]); c.quadraticCurveTo(...k[1], ...k[2]); }; z(); strich(c, 24, INK); z(); strich(c, 13, "#ffe03b"); at(c, k[2][0], k[2][1], w, 1, () => shape(c, poly([[26, 0], [-8, -25], [-8, 25]]), "#ffe03b", INK, 6)); }); };
        const p1 = back((t - 0.2) / 0.1) * (1 - smooth((t - 0.48) / 0.05)), p2 = back((t - 0.62) / 0.07) * (1 - smooth((t - 0.86) / 0.05));
        for (const q of [1, -1]) { const e = bild3([LG - 150, q * (BR - 10), 0], o); pfeil(e[0], e[1], q > 0 ? [[58, -34], [16, -40], [-12, 26]] : [[58, 34], [16, 42], [-12, -22]], q > 0 ? 1.9 : -1.9, p1 * 0.95); }
        if (p2 > 0) { const w = Z.fluegel(-1)(-LG + 90, -BR); pfeil(w[0], w[1], [[-10, -92], [66, -78], [58, -8]], 1.75, p2); }
        // Gegnerin: weicht an den Rand aus, tritt dann aufs leere Blatt und hält ihren missratenen Falter
        const g2 = smooth((t - 0.86) / 0.18), gx = mix(gx0, mix(GXS, 790, g2), weg * ende), gy = 14 * weg * ende - Math.sin(g2 * Math.PI) * 44 - (weg < 1 ? Math.sin(weg * Math.PI) * 50 : 0), rG = mix(r0, 62, weg * ende);
        at(c, gx, gy, 0, 1, () => figur(c, s.gegner, kG, rG, { dir: -1, mood: t > 0.86 ? "sad" : "", look: t > 0.86 ? 2.45 : Math.PI, t }));
        const mz = back((t - 0.98) / 0.14) * ende; if (mz > 0.02) at(c, gx - 124, gy - 22 + (ruhig ? 0 : Math.sin(t * 10) * 3), 0.16, mz * 0.96, () => { mini(c); hand(c, 6, 14, 17); });
      });
    },
  },
};
