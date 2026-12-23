// Emote Trampolin: kleiner Hopser, hoher Strecksprung, Salto, Siegerpose auf dem Rand. Kopf-Radien: Boden = 0, +x = Blickrichtung.
// weg = true: Die ganze Figur samt Schuh dreht sich, sie zeichnet sich deshalb hier selbst (p.shoes = getragener Schuh, sonst Teamfarbe).
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawHead, drawWornShoe } from "/js/ui/render/art.js";
const L = 0.075, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, u) => a + (b - a) * u;
const plopp = x => (x = cl(x), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);
const teil = (c, x, y, rot, sx, sy, f) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); f(); c.restore(); };
const fuell = (c, f, lw = L) => { c.fillStyle = f; c.fill(); if (lw) stroke(c, lw); };
const linie = (c, form, ...lagen) => { for (const [lw, f] of lagen) { form(); c.lineWidth = lw; c.strokeStyle = f; c.stroke(); } };
const PINK = "#ff4f9a", TUCH = "#3a43a8", GELB = "#ffd23f", FEDER = "#fff0a8";
const H = 0.78, W = 1.3, Q = 0.26, TIEF = 0.5, S = 0.62;                    // Höhe, Breite, Neigung, größte Delle, Figurgröße
const PLAN = [[0.27, 0.46, 0.2], [0.58, 0.88, 0.74], [1.0, 1.54, 1.0]];      // [Absprung, Landung, Höhe]

