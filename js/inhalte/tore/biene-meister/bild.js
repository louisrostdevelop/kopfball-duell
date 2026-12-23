// Krönung: Die Bienenkönigin verbeugt sich auf ihrem Honigpodest, hinter ihr wächst der Wabenthron mit lila Samt. Zwei
// Hofbienen lüften die Krone, Honiglicht und Honigtropfen schießen aus dem Korb. Die Krone plumpst schief zurück, sie zwinkert
import { ENDE, INK, TAU, aus, back, bei, blit, box, drawHead, einmal, ell, eo, feld, frei, glow, inside, layer, lin, mix, poly, rand, shape, smooth, star, staub, strich, welt } from "../../zeichnen.js";

const GOLD = "#ffc93d", HONIG = "#ffb31f", LILA = "#8b3fe0", FLUEGEL = "#d9f4ff", BRAUN = "#6b3a1a";
const zug = (a, b, v) => smooth((v - a) / (b - a)), wabe = (x, y, s, a = Math.PI / 6) => poly(Array.from({ length: 6 }, (_, k) => [x + Math.cos(a + k * TAU / 6) * s, y + Math.sin(a + k * TAU / 6) * s]));
// Waben des Throns [x, y]: ein Bogen um den Samt, von unten nach oben
const THRON = [[116, -62], [118, -98], [117, -134], [111, -170], [95, -203], [66, -226], [30, -240]].flatMap(([x, y]) => [[-x, y], [x, y]]);
const samt = q => { q.moveTo(-104, -40); q.lineTo(-108, -150); q.bezierCurveTo(-106, -212, -56, -232, 0, -234); q.bezierCurveTo(56, -232, 106, -212, 108, -150); q.lineTo(104, -40); q.closePath(); };
const tropfen = q => { q.moveTo(0, -1.5); q.quadraticCurveTo(1, -0.4, 1, 0.1); q.arc(0, 0.1, 1, 0, Math.PI); q.quadraticCurveTo(-1, -0.4, 0, -1.5); q.closePath(); };
const S = 22, KOPF = -106, R = 52;
/** Hofbiene mit ganzem Körper; Blick nach +x */
const biene = q => {
  for (const a of [-0.75, 0]) shape(q, ell(-14 + Math.sin(a) * 19, -13 - Math.cos(a) * 19, 10, 19, a), FLUEGEL, INK, 4);
  const leib = u => { u.moveTo(-44, 4); u.quadraticCurveTo(-30, -18, -6, -15); u.lineTo(-6, 19); u.quadraticCurveTo(-32, 24, -44, 4); u.closePath(); };
  shape(q, leib, GOLD, null); inside(q, leib, () => { q.fillStyle = BRAUN; q.fillRect(-25, -24, 8, 50); q.fillRect(-38, -24, 6, 50); }); shape(q, leib, null, INK, 4);
  shape(q, u => { u.moveTo(-4, -18); u.quadraticCurveTo(-6, -30, -2, -33); u.moveTo(9, -18); u.quadraticCurveTo(12, -30, 18, -31); }, null, INK, 4);
  shape(q, ell(0, 0, 22), "#ffd95e", INK, 4);
  shape(q, u => { u.arc(-2, 0, 5, Math.PI, 0); u.moveTo(17, 0); u.arc(12, 0, 5, Math.PI, 0); }, null, INK, 4); shape(q, u => u.arc(5, 7, 5, 0.1, Math.PI - 0.1), null, INK, 3.5);
};

