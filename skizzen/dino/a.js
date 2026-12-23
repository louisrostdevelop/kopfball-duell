// Dino A „Rex-Kopfball“: Der Torschütze reitet einen T-Rex vom Mittelkreis heran. Jeder Schritt lässt den Ball höher
// hüpfen, beim letzten Stampfer fliegt er hoch und der Rex köpft ihn ins Tor. Jubel mit viel zu kurzen Ärmchen.
import { ENDE, INK, TAU, L, at, auge, back, blit, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, rand, rohr, shape, smooth, star, staub, strich, welt } from "../kit.js";

const HAUT = "#ffc93c", HELL = "#ffe58a", DUNKEL = "#e2952a", BAUCH = "#fff3cf", STREIF = "#d9562b";
const TRITT = [0.14, 0.34, 0.54, 0.74], KOPF = 0.9, LOS = 1.36, X0 = 1060, ZIEL = 455;
const BUMM = [ZIEL - 338, -298];   // Ort des Kopfballs: vorn auf der Nase
const WEG = X0 - ZIEL, geht = t => WEG * smooth(clamp(t / 0.78, 0, 1) * 0.92 + 0.08 * clamp(t / 0.78, 0, 1));
/** Fuß: feste Auftritte, dazwischen ein hoher Bogen; Orte in Laufrichtung */
const fuss = (t, plan) => {
  let x = plan[0][1], y = 0;
  for (let k = 1; k < plan.length; k++) { const [tt, zx] = plan[k], q = clamp((t - tt + 0.18) / 0.18, 0, 1); if (q > 0) { x = mix(plan[k - 1][1], zx, smooth(q)); y = -95 * Math.sin(Math.PI * q ** 1.6); } }
  return [x, y];
};
const NAH = [[0, -90], [TRITT[0], geht(TRITT[0]) + 90], [TRITT[2], WEG - 62]], FERN = [[0, 30], [TRITT[1], geht(TRITT[1]) + 110], [TRITT[3], WEG + 74]];

function bein(c, hx, hy, fx, fy, col, dk) {
  const ax = fx - 14, ay = fy - 34, dx = ax - hx, dy = ay - hy, d = Math.min(166, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, 84 * 84 - d * d / 4)), n = Math.hypot(dx, dy) || 1;
  const kx = hx + dx / 2 + dy / n * h, ky = hy + dy / 2 - dx / n * h;
  const seg = (w, f) => { c.beginPath(); c.moveTo(kx, ky); c.lineTo(ax, ay); strich(c, w, f); };
  seg(54, INK);
  shape(c, q => { q.moveTo(fx - 42, fy); q.quadraticCurveTo(fx - 46, fy - 44, fx - 6, fy - 44); q.quadraticCurveTo(fx + 56, fy - 36, fx + 62, fy); q.closePath(); }, col, INK, L + 1);
  shape(c, q => { for (const x of [16, 38, 60]) { q.moveTo(fx + x - 10, fy); q.quadraticCurveTo(fx + x - 6, fy - 20, fx + x + 8, fy); } }, "#fff", INK, 3);
  seg(43, col);
  const w = Math.atan2(ky - hy, kx - hx);
  at(c, (hx + kx) / 2, (hy + ky) / 2, w, 1, () => { shape(c, ell(-4, 0, 80, 50), col, INK, L + 1); inside(c, ell(-4, 0, 77, 47), () => { c.fillStyle = dk; c.beginPath(); c.ellipse(0, w > 0.2 ? 0 : 38, 90, 22, 0, 0, TAU); c.fill(); }); });
  c.beginPath(); c.moveTo(kx - 4, ky + 4); c.lineTo(ax, ay); strich(c, 40, col);
}

