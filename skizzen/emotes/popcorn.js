// Emote Popcorn: Kinosessel, 3D-Brille, zwei Häppchen, dann ein Schreck. Kopf-Radien: Boden = 0, +x = Blickrichtung.
// weg = true: Die Figur sitzt kleiner im Sessel und zeichnet sich deshalb hier selbst (p.shoes = getragener Schuh, sonst Teamfarbe).
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";
import { drawHead, drawWornShoe } from "/js/ui/render/art.js";
import { charById } from "/js/content/config.js";
const L = 0.075, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x)), mix = (a, b, u) => a + (b - a) * u;
const plopp = x => (x = cl(x), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2), huegel = (x, m, w) => glatt(1 - Math.abs(x - m) / w);
const teil = (c, x, y, rot, sx, sy, f) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); f(); c.restore(); };
const fuell = (c, f, lw = L) => { c.fillStyle = f; c.fill(); if (lw) stroke(c, lw); };
const rand = c => { c.lineWidth = L * 2.9; c.strokeStyle = "#fff"; c.stroke(); };
const kasten = (c, x, y, w, h, q) => { c.beginPath(); c.roundRect(x, y, w, h, q); };

/** Flocke: vier Bäuschchen, Größe s, Drehung a */
const BAUSCH = [[-0.52, 0.1, 0.5], [0, -0.48, 0.56], [0.52, 0.02, 0.5], [0.04, 0.42, 0.5]];
function korn(c, x, y, s, a = 0) {
  if (s > 0.01) teil(c, x, y, a, s, s, () => {
    for (const [f, d, z] of [["#fff", 0.1 / s, 0], [INK, 0.05 / s, 0], ["#f5cd68", 0, 0], ["#fff8e0", -0.1, 0.09]]) { c.fillStyle = f; for (const [u, v, q] of BAUSCH) { circ(c, u - z, v - z, q + d); c.fill(); } }
    c.beginPath(); c.ellipse(0.04, 0.06, 0.2, 0.13, 0.5, 0, TAU); fuell(c, "#e39a2b", 0);
  });
}
/** Gestreifte Tüte, Ursprung unten Mitte, voll = Höhe des Bergs 0..1, d = Blickrichtung (Schatten bleibt rechts) */
function tuete(c, voll, d) {
  const o = 0.47, u = 0.32, h = 0.86, form = () => { c.beginPath(); c.moveTo(-u, 0); c.lineTo(-o, -h); for (let i = 1; i <= 10; i++) c.lineTo(-o + o * i / 5, -h - (i % 2 ? 0.1 : 0)); c.lineTo(u, 0); c.quadraticCurveTo(0, 0.08, -u, 0); c.closePath(); };
  const bahn = (a, b, f) => { c.beginPath(); c.moveTo(o * a, -h - 0.15); c.lineTo(o * b, -h - 0.15); c.lineTo(u * b, 0.1); c.lineTo(u * a, 0.1); fuell(c, f, 0); };
  form(); rand(c); fuell(c, "#8f1226");
  if (voll > 0.05) for (const [x, y, s] of [[0, 0.3, 0.17], [-0.25, 0.14, 0.16], [0.26, 0.15, 0.16], [0.02, 0.08, 0.16]]) korn(c, x, -h - y * voll, s, x * 5);
  form(); fuell(c, "#fff", 0); c.save(); c.clip(); for (const i of [-1, -0.2, 0.6]) bahn(i, i + 0.4, "#ff3b45"); bahn(d * 0.45, d, "rgba(10,18,48,.2)"); c.restore(); form(); stroke(c, L);
}
/** Mund am Kopf: o = Öffnung 0..1.3; kau gesetzt = zufriedenes Kauen */
function mund(c, o, kau) {
  if (o < 0.12) { const v = Math.sin(kau); kasten(c, -0.14, 0.33 - 0.03 * v, 0.56, 0.2 + 0.06 * v, 0.12); fuell(c, "#fff", 0.07); c.beginPath(); c.moveTo(-0.09, 0.43); c.quadraticCurveTo(0.14, 0.48 + v * 0.04, 0.37, 0.43); stroke(c, 0.05); return; }
  const w = 0.2 + 0.13 * o, h = 0.1 + 0.24 * o, form = () => { c.beginPath(); c.ellipse(0.14, 0.44 + 0.04 * o, w, h, 0, 0, TAU); };
  form(); fuell(c, "#7a1f2b", 0); c.save(); c.clip(); c.beginPath(); c.ellipse(0.14, 0.46 + h, w * 0.8, h * 0.62, 0, 0, TAU); fuell(c, "#ff7a8a", 0); c.fillStyle = "#fff"; c.fillRect(-0.3, 0.44 - h, 1, h * 0.42); c.restore(); form(); stroke(c, 0.075);
}
/** Dicke Backen, v = Fülle 0..1 */
function backen(c, haut, v, kau) {
  if (v > 0.05) for (const s of [-1, 1]) { const q = v * (0.37 + 0.03 * Math.sin(kau + s)), x = 0.14 + s * (0.28 + 0.34 * v); circ(c, x, 0.42, q); fuell(c, haut, 0); c.beginPath(); c.arc(x, 0.42, q, s > 0 ? -1.2 : 1.6, s > 0 ? 1.55 : TAU / 2 + 1.2); stroke(c, 0.065); circ(c, x, 0.4, q * 0.5); fuell(c, "rgba(255,110,130,.5)", 0); }
}
function augen(c) { for (const x of [-0.17, 0.45]) { c.beginPath(); c.ellipse(x, -0.06, 0.26, 0.31, 0, 0, TAU); fuell(c, "#fff"); circ(c, x + 0.03, -0.07, 0.09); fuell(c, INK, 0); circ(c, x, -0.1, 0.035); fuell(c, "#fff", 0); } }
/** Pappbrille rot/cyan, schein = wandernder Reflex der Leinwand -1..1 */
function brille(c, schein) {
  kasten(c, -0.68, -0.31, 1.36, 0.62, 0.15); rand(c); fuell(c, "#fff");
  for (const [x, f] of [[-0.31, "#ff3b45"], [0.31, "#1fb8ff"]]) { kasten(c, x - 0.24, -0.2, 0.48, 0.4, 0.09); fuell(c, f, 0.055); c.beginPath(); c.moveTo(x - 0.07 + schein * 0.06, -0.12); c.lineTo(x - 0.13 + schein * 0.06, 0.1); c.lineWidth = 0.09; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke(); }
}
function lehne(c) {
  const form = q => { c.beginPath(); c.moveTo(-1.42 + q, 0); c.lineTo(-1.42 + q, -1.85); c.bezierCurveTo(-1.42 + q, -2.3 + q, -1.15, -2.42 + q, -0.85, -2.44 + q); c.quadraticCurveTo(-0.25, -2.88 + q, 0.35, -2.44 + q); c.bezierCurveTo(0.65, -2.42 + q, 0.92 - q, -2.3 + q, 0.92 - q, -1.85); c.lineTo(0.92 - q, 0); c.closePath(); };
  form(0); rand(c); fuell(c, "#ffc62e"); form(0.12); fuell(c, "#e0243f", 0.05); form(0.27); fuell(c, "#ff4a62", 0);
  for (const [x, y] of [[-0.25, -2.38], [-0.8, -2.16], [0.3, -2.16], [-1.08, -1.7], [0.58, -1.7]]) { circ(c, x, y, 0.085); fuell(c, "#ffd84d", 0.05); }
  kasten(c, -1.2, -0.46, 1.9, 0.44, 0.15); fuell(c, "#e0243f"); kasten(c, -1.1, -0.4, 1.7, 0.1, 0.05); fuell(c, "#ff8494", 0);
}
function armlehne(c, x) { const form = () => { c.beginPath(); c.moveTo(x - 0.21, 0); c.lineTo(x - 0.21, -0.62); c.arc(x, -0.7, 0.26, 2.5, TAU + 0.64); c.lineTo(x + 0.21, 0); c.closePath(); }; form(); rand(c); fuell(c, "#e0243f"); circ(c, x, -0.7, 0.13); fuell(c, "#ffd84d", 0.05); }

