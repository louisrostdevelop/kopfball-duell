// Tornado B „Softeis“: Der Wirbel dreht sich in Eisfarben hoch, erstarrt mit einem Plopp zum Riesen-Softeis; das Konfetti
// bleibt als Streusel kleben, der Ball landet als Kirsche obenauf. Dem Gegner klatscht ein kleines Eis auf den Kopf.
import { ENDE, INK, TAU, L, feld, frei, aus, mix, at, einmal, staub, strich, rohr, shape, inside, ell, poly, layer, blit, back, eo, smooth, clamp, rng, shade, star, welt, drawBall } from "../kit.js";
import { wirbel, schnipsel, schnitt, wurf } from "./wirbel.js";
const EIS = ["#ff7fb4", "#fff1d6", "#ff4f8f", "#7fe6d0", "#fff1d6"], STREU = ["#ffd83a", "#27c7e8", "#ff3b4e", "#8a4dff", "#ffffff"];
const PLOPP = 0.62, KIRSCHE = 0.9, SPITZE = -326;
// Eisstufen: y, halbe Breite, halbe Höhe
const STUFEN = [[-172, 132, 34], [-218, 110, 32], [-260, 80, 28], [-294, 48, 22]];
function waffel(k, col) {
  const p = q => { q.moveTo(-104, -156); q.lineTo(-13, -8); q.quadraticCurveTo(0, 10, 13, -8); q.lineTo(104, -156); q.closePath(); };
  shape(k, p, "#f2a94a", INK, L + 2);
  inside(k, p, () => {
    k.fillStyle = "#d47f2b"; k.beginPath(); k.moveTo(30, -160); k.lineTo(120, -160); k.lineTo(4, 10); k.fill();
    k.beginPath(); for (let i = -9; i < 10; i++) { k.moveTo(i * 27, -170); k.lineTo(i * 27 + 90, 10); k.moveTo(i * 27, -170); k.lineTo(i * 27 - 90, 10); } strich(k, 4.5, "#a9591b");
    // Papiermanschette in der Farbe des Schützen
    k.beginPath(); k.moveTo(-120, -92); k.lineTo(0, -112); k.lineTo(120, -92); k.lineTo(0, 30); k.closePath(); k.fillStyle = col; k.fill(); strich(k, L, INK); k.fillStyle = shade(col, -0.25); k.beginPath(); k.moveTo(0, -109); k.lineTo(120, -90); k.lineTo(0, 30); k.fill();
    shape(k, star(0, -66, 25, 11), "#fff", INK, 4);
  });
  shape(k, p, null, INK, L + 2);
}
function eis(k) {
  STUFEN.forEach(([y, w, h], i) => {
    const p = q => { q.moveTo(-w, y + 8); q.bezierCurveTo(-w - 14, y - h * 0.9, -w * 0.4, y - h * 1.1, 0, y - h * 1.15); q.bezierCurveTo(w * 0.6, y - h * 1.4, w + 18, y - h * 1.1, w, y - 6); q.bezierCurveTo(w * 0.9, y + h, w * 0.3, y + h * 1.15, 0, y + h * 1.15); q.bezierCurveTo(-w * 0.5, y + h * 1.2, -w * 0.95, y + h, -w, y + 8); };
    const col = i % 2 ? "#fff1d6" : "#ff7fb4";
    shape(k, p, col, INK, L + 2);
    inside(k, p, () => { k.fillStyle = i % 2 ? "#f0cfa4" : "#e84f8f"; k.beginPath(); k.moveTo(-w, y + h * 0.7); k.quadraticCurveTo(w * 0.4, y + h * 0.9, w + 20, y - h * 0.6); k.lineTo(w + 20, y + 60); k.lineTo(-w, y + 60); k.fill(); k.beginPath(); k.moveTo(-w * 0.78, y - h * 0.1); k.quadraticCurveTo(-w * 0.6, y - h * 0.65, -w * 0.18, y - h * 0.75); strich(k, 9, i % 2 ? "#fff" : "#ffc6de"); });
    shape(k, p, null, INK, L + 2);
  });
  // Tropfen über den Waffelrand
  shape(k, q => { q.moveTo(-104, -152); for (const [x, d] of [[-78, 34], [-48, 14], [-20, 26], [10, 10]]) { q.lineTo(x - 13, -146); q.lineTo(x - 13, -146 + d); q.arc(x, -146 + d, 13, Math.PI, 0, true); q.lineTo(x + 13, -146); } q.lineTo(30, -160); }, "#ff7fb4", INK, L);
  k.fillStyle = "#ff7fb4"; k.fillRect(-98, -164, 126, 15);
  const r = rng(31), l = STREU.map(() => []); let n = 0;
  for (const [y, w, h] of STUFEN) for (let i = 0; i < w / 9; i++) { const x = r(-0.86, 0.86) * w; if (y === -218 && Math.abs(x) < 78 || y === -260 && Math.abs(x) < 40 && i % 2) continue; l[n++ % 5].push([x, y + r(-0.6, 0.6) * h, 7.5, r(0, 6)]); }
  schnitt(k, l, STREU);
}
export default {
  dur: ENDE, still: 1.15, hoch: 372, ball: true, react: { opp: ["tornadoEis", 1.0] },
  reaktionen: {
    // kleines Eis kopfüber auf dem Kopf: Waffel als Hut, Eis läuft herunter
    tornadoEis: (p, r, k, e) => ({ mood: "sad", rot: Math.sin(k * 14) * 0.08 * Math.max(0, 1 - k * 2.5), front: c => {
      const q = Math.min(1, k * 7), f = 1 + 0.3 * Math.sin(Math.min(1, Math.max(0, k * 5 - 0.6)) * Math.PI);
      c.save(); c.globalAlpha = k < 1 ? 1 : e; c.lineJoin = "round"; c.translate(p.x, p.y - r * 0.72 - (1 - q) * 120); c.scale(r / 50 * f, r / 50 / f);
      const tr = 22 * Math.min(1, k * 2.5);
      shape(c, poly([[-32, -22], [32, -22], [9, -98]]), "#f2a94a", INK, 5); inside(c, poly([[-32, -22], [32, -22], [9, -98]]), () => { c.beginPath(); for (let i = -4; i < 6; i++) { c.moveTo(i * 17, -20); c.lineTo(i * 17 + 40, -100); c.moveTo(i * 17, -20); c.lineTo(i * 17 - 40, -100); } strich(c, 4, "#b8651f"); });
      shape(c, u => { u.moveTo(-50, 4); u.bezierCurveTo(-54, -44, 54, -44, 50, 4); for (const [x, d] of [[37, 1], [12, 0.2], [-13, 0.7], [-37, 0.35]]) { u.lineTo(x + 13, 4 + tr * d); u.arc(x, 4 + tr * d, 12.5, 0, Math.PI); } u.closePath(); }, "#7fe6d0", INK, 5);
      c.beginPath(); c.moveTo(-34, -8); c.quadraticCurveTo(-28, -24, -8, -26); strich(c, 7, "#d8fff5"); c.restore();
    } }),
  },
  start(s, a) { s.X = frei(s, [205, 470, 800, 960], 120); a.shake(12); staub(s, a, s.X, 120, 12, "rgba(255,200,225,.75)"); },
  back(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s, 0.18);
    einmal(s, "plopp", PLOPP, () => { a.shake(22); staub(s, a, X, 110, 14, "rgba(255,241,214,.85)"); });
    einmal(s, "kirsche", KIRSCHE, () => a.shake(10));
    feld(c, s, () => {
      c.translate(X, 0);
      if (t < PLOPP) {
        // Trichter; kurz vor dem Plopp dreht sich die Form in Waffel und Eis um
        const m = smooth((t - 0.44) / 0.17), h = 340 * back(t / 0.3), trichter = q => 14 + 150 * q ** 0.95, form = q => (q < 0.45 ? 10 + 215 * q : 134 * (1 - (q - 0.45) / 0.56) ** 0.75);
        const o = { t, h, b: q => mix(trichter(q), form(q), m), n: 10, farben: EIS, sw: 20 * (1 - m), innen: "#b8326b", tempo: 12, zipfel: 24 * (1 - m) };
        schnipsel(c, o, a.n(40), false, 1.6, STREU); wirbel(c, o); schnipsel(c, o, a.n(36), true, 1.5, STREU);
        const w = t * 11; at(c, Math.cos(w) * 185 * (1 - m * 0.3), -190 - t * 140 + Math.sin(w) * 26, 0, Math.min(1, t * 6), () => drawBall(c, s.skin, 0, 0, 30, t * 9));
        return;
      }
      const k = t - PLOPP, sq = 1 - 0.16 * Math.exp(-k * 9) * Math.cos(k * 26) - 0.07 * Math.exp(-Math.max(0, t - KIRSCHE) * 10) * (t > KIRSCHE ? Math.cos((t - KIRSCHE) * 24) : 0), ruh = a.calm ? 0 : Math.sin(k * 7) * 0.025;
      if (a.hi) { c.globalAlpha = s.deck * 0.5 * weg; c.fillStyle = "#fff6c9"; c.beginPath(); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU + (a.calm ? 0 : t * 0.5); c.moveTo(0, -200); c.lineTo(Math.cos(w) * 300, -200 + Math.sin(w) * 190); c.lineTo(Math.cos(w + 0.3) * 300, -200 + Math.sin(w + 0.3) * 190); } c.fill(); c.globalAlpha = s.deck; }
      if (!a.calm) wurf(c, k, a.n(46), 0, -200, [-1300, 1300], [-900, 200], 3, STREU, weg);
      at(c, 0, 4, ruh, 1, () => {
        c.scale(weg * (2 - sq) * 1.2, weg * sq);
        // Waffelröllchen steckt hinten im Eis
        at(c, 74, -262, 0.42, 1, () => { shape(c, k2 => k2.rect(-13, -70, 26, 120), "#c9762b", INK, L); c.beginPath(); for (let y = -58; y < 50; y += 24) { c.moveTo(-10, y + 8); c.lineTo(10, y - 6); } strich(c, 6, "#6d3512"); });
        blit(c, layer("to-waffel" + s.col, -125, -175, 125, 16, q => waffel(q, s.col)));
        blit(c, layer("to-eis", -165, -335, 165, -90, eis));
        // Gesicht: schaut der Kirsche entgegen, dann strahlt es
        const froh = t > KIRSCHE + 0.03;
        for (const f of [-1, 1]) {
          if (froh) { c.beginPath(); c.arc(f * 32, -210, 13, Math.PI * 1.08, Math.PI * 1.92); strich(c, 8, INK); }
          else { shape(c, ell(f * 32, -218, 13, 16), INK, null); shape(c, ell(f * 32 + 2, -226, 6), "#fff", null); }
          shape(c, ell(f * 58, -200, 12, 8), "#ff9dbd", null);
        }
        shape(c, q => { q.arc(0, -207, froh ? 17 : 8, 0, froh ? Math.PI : TAU); q.closePath(); }, "#7a1238", INK, 5);
        // Ball als Kirsche mit Stiel
        const bk = clamp((t - PLOPP) / (KIRSCHE - PLOPP), 0, 1), y = SPITZE - 4 - Math.sin(bk * Math.PI) * 8 + 90 * (1 - bk) ** 2, x = mix(215, 0, bk);
        at(c, x, a.calm ? SPITZE - 4 : y, (1 - bk) * 5, 0.96, () => { rohr(c, q => { q.moveTo(2, -26); q.quadraticCurveTo(8, -46, 28, -48); }, 6, "#4fb53c"); drawBall(c, s.skin, 0, 0, 33, 0); shape(c, q => { q.moveTo(8, -40); q.quadraticCurveTo(-26, -58, -34, -34); q.quadraticCurveTo(-12, -26, 8, -40); }, "#62d048", INK, 4); });
      });
    });
  },
  front() {},
  ton({ osc, noise }) {
    noise(0.6, 0.45, "bandpass", 350, 1.5, 0, 2400); osc("sine", 180, 720, 0.55, 0.16, 0.05);
    osc("sine", 720, 120, 0.12, 0.6, PLOPP); noise(0.14, 0.4, "lowpass", 900, 1, PLOPP, 300);
    [1319, 1568, 2093].forEach((f, i) => osc("sine", f, f, 0.22, 0.16, KIRSCHE + i * 0.07)); noise(0.16, 0.45, "lowpass", 700, 2, 1.05, 200);
  },
};
