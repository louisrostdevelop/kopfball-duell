// Kanone B „Klatsch an die Scheibe“: Mündung zeigt genau auf den Zuschauer, der Artist fliegt in den Bildschirm und rutscht quietschend ab
import { COL, ENDE, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, inside, layer, mix, rohr, shade, shape, smooth, staub, star, strich } from "../kit.js";
import { CREME, ROT, helmkopf, knall, lunte, wolke } from "./teile.js";
const T1 = 0.48, T2 = 0.76, T3 = 0.96, MY = -168;
/** Handschuh von vorn, platt an der Scheibe */
const pranke = (c, x, y, rot, g) => at(c, x, y, rot, g, () => blit(c, layer("kanb-hand", -75, -85, 75, 70, q => {
  const f = [[-40, -34, -0.45], [-14, -52, -0.14], [15, -52, 0.14], [41, -34, 0.45]];
  for (const [p, col] of [[8, INK], [0, "#fff"]]) { q.beginPath(); for (const [u, v] of f) { q.moveTo(u * 0.5, 4); q.lineTo(u, v); } q.moveTo(0, 14); q.lineTo(54, 14); strich(q, 24 + p * 2, col); shape(q, ell(0, 14, 34 + p, 32 + p), col, null); }
  for (const [u, v] of f) shape(q, ell(u, v, 7, 8), "#c9e6ff", null); shape(q, ell(0, 18, 19, 15), "#c9e6ff", null);
})));

