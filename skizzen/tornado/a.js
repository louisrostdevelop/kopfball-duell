// Tornado A „Nimmersatt“: Der Konfetti-Tornado frisst alles, was herumliegt, bekommt dicke Backen und rülpst einen roten
// Teppich aus: seine Zunge. Die Krone fliegt dem Schützen auf den Kopf, dem Gegner das Hütchen.
import { ENDE, INK, TAU, L, GOAL_W, W, feld, aus, mix, at, einmal, staub, strich, shape, inside, ell, back, eo, smooth, clamp, drawBall } from "../kit.js";
import { BUNT, wirbel, schnipsel, mitte, wurf, ding, krone } from "./wirbel.js";
const SPUCK = 0.8, LAND = 1.0;
const ort = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const kopfY = s => -92 / s.gr;
function lage(s) {
  const t = s.t, da = back(t / 0.3), weg = aus(s, 0.2), voll = smooth((t - 0.5) / 0.25) * (1 - smooth((t - SPUCK) / 0.07)), auf = smooth((t - SPUCK + 0.03) / 0.06);
  const x = mix(-90, 165, eo(t / 0.42)) - voll * 34 + auf * 14 + (1 - weg) * -260, H = 322 * da * weg * (1 - voll * 0.06 + auf * 0.02);
  const b = q => (20 + 148 * q ** 0.85) * (0.4 + 0.6 * weg) + voll * 46 * Math.exp(-(((q - 0.5) / 0.2) ** 2));
  return { x, voll, auf, weg, da, o: { t, h: H, b, n: 9, sw: 15 * (1 - voll * 0.5) } };
}
const mund = p => ({ x: p.x + mitte(p.o, 0.5) + 34, y: -p.o.h * 0.49 });
const SZENE = {
  dur: ENDE, still: 1.12, hoch: 336, ball: true, react: { me: ["tornadoKrone", LAND], opp: ["tornadoHut", LAND + 0.05] },
  reaktionen: {
    tornadoKrone: (p, r, k, e) => ({ mood: "happy", front: c => {
      const q = Math.min(1, k * 5), w = 1 + 0.25 * Math.sin(Math.min(1, k * 4) * Math.PI);
      c.save(); c.globalAlpha = k < 1 ? 1 : e; c.translate(p.x, p.y - r * 0.78); c.rotate(Math.sin(k * 16) * 0.1 * (1 - q)); c.scale(r / 50 * w, r / 50 / w); krone(c); c.restore();
    } }),
    tornadoHut: (p, r, k, e) => ({ mood: "sad", front: c => {
      c.save(); c.globalAlpha = k < 1 ? 1 : e; c.translate(p.x, p.y - r * 1.4); c.rotate(-0.16 * p.dir + Math.sin(k * 14) * 0.2 * Math.max(0, 1 - k * 3)); c.scale(r / 42, r / 42); ding(c, "huetchen"); c.restore();
    } }),
  },
  start(s, a) { a.shake(14); staub(s, a, 40, 130, 14, "rgba(255,220,240,.7)"); },
  back(c, s, a) {
    const t = s.t, p = lage(s), m = mund(p); if (p.da < 0.02 || p.weg < 0.02) return;
    einmal(s, "ruelps", SPUCK, () => a.shake(24));
    feld(c, s, () => {
      c.save(); c.translate(p.x, 0); schnipsel(c, p.o, a.n(34), false); wirbel(c, p.o); schnipsel(c, p.o, a.n(20), true, 1.25);
      SZENE.gesicht(c, s, p); c.restore();
      if (!a.calm) wurf(c, t - SPUCK, a.n(60), m.x + 40, m.y, [250, 2700], [-620, 60], 9, BUNT, aus(s, 0.18));
      if (p.auf > 0 && t > SPUCK) SZENE.teppich(c, s, p, m);
    });
  },
  gesicht(c, s, p) {
    const t = s.t, h = p.o.h, x = mitte(p.o, 0.75) + 26, y = -h * 0.76, v = p.voll, sc = Math.min(1, h / 322);
    // Augen: gierig, dann zugekniffen vor Druck, dann selig
    at(c, x, y, 0, sc, () => {
      for (const f of [-1, 1]) {
        const ex = f * 41, r = 34 - (f < 0 ? 3 : 0);
        if (v > 0.55) { c.beginPath(); c.moveTo(ex - f * -24, -20); c.lineTo(ex - f * 16, 0); c.lineTo(ex + f * 24, 20); strich(c, 24, "#fff"); strich(c, 11, INK); continue; }
        shape(c, ell(ex, 0, r, r * 1.18), "#fff", INK, L + 1);
        const bx = p.auf ? 12 : 11, by = p.auf ? 9 : 4 + Math.sin(t * 9) * 4; shape(c, ell(ex + bx, by, 16, 19), INK, null); shape(c, ell(ex + bx + 5, by - 7, 6), "#fff", null);
      }
      if (v <= 0.55) { const hoch = p.auf * 8; c.beginPath(); c.moveTo(-74, -46 + hoch * 0.3); c.quadraticCurveTo(-48, -62 - hoch, -20, -48 - hoch); c.moveTo(74, -46 + hoch * 0.3); c.quadraticCurveTo(48, -62 - hoch, 20, -48 - hoch); strich(c, 13, INK); }
    });
    at(c, mitte(p.o, 0.5) + 34, -h * 0.49, 0, sc, () => {
      if (v > 0.35) {   // dicke Backen, Mund zu
        for (const f of [-1, 1]) { shape(c, ell(f * 74 * v, 2, 46 * v, 40 * v), "#ff6fae", INK, L + 1); shape(c, ell(f * 74 * v - 12, -14, 14 * v, 8 * v, -0.4), "#ffc4df", null); }
        shape(c, ell(0, 4, 17, 12), "#7a1238", INK, L + 1);
        c.beginPath(); for (const f of [-1, 1]) { c.moveTo(f * 20, -12); c.lineTo(f * 27, -2); } strich(c, 5, INK);
      } else {          // Schlund mit Zähnen
        const k = p.auf || 0.62 + 0.38 * Math.abs(Math.sin(t * 13)), w = 60 + 12 * p.auf, hh = 50 * k, q = ell(4, 6, w, hh);
        shape(c, q, "#5b0f35", INK, L + 2); inside(c, q, () => { c.fillStyle = "#34071f"; c.beginPath(); c.ellipse(4, -8, w * 0.66, hh * 0.6, 0, 0, TAU); c.fill(); for (const f of [-1, 1]) shape(c, ell(4 + f * 14, 6 - hh, 13, 17), "#fff", INK, 4); });
        shape(c, q, null, INK, L + 2);
      }
    });
  },
  // Zunge = roter Teppich: fällt aus dem Mund, rollt übers Feld aus, vorn die Rolle
  teppich(c, s, p, m) {
    const k = eo((s.t - SPUCK) / 0.34), ziel = clamp(Math.max(ort(s, 0), ort(s, 1)) + 150, 560, 1120), z = s.t > 1.38 ? smooth((s.t - 1.38) / 0.18) : 0, ende = mix(m.x + 20, ziel, k * (1 - z)), g0 = m.x + 128, r = 40 - 20 * k;
    if (z > 0.96) return;
    const f = clamp((ende - m.x) / 170, 0, 1), y0 = -26, y1 = 32, gx = Math.min(g0, ende);
    const ob = [m.x + 38, m.y - 4], un = [m.x - 34, m.y + 14], fy = y => mix(m.y + 30, y, f);
    const pfad = q => { q.moveTo(...un); q.quadraticCurveTo(m.x - 14, m.y - 4, ...ob); q.bezierCurveTo(m.x + 92, m.y + 20, gx - 50, fy(y0), gx + 8, fy(y0)); q.lineTo(Math.max(gx, ende), fy(y0)); q.lineTo(Math.max(gx, ende), fy(y1)); q.lineTo(gx - 50, fy(y1)); q.bezierCurveTo(m.x + 30, fy(y1), m.x - 6, m.y + 90, ...un); q.closePath(); };
    shape(c, pfad, "#e6213f", INK, L + 2);
    inside(c, pfad, () => {
      for (const [d, w, col] of [[8, 9, "#ffd22e"], [-8, 0, 0]]) if (w) {
        c.beginPath(); c.moveTo(ob[0], ob[1] + d); c.bezierCurveTo(m.x + 84, m.y + 28, gx - 50, fy(y0) + d, gx + 8, fy(y0) + d); c.lineTo(ende, fy(y0) + d);
        c.moveTo(un[0] + 10, un[1]); c.bezierCurveTo(m.x + 4, m.y + 86, m.x + 34, fy(y1) - d, gx - 50, fy(y1) - d); c.lineTo(ende, fy(y1) - d); strich(c, w, col);
      }
      c.beginPath(); c.moveTo(m.x + 4, m.y + 12); c.bezierCurveTo(m.x + 46, m.y + 60, gx - 60, fy(4), gx, fy(4)); strich(c, 7, "#a50f33");
    });
    shape(c, pfad, null, INK, L + 2);
    at(c, ende, fy(y1) - r - 18, 0, 1, () => { shape(c, ell(0, 0, r * 0.8, r + 16), "#b81236", INK, L + 1); c.beginPath(); for (let i = 0; i <= 22; i++) { const w = i / 22 * 11 - k * 14, q = i / 22; c[i ? "lineTo" : "moveTo"](Math.cos(w) * r * 0.62 * q, Math.sin(w) * (r + 8) * q * 0.86); } strich(c, 5, "#ffd22e"); });
  },
  front(c, s, a) {
    const t = s.t, p = lage(s), m = mund(p), al = aus(s, 0.18);
    feld(c, s, () => {
      // Beute: fliegt in Spiralen in den Schlund
      if (t < 0.62 && !a.calm) [["fahne", 520, -40, 0.02], ["wurst", 760, -150, 0.1], ["ball", 420, -30, 0.14], ["trommel", 690, -120, 0.18], ["huetchen", 560, -20, 0.24], ["schuh", 820, -120, 0.27]].forEach(([n, x, y, t0], i) => {
        const k = clamp((t - t0) / 0.3, 0, 1); if (k <= 0 || k >= 1) return; const q = k * k, w = Math.sin(k * Math.PI);
        at(c, mix(x, m.x, q), mix(y, m.y, q) - w * (i % 2 ? 46 : -20), k * 9, Math.min(1, k * 6) * mix(1.15, 0.4, q ** 3), () => (n === "ball" ? drawBall(c, s.skin, 0, 0, 32, 0) : ding(c, n)));
      });
      const e = t - SPUCK; if (e <= 0) return;
      // Krone für den Schützen, Hütchen für den Gegner, Ball hinterher
      const flug = (i, land, fn) => { const k = e / (land - SPUCK); if (k >= 1 || a.calm) return; const zx = ort(s, i), zy = kopfY(s) - 50; at(c, mix(m.x, zx, k), mix(m.y, zy, k) - Math.sin(k * Math.PI) * 24, k * TAU, mix(0.5, 1, k), fn); };
      flug(s.i, LAND, () => krone(c)); flug(1 - s.i, LAND + 0.05, () => ding(c, "huetchen"));
      const bk = a.calm ? 1 : clamp(e / 0.4, 0, 1), bx = (ort(s, 0) + ort(s, 1)) / 2; at(c, mix(m.x, bx, eo(bk)), mix(m.y, -14, bk ** 1.5) - Math.abs(Math.sin(bk * 7)) * 50 * (1 - bk), 0, al, () => drawBall(c, s.skin, 0, 0, 30, bk * 9));
    });
  },
  ton({ osc, noise }) {
    noise(0.8, 0.45, "bandpass", 300, 1.2, 0, 1500);
    for (let i = 0; i < 6; i++) osc("sine", 420 + i * 60, 160, 0.08, 0.2, 0.3 + i * 0.05);   // Schlucken
    osc("sawtooth", 130, 58, 0.34, 0.34, SPUCK); osc("square", 96, 50, 0.3, 0.16, SPUCK + 0.02); noise(0.3, 0.3, "lowpass", 600, 2, SPUCK, 180);   // Rülpser
    [523, 659, 784, 1047].forEach((f, i) => osc("triangle", f, f, i > 2 ? 0.35 : 0.1, 0.2, LAND + i * 0.07));   // Fanfare
  },
};
export default SZENE;
