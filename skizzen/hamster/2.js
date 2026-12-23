// Skizze 2: Aufgeladen. Die Lichterkette geht Lampe für Lampe an, dann POFF: Der Hamster ist statisch geladen, eine riesige Fellkugel, die im Rad feststeckt
import { INK, L, TAU, at, aus, back, blit, clamp, einmal, ell, feld, glow, layer, mix, rng, rohr, shape, smooth, star, staub, strich } from "/skizzen/h.js";
import { D, F, H, R, gesicht, laeufer, pfote, rad } from "/skizzen/hamster/figur.js";
const X = 184, RR = 128, POFF = 0.74, A = [366, -262], E = [1060, -262];
const ort = q => [mix(A[0], E[0], q), mix(A[1], E[1], q) + Math.sin(q * Math.PI) * 74];
const FARB = ["#ffe14d", "#ff6f91", "#5ff08a", "#5fd8ff"];
/** Zackiger Fellrand */
const fell = (r, n, tief, seed) => c => { const z = rng(seed); for (let k = 0; k < n; k++) { const w = k / n * TAU, w2 = (k + 0.5) / n * TAU, w3 = (k + 1) / n * TAU, l = r + tief * z(0.6, 1.25); if (!k) c.moveTo(Math.cos(w) * r, Math.sin(w) * r); c.quadraticCurveTo(Math.cos(w2 - 0.03) * r * 1.03, Math.sin(w2 - 0.03) * r * 1.03, Math.cos(w2) * l, Math.sin(w2) * l); c.quadraticCurveTo(Math.cos(w2 + 0.03) * r * 1.03, Math.sin(w2 + 0.03) * r * 1.03, Math.cos(w3) * r, Math.sin(w3) * r); } c.closePath(); };
export const react = {
  // Der Gegner hat ein Büschel abbekommen: flauschige Hamstermütze
  geladen: (p, r, k, e) => ({
    dx: 0, mood: "sad",
    front: ctx => {
      const q = back(k * 5), z = 1 - q; ctx.save(); ctx.globalAlpha = e; ctx.translate(p.x - z * p.dir * 60, p.y - r * 1.02 - z * 90); ctx.rotate(Math.sin(k * 13) * 0.16 * Math.exp(-k * 3)); ctx.scale(r / 50, r / 50 * 0.72);
      shape(ctx, fell(38, 15, 17, 7), F, INK, 4); shape(ctx, fell(25, 11, 11, 12), "#ffb95c", null); ctx.restore();
    },
  }),
};
export default {
  dur: 1.6, still: 1.1, hoch: 335, react: { opp: ["geladen", 0.8] },
  start(s, a) { staub(s, a, X, 140, 12); },
  back(c, s, a) {
    const t = s.t, g = back(t / 0.34) * aus(s); if (g < 0.03) return;
    feld(c, s, () => {
      c.scale(1, g);
      for (const [x, y] of [A, E]) { rohr(c, q => { q.moveTo(x, 0); q.lineTo(x, y - 14); }, 11, "#dfe6f2"); shape(c, ell(x, y - 18, 11), "#ffe14d", INK, 4); }
      rohr(c, q => { q.moveTo(X + 70, -12); q.bezierCurveTo(X + 130, -14, A[0] - 30, -40, A[0], -120); q.lineTo(...A); for (let k = 1; k <= 24; k++) q.lineTo(...ort(k / 24)); }, 6, "#4a5a8c");
      for (let k = 0; k < 9; k++) {
        const q = (k + 0.5) / 9, [x, y] = ort(q), an = smooth((t - 0.36 - k * 0.042) / 0.06), sw = a.calm ? 0 : Math.sin(t * 5 + k) * 0.12, col = FARB[k % 4];
        if (an > 0) glow(c, x, y + 40, 74, "255,226,120", 0.75 * an);
        at(c, x, y, sw, 1 + 0.3 * Math.sin(an * Math.PI), () => {
          shape(c, u => { u.moveTo(-11, 16); u.bezierCurveTo(-32, 32, -26, 70, 0, 72); u.bezierCurveTo(26, 70, 32, 32, 11, 16); u.closePath(); }, an > 0.5 ? col : "#5a6894", INK, L);
          c.beginPath(); c.arc(0, 46, 14, 2.6, 3.9); strich(c, 5, "rgba(255,255,255,.8)");
          shape(c, u => u.rect(-12, 0, 24, 18), "#c9d4ea", INK, 4);
        });
      }
    });
  },
  front(c, s, a) {
    const t = s.t, g = back(t / 0.34) * aus(s, 0.18), k = t - POFF; if (g < 0.03) return;
    einmal(s, "poff", POFF, () => { a.shake(18); staub(s, a, X, 170, 14, "rgba(255,214,150,.8)"); });
    feld(c, s, () => {
      at(c, X, -150 * g, 0, g, () => {
        const zit = t > 0.58 && k < 0 ? Math.sin(t * 60) * 4 : 0;
        rad(c, RR, k < 0 ? 5 * t + 11 * t * t : 9.7, s.col, 150);
        if (k < 0) at(c, zit, 48, 0, 1.02 + 0.12 * smooth((t - 0.6) / 0.14), () => laeufer(c, t * 34, t));
        else {
          const p = back(k / 0.2), atem = a.calm ? 1 : 1 + 0.02 * Math.sin(t * 16), gr = mix(0.45, 1, p) * atem;
          if (k < 0.3 && !a.calm) { c.save(); c.globalAlpha *= 1 - k / 0.3; c.beginPath(); c.arc(0, 0, 150 + k * 260, 0, TAU); strich(c, 14 * (1 - k / 0.3), "#fff"); c.restore(); }
          // Füßchen baumeln, dann Fell, dann das Gesicht klein in der Mitte
          for (const f of [-1, 1]) at(c, f * 42, 118 * gr, a.calm ? 0 : Math.sin(t * 15 + f) * 0.3, 1.25, () => pfote(c, 0, 14, 0, 16));
          at(c, 0, -4, 0, gr, () => {
            blit(c, layer("hm-fell", -190, -190, 190, 190, q => {
              for (const f of [-1, 1]) { shape(q, ell(f * 66, -122, 27, 32, f * 0.4), F, INK, L); shape(q, ell(f * 66, -122, 13, 17, f * 0.4), R, null); }
              shape(q, fell(122, 25, 34, 7), F, INK, L); shape(q, fell(96, 20, 24, 12), "#ffb95c", null); q.save(); q.translate(0, 26); shape(q, fell(66, 20, 20, 5), H, null); q.restore();
            }));
            for (const f of [-1, 1]) at(c, f * 122, 20, f * (a.calm ? 0.2 : 0.2 + 0.25 * Math.sin(t * 15)), 1.3, () => pfote(c, 0, 0, 0, 13));
            at(c, 0, -2, 0, 1.12, () => gesicht(c, "gross", t, 0.55));
          });
          // Das Rad ist aufgegangen und hängt schief als Reifen um den Bauch
          at(c, 0, 74, -0.13 + (a.calm ? 0 : Math.sin(k * 16) * 0.12 * Math.exp(-k * 5)), gr, () => {
            const bogen = q => q.ellipse(0, 0, 152, 40, 0, -0.12, Math.PI + 0.12);
            c.beginPath(); bogen(c); strich(c, 29, INK); strich(c, 20, s.col); c.lineCap = "butt"; c.beginPath(); for (let i = 1; i < 12; i++) { const w = i / 12 * Math.PI, x = Math.cos(w) * 152, y = Math.sin(w) * 40; c.moveTo(x, y - 9); c.lineTo(x, y + 9); } strich(c, 6, "#fff"); c.lineCap = "round";
          });
          // kleine Funken: wechseln gemächlich den Platz
          const n = a.calm ? 0 : Math.floor(k * 5); for (let i = 0; i < 4; i++) { const w = i * TAU / 4 + 0.5 + n * 0.8, r = 166; at(c, Math.cos(w) * r, Math.sin(w) * r * 0.86, w, 1, () => { c.beginPath(); c.moveTo(-16, 0); c.lineTo(-4, -10); c.lineTo(4, 9); c.lineTo(17, -2); strich(c, 13, INK); strich(c, 6, "#8ff3ff"); }); }
        }
      });
    });
  },
};
