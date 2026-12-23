// Emote Trampolin: drei Sprünge, jeder höher, oben ein Salto, stolze Landung. Kopf-Radien: Boden = 0, +x = Blickrichtung.
// weg = true: Die ganze Figur samt Schuh dreht sich, sie zeichnet sich deshalb hier selbst (p.shoes = getragener Schuh, sonst Teamfarbe).
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawHead, drawWornShoe } from "/js/ui/render/art.js";
const L = 0.075, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, u) => a + (b - a) * u;
const plopp = x => (x = cl(x), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2);
const teil = (c, x, y, rot, sx, sy, f) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); f(); c.restore(); };
const fuell = (c, f, lw = L) => { c.fillStyle = f; c.fill(); if (lw) stroke(c, lw); };
const linie = (c, form, ...lagen) => { for (const [lw, f] of lagen) { form(); c.lineWidth = lw; c.strokeStyle = f; c.stroke(); } };
const PINK = "#ff4f9a", CYAN = "#27c4ff", GELB = "#ffd23f", BUNT = [GELB, PINK, "#5ee08a", CYAN];
const H = 0.58, W = 1.3, Q = 0.34, TIEF = 0.46, S = 0.62;                       // Höhe, Breite, Neigung, größte Delle, Figurgröße
const PLAN = [[0.3, 0.56, 0.45], [0.69, 1.03, 0.85], [1.18, 1.78, 1.25]];     // [Absprung, Landung, Höhe]