const DINO = {
  dur: ENDE, still: 1.0, hoch: 372, ball: true, react: { opp: ["ko", 0.95] },
  start(s, a) { a.shake(8); },
  lage(s) {
    const t = s.t; let stoss = 0; for (const tt of TRITT) if (t > tt) stoss = Math.max(0, 1 - (t - tt) / 0.13);
    const duck = smooth((t - 0.7) / 0.1) * (1 - smooth((t - 0.83) / 0.07)), nick = smooth((t - 0.83) / 0.07) * (1 - smooth((t - 0.95) / 0.12)), jubel = smooth((t - 0.96) / 0.12), los = clamp((t - LOS) / (ENDE - LOS), 0, 1);
    return { d: geht(t) + 34 * nick + 1250 * los ** 1.7, y: stoss * 14 + duck * 24 - nick * 16, duck, nick, jubel, los };
  },
  ballOrt(s) {
    const t = s.t, bx = 120, ziel = BUMM;
    if (t < TRITT[3]) { let y = 0; TRITT.slice(0, 3).forEach((tt, k) => { const q = (t - tt) / 0.19; if (q > 0 && q < 1) y = -[60, 105, 165][k] * 4 * q * (1 - q); }); return [bx, y - 26, 0]; }
    if (t < KOPF) { const q = (t - TRITT[3]) / (KOPF - TRITT[3]); return [mix(bx, ziel[0], q), mix(-26, ziel[1], 1 - (1 - q) ** 2), 0]; }
    const q = clamp((t - KOPF) / 0.13, 0, 1); if (q < 1) return [mix(ziel[0], -84, q), mix(ziel[1], -110, q), q];
    const f = clamp((t - KOPF - 0.13) / 0.25, 0, 1); return [-84 + 14 * f, mix(-110, -26, f * f), 0];
  },
  back(c, s, a) {
    const t = s.t, p = DINO.lage(s);
    TRITT.forEach((tt, k) => einmal(s, "tritt" + k, tt, () => { a.shake(12 + k * 5); staub(s, a, X0 - geht(tt) - 80, 70, 8 + k * 3, "rgba(255,244,214,.75)"); }));
    einmal(s, "kopf", KOPF, () => a.shake(14)); einmal(s, "los", LOS, () => staub(s, a, ZIEL, 120, 14, "rgba(255,244,214,.75)"));
    feld(c, s, () => {
      // Bodenwellen: Ringe laufen vom Auftritt weg
      TRITT.forEach((tt, k) => { const q = (t - tt) / 0.32; if (q > 0 && q < 1) { c.globalAlpha *= 1 - q; c.beginPath(); c.ellipse(X0 - geht(tt) - 80, 6, 60 + (190 + k * 40) * eo(q), 14 + 26 * eo(q), 0, 0, TAU); strich(c, 9 * (1 - q) + 3, "#fff6d8"); c.globalAlpha = s.deck; } });
      at(c, X0 - p.d, 0, 0, 1, () => {
        c.scale(-1, 1);   // Rex zeichnet sich nach rechts blickend, läuft aber aufs Tor zu
        let n = fuss(t, NAH), f = fuss(t, FERN); n = [n[0] - p.d, n[1]]; f = [f[0] - p.d, f[1]];
        if (p.los > 0) { const w = p.los * 15; n = [-20 + 90 * Math.cos(w + 2), Math.min(0, -60 * Math.sin(w + 2))]; f = [20 + 90 * Math.cos(w + 5), Math.min(0, -60 * Math.sin(w + 5))]; }
        const y = p.y, neig = 0.05 * p.duck - 0.1 * p.jubel + 0.05 * p.nick + p.los * 0.1;
        shape(c, ell(0, 4, 190, 17), "rgba(8,30,30,.32)", null);
        bein(c, 30, -132 + y, f[0], f[1], DUNKEL, "#bd7420");
        at(c, 0, -140 + y, neig, 1, () => {
          const wed = Math.sin(t * 13) * 0.05;
          at(c, -60, -10, wed, 1, () => blit(c, layer("dinoA-schwanz", -330, -120, 70, 80, k => {
            const w = q => { q.moveTo(50, -72); q.bezierCurveTo(-60, -58, -180, -30, -310, -96); q.bezierCurveTo(-250, 20, -110, 62, 50, 66); q.closePath(); };
            shape(k, w, HAUT, INK, L + 1); inside(k, w, () => { k.fillStyle = DUNKEL; k.beginPath(); k.moveTo(-310, -96); k.bezierCurveTo(-230, -4, -90, 24, 60, 24); k.lineTo(60, 90); k.lineTo(-310, 90); k.fill(); k.fillStyle = STREIF; for (const x of [-50, -112, -172, -228]) { k.beginPath(); k.moveTo(x - 20, -110); k.lineTo(x + 20, -110); k.lineTo(x - 2, 4 - (x < -150 ? 22 : 0)); k.fill(); } }); shape(k, w, null, INK, L + 1);
          })));
          blit(c, layer("dinoA-rumpf", -120, -150, 190, 100, k => {
            const w = q => { q.moveTo(-100, -50); q.bezierCurveTo(-50, -104, 40, -84, 82, -140); q.lineTo(172, -96); q.bezierCurveTo(166, -10, 118, 70, 20, 76); q.bezierCurveTo(-60, 82, -118, 20, -100, -50); };
            shape(k, w, HAUT, INK, L + 1); inside(k, w, () => {
              k.fillStyle = BAUCH; k.beginPath(); k.moveTo(176, -110); k.bezierCurveTo(110, -20, 90, 30, -40, 60); k.lineTo(30, 110); k.lineTo(200, 60); k.fill();
              k.beginPath(); for (const [x, yy] of [[128, -38], [104, -2], [66, 28], [18, 48]]) { k.moveTo(x, yy); k.lineTo(x + 46, yy + 34); } strich(k, 4, "#e3bd7c");
              k.fillStyle = STREIF; for (const [x, yy] of [[-66, -86], [-14, -94]]) { k.beginPath(); k.moveTo(x - 20, yy); k.lineTo(x + 22, yy); k.lineTo(x + 2, yy + 78); k.fill(); }
            }); shape(k, w, null, INK, L + 1); k.beginPath(); k.moveTo(-102, -46); k.bezierCurveTo(-110, 10, -80, 40, -60, 54); strich(k, 16, HAUT);
          }));
          // Reiter: Decke in Teamfarbe, Kopf, Arme an den Zügeln, beim Jubel hoch
          shape(c, q => { q.moveTo(-40, -78); q.quadraticCurveTo(6, -92, 52, -96); q.lineTo(58, -36); q.quadraticCurveTo(10, -18, -34, -28); q.closePath(); }, s.col, INK, L);
          at(c, 6, -118 - 12 * Math.abs(Math.sin(p.jubel * t * 11)), p.los * 0.2, 1, () => {
            rohr(c, q => { const j = p.jubel; q.moveTo(-34, 14); q.lineTo(mix(-14, -96, j), mix(34, -40, j)); q.moveTo(34, 14); q.lineTo(mix(72, 78, j), mix(10, 2, j)); }, 13, "#fff"); if (p.jubel > 0.1) shape(c, ell(mix(-14, -98, p.jubel), mix(34, -46, p.jubel), 13), s.col, INK, L);
            drawHead(c, s.ch, 0, -18, 48, { dir: 1, mood: "happy", look: 0, t });
          });
          // Kopf
          const kr = 0.3 * p.duck - 0.34 * p.nick * (t < KOPF ? -0.4 : 1) - 0.2 * p.jubel, auf = 0.1 + 0.34 * p.jubel + 0.1 * p.duck;
          at(c, 128, -112, kr, 1.12, () => {
            at(c, -14, 14, auf, 1, () => { const m = q => { q.moveTo(-24, -8); q.lineTo(134, -2); q.quadraticCurveTo(156, 12, 134, 30); q.quadraticCurveTo(60, 56, 0, 44); q.quadraticCurveTo(-36, 30, -24, -8); }; shape(c, m, DUNKEL, INK, L + 1); shape(c, q => { q.moveTo(20, 4); q.quadraticCurveTo(70, -14, 120, 8); q.quadraticCurveTo(80, 28, 20, 4); }, "#ff6f83", INK, 3); });
            blit(c, layer("dinoA-kopf", -80, -100, 180, 60, k => {
              shape(k, q => { for (const x of [54, 78, 102, 126]) { q.moveTo(x - 10, 4); q.quadraticCurveTo(x, 36, x + 10, 4); } }, "#fff", INK, 4);
              const w = q => { q.moveTo(-46, 34); q.bezierCurveTo(-72, -36, -36, -88, 24, -84); q.quadraticCurveTo(62, -82, 82, -58); q.bezierCurveTo(130, -72, 166, -50, 162, -18); q.quadraticCurveTo(158, 10, 134, 10); q.lineTo(24, 14); q.quadraticCurveTo(-4, 42, -46, 34); q.closePath(); };
              shape(k, w, HAUT, INK, L + 1); inside(k, w, () => {
                k.fillStyle = HELL; k.beginPath(); k.ellipse(18, -84, 50, 16, 0, 0, TAU); k.ellipse(128, -62, 26, 10, 0, 0, TAU); k.fill();
                k.fillStyle = DUNKEL; k.beginPath(); k.moveTo(-60, 14); k.quadraticCurveTo(50, 14, 170, -10); k.lineTo(170, 40); k.lineTo(-60, 60); k.fill();
                k.fillStyle = STREIF; for (const x of [-42, -10]) { k.beginPath(); k.moveTo(x - 20, -92); k.lineTo(x + 14, -96); k.lineTo(x - 8, -40); k.fill(); }
              }); shape(k, w, null, INK, L + 1); shape(k, ell(138, -38, 7, 5), INK, null); shape(k, ell(4, -10, 13, 9), "#ff9a6b", null);
            }));
            if (p.jubel > 0.4) { c.beginPath(); c.arc(38, -38, 19, Math.PI * 1.08, TAU * 0.96); strich(c, 8, INK); }
            else { auge(c, 36, -46, 21, 0.35); }
          });
          // Die viel zu kurzen Ärmchen
          const ww = p.jubel ? Math.sin(t * 26) * 0.25 : Math.sin(t * 16) * 0.2;
          for (const [x, yy, f] of [[142, -30, DUNKEL], [112, 0, HAUT]]) at(c, x, yy, mix(0.5, -0.3, p.jubel) + ww, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(34, 4); q.lineTo(48, -14); }, 17, f); shape(c, q => { q.moveTo(40, -20); q.lineTo(48, -40); q.lineTo(54, -20); q.moveTo(50, -18); q.lineTo(68, -30); q.lineTo(60, -10); }, "#fff", INK, 3); });
        });
        bein(c, -22, -128 + y, n[0], n[1], HAUT, DUNKEL);
      });
    });
  },
  front(c, s, a) {
    const t = s.t, [x, y, flug] = DINO.ballOrt(s), e = (t - KOPF) / 0.2;
    feld(c, s, () => {
      if (e > 0 && (e < 1)) at(c, BUMM[0] + 14, BUMM[1] + 14, 0.2, (a.calm ? 1 : back(e * 3)) * (1 - smooth((e - 0.6) / 0.4)), () => { shape(c, star(0, 0, 34, 70, 9), "#fff", INK, L); shape(c, star(0, 0, 20, 44, 9), "#ff5a3c", null); });
      if (t > KOPF && t < KOPF + 0.24) { c.globalAlpha *= 1 - (t - KOPF) / 0.24; for (const [o, w] of [[-14, 7], [0, 14], [14, 7]]) { c.beginPath(); c.moveTo(BUMM[0], BUMM[1] + o); c.lineTo(x, y + o); strich(c, w, "#fff"); } c.globalAlpha = s.deck; }
      drawBall(c, s.skin, x, y, 26, -t * 9, s.deck, null, { t });
    });
    if (flug && !a.calm) a.P({ type: "dot", ...welt(s, x, y), vx: rand(-60, 60), vy: rand(-60, 60), life: 0.3, size: 7, col: "#fff" });
  },
  ton({ osc, noise }) {
    TRITT.forEach((t, k) => { osc("sine", 95 + k * 6, 34, 0.24, 0.5 + k * 0.08, t); noise(0.14, 0.3, "lowpass", 260, 0.7, t); });
    osc("triangle", 260, 900, 0.15, 0.16, TRITT[3]); osc("square", 420, 160, 0.09, 0.2, KOPF); noise(0.2, 0.18, "bandpass", 2200, 0.8, KOPF + 0.12);
    osc("sawtooth", 150, 320, 0.16, 0.16, 0.98); osc("sawtooth", 320, 190, 0.24, 0.15, 1.13);
  },
};
export default DINO;