export default {
  dur: ENDE, still: 1.1, hoch: 365, ball: true,
  start(s, a) { s.X = 480; a.shake(10); staub(s, a, s.X, 190, 14); },
  back(c, s, a) {
    const t = s.t, e = t - T1, da = back(t / 0.26) * (1 - smooth((t - 1.34) / 0.2)); if (da < 0.03) return;
    const druck = smooth((t - 0.34) / 0.12) * (e < 0 ? 1 : 0), stoss = e > 0 ? Math.exp(-e * 7) : 0;
    einmal(s, "bumm", T1, () => { a.shake(28); staub(s, a, s.X, 200, 12); });
    feld(c, s, () => {
      c.translate(s.X, 0); c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(0, 4, 250 * da, 16, 0, 0, TAU); c.fill();
      c.scale(da * (1 + druck * 0.08 - stoss * 0.12), da * (1 - druck * 0.1 - stoss * 0.12));
      blit(c, layer("kanb-kanone" + s.col, -260, -345, 260, 14, q => {
        // Räder schräg von vorn, Achse, Rohr in Verkürzung, Mündungsring
        for (const f of [-1, 1]) {
          shape(q, ell(f * 196 + f * 14, -92, 40, 96), "#8f1830", INK, L + 1); shape(q, ell(f * 196, -92, 40, 96), ROT, INK, L + 1); shape(q, ell(f * 196, -92, 25, 73), "#26345f", INK, 4);
          rohr(q, u => { for (let i = 0; i < 4; i++) { const w = i / 4 * Math.PI; u.moveTo(f * 196 + Math.cos(w) * 23, -92 + Math.sin(w) * 70); u.lineTo(f * 196 - Math.cos(w) * 23, -92 - Math.sin(w) * 70); } }, 6, CREME); shape(q, ell(f * 196, -92, 12, 19), COL.gold, INK, 4);
        }
        shape(q, box(-190, -104, 380, 30, 10), "#b8763a", INK, L + 1);
        shape(q, ell(0, MY - 14, 150), shade(s.col, -0.3), INK, L + 2);
        shape(q, ell(0, MY, 150), s.col, INK, L + 2);
        inside(q, ell(0, MY, 147), () => { q.fillStyle = CREME; for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; q.beginPath(); q.moveTo(0, MY); q.arc(0, MY, 170, w, w + TAU / 16); q.fill(); } q.fillStyle = "rgba(20,10,60,.25)"; q.beginPath(); q.arc(0, MY, 150, 0.2, Math.PI - 0.2); q.arc(0, MY - 36, 150, Math.PI - 0.2, 0.2, true); q.fill(); });
        q.beginPath(); q.arc(0, MY, 118, 0, TAU); strich(q, 30, INK); strich(q, 19, COL.gold); q.beginPath(); q.arc(0, MY, 120, 3.5, 4.6); strich(q, 6, "#fff");
        for (let i = 0; i < 8; i++) { const w = i / 8 * TAU + TAU / 32; shape(q, ell(Math.cos(w) * 136, MY + Math.sin(w) * 136, 6), "#fff", INK, 3); }
        shape(q, ell(0, MY, 104), "#1a1230", null); shape(q, ell(0, MY + 8, 80), "#3a2350", null); shape(q, ell(0, MY + 14, 54), "#120a22", null);
      }));
      if (e < 0) { const k = back((t - 0.12) / 0.2); inside(c, ell(0, MY, 104), () => helmkopf(c, s, 0, MY + 14 + 150 * (1 - k) + druck * 10, 78 * (1 - druck * 0.16), Math.sin(t * 14) * 0.05)); }
      lunte(c, [[66, MY - 128], [150, MY - 176], [214, MY - 60]], clamp((t - 0.06) / 0.4, 0, 1), t, 1.1);
    });
  },
  front(c, s, a) {
    const t = s.t, e = t - T1; if (e < 0) return;
    feld(c, s, () => {
      c.translate(s.X, 0);
      // Rauchring wächst auf den Zuschauer zu
      const g = eo(e / 0.4), auf = 1 - smooth((e - 0.42) / 0.4);
      for (let i = 0; i < 9; i++) { const w = i / 9 * TAU + 0.2; wolke(c, Math.cos(w) * (110 + 190 * g), MY + 46 + Math.sin(w) * (60 + 62 * g), 52 + 26 * g, auf * Math.min(1, e / 0.06)); }
      knall(c, 0, MY + 30, 185, e, 0.1);
      // Kopf: klein aus dem Rohr bis bildfüllend, dann platt
      const k = clamp(e / (T2 - T1), 0, 1), p = t - T2, platt = p > 0 ? 1 : 0, wab = p > 0 && !a.calm ? Math.sin(p * 34) * 0.07 * Math.exp(-p * 9) : 0, rutsch = clamp((t - 1.22) / 0.36, 0, 1) ** 1.5 * 470;
      einmal(s, "klatsch", T2, () => a.shake(30));
      const r = mix(62, 136, k * k), y = mix(MY + 14, -118, k) + rutsch;
      if (!platt && !a.calm) { c.beginPath(); for (let i = 0; i < 14; i++) { const w = i / 14 * TAU + 0.12, q0 = r * 1.75; c.moveTo(Math.cos(w) * q0, y + Math.sin(w) * q0 * 0.8); c.lineTo(Math.cos(w) * (q0 + 120), y + Math.sin(w) * (q0 + 120) * 0.8); } strich(c, 8, "#fff"); }
      // Schlieren auf der Scheibe beim Rutschen
      if (rutsch > 4) { c.save(); c.globalAlpha *= 0.5 * aus(s, 0.2); for (const [x, b] of [[-244, 40], [244, 40], [-60, 34], [60, 34]]) { c.beginPath(); c.moveTo(x, -130); c.lineTo(x, y - 60); strich(c, b, "#dff4ff"); } c.restore(); }
      if (platt) {
        const st = Math.min(1, p / 0.05);
        // Sprünge in der Scheibe: bleiben stehen, wenn der Kopf abrutscht
        at(c, 0, -130, 0, st * aus(s, 0.14), () => blit(c, layer("kanb-spruenge", -430, -200, 430, 210, q => {
          const n = 15, w = i => i / n * TAU + 0.13 * (i % 2), o = (i, d, v = 0) => [Math.cos(w(i) + v) * 410 * d, Math.sin(w(i) + v) * 188 * d], zieh = u => {
            for (let i = 0; i < n; i++) { const e1 = i % 3 ? 0.8 : 1; u.moveTo(...o(i, 0.2)); u.lineTo(...o(i, 0.5, 0.06)); u.lineTo(...o(i, 0.72, -0.05)); u.lineTo(...o(i, e1, 0.03)); if (i % 2) { u.moveTo(...o(i, 0.72, -0.05)); u.lineTo(...o(i, 0.92, -0.17)); } u.moveTo(...o(i, 0.5, 0.06)); u.lineTo(...o(i + 1, 0.5, 0.06)); if (i % 3 < 2) { u.moveTo(...o(i, 0.72, -0.05)); u.lineTo(...o(i + 1, 0.72, -0.05)); } } };
          for (let i = 0; i < n; i += 2) shape(q, u => { u.moveTo(...o(i, 0.2)); u.lineTo(...o(i, 0.5, 0.06)); u.lineTo(...o(i, 0.72, -0.05)); u.lineTo(...o(i + 1, 0.72, -0.05)); u.lineTo(...o(i + 1, 0.5, 0.06)); u.closePath(); }, "rgba(223,244,255,.5)", null);
          q.beginPath(); zieh(q); strich(q, 11, INK); strich(q, 5, "#fff");
        })));
        for (const f of [-1, 1]) rohr(c, q => { q.moveTo(f * 90, y + 70); q.quadraticCurveTo(f * 210, y + 110, f * 240, y + 20); }, 42, s.col);
      }
      helmkopf(c, s, 0, y, r, platt ? Math.sin(rutsch / 60) * 0.05 : 0, platt ? "happy" : "", platt ? 1.26 + wab : 1, platt ? 0.88 - wab : 1);
      if (platt) {
        for (const f of [-1, 1]) at(c, f * 244, y - 12, f * 0.2, 1, () => { c.scale(-f, 1); pranke(c, 0, 0, 0, 1.25); });
        // Platt gedrückte Stellen: helle Druckflecken auf Wangen und Nase
        c.save(); c.globalAlpha *= 0.42; for (const [x, yy, rx, ry] of [[-78, 60, 38, 30], [112, 60, 34, 30], [20, 34, 26, 18]]) shape(c, ell(x, y + yy, rx, ry), "#fff", null); c.restore();
        c.beginPath(); for (const [x, yy] of [[-78, 60], [112, 60]]) { c.moveTo(x - 30, y + yy + 22); c.quadraticCurveTo(x, y + yy + 42, x + 28, y + yy + 20); } strich(c, 5, INK);
      }
      // Der Ball klatscht als Zweiter daneben an
      const b = t - 0.84, bk = clamp(b / (T3 - 0.84), 0, 1);
      if (b > 0) { const q = t - T3, bp = q > 0, bw = bp && !a.calm ? Math.sin(q * 34) * 0.12 * Math.exp(-q * 9) : 0; at(c, mix(330, 390, bk), mix(-150, -185, bk) + rutsch * 0.9, 0, bp ? 1.22 + bw : 1, () => drawBall(c, s.skin, 0, 0, mix(14, 62, bk * bk), bp ? 0.5 : t * 9), bp ? 0.95 - bw : 1); }
    });
  },
  ton({ osc, noise }) {
    noise(0.36, 0.14, "highpass", 4200, 1, 0.08, 6500); osc("sine", 110, 30, 0.45, 0.9, T1); noise(0.35, 0.7, "lowpass", 1500, 0.8, T1, 180); osc("sine", 300, 1300, 0.26, 0.2, T1 + 0.02);
    noise(0.09, 0.8, "bandpass", 900, 0.7, T2, 400); osc("sine", 190, 70, 0.16, 0.7, T2); osc("sine", 260, 110, 0.12, 0.5, T3); noise(0.06, 0.4, "bandpass", 1200, 0.8, T3);
    osc("triangle", 1500, 620, 0.36, 0.2, 1.2); osc("sine", 1540, 640, 0.36, 0.12, 1.21);
  },
};
