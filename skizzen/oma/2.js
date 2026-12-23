// Der Pulli passt: Oma wirft dem Gegner einen viel zu großen Strickpulli über, auf dem der Torschütze prangt; Kopf ploppt oben heraus
import { G, INK, L, TAU, aus, back, box, clamp, drawHead, ell, einmal, eo, feld, inside, mix, at, rohr, shade, shape, smooth, staub, strich, welt } from "/skizzen/h.js";
import { HAUT, JACKE, JACKE2, ROCK, bommel, feldX, hand, kopf, maschen, nadel } from "/skizzen/oma/figur.js";
let S = null;
const HO = 158;   // Schulterhöhe
const herz = (c, x, y, r, col = "#ff4f7e") => shape(c, q => { q.moveTo(x, y + r); q.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 0.8, y - r * 1.3, x, y - r * 0.4); q.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.9, y - r * 0.2, x, y + r); q.closePath(); }, col, INK, 4);
/** Pulli, Saum bei 0,0. arm: 0 Ärmel hoch (im Flug), 1 Ärmel hängen und laufen am Boden weiter */
function pulli(c, s, arm, w, kopfDir, kurz = 0) {
  const col = s.col, D = shade(col, -0.22);
  for (const f of [-1, 1]) {
    const lang = f === kurz ? 34 : 104;   // zum Torschützen hin kürzer, damit er frei bleibt
    const P = q => { q.moveTo(f * 84, -HO + 26); if (arm > 0) q.bezierCurveTo(f * 150, -HO + 30, f * (146 + w * 8), -22, f * (120 + lang * arm), -20 + w * f * 3 * (1 - arm)); else q.quadraticCurveTo(f * 150, -HO - 10 + w * 20, f * 196, -HO - 44 - w * 34); };
    rohr(c, P, 40, D); c.save(); c.beginPath(); P(c); c.lineCap = "butt"; c.setLineDash([14, 34]); strich(c, 40, "#fff"); c.restore();
    const [ex, ey, ro] = arm > 0 ? [f * (126 + lang * arm), -21, 0] : [f * 200, -HO - 48 - w * 34, -f * 0.7]; at(c, ex, ey, ro, 1, () => shape(c, box(-13, -25, 26, 50, 8), "#fff", INK, L));
  }
  const leib = q => { q.moveTo(-46, -HO - 8); q.quadraticCurveTo(-104, -HO, -112, -HO + 44); q.lineTo(-128, -16); q.quadraticCurveTo(0, 10, 128, -16); q.lineTo(112, -HO + 44); q.quadraticCurveTo(104, -HO, 46, -HO - 8); q.closePath(); };
  shape(c, leib, col, null);
  inside(c, leib, () => {
    maschen(c, -130, -HO, 130, 0, 17, "rgba(0,0,40,.15)");
    c.fillStyle = "#fff"; c.beginPath(); for (let x = -136; x < 136; x += 34) { c.moveTo(x, -26); c.lineTo(x + 17, -44); c.lineTo(x + 34, -26); } c.fill(); c.fillRect(-140, -20, 280, 40);
    c.beginPath(); for (let x = -126; x < 130; x += 14) { c.moveTo(x, -14); c.lineTo(x, 8); } strich(c, 4, "rgba(0,0,40,.18)");
  });
  shape(c, leib, null, INK, L + 1);
  shape(c, ell(0, -92, 53, 50), "#fff4dc", INK, 4); c.beginPath(); c.ellipse(0, -92, 46, 43, 0, 0, TAU); c.setLineDash([7, 7]); strich(c, 3, D); c.setLineDash([]);
  drawHead(c, s.ch, 0, -90, 37, { dir: kopfDir, mood: "happy", look: 0, t: 1 });
  for (const f of [-1, 1]) herz(c, f * 82, -84, 14);
}
const kragen = c => { shape(c, box(-60, -HO - 24, 120, 32, 16), "#fff", INK, L); c.beginPath(); for (let x = -44; x <= 44; x += 11) { c.moveTo(x, -HO - 17); c.lineTo(x, -HO + 1); } strich(c, 4, "rgba(0,0,40,.18)"); };
export const react = {
  pulli: (p, r, k, e) => {
    if (!S) return {}; const s = S, g = clamp(s.gr, 0.75, 1), plopp = back((k - 0.13) / 0.2) * e, da = Math.min(1, k * 40, e * 40), dx = s.dir * (s.X - s.opp) * s.gr * smooth(k / 0.1), dy = -(HO + 6) * g * plopp, w = Math.sin(k * 26) * Math.max(0, 1 - k * 2);
    const sq = k < 0.13 ? 0.62 : 1 + 0.16 * w;
    return { dx, dy, rot: w * 0.1, mood: k > 0.42 ? "happy" : "sad", front: c => { c.lineJoin = c.lineCap = "round"; c.translate(p.x, G - dy); c.globalAlpha *= da; c.scale(g * (2 - sq) , g * sq); pulli(c, s, eo((k - 0.1) / 0.2) || 0.01, w, p.dir, -s.f * s.dir); kragen(c); } };
  },
};
export default {
  dur: 1.6, still: 1.1, hoch: 320, react: { opp: ["pulli", 0.62] },
  start(s, a) { S = s; s.opp = feldX(s, s.ox); const me = feldX(s, s.pos[s.i]); s.X = clamp(s.opp, 270, 800); s.f = me < s.X ? 1 : -1; if (s.X + s.f * 235 > 960) s.f = -1; if (s.X + s.f * 235 < 100) s.f = 1; s.O = s.X + s.f * 232; },
  front(c, s, a) {
    const t = s.t, k = back((t - 0.02) / 0.28) * aus(s); if (k < 0.02) return;
    const wurf = smooth((t - 0.42) / 0.12), flug = clamp((t - 0.44) / 0.2, 0, 1), froh = t > 0.78, eif = t < 0.42, z = Math.sin(t * 58), lob = a.calm ? 0 : Math.sin(t * 11), hop = froh && !a.calm ? Math.abs(Math.sin((t - 0.78) * 11)) * 10 * (1 - smooth((t - 1.1) / 0.2)) : 0;
    einmal(s, "da", 0.08, () => staub(s, a, s.O, 80, 8)); einmal(s, "drauf", 0.66, () => { staub(s, a, s.X, 150, 12); a.shake(12); });
    if (!a.calm && eif && t > 0.15 && Math.random() < 0.7) { const p = welt(s, s.O - s.f * 80, -170); a.P({ type: "smoke", ...p, vx: 0, vy: -120, life: 0.45, size: 13, col: "rgba(235,238,250,.7)", drag: 1.5 }); }
    feld(c, s, () => {
      at(c, s.O, 0, 0, -s.f * k, () => { // Oma steht, schaut zum Gegner
        c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 3, 84, 10, 0, 0, TAU); c.fill();
        c.translate(0, -hop); c.rotate(froh ? lob * 0.035 : -0.16 * smooth((t - 0.3) / 0.1) * (1 - wurf) + 0.2 * wurf * (1 - smooth((t - 0.6) / 0.15)));
        for (const x of [-26, 26]) { rohr(c, q => { q.moveTo(x, -50); q.lineTo(x, -16); }, 17, HAUT); shape(c, ell(x + 8, -10, 25, 12), "#ff5b8c", INK, L); bommel(c, x + 22, -19, 9); }
        const arm = (x0, x1, y1, x2, y2, col) => { rohr(c, q => { q.moveTo(x0, -160); q.quadraticCurveTo(x1, y1, x2, y2); }, 24, col); hand(c, x2, y2, 16); };
        if (!froh) { if (eif) nadel(c, 74, -134 - z * 8, -0.9 + z * 0.4, 72); arm(28, 60, -120, eif ? 74 : mix(20, 108, wurf), eif ? -130 - z * 8 : mix(-300, -190, wurf), JACKE2); }
        shape(c, q => { q.moveTo(-42, -120); q.quadraticCurveTo(-74, -70, -80, -38); q.quadraticCurveTo(0, -20, 80, -38); q.quadraticCurveTo(70, -80, 42, -120); q.closePath(); }, ROCK, INK, L); c.fillStyle = "#fff"; for (const [x, y] of [[-44, -52], [-14, -46], [18, -46], [50, -54], [-32, -78], [2, -72], [34, -80], [-14, -98], [18, -100]]) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
        shape(c, q => { q.moveTo(-26, -190); q.bezierCurveTo(-62, -180, -58, -130, -52, -104); q.quadraticCurveTo(0, -92, 52, -104); q.bezierCurveTo(56, -140, 56, -180, 26, -190); q.closePath(); }, JACKE, INK, L); for (const y of [-158, -136, -114]) shape(c, ell(12, y, 5), "#ffe14d", INK, 3);
        if (eif) { at(c, 84, -128, 0, eo((t - 0.12) / 0.28), () => { shape(c, box(-46, 0, 92, 74, 12), s.col, INK, L); maschen(c, -40, 8, 40, 66, 15); c.fillStyle = "#fff"; c.fillRect(-43, 42, 86, 12); }); }
        at(c, 2, -216, froh ? 0.12 : 0, 0.94, () => kopf(c, froh ? "froh" : "eifer", { blick: 0.5, tief: eif ? 0.6 : -0.4 }));
        if (eif) nadel(c, 62, -124 + z * 8, -0.3 - z * 0.45, 78);
        if (froh) { arm(30, 92, -128, 60, -168 + lob * 2, JACKE2); arm(-32, 6, -96, 50, -158 + lob * 2, JACKE); }   // Hände gefaltet an der Wange: wie süß
        else arm(-32, 0, -110, eif ? 62 : mix(-20, 88, wurf), eif ? -122 + z * 8 : mix(-300, -176, wurf), JACKE);
      }, k);
      if (!eif && flug < 1) { const y = mix(-128, -10, flug * flug) - Math.sin(flug * Math.PI) * 12; at(c, mix(s.O - s.f * 120, s.X, eo(flug)), y, s.f * (1 - flug) * 0.35, mix(0.5, 0.95, flug), () => { pulli(c, s, 0, Math.sin(t * 30), 1); kragen(c); }); }
      if (froh) for (const [d, x, y, r] of [[0.84, -78, -262, 15], [0.94, 82, -250, 12]]) { const h = back((t - d) / 0.18) * aus(s); if (t > d && h > 0.03) at(c, s.O + s.f * -x, y - (t - d) * 26, 0.15, h, () => herz(c, 0, 0, r)); }
    });
  },
};