export default {
  dur: ENDE, still: 1.3, hoch: 322,
  start(s) { s.X = frei(s, [150, 400, 480, 290], 145); },
  back(c, s) {
    const t = s.t, w = aus(s, 0.14); feld(c, s, () => { bei(c, s.X, -120, 0, Math.max(0.01, w), () => glow(c, 0, -30, 200 * eo(t / 0.4), "255,214,90", 0.75)); });
  },
  front(c, s, a) {
    const t = s.t, w = aus(s, 0.14), hebt = zug(0.34, 0.58, t) * (1 - zug(0.88, 1.0, t)), plumps = t > 0.98 && t < 1.18 ? Math.sin((t - 0.98) / 0.2 * Math.PI) : 0, zu = t > 1.08, uhr = a.calm ? 0.4 : t;
    einmal(s, "da", 0.04, () => staub(s, a, s.X, 90, 10, "rgba(255,236,170,.7)"));
    einmal(s, "krone", 1.0, () => { a.shake(6); for (let i = 0; i < a.n(22); i++) { const p = welt(s, s.X, -200), q = rand(0, TAU), v = rand(160, 460); a.P({ type: "conf", ...p, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 160, life: rand(0.35, 0.55), size: rand(6, 11), col: [GOLD, HONIG, LILA, "#fff6c8"][i % 4], g: 900, rot: q, vr: rand(-8, 8) }); } });
    feld(c, s, () => {
      c.translate(s.X, 0); c.scale(w * 0.93, w * 0.93);
      // Wabenthron: Samt, dann die Waben, dann das Honiglicht aus dem Korb
      const sa = back((t - 0.1) / 0.28);
      if (t > 0.1) bei(c, 0, -40, 0, Math.min(1, sa), () => { c.translate(0, 40); blit(c, layer("bm-samt", -114, -242, 114, -30, q => {
        shape(q, samt, lin(q, -234, -40, [[0, "#7a35d6"], [1, "#35146e"]]), null);
        inside(q, samt, () => { q.beginPath(); for (let y = -230, k = 0; y < -30; y += 22, k++) for (let x = k % 2 ? -88 : -110; x < 112; x += 44) { q.moveTo(x, y); q.lineTo(x + 22, y + 22); q.lineTo(x, y + 44); q.lineTo(x - 22, y + 22); q.closePath(); } strich(q, 2.5, "rgba(20,5,60,.45)"); });
        shape(q, samt, null, INK, 5);
      })); }, sa);
      THRON.forEach(([x, y], k) => {
        const g = back((t - 0.14 - k * 0.02) / 0.22); if (t < 0.14 + k * 0.02) return;
        bei(c, x, y, 0, g, () => blit(c, layer("bm-wabe" + (k >> 1) % 3, -S - 4, -S - 4, S + 4, S + 4, q => { shape(q, wabe(0, 0, S), ["#ffc93d", "#ff9f1a", "#ffb31f"][(k >> 1) % 3], INK, 5); shape(q, wabe(0, 0, S * 0.66), ["#ffdf7a", "#ffbb4d", "#ffd05c"][(k >> 1) % 3], null); shape(q, u => { u.moveTo(-11, -6); u.lineTo(-2, -12); }, null, "#fffbe0", 4); })));
      });
      if (hebt > 0.02) {
        c.save(); c.globalAlpha *= hebt; for (let k = -3; k <= 3; k++) { const q = -Math.PI / 2 + k * 0.36 + (a.calm ? 0 : Math.sin(t * 5) * 0.04), l = 150 * hebt, d = k % 2 ? 0.075 : 0.11, o = [0, -186]; shape(c, poly([[o[0] + Math.cos(q - d) * 26, o[1] + Math.sin(q - d) * 26], [o[0] + Math.cos(q - d) * l, o[1] + Math.sin(q - d) * l], [o[0] + Math.cos(q + d) * l, o[1] + Math.sin(q + d) * l], [o[0] + Math.cos(q + d) * 26, o[1] + Math.sin(q + d) * 26]]), k % 2 ? "rgba(255,214,70,.9)" : "rgba(255,246,190,.95)", null); } c.restore();
      }
      // Honigtropfen springen links und rechts im Bogen heraus, die Krone bleibt frei
      for (let k = 0; k < 10; k++) { const u = (t - 0.46 - k * 0.025) / 0.5; if (u <= 0 || u >= 1) continue; const v = (k % 2 ? 1 : -1) * (46 + (k * 37) % 70), y = -205 - Math.sin(u * Math.PI * 0.8) * (70 + (k * 23) % 40) + u * u * 150, g = Math.min(1, u * 6, (1 - u) * 5) * (7 + k % 3 * 2); bei(c, (k % 2 ? 44 : -44) + v * u * 1.2, y, 0, g, () => shape(c, tropfen, k % 3 ? HONIG : "#ffe98f", INK, 0.45)); }
      // Podest mit lila Läufer
      bei(c, 0, 0, 0, 1, () => blit(c, layer("bm-podest", -145, -56, 145, 12, q => {
        for (const [b, y, h] of [[126, -26, 26], [92, -50, 24]]) { shape(q, box(-b, y, b * 2, h, 7), lin(q, y, y + h, [[0, "#fff0a0"], [0.4, GOLD], [1, "#e58a0c"]]), INK, 5); }
        shape(q, poly([[-26, -50], [26, -50], [34, 0], [-34, 0]]), LILA, INK, 5); shape(q, u => { u.moveTo(-17, -47); u.lineTo(-23, -3); u.moveTo(17, -47); u.lineTo(23, -3); }, null, GOLD, 4);
      })), eo(t / 0.16));
      // die Königin: Verbeugung, Krone in der Luft, Zwinkern
      const vor = t < 0.36 ? Math.sin(Math.min(1, t / 0.36) * Math.PI) : 0, auf = back(t / 0.2);
      bei(c, 0, -52, vor * 0.42, auf * (1 + plumps * 0.06), () => drawHead(c, "biene", 0, KOPF + 52, R, { t: uhr, dir: 1, look: 0.1, mood: t < 0.36 || zu ? "" : "happy", pose: {
        hoch: 1 + 0.36 * hebt - 0.22 * plumps, breit: 1 + 0.07 * plumps, licht: hebt, krY: 0.66 * hebt, krA: (zu ? -0.32 : 0.1) + (a.calm ? 0 : Math.sin(t * 13) * 0.1 * hebt), krX: 0, krG: 1 + 0.75 * hebt + 0.25 * zug(0.9, 1, t), zwinker: zu, fl: 0.1 + 0.4 * hebt + (zu ? 0.2 : 0), biene: hebt > 0.05 ? 0 : 1,
      } }), auf * (1 - plumps * 0.08));
      // zwei Hofbienen halten die Krone
      const da = zug(0.2, 0.36, t), weg = zug(1.0, 1.16, t);
      if (da > 0) for (const q of [-1, 1]) {
        const y = KOPF - R * (1.72 + 1.08 * hebt) + (a.calm ? 0 : Math.sin(t * 15 + q) * 3);
        c.save(); c.translate(q * mix(190, mix(66, 146, weg), da), mix(y - 60, mix(y, -190, weg), da)); c.scale(-q * 0.86, 0.86); if (weg < 0.3) { c.beginPath(); c.moveTo(12, 14); c.quadraticCurveTo(26, 20, 36, 6); strich(c, 5, INK); } blit(c, layer("bm-biene", -52, -56, 34, 34, biene)); c.restore();
      }
      if (zu) { const g = back((t - 1.08) / 0.2); [[78, -160, 24], [-92, -262, 20], [96, -268, 22], [-128, -278, 14], [0, -318, 15]].forEach(([x, y, q], k) => shape(c, star(x, y, q * 0.36 * g, q * g, 4), k % 2 ? "#fff" : "#ffe14d", INK, 4)); }
    });
  },
};
