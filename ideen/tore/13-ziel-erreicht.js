// Ziel erreicht: Das Feld wird zur Faltkarte. Der Ball fährt schnurgerade ans Ziel, den Gegner schickt die Karte rund um denselben Baum.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, inside, lin, mix, poly, rohr, schatten, shape, smooth, strich } = K;
const L = 5, PAP = "#fff3d3", PAPD = "#eed9a6", GRUEN = "#c4e2a4", GRUEND = "#9fcd83", WAS = "#c3e6f2", WASD = "#93cbe0", ROT = "#ff3b3f", ROTD = "#c71f35", ROTL = "#ff8d85", ORA = "#ff8a1c";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x - dir * r * 0.18, y - r * 0.16, r * 0.4, dir, col, rot, 0);
const hand = (c, x, y, r = 14) => shape(c, ell(x, y, r, r * 0.92), "#fff", INK, 4);

// ---------- Karte: x längs, z 0 vorn bis 1 hinten; Knicke heben das Papier an ----------
const X0 = -30, BR = 164, N = 7, MX = 540;
const knick = x => { const q = (((x - X0) / BR) % 2 + 2) % 2; return -20 * (q < 1 ? q : 2 - q); };
const punkt = (x, z, k = 1) => [X0 + (MX + (x - MX) * (1 - 0.15 * z) - X0) * k, mix(66, -284, z) + knick(x) * (1 + 1.6 * (1 - k))];
const zug = (pts, k, zu) => c => { let n = 0; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 8; j++) { const q = j / 8, p = punkt(mix(pts[i][0], pts[i + 1][0], q), mix(pts[i][1], pts[i + 1][1], q), k); if (n++) c.lineTo(...p); else c.moveTo(...p); } const e = punkt(...pts[pts.length - 1], k); c.lineTo(...e); if (zu) c.closePath(); };
const kreis = (x, z, rx, rz, w = 0) => { const p = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU, r = 1 + w * Math.sin(a * 3 + x); p.push([x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r]); } return p; };
function karte(c, k) {
  const rand0 = zug([[X0, 0], [X0 + BR * N, 0], [X0 + BR * N, 1], [X0, 1]], k, true);
  // rand mit genauen Knickpunkten
  const umriss = q => { for (let i = 0; i <= N; i++) q[i ? "lineTo" : "moveTo"](...punkt(X0 + i * BR, 0, k)); for (let i = N; i >= 0; i--) q.lineTo(...punkt(X0 + i * BR, 1, k)); q.closePath(); };
  c.save(); c.translate(0, 13); shape(c, umriss, "rgba(0,20,30,.35)", null); c.restore();
  shape(c, umriss, "#cdb581", INK, L); c.save(); c.translate(0, -7);
  form(c, umriss, PAP, () => {
    const fl = (p, col, line) => shape(c, zug(p, k, true), col, line || null, 3);
    fl(kreis(120, 0.72, 190, 0.2, 0.12), GRUEN); fl(kreis(480, 0.9, 170, 0.2, 0.1), GRUEN); fl(kreis(960, 0.82, 190, 0.24, 0.1), GRUEN); fl(kreis(420, 0.08, 150, 0.12, 0.1), GRUEN); fl(kreis(1010, 0.1, 130, 0.16, 0.1), GRUEN); fl(kreis(935, 0.85, 80, 0.1, 0.15), GRUEND); fl(kreis(90, 0.78, 90, 0.09, 0.15), GRUEND);
    // Flüsschen
    c.beginPath(); zug([[330, 1.05], [360, 0.8], [330, 0.62], [400, 0.5], [382, 0.3], [330, 0.14], [345, -0.1]], k)(c); strich(c, 30, WASD); strich(c, 23, WAS);
    // Straßen
    const str = (p, w) => { c.beginPath(); zug(p, k)(c); strich(c, w + 6, "#c9ad74"); strich(c, w, "#fffdf4"); };
    str([[-30, 0.5], [120, 0.56], [300, 0.7], [560, 0.72], [800, 0.86], [1120, 0.7]], 9); str([[560, 0.72], [520, 0.4], [560, 0.1], [545, -0.05]], 9); str([[120, 0.56], [100, 0.3], [40, 0.1], [50, -0.05]], 7); str([[800, 0.86], [820, 1.05]], 7);
    // Knicke: abwechselnd Licht und Schatten
    for (let i = 0; i < N; i++) { const a = punkt(X0 + i * BR, 0, k), b = punkt(X0 + (i + 1) * BR, 0, k), d = punkt(X0 + (i + 1) * BR, 1, k), e = punkt(X0 + i * BR, 1, k); c.fillStyle = i % 2 ? `rgba(120,80,20,${0.17 + 0.25 * (1 - k)})` : "rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.fill(); if (i) { c.beginPath(); c.moveTo(...a); c.lineTo(...e); strich(c, 3, i % 2 ? "rgba(255,255,255,.8)" : "rgba(120,80,20,.4)"); } }
    // Rahmen
    c.beginPath(); zug([[X0 + 14, 0.045], [X0 + BR * N - 14, 0.045], [X0 + BR * N - 14, 0.955], [X0 + 14, 0.955]], k, true)(c); strich(c, 3, "#d58c4a");
  }, L); c.restore();
}
function baum(c, x, z, g, k) { const [a, b] = punkt(x, z, k); if (k < 0.4) return; at(c, a, b - 7, 0, g * smooth((k - 0.4) / 0.6), () => { fleck(c, 6, 2, 22, 7, "rgba(60,50,10,.25)"); shape(c, box(-5, -18, 10, 20, 3), "#a9683a", INK, 4); form(c, ell(0, -40, 23, 27), "#4fb05a", () => { fleck(c, 6, -24, 26, 15, "#2f8a49"); fleck(c, -7, -52, 10, 7, "#96dc83", -0.4); }, 4); }); }
function haus(c, x, z, g, k, col) { const [a, b] = punkt(x, z, k); if (k < 0.4) return; at(c, a, b - 7, 0, g * smooth((k - 0.4) / 0.6), () => { shape(c, box(-19, -26, 38, 27, 2), "#fffaf0", INK, 4); shape(c, poly([[-26, -24], [0, -48], [26, -24]]), col, INK, 4); shape(c, box(-6, -16, 12, 17, 2), "#7d5230", INK, 3); }); }
function windrose(c, k) { const [a, b] = punkt(1035, 0.2, k); at(c, a, b, 0, 1, () => { shape(c, ell(0, 0, 40), "#fff9e6", INK, 4); for (let i = 0; i < 4; i++) at(c, 0, 0, i * TAU / 4, 1, () => { shape(c, poly([[0, -34], [9, -8], [0, 0], [-9, -8]]), i ? "#8fa3c4" : ROT, INK, 3); }); }, 0.6); }

// ---------- Irrweg: eine einzige große Kreisbahn um einen Baum; hinter dem Gegner bleibt eine Lücke ----------
const CX = 752, CY = -118, RX = 262, FL = 0.45, START = 0.3;
const amWeg = w => [CX + Math.cos(w * Math.PI) * RX, CY + Math.sin(w * Math.PI) * RX * FL];
const bogen = (von, bis) => c => { const n = Math.max(2, Math.ceil((bis - von) * 40)); for (let i = 0; i <= n; i++) c[i ? "lineTo" : "moveTo"](...amWeg(mix(von, bis, i / n))); };
function route(c, von, bis, col) {
  if (bis - von < 0.04) return;
  rohr(c, bogen(von, bis), 24, col); c.save(); c.translate(0, -5); c.beginPath(); bogen(von, bis)(c); strich(c, 5, "rgba(255,255,255,.6)"); c.restore();
  // zwei große Pfeile, einer vorn, einer hinten
  for (const w0 of [0.78, 1.63]) { const k = back((bis - w0 - 0.08) / 0.12); if (k <= 0) continue; const [x, y] = amWeg(w0), [u, v] = amWeg(w0 + 0.03); at(c, x, y, Math.atan2(v - y, u - x), 1.5 * k, () => shape(c, poly([[-24, -26], [30, 0], [-24, 26], [-11, 0]]), "#fff", INK, 4)); }
}
// Weg des Schützen: kurz und gerade
const VON = [448, -52], NACH = [205, -52], BL = q => [mix(VON[0], NACH[0], q), VON[1] - Math.sin(q * Math.PI) * 14];

function marke(c, s, t, wackel) {
  const pfad = q => { q.moveTo(0, 0); q.bezierCurveTo(-22, -78, -108, -146, -108, -240); q.bezierCurveTo(-108, -302, -58, -346, 0, -346); q.bezierCurveTo(58, -346, 108, -302, 108, -240); q.bezierCurveTo(108, -146, 22, -78, 0, 0); q.closePath(); };
  form(c, pfad, ROT, () => {
    shape(c, q => { q.moveTo(0, 6); q.bezierCurveTo(30, -90, 60, -140, 66, -240); q.bezierCurveTo(68, -300, 40, -340, 0, -352); q.lineTo(130, -352); q.lineTo(130, 6); q.closePath(); }, ROTD, null);
    c.beginPath(); c.arc(0, -240, 93, Math.PI * 1.04, Math.PI * 1.42); strich(c, 13, ROTL);
  }, 7);
  // Fenster mit dem Schützen
  const F = ell(0, -238, 77); shape(c, F, lin(c, -315, -160, [[0, "#fffdf0"], [1, "#bfe4ff"]]), null);
  inside(c, F, () => { c.fillStyle = "#ffe27a"; for (let i = 0; i < 12; i += 2) { const w = i / 12 * TAU + 0.2; c.beginPath(); c.moveTo(0, -238); c.arc(0, -238, 120, w, w + TAU / 12); c.fill(); } });
  shape(c, F, null, INK, 6);
  at(c, 0, -236, -wackel * 0.7, 1, () => { drawHead(c, s.ch, 0, 0, 57, { dir: 1, mood: "happy", t }); });
  // ein Arm jubelt, der andere hält den Ball groß vor den roten Nadelkörper
  const ju = Math.sin(t * 16) * 7;
  rohr(c, q => { q.moveTo(-66, -204); q.quadraticCurveTo(-134, -214, -122 + ju, -290); }, 13, s.col); hand(c, -122 + ju, -304, 18);
  at(c, 0, -112, -wackel, 1, () => { drawBall(c, s.skin, 0, 0, 39, 0.4); });
  rohr(c, q => { q.moveTo(66, -200); q.quadraticCurveTo(104, -146, 46, -108); }, 13, s.col); hand(c, 40, -104, 18);
}
function fahne(c, t, k) {
  if (k < 0.02) return; at(c, 338, -92, 0.05, k, () => {
    fleck(c, 8, 2, 24, 7, "rgba(60,50,10,.3)"); rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -176); }, 8, "#f4f0e2");
    const w = (u, v) => [u * 108, -172 + v * 70 + Math.sin(u * 5 - t * 11) * 9 * u], U = 5, V = 3; c.save(); const um = q => { for (let i = 0; i <= 10; i++) q[i ? "lineTo" : "moveTo"](...w(i / 10, 0)); for (let i = 10; i >= 0; i--) q.lineTo(...w(i / 10, 1)); q.closePath(); };
    form(c, um, "#fff", () => { for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) if ((i + j) % 2 === 0) { c.fillStyle = INK; c.beginPath(); c.moveTo(...w(i / U, j / V)); c.lineTo(...w((i + 1) / U, j / V)); c.lineTo(...w((i + 1) / U, (j + 1) / V)); c.lineTo(...w(i / U, (j + 1) / V)); c.fill(); } }, 5); c.restore(); shape(c, ell(0, -180, 9), COL.gold, INK, 4);
  });
}
function kroete(c, t) { // Schildkröte mit Rucksack, läuft nach +x
  const g = Math.sin(t * 26) * 0.35;
  shape(c, poly([[-46, -20], [-66, -10], [-44, -8]]), "#a6dc7a", INK, 4.5);
  for (const [x, f] of [[-28, 1], [20, -1]]) at(c, x, -14, g * f, 1, () => form(c, box(-9, -4, 18, 20, 7), "#a6dc7a", null, 4.5));
  form(c, q => { q.moveTo(26, -14); q.quadraticCurveTo(44, -18, 42, -46); q.bezierCurveTo(42, -74, 82, -74, 82, -48); q.bezierCurveTo(82, -28, 62, -30, 56, -14); q.quadraticCurveTo(46, 0, 26, -4); q.closePath(); }, "#a6dc7a", () => fleck(c, 60, -62, 14, 6, "#d6f5b0"), L);
  shape(c, ell(66, -50, 7.5, 9), "#fff", INK, 3); shape(c, ell(68, -49, 3.5, 5), INK, null); c.beginPath(); c.arc(68, -39, 8, 0.2, 1.8); strich(c, 3.5, INK);
  form(c, q => { q.moveTo(-50, -10); q.bezierCurveTo(-52, -74, 34, -78, 38, -10); q.closePath(); }, "#e8a13a", () => { c.fillStyle = "#b8701c"; c.fillRect(-60, -24, 110, 20); for (const x of [-32, -5, 22]) shape(c, ell(x, -38, 10, 11), "#c97f22", null); fleck(c, -14, -58, 20, 5, "#ffd68a", -0.1); }, L);
  form(c, box(-46, -98, 46, 44, 11), ROT, () => { c.fillStyle = ROTD; c.fillRect(-46, -68, 46, 16); c.fillStyle = ROTL; c.fillRect(-40, -94, 12, 6); }, L); shape(c, box(-35, -80, 24, 16, 5), "#ffd84a", INK, 3.5); form(c, box(-50, -112, 54, 17, 8), "#fff3d3", () => { c.fillStyle = PAPD; c.fillRect(-50, -102, 54, 8); }, L);
}
function zettel(c, dreh, col) { // Faltkarte mit einem einzigen großen Kreispfeil
  form(c, poly([[-60, -50], [-20, -56], [20, -48], [60, -56], [60, 46], [20, 54], [-20, 46], [-60, 52]]), "#fffdf4", () => { c.fillStyle = "rgba(130,90,30,.16)"; c.fillRect(-20, -60, 40, 120); }, L);
  at(c, 0, -1, dreh, 1, () => { const bo = q => q.arc(0, 0, 27, 0.55, TAU - 0.55); c.beginPath(); bo(c); strich(c, 21, INK); c.beginPath(); bo(c); strich(c, 12, col); at(c, 27 * Math.cos(TAU - 0.4), 27 * Math.sin(TAU - 0.4), 1.4, 1, () => shape(c, poly([[-9, -21], [23, 0], [-9, 21]]), col, INK, 4.5)); });
}

