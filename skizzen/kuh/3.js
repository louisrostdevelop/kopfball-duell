// Jubelkühe: drei Kühe mit Pompons, die Welle läuft durch und bleibt an der mittleren hängen; sie kaut; ihr Jubel kommt, als alle weg sind
import { INK, TAU, L, back, blit, box, ell, einmal, eo, feld, frei, inside, layer, mix, at, rohr, shape, smooth, star, staub } from "/skizzen/h.js";
import { FELL, SCHATTEN, FLECK, blume, glocke, halme, kopf, zuck } from "/skizzen/kuh/figur.js";
const pompon = (c, x, y, rot, col, sc = 1) => at(c, x, y, rot, sc, () => blit(c, layer("kuh-pompon" + col, -48, -48, 48, 48, q => { const l = []; for (let i = 0; i < 26; i++) { const w = i * 2.4, r = 30 * (1 - i / 34); l.push([Math.cos(w) * r, Math.sin(w) * r, w, i % 3 ? col : "#fff"]); } for (const [x, y, w] of l) shape(q, ell(x, y, 14, 7, w), INK, INK, 8); for (const [x, y, w, f] of l) shape(q, ell(x, y, 14, 7, w), f, "rgba(20,10,50,.45)", 2); })));
const leib = f => layer("kuh-leib" + f, -90, -190, 90, 12, c => {
  for (const x of [-34, 34]) { shape(c, box(x - 19, -50, 38, 46, 8), FELL, INK, L); shape(c, box(x - 24, -22, 48, 22, [12, 12, 5, 5]), "#3b3145", INK, L); }
  const b = q => { q.moveTo(0, -182); q.bezierCurveTo(54, -182, 78, -110, 74, -70); q.bezierCurveTo(70, -28, 30, -26, 0, -26); q.bezierCurveTo(-30, -26, -70, -28, -74, -70); q.bezierCurveTo(-78, -110, -54, -182, 0, -182); q.closePath(); };
  shape(c, b, FELL, null); inside(c, b, () => { c.fillStyle = SCHATTEN; c.beginPath(); c.ellipse(74, -80, 24, 90, 0, 0, TAU); c.fill(); shape(c, ell(-58 * f, -120, 36, 30, 0.4), FLECK, null); shape(c, ell(52 * f, -46, 36, 24, -0.3), FLECK, null); shape(c, ell(0, -70, 34, 30), "#ffd9d4", null); }); shape(c, b, null, INK, 6);
});
/** arm 0 hängt, 1 hoch; f: Spiegelung der Flecken */
function kuh(c, x, k, f, col, arm, hop, o, extra) {
  if (k < 0.03) return; const st = 1 + hop.st;
  c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(x, 3, 82 * Math.min(1, k), 10, 0, 0, TAU); c.fill();
  at(c, x, -hop.y, hop.rot || 0, Math.min(1, k * 1.6) / Math.sqrt(st), () => {
    blit(c, leib(f));
    const arme = [-1, 1].map(g => { const q = arm[g < 0 ? 0 : 1]; return { g, hx: g * mix(84, 98, q), hy: mix(-72, -268, q), q }; });
    for (const { g, hx, hy, q } of arme) rohr(c, u => { u.moveTo(g * 48, -142); u.quadraticCurveTo(g * mix(84, 104, q), mix(-130, -170, q), hx, hy); }, 23, FELL);
    rohr(c, q => { q.moveTo(-34, -160); q.quadraticCurveTo(0, -138, 34, -160); }, 11, col); glocke(c, 0, -146, o.bim || 0, 0.62);
    at(c, 0, -226, o.neig || 0, 0.66, () => kopf(c, o)); for (const { g, hx, hy, q } of arme) pompon(c, hx, hy, g * 0.3 + q * o.w, col);
    extra?.();
  }, st * Math.max(0.03, k));
}
export default {
  dur: 1.6, still: 1.05, hoch: 338,
  start(s) { s.X = frei(s, [580, 520, 640, 460, 340], 60); s.X = Math.max(330, s.X); },
  back(c, s, a) {
    const t = s.t, rein = i => back((t - 0.05 - i * 0.05) / 0.26);
    const sprung = t0 => { const u = (t - t0) / 0.3, y = u > 0 && u < 1 ? Math.sin(u * Math.PI) * 26 : 0; return { y, st: u > -0.3 && u < 0 ? -0.12 * Math.sin((u + 0.3) / 0.3 * Math.PI) : u >= 1 && u < 1.3 ? -0.08 * Math.sin((u - 1) / 0.3 * Math.PI) : 0 }; };
    const blickt = smooth((t - 0.8) / 0.1), weg = i => 1 - eo((t - 1.3 - i * 0.03) / 0.16), kau = Math.sin(t * 11), z = zuck(t, 1.0);
    einmal(s, "da", 0.1, () => staub(s, a, s.X, 330, 14));
    feld(c, s, () => {
      [[-1, 0.36], [1, 0.52]].forEach(([g, t0], i) => { const auf = back((t - t0) / 0.18), hop = sprung(t0);
        kuh(c, s.X + g * 238, rein(i * 2) * weg(i), g, s.col, [auf, auf], hop, { froh: true, lid: 0, blick: [mix(0, -g * 12, blickt), mix(-4, 2, blickt)], dreh: -g * 0.7 * blickt, neig: -g * 0.1 * blickt, w: Math.sin(t * 22) * 0.25 * (1 - blickt) }, () => {
          if (blickt > 0.5) at(c, g * 34, -292 + ((t - 0.85) * 50), 0, blickt, () => shape(c, q => { q.moveTo(0, -16); q.quadraticCurveTo(14, 6, 0, 10); q.quadraticCurveTo(-14, 6, 0, -16); q.closePath(); }, "#8fdcff", INK, 4));
        }); });
      // die Mittlere: nichts. Am Ende hebt sie einen Pompon.
      const spaet = back((t - 1.36) / 0.14), ab = 1 - eo((t - 1.52) / 0.08);
      kuh(c, s.X, rein(1) * ab, 1, s.col, [0, t > 1.36 ? spaet : 0], { y: 0, st: 0 }, { kau, zuck: z, lid: t > 1.14 && t < 1.21 ? 1 : 0.38, bim: z * 0.5, w: 0, maul: q => { halme(q, -26 + kau * 16, 98, 5, 44, -10 + kau * 6); blume(q, -56 + kau * 16, 140, 9); } });
    });
  },
  front() {},
};
