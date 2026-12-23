// Skizze C „Ballplanet“: Der Ball wird zum Planeten, die Rakete saust aus dem Tor in die Umlaufbahn und zieht dabei einen Ring aus
// farbigem Rauch. Pointe: Der Ball ist ein Saturn, vorn parkt der Schütze, der Gegner treibt als kleiner Mond vorbei.
import { ENDE, INK, TAU, COL, L, feld, aus, at, mix, eo, einmal, smooth, back, shape, ell, star, strich, inside, layer, blit, shade, frei, rng, drawHead, drawBall } from "../kit.js";
import { rakete, rauch, flamme, glutF } from "./teile.js";
const RX = 345, RY = 74, N = 0.12, PI = Math.PI;
// Vorn herum, hinten zurück und wieder nach vorn: der Winkel nimmt ab (sin > 0 = vorn)
const phi = t => PI - 2.2 * PI * mix(smooth((t - 0.24) / 0.62), eo((t - 0.24) / 0.62), 0.3) - 0.2 * Math.max(0, Math.min(0.4, t - 0.86));
const auf = w => [Math.cos(w) * RX, Math.sin(w) * RY];
function ring(c, s, bis, vorn) {
  const e = Math.max(bis, -PI), von = vorn ? PI : 0, nach = vorn ? Math.max(e, 0) : e; if (nach >= von) return;
  c.lineCap = "butt";
  for (const [w, f, r] of [[58, INK, 0], [46, s.col, 0], [17, "#fff1c4", 7], [6, shade(s.col, -0.35), -18]]) { c.beginPath(); c.ellipse(0, 0, RX + r, RY + r * 0.6, 0, nach, von); strich(c, w * (vorn ? 1 : 0.75), f); }
  c.lineCap = "round";
}
const SZENE = {
  dur: ENDE, still: 1.02, hoch: 345, ball: true,
  start(s, a) { a.shake(10); s.X = frei(s, [470, 520, 420], 200); },
  schiff(c, s, a, vorn) {
    const t = s.t, w = phi(t), ab = Math.max(0, t - 1.26); if (t < 0.12) return;
    const an = smooth((t - 0.12) / 0.2), [ox, oy] = auf(w), [nx, ny] = auf(w - 0.05), tief = (Math.sin(w) + 1) / 2, istVorn = Math.sin(w) > -0.02;
    if (vorn !== istVorn) return;
    let x = mix(-RX - 250, ox, an) + 11000 * ab * ab, y = oy, rot = Math.atan2(ny - oy, nx - ox) * an; const flip = Math.cos(rot) < 0, g = 0.36 + 0.32 * tief, kurz = mix(1, Math.max(0.5, Math.abs(Math.sin(w)) ** 0.5), an);
    at(c, x, y, rot, g * kurz, () => { if (flip) c.scale(1, -1); at(c, -256, 0, 0, 1, () => flamme(c, 170, 50, a.calm ? 0 : t, glutF(s.i))); rakete(c, s, rot + N, flip); }, g);
  },
  back(c, s, a) {
    const t = s.t, da = back(t / 0.36), weg = aus(s, 0.24);
    einmal(s, "zuend", 0.26, () => a.shake(16)); einmal(s, "ring", 0.86, () => a.shake(18));
    feld(c, s, () => {
      at(c, mix(0, s.X, eo(t / 0.36)), -172, 0, Math.max(0.01, da * weg), () => {
        // Weltall
        blit(c, layer("rakete-all", -520, -190, 520, 190, k => {
          const el = q => { ell(0, 0, 440, 120)(q); for (let i = 0; i < 26; i++) { const w = i / 26 * TAU, r = 36 + 12 * Math.sin(i * 2.6), x = Math.cos(w) * 425, y = Math.sin(w) * 118; q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } };
          k.beginPath(); el(k); strich(k, 24, INK); strich(k, 9, "#8a63e6"); k.fillStyle = "#1a1450"; k.fill();
          inside(k, el, () => { k.fillStyle = "#33238a"; k.beginPath(); k.ellipse(-40, -30, 400, 105, -0.1, 0, TAU); k.fill(); k.fillStyle = "#5a35b5"; k.beginPath(); k.ellipse(-20, -30, 250, 80, -0.1, 0, TAU); k.fill(); const r = rng(5); for (let i = 0; i < 40; i++) { const x = r(-460, 460), y = r(-140, 140), g = r(3, 9); shape(k, star(x, y, g * 0.35, g, 4), "#fff", null); } });
        }));
        c.rotate(N); ring(c, s, phi(t), false); SZENE.schiff(c, s, a, false);
        at(c, 0, 0, -N, 1, () => { drawBall(c, s.skin, 0, 0, 122, a.calm ? 0.3 : t * 1.1); inside(c, ell(0, 0, 120), () => { c.beginPath(); c.arc(0, 0, 200, 0, TAU); c.arc(-34, -34, 134, 0, TAU, true); c.fillStyle = "rgba(20,12,70,.38)"; c.fill(); }); });
        ring(c, s, phi(t), true);
        // Gegner als Mond im Raumhelm
        const m = back((t - 0.62) / 0.25); if (m > 0.02) at(c, 262 + (a.calm ? 0 : t * 30), -96, a.calm ? 0.5 : t * 0.9 - 0.4, m, () => { shape(c, ell(0, 0, 60), "#e6ebf7", INK, L + 1); shape(c, ell(0, 0, 50), "#7cc8f5", INK, 4); inside(c, ell(0, 0, 48), () => drawHead(c, s.gegner, 0, 8, 37, { dir: 1, mood: "sad", look: 0, t })); c.beginPath(); c.arc(0, 0, 40, 3.5, 4.5); strich(c, 6, "#fff"); });
      });
    });
  },
  front(c, s, a) {
    const t = s.t, da = back(t / 0.36), weg = aus(s, 0.24);
    feld(c, s, () => at(c, mix(0, s.X, eo(t / 0.36)), -172, N, Math.max(0.01, da * weg), () => SZENE.schiff(c, s, a, true)));
  },
  ton({ osc, noise }) {
    osc("sine", 90, 260, 0.35, 0.4, 0); noise(0.75, 0.5, "bandpass", 400, 1, 0.24, 2600); osc("sawtooth", 80, 330, 0.6, 0.18, 0.26);
    [523, 659, 784, 1047].forEach((f, i) => osc("triangle", f, f, 0.35, 0.18, 0.84 + i * 0.06)); noise(0.3, 0.4, "bandpass", 800, 1, 1.26, 3200);
  },
};
export default SZENE;
