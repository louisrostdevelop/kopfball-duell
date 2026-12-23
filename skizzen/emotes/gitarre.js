// E-Gitarre: rockt im Takt, singt, springt und landet mit dem Schlussakkord
import { INK, TAU } from "/js/ui/render/paint.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const auf = u => { const q = cl(u) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
const an = (c, x, y, s, w, fn) => { if (s < 0.02) return; c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); fn(c); c.restore(); };
const zug = (...ps) => q => { ps.forEach(([x, y], i) => q[i ? "lineTo" : "moveTo"](x, y)); q.closePath(); };
const oval = (x, y, a, b, w = 0) => q => { q.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); q.ellipse(x, y, a, b, w, 0, TAU); };
const korpus = q => { q.moveTo(0.5, -0.46); q.bezierCurveTo(0.42, -0.54, 0.2, -0.4, 0.06, -0.34); q.bezierCurveTo(-0.1, -0.28, -0.25, -0.5, -0.5, -0.47); q.bezierCurveTo(-0.94, -0.4, -0.94, 0.4, -0.5, 0.47); q.bezierCurveTo(-0.25, 0.5, -0.1, 0.3, 0.06, 0.34); q.bezierCurveTo(0.2, 0.4, 0.38, 0.52, 0.45, 0.41); q.bezierCurveTo(0.42, 0.3, 0.26, 0.24, 0.26, 0.1); q.lineTo(0.26, -0.1); q.bezierCurveTo(0.28, -0.22, 0.44, -0.3, 0.5, -0.46); q.closePath(); };
const plek = q => { q.moveTo(0, 0.24); q.bezierCurveTo(-0.13, 0.14, -0.27, -0.12, -0.15, -0.18); q.quadraticCurveTo(0, -0.24, 0.15, -0.18); q.bezierCurveTo(0.27, -0.12, 0.13, 0.14, 0, 0.24); };
/** Gitarre: Hals nach +x, schwung = Saiten 0..1, hub = Lage des Plektrums -1..1 */
function gitarre(c, k, schwung, hub) {
  kleb(c, [[oval(1.27, -0.23, 0.09, 0.09), "#fff3c4"], [oval(1.47, -0.27, 0.09, 0.09), "#fff3c4"], [zug([1.12, -0.13], [1.52, -0.24], [1.63, -0.1], [1.52, 0.17], [1.12, 0.13]), "#ff3b4e"], [korpus, "#ff3b4e"]]);
  c.save(); c.beginPath(); korpus(c); c.clip();
  c.fillStyle = "#c01a3e"; c.save(); c.translate(-0.02, -0.12); c.beginPath(); c.rect(-2, -2, 4, 4); korpus(c); c.fill("evenodd"); c.restore();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0.3, 0.05); c.bezierCurveTo(0.1, 0.38, -0.2, 0.2, -0.36, 0.42); c.lineTo(-0.72, 0.26); c.lineTo(-0.36, -0.05); c.closePath(); c.fill();
  c.fillStyle = "#ffa9a9"; c.beginPath(); oval(-0.54, -0.31, 0.17, 0.06, -0.25)(c); c.fill(); c.restore();
  c.lineWidth = LW; c.strokeStyle = INK; c.beginPath(); korpus(c); c.stroke();
  c.fillStyle = "#b8672f"; c.beginPath(); c.rect(0.04, -0.125, 1.12, 0.25); c.fill(); c.stroke();
  c.fillStyle = "#ffe0a0"; for (const x of [0.52, 0.78, 1.0]) c.fillRect(x, -0.085, 0.05, 0.17);
  c.fillStyle = "#ffd84a"; c.beginPath(); c.roundRect(-0.6, -0.17, 0.14, 0.34, 0.04); c.fill(); c.lineWidth = 0.05; c.stroke();
  // zwei Saiten als stehende Welle
  c.lineWidth = 0.04; c.strokeStyle = "#fff"; for (const v of [-1, 1]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8; c[i ? "lineTo" : "moveTo"](mix(-0.52, 1.14, u), v * 0.055 + Math.sin(u * Math.PI) * Math.sin(k * 52 + v * 1.2) * 0.075 * schwung); } c.stroke(); }
  an(c, -0.2, hub * 0.27, 1, 0.25 + hub * 0.35, () => kleb(c, [[plek, "#4fe3ff"]], 0.06));
}
const FORM = [
  [[q => { q.moveTo(0, 0.5); q.lineTo(0, -0.95); q.lineTo(0.22, -0.95); q.quadraticCurveTo(0.3, -0.55, 0.76, -0.35); q.quadraticCurveTo(0.78, 0, 0.6, 0.16); q.quadraticCurveTo(0.54, -0.18, 0.22, -0.28); q.lineTo(0.22, 0.5); q.closePath(); }], [oval(-0.12, 0.55, 0.42, 0.32, -0.3)]],
  [[q => { for (let j = 0; j < 10; j++) { const a = j / 10 * TAU, m = j % 2 ? 0.48 : 0.95; q[j ? "lineTo" : "moveTo"](Math.sin(a) * m, -Math.cos(a) * m); } q.closePath(); }]],
  [[zug([-0.42, 0.55], [-0.42, -0.72], [0.75, -0.95], [0.75, 0.35], [0.51, 0.35], [0.51, -0.42], [-0.18, -0.29], [-0.18, 0.55])], [oval(-0.46, 0.58, 0.36, 0.28, -0.3)], [oval(0.47, 0.4, 0.36, 0.28, -0.3)]],
  [[zug([0.12, -1.05], [-0.52, 0.14], [-0.08, 0.14], [-0.24, 0.98], [0.54, -0.3], [0.1, -0.3], [0.36, -1.05])]],
];
const zeichen = (c, art, f, x, y, s, w) => an(c, x, y, s, w, () => kleb(c, FORM[art].map(([q]) => [q, f]), 0.17));
/** [Start, Form, Farbe, Ziel x, Ziel y]: nacheinander, abwechselnd vom Kopfstück und vom Korpus */
const FLUG = [[0.3, 0, "#ffd84a", 1.42, -1.15], [0.55, 1, "#ff6fb5", -1.52, -0.12], [0.82, 2, "#4fe3ff", 1.45, -1.1], [1.22, 0, "#8bf06a", -1.52, -0.12]];
const TAKT = 11.5, SPRUNG = 1.36, LAND = 1.76;
export const varianten = [{
  idee: "Rockt im Takt, singt, springt und landet mit dem Schlussakkord",
  fx(c0, p, r, k, e) {
    const d = p.dir, akk = k > LAND ? 1 : 0, stoss = akk * Math.exp(-(k - LAND) * 9), rockt = glatt(k / 0.25) * (1 - glatt((k - 1.2) / 0.12)), b = Math.sin(k * TAKT) * rockt * mix(0.7, 1.1, cl(k / 1.2));
    const duck = Math.sin(cl((k - 1.18) / 0.2) * Math.PI), u = cl((k - SPRUNG) / (LAND - SPRUNG)), hoch = 4 * u * (1 - u), reck = glatt((k - SPRUNG) / 0.16) * (1 - glatt((k - 2.02) / 0.16));
    const g = 0.92 * auf(k / 0.28) * cl((2.2 - k) * 7), sc = 1 - 0.14 * e, dy = -(0.38 * e * (1 - stoss * 0.6) * (1 - hoch) + hoch * 0.8 - Math.abs(b) * 0.05 - duck * 0.12), w = mix(-0.13 + b * 0.13 + duck * 0.12, -1.12, reck), gx = mix(-0.42, 0.62, reck), gy = 0.84 - Math.abs(b) * 0.04 - hoch * 0.7 - reck * 0.12 + stoss * 0.1;
    const kopf = [d * (gx + Math.cos(w) * 1.55 * g), gy + Math.sin(w) * 1.55 * g];
    return {
      rot: d * (b * 0.17 - reck * 0.16), dy: dy * r, sc, sy: 1 - duck * 0.16 - stoss * 0.26 + hoch * 0.05, sx: 1 + duck * 0.08 + stoss * 0.16, mood: k > 0.1 ? "happy" : "",
      // singender Mund über dem normalen, geht im Takt auf und zu
      face: c => { if (e < 0.6) return; c.translate(p.x + d * 0.14 * r, p.y + 0.35 * r); c.scale(r, r); const m = 0.4 + 0.12 * Math.abs(b) + 0.1 * reck, q = () => { c.beginPath(); c.moveTo(-0.33, 0); c.quadraticCurveTo(0, -0.09, 0.33, 0); c.bezierCurveTo(0.34, m * 1.3, -0.34, m * 1.3, -0.33, 0); c.closePath(); };
        c.lineJoin = "round"; q(); c.fillStyle = "#7a1f2b"; c.fill(); c.save(); c.clip(); c.fillStyle = "#ff6b7d"; c.beginPath(); oval(0, m * 1.02, 0.22, 0.17)(c); c.fill(); c.fillStyle = "#fff"; c.fillRect(-0.4, -0.1, 0.8, 0.17); c.restore(); q(); c.strokeStyle = INK; c.lineWidth = 0.065; c.stroke(); },
      front: c => {
        c.translate(p.x, p.y - dy * r); c.scale(r, r);
        // Schallringe und Staub bei der Landung
        if (akk) { const q = cl((k - LAND) / 0.34); if (q < 0.65) for (const v of [-1, 1]) { kleb(c, [[oval(v * (0.95 + q * 0.42), 0.9 - q * 0.1, 0.2 * (1 - q) + 0.02, 0.16 * (1 - q) + 0.02), "#f3e6cf"], [oval(v * (0.72 + q * 0.3), 0.93, 0.15 * (1 - q) + 0.02, 0.11 * (1 - q) + 0.02), "#f3e6cf"]], 0.05); } }
        c.save(); c.translate(d * gx, gy); c.scale(d * Math.max(0.01, g), Math.max(0.01, g)); c.rotate(w);
        gitarre(c, k, akk ? 1.2 * Math.exp(-(k - LAND) * 3) : 0.35 + 0.65 * Math.abs(b), akk ? 0.9 - glatt((k - LAND) / 0.1) * 0.2 : reck > 0.02 ? mix(-1, 0.9, glatt((k - LAND + 0.12) / 0.12)) : Math.sin(k * TAKT * 2) * e); c.restore();
        for (const [t0, art, f, x, y] of FLUG) { const q = (k - t0) / 0.72; if (q <= 0 || q >= 1) continue; const v = 1 - (1 - q) * (1 - q), [sx, sy] = x > 0 ? [1.3, 0.05] : [-1.36, 0.45]; c.globalAlpha = cl((1 - q) * 12) * cl(e * 2); zeichen(c, art, f, d * mix(sx, x, v), mix(sy, y, v), 0.32 * auf(q * 4), Math.sin(q * 7) * 0.25); }
        c.globalAlpha = 1;
        // Schlussakkord: drei Blitze fächern aus dem Kopfstück
        const z = akk * auf((k - LAND) / 0.14) * cl((2.07 - k) * 11); [[-1.0, 0.34, "#4fe3ff"], [0.95, 0.36, "#4fe3ff"], [-0.1, 0.48, "#fff36b"]].forEach(([a, s, f], i) => { const m = i > 1 ? 0.66 : 0.68, a2 = d * a; zeichen(c, 3, f, kopf[0] + Math.sin(a2) * m, kopf[1] - Math.cos(a2) * m, s * z, a2 + Math.sin(k * 14 + i) * 0.06); });
      },
    };
  },
}];
