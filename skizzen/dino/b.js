// Dino B „Riesenschlecker“: Der Langhals ist so groß, dass nur Beine und Bauch ins Bild passen; der Rest steckt hinter dem
// Band. Vier Stampfer, dann kommt von oben der Kopf herunter und schleckt den Gegner ab.
import { ENDE, GOAL_W, INK, TAU, W, L, at, auge, back, blit, clamp, einmal, ell, eo, feld, inside, layer, mix, poly, rand, shape, smooth, staub, strich, welt } from "../kit.js";

const HAUT = "#8d7bf0", HELL = "#b6a8ff", DUNKEL = "#6250c4", FERN = "#4f41a3", BAUCH = "#ffd9ec", FLECK = "#ff8fc4";
// Beine von hinten nach vorn: Ort (0 = Gegner, + = Kopfseite), Auftritt, fern
const BEINE = [[-150, 0.12, 0], [-640, 0.27, 0], [-20, 0.42, 1], [-510, 0.55, 1]], LECK = 0.84, HOCH = 1.32;

/** Schlauch entlang einer Kubik-Kurve, w0 bis w1 halbe Breite */
function hals(P, w0, w1, N = 16) {
  const li = [], re = [], mi = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, r = 1 - q, b = [r * r * r, 3 * r * r * q, 3 * r * q * q, q * q * q], g = [r * r, 2 * r * q, q * q], w = mix(w0, w1, q); let x = 0, y = 0, dx = 0, dy = 0;
    P.forEach((v, i) => { x += v[0] * b[i]; y += v[1] * b[i]; if (i < 3) { dx += (P[i + 1][0] - v[0]) * g[i]; dy += (P[i + 1][1] - v[1]) * g[i]; } });
    const d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d; li.push([x + nx * w, y + ny * w]); re.push([x - nx * w, y - ny * w]); mi.push([x, y, nx, ny, w]);
  }
  return { li, re, mi };
}
const bein = fern => layer("dinoB-bein" + fern, -130, -760, 130, 12, k => {
  const f = fern ? FERN : HAUT, w = q => { q.moveTo(-86, -750); q.bezierCurveTo(-82, -380, -58, -260, -66, -120); q.quadraticCurveTo(-70, -60, -100, -30); q.quadraticCurveTo(-112, 4, -84, 4); q.lineTo(96, 4); q.quadraticCurveTo(122, 2, 108, -34); q.quadraticCurveTo(78, -70, 72, -120); q.bezierCurveTo(66, -260, 92, -380, 96, -750); };
  shape(k, w, f, INK, L + 2); inside(k, w, () => {
    k.fillStyle = fern ? "#3f3488" : DUNKEL; k.beginPath(); k.moveTo(-130, -750); k.bezierCurveTo(-30, -400, -30, -200, -36, -110); k.quadraticCurveTo(-30, -40, -70, 10); k.lineTo(-130, 10); k.fill();
    if (!fern) { k.fillStyle = HELL; k.beginPath(); k.ellipse(66, -330, 13, 90, 0.05, 0, TAU); k.fill(); k.fillStyle = FLECK; for (const [x, y, r] of [[18, -300, 24], [34, -226, 15], [2, -180, 11]]) { k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); } }
    k.beginPath(); for (const y of [-128, -106]) { k.moveTo(-30, y); k.quadraticCurveTo(20, y + 14, 66, y); } strich(k, 5, fern ? "#352b75" : DUNKEL);
  }); shape(k, w, null, INK, L + 2);
  shape(k, q => { for (const x of [-12, 36, 84]) { q.moveTo(x - 22, 4); q.bezierCurveTo(x - 22, -38, x + 22, -38, x + 22, 4); q.closePath(); } }, fern ? "#d9b7d6" : "#fff0dc", INK, 4);
});