const KNALL = 0.92, FANG = 1.6, TX = 0.98, HAPPS = [0.46, 0.74];          // Schreck, Riesenflocke im Mund, Tüte, Häppchen
// Fächer beim Schreck: Landepunkt x, Bogenhöhe, Größe; die mittleren fallen hinter dem Kopf herunter, das Gesicht bleibt frei
const FLUG = [[-1.55, 0.75, 0.18], [-1.15, 1.2, 0.29], [-0.55, 0.78, 0.16], [-0.05, 1.22, 0.2], [0.5, 0.78, 0.29], [1.2, 1.12, 0.17], [1.55, 0.55, 0.2]];
const Endfassung = {
  idee: "Kinosessel und 3D-Brille: Schreck, alles fliegt, die Riesenflocke landet im Mund",
  fx(c0, p, r, k, e, t) {
    const raus = glatt((2.2 - k) * 5.5), da = plopp(k / 0.24) * raus, sitz = glatt(k / 0.2) * raus, s = k - KNALL, hop = s > 0 && s < 0.4 ? Math.sin(s / 0.4 * Math.PI) : 0;
    const schreck = glatt(s / 0.05) * glatt((1.34 - k) / 0.1), warten = glatt((k - 1.3) / 0.1) * glatt((FANG + 0.03 - k) / 0.05), voll = glatt((k - FANG) / 0.07) * glatt((2.06 - k) / 0.1), happs = Math.max(...HAPPS.map(h => huegel(k, h - 0.03, 0.1)));
    const kau = k * 26, kaut = (k > HAPPS[0] && s < 0) || voll > 0.5, o = Math.max(happs * 0.75, schreck * 1.2, warten * 1.25), zurueck = 0.13 * schreck + 0.24 * warten, hoch = plopp(s / 0.12) * glatt((1.98 - k) / 0.14) * (s > 0);
    const zu = plopp(k / 0.24) * glatt((2.09 - k) / 0.07), S = mix(1, 0.76, sitz), X = -0.27 * sitz, Y = -0.42 * sitz - 0.2 * hop, rot = -zurueck + 0.03 * voll * Math.sin(kau / 2), biss = huegel(k, FANG + 0.06, 0.08), sy = 1 + 0.08 * hop - 0.1 * biss + (kaut ? 0.02 * Math.sin(kau) : 0);
    const mx = X + S * (0.14 * Math.cos(rot) - 0.44 * Math.sin(rot)), my = Y - S + S * 0.44 * Math.cos(rot), haut = charById(p.ch)?.skin || "#f2c79b";
    const fliegt = (c, vorn) => FLUG.forEach(([zx, h, g], i) => {
      const u = s / 0.6; if (u > 0 && u < 1 && vorn === (u < 0.45 || Math.abs(zx) > 1.18)) korn(c, mix(TX, zx, u ** 0.45), -2.05 - h * 4 * u * (1 - u) + 1.9 * u ** 3, g * glatt(u * 9) * glatt((1 - u) * 7), i + u * (i % 2 ? 4 : -4));
    });
    // Weg einer Flocke in den Mund: kommt von vorn oben, nie über die Augen
    const happen = (c, u, g) => { if (u > 0 && u < 1) korn(c, mix(0.74, mx, u ** 3), mix(-2.35, my, Math.sin(u * Math.PI / 2)), g * (1 - 0.35 * glatt((u - 0.8) * 5)) * glatt(u * 8), u * 5); };
    return {
      weg: true,
      back: c => { c.translate(p.x, p.y + r); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round";
        c.beginPath(); c.ellipse(-0.25, 0.02, 1.5 * da, 0.09, 0, 0, TAU); fuell(c, "rgba(0,0,20,.28)", 0);
        teil(c, 0, 0, 0, mix(0.8, 1, da) * (da > 0.02), da * 1.1, () => { lehne(c); });
        fliegt(c, false);
        teil(c, X, Y - S, rot, S * (1 - 0.04 * hop + 0.09 * biss), S * sy, () => {
          teil(c, 0, 0, 0, p.dir / r, 1 / r, () => drawHead(c, p.ch, 0, 0, r, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, mood: k > 2.06 ? "happy" : "", t }));
          backen(c, haut, voll, kau); if (o > 0.12 || kaut) mund(c, o, kau); if (hoch > 0.3) augen(c);
          teil(c, 0.14 + 0.02 * hoch, -0.04 - 0.98 * hoch, -0.2 * hoch * Math.cos(s * 9), zu, zu, () => brille(c, Math.sin(k * 7)));
        });
        teil(c, X + 0.26 * S + 0.12 * sitz, -0.26 * S - 0.1 * hop, -0.2 * hop, p.dir / r * S, S / r, () => drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46, p.dir, p.i ? "#22d3ee" : "#ff6b1a", 0, t));
        teil(c, 0, 0, 0, 1, da, () => { armlehne(c, -1.24); armlehne(c, 0.88); });
        teil(c, TX, -0.93 * da - 0.3 * hop, 0.22 * hop, da, da * (1 + 0.08 * hop), () => tuete(c, s > 0 ? 0.25 : 1 - 0.25 * k, p.dir));
        // Zwei Häppchen im Bogen, beim Schreck ein Fächer einzelner Flocken, zuletzt die Riesenflocke von vorn
        for (const h of HAPPS) happen(c, 1 - (h - k) / 0.27, 0.19);
        fliegt(c, true); happen(c, 1 - (FANG - k) / 0.3, 0.31);
        const q = (k - FANG - 0.03) / 0.3; if (q > 0 && q < 1) for (const [x, y] of [[0.75, 0], [0.7, 0.3], [-0.95, 0.25]]) korn(c, mx + x * (0.5 + 0.5 * q), my + y + 0.5 * q * q, 0.09 * (1 - q * q), q * 6);
        if (s > 0 && s < 0.36) for (const w of [-2.95, -2.62, -2.29]) for (const [lw, f] of [[0.22, INK], [0.12, "#ffe14d"]]) { const d = 1.62 + 0.1 * glatt(s * 8), d1 = d + 0.24 * glatt(s * 12); c.beginPath(); c.moveTo(-0.2 + Math.cos(w) * d, -1.75 + Math.sin(w) * d); c.lineTo(-0.2 + Math.cos(w) * d1, -1.75 + Math.sin(w) * d1); c.lineWidth = lw * (1 - (s / 0.36) ** 2); c.strokeStyle = f; c.stroke(); }
      },
    };
  },
};
export const varianten = [Endfassung];