export default {
  name: "Ziel erreicht", satz: "Der Ball ist am Ziel. Den Gegner schickt die Karte immer noch im Kreis.",
  momente: [0.3, 0.72, 1.24],
  szene: {
    dur: K.ENDE, still: 1.24, hoch: 400, ball: true, react: { opp: "gaWeg", me: "gaWeg" }, reaktionen: { gaWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(6); },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), X = ort(s, 1 - s.i), col2 = [COL.p1, COL.p2][1 - s.i], kA = Math.min(eo(t / 0.27), mix(0.62, 1, aus(s, 0.18))), fall = clamp((t - 0.52) / 0.28, 0, 1), sitzt = t >= 0.8, weg = 1, ende = Math.max(0.001, aus(s, 0.18));
      K.einmal(s, "stich", 0.8, () => { a.shake(22); K.staub(s, a, 205, 120, 16, "rgba(255,240,205,.85)"); });
      feld(c, s, () => {
        const gr = 1 + 0.2 * smooth((t - 0.98) / 0.2); c.scale(gr, gr); if (gr > 1) c.translate(0, -8 * (gr - 1) * 5);
        // Zum Schluss faltet sich die Karte zusammen, nur die Nadel bleibt noch stecken
        c.save(); c.translate(205 * (1 - ende), -40 * (1 - ende)); c.scale(ende, ende);
        if (kA > 0.01) karte(c, kA);
        baum(c, 40, 0.9, 0.9, kA); baum(c, 112, 0.84, 1.05, kA);   haus(c, 1062, 0.8, 1, kA, "#ffc23c");
        windrose(c, kA);
        // Weg des Balls in der Farbe des Schützen: wächst hinter dem Ball her
        const bl = smooth((t - 0.34) / 0.24), bu = mix(0.8 * smooth((t - 0.1) / 0.14), 1, bl);
        if (t > 0.12) { const z = q => { for (let i = 0; i <= 12; i++) q[i ? "lineTo" : "moveTo"](...BL(i / 12 * bu)); }; rohr(c, z, 22, s.col); c.save(); c.translate(0, -4); c.beginPath(); z(c); strich(c, 4, "rgba(255,255,255,.6)"); c.restore(); shape(c, ell(VON[0], VON[1], 21, 13), "#fff", INK, L); shape(c, ell(VON[0], VON[1], 11, 7), s.col, null); }
        // Irrweg des Gegners: der Baum in der Mitte, die Bahn drumherum
        const n = smooth((t - 0.34) / 0.62), wl = START + 2 * n + 0.1 * Math.max(0, t - 0.96);
        route(c, n < 1 ? START + 0.12 : wl - 2 + 0.17, wl - (n < 1 ? 0.14 : 0.13), col2);
        { const k = smooth((t - 0.2) / 0.15); if (k > 0) { fleck(c, ...punkt(CX, (66 - CY) / 350), 88 * k, 34 * k, GRUEND); baum(c, CX, (66 - CY) / 350, 1.6, kA); } }
        // Schatten der Marke wird kleiner und dunkler
        const da = smooth((t - 0.42) / 0.12) * weg; if (da > 0) fleck(c, 205 + (sitzt ? 26 : 0), -50, sitzt ? 78 : mix(170, 60, fall), sitzt ? 17 : mix(42, 16, fall), `rgba(50,30,10,${(0.16 + 0.24 * fall) * da})`);
        fahne(c, t, back((t - 0.84) / 0.16) * weg);
        // Ball als Pfeil auf der Linie
        if (!sitzt) { const [bx, by] = BL(t < 0.34 ? 0.8 : bu), an = smooth((t - 0.2) / 0.1), r = clamp(t / 0.3, 0, 1), x = mix(-55, bx, eo(r)), y = mix(-150, by, r) - Math.sin(r * Math.PI) * 90 - 14;
          if (an > 0) at(c, x, y, 0, an, () => { form(c, poly([[-92, 0], [30, -54], [12, 0], [30, 54]]), s.col, () => { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-90, -50, 140, 34); }, 5); if (bl > 0.02 && bl < 0.98) { c.beginPath(); for (const v of [-26, 0, 26]) { c.moveTo(48, v); c.lineTo(110 - Math.abs(v), v); } strich(c, 6, "#fff"); } }, an * 0.75);
          drawBall(c, s.skin, x, y - 4, 25, -t * 14); }
        // Schütze springt hoch und kommt mit der Marke zurück
        const h = clamp((t - 0.3) / 0.24, 0, 1); if (h < 1) { schatten(c, S, 46 * (1 - h), 0.3, 3); at(c, mix(S, 205, h * h), -820 * h * h + (t < 0.3 ? 8 * smooth((t - 0.18) / 0.1) : 0), 0, 1, () => { drawHead(c, s.ch, 0, -54, 54, { dir: 1, mood: "happy", t }); schuh(c, 0, 0, 54, s.col); }); }
        // Schildkröte wandert drüben auf derselben Bahn, immer genau gegenüber
        const kz = back((t - 0.78) / 0.14); if (kz > 0) { const [kx, ky] = amWeg(mix(1.02, 1.29, eo((t - 0.78) / 0.5)) + 0.1 * Math.max(0, t - 1.24)); fleck(c, kx, ky + 6, 62, 11, "rgba(50,30,10,.35)"); at(c, kx, ky - Math.abs(Math.sin(t * 13)) * 4, 0, 1.08 * kz, () => kroete(c, t)); }
        // Gegner läuft die Kreisbahn ab, kommt wieder vorn an und trabt weiter
        const rum = n >= 1, [wx, wy] = amWeg(wl), rl = t < 0.34 || amWeg(wl + 0.01)[0] < wx ? -1 : 1;
        const da2 = smooth((t - 0.12) / 0.2), gx = mix(X, wx, da2), gy = mix(0, wy, da2), g = mix(1, 1.12 + (gy + 104) * 0.0014, da2), hop = t > 0.34 ? -Math.abs(Math.sin(t * (rum ? 13 : 34))) * (rum ? 7 : 15) : 0;
        fleck(c, gx, gy + 12, 52 * g, 11 * g, "rgba(50,30,10,.35)");
        at(c, gx, gy + hop, rum ? -0.04 : 0.12 * rl, g, () => {
          drawHead(c, s.gegner, 0, -58, 54, { dir: rl, mood: t > 0.34 && !rum ? "" : "sad", look: rum ? Math.PI - 0.5 : undefined, t }); schuh(c, 0, 9, 50, col2, rl, t > 0.34 ? Math.sin(t * (rum ? 13 : 34)) * (rum ? 0.15 : 0.4) : 0);
          const z = back((t - 0.42) / 0.12); if (z > 0) at(c, 116 * rl, -26, 0.08 * rl, z * 0.74, () => { zettel(c, t * 5, col2); hand(c, -60 * rl, 14, 19); hand(c, 60 * rl, 14, 19); });
          if (rum) for (const [x, y] of [[62, -100], [76, -70]]) shape(c, q => { q.moveTo(x, y - 14); q.quadraticCurveTo(x + 11, y + 4, x, y + 7); q.quadraticCurveTo(x - 11, y + 4, x, y - 14); }, "#9be4ff", INK, 3.5);
        });
        c.restore();
        const rein = smooth((s.dur - t) / 0.07); c.translate(205, -44); c.scale(Math.max(0.001, rein), Math.max(0.001, rein)); c.translate(-205, 44);
        // Marke
        if (t > 0.52 && weg > 0) { const w = sitzt ? Math.sin((t - 0.8) * 26) * 0.13 * Math.exp(-(t - 0.8) * 7) : 0, q = sitzt ? 1 - 0.12 * Math.sin(clamp((t - 0.8) / 0.12, 0, 1) * Math.PI) : 1.08;
          // kommt schräg von der Torseite, klein und weit weg, und wird beim Fallen groß: der Schriftzug bleibt frei
          const kl = sitzt ? 1 : mix(0.5, 0.92, fall ** 1.5), nx = sitzt ? 205 : mix(-90, 205, fall ** 4), ny = sitzt ? -46 : -46 - 520 * (1 - fall ** 1.7);
          if (!sitzt) { c.beginPath(); for (const u of [-70, 0, 70]) { c.moveTo(nx - 10 + u * kl, ny - 372 * kl); c.lineTo(nx - 40 + u * kl, ny - (u ? 430 : 470) * kl); } strich(c, 8, "#fff"); }
          at(c, nx, ny, sitzt ? w : 0.16 * (1 - fall), weg * (2 - q) * kl, () => marke(c, s, t, w), weg * q * kl);
          if (sitzt) { const o = back((t - 0.8) / 0.1) * weg; at(c, 205, -44, 0, o, () => { for (const [x, y, r] of [[-44, -4, -0.5], [-22, 8, -0.2], [20, 9, 0.25], [44, -3, 0.6]]) at(c, x, y, r, 1, () => shape(c, poly([[-13, 5], [0, -19], [13, 5]]), "#fffaf0", INK, 4)); }); } }
      });
    },
  },
};