const DINO = {
  dur: ENDE, still: 1.05, hoch: 340, react: { opp: ["dinoSchlabber", LECK + 0.04] },
  // Nass geschleckt: Haare hoch, zufriedenes Schaudern, Tropfen
  reaktionen: {
    dinoSchlabber: (p, r, k, e) => ({
      mood: "sad", rot: (Math.sin(k * 26) * 0.09 * Math.max(0, 1 - k * 1.2)) * e,
      front: c => {
        c.save(); c.globalAlpha = e; c.translate(p.x, p.y); c.lineJoin = "round";
        shape(c, q => { q.moveTo(-r * 1.02, -r * 0.42); q.bezierCurveTo(-r * 1.0, -r * 1.35, -r * 0.2, -r * 1.2, -r * 0.1, -r * 1.75); q.bezierCurveTo(r * 0.35, -r * 1.35, r * 1.0, -r * 1.25, r * 1.02, -r * 0.4); q.quadraticCurveTo(r * 0.86, -r * (0.02 - k * 0.2), r * 0.7, -r * 0.5); q.quadraticCurveTo(r * 0.42, -r * 0.78, r * 0.2, -r * 0.6); q.quadraticCurveTo(r * 0.02, -r * 0.36, -r * 0.16, -r * 0.62); q.quadraticCurveTo(-r * 0.5, -r * 0.82, -r * 0.66, -r * 0.42); q.quadraticCurveTo(-r * 0.86, r * (0.05 + k * 0.2), -r * 1.02, -r * 0.42); }, "#a9f0ff", INK, 4);
        c.beginPath(); c.moveTo(-r * 0.62, -r * 0.86); c.quadraticCurveTo(-r * 0.36, -r * 1.08, -r * 0.16, -r * 1.1); strich(c, 6, "#fff");
        for (const [f, o] of [[-1.05, 0], [1.08, 0.5]]) { const h = (k * 1.4 + o) % 1; shape(c, ell(f * r, -r * 0.1 + h * r * 1.1, 6, 9), "#a9f0ff", INK, 3); }
        c.restore();
      },
    }),
  },
  start(s, a) {
    const tor = s.dir > 0 ? GOAL_W : W - GOAL_W; s.xo = (s.ox - tor) * s.dir; s.q = s.xo > 860 ? -1 : 1; a.shake(6);
  },
  lage(s) {
    const t = s.t, runter = back((t - 0.5) / 0.26) * (1 - smooth((t - HOCH) / 0.2)), leck = smooth((t - LECK + 0.04) / 0.16) * (1 - smooth((t - 1.24) / 0.1));
    let bebt = 0; for (const [, tt] of BEINE) if (t > tt) bebt = Math.max(0, 1 - (t - tt) / 0.12);
    const nick = smooth((t - LECK + 0.1) / 0.08) * (1 - smooth((t - LECK - 0.04) / 0.14));
    return { runter, leck, bebt, hx: mix(420, 168, clamp(runter, 0, 1.1)), hy: mix(-640, -104, runter) + nick * 34 - leck * 16, rot: 0.3 * (1 - runter) + 0.12 * leck - nick * 0.16 };
  },
  raum(c, s, fn) { feld(c, s, () => { c.translate(s.xo / s.gr, 0); c.scale(s.q, 1); fn(); }); },
  back(c, s, a) {
    const t = s.t, p = DINO.lage(s), weg = clamp((t - HOCH) / 0.25, 0, 1) ** 1.6;
    BEINE.forEach(([x, tt], k) => einmal(s, "tritt" + k, tt, () => { a.shake([22, 18, 14, 16][k]); staub(s, a, s.xo / s.gr + s.q * x, 130, k < 2 ? 14 : 8, "rgba(255,240,250,.75)"); }));
    DINO.raum(c, s, () => {
      const bein1 = ([x, tt], fern) => {
        const q = clamp(t / tt, 0, 1), y = -430 * (1 - q ** 2.4) * (tt < 0.2 ? 1 : 1) - 640 * weg * (1 + 0.2 * fern), qu = t > tt ? 1 - 0.05 * Math.max(0, 1 - (t - tt) / 0.14) : 1;
        if (y > -60) { shape(c, ell(x + 6, 6, 150, 17), "rgba(8,20,40,.35)", null); }
        const w = (t - tt) / 0.34; if (w > 0 && w < 1) { c.globalAlpha *= 1 - w; c.beginPath(); c.ellipse(x, 6, 110 + 190 * eo(w), 18 + 28 * eo(w), 0, 0, TAU); strich(c, 10 * (1 - w) + 3, "#fff"); c.globalAlpha = s.deck; }
        at(c, x - 60 * (1 - q), y, 0.1 * (1 - q), 1, () => blit(c, bein(fern)), qu);
      };
      const ein = eo(t / 0.16);
      BEINE.filter(b => b[2]).forEach(b => bein1(b, 1));
      // Bauch: ragt gerade noch unter dem Band hervor
      const by = -330 * (1 - ein) + p.bebt * 9 - 640 * weg;
      blit(c, layer("dinoB-bauch", -860, -800, 190, -240, k => {
        const w = q => { q.moveTo(-860, -640); q.bezierCurveTo(-800, -330, -640, -290, -420, -276); q.bezierCurveTo(-200, -264, 40, -300, 120, -480); q.lineTo(180, -800); q.lineTo(-860, -800); q.closePath(); };
        shape(k, w, HAUT, INK, L + 2); inside(k, w, () => { k.fillStyle = BAUCH; k.beginPath(); k.moveTo(-860, -420); k.bezierCurveTo(-600, -320, -100, -310, 140, -440); k.lineTo(140, -200); k.lineTo(-860, -200); k.fill(); k.beginPath(); for (let x = -640; x < 40; x += 74) { k.moveTo(x, -400); k.quadraticCurveTo(x + 16, -320, x, -250); } strich(k, 4, "#e59cc4"); }); shape(k, w, null, INK, L + 2);
      }), 0, by);
      BEINE.filter(b => !b[2]).forEach(b => bein1(b, 0));
      // Hals von oben, im Bogen zurück zum Gegner
      if (p.runter > 0.02) {
        const { li, re, mi } = hals([[130, -760], [560, -720], [540, p.hy - 60], [p.hx + 96, p.hy + 4]], 118, 50);
        shape(c, poly([...li, ...[...re].reverse()]), HAUT, INK, L + 2);
        c.beginPath(); mi.forEach(([x, y, nx, ny, w], k) => (k ? c.lineTo(x - nx * w * 0.35, y - ny * w * 0.35) : c.moveTo(x - nx * w * 0.35, y - ny * w * 0.35))); [...re].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fillStyle = BAUCH; c.fill(); strich(c, 4, INK);
        c.fillStyle = FLECK; for (const [k, o, r] of [[6, 0.45, 17], [8, 0.3, 12], [10, 0.5, 15], [12, 0.3, 10]]) { const [x, y, nx, ny, w] = mi[k]; c.beginPath(); c.arc(x + nx * w * o, y + ny * w * o, r, 0, TAU); c.fill(); }
        DINO.kopf(c, s, p);
      }
    });
  },
  kopf(c, s, p) {
    at(c, p.hx, p.hy, p.rot, 1.18, () => {
      const auf = 0.32 * clamp(p.leck * 2, 0, 1);
      at(c, 60, 22, -auf, 1, () => shape(c, q => { q.moveTo(20, -14); q.lineTo(-104, -8); q.quadraticCurveTo(-124, 12, -98, 26); q.quadraticCurveTo(-30, 46, 24, 26); q.closePath(); }, DUNKEL, INK, L + 1));
      blit(c, layer("dinoB-kopf", -90, -110, 150, 70, k => {
        const w = q => { q.moveTo(-78, 18); q.bezierCurveTo(-104, -6, -80, -46, -36, -46); q.bezierCurveTo(-24, -100, 60, -112, 96, -66); q.bezierCurveTo(130, -20, 116, 46, 74, 48); q.quadraticCurveTo(40, 46, 24, 26); q.quadraticCurveTo(-30, 34, -78, 18); q.closePath(); };
        shape(k, w, HAUT, INK, L + 1); inside(k, w, () => { k.fillStyle = HELL; k.beginPath(); k.ellipse(34, -88, 52, 17, 0.05, 0, TAU); k.ellipse(-52, -42, 26, 9, -0.2, 0, TAU); k.fill(); k.fillStyle = DUNKEL; k.beginPath(); k.moveTo(-90, 12); k.quadraticCurveTo(20, 6, 130, 20); k.lineTo(120, 70); k.lineTo(-90, 60); k.fill(); k.fillStyle = FLECK; for (const [x, y, r] of [[92, -34, 13], [76, -62, 9], [98, -6, 8]]) { k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); } });
        shape(k, w, null, INK, L + 1); shape(k, ell(-64, -22, 7, 5, -0.4), INK, null); shape(k, ell(44, -2, 17, 10), "#ff9ccb", null);
      }));
      if (p.leck > 0.5) { c.beginPath(); c.arc(16, -40, 21, Math.PI * 1.06, TAU * 0.97); strich(c, 9, INK); } else auge(c, 16, -48, 24, -0.4);
    });
  },
  front(c, s, a) {
    const t = s.t, p = DINO.lage(s); if (p.leck < 0.02) return;
    einmal(s, "schleck", LECK, () => { for (let i = 0; i < a.n(16); i++) a.P({ type: "dot", ...welt(s, s.xo / s.gr, -80), vx: rand(-320, 320), vy: rand(-520, -120), g: 1100, life: rand(0.4, 0.7), size: rand(6, 12), col: i % 2 ? "#a9f0ff" : "#fff" }); });
    // Zunge: vom Maul unter das Kinn und an der Wange hoch bis über den Kopf
    DINO.raum(c, s, () => {
      const l = p.leck, wx = p.hx - 60, wy = p.hy + 40, sx = mix(wx, -14, l), sy = mix(wy, -132 + (a.calm ? 0 : Math.sin(t * 20) * 5), l), g = 1 / s.gr;
      const zunge = q => { q.moveTo(wx + 26, wy - 16); q.bezierCurveTo(wx - 20, wy - 18, sx * g + 62, wy + 2, sx * g + 52, sy + 16); q.bezierCurveTo(sx * g + 44, sy - 36, sx * g - 36 * l, sy - 40, sx * g - 24 * l, sy + 6); q.bezierCurveTo(sx * g + 6, wy + 66, wx - 30, wy + 58, wx + 30, wy + 22); q.closePath(); };
      shape(c, zunge, "#ff6f9f", INK, L + 1); inside(c, zunge, () => { c.beginPath(); c.moveTo(wx + 20, wy + 2); c.bezierCurveTo(wx - 24, wy + 18, sx * g + 30, wy + 26, sx * g + 16, sy + 8); strich(c, 7, "#d8467c"); });
    });
  },
  ton({ osc, noise }) {
    BEINE.forEach(([, t], k) => { osc("sine", 72 - k * 3, 26, 0.34, 0.62, t); noise(0.2, 0.32, "lowpass", 180, 0.7, t); });
    osc("sine", 520, 180, 0.26, 0.12, 0.5); noise(0.24, 0.32, "bandpass", 500, 3, LECK - 0.02, 2600); osc("sine", 240, 940, 0.2, 0.18, LECK); osc("triangle", 170, 240, 0.24, 0.16, 1.1);
  },
};
export default DINO;