/** Lage zum Zeitpunkt k: y = Luft (negativ), delle 0..1 im Tuch, v = Tempo (+ steigt), flug = Nummer oder -1, u = Fortschritt */
function sprung(k) {
  for (const [i, [a, b, h]] of PLAN.entries()) {
    const von = i ? PLAN[i - 1][1] : 0.17, u = (k - a) / (b - a);
    if (k >= a && k < b) return { y: -h * 4 * u * (1 - u), delle: 0, v: 1 - 2 * u, flug: i, u };
    if (k >= von && k < a) { const q = Math.sin((k - von) / (a - von) * Math.PI) * (0.7 + 0.15 * i); return { y: q * TIEF, delle: q, v: 0, flug: -1, u: 0 }; }
  }
  const n = k - PLAN[2][1], q = n > 0 ? 1.35 * Math.exp(-n * 8) * Math.sin(n * 17) : 0; return { y: q * TIEF, delle: q, v: 0, flug: -1, u: 0 };
}
/** Trampolin: hinten = Beine, Loch, Federn, Tuch; vorn = durchhängendes Tuch und vordere Randhälfte */
function trampolin(c, vorn, delle, d, y) {
  const ring = (w, q, a = 0, b = TAU, z = 0) => { c.beginPath(); c.ellipse(0, -H + z, w, q, 0, a, b); }, tief = Math.max(0, delle) * TIEF, w = W + 0.05 * delle;
  const rahmen = (a, b) => { linie(c, () => ring(w, Q, a, b), [0.27, INK], [0.14, PINK]); };
  if (vorn) {
    if (tief > 0.02) { c.beginPath(); c.moveTo(-0.92, -H + 0.12); c.bezierCurveTo(-0.5, -H + 0.3 + tief * 1.05, 0.5, -H + 0.3 + tief * 1.05, 0.92, -H + 0.12); c.closePath(); fuell(c, "#149fdb"); linie(c, () => { c.beginPath(); c.moveTo(-0.42, -H + 0.28 + tief * 0.62); c.quadraticCurveTo(0, -H + 0.33 + tief * 0.76, 0.42, -H + 0.28 + tief * 0.62); }, [0.06, "#7be0ff"]); }
    rahmen(0, Math.PI); linie(c, () => ring(w, Q, d > 0 ? 1.9 : 0.55, d > 0 ? 2.6 : 1.24, -0.03), [0.05, "rgba(255,255,255,.85)"]); return;
  }
  c.beginPath(); c.ellipse(0, 0.02, W * 1.05, 0.1, 0, 0, TAU); fuell(c, "rgba(0,0,20,.28)", 0);
  for (const [x, o] of [[-0.55, -0.12], [0.55, -0.12], [-1.05, 0], [1.05, 0]]) linie(c, () => { c.beginPath(); c.moveTo(x, -H + 0.12); c.lineTo(x * (1.1 + 0.06 * delle), -0.05 + o); }, [0.36, "#fff"], [0.25, INK], [0.12, "#dbe4f7"]);
  linie(c, () => ring(w, Q), [0.44, "#fff"]); ring(w, Q); fuell(c, "#1c2a5e", 0);
  // Federn: ein Zickzack je Stück, alle in einem Pfad
  linie(c, () => { c.beginPath(); for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) { const a = (i + 0.5) / 16 * TAU + (j % 2 ? 0.07 : -0.07), q = 0.62 + j * 0.075; c[j ? "lineTo" : "moveTo"](Math.cos(a) * w * q, -H + Math.sin(a) * Q * q + tief * (1 - j / 4) * 0.5); } }, [0.055, GELB]);
  ring(w * 0.64, Q * 0.64, 0, TAU, tief * 0.5); fuell(c, CYAN, 0.06); ring(w * 0.45, Q * 0.4, 0, TAU, tief * 0.7); fuell(c, "#7be0ff", 0);
  ring(mix(0.58, 0.26, cl(-y / 1.2)), 0.1 * mix(1, 0.55, cl(-y / 1.2)), 0, TAU, tief * 0.8); fuell(c, "rgba(10,18,48,.4)", 0);
  rahmen(Math.PI, TAU);
  // Fähnchen an den Rahmenecken, wehen dem Sprung hinterher
  for (const s of [-1, 1]) teil(c, s * w, -H - 0.05, s * (0.1 + 0.16 * delle), 1, 1, () => { linie(c, () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -0.66); }, [0.24, "#fff"], [0.15, INK], [0.06, "#fff"]); const f = () => { c.beginPath(); c.moveTo(0, -0.7); c.quadraticCurveTo(-s * 0.2, -0.66 + 0.1 * delle, -s * 0.4, -0.52 - y * 0.06 + 0.12 * delle); c.lineTo(0, -0.36); c.closePath(); }; linie(c, f, [0.2, "#fff"]); f(); fuell(c, s > 0 ? GELB : "#5ee08a", 0.06); });
}
/** Jubelgesicht auf dem Kopf: große Augen, weiter Mund */
function jubel(c, g) {
  for (const x of [-0.17, 0.45]) { c.beginPath(); c.ellipse(x, -0.08, 0.24, 0.3 * g, 0, 0, TAU); fuell(c, "#fff"); circ(c, x + 0.03, -0.08, 0.13); fuell(c, INK, 0); circ(c, x - 0.02, -0.14, 0.05); fuell(c, "#fff", 0); }
  const m = () => { c.beginPath(); c.moveTo(-0.26, 0.26); c.quadraticCurveTo(0.14, 0.34, 0.54, 0.26); c.bezierCurveTo(0.52, 0.94 * g, -0.24, 0.94 * g, -0.26, 0.26); c.closePath(); };
  m(); fuell(c, "#7a1f2b", 0); c.save(); c.clip(); c.beginPath(); c.ellipse(0.14, 0.8, 0.26, 0.2, 0, 0, TAU); fuell(c, "#ff7a8a", 0); c.fillStyle = "#fff"; c.fillRect(-0.3, 0.2, 0.9, 0.18); c.restore(); m(); stroke(c, 0.08);
}
/** Zwei breite Schwungsicheln, vorn dick, hinten spitz */
function sicheln(c, y, a, st) {
  for (const [o, f] of [[0, GELB], [Math.PI, CYAN]]) teil(c, 0, y, a + o, 1, 1, () => { const s = () => { c.beginPath(); c.arc(0, 0, 1.12, -1.4, 0); c.quadraticCurveTo(1.0, 0.16, 1.12 - 0.3 * st, 0); c.quadraticCurveTo(0.78, -0.82, Math.cos(-1.4) * 1.12, Math.sin(-1.4) * 1.12); c.closePath(); }; linie(c, s, [0.2, "#fff"]); s(); fuell(c, f, 0.08); });
}
const stern = (c, s) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? s * 0.5 : s, w = i * Math.PI / 5; c.lineTo(Math.sin(w) * q, -Math.cos(w) * q); } c.closePath(); };
// Landung: [Winkel, Weite, Größe], gerade = Stern, ungerade = Wimpel
const WURF = [[-0.72, 1.85, 0.3], [-1.2, 1.7, 0.17], [-2.05, 1.75, 0.18], [-2.48, 1.85, 0.2], [-1.62, 1.95, 0.22]];
const Endfassung = {
  idee: "Rundes Trampolin mit Federn: dreimal höher, oben der Salto, Sterne zur Landung",
  fx(c0, p, r, k, e, t) {
    const auf = glatt(k / 0.17) * glatt((2.2 - k) / 0.2), da = k < 0.3 ? plopp(k / 0.2) : glatt((2.18 - k) / 0.18), j = sprung(k), l = k - PLAN[2][1], us = j.flug === 2 ? cl((j.u - 0.08) / 0.84) : 0;
    const sc = mix(1, S, auf), y = j.y - 0.2 * Math.sin(cl(k / 0.17) * Math.PI), rot = TAU * mix(us, glatt(us), 0.5) * (us < 1), v = Math.max(0, j.v) * 0.17, froh = j.flug >= 0 ? glatt(Math.min(j.u, 1 - j.u) * 7) : 0;
    const cy = -(H + 0.1) * auf + y - sc * (1 + 0.12 * auf);
    return {
      weg: true,
      back: c => { c.translate(p.x, p.y + r); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round";
        if (da > 0.02) teil(c, 0, 0, 0, da, da * (1 - 0.06 * j.delle), () => trampolin(c, false, j.delle, p.dir, y));
        if (us > 0 && us < 1) sicheln(c, cy, rot + 0.5, Math.sin(us * Math.PI));
        teil(c, 0, cy + sc * 0.3 * j.delle, rot, sc * (1 + 0.22 * j.delle - v * 0.7), sc * (1 - 0.26 * j.delle + v), () => {
          teil(c, 0, 0, 0, p.dir / r, 1 / r, () => { drawHead(c, p.ch, 0, 0, r, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, mood: "happy", t }); });
          if (froh > 0.3) jubel(c, froh);
          teil(c, 0.26 + 0.2 * auf, 0.74 + 0.24 * auf + 0.1 * froh, -0.35 * froh, p.dir / r, 1 / r, () => drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46, p.dir, p.i ? "#22d3ee" : "#ff6b1a", 0, t));
        });
        if (da > 0.02) teil(c, 0, 0, 0, da, da * (1 - 0.06 * j.delle), () => trampolin(c, true, j.delle, p.dir, y));
        if (l > 0 && l < 0.4) WURF.forEach(([w, d, g], i) => { const u = l / 0.4, q = 0.6 + 0.4 * (1 - (1 - u) ** 3), s = g * glatt(u * 8) * glatt((1 - u) * 3.5); teil(c, Math.cos(w) * d * q, -1.05 + Math.sin(w) * d * q + 0.35 * u * u, i + u * 3, 1, 1, () => { const f = () => { if (i % 2) { c.beginPath(); c.moveTo(-s, -s * 0.8); c.lineTo(s, -s * 0.8); c.lineTo(0, s * 1.2); c.closePath(); } else stern(c, s); }; linie(c, f, [0.19, "#fff"], [0.11, INK]); fuell(c, i % 2 ? BUNT[(i >> 1) + 1 & 3] : GELB, 0); }); });
      },
    };
  },
};
export const varianten = [Endfassung];
