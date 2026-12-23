// Inkognito: eine Zeitung mit zwei Gucklöchern schleicht herein, Augen wandern, Frida späht darüber, die Zeitung fliegt weg,
// das Auge in der Lupe wird riesig, dann das Riesengrinsen
import { INK, TAU, aus, back, bei, blit, box, clamp, drawHead, einmal, ell, ENDE, eo, feld, frei, layer, mix, poly, rand, shape, smooth, staub, strich, welt } from "../../zeichnen.js";

const L = 5, R = 78, MITTE = -120, AUGEN = [-0.25 * R, 0.4 * R], ROT = "#ff2f4e", GOLD = "#ffc531";
const LAUF = 0.4, SPAEH = 0.47, WEG = 0.68, GRINS = 0.98;

/** Zeitung um die Augenhöhe (0, 0) mit zwei Gucklöchern; zu: die Papierklappen sind wieder drin */
const zeitung = zu => layer("detektivin-zeitung" + (zu ? "-zu" : ""), -140, -70, 140, 110, c => {
  const rand0 = q => { q.moveTo(-124, -50); q.lineTo(0, -42); q.lineTo(124, -50); q.lineTo(124, 90); q.lineTo(0, 98); q.lineTo(-124, 90); q.closePath(); };
  const loch = q => { for (const x of AUGEN) { q.moveTo(x + 22, 0); q.ellipse(x, 0, 22, 24, 0, 0, TAU); } };
  c.beginPath(); rand0(c); strich(c, 18, "#fff");
  c.beginPath(); rand0(c); loch(c); c.fillStyle = "#fff8e2"; c.fill("evenodd");
  c.save(); c.beginPath(); rand0(c); loch(c); c.clip("evenodd");
  c.fillStyle = "rgba(150,110,50,.18)"; c.fillRect(-130, -60, 130, 170);
  c.fillStyle = INK; for (const [x, w] of [[-108, 34], [-68, 22], [52, 20], [78, 30]]) c.fillRect(x, -32, w, 11);
  c.fillStyle = "#b3a88f"; for (let i = 0; i < 6; i++) { const y = 36 + i * 9; c.fillRect(-110, y, i === 5 ? 50 : 92, 4); if (i < 5) c.fillRect(74, y - 4, 38, 4); }
  c.fillStyle = "#b3a88f"; for (const y of [-10, 0, 10, 20]) { c.fillRect(-110, y, 58, 4); c.fillRect(66, y, 46, 4); }
  c.restore();
  // Titelbild: Fußspur auf Gelb
  shape(c, box(12, 34, 52, 46, 3), GOLD, INK, 3.5); bei(c, 38, 57, -0.6, 1, () => { shape(c, ell(6, 0, 13, 7), INK, null); shape(c, ell(-12, 0, 5.5, 5.5), INK, null); });
  c.beginPath(); c.moveTo(0, -42); c.lineTo(0, 98); strich(c, 3, INK); c.beginPath(); rand0(c); strich(c, L + 1, INK);
  for (const x of AUGEN) {
    c.beginPath(); c.ellipse(x, 0, 22, 24, 0, 0, TAU); if (zu) { c.fillStyle = "#e6d5ab"; c.fill(); } strich(c, L, INK);
    if (zu) { c.beginPath(); c.arc(x, -7, 13, 0.35, Math.PI - 0.35); strich(c, 4, INK); }   // sieht aus wie zugekniffene Augen
  }
}, 1.3);
/** Strahlenkranz um (0, 0): weißer Rand, Kontur, Gold, heller Kern */
const kranz = () => layer("detektivin-kranz", -172, -172, 172, 172, c => {
  const zack = (ra, ri) => poly(Array.from({ length: 28 }, (_, k) => { const w = k / 28 * TAU, r = k % 2 ? ri : ra * (k % 4 ? 0.9 : 1); return [Math.cos(w) * r, Math.sin(w) * r]; }));
  c.beginPath(); zack(156, 112)(c); strich(c, 20, "#fff"); shape(c, zack(156, 112), GOLD, INK, L + 1); shape(c, zack(134, 96), "#fff3b0", null);
}, 1.2);
/** Handschuh am Rand der Zeitung */
const hand = (c, x, y, s) => bei(c, x, y, 0, 1, () => { shape(c, ell(0, 0, 17, 15), "#fff", INK, L); c.beginPath(); for (const k of [-6, 2]) { c.moveTo(-s * 14, k); c.lineTo(-s * 3, k); } strich(c, 3.5, INK); });
const schuh = (c, x, y) => shape(c, q => { q.moveTo(x - 17, y - 24); q.lineTo(x + 6, y - 24); q.quadraticCurveTo(x + 10, y - 13, x + 26, y - 12); q.quadraticCurveTo(x + 34, y - 6, x + 32, y); q.lineTo(x - 19, y); q.closePath(); }, "#8d4a2b", INK, L);

