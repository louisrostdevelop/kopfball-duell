// Skizze 3: Der Chef macht Pause. Im Dunkeln strampelt jemand im Rad (nur der Umriss), Licht an: Es ist der Gegner, und der Hamster sonnt sich unter der Birne
import { COL, INK, L, TAU, at, aus, back, blit, box, clamp, drawHead, einmal, ell, feld, glow, layer, lin, mix, poly, rohr, shape, smooth, staub, strich } from "/skizzen/h.js";
import { F, R, birne, kabel, pfote, rad, vorn } from "/skizzen/hamster/figur.js";
const X = 184, RR = 128, B = 740, AN = 0.74;
const dunkel = s => smooth((s.t - 0.2) / 0.14) * (1 - smooth((s.t - AN) / 0.05));
export default {
  dur: 1.6, still: 1.1, hoch: 368,
  start(s, a) { staub(s, a, X, 140, 10); },
  back(c, s, a) {
    const t = s.t, g = back(t / 0.32) * aus(s), an = smooth((t - AN) / 0.05); if (g < 0.03) return;
    feld(c, s, () => {
      kabel(c, [[X + 60, -10], [X + 190, 6], [B - 330, 0], [B + 160, -8]], g, t);
      if (an > 0) { c.save(); c.globalAlpha *= 0.62 * an * g; c.fillStyle = "#fff0a0"; c.beginPath(); c.moveTo(B - 40, -250 * g); c.lineTo(B + 40, -250 * g); c.lineTo(B + 200, 0); c.lineTo(B - 200, 0); c.fill(); c.restore(); }
    });
  },
  front(c, s, a) {
    const t = s.t, g = back(t / 0.32) * aus(s), an = smooth((t - AN) / 0.05), du = a.calm ? 0 : dunkel(s); if (g < 0.03) return;
    einmal(s, "an", AN, () => a.shake(12));
    const w = t * 26, hop = Math.abs(Math.sin(w)) * 7, hell = t >= AN;
    feld(c, s, () => {
      // Dunkelheit unter dem Tor-Band (läuft nach oben aus); Rad, Lampe und Umriss liegen darüber
      if (du > 0.01) { c.save(); c.globalAlpha *= 0.8 * du; c.fillStyle = lin(c, -375, -270, [[0, "rgba(7,12,34,0)"], [1, "rgba(7,12,34,1)"]]); c.fillRect(-900, -375, 4200, 900); c.restore(); }
      // Stehlampe mit der Birne kopfüber
      c.save(); c.scale(1, g);
      rohr(c, q => { q.moveTo(B + 190, -6); q.lineTo(B + 190, -200); q.bezierCurveTo(B + 190, -330, B + 60, -342, B, -318); }, 12, "#8fa0c4"); shape(c, box(B + 140, -14, 100, 16, 6), "#56658a", INK, L);
      at(c, B, -322, Math.PI, 0.5, () => birne(c, Math.max(an, 0.25 * smooth((t - 0.4) / 0.2)), t, true, false));
      c.restore();
      // Rad mit dem Gegner
      at(c, X, -150 * g, 0, g, () => {
        rad(c, RR, t * 9, s.col, 150);
        const bein = ph => { const st = Math.sin(w + ph) * 30, he = Math.max(0, Math.cos(w + ph)) * 22; shape(c, q => { q.moveTo(-18 + st, 96 - he); q.quadraticCurveTo(-18 + st, 78 - he, 2 + st, 80 - he); q.quadraticCurveTo(34 + st, 86 - he, 32 + st, 104 - he); q.lineTo(-18 + st, 104 - he); q.closePath(); }, hell ? [COL.p1, COL.p2][1 - s.i] : "#0b1130", INK, L); };
        bein(0);
        at(c, 0, 22 - hop, 0.12, 1, () => {
          if (hell) drawHead(c, s.gegner, 0, 0, 58, { dir: 1, mood: "angry", look: 0, t });
          else { shape(c, ell(0, 0, 62, 58), "#0b1130", "#5a6fae", 4); c.beginPath(); c.arc(0, 0, 48, -1.2, -0.3); strich(c, 6, "#33457f"); }
        });
        bein(Math.PI);
        for (let k = 0; k < 3; k++) { const q = (t * 2.3 + k / 3) % 1; at(c, -52 - q * 48, -30 - Math.sin(q * 3) * 26 + k * 6, -1.1, 1.15 - q * 0.5, () => shape(c, u => { u.moveTo(0, -13); u.quadraticCurveTo(10, 4, 0, 7); u.quadraticCurveTo(-10, 4, 0, -13); }, "#8fdcff", INK, 3)); }
      });
      // Liegestuhl mit Hamster: lehnt entspannt, wippt mit dem Fuß, schlürft
      const auf = t > AN ? 1 + 0.16 * Math.sin(clamp((t - AN) / 0.22, 0, 1) * Math.PI) : 1, zug = smooth((t - 0.95) / 0.1) * (1 - smooth((t - 1.2) / 0.08));
      if (hell) at(c, B + 10, 0, 0, g * 1.06 * (2 - auf), () => {
        blit(c, layer("hm-liege" + s.col, -180, -190, 170, 10, q => {
          rohr(q, u => { u.moveTo(-96, -50); u.lineTo(-60, 0); u.moveTo(92, -46); u.lineTo(60, 0); u.moveTo(-60, -46); u.lineTo(-104, 0); u.moveTo(56, -46); u.lineTo(104, 0); }, 10, "#c98f3c");
          const tuch = [[-142, -160], [-118, -170], [-62, -66], [138, -62], [138, -42], [-80, -42]]; shape(q, poly(tuch), "#fff", null); q.save(); q.beginPath(); poly(tuch)(q); q.clip(); q.fillStyle = s.col; for (let k = -1; k < 6; k++) q.fillRect(-60 + k * 40, -80, 20, 50); for (let k = 0; k < 3; k++) { q.beginPath(); q.moveTo(-160, -150 + k * 40); q.lineTo(-60, -180 + k * 40); q.lineTo(-60, -162 + k * 40); q.lineTo(-160, -132 + k * 40); q.fill(); } q.restore(); shape(q, poly(tuch), null, INK, L);
        }));
        const wipp = a.calm ? 0 : Math.sin(t * 11) * 0.3;
        // Beine lang auf der Liege, ein Fuß wippt
        for (const [d, r] of [[0, 0], [22, wipp]]) { rohr(c, q => { q.moveTo(6, -84 + d * 0.3); q.lineTo(92 - d, -82 - d * 0.6); }, 19, F); at(c, 100 - d, -86 - d * 0.6, r, 1, () => shape(c, ell(0, -10, 13, 21, 0.15), R, INK, 4)); }
        at(c, -40, -122, -0.3, 1.02, () => { vorn(c, { ohneArme: true, augen: "brille", t, auf: 0.55 + zug * 0.2, beine: 0 }); });
        // Arm hinterm Kopf, Arm mit Glas
        rohr(c, q => { q.moveTo(-92, -110); q.quadraticCurveTo(-134, -140, -104, -172); }, 15, F);
        rohr(c, q => { q.moveTo(8, -104); q.quadraticCurveTo(40, -92, 56, -122); }, 15, F);
        at(c, 62, -134, 0.08, 1, () => { rohr(c, q => { q.moveTo(4, 0); q.lineTo(-8, -52); q.lineTo(-30, -62); }, 5, "#ff5f86"); shape(c, poly([[-22, -34], [24, -34], [16, 24], [-14, 24]]), "rgba(230,250,255,.9)", INK, L); shape(c, poly([[-19, -16 + zug * 14], [21, -16 + zug * 14], [15, 21], [-13, 21]]), "#ff9a1f", null); shape(c, ell(24, -34, 13), "#ffe14d", INK, 4); pfote(c, -4, 14, 0, 12); });
      });
    });
  },
};
