// Verstärkung: Drei Tauben zerren vergeblich am Gegner. Da rauscht Mutti herein, riesig, WUMM, und hebt ihn mit dem Schnabel hoch wie ein Kätzchen. Die Kleinen salutieren
import { INK, L, TAU, at, back, blit, clamp, einmal, ell, eo, feld, inside, layer, lin, mix, poly, rohr, shape, smooth, staub, strich } from "/skizzen/h.js";
import { D, F, FUSS, H, WESTE, blaulicht, federn, feldX, fort, gegner, merke, platz, seil, taube } from "/skizzen/tauben/figur.js";
const WU = 0.72, R = 52;
const bauch = u => { u.moveTo(-54, -262); u.bezierCurveTo(-60, -214, -168, -190, -160, -96); u.bezierCurveTo(-154, -22, -80, -14, 0, -14); u.bezierCurveTo(80, -14, 154, -22, 160, -96); u.bezierCurveTo(168, -190, 60, -214, 54, -262); u.closePath(); };
const mutti = () => layer("tb-mutti", -190, -290, 190, 8, q => {
  for (const f of [-1, 1]) rohr(q, u => { u.moveTo(f * 62, -20); u.lineTo(f * 62, -8); u.moveTo(f * 62 - 34, -6); u.lineTo(f * 62 + 34, -6); }, 13, FUSS);
  shape(q, bauch, F, null);
  inside(q, bauch, () => {
    q.fillStyle = lin(q, -262, -196, [[0, "#39c79a"], [0.6, "#7d7be0"], [1, "#a068e0"]]); q.fillRect(-170, -262, 340, 74);
    q.fillStyle = WESTE; q.beginPath(); q.moveTo(-190, -210); q.quadraticCurveTo(0, -150, 190, -210); q.lineTo(190, -44); q.quadraticCurveTo(0, -18, -190, -44); q.fill();
    q.fillStyle = "#b8d41a"; q.beginPath(); q.moveTo(-190, -64); q.quadraticCurveTo(0, -34, 190, -64); q.lineTo(190, -40); q.quadraticCurveTo(0, -12, -190, -40); q.fill();
    q.beginPath(); q.moveTo(-190, -104); q.quadraticCurveTo(0, -68, 190, -104); strich(q, 32, "#ff8a1f"); strich(q, 18, "#fff");
    q.beginPath(); q.moveTo(-190, -210); q.quadraticCurveTo(0, -150, 190, -210); q.moveTo(-190, -44); q.quadraticCurveTo(0, -18, 190, -44); q.moveTo(0, -180); q.lineTo(0, -30); strich(q, L, INK);
  });
  shape(q, bauch, null, INK, L + 1);
  // angelegte Flügel
  for (const f of [-1, 1]) { shape(q, u => { u.moveTo(f * 112, -190); u.bezierCurveTo(f * 178, -180, f * 192, -92, f * 158, -28); u.quadraticCurveTo(f * 148, -40, f * 142, -34); u.quadraticCurveTo(f * 130, -48, f * 126, -46); u.bezierCurveTo(f * 118, -90, f * 134, -140, f * 112, -190); }, H, INK, L); q.beginPath(); q.moveTo(f * 156, -120); q.quadraticCurveTo(f * 162, -90, f * 150, -58); strich(q, 4, D); }
});
const muttiKopf = () => layer("tb-mkopf", -90, -84, 90, 70, q => {
  shape(q, ell(0, 0, 60, 52), F, INK, L + 1);
  // Glubschaugen, jedes schaut woandershin
  for (const f of [-1, 1]) { shape(q, ell(f * 42, 4, 24, 25), "#ff9a1f", INK, L); shape(q, ell(f * 42, 4, 15, 16), "#ffd76a", null); shape(q, ell(f * 42 + (f > 0 ? 5 : -3), f > 0 ? 8 : 2, 7.5), INK, null); shape(q, ell(f * 42 + (f > 0 ? 8 : 0), f > 0 ? 4 : -2, 2.6), "#fff", null); }
  shape(q, u => { u.moveTo(-62, -22); u.quadraticCurveTo(-60, -62, 0, -62); u.quadraticCurveTo(60, -62, 62, -22); u.quadraticCurveTo(0, -36, -62, -22); }, "#26356e", INK, L);
  q.beginPath(); q.moveTo(-58, -34); q.quadraticCurveTo(0, -48, 58, -34); strich(q, 6, WESTE);
  shape(q, u => { u.moveTo(-48, -27); u.quadraticCurveTo(0, -14, 48, -27); u.quadraticCurveTo(0, -36, -48, -27); }, "#18224d", INK, 4);
});
export const react = { tb3: fort };
const KLEIN = [[-190, -150, 0], [0, -196, 1.4], [190, -150, 2.7]];
export default {
  dur: 1.6, still: 1.12, hoch: 364, react: { opp: "tb3" },
  start(s) { merke(s); s.X = platz(s, 300, 740, 170, 170); },
  front(c, s, a) {
    const t = s.t, k = t - WU, weg = clamp((t - 1.36) / 0.24, 0, 1) ** 2, da = eo(t / 0.32), g0 = feldX(s, 1 - s.i), X = mix(g0, s.X, smooth((t - 0.5) / 0.22));
    const fall = eo((t - 0.48) / 0.24), VX = (1 - fall) * 1000, st = k > 0 ? 0.2 * Math.exp(-k * 10) * Math.cos(k * 24) : 0, heb = back((k - 0.14) / 0.2), zerr = smooth((t - 0.3) / 0.08) * (1 - smooth((t - 0.58) / 0.06));
    einmal(s, "wumm", WU, () => { a.shake(28); staub(s, a, s.X, 200, 20); });
    const mx = X + weg * 1300, watsch = weg > 0 ? Math.sin(t * 34) * 0.06 : 0, prall = k > 0 && k < 0.2 ? Math.sin(k / 0.2 * Math.PI) * 34 : 0;
    feld(c, s, () => {
      if (t > 0.48) { c.fillStyle = "rgba(0,0,20,.36)"; c.beginPath(); c.ellipse(mx + VX, 4, 175, 15, 0, 0, TAU); c.fill(); }
      const nick = k > 0 && k < 0.34 ? Math.sin(clamp((k - 0.03) / 0.3, 0, 1) * Math.PI) * 62 : 0;
      const hebt = k < 0 ? Math.sin(fall * Math.PI) * 22 : 0, ky = -252 * (1 - st) + nick, kx = 0;
      if (t > 0.48) at(c, mx + VX, -hebt, watsch - (1 - fall) * 0.25, 1, () => {
        at(c, 0, 0, 0, 1 + st * 0.6, () => blit(c, mutti()), 1 - st);
        at(c, kx, ky, k > 0.4 && !a.calm ? Math.sin(t * 6) * 0.05 : 0, 1, () => { blaulicht(c, 0, -60, 1.25, t, a.calm); blit(c, muttiKopf()); });
      });
      // der Gegner: am Boden gezerrt, dann am Schnabel
      const gy = k > 0.14 ? mix(-78, -122, heb) : -78 - prall, sw = heb > 0 && k > 0.14 ? Math.sin((k - 0.14) * 10) * 0.2 * Math.exp(-(k - 0.14) * 1.8) - weg * 0.4 : Math.sin(t * 40) * 0.03 * zerr;
      gegner(c, s, mx, gy, R, sw, { dehn: 1 + 0.16 * zerr, fuss: k > 0.14 ? (a.calm ? 0.25 : Math.sin(t * 12) * 0.35) : 0, look: k > 0 ? -1.4 : -0.6, dir: 1 });
      if (t > 0.48) at(c, mx + VX, -hebt, watsch - (1 - fall) * 0.25, 1, () => { c.translate(kx, ky + 22); shape(c, u => { u.moveTo(-15, -14); u.quadraticCurveTo(0, -24, 15, -14); u.quadraticCurveTo(16, 18, 0, 36); u.quadraticCurveTo(-16, 18, -15, -14); }, "#ffb02e", INK, L); for (const f of [-1, 1]) shape(c, ell(f * 9, -12, 11, 9), "#fff", INK, 4); });
      // die Kleinen: erst am Seil, nach dem Aufprall in Reih und Glied
      const seite = feldX(s, s.i) > s.X ? -1 : 1;
      KLEIN.forEach(([dx, dy, ph], i) => {
        const l = smooth(k / 0.24), zx = seite * [224, 304, 384][seite > 0 ? i : 2 - i], bod = k > 0.24, wob = a.calm ? 0 : Math.sin(t * 24 + ph) * 7, x = mix(X + dx + (1 - da) * (800 + i * 90) + wob, s.X + zx, l) + weg * 1300, y = mix(dy - zerr * 22 + wob * 0.6, -16, l) - Math.sin(l * Math.PI) * 60;
        if (k < 0.02 && da > 0.9) seil(c, x, y + 4, X + Math.sign(dx) * R * 0.9, -78 - R * (dx ? 0.4 : 1.2), (1 - smooth((t - 0.26) / 0.08)) * 30);
        taube(c, x, y, bod ? 0.62 : 0.7, { flug: bod && !weg ? 0 : 1, art: bod ? "hoch" : t > 0.52 ? "hoch" : "mueh", ph, gruss: bod, schweiss: zerr > 0.5, dir: k > 0.1 && !weg ? -seite : 1 }, t, a.calm);
      });
      federn(c, mx, -160, k, a.calm ? 0 : 10, 260);
    });
  },
};
