// Meister von Graf Schlürf: Er schlürft seine Hut-Tomate leer, die Backen werden riesig, er pustet alles zurück, und die Tomate
// springt groß und golden wieder auf. Hauptfigur ist immer der Graf, auch wenn ein anderer Kopf die Torexplosion benutzt.
// o.szene von drawHead: Füllung, Backen, Gold und Schlucke, siehe koepfe/vampir/bild.js
import { back, bei, blit, drawHead, einmal, ell, ENDE, eo, feld, frei, glow, INK, layer, rand, shape, smooth, star, staub, strich, TAU, welt } from "../../zeichnen.js";

const R = 82, HOCH = -133, PLOPP = 1.02;   // Kopfradius, Kopfmitte, Zeitpunkt der Pointe

export default {
  dur: ENDE, still: 1.25, hoch: 352,
  start(s) { s.X = frei(s, [125, 200, 290, 390, 500, 620], 225); },
  back(c, s, a) {   // ruhiger gelber Strahlenkranz hinter der goldenen Tomate
    if (s.t < PLOPP) return; const weg = smooth((s.dur - s.t) / 0.13), k = back((s.t - PLOPP) / 0.22) * weg;
    feld(c, s, () => {
      c.translate(s.X - 6, (HOCH - R * 1.3) * weg); c.rotate(a.calm ? 0 : (s.t - 1) * 0.35); c.scale(k, k);
      // spitze Strahlen, abwechselnd lang und kurz: goldener Saum, heller Kern, nach außen weich auslaufend
      blit(c, layer("vampir-meister-kranz" + a.hi, -250, -250, 250, 250, q => {
        if (a.hi) glow(q, 0, 0, 200, "255,214,70", 0.8);
        for (const [f, g, b] of [["255,178,20", 1, 0.17], ["255,240,130", 0.86, 0.095]]) {
          const v = q.createRadialGradient(0, 0, 0, 0, 0, 250 * g + 1); v.addColorStop(0, `rgba(${f},1)`); v.addColorStop(0.62, `rgba(${f},.95)`); v.addColorStop(1, `rgba(${f},0)`);
          q.beginPath(); for (let i = 0; i < 14; i++) { const w = i / 14 * TAU, l = (i % 2 ? 185 : 250) * g; q.moveTo(0, 0); q.lineTo(Math.cos(w - b) * 105, Math.sin(w - b) * 105); q.lineTo(Math.cos(w) * l, Math.sin(w) * l); q.lineTo(Math.cos(w + b) * 105, Math.sin(w + b) * 105); q.closePath(); } q.fillStyle = v; q.fill();
        }
      }));
    });
  },
  front(c, s, a) {
    const t = s.t, da = eo(t / 0.15), leer = smooth((t - 0.22) / 0.38), pust = smooth((t - 0.82) / 0.2), nach = t - PLOPP, gold = nach >= 0, backe = leer * (1 - pust), weg = smooth((s.dur - t) / 0.13);
    einmal(s, "auf", 0.13, () => { staub(s, a, s.X, 90, 10); a.shake(8); });
    einmal(s, "gold", PLOPP, () => { a.shake(7); for (let i = 0; i < a.n(32); i++) { const w = rand(-Math.PI, 0), v = rand(260, 700); a.P({ type: i % 3 ? "conf" : "star", ...welt(s, s.X + Math.cos(w) * 60, HOCH - R * 1.4 + Math.sin(w) * 50), vx: Math.cos(w) * v, vy: Math.sin(w) * v - 100, life: rand(0.4, 0.58), size: rand(7, 13), col: ["#ffc61a", "#fff", "#f0432b", "#3fa34d"][i % 4], g: 1200, rot: rand(0, 6), vr: rand(-9, 9) }); } });
    // Ganzer Körper: landet, bläht sich beim Schlürfen, bebt mit vollen Backen, springt beim Plopp
    const lande = t > 0.12 && t < 0.28 ? Math.sin((t - 0.12) / 0.16 * Math.PI) * 0.14 : 0, stoss = gold ? Math.sin(Math.min(1, nach / 0.16) * Math.PI) * 0.1 : 0, hupf = gold ? Math.sin(Math.min(1, nach / 0.36) * Math.PI) * 22 : 0;
    const beben = !a.calm && backe > 0.9 ? Math.sin(t * 75) * 2.5 : 0, sy = 1 - lande - stoss + backe * 0.03, lauf = t < 0.72 ? (t - 0.2) * 7 : 3.64 - (t - 0.8) * 9;
    feld(c, s, () => {
      c.translate(s.X, 0); c.scale(weg, weg); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 3, 92 * da, 10, 0, 0, TAU); c.fill();
      bei(c, beben, -(1 - da) * 420 - hupf, 0, 2 - sy, () => {
        for (const x of [-24, 34]) { shape(c, q => { q.moveTo(x - 26, -3); q.quadraticCurveTo(x - 28, -25, x - 8, -26); q.quadraticCurveTo(x + 8, -27, x + 16, -17); q.quadraticCurveTo(x + 36, -16, x + 36, -3); q.closePath(); }, "#5a2f63", INK, 5); shape(c, ell(x + 18, -11, 7, 3, 0.2), "rgba(255,255,255,.55)", null); }   // Lackschuhe
        drawHead(c, "vampir", 0, HOCH, R, {
          dir: 1, look: 0, t: a.calm ? 0.4 : t, mood: gold ? "happy" : "",
          szene: { voll: gold ? 1 : 1 - leer + pust * 0.92, prall: gold ? 1 + 0.55 * back(nach / 0.2) : 1 - 0.06 * leer, gold: gold ? 1 : 0, sy: gold ? 1 - 0.2 * Math.exp(-nach * 9) * Math.cos(nach * 24) : 1, backe, augen: t > 0.6 && t < 0.84 ? "weit" : t >= 0.84 && !gold ? "press" : gold ? "" : "zu", lauf, schluck: (leer > 0.02 && t < 0.66) || (pust > 0.02 && !gold) },
        });
      }, sy);
      if (backe > 0.95) for (const f of [-1, 1]) { c.beginPath(); for (const w of [-0.35, 0.05, 0.45]) { const x = 10 + f * 134, y = HOCH + 34; c.moveTo(x + f * Math.cos(w) * 8, y + Math.sin(w) * 40); c.lineTo(x + f * Math.cos(w) * 28, y + Math.sin(w) * 62); } strich(c, 13, INK); strich(c, 6, "#fff"); }   // zum Platzen voll
      if (gold) for (const [x, y, q, p] of [[-88, -172, 18, 0], [-58, -92, 13, 1.4], [6, -104, 11, 2.6]]) shape(c, star(x, HOCH + y - hupf, q * 0.28, q * Math.min(1, nach / 0.1) * (1 + (a.calm ? 0 : Math.sin(t * 9 + p) * 0.25)), 4), "#fff", INK, 2.5);
    });
  },
};
