// Psst: Riesen-Oma strickt hinter dem Feld eine Decke, bringt den Gegner ins Bett und legt den Finger auf den Mund: Ruhe im Stadion!
import { G, INK, L, TAU, aus, back, box, clamp, ell, einmal, eo, feld, inside, mix, at, rohr, shade, shape, smooth, staub, strich, welt } from "/skizzen/h.js";
import { HAUT, JACKE, JACKE2, bommel, feldX, hand, kopf, maschen, nadel } from "/skizzen/oma/figur.js";
let S = null;
const HOLZ = "#c97b3c", HOLZ2 = "#9a5829";
const flicken = (c, x0, y0, nx, ny, g, col) => { const F = [col, "#fff4dc", "#ff7fa8", "#ffd257", "#19b59b"]; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { c.fillStyle = F[(i * 2 + j * 3) % 5]; c.fillRect(x0 + i * g, y0 + j * g, g + 1, g + 1); } maschen(c, x0, y0, x0 + nx * g, y0 + ny * g, 16, "rgba(0,0,40,.13)"); c.beginPath(); for (let i = 1; i < nx; i++) { c.moveTo(x0 + i * g, y0); c.lineTo(x0 + i * g, y0 + ny * g); } for (let j = 1; j < ny; j++) { c.moveTo(x0, y0 + j * g); c.lineTo(x0 + nx * g, y0 + j * g); } c.setLineDash([8, 7]); strich(c, 3, "rgba(20,20,60,.45)"); c.setLineDash([]); };
export const react = {
  bett: (p, r, k, e) => {
    if (!S) return {}; const s = S, f = s.dir * s.f, col = s.col, auf = back(k / 0.2) * e, ru = smooth(k / 0.16) * e, dx = s.dir * (s.X - s.opp) * s.gr * smooth(k / 0.12), rot = -f * 0.62 * ru, dy = -52 * auf, atm = Math.sin(k * 5), zu = clamp((k - 0.1) / 0.12, 0, 1);
    return { dx, dy, rot, dir: f, mood: "happy",
      back: c => { c.lineJoin = c.lineCap = "round"; c.translate(p.x + dx, G); c.scale(f, Math.max(0.01, auf)); c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(80, 3, 210, 10, 0, 0, TAU); c.fill();
        shape(c, q => { q.moveTo(-112, 0); q.lineTo(-112, -140); q.quadraticCurveTo(-98, -186, -80, -140); q.lineTo(-80, 0); q.closePath(); }, HOLZ, INK, L + 1); shape(c, ell(-96, -172, 14), "#ffd257", INK, L);
        shape(c, box(-92, -40, 340, 26, 6), HOLZ2, INK, L); shape(c, box(-84, -64, 324, 32, 12), "#fff", INK, L); at(c, -36, -78, -0.35, 1, () => shape(c, box(-50, -30, 92, 56, 24), "#e8eeff", INK, L)); },
      face: c => { c.lineJoin = c.lineCap = "round"; c.translate(p.x, p.y); c.scale(f, 1);   // Schlafmaske und Zipfelmütze liegen am Kopf an
        const m = back((k - 0.12) / 0.14) * e; if (k < 0.12 || m < 0.03) return;
        at(c, r * 0.12, -r * 0.02, 0, m, () => { shape(c, box(-r * 0.68, -r * 0.27, r * 1.36, r * 0.52, r * 0.24), col, INK, L); c.beginPath(); for (const g of [-1, 1]) { c.moveTo(g * r * 0.32 - 12, -2); c.quadraticCurveTo(g * r * 0.32, 11, g * r * 0.32 + 12, -2); } strich(c, 5, "#fff"); });
        at(c, 0, -r * 0.42, 0, m, () => { shape(c, q => { q.moveTo(-r * 0.96, 0); q.bezierCurveTo(-r * 0.9, -r * 1.1, -r * 0.1, -r * 1.35, r * 0.7, -r * 1.12); q.quadraticCurveTo(r * 1.35, -r * 0.95, r * 1.5, -r * 0.4 + atm * 5); q.quadraticCurveTo(r * 1.05, -r * 0.75, r * 0.75, -r * 0.6); q.quadraticCurveTo(r * 0.98, -r * 0.3, r * 0.96, 0); q.closePath(); }, col, INK, L); c.beginPath(); c.moveTo(-r * 0.7, -r * 0.5); c.quadraticCurveTo(0, -r * 0.62, r * 0.78, -r * 0.5); strich(c, 9, "#fff"); shape(c, box(-r * 1.06, -r * 0.16, r * 2.12, r * 0.32, r * 0.16), "#fff", INK, L); bommel(c, r * 1.5, -r * 0.32 + atm * 5, r * 0.25); }); },
      front: c => { c.lineJoin = c.lineCap = "round"; c.translate(p.x, G - dy); c.save(); c.scale(f, 1);
        const y = mix(-110, 0, zu * zu), b = 1 + atm * 0.035, q0 = Math.min(1, k * 9) * e; c.save(); c.globalAlpha *= q0; c.translate(0, y); c.scale(1, zu < 1 ? 1 : b);
        const D = q => { q.moveTo(10, -22); q.quadraticCurveTo(-2, -66, 22, -88); q.bezierCurveTo(80, -122, 150, -108, 190, -92); q.quadraticCurveTo(214, -118, 236, -92); q.quadraticCurveTo(252, -50, 246, -18); for (let x = 246; x > 20; x -= 29.5) q.quadraticCurveTo(x - 15, -2, x - 29.5, -20); q.closePath(); };
        shape(c, D, col, null); inside(c, D, () => flicken(c, -10, -122, 7, 3, 42, col)); shape(c, D, null, INK, L + 1); c.restore();
        c.save(); c.scale(1, Math.max(0.01, auf)); shape(c, q => { q.moveTo(244, 0); q.lineTo(244, -92); q.quadraticCurveTo(258, -120, 272, -92); q.lineTo(272, 0); q.closePath(); }, HOLZ, INK, L + 1); shape(c, ell(258, -114, 12), "#ffd257", INK, L); c.restore(); c.restore();
        // Schnarchen
        for (const [j, x, yy, g] of [[0, 84, -200, 14], [1, 112, -238, 20], [2, 146, -284, 27]]) { const m = back((k - 0.24 - j * 0.08) / 0.14) * e; if (k > 0.24 + j * 0.08 && m > 0.03) at(c, -f * (x - 20), yy + 30 + atm * 4, -0.12, m, () => { const Z = q => { q.moveTo(-g * 0.6, -g * 0.6); q.lineTo(g * 0.6, -g * 0.6); q.lineTo(-g * 0.6, g * 0.6); q.lineTo(g * 0.6, g * 0.6); }; rohr(c, Z, 7, "#fff"); }); } } };
  },
};
export default {
  dur: 1.6, still: 1.1, hoch: 335, react: { opp: ["bett", 0.55] },
  start(s, a) { S = s; s.opp = feldX(s, s.ox); const me = feldX(s, s.pos[s.i]); s.f = me < s.opp ? 1 : -1; s.X = clamp(s.opp, s.f > 0 ? 170 : 390, s.f > 0 ? 690 : 880); a.shake(8); },
  back(c, s, a) {
    const t = s.t, k = back((t - 0.02) / 0.36) * aus(s, 0.24); if (k < 0.02) return;
    const eif = t < 0.56, psst = back((t - 0.72) / 0.18) * (t > 0.72 ? 1 : 0), z = Math.sin(t * 56), wieg = a.calm ? 0 : Math.sin(t * 6) * 0.02;
    if (!a.calm && eif && t > 0.18 && Math.random() < 0.8) { const p = welt(s, s.X + s.f * 138 + (Math.random() < 0.5 ? 1 : -1) * 125, -130); a.P({ type: "smoke", ...p, vx: 0, vy: -120, life: 0.45, size: 16, col: "rgba(235,238,250,.7)", drag: 1.5 }); }
    feld(c, s, () => inside(c, q => q.rect(-300, -520, 2200, 520), () => at(c, s.X + s.f * 138, 350 * (1 - k), wieg, 1, () => {
      c.scale(-s.f, 1);   // schaut zum Kopfkissen
      const H = 30 * psst;
      // Schultern und Jacke
      shape(c, q => { q.moveTo(-40, -164); q.bezierCurveTo(-120, -156, -140, -90, -146, 20); q.lineTo(146, 20); q.bezierCurveTo(140, -90, 120, -156, 40, -164); q.closePath(); }, JACKE, INK, L + 1);
      inside(c, q => q.rect(-150, -170, 300, 190), () => { c.beginPath(); c.moveTo(6, -150); c.lineTo(6, 20); strich(c, 5, JACKE2); for (const y of [-120, -88, -56]) shape(c, ell(20, y, 7), "#ffe14d", INK, 4); });
      shape(c, q => { q.moveTo(-48, -160); q.quadraticCurveTo(0, -128, 48, -160); q.lineTo(34, -178); q.lineTo(-34, -178); q.closePath(); }, "#fff", INK, L);
      at(c, 0, -210, 0.07 * psst + (eif && !a.calm ? z * 0.02 : 0), 1.1, () => kopf(c, eif ? "eifer" : t > 0.72 ? "psst" : "eifer", { blick: t > 0.72 ? 0.05 : 0.4, tief: eif ? 0.8 : 0, zu: t > 0.98 }));
      const arm = (x0, y0, x1, y1, x2, y2, col) => { rohr(c, q => { q.moveTo(x0, y0); q.quadraticCurveTo(x1, y1, x2, y2); }, 36, col); hand(c, x2, y2, 23); };
      if (eif) { const h = 118 * eo((t - 0.14) / 0.36); if (h > 4) { const D = box(-92, -112, 184, h, 8); shape(c, D, s.col, null); inside(c, D, () => flicken(c, -92, -112, 5, 3, 42, s.col)); shape(c, D, null, INK, L); } nadel(c, -58, -112 + z * 10, -0.35 - z * 0.3, 130); nadel(c, 58, -112 - z * 10, Math.PI + 0.35 + z * 0.3, 130); arm(-104, -108, -130, -60, -66, -104 + z * 10, JACKE2); arm(104, -108, 130, -60, 66, -104 - z * 10, JACKE2); }
      else {
        const w = 1 - Math.min(1, smooth((t - 0.56) / 0.16)), hx = mix(74, 26, Math.min(1, psst)), hy = mix(-60 - 90 * w, -112, psst);
        rohr(c, q => { q.moveTo(-104, -108); q.quadraticCurveTo(-170, -70, -96, mix(-150, -88, 1 - w)); }, 36, JACKE2); hand(c, -96, mix(-150, -88, 1 - w), 23);
        rohr(c, q => { q.moveTo(108, -104); q.quadraticCurveTo(110, -40, hx + 6, hy + 18); }, 36, JACKE2);
        if (psst > 0.1) { rohr(c, q => { q.moveTo(hx, hy - 2); q.lineTo(hx - 7, hy - 68 * psst); }, 14, HAUT); } hand(c, hx, hy, 23); c.beginPath(); for (const v of [-6, 4, 13]) { c.moveTo(hx + v - 6, hy - 6 + Math.abs(v)); c.lineTo(hx + v + 4, hy - 5 + Math.abs(v)); } strich(c, 3.5, shade(HAUT, -0.35));
      }
    })));
  },
  front() {},
};