export default {
  dur: ENDE, still: 1.3, hoch: 300,
  start(s) { s.X = frei(s, [300, 210, 150, 98, 430, 560, 640], 180); },
  front(c, s, a) {
    const t = s.t, lauf = t < LAUF, x = mix(-170, s.X, eo(t / LAUF)), tapp = lauf ? Math.sin(t * 27) : 0, weg = aus(s, 0.18);
    const spaeh = smooth((t - SPAEH) / 0.1) * (1 - smooth((t - WEG) / 0.06)), f = clamp((t - WEG) / 0.34, 0, 1), auf = smooth((t - WEG - 0.04) / 0.1), g = clamp((t - GRINS) / 0.22, 0, 1), froh = t >= GRINS;
    einmal(s, "tritt", LAUF - 0.04, () => staub(s, a, s.X, 70, 8));
    einmal(s, "funken", GRINS, () => { a.shake(6); for (let i = 0; i < a.n(22); i++) { const w = i / 22 * TAU, p = welt(s, s.X, MITTE); a.P({ type: i % 2 ? "star" : "conf", ...p, vx: Math.cos(w) * rand(260, 520), vy: Math.sin(w) * rand(260, 520) - 160, life: rand(0.35, 0.5), size: rand(7, 12), col: [GOLD, ROT, "#fff", "#1f8a99"][i % 4], g: 700, vr: rand(-8, 8), rot: 0, drag: 1.5 }); } });
    feld(c, s, () => {
      // Strahlenkranz hinter dem Grinsen
      if (g > 0) bei(c, x, MITTE * weg, a.calm ? 0 : t * 0.35, back(g) * weg * 0.86, () => blit(c, kranz()));
      c.translate(x, 0); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 2, 96 * weg, 11, 0, 0, TAU); c.fill();
      c.scale(weg, weg);
      for (const k of [-1, 1]) schuh(c, k * 26 - 4, -Math.max(0, lauf ? Math.sin(t * 27 + (k > 0 ? Math.PI : 0)) : 0) * 16);
      const hopp = froh ? Math.sin(g * Math.PI) * 14 : 0, duck = lauf ? 8 : 0;
      bei(c, 0, MITTE + duck - spaeh * 6 - hopp, tapp * 0.05, 1, () => {
        const blick = lauf || t < SPAEH ? (Math.sin(t * 15) > 0 ? 0 : Math.PI) : 0.15;
        const riesig = auf > 0 && !froh ? auf * (1 + 0.62 * Math.sin(clamp((t - WEG - 0.04) / 0.24, 0, 1) * Math.PI * 0.62)) : 0;
        drawHead(c, "detektivin", 0, 0, R, { dir: 1, mood: froh ? "happy" : "", look: blick, lupe: froh ? 0.8 + 0.7 * back(g) : riesig, hut: auf > 0 ? Math.sin(clamp((t - WEG) / 0.3, 0, 1) * Math.PI) * 0.4 + Math.sin(g * Math.PI) * 0.25 : 0 });
        if (f < 1) {
          const z = 1 - 0.35 * f; bei(c, -eo(f) * 290, spaeh * 66 - Math.sin(f * Math.PI * 0.6) * 150, -f * 2.6 + spaeh * 0.03, z, () => {
            c.globalAlpha *= 1 - smooth((f - 0.7) / 0.3); blit(c, zeitung(spaeh > 0.2 || f > 0)); if (f === 0) { hand(c, -124, 34, -1); hand(c, 124, 34, 1); }
          });
        }
      });
    });
  },
};
