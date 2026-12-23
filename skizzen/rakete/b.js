// Skizze B „Scheibenwischer“: Aus dem Tor schraubt sich eine Rakete genau auf uns zu und bremst vor der Kamera. Auf der Glasnase
// klebt der Ball. Pointe: Der Wischer wischt ihn weg, dahinter grinst riesig der Schütze.
import { ENDE, INK, TAU, COL, L, G, feld, aus, at, mix, eo, einmal, smooth, back, shape, ell, box, poly, rohr, strich, inside, layer, blit, shade, frei, clamp, drawHead, drawBall } from "../kit.js";
import { rauch, flamme, glutF } from "./teile.js";
const bahn = (s, q) => { const w = q * 8, r = 95 * Math.sin(q * Math.PI); return { x: mix(-60, s.X, q ** 1.35) + Math.cos(w) * r * 0.6, y: mix(-90, -142, q) + Math.sin(w) * r * 0.8, g: 0.26 + 0.79 * q ** 1.7 }; };
export default {
  dur: ENDE, still: 1.06, hoch: 372, ball: true,
  start(s, a) { a.shake(10); s.X = frei(s, [600, 520, 680], 180); },
  front(c, s, a) {
    const t = s.t, q = clamp(t / 0.54, 0, 1), k = q ** 1.35, p = bahn(s, Math.min(1, k)), da = t - 0.54, ab = Math.max(0, t - 1.32) / 0.28;
    einmal(s, "da", 0.54, () => a.shake(26));
    const col = s.col, dk = shade(col, -0.3), hell = shade(col, 0.28), g = p.g * (1 + (da > 0 && !a.calm ? 0.13 * Math.exp(-da * 11) * Math.cos(da * 26) : 0));
    feld(c, s, () => {
      // Rauchspirale vom Tor bis zu uns
      const l = [], N = 22; for (let i = 0; i < N; i++) { const u = i / N; if (u > k - 0.05 || u > 0.72) break; const o = bahn(s, u), alt = smooth((t - 0.95 - u * 0.25) / 0.3); l.push([o.x, o.y, (24 + 52 * u + 13 * Math.sin(i * 2.7)) * (1 - alt)]); }
      rauch(c, l);
      const wx = p.x + 1500 * ab * ab, sw = a.calm ? 0 : Math.sin(t * 8) * 4 * (da > 0);
      at(c, wx, p.y + sw - 20 * ab, (a.calm ? 0 : Math.sin(k * 9) * 0.35 * (1 - Math.min(1, k))) - ab * 0.25, g * (1 + 0.15 * ab), () => {
        // Rumpf läuft perspektivisch nach hinten zum Tor zurück, dort Flossen und Feuer
        const pack = 1 - 0.3 * Math.exp(-Math.max(0, da) * 14) * (da > 0 && !a.calm); // staucht sich beim Bremsen
        at(c, 0, 0, 0, pack, () => {
          at(c, -300, -18, 0.06, 1, () => flamme(c, 150, 46, a.calm ? 0 : t, glutF(s.i)));
          blit(c, layer("rakete-heck" + col, -400, -210, 60, 190, e => {
            shape(e, poly([[-296, -66], [-322, -58], [-322, 24], [-296, 34]]), "#56658a", INK, L + 1);
            shape(e, u => { u.moveTo(-170, -98); u.quadraticCurveTo(-230, -190, -356, -190); u.quadraticCurveTo(-318, -110, -292, -56); u.closePath(); }, col, INK, L + 2);
            e.beginPath(); e.moveTo(-222, -140); e.quadraticCurveTo(-270, -174, -322, -176); strich(e, 9, hell);
            shape(e, u => { u.moveTo(-170, 82); u.quadraticCurveTo(-230, 160, -350, 164); u.quadraticCurveTo(-316, 90, -292, 28); u.closePath(); }, dk, INK, L + 2);
            const leib = u => { u.moveTo(-14, -150); u.quadraticCurveTo(-190, -126, -300, -66); u.quadraticCurveTo(-316, -16, -300, 34); u.quadraticCurveTo(-190, 120, -14, 150); u.closePath(); };
            shape(e, leib, "#f4f6ff", null); inside(e, leib, () => {
              e.fillStyle = "#c2cbe4"; e.beginPath(); e.moveTo(-330, 4); e.quadraticCurveTo(-160, 40, 0, 50); e.lineTo(0, 200); e.lineTo(-330, 200); e.fill();
              for (const [x, w] of [[-262, 30], [-212, 16]]) { e.beginPath(); e.moveTo(x, -170); e.quadraticCurveTo(x - 34, -10, x, 160); e.lineTo(x + w, 160); e.quadraticCurveTo(x + w - 34, -10, x + w, -170); e.closePath(); e.fillStyle = col; e.fill(); strich(e, 4, INK); }
            }); shape(e, leib, null, INK, L + 3);
            shape(e, u => { u.moveTo(-346, -22); u.lineTo(-190, -20); u.quadraticCurveTo(-170, -8, -190, 6); u.lineTo(-346, 0); u.closePath(); }, dk, INK, L);
          }));
        }, 1);
        blit(c, layer("rakete-vorn" + col, -240, -240, 240, 240, e => {
          shape(e, ell(0, 0, 150), "#c2cbe4", INK, L + 3); inside(e, ell(0, 0, 147), () => { e.fillStyle = "#f4f6ff"; e.beginPath(); e.arc(-8, -20, 146, 0, TAU); e.fill(); });
          for (let i = 0; i < 12; i++) { const w = i / 12 * TAU + 0.26; shape(e, ell(Math.cos(w) * 136, Math.sin(w) * 136, 5), "#8fa0c4", INK, 3); }
          shape(e, ell(0, 0, 124), col, INK, L + 1); e.beginPath(); e.arc(0, 0, 117, 0.3, 2.6); strich(e, 9, dk); e.beginPath(); e.arc(0, 0, 117, 3.5, 5); strich(e, 8, hell);
          shape(e, ell(0, 0, 108), "#8fd8ff", INK, L + 1); inside(e, ell(0, 0, 105), () => { e.fillStyle = "#4a9fe0"; e.beginPath(); e.ellipse(0, 100, 130, 62, 0, 0, TAU); e.fill(); });
        }));
        // Schütze hinter der Scheibe
        const wisch = smooth((t - 0.72) / 0.2), lacht = back((t - 0.8) / 0.22), arm = mix(-1.25, 1.25, wisch);
        inside(c, ell(0, 0, 105), () => { drawHead(c, s.ch, 0, 18 + (a.calm ? 0 : Math.sin(t * 14) * 3 * wisch), 70 + 8 * lacht, { dir: 1, mood: "happy", look: 0, t }); });
        c.beginPath(); c.arc(0, 0, 90, 3.45, 4.3); strich(c, 11, "rgba(255,255,255,.85)");
        // Ball klebt platt an der Scheibe, der Wischer schubst ihn
        const flug = Math.max(0, t - 0.82), bx = flug ? 40 + 900 * flug : mix(0, 40, smooth((t - 0.76) / 0.06)), by = flug ? -30 - 330 * flug + 1500 * flug * flug : 0;
        const platt = 1 + 0.07 * (da > 0) * !flug;
        if (!a.calm || flug === 0) { if (by < 400) at(c, bx, by, 0, platt, () => drawBall(c, s.skin, 0, 0, flug ? mix(98, 46, Math.min(1, flug * 4)) : 98, flug * 14), 2 - platt); }
        else drawBall(c, s.skin, 215, 60, 42, 0.4);
        // Wischer
        inside(c, ell(0, 0, 107), () => at(c, 0, 112, arm, 1, () => { rohr(c, u => { u.moveTo(0, 0); u.lineTo(0, -120); }, 9, "#8fa0c4"); shape(c, box(-9, -204, 18, 136, 8), "#2f3b5c", INK, L); })); shape(c, ell(0, 116, 17), COL.gold, INK, L);
      });
      // Quietschbögen
      if (t > 0.76 && t < 1.0 && !a.calm) { c.globalAlpha *= 1 - smooth((t - 0.9) / 0.1); c.beginPath(); for (const r of [226, 250]) { c.moveTo(p.x + Math.cos(-0.5) * r, p.y + Math.sin(-0.5) * r); c.arc(p.x, p.y, r, -0.5, 0.1); } strich(c, 14, INK); strich(c, 7, "#fff"); }
    });
  },
  ton({ osc, noise }) {
    noise(0.55, 0.6, "bandpass", 300, 1, 0, 3200); osc("sawtooth", 90, 420, 0.5, 0.22, 0.02); osc("sine", 160, 50, 0.2, 0.6, 0.54); noise(0.12, 0.4, "lowpass", 900, 1, 0.54);
    osc("sine", 700, 1500, 0.18, 0.28, 0.73); osc("triangle", 300, 900, 0.1, 0.3, 0.84); osc("sine", 1500, 800, 0.18, 0.15, 1.0); noise(0.3, 0.45, "bandpass", 700, 1, 1.3, 3000);
  },
};
