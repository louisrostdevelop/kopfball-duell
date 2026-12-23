// Skizze 1: Der Rülpser. Das Tor klappt wie eine Handpuppe auf, schnappt den Ball, bläht sich und rülpst Konfetti quer übers Feld. Ups! Der Gegner klemmt sich die Nase zu
import { COL, INK, TAU, at, aus, back, clamp, drawBall, einmal, eo, feld, glow, mix, poly, rng, rohr, shape, smooth, staub, strich, box, ell } from "/skizzen/h.js";
import { hand, profil } from "/skizzen/hungertor/figur.js";
const X = 172, SNAP = 0.3, SCHLUCK = 0.5, BUMM = 0.76, UPS = 1.2;
const FARBEN = ["#ffd23f", "#ff5d8f", "#36d1ff", "#8ef06a", "#fff", "#b57bff"];
const r = rng(41), SCHNIPSEL = Array.from({ length: 78 }, (_, k) => ({ d: r(0.12, 1), w: r(-1, 1), g: r(15, 27), a: r(0, 6), v: r(-9, 9), f: FARBEN[k % 6], o: r(0, 0.16), rund: k % 4 === 0 }));
const WOLKE = Array.from({ length: 13 }, (_, k) => ({ q: (k + 0.6) / 13, o: r(-0.35, 0.35), g: r(0.85, 1.15) }));
function ruelps(c, s, a) {
  const t = s.t - BUMM; if (t < 0) return;
  const lang = 800 * eo(t / 0.24), weg = smooth((t - 0.44) / 0.18), ab = 1 - weg, x0 = X + 118, y0 = -150;
  // Druckwolke: Trichter mit Wolkenrand, innen hell, schrumpft am Ende ins Freie
  if (ab > 0.25) {
    const l = lang * 0.6 + weg * 120, vor = x0 + weg * l * 0.75, h = 100 * Math.min(1, lang / 700), zit = q => (a.calm ? 0 : Math.sin(t * 26 + q * 5) * 5);
    const rand = [[0.3, -0.5, 0.42], [0.55, -0.78, 0.5], [0.8, -0.95, 0.6], [0.98, -0.45, 0.66], [1.03, 0.1, 0.6], [0.92, 0.6, 0.62], [0.68, 0.82, 0.52], [0.42, 0.62, 0.44]];
    const pfad = (k, mehr) => { c.beginPath(); c.moveTo(x0 + l * weg * 0.6, y0 - 14 * ab); c.lineTo(vor + l * 0.8 * ab, y0 - h * 0.95 * ab); c.lineTo(vor + l * 0.95 * ab, y0 + h * 0.7 * ab); c.lineTo(x0 + l * weg * 0.6, y0 + 16 * ab); c.closePath(); for (const [q, v, g] of rand) { const x = vor + l * q * ab, y = y0 + v * h * 0.85 * ab + zit(q * 9 + v), w = (g * h * k + mehr) * ab; c.moveTo(x + w, y); c.arc(x, y, Math.max(1, w), 0, TAU); } };
    pfad(1, 0); strich(c, 14, INK); pfad(1, 0); c.fillStyle = "#ffe27a"; c.fill();
    pfad(0.66, 0); c.fillStyle = "#fff6cf"; c.fill();
  }
  for (const p of SCHNIPSEL) {
    const k = clamp((t - p.o * 0.5) / 0.3, 0, 1); if (!k) continue;
    const e = eo(k), x = x0 + p.d * 860 * e, y = Math.min(-6, y0 + p.w * (24 + 112 * p.d) * e + Math.max(0, t - 0.25) ** 2 * 420);
    at(c, x, y, p.a + p.v * t, 1, () => { if (p.rund) shape(c, ell(0, 0, p.g * 0.55), p.f, INK, 3); else shape(c, box(-p.g * 0.7, -p.g * 0.4, p.g * 1.4, p.g * 0.8, 2), p.f, INK, 3); }, Math.max(0.35, Math.abs(Math.cos(p.a + t * 9))));
  }
  // Luftschlangen
  for (const [i, f] of [[-1, "#ff5d8f"], [0.1, "#36d1ff"], [1, "#ffd23f"]]) { const l = lang * (0.72 + 0.1 * i); if (ab < 0.3) break; rohr(c, q => { for (let k = 0; k <= 26; k++) { const u = k / 26, x = x0 + l * u + weg * 120, y = y0 + i * 88 * u + Math.sin(u * 24 - t * 16) * 17 * u + weg * 60; if (k) q.lineTo(x, y); else q.moveTo(x, y); } }, 7 * ab, f); }
}
export const react = {
  klammer: (p, r, k, e) => ({
    dx: -p.dir * 12 * e * Math.max(0, 1 - k * 1.5), rot: -p.dir * 0.26 * e * (1 - 0.5 * smooth(k * 2)), mood: "sad",
    front: c => {
      const q = back(k / 0.16); if (q < 0.05) return; c.save(); c.globalAlpha = e; c.lineJoin = c.lineCap = "round"; c.translate(p.x + p.dir * r * 0.22, p.y + r * 0.22); c.rotate(-p.dir * 0.75 + Math.sin(k * 30) * 0.1 * Math.max(0, 1 - k * 3)); c.scale(q * r / 34, q * r / 34);
      for (const f of [-1, 1]) shape(c, poly([[f * 3, -14], [f * 13, -12], [f * 19, 40], [f * 9, 42]]), "#ff5d8f", INK, 3.5);
      shape(c, box(-16, 0, 32, 9, 4), "#dfe6f2", INK, 3.5); c.restore();
      // Schnipsel im Haar
      c.save(); c.globalAlpha = e; [[-0.7, -0.8, "#ffd23f"], [-0.1, -1.08, "#36d1ff"], [0.55, -0.9, "#ff5d8f"], [0.9, -0.25, "#8ef06a"], [-0.95, -0.1, "#fff"]].forEach(([x, y, f], n) => at(c, p.x + x * r, p.y + y * r, n * 1.3, 1, () => shape(c, box(-9, -5, 18, 10, 2), f, INK, 3))); c.restore();
    },
  }),
};
export default {
  dur: 1.6, still: 1, hoch: 338, ball: true, react: { opp: ["klammer", 0.88] },
  start(s, a) { staub(s, a, 60, 100, 10); },
  back(c, s, a) {
    const t = s.t, raus = back(t / 0.3), weg = aus(s, 0.2);
    einmal(s, "bumm", BUMM, () => a.shake(26)); einmal(s, "schnapp", SNAP, () => a.shake(8));
    const ups = smooth((t - UPS) / 0.09), voll = t < SCHLUCK ? 0.12 : t < BUMM ? mix(0.12, 1.05, back((t - SCHLUCK) / 0.2)) : 1.05 * (1 - eo((t - BUMM) / 0.3));
    const kau = t > SNAP && t < SCHLUCK ? 0.07 * Math.abs(Math.sin((t - SNAP) * 32)) : 0, rue = t > BUMM ? eo((t - BUMM) / 0.05) * (1 - smooth((t - UPS + 0.05) / 0.08)) : 0;
    const auf = t < SNAP ? 0.44 * smooth(t / 0.12) * (1 - smooth((t - SNAP + 0.05) / 0.05)) : kau + rue * (0.42 + 0.03 * Math.sin(t * 60));
    const press = smooth((t - 0.62) / 0.1) * (t < BUMM ? 1 : 0), hub = t < 0.32 ? Math.abs(Math.sin(t / 0.32 * TAU)) * 22 : 0;
    const sx = 1 + 0.05 * voll + press * 0.05 - rue * 0.02, sy = 1 - press * 0.1 + rue * 0.02;
    feld(c, s, () => {
      ruelps(c, s, a);
      at(c, mix(-70, X, raus) - press * 26 - rue * 12 + (press ? Math.sin(t * 90) * 4 : 0), 0, press * -0.05 + rue * 0.02 - hub * 0.002, 1, () => {
        c.scale(weg * Math.min(1, 0.6 + 0.4 * raus) * sx, weg * Math.min(1, 0.6 + 0.4 * raus) * sy); c.translate(0, -hub * 0.4);
        const q = clamp((t - SCHLUCK) / 0.16, 0, 1), ball = t < SNAP - 0.02 || t > BUMM ? null : t < SCHLUCK ? { x: 66 + 10 * Math.sin(t * 32), y: -124, r: 36 } : { x: mix(66, -98, q), y: mix(-124, -98, q), r: 36 };
        const blick = t < SNAP ? [0.7, 0.4] : t < SCHLUCK ? [0.2, -0.2] : t < BUMM ? [0, 0.1] : ups > 0.5 ? [-0.65, -0.55] : [0.6, 0.1];
        if (t < SNAP - 0.02) { profil(c, { auf, col: s.col, blick, schritt: [hub, 22 - hub], t }); const u = smooth(t / (SNAP - 0.02)); drawBall(c, s.skin, mix(210, 70, u), -132 - Math.sin(u * Math.PI) * 70, 34, t * 9); return; }
        profil(c, { auf, voll, ball, skin: s.skin, col: s.col, blick, t, zunge: rue, gross: press * 0.16 + (rue ? 0.06 : 0), froh: t > SNAP && t < SCHLUCK, lid: 0, rosa: ups > 0.5 ? 0.95 : 0.5, brauen: t > SCHLUCK && t < BUMM ? 0.7 : ups > 0.5 ? -1 : null, schritt: [0, 0] });
        if (ups > 0.02) hand(c, 20, -62, mix(20, 104, ups), mix(-62, -112, ups), 0.35, s.col);
      });
    });
  },
};
