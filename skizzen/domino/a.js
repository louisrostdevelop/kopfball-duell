// Domino A „Durchs Loch“: Die Steine werden immer größer, der letzte ist haushoch und klatscht über den Gegner. Der steht
// heil im Auge des Steins, und dahinter kommt der goldene Stein mit dem Torschützen zum Vorschein.
import { ENDE, G, GOAL_W, W, INK, L, TAU, COL, feld, welt, aus, at, einmal, staub, shape, box, star, layer, blit, drawHead, drawBall, back, eo, clamp, smooth, mix, glow, rand, shade } from "../kit.js";
import { stein, reihe, kipp } from "./stein.js";
const HOCH = 320, BR = 104, LOCH = 52, FALL = 0.6, AUF = 0.84, U0 = 0.27;
/** Punkt der großen Platte: v quer -1..1, u hoch 0..1, w Kippwinkel zum Betrachter */
const platte = w => (v, u) => { const si = Math.sin(w); return [v * BR * (1 + 0.42 * u * si), -14 - u * HOCH * (Math.cos(w) - 0.18 * si)]; };
const kreis = (c, P, v, u, r) => { for (let k = 0; k <= 22; k++) { const g = k / 22 * TAU, q = P(v + Math.cos(g) * r / BR, u + Math.sin(g) * r / HOCH); if (k) c.lineTo(...q); else c.moveTo(...q); } c.closePath(); };
const PUNKTE = [[-.62, .1], [.62, .1], [-.62, .43], [.62, .43], [-.55, .62], [.55, .62], [-.55, .9], [.55, .9], [0, .76]];
function malePlatte(c, w, s, hub) {
  const P = platte(w), d = 26 * Math.sin(w), hinten = Math.cos(w) - 0.18 * Math.sin(w) < 0, col = hinten ? s.col : "#fff6dc", rand0 = q => { [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([v, u], i) => { const p = P(v, u); if (i) q.lineTo(...p); else q.moveTo(...p); }); q.closePath(); };
  c.save(); c.translate(0, -hub);
  if (d > 1) { c.save(); c.beginPath(); rand0(c); kreis(c, P, 0, U0, LOCH); c.fillStyle = shade(s.col, -0.4); c.fill("evenodd"); c.lineWidth = L + 2; c.strokeStyle = INK; c.stroke(); c.translate(0, -d); }
  c.beginPath(); rand0(c); kreis(c, P, 0, U0, LOCH); c.fillStyle = col; c.fill("evenodd"); c.lineWidth = L + 2; c.strokeStyle = INK; c.stroke();
  c.fillStyle = hinten ? "#fff" : INK; c.beginPath(); for (const [v, u] of PUNKTE) kreis(c, P, v, u, 19); c.fill();
  c.beginPath(); c.moveTo(...P(-.82, .52)); c.lineTo(...P(.82, .52)); c.lineWidth = 6; c.stroke();
  if (d > 1) c.restore(); c.restore();
}
export default {
  dur: ENDE, still: 1.12, hoch: 345, ball: true, react: { opp: ["grey", AUF] },
  start(s) {
    const geg = Math.abs(s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)); s.gx = geg;
    const X = geg / s.ende; s.um = X < 330 ? -1 : 1;      // steht der Gegner zu nah am Tor, kommt die Reihe von der anderen Seite
    s.reihe = []; let x = -BR - 62, h = 232;
    while (x > -Math.max(400, X + 20) && h > 20) { s.reihe.unshift({ x, h }); h = Math.max(34, h * 0.77); x -= h * 0.5 + 8; }
    const n = s.reihe.length; s.reihe.forEach((r, i) => { r.t0 = 0.1 + 0.36 * (i / (n - 1)) ** 0.9; r.ende = [0.25, 0.62, 0.92, 1.1][n - 1 - i] || 1.18; r.d = (0.17 + 0.1 * i / n) * Math.sqrt(r.ende / 1.18); r.n = [1 + (i * 2) % 6, 1 + (i * 3 + 2) % 6]; });
  },
  back(c, s, a) {
    const t = s.t, X = s.gx / s.gr, weg = aus(s, 0.18), f = { kante: "#fffaf0", oben: "#fff", vorn: "#e9dcc0", hinten: s.col, auge: INK, augeH: "#fff" };
    einmal(s, "los", 0.12, () => a.shake(8));
    feld(c, s, () => {
      c.translate(X, 0);
      // goldener Stein, erst verdeckt
      if (t > FALL) {
        const p = eo((t - AUF) / 0.16), huepf = a.calm ? 0 : Math.abs(Math.sin(clamp((t - AUF) / 0.3, 0, 1) * Math.PI)) * 16;
        c.save(); c.translate(0, -8 - huepf); c.scale(weg, weg);
        if (t > AUF - 0.1) { c.fillStyle = "rgba(255,241,160,.6)"; c.beginPath(); for (let k = 0; k < 11; k++) { const g = k / 11 * TAU + (a.calm ? 0 : t * 0.5), r = 290 * p; c.moveTo(0, -180); c.lineTo(Math.cos(g) * r, Math.max(-335, -180 + Math.sin(g) * r)); c.lineTo(Math.cos(g + .26) * r, Math.max(-335, -180 + Math.sin(g + .26) * r)); } c.fill(); }
        blit(c, layer("do-a-gold" + s.ch + s.i, -130, -330, 130, 10, q => {
          shape(q, box(-84, -308, 188, 312, 16), "#c98a00", INK, L + 1); shape(q, box(-98, -312, 188, 312, 16), COL.gold, INK, L + 1);
          q.fillStyle = "#fff6b8"; q.fillRect(-84, -304, 160, 9); q.fillStyle = "#ffc21a"; q.fillRect(-92, -26, 176, 20);
          shape(q, box(-82, -140, 156, 8, 4), INK, null);
          for (const x of [-56, -4, 48]) for (const y of [-106, -44]) shape(q, star(x, y, 9, 20), "#fff", INK, 4);
          drawHead(q, s.ch, -4, -212, 60, { dir: 1, mood: "happy", look: 0, t: 0 });
        }));
        c.restore();
      }
      if (t < FALL) { const auf = back(t / 0.2); c.save(); c.scale(1, Math.max(0.02, auf)); malePlatte(c, t > 0.5 ? 0.1 * smooth((t - .5) / .1) : 0, s, 0); c.restore(); }
      else if (t >= AUF) { c.save(); c.translate(0, (1 - weg) * 70); malePlatte(c, Math.PI / 2, s, 0); c.restore(); }
      // wachsende Reihe
      c.scale(s.um, 1);
      const l = s.reihe.map(r => ({ ...r, w: kipp((t - r.t0) / r.d, r.ende) }));
      reihe(l, (r, i) => { const g = back((t + 0.1 - i * 0.012) / 0.2) * weg; if (g > 0.03) at(c, r.x, 0, 0, g, () => stein(c, 0, 0, r.h, r.w, f, r.n)); });
    });
    einmal(s, "rums", AUF, () => { a.shake(28); staub(s, a, X, 210, 26, "rgba(255,250,230,.75)"); });
  },
  front(c, s, a) {
    const t = s.t, X = s.gx / s.gr, weg = aus(s, 0.18);
    feld(c, s, () => {
      c.save(); c.translate(X, 0);
      if (t >= FALL && t < AUF) malePlatte(c, 0.1 + (Math.PI / 2 - 0.1) * ((t - FALL) / (AUF - FALL)) ** 2.2, s, 0);
      else if (t >= AUF) {   // nur die vordere Hälfte: der Gegner steckt im Loch
        c.save(); c.translate(0, (1 - weg) * 70); const y = platte(Math.PI / 2)(0, U0)[1] - 26;
        c.beginPath(); c.rect(-300, y, 600, 200); kreis(c, (v, u) => { const p = platte(Math.PI / 2)(v, u); return [p[0], p[1] - 26]; }, 0, U0, LOCH - 2); c.clip("evenodd");
        malePlatte(c, Math.PI / 2, s, 0); c.restore();
      }
      // Ball: stößt die Reihe an, reitet auf der Welle, plumpst dem Gegner auf den Kopf
      const r = s.reihe, z = r[r.length - 1], kopf = -98 / s.gr * 1.18 - 22; let x, y;
      if (t < 0.12) { x = s.um * (mix(r[0].x - 90, r[0].x - 26, t / 0.12)); y = -20; }
      else if (t < 0.5) { const k = (t - 0.12) / 0.38, i = k * (r.length - 1), j = Math.floor(i), p = r[j], q = r[Math.min(j + 1, r.length - 1)]; x = s.um * mix(p.x, q.x, i - j); y = -mix(p.h, q.h, i - j) - 22 - Math.abs(Math.sin(i * Math.PI)) * 12; }
      else { const k = clamp((t - 0.5) / 0.5, 0, 1); x = s.um * mix(z.x, 0, k); y = mix(-z.h - 22, kopf, k * k) - Math.sin(k * Math.PI) * 50; if (t > 1 && !a.calm) y -= Math.abs(Math.sin((t - 1) * 11)) * 22 * Math.max(0, 1 - (t - 1) * 2.4); }
      drawBall(c, s.skin, x, Math.max(-318, y), 23 * weg, t < 1 ? t * 14 * s.um : 14 * s.um);
      c.restore();
    });
  },
  ton({ osc, noise }) {
    for (let i = 0; i < 8; i++) { const t = 0.12 + 0.36 * (i / 7) ** 0.9; osc("triangle", 900 - i * 90, 500 - i * 50, 0.07, 0.3, t); noise(0.04, 0.3, "bandpass", 2400 - i * 230, 2, t); }
    osc("sine", 420, 90, 0.24, 0.2, 0.6); osc("sine", 90, 30, 0.45, 0.8, 0.84); noise(0.3, 0.5, "lowpass", 800, 1, 0.84, 160); osc("sine", 300, 620, 0.12, 0.3, 1.0); [784, 988, 1175].forEach((f, i) => osc("triangle", f, f, 0.4, 0.09, 0.94 + i * 0.05));
  },
};
