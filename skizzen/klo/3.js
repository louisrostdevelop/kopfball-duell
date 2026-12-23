// Klopapier 3 „Tröööt“: die Rolle flieht, das Klo schlürft das Papier wie Spaghetti; die Pappe bleibt im Maul stecken und wird zur Tröte
import { TAU, INK, at, aus, auge, back, blit, box, ell, einmal, eo, feld, inside, layer, mix, poly, rohr, shape, smooth, staub, strich, clamp, shade, COL } from "/skizzen/h.js";
import { bahn, rolle, PAPIER, PAPPE, PAPPE_D, SCHATT } from "./teile.js";
const X = 150, ZU = 0.72;
const flucht = s => { const t = s.t, k = smooth((t - 0.38) / 0.3), z = clamp((t - 0.62) / (ZU - 0.62), 0, 1) ** 2; return { x: mix(mix(260, 800, eo((t - 0.1) / 0.36)), 340, z), y: mix(-150, -185, z), R: mix(112, 44, k), z }; };
const stoss = s => { const t = s.t - 0.86; return t < 0 ? 0 : clamp(back(t / 0.16) - 0.26 * Math.max(0, Math.sin(clamp((t - 0.2) / 0.12, 0, 1) * Math.PI)) - smooth((t - 0.5) / 0.18), 0, 1.06); };
// Vom Tröten durchgepustet: lehnt sich weg, zittert, ein Blatt klebt am Kopf
export const react = { klotroet: (p, r, k, e) => { const v = clamp(k / 0.1, 0, 1) * (1 - smooth((k - 0.5) / 0.2)); return { mood: "sad", dx: Math.sin(k * 42) * 3 * v, dy: -Math.abs(Math.sin(k * 13)) * 16 * v, rot: Math.sin(k * 42) * 0.06 * v - p.dir * 0.12 * v,
  front: c => { const f = back(k / 0.2); c.save(); c.globalAlpha = e; c.translate(p.x, p.y - r * 0.95 - (1 - Math.min(1, f)) * 90); c.rotate(Math.sin(k * 11) * 0.08 - 0.08); c.lineJoin = "round"; shape(c, q => { q.moveTo(-r * 0.72, 0); q.quadraticCurveTo(0, -r * 0.5, r * 0.72, 0); q.lineTo(r * 0.8, r * 0.62); q.quadraticCurveTo(r * 0.62, r * 0.5, r * 0.5, r * 0.12); q.quadraticCurveTo(0, -r * 0.12, -r * 0.5, r * 0.12); q.quadraticCurveTo(-r * 0.6, r * 0.6, -r * 0.84, r * 0.68); q.closePath(); }, PAPIER, INK, 4); c.restore(); } }; } };
