// Dino C „Das ist kein Ei!“: Eine riesige Triceratops-Mama plumpst auf den Ball, brütet schaukelnd und steht auf:
// der Ball bekommt Risse, heraus schlüpft ein Baby in Teamfarbe mit dem halben Ball als Mütze.
import { ENDE, GOAL_W, INK, TAU, W, L, at, back, blit, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, rand, shade, shape, smooth, staub, strich, welt } from "../kit.js";

const HAUT = "#f0568f", HELL = "#ff8fb6", DUNKEL = "#b8326c", TIEF = "#8c2456", BAUCH = "#ffd7b8", HORN = "#fff0cf", KRAGEN = "#ffc53d";
const PLUMPS = 0.16, SCHAUKEL = [0.34, 0.5], AUF = 0.64, SCHLUPF = 0.86, FORT = 1.36, R = 58;
const ZACK = [[-74, -4], [-50, -16], [-34, 6], [-14, -14], [6, 8], [26, -13], [46, 7], [74, -6]];

/** Kopf von vorn: Nackenschild mit Zacken, zwei Hörner, Schnabel. klein = Baby (runder, große Augen) */
function schild(k, rx, ry, col, rand0) {
  for (let i = 0; i < 11; i++) { const w = Math.PI * (0.92 + 1.16 * i / 10); shape(k, ell(Math.cos(w) * rx, Math.sin(w) * ry, rx * 0.15), HORN, INK, L); }
  shape(k, ell(0, 0, rx, ry), col, INK, L + 1); shape(k, ell(0, 4, rx * 0.8, ry * 0.79), rand0, INK, 4);
}
const mamaKopf = () => layer("dinoC-kopf", -190, -175, 190, 135, k => {
  schild(k, 160, 134, HAUT, KRAGEN);
  inside(k, ell(0, 4, 126, 104), () => { k.fillStyle = "#ff8a3c"; for (let i = 0; i < 7; i++) { const w = Math.PI * (1.02 + 0.96 * i / 6); k.beginPath(); k.ellipse(Math.cos(w) * 104, Math.sin(w) * 84, 15, 23, w + Math.PI / 2, 0, TAU); k.fill(); } });
  for (const f of [-1, 1]) { shape(k, q => { q.moveTo(f * 26, -44); q.quadraticCurveTo(f * 52, -96, f * 104, -146); q.quadraticCurveTo(f * 104, -74, f * 72, -26); q.closePath(); }, HORN, INK, L + 1); k.beginPath(); k.moveTo(f * 52, -72); k.quadraticCurveTo(f * 66, -62, f * 80, -62); strich(k, 4, "#d9b276"); }
  const g = q => { q.moveTo(-78, -30); q.bezierCurveTo(-60, -76, 60, -76, 78, -30); q.bezierCurveTo(98, 20, 62, 62, 44, 84); q.quadraticCurveTo(0, 124, -44, 84); q.bezierCurveTo(-62, 62, -98, 20, -78, -30); q.closePath(); };
  shape(k, g, HAUT, INK, L + 1); inside(k, g, () => { k.fillStyle = HELL; k.beginPath(); k.ellipse(0, -58, 50, 18, 0, 0, TAU); k.fill(); k.fillStyle = DUNKEL; k.beginPath(); k.ellipse(0, 112, 90, 44, 0, 0, TAU); k.fill(); k.fillStyle = "#ffb0a0"; for (const f of [-1, 1]) { k.beginPath(); k.ellipse(f * 62, 36, 17, 11, 0, 0, TAU); k.fill(); } });
  shape(k, g, null, INK, L + 1);
  shape(k, q => { q.moveTo(-22, 26); q.quadraticCurveTo(-8, 4, 0, -24); q.quadraticCurveTo(8, 4, 22, 26); q.quadraticCurveTo(0, 38, -22, 26); }, HORN, INK, L);
  for (const f of [-1, 1]) shape(k, ell(f * 17, 48, 5, 4), INK, null);
});

