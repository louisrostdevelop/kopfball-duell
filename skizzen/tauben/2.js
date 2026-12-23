// Gegengewicht: Der Taubenlaster will den Gegner anheben, kippt aber selbst hoch. Zwei Kollegen auf der Haube helfen nicht, erst die Dicke: RUMMS, Laster unten, Gegner oben
import { INK, L, TAU, at, back, blit, box, clamp, einmal, ell, eo, feld, inside, layer, mix, poly, rohr, shape, smooth, staub, strich } from "/skizzen/h.js";
import { WESTE, blaulicht, brezel, federn, feldX, fort, gegner, merke, platz, seil, taube } from "/skizzen/tauben/figur.js";
const RU = 0.8, R = 54, SP = [-104, -292];
const rad = (c, x, rot) => at(c, x, -30, rot, 1, () => blit(c, layer("tb-rad", -36, -36, 36, 36, q => { shape(q, ell(0, 0, 30), "#2b3355", INK, L); shape(q, ell(0, 0, 15), "#dfe6f2", INK, 4); q.beginPath(); for (let k = 0; k < 3; k++) { const w = k * TAU / 6; q.moveTo(Math.cos(w) * 11, Math.sin(w) * 11); q.lineTo(-Math.cos(w) * 11, -Math.sin(w) * 11); } strich(q, 4, INK); })));
const laster = () => layer("tb-laster", -130, -310, 270, 10, q => {
  // Kran
  rohr(q, u => { u.moveTo(-24, -70); u.lineTo(...SP); }, 17, "#ff8a1f"); rohr(q, u => { u.moveTo(18, -74); u.lineTo(-62, -186); }, 8, "#dfe6f2");
  q.setLineDash([12, 16]); q.beginPath(); q.moveTo(-26, -76); q.lineTo(SP[0] + 4, SP[1] + 12); strich(q, 6, "#fff"); q.setLineDash([]);
  shape(q, ell(SP[0], SP[1], 13), "#dfe6f2", INK, L);
  // Pritsche, Kabine, Haube
  const p = u => { u.moveTo(-74, -76); u.lineTo(26, -76); u.lineTo(26, -168); u.quadraticCurveTo(28, -186, 46, -186); u.lineTo(104, -186); u.quadraticCurveTo(116, -186, 120, -174); u.lineTo(138, -112); u.lineTo(222, -104); u.quadraticCurveTo(240, -100, 240, -80); u.lineTo(240, -32); u.lineTo(-74, -32); u.closePath(); };
  shape(q, p, WESTE, null);
  inside(q, p, () => {
    q.fillStyle = "#b8d41a"; q.fillRect(-80, -46, 330, 20); q.fillStyle = "#fff"; q.fillRect(-80, -72, 330, 20);
    q.fillStyle = "#ff8a1f"; for (let x = -90; x < 260; x += 40) { q.beginPath(); q.moveTo(x, -52); q.lineTo(x + 16, -72); q.lineTo(x + 36, -72); q.lineTo(x + 20, -52); q.fill(); }
    q.beginPath(); q.moveTo(-80, -72); q.lineTo(250, -72); q.moveTo(-80, -52); q.lineTo(250, -52); strich(q, 3.5, INK);
  });
  shape(q, p, null, INK, L + 1);
  shape(q, poly([[42, -170], [100, -170], [118, -112], [42, -112]]), "#24407c", INK, L);
  shape(q, ell(234, -84, 9, 12), "#fff8c8", INK, 4); shape(q, box(222, -44, 32, 16, 6), "#dfe6f2", INK, 4);
  for (const x of [0, 186]) shape(q, u => { u.arc(x, -30, 40, Math.PI, 0); u.closePath(); }, "#26356e", INK, 4);
});
export const react = { tb2: fort };
export default {
  dur: 1.6, still: 1.12, hoch: 352, react: { opp: "tb2" },
  start(s) { merke(s); s.X = platz(s, 260, 600, 80, 370); },
  front(c, s, a) {
    const t = s.t, k = t - RU, weg = clamp((t - 1.34) / 0.26, 0, 1) ** 2, da = eo(t / 0.32), kipp = back((t - 0.4) / 0.24);
    const rueck = q => (q > 0 ? 0.06 * Math.exp(-q * 14) : 0);
    let rot = -0.5 * kipp + rueck(t - 0.56) + rueck(t - 0.68) + (a.calm ? 0 : Math.sin(t * 24) * 0.012 * kipp);
    if (k > 0) rot = k < 0.07 ? mix(-0.5, 0.05, (k / 0.07) ** 2) : 0.05 * Math.exp(-(k - 0.07) * 12) * Math.cos((k - 0.07) * 30);
    const TX = s.X + 104 + (1 - da) * 900 + weg * 1300, holp = weg > 0 ? Math.sin(t * 50) * 3 : 0;
    einmal(s, "rumms", RU + 0.06, () => { a.shake(24); staub(s, a, s.X + 290, 110, 14); });
    // Punkt am Laster (dreht um die Hinterachse) ins Feld
    const ort = (x, y) => [TX + x * Math.cos(rot) - (y + 30) * Math.sin(rot), -30 + holp + x * Math.sin(rot) + (y + 30) * Math.cos(rot)];
    const [sx, sy] = ort(...SP), h = k > 0.04 ? back((k - 0.04) / 0.2) : 0, hops = k > 0 ? Math.exp(-k * 7) * Math.sin(k * 22) * 24 : 0;
    const gx = mix(mix(feldX(s, 1 - s.i), s.X - 60, smooth((t - 0.2) / 0.25)), sx, h) - weg * 40, gy = mix(-80, -150 - hops, h), sw = k > 0 ? Math.sin(k * 9) * 0.26 * Math.exp(-k * 1.6) + weg * 0.4 : 0;
    feld(c, s, () => {
      const haken = smooth((t - 0.24) / 0.14); if (haken > 0) seil(c, sx, sy, mix(sx, gx, haken), mix(sy + 40, gy - R * 1.3, haken), (1 - smooth((t - 0.36) / 0.08)) * 30);
      const opfer = () => gegner(c, s, gx, gy, R, sw, { dehn: 1 + 0.12 * kipp * (1 - h), fuss: h * (a.calm ? 0.25 : Math.sin(t * 12) * 0.35), look: h ? 0 : -0.5, dir: 1 });
      if (k <= 0) opfer();
      at(c, TX, -30 + holp, rot, 1, () => {
        c.translate(0, 30); blit(c, laster());
        // Fahrer im Fenster
        inside(c, poly([[44, -168], [99, -168], [116, -114], [44, -114]]), () => taube(c, 58, -78 + (a.calm ? 0 : Math.sin(t * 20) * 2), 0.62, { sitzt: true, art: k > 0 ? "starr" : t > 0.42 ? "hoch" : "starr" }, t, a.calm));
        rad(c, 0, TX / 30); rad(c, 186, TX / 30);
        blaulicht(c, 74, -186, 1.05, t, a.calm);
      });
      // zwei Leichtgewichte, dann die Dicke: alle kommen flach von vorn angeflogen. Eins klemmt danach unter ihr fest
      [[148, 0.56], [206, 0.68]].forEach(([x, t0], i) => {
        const f = clamp((t - t0 + 0.18) / 0.18, 0, 1); if (f <= 0) return;
        const m = i ? smooth(k / 0.06) : smooth(k / 0.28), [zx, zy] = ort(mix(x, i ? 262 : -34, m), mix(-104, i ? -84 : -76, m) - (i ? 0 : Math.sin(m * Math.PI) * 90));
        taube(c, zx + (1 - f) * 460, zy - 9 * (1 - (i ? m : 0)), 0.56, { flug: f < 1 || (!i && m > 0 && m < 1) ? 1 : 0, sitzt: i && k > 0, rot: rot * f + (i ? m * 0.2 : 0), art: i || k < 0.28 ? "mueh" : "starr", ph: i * 1.7 }, t, a.calm);
      });
      if (t > RU - 0.22) {
        const f = clamp((t - RU + 0.22) / 0.22, 0, 1), st = k > 0 ? 0.3 * Math.exp(-k * 8) * Math.cos(k * 24) : -0.08, [zx, zy] = ort(190, -104);
        taube(c, zx + (1 - f) * 560, zy, 0.98, { sitzt: k > 0, flug: k > 0 ? 0 : 1, rot: rot * f, breit: 1.3 + st * 0.6, hoch: 1 - st, art: "satt", ph: 3 }, t, a.calm);
        if (k > 0) { const [bx, by] = ort(276, -186); brezel(c, bx, by + (a.calm ? 0 : Math.sin(t * 17) * 4), 1, 0.3); }
      }
      if (k > 0) opfer();
      federn(c, TX + 180, -130, k, a.calm ? 0 : 8);
    });
  },
};