export default {
  dur: 1.6, still: 1.1, hoch: 335, react: { opp: ["klotroet", 0.9] },
  start(s, a) { a.shake(12); staub(s, a, 60, 120, 12); },
  back(c, s, a) {
    const t = s.t, d = back((t - 0.02) / 0.26) * aus(s, 0.18); if (d < 0.03) return;
    const satt = t >= ZU, holt = smooth((t - ZU) / 0.1) * (1 - smooth((t - 0.86) / 0.06)), st = stoss(s), schl = !satt && t > 0.34 ? 1 : 0, kau = schl && !a.calm ? Math.sin(t * 34) * 0.05 : 0;
    const auf = satt ? 0.3 : mix(0.75, 0.5, smooth((t - 0.34) / 0.1)) + kau, bl = Math.max(holt, st * 0.62);
    einmal(s, "troet", 0.87, () => a.shake(14)); einmal(s, "plopp", ZU, () => a.shake(10));
    feld(c, s, () => {
      const hop = t < 0.34 ? Math.abs(Math.sin(t * 14)) * 22 : 0;
      c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(X, 4, 120 * d, 12, 0, 0, TAU); c.fill();
      at(c, X, -hop, -0.1 * holt + 0.06 * st + (a.calm ? 0 : st * Math.sin(t * 40) * 0.012), d * (1 + 0.05 * bl), () => {
        blit(c, layer("kp-klo" + s.col, -150, -280, 160, 10, q => {
          shape(q, box(-128, -252, 80, 160, 12), "#eef4ff", INK, 6); q.fillStyle = SCHATT; q.fillRect(-122, -120, 68, 24); shape(q, box(-136, -270, 96, 24, 8), "#fff", INK, 6);
          rohr(q, u => { u.moveTo(-88, -226); u.lineTo(-62, -220); }, 8, COL.gold);
          const topf = u => { u.moveTo(-112, -112); u.lineTo(-76, -142); u.lineTo(136, -142); u.bezierCurveTo(140, -76, 78, -58, 58, -44); u.quadraticCurveTo(52, -20, 72, 0); u.lineTo(-84, 0); u.quadraticCurveTo(-62, -40, -78, -70); u.closePath(); };
          shape(q, topf, "#fff", null); inside(q, topf, () => { q.fillStyle = SCHATT; q.beginPath(); q.moveTo(150, -96); q.bezierCurveTo(60, -40, 10, -80, -20, 10); q.lineTo(150, 10); q.fill(); }); shape(q, topf, null, INK, 6);
        }));
        // Maul: Deckel oben, Brille unten, dazwischen Schlund und Zunge
        const hx = -52, hy = -152, L = 196, tx = hx + Math.cos(auf) * L, ty = hy - Math.sin(auf) * L;
        shape(c, q => { q.moveTo(hx, hy); q.lineTo(tx - 6, ty); q.quadraticCurveTo(tx - 50, (ty + hy) / 2, 118, hy); q.closePath(); }, "#7a1f3b", INK, 5);
        shape(c, q => { q.moveTo(0, -150); q.quadraticCurveTo(60, -196 + auf * 20, 116, -152); q.closePath(); }, "#ff7a9a", INK, 4);
        shape(c, box(-66, -160, 212, 20, 10), s.col, INK, 6);
        // Backe bläht sich
        if (bl > 0.02) { shape(c, ell(52, -122, 40 + 32 * bl, 26 + 26 * bl), "#fff", INK, 6); shape(c, ell(62, -118, 24 * bl + 8, 15 * bl + 5), "rgba(255,110,130,.6)", null); }
        at(c, hx, hy, -auf, 1, () => {
          shape(c, box(-10, -22, L + 10, 24, 12), s.col, INK, 6); c.beginPath(); c.moveTo(20, -14); c.lineTo(150, -14); strich(c, 5, "rgba(255,255,255,.6)");
        });
        const ax = hx + Math.cos(auf) * 104 - Math.sin(auf) * 48, ay = hy - Math.sin(auf) * 104 - Math.cos(auf) * 48;
        if (st > 0.2) for (const f of [-1, 1]) { shape(c, ell(ax + f * 31, ay, 30, 33), "#fff", INK, 5); c.beginPath(); c.arc(ax + f * 31, ay + 9, 15, Math.PI * 1.1, Math.PI * 1.9); strich(c, 8, INK); }
        else { const g = satt ? 0.1 : 0.42; auge(c, ax - 31, ay, 31, g); auge(c, ax + 31, ay, 31, g); if (!satt) { c.beginPath(); c.moveTo(ax - 58, ay - 46); c.lineTo(ax - 10, ay - 30); c.moveTo(ax + 60, ay - 46); c.lineTo(ax + 14, ay - 30); strich(c, 10, INK); } }
      });
    });
  },
  front(c, s, a) {
    const t = s.t, d = aus(s, 0.18), p = flucht(s), st = stoss(s);
    feld(c, s, () => {
      if (t < ZU) {
        const w = clamp((t - 0.1) / 0.2, 0, 1); if (w <= 0) return;
        const mx = X + 70, my = -186, wel = (1 - p.z) * 20;
        // Papiernudel ins Maul
        if (p.x > mx + 40) bahn(c, q => { const n = 14, yr = p.y - p.R * 0.75; q.moveTo(mx, my); for (let i = 1; i <= n; i++) { const u = i / n; q.lineTo(mix(mx, p.x - p.R * 0.5, u), mix(my, yr, u) - 26 * Math.sin(u * Math.PI) + Math.sin(u * 15 + t * 45) * wel * Math.sin(u * Math.PI)); } }, 34);
        const la = t * 42;
        at(c, p.x, p.y - Math.abs(Math.sin(la)) * 6, p.z > 0 ? -0.5 * p.z : 0.16, w, () => {
          for (const f of [0, Math.PI]) { const b = Math.sin(la + f) * 34, h = Math.max(0, Math.cos(la + f)) * 22; rohr(c, q => { q.moveTo(0, p.R * 0.8); q.quadraticCurveTo(b * 0.9 + 12, p.R + 6, b, 142 - h); }, 9, PAPPE_D); shape(c, ell(b + 9, 142 - h, 19, 10), s.col, INK, 4); }
          rolle(c, p.R, t * 26, { blick: -0.4 });
          for (const f of [-1, 1]) rohr(c, q => { q.moveTo(f * p.R * 0.9, 6); q.quadraticCurveTo(f * (p.R + 34), 0, f * (p.R + 32), -52 + Math.sin(la + f) * 14); }, 9, PAPPE_D);
        });
        return;
      }
      // Tröte: Pappe steckt im Maul, das Papier rollt sich heraus
      const x0 = X + 96, y0 = -184, wob = a.calm ? 0 : Math.sin(t * 40) * 3 * st;
      at(c, mix(X, x0, d), y0 * d, -0.05 + 0.03 * st, d, () => {
        const len = 560 * st, ex = 118 + len, cr = mix(48, 34, Math.min(1, st));
        if (st > 0.03) bahn(c, q => { q.moveTo(100, 0); const n = 12; for (let i = 1; i <= n; i++) q.lineTo(100 + (ex - 100) * i / n, Math.sin(i * 0.9 - t * 30) * wob * i / n); }, 50, PAPIER);
        if (st > 0.03) { c.save(); c.beginPath(); c.moveTo(108, 0); c.lineTo(ex, 0); strich(c, 9, s.col); c.restore(); }
        // eingerollte Spitze
        at(c, ex, -cr + 25, 0, 1, () => { shape(c, ell(0, 0, cr + 4), PAPIER, INK, 5); c.beginPath(); for (let i = 0; i <= 30; i++) { const w = 1.4 - i * 0.42, r = cr * (1 - i / 32); c.lineTo(Math.cos(w) * r, Math.sin(w) * r); } strich(c, 4, s.col); });
        // Pappe mit erschrockenem Gesicht
        const ro = q => { q.moveTo(0, -32); q.lineTo(112, -32); q.ellipse(112, 0, 12, 32, 0, -Math.PI / 2, Math.PI / 2); q.lineTo(0, 32); q.ellipse(0, 0, 10, 32, 0, Math.PI / 2, Math.PI * 1.5); };
        shape(c, ro, PAPPE, null); inside(c, ro, () => { c.fillStyle = "rgba(120,66,24,.35)"; c.fillRect(-20, 14, 170, 30); c.beginPath(); for (const x of [-10, 40, 90]) { c.moveTo(x, 40); c.lineTo(x + 34, -40); } strich(c, 4, PAPPE_D); }); shape(c, ro, null, INK, 5.5);
        auge(c, 50, -8, 18, 0.25); auge(c, 84, -8, 18, 0.25); shape(c, ell(67, 20, 7, 6), "#4a2413", INK, 3);
      });
      // Tröt-Striche
      if (st > 0.6) { c.beginPath(); const ex = x0 + 118 + 560 * st, ey = y0 - 20; for (const q of [-0.5, 0.05, 0.6]) { const r = 68, l = 112 + (a.calm ? 0 : Math.sin(t * 18) * 8); c.moveTo(ex + Math.cos(q) * r, ey + Math.sin(q) * r); c.lineTo(ex + Math.cos(q) * l, ey + Math.sin(q) * l); } strich(c, 16, INK); strich(c, 8, COL.gold); }
    });
  },
};