const DINO = {
  dur: ENDE, still: 1.05, hoch: 372, ball: true,
  start(s, a) { s.X = frei(s, [300, 250, 200, 400, 560, 820], 190); const tor = s.dir > 0 ? GOAL_W : W - GOAL_W, na = s.pos.map(q => (q - tor) * s.dir / s.ende).reduce((m, q) => (Math.abs(q - s.X) < Math.abs(m - s.X) ? q : m)); s.q = na > s.X ? -1 : 1; a.shake(6); },
  lage(s) {
    const t = s.t, fall = clamp(t / PLUMPS, 0, 1) ** 2, steht = back((t - AUF) / 0.17), fort = clamp((t - FORT) / (ENDE - FORT), 0, 1); let rot = 0, platt = 0;
    SCHAUKEL.forEach((tt, k) => { const q = clamp((t - tt + 0.13) / 0.26, 0, 1); rot += (k ? -1 : 1) * 0.12 * Math.sin(Math.PI * q); });
    for (const tt of [PLUMPS, ...SCHAUKEL]) if (t > tt) platt = Math.max(0, 1 - (t - tt) / 0.15);
    const hops = fort > 0 ? -1000 * fort ** 1.8 + 46 * Math.sin(Math.min(1, fort * 3) * Math.PI) : 0;
    return { y: -520 * (1 - fall) + hops, steht: t > AUF ? steht : 0, rot, platt, fort };
  },
  back(c, s, a) {
    const t = s.t, p = DINO.lage(s), X = s.X;
    einmal(s, "plumps", PLUMPS, () => { a.shake(30); staub(s, a, X, 210, 22, "rgba(255,240,220,.8)"); });
    SCHAUKEL.forEach((tt, k) => einmal(s, "sch" + k, tt, () => { a.shake(14); staub(s, a, X + (k ? -140 : 140), 60, 7, "rgba(255,240,220,.8)"); }));
    feld(c, s, () => {
      shape(c, ell(X, 6, 230 * clamp(1 + p.y / 600, 0, 1), 20), "rgba(8,20,30,.35)", null);
      for (const tt of [PLUMPS, ...SCHAUKEL]) { const q = (t - tt) / 0.36; if (q > 0 && q < 1) { c.globalAlpha *= 1 - q; c.beginPath(); c.ellipse(X, 8, 170 + 260 * eo(q), 18 + 34 * eo(q), 0, 0, TAU); strich(c, 11 * (1 - q) + 3, "#fff3d6"); c.globalAlpha = s.deck; } }
      if (t < PLUMPS) DINO.ei(c, s, X, 1, 0);
      at(c, X, p.y, p.rot, 1 + 0.09 * p.platt, () => {
        const h = 62 * p.steht;
        // Schwanz und Hinterbeine
        shape(c, q => { q.moveTo(110, -70 - h); q.quadraticCurveTo(220, -20 - h, 262, -130 - h + Math.sin(t * 14) * 12); q.quadraticCurveTo(250, 30 - h, 100, -14 - h * 0.6); q.closePath(); }, DUNKEL, INK, L + 1);
        // Rumpf
        const rumpf = q => q.ellipse(0, -128 - h, 182, 128 - h * 0.1, 0, 0, TAU);
        if (h > 2) for (const f of [-1, 1]) shape(c, q => { q.moveTo(f * 62, -100 - h); q.lineTo(f * 68, 0); q.lineTo(f * 122, 0); q.lineTo(f * 130, -100 - h); }, TIEF, INK, L);
        shape(c, rumpf, HAUT, INK, L + 1); inside(c, rumpf, () => { c.fillStyle = DUNKEL; c.beginPath(); c.ellipse(0, -8 - h, 210, 60, 0, 0, TAU); c.fill(); c.fillStyle = BAUCH; c.beginPath(); c.ellipse(0, -36 - h, 104, 84, 0, 0, TAU); c.fill(); }); shape(c, rumpf, null, INK, L + 1);
        // Vorderfüße: beim Brüten seitlich ausgestreckt, beim Stehen Säulen
        for (const f of [-1, 1]) {
          const heb = Math.max(0, f * p.rot) * 0;
          shape(c, q => { q.moveTo(f * 112, -96 - h); q.quadraticCurveTo(f * 118, -50, f * 104, -8 - heb); q.quadraticCurveTo(f * 104, 4, f * 120, 4); q.lineTo(f * 188, 4); q.quadraticCurveTo(f * 206, -4, f * 194, -34); q.quadraticCurveTo(f * 184, -70, f * 182, -100 - h); q.closePath(); }, HAUT, INK, L + 1);
          shape(c, q => { for (const x of [124, 150, 176]) { q.moveTo(f * x - 13, 4); q.bezierCurveTo(f * x - 13, -24, f * x + 13, -24, f * x + 13, 4); q.closePath(); } }, HORN, INK, 4);
        }
        const kn = p.steht > 0.5 ? Math.sin(t * 9) * 0.03 : -p.rot * 0.5;
        const sieht = smooth((t - SCHLUPF) / 0.16) * s.q;   // Kopf weicht zur Seite, damit das Baby frei steht
        at(c, -44 * sieht, -190 - h * 0.86 + 10 * p.platt, kn + 0.13 * sieht, 1, () => {
          blit(c, mamaKopf());
          const froh = t > SCHLUPF + 0.03, zu = t > PLUMPS + 0.04 && t < AUF;
          for (const f of [-1, 1]) {
            if (froh) { c.beginPath(); c.arc(f * 44, -4, 17, Math.PI * 1.05, TAU * 0.975); strich(c, 8, INK); }
            else if (zu) { c.beginPath(); c.arc(f * 44, -14, 17, 0.1, Math.PI - 0.1); strich(c, 8, INK); }
            else { shape(c, ell(f * 44, -12, 20, 23), "#fff", INK, 4); shape(c, ell(f * 41, -3, 10, 12), INK, null); shape(c, ell(f * 41 + 4, -8, 4), "#fff", null); }
          }
          if (froh) shape(c, q => { q.moveTo(-34, 64); q.quadraticCurveTo(0, 76, 34, 64); q.quadraticCurveTo(22, 100, 0, 100); q.quadraticCurveTo(-22, 100, -34, 64); }, "#8c1f45", INK, L);
          else { c.beginPath(); c.moveTo(-30, 66); c.quadraticCurveTo(0, 84, 30, 66); strich(c, 6, INK); }
        });
      });
    });
  },
  /** Der Ball als Ei: gr Größe, riss 0..1 */
  ei(c, s, x, gr, riss) {
    const wack = riss > 0 ? Math.sin(s.t * 42) * 0.13 : 0;
    at(c, x, 0, wack, gr, () => {
      drawBall(c, s.skin, 0, -R, R, 0, s.deck, null, { t: s.t });
      if (riss > 0) inside(c, ell(0, -R, R), () => { const n = Math.ceil(riss * ZACK.length); c.beginPath(); ZACK.slice(0, n + 1).forEach(([u, v], k) => (k ? c.lineTo(u, v - R - 4) : c.moveTo(u, v - R - 4))); strich(c, 13, INK); strich(c, 6, "#ffe27a"); });
    });
  },
  front(c, s, a) {
    const t = s.t, p = DINO.lage(s), X = s.X; if (t < AUF - 0.01) return;
    const k = (t - SCHLUPF) / 0.2, col = s.col, dk = shade(col, -0.28), hell = shade(col, 0.3);
    einmal(s, "schlupf", SCHLUPF, () => { a.shake(12); for (let i = 0; i < a.n(18); i++) a.P({ type: "dot", ...welt(s, X, -70), vx: rand(-420, 420), vy: rand(-560, -80), g: 1100, life: rand(0.4, 0.7), size: rand(6, 13), col: i % 3 ? "#fff" : INK }); });
    feld(c, s, () => {
      if (k <= 0) { DINO.ei(c, s, X, 1 + 0.12 * smooth((t - AUF) / 0.2), clamp((t - 0.7) / 0.13, 0, 1)); return; }
      const auf = back(k), hx = p.fort * 60, hy = p.fort > 0 ? p.y : -Math.abs(Math.sin(Math.max(0, t - 1.06) * 13)) * 16 * (a.calm ? 0 : 1);
      const halb = (oben, dy, rot) => at(c, 0, dy, rot, 1.12, () => inside(c, q => { ZACK.forEach(([u, v], j) => (j ? q.lineTo(u, v) : q.moveTo(u, v))); q.lineTo(90, oben ? -90 : 90); q.lineTo(-90, oben ? -90 : 90); q.closePath(); }, () => drawBall(c, s.skin, 0, 0, R, 0, s.deck, null, { t })));
      const naht = () => { c.beginPath(); ZACK.slice(1, -1).forEach(([u, v], j) => (j ? c.lineTo(u * 1.12, v * 1.12) : c.moveTo(-60, -10))); c.lineTo(61, 0); strich(c, 6, INK); };
      at(c, X + hx + 74 * s.q * smooth(k), hy - 40 * Math.sin(Math.PI * clamp(k, 0, 1)), 0, 1.16, () => {
        const b = -52 - 66 * auf;
        at(c, 0, b, Math.sin(t * 12) * 0.05, 1, () => {
          // Nackenschild, Ärmchen, Gesicht
          for (const f of [-1, 1]) at(c, f * 50, 44, f * (-0.7 + Math.sin(t * 22) * 0.25), 1, () => shape(c, ell(f * 20, 0, 27, 14), col, INK, L));
          c.beginPath(); c.ellipse(0, -2, 100, 84, 0, 0, TAU); strich(c, 8, "#fff"); c.fillStyle = "#fff"; c.fill(); at(c, 0, 0, 0, 1, () => schild(c, 84, 68, "#ffe27a", hell));
          const g = q => q.ellipse(0, 12, 62, 55, 0, 0, TAU);
          shape(c, g, col, INK, L + 1); inside(c, g, () => { c.fillStyle = dk; c.beginPath(); c.ellipse(0, 72, 70, 24, 0, 0, TAU); c.fill(); }); shape(c, g, null, INK, L + 1);
          for (const f of [-1, 1]) { shape(c, ell(f * 27, 2, 18, 21), "#fff", INK, 4); shape(c, ell(f * 25, 4, 11, 14), INK, null); shape(c, ell(f * 25 + 4, -2, 5), "#fff", null); shape(c, ell(f * 45, 28, 9, 6), "#ff9ab0", null); }
          shape(c, q => { q.moveTo(-10, 22); q.quadraticCurveTo(0, 2, 10, 22); q.closePath(); }, HORN, INK, 4);
          shape(c, q => { q.moveTo(-20, 32); q.quadraticCurveTo(0, 38, 20, 32); q.quadraticCurveTo(12, 54, 0, 54); q.quadraticCurveTo(-12, 54, -20, 32); }, "#8c1f45", INK, 4);
          // halber Ball als Mütze: fliegt hoch und landet schief
          const f = clamp((t - SCHLUPF) / 0.22, 0, 1);
          at(c, 8 * f, -34 - 66 * Math.sin(Math.PI * f), 0.14 * f + (1 - f) * 0.5 * f * 6, 0.86, () => { halb(true, 0, 0); naht(); });
        });
        // untere Schale
        at(c, 0, -60, 0, 1, () => { halb(false, 0, 0); naht(); });
      });
    });
  },
  ton({ osc, noise }) {
    osc("sine", 420, 110, 0.16, 0.12, 0.01); osc("sine", 86, 26, 0.42, 0.72, PLUMPS); noise(0.24, 0.36, "lowpass", 220, 0.7, PLUMPS);
    SCHAUKEL.forEach(t => { osc("sine", 82, 34, 0.2, 0.42, t); });
    [0.7, 0.76, 0.81].forEach((t, k) => noise(0.035, 0.32, "highpass", 2400 + k * 500, 1, t));
    osc("square", 300, 900, 0.07, 0.14, SCHLUPF); osc("triangle", 880, 1480, 0.12, 0.2, SCHLUPF + 0.07); osc("triangle", 1100, 1760, 0.16, 0.2, SCHLUPF + 0.22);
  },
};
export default DINO;
