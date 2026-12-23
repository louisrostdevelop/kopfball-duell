// Maschine B „Die Legemaschine“: Ein mechanisches Riesenhuhn pickt den Ball aus dem Tor, im Bauch mahlen die Zahnräder, hinten
// kullert ein goldenes Ei aufs Förderband. Der Hammer klopft es auf: der Torschütze schlüpft als Küken, der Gegner trägt Spiegelei.
import { COL, ENDE, G, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rohr, shape, smooth, staub, strich, welt, rand } from "../kit.js";
import { DUNKEL, MESSING, ROT, STAHL, band, hammer, knall, niete, strahlen, zahnrad } from "./teile.js";

const HAU = 0.86, HX = 205, BY = -88, EG = 1.18, LILA = "#8d6bff", LD = "#5d3fd0";
const eiForm = u => { u.moveTo(0, -96); u.bezierCurveTo(50, -96, 74, -34, 74, 4); u.bezierCurveTo(74, 50, 42, 78, 0, 78); u.bezierCurveTo(-42, 78, -74, 50, -74, 4); u.bezierCurveTo(-74, -34, -50, -96, 0, -96); u.closePath(); };
const ei = q => { shape(q, eiForm, COL.gold, null); inside(q, eiForm, () => { q.fillStyle = "#e79a17"; q.beginPath(); q.moveTo(-90, 30); q.quadraticCurveTo(10, 70, 80, -40); q.lineTo(90, 90); q.lineTo(-90, 90); q.fill(); q.beginPath(); q.ellipse(-34, -34, 12, 28, 0.4, 0, TAU); q.fillStyle = "#fffbe0"; q.fill(); }); shape(q, eiForm, null, INK, L + 2); };
const ZACK = [[-90, -8], [-60, -26], [-38, -4], [-14, -28], [10, -6], [36, -28], [60, -4], [90, -22]];
const halb = (q, oben) => { inside(q, poly([...ZACK, ...(oben ? [[90, -120], [-90, -120]] : [[90, 100], [-90, 100]])]), () => ei(q)); inside(q, eiForm, () => { q.beginPath(); ZACK.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); strich(q, L + 1, INK); }); };
export default {
  dur: ENDE, still: 1.12, hoch: 352, ball: true, react: { opp: ["masSpiegelei", 0.98] },
  reaktionen: { masSpiegelei: (p, r, k, e) => ({ mood: "sad", front: c => {
    const f = Math.min(1, k * 7), pl = f < 1 ? 0 : 0.18 * Math.exp(-(k - 0.14) * 9) * Math.cos((k - 0.14) * 30); c.globalAlpha = e;
    at(c, p.x, p.y - r * 0.8 - (1 - f) * 150, (1 - f) * 2, r / 50 * (1 + pl), () => {
      shape(c, q => { q.moveTo(-58, 0); q.bezierCurveTo(-60, -26, -30, -26, 0, -28); q.bezierCurveTo(34, -28, 62, -22, 58, 2); q.bezierCurveTo(58, 30, 40, 40, 36, 16); q.quadraticCurveTo(20, 6, 6, 14); q.bezierCurveTo(4, 44, -20, 40, -20, 14); q.quadraticCurveTo(-34, 6, -40, 18); q.bezierCurveTo(-50, 26, -58, 14, -58, 0); q.closePath(); }, "#fff", INK, 5);
      shape(c, q => { q.arc(2, -16, 24, Math.PI, TAU); q.quadraticCurveTo(2, 0, -22, -16); q.closePath(); }, "#ffb51f", INK, 4.5); c.beginPath(); c.arc(2, -16, 15, 3.6, 4.6); strich(c, 5, "#fff3b0");
    }, r / 50 * (1 - pl)); c.globalAlpha = 1; } }) },
  start(s, a) { s.X = frei(s, [650, 580, 720, 800, 900], 90); a.shake(10); staub(s, a, HX, 170, 12); },
  back(c, s, a) {
    const t = s.t, X = s.X, weg = aus(s), auf = back(t / 0.26) * weg, k = t - HAU, offen = k > 0, tt = a.calm ? 0 : t;
    if (auf < 0.03) return;
    einmal(s, "tock", HAU, () => { a.shake(20); for (let i = 0; i < a.n(16); i++) a.P({ type: "conf", ...welt(s, X, -220), vx: rand(-520, 520), vy: rand(-620, -100), life: rand(0.4, 0.7), size: rand(8, 15), col: i % 3 ? COL.gold : "#fff", g: 1400, rot: rand(0, TAU), vr: rand(-12, 12) }); });
    const pick = smooth((t - 0.14) / 0.1) * (1 - smooth((t - 0.27) / 0.1)), schl = clamp((t - 0.38) / 0.12, 0, 1), mahl = smooth((t - 0.46) / 0.06) * (1 - smooth((t - 0.64) / 0.06)), druck = Math.sin(clamp((t - 0.5) / 0.2, 0, 1) * Math.PI);
    const froh = offen && !a.calm ? Math.abs(Math.sin(k * 11)) : 0;
    feld(c, s, () => {
      if (offen && a.hi) { c.save(); c.globalAlpha *= weg; strahlen(c, X, -240, 330 * eo(k / 0.15), tt * 0.5); c.restore(); }
      c.scale(1, auf);
      // Förderband mit Beinen, Hammer dahinter
      for (const x of [420, X + 40]) rohr(c, q => { q.moveTo(x - 22, 0); q.lineTo(x, BY + 20); q.lineTo(x + 22, 0); }, 10, "#8fa0c4");
      band(c, 300, BY, X + 120, BY, t < HAU ? tt * 900 : 0, s.col);
      const aush = smooth((t - 0.5) / 0.2), hau = clamp((t - 0.79) / 0.07, 0, 1) ** 2;
      rohr(c, q => { q.moveTo(X + 212, 0); q.lineTo(X + 212, BY + 24); }, 20, "#8fa0c4"); shape(c, box(X + 172, -16, 80, 18, 6), "#3b466f", INK, L);
      hammer(c, X + 212, BY + 24, 0.15 + aush * 0.75 - hau * 1.42 + (offen ? 1.1 * eo(k / 0.25) : 0), 168, 0.85);
      // Ei: kommt hinten heraus, rollt, wackelt
      const roll = clamp((t - 0.6) / 0.19, 0, 1), ex = mix(330, X, roll), eg = 0.6 + 0.4 * smooth(roll * 3);
      if (t > 0.58 && !offen) at(c, ex, BY - 78 * eg * EG, (roll - 1) * TAU, eg * EG, () => blit(c, layer("mas-ei", -90, -110, 90, 90, ei)));
      if (offen) {
        const hoch = back(k / 0.2), hop = froh * 10;
        at(c, X, BY - 78 * EG, 0, EG, () => {
          // Küken: Flügel, Flaumkragen, Kopf des Schützen, Schalenhütchen
          const kx = 0, ky = mix(10, -58, hoch) - hop;
          for (const f of [-1, 1]) at(c, f * 46, ky + 48, f * (a.calm ? -0.55 : -0.5 + Math.sin(k * 24) * 0.45), hoch, () => shape(c, q => { q.moveTo(0, -20); q.quadraticCurveTo(f * 60, -44, f * 96, -18); q.quadraticCurveTo(f * 88, -4, f * 74, -2); q.quadraticCurveTo(f * 70, 14, f * 54, 12); q.quadraticCurveTo(f * 36, 28, 0, 22); q.closePath(); }, "#ffe24a", INK, L));
          shape(c, q => { for (let i = 0; i < 12; i++) { const w = i / 12 * TAU; q.lineTo(kx + Math.cos(w) * 60, ky + 56 + Math.sin(w) * 34); q.lineTo(kx + Math.cos(w + 0.26) * 72, ky + 56 + Math.sin(w + 0.26) * 42); } q.closePath(); }, "#ffe24a", INK, L);
          drawHead(c, s.ch, kx, ky, 66, { dir: 1, mood: "happy", look: 0, t });
          blit(c, layer("mas-ei-u", -90, -110, 90, 90, q => halb(q, false)));
          at(c, kx + 4, ky - 34 - Math.sin(clamp(k / 0.26, 0, 1) * Math.PI) * 60, 0.16 + (1 - hoch) * 2, 0.66, () => blit(c, layer("mas-ei-o", -90, -110, 90, 90, q => halb(q, true)), 0, -14));
        });
      }
      // Huhn
      const zit = a.calm ? 0 : mahl * Math.sin(t * 62) * 4;
      at(c, HX + zit, 0, 0, 1 + druck * 0.06, () => {
        rohr(c, q => { for (const x of [-50, 50]) { q.moveTo(x, -70); q.lineTo(x, -8); q.moveTo(x - 34, -6); q.lineTo(x + 20, -6); } }, 15, "#ff9a1f");
        // Schwanz: Auspuffrohre
        for (const [w, l] of [[1.25, 150], [0.9, 172], [0.55, 176]]) at(c, 80, -190, w, 1, () => { shape(c, box(-19, -l, 38, l, 10), LILA, INK, L); shape(c, box(-25, -l - 6, 50, 24, 8), MESSING, INK, L); });
        blit(c, layer("mas-huhn", -190, -330, 190, -30, q => {
          const f = u => { u.moveTo(-164, -200); u.bezierCurveTo(-164, -70, -90, -38, 10, -38); u.bezierCurveTo(120, -38, 168, -110, 164, -186); u.bezierCurveTo(150, -236, 90, -240, 50, -238); u.bezierCurveTo(-20, -236, -40, -262, -70, -300); u.lineTo(-164, -290); u.closePath(); };
          shape(q, f, "#fff7e6", null); inside(q, f, () => { q.fillStyle = "#e3d3f5"; q.beginPath(); q.moveTo(-190, -130); q.quadraticCurveTo(-40, -40, 180, -120); q.lineTo(180, -20); q.lineTo(-190, -20); q.fill(); q.fillStyle = "#fff"; q.fillRect(-150, -290, 16, 120); q.beginPath(); q.moveTo(-170, -226); q.quadraticCurveTo(-100, -210, -40, -250); strich(q, 4, INK); });
          shape(q, f, null, INK, L + 2); shape(q, ell(2, -142, 86), MESSING, INK, L + 1); shape(q, ell(2, -142, 71), DUNKEL, INK, L); niete(q, [0, 1, 2, 3, 4, 5, 6, 7].map(i => [2 + Math.cos(i * 0.785 + 0.39) * 78.5, -142 + Math.sin(i * 0.785 + 0.39) * 78.5]), 5);
        }));
        inside(c, ell(2, -142, 68), () => {
          const g = tt * (3 + mahl * 5); zahnrad(c, -34, -112, 40, g); zahnrad(c, 42, -160, 36, -g * 1.1, "#ff7aa8", "#c43d70"); zahnrad(c, -22, -194, 28, -g * 1.4, "#7fe3d0", "#2a9c8c");
          if (t > 0.48 && t < 0.66) { const q = (t - 0.48) / 0.18; drawBall(c, s.skin, mix(-50, 70, q), -146 + Math.sin(q * 9) * 14, 27, t * 12); }
        });
        c.beginPath(); c.arc(2, -142, 58, 3.5, 4.4); strich(c, 7, "rgba(255,255,255,.75)");
        // Kopf auf Teleskophals
        const kopfR = -pick * 0.6 + (offen ? 0.05 : 0) + (a.calm ? 0 : froh * -0.08), px = -112, py = -268;
        // Hals streckt sich beim Picken; der Schluckbuckel wandert hinunter
        const kx = px - pick * 96, ky = py + pick * 96;
        if (pick > 0.02) { rohr(c, q => { q.moveTo(px - 2, -222); q.quadraticCurveTo(px - 10, py - 4, kx + 8, ky); }, 70, "#fff7e6"); }
        if (schl > 0 && schl < 1) { c.beginPath(); c.arc(px - 38 + 20 * schl, mix(-246, -150, schl), 34, 1.7, 4.6); c.fillStyle = "#fff7e6"; c.fill(); strich(c, L + 2, INK); }
        at(c, px, py, 0, 1, () => at(c, -pick * 96, pick * 96, kopfR, 1, () => {
          const mund = pick > 0.02 && t < 0.24 ? pick : offen ? 0.7 : 0.08 + mahl * 0.3 * Math.abs(Math.sin(t * 30));
          at(c, -40, 6, -mund * 0.5, 1, () => shape(c, poly([[8, -6], [-56, 8], [8, 26]]), "#e87a10", INK, L));
          if (t >= 0.22 && t < 0.38) drawBall(c, s.skin, -66, -2, 30, 0.5);
          blit(c, layer("mas-huhnkopf", -110, -90, 70, 90, q => {
            // Kamm = halbes Zahnrad
            inside(q, u => u.rect(-110, -90, 180, 66), () => zahnrad(q, 4, -34, 42, 0.2, ROT, ROT));
            shape(q, ell(0, 0, 54, 50), "#fff7e6", INK, L + 1);
            shape(q, poly([[-40, -20], [-104, -2], [-40, 10]]), "#ff9a1f", INK, L);
            shape(q, u => { u.moveTo(-34, 24); u.bezierCurveTo(-64, 40, -46, 78, -28, 68); u.bezierCurveTo(-14, 62, -16, 36, -20, 24); u.closePath(); }, ROT, INK, L);
            shape(q, ell(-4, -10, 25), MESSING, INK, L);
          }));
          shape(c, ell(-4, -10, 17), "#fff", INK, 4); const w = a.calm ? 0 : mahl * t * 30; shape(c, ell(-4 + (mahl > 0.1 ? Math.cos(w) * 7 : offen ? 7 : -6), -10 + (mahl > 0.1 ? Math.sin(w) * 7 : 1), 8), INK, null);
        }));
      }, 1 - druck * 0.07);
      if (t < 0.22) { const q = smooth((t - 0.13) / 0.09); drawBall(c, s.skin, mix(-50, -72, q), mix(s.y - G, -150, q), 30, t * 5); };
    });
  },
  front(c, s) { feld(c, s, () => knall(c, s.X + 84, -195, 85, (s.t - HAU) / 0.14)); },
  ton({ osc, noise }) {
    osc("square", 620, 900, 0.06, 0.1, 0.05); osc("square", 1300, 700, 0.05, 0.14, 0.23);
    for (let i = 0; i < 7; i++) osc("square", i % 2 ? 210 : 170, 150, 0.03, 0.09, 0.42 + i * 0.03);
    osc("sine", 300, 900, 0.1, 0.4, 0.62); osc("square", 1900, 900, 0.05, 0.16, HAU); noise(0.12, 0.4, "highpass", 2200, 1, HAU);
    [0.93, 1.0, 1.07].forEach(t => osc("square", 700, 640, 0.045, 0.1, t)); osc("square", 760, 1250, 0.22, 0.12, 1.14);
  },
};