/** Lage bei k: y = Luft (negativ), druck 0..1 = Figur sitzt im Tuch, tuch = Delle (+) oder Nachschwingen, flug = 0..2 oder -1, u = Fortschritt */
function sprung(k) {
  for (const [i, [a, b, h]] of PLAN.entries()) {
    const von = i ? PLAN[i - 1][1] : 0.15, u = (k - a) / (b - a), n = k - a;
    if (k >= a && k < b) return { y: -h * 4 * u * (1 - u), druck: 0, tuch: -(0.35 + 0.2 * i) * Math.exp(-n * 7) * Math.sin(n * 26), flug: i, u };
    if (k >= von && k < a) { const q = Math.sin((k - von) / (a - von) * Math.PI) ** 0.8 * (0.7 + 0.15 * i); return { y: q * 0.3, druck: q, tuch: q, flug: -1, u: 0 }; }
  }
  return { y: 0, druck: 0, tuch: 0, flug: -1, u: 0 };
}
/** Trampolin: hinten = Beine, Federn, Tuch, Fähnchen; vorn = Unterseite des gespannten Tuchs und vordere Randhälfte */
function trampolin(c, vorn, q, y) {
  const ring = (w, h, a = 0, b = TAU, z = 0) => { c.beginPath(); c.ellipse(0, -H + z, w, h, 0, a, b); }, tief = q * TIEF, rand = (a, b) => linie(c, () => ring(W, Q, a, b), [0.24, INK], [0.12, PINK]);
  const strahlen = (n, f, ...lagen) => linie(c, () => { c.beginPath(); for (let i = 0; i < n; i++) f(i); }, ...lagen);
  if (vorn) {
    if (q > 0.24) {
      // Unterseite: gerade vom Rand zur Last gespannt, unten rund um den Kopf
      const tb = -H + Q * 0.5 + tief + 0.12, form = () => { c.beginPath(); c.moveTo(-1.16, -H + 0.1); c.lineTo(-0.4, tb - 0.12); c.quadraticCurveTo(0, tb + 0.12, 0.4, tb - 0.12); c.lineTo(1.16, -H + 0.1); c.closePath(); };
      c.save(); c.beginPath(); c.moveTo(-3, -H); c.lineTo(-W, -H); c.ellipse(0, -H, W, Q, 0, Math.PI, 0, true); c.lineTo(3, -H); c.lineTo(3, 1); c.lineTo(-3, 1); c.clip();
      linie(c, form, [0.22, "#fff"]); form(); fuell(c, TUCH); c.restore();
      strahlen(5, i => { const x = (i - 2) * 0.42; c.moveTo(x, -H + Q * Math.sqrt(1 - (x / W) ** 2) + 0.1); c.lineTo(x * 0.42, tb - 0.1); }, [0.05, "#8f98f5"]);
      strahlen(6, i => { const x = (i - 2.5) * 0.38, o = -H + Q * Math.sqrt(1 - (x / W) ** 2); c.moveTo(x, o); c.lineTo(x * 0.86, o + 0.08 + 0.17 * q); }, [0.15, INK], [0.08, FEDER]);
    }
    rand(0, Math.PI); linie(c, () => ring(W, Q, 1.95, 2.6, -0.025), [0.045, "rgba(255,255,255,.9)"]); return;
  }
  c.beginPath(); c.ellipse(0, 0.02, W * 1.05, 0.1, 0, 0, TAU); fuell(c, "rgba(0,0,20,.28)", 0);
  for (const [x, o] of [[-0.55, -0.12], [0.55, -0.12], [-1.05, 0], [1.05, 0]]) linie(c, () => { c.beginPath(); c.moveTo(x, -H + 0.12); c.lineTo(x * 1.1, -0.05 + o); }, [0.36, "#fff"], [0.25, INK], [0.12, "#dbe4f7"]);
  linie(c, () => ring(W, Q), [0.4, "#fff"]); ring(W, Q); fuell(c, INK, 0);
  const m = 0.72 - 0.08 * Math.max(0, q), z = tief * 0.4;
  strahlen(14, i => { const a = (i + 0.5) / 14 * TAU, x = Math.cos(a) * W, h = Math.sin(a) * Q; c.moveTo(x, -H + h); c.lineTo(x * m, -H + h * m + z); }, [0.085, FEDER]);
  ring(W * m, Q * m, 0, TAU, z); fuell(c, TUCH, 0.05);
  if (q > 0.35) strahlen(7, i => { const a = Math.PI + i / 6 * Math.PI; c.moveTo(Math.cos(a) * W * m, -H + z + Math.sin(a) * Q * m); c.lineTo(Math.cos(a) * 0.3, -H + tief); }, [0.05, "#8f98f5"]);
  else teil(c, 0, -H + tief * 0.8, 0, 1, 0.36, () => { stern(c, 0.42); fuell(c, GELB, 0); });
  rand(Math.PI, TAU);
  // Fähnchen an den Rahmenecken, wehen dem Sprung hinterher
  for (const s of [-1, 1]) teil(c, s * W, -H - 0.05, s * (0.1 + 0.16 * q), 1, 1, () => { linie(c, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -0.6); }, [0.24, "#fff"], [0.15, INK], [0.06, "#fff"]); const f = () => { c.beginPath(); c.moveTo(0, -0.64); c.quadraticCurveTo(-s * 0.2, -0.6 + 0.1 * q, -s * 0.38, -0.48 - y * 0.08 + 0.12 * q); c.lineTo(0, -0.32); c.closePath(); }; linie(c, f, [0.2, "#fff"]); f(); fuell(c, s > 0 ? GELB : "#5ee08a", 0.06); });
}
const stern = (c, s) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? s * 0.5 : s, w = i * Math.PI / 5; c.lineTo(Math.sin(w) * q, -Math.cos(w) * q); } c.closePath(); };
const auge = (c, x, g) => { c.beginPath(); c.ellipse(x, -0.08, 0.24, 0.3 * g, 0, 0, TAU); fuell(c, "#fff"); circ(c, x + 0.03, -0.08, 0.13); fuell(c, INK, 0); circ(c, x - 0.02, -0.14, 0.05); fuell(c, "#fff", 0); };
/** Breiter Lachmund; h = Höhe */
function lachen(c, h) {
  const m = () => { c.beginPath(); c.moveTo(-0.28, 0.27); c.quadraticCurveTo(0.14, 0.35, 0.56, 0.27); c.bezierCurveTo(0.54, 0.27 + h, -0.26, 0.27 + h, -0.28, 0.27); c.closePath(); };
  m(); fuell(c, "#7a1f2b", 0); c.save(); c.clip(); c.beginPath(); c.ellipse(0.14, 0.3 + h * 0.75, 0.26, 0.2, 0, 0, TAU); fuell(c, "#ff7a8a", 0); c.fillStyle = "#fff"; c.fillRect(-0.3, 0.2, 0.9, 0.2); c.restore(); m(); stroke(c, 0.08);
}
/** Zwei schlanke Schwungstriche auf der Drehbahn, an beiden Enden spitz */
const schwung = (c, y, a, st) => { for (const [o, f] of [[0, GELB], [Math.PI, "#fff"]]) teil(c, 0, y, a + o, 1, 1, () => { c.beginPath(); c.arc(0, 0, 0.98, -1.5, 0); c.ellipse(0.03, -0.03, 0.98 - 0.12 * st, 0.98 - 0.12 * st, 0, 0, -1.5, true); c.closePath(); fuell(c, f, 0); }); };
const Endfassung = {
  idee: "Trampolin: kleiner Hopser, hoher Strecksprung, Salto, Siegerpose auf dem Rand",
  fx(c0, p, r, k, e, t) {
    const auf = glatt(k / 0.15) * glatt((2.2 - k) / 0.16), da = k < 0.3 ? plopp(k / 0.2) : glatt((2.18 - k) / 0.16), j = sprung(k), l = k - PLAN[2][1], salto = j.flug === 2, us = salto ? cl((j.u - 0.08) / 0.8) : 0;
    const mitte = Math.sin(Math.PI * j.u), streck = j.flug === 1 ? 0.24 * glatt(mitte * 1.6) : 0, stolz = glatt(l / 0.08) * auf, wipp = l > 0 ? Math.exp(-l * 13) * Math.sin(l * 28) : 0;
    // Der Salto endet vorn auf dem Rand, dort steht er etwas größer und aufgerichtet
    const vor = salto ? glatt((j.u - 0.4) / 0.6) : l > 0 ? 1 : 0, sc = mix(1, S + 0.1 * vor, auf), rot = TAU * mix(us, glatt(us), 0.5) * (us < 1) - 0.13 * stolz + (j.flug === 0 ? 0.16 * mitte : 0);
    const sx = 1 + 0.16 * j.druck - streck * 0.6 + 0.14 * wipp - 0.03 * stolz, sy = 1 - 0.18 * j.druck + streck - 0.16 * wipp + 0.05 * stolz, unten = -(H - 0.05 - (Q - 0.1) * vor) * auf + j.y - 0.2 * Math.sin(cl(k / 0.15) * Math.PI), cy = unten - sc * sy - 0.32 * stolz;
    const weit = j.flug === 1, anziehen = salto ? mitte : 0;
    return {
      weg: true,
      back: c => { c.translate(p.x, p.y + r); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round";
        const bau = vorn => { if (da > 0.02) teil(c, 0, 0, 0, da, da, () => trampolin(c, vorn, j.tuch + 0.3 * wipp, j.y)); };
        const figur = () => teil(c, 0, cy, rot, sc * sx, sc * sy, () => {
          teil(c, 0, 0, 0, p.dir / r, 1 / r, () => drawHead(c, p.ch, 0, 0, r, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, mood: j.flug === 0 ? "" : "happy", t }));
          if (weit && mitte > 0.2) { const g = glatt(mitte * 1.5); auge(c, -0.17, g); auge(c, 0.45, g); lachen(c, 0.62 * g); }
          if (salto) lachen(c, 0.5);
          if (stolz > 0.7) { auge(c, -0.17, stolz); lachen(c, 0.42); }
          teil(c, 0.26 + 0.2 * auf + 0.42 * j.druck - 0.3 * stolz, 0.74 + 0.2 * auf + (j.flug >= 0 ? 0.28 * mitte : 0) - 0.3 * j.druck + 0.2 * stolz, weit ? 0.5 * mitte : -0.3 * anziehen - 0.12 * j.druck + 0.13 * stolz, p.dir / r, 1 / r, () => drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46, p.dir, p.i ? "#22d3ee" : "#ff6b1a", 0, t));
        });
        bau(false); if (vor < 0.6) { if (us > 0 && us < 1) schwung(c, cy, rot + 0.5, Math.sin(us * Math.PI)); figur(); }
        bau(true); if (vor >= 0.6) { if (us < 1 && salto) schwung(c, cy, rot + 0.5, Math.sin(us * Math.PI)); figur(); }
        // Ein Funkeln am Lächeln
        const f = glatt((l - 0.1) / 0.1) * glatt((0.52 - l) / 0.12); if (f > 0.02) teil(c, 0.82, cy - 0.62, l * 2, f, f, () => { const g = () => { c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? 0.1 : 0.32; c.lineTo(Math.sin(i * TAU / 8) * q, -Math.cos(i * TAU / 8) * q); } c.closePath(); }; linie(c, g, [0.24, "#fff"], [0.14, INK]); g(); fuell(c, GELB, 0); });
      },
    };
  },
};
export const varianten = [Endfassung];
