// Disco: Kopf groovt unter der Discokugel, Bodenplatten leuchten ruhig im Takt
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.07, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => { if (k <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (k < ps[i][0]) { const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a)); } return ps[ps.length - 1][1]; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = lw * 3.2; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
/** Einheit r, Ursprung am Boden unter dem Kopf, y nach oben negativ */
const boden = (c, p, r, fn) => { c.save(); c.translate(p.x, p.y + r); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(c); c.restore(); };
/** front wird mit dx/dy verschoben: hier zurück auf den Boden */
const fest = (c, a, p, r, fn) => { c.save(); c.translate(-(a.dx || 0), -(a.dy || 0)); boden(c, p, r, fn); c.restore(); };
// Takt: 2 Schläge je Sekunde, jede Platte atmet nur einmal je Sekunde (weich, kein Blitzen)
const TAKT = 2, FARB = ["#ff4fa3", "#ffc62e", "#2fd9c8", "#8a5bff", "#ff7a3c", "#3f9bff"], DUNKEL = { "#ff4fa3": "#a03480", "#ffc62e": "#b8791f", "#2fd9c8": "#22909a", "#8a5bff": "#5a40b8", "#ff7a3c": "#a04a3a", "#3f9bff": "#2a57a5" };
const glut = (k, v) => 0.5 - 0.5 * Math.cos((k + v) * TAU); // 1 Hz
const misch = (a, b, u) => { const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = n(a), y = n(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join()})`; };
/** Nicken: schnell runter auf den Schlag, weich hoch. 0..1 */
const nick = k => { const u = (k * TAKT) % 1; return u < 0.3 ? glatt(u / 0.3) : 1 - glatt((u - 0.3) / 0.7); };
/** Discokugel: gewölbte Spiegelplättchen wandern, Glanz oben links */
function kugel(c, R, k, faden) {
  if (R < 0.02) return; if (faden) { for (const [l, f] of [[0.17, "#fff"], [0.075, INK]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(0, -R - faden); c.lineTo(0, -R); c.stroke(); } }
  kleb(c, [[q => q.roundRect(-0.09, -R - 0.09, 0.18, 0.14, 0.03), "#ffc93a"], [q => q.arc(0, 0, R, 0, TAU), "#5b78c9"]], 0.06);
  c.save(); circ(c, 0, 0, R - 0.02); c.clip(); const Z = 5, S = 10, dr = k * 0.9;
  for (let z = 0; z < Z; z++) { const b0 = -Math.PI / 2 + z / Z * Math.PI, b1 = b0 + Math.PI / Z; for (let i = 0; i < S; i++) { let w0 = (i / S * TAU + dr + (z % 2) * 0.3) % TAU - Math.PI; const w1 = w0 + TAU / S; if (w1 < -Math.PI / 2 || w0 > Math.PI / 2) continue; w0 = Math.max(w0, -Math.PI / 2); const we = Math.min(w1, Math.PI / 2);
    const X = (w, b) => Math.sin(w) * Math.cos(b) * R, Y = b => Math.sin(b) * R, li = cl(0.55 - 0.42 * Math.sin((w0 + we) / 2) - 0.4 * Math.sin((b0 + b1) / 2)), h = (i * 7 + z * 3) % 9;
    c.beginPath(); c.moveTo(X(w0, b0), Y(b0)); c.lineTo(X(we, b0), Y(b0)); c.lineTo(X(we, b1), Y(b1)); c.lineTo(X(w0, b1), Y(b1)); c.closePath(); c.fillStyle = h === 0 ? "#ff9ed6" : h === 4 ? "#8ff3e6" : h === 7 ? "#ffe57a" : misch("#6f8fe0", "#ffffff", li); c.fill(); c.strokeStyle = "#3a55a8"; c.lineWidth = R * 0.055; c.stroke(); } }
  c.restore(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R * 0.42, -R * 0.45, R * 0.22, R * 0.14, -0.7, 0, TAU); c.fill(); circ(c, 0, 0, R); c.strokeStyle = INK; c.lineWidth = 0.06; c.stroke();
}
const funkel = (c, x, y, s, f = "#fff") => { if (s < 0.02) return; c.save(); c.translate(x, y); c.scale(s, s); kleb(c, [[q => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = i % 2 ? 0.34 : 1; q[i ? "lineTo" : "moveTo"](Math.sin(a) * d, -Math.cos(a) * d); } q.closePath(); }, f]], 0.17); c.restore(); };
/** Lichtstrahlen von der Kugel, wandern langsam */
function strahlen(c, y, k, a, unten = 0.05) { c.save(); for (let i = 0; i < 5; i++) { const x = -1.25 + i * 0.625 + 0.16 * Math.sin(k * 1.6 + i * 1.3), g = c.createLinearGradient(0, y, 0, unten), n = [255, 232, 150, 255, 170, 225, 175, 255, 245, 215, 190, 255, 255, 240, 170].slice(i * 3, i * 3 + 3).join(); g.addColorStop(0, `rgba(${n},${0.75 * a})`); g.addColorStop(1, `rgba(${n},${0.16 * a})`); c.fillStyle = g; c.beginPath(); c.moveTo(-0.03, y); c.lineTo(0.03, y); c.lineTo(x + 0.21, unten); c.lineTo(x - 0.21, unten); c.closePath(); c.fill(); } c.restore(); }
function note(c, s, w, f) { if (s < 0.02) return; c.save(); c.rotate(w); c.scale(s, s); for (const [l, g] of [[0.62, "#fff"], [0.4, INK]]) { c.strokeStyle = g; c.fillStyle = g; c.lineWidth = l; c.lineJoin = "round"; c.beginPath(); c.moveTo(0.36, 0.5); c.lineTo(0.36, -1); c.quadraticCurveTo(0.55, -0.6, 1, -0.5); c.stroke(); c.beginPath(); c.ellipse(0, 0.55, 0.45, 0.34, -0.3, 0, TAU); c.stroke(); } c.strokeStyle = f; c.lineWidth = 0.2; c.beginPath(); c.moveTo(0.36, 0.5); c.lineTo(0.36, -1); c.quadraticCurveTo(0.55, -0.6, 1, -0.5); c.stroke(); c.fillStyle = f; c.beginPath(); c.ellipse(0, 0.55, 0.45, 0.34, -0.3, 0, TAU); c.fill(); c.restore(); }
// A ------------------------------------------------------------
const A = {
  idee: "Leuchtplatten in Perspektive, Hüftschwung und Pirouette",
  fx(c0, p, r, k, e) {
    const d = p.dir, n = nick(k), sw = Math.sin(k * TAKT * Math.PI), zu = bahn(k, [[1.2, 0], [1.62, 1]]) * TAU, co = Math.cos(zu), dr = k > 1.2 && k < 1.62, da = auf(k / 0.35) * cl((2.18 - k) * 6), spr = Math.sin(cl((k - 1.2) / 0.42) * Math.PI);
    const a = {
      sc: 1 - 0.3 * e, dx: d * sw * 0.24 * r * e * (dr ? 0.3 : 1), rot: d * (dr ? 0 : sw * 0.2) * e, dy: -(spr * 0.22 + (1 - n) * 0.05) * r * e, feet: true, sy: 1 - 0.11 * n * e * (dr ? 0 : 1), sx: (dr ? 0.7 + 0.3 * co * co : 1) * (1 + 0.06 * n * e), dir: co < 0 ? -d : d, mood: "happy", blink: n > 0.55 && !dr,
      back: c => boden(c, p, r, () => {
        c.save(); c.globalAlpha = cl(da); strahlen(c, -2.3, k, cl((k - 0.2) * 4) * e); c.restore();
        // vier mal zwei Platten, vorne breiter
        c.save(); c.translate(0, 0.14); c.scale(Math.max(0.01, da), Math.max(0.01, da)); c.translate(0, -0.14); const ys = [-0.4, -0.17, 0.12], bs = [1.14, 1.33, 1.52];
        kleb(c, [[q => { q.moveTo(-bs[0], ys[0]); q.lineTo(bs[0], ys[0]); q.lineTo(bs[2], ys[2]); q.lineTo(bs[2], ys[2] + 0.1); q.lineTo(-bs[2], ys[2] + 0.1); q.lineTo(-bs[2], ys[2]); q.closePath(); }, "#2b2f78"]]);
        for (let z = 0; z < 2; z++) for (let i = 0; i < 4; i++) { const f = FARB[(i + z * 2) % 4], g = glut(k, ((i + z) % 2) * 0.5) * e, x = (j, b) => -b + j * b / 2; c.beginPath(); c.moveTo(x(i, bs[z]), ys[z]); c.lineTo(x(i + 1, bs[z]), ys[z]); c.lineTo(x(i + 1, bs[z + 1]), ys[z + 1]); c.lineTo(x(i, bs[z + 1]), ys[z + 1]); c.closePath(); c.fillStyle = misch(DUNKEL[f], f, g); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.05; c.stroke(); if (g > 0.4) { const mx = (x(i + 0.5, bs[z]) + x(i + 0.5, bs[z + 1])) / 2, my = (ys[z] + ys[z + 1]) / 2; c.fillStyle = `rgba(255,255,230,${(g - 0.4) * 0.95})`; c.beginPath(); c.ellipse(mx, my, 0.22, 0.055, 0, 0, TAU); c.fill(); } }
        c.restore();
      }),
      front: c => fest(c, a, p, r, () => {
        const y = -2.29 - (1 - glatt(k / 0.3)) * 0.4 - (1 - cl((2.2 - k) * 5)) * 0.4; c.globalAlpha = cl(k * 8) * cl((2.18 - k) * 7); c.save(); c.translate(0, y); kugel(c, 0.29, k, 0.14); c.restore();
        [[-0.46, -2.42, 0.1], [0.5, -2.2, 0.6], [-0.42, -2.02, 1.1], [0.42, -2.52, 1.5]].forEach(([x, yy, v]) => funkel(c, x, yy, 0.24 * Math.sin(cl((k - v) / 0.6) * Math.PI), "#fff6b0"));
        // Lichtpunkte ziehen über Kopf und Platten
        for (let i = 0; i < 5; i++) { const u = ((i * 0.23 + k * 0.22) % 1), x = -1.35 + u * 2.7; c.globalAlpha = 0.5 * e * Math.sin(u * Math.PI); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x, -0.55 - ((i * 0.37) % 1) * 1.05, 0.1, 0.075, 0.4 * x, 0, TAU); c.fill(); }
      }),
    };
    return a;
  },
};
// B ------------------------------------------------------------
const B = {
  idee: "Sternbrille, Drehteller und Lichterbogen, Posen",
  fx(c0, p, r, k, e) {
    const d = p.dir, pose = bahn(k, [[0.3, 0], [0.44, 1], [0.8, 1], [0.94, -1], [1.3, -1], [1.44, 0], [1.72, 0], [1.84, 1]]), n = nick(k), da = auf(k / 0.35) * cl((2.18 - k) * 6), zu = bahn(k, [[1.38, 0], [1.76, 1]]) * TAU, co = Math.cos(zu), dr = k > 1.38 && k < 1.76, br = auf((k - 0.12) / 0.25) * cl((2.15 - k) * 8), P = 0.24 * cl(da);
    const a = {
      sc: 1 - 0.32 * e, rot: d * pose * 0.34 * e, dx: d * pose * 0.12 * r * e, dy: -(P + 0.05 * n * e + 0.68 * (1 - Math.cos(pose * 0.34 * e))) * r, feet: true, sy: 1 - 0.07 * n * e, sx: dr ? 0.7 + 0.3 * co * co : 1, dir: (pose < -0.2 ? -d : d) * (co < 0 ? -1 : 1), mood: "happy",
      back: c => boden(c, p, r, () => {
        c.save(); c.scale(Math.max(0.01, da), Math.max(0.01, da)); // Bogen mit Lampen
        const bog = q => { q.moveTo(-1.48, 0); q.lineTo(-1.48, -1.12); q.arc(0, -1.12, 1.48, Math.PI, 0); q.lineTo(1.48, 0); q.lineTo(1.2, 0); q.lineTo(1.2, -1.12); q.arc(0, -1.12, 1.2, 0, Math.PI, true); q.lineTo(-1.2, 0); q.closePath(); };
        c.fillStyle = "#3a2a86"; c.globalAlpha = 0.92; c.beginPath(); c.moveTo(-1.3, 0); c.lineTo(-1.3, -1.12); c.arc(0, -1.12, 1.3, Math.PI, 0); c.lineTo(1.3, 0); c.fill(); c.globalAlpha = 1;
        c.save(); c.beginPath(); c.moveTo(-1.2, 0); c.lineTo(-1.2, -1.12); c.arc(0, -1.12, 1.2, Math.PI, 0); c.lineTo(1.2, 0); c.clip(); strahlen(c, -2.0, k, cl((k - 0.3) * 4) * e); c.restore();
        kleb(c, [[bog, "#8a3fe0"]]);
        for (let i = 0; i < 13; i++) { const v = i / 12, L = 5.9, s = v * L; let x, y; if (s < 0.75) { x = -1.34; y = -0.42 - s; } else if (s > L - 0.75) { x = 1.34; y = -0.42 - (L - s); } else { const w = Math.PI + (s - 0.75) / (L - 1.5) * Math.PI; x = Math.cos(w) * 1.34; y = -1.15 + Math.sin(w) * 1.34; } const g = glut(k, i % 2 * 0.5) * e; circ(c, x, y, 0.088); c.fillStyle = misch("#c0732c", "#fff2a0", g); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.04; c.stroke(); }
        // Drehteller mit Tortenstück-Platten
        const oy = -0.24, rx = 1.12, ry = 0.17; kleb(c, [[q => { q.moveTo(-rx, oy); q.lineTo(-rx, 0.02); q.ellipse(0, 0.02, rx, ry, 0, Math.PI, 0, true); q.lineTo(rx, oy); q.ellipse(0, oy, rx, ry, 0, 0, Math.PI, true); }, "#ff4fa3"]]);
        c.fillStyle = "#ffc93a"; c.beginPath(); c.moveTo(-rx + 0.04, -0.13); c.ellipse(0, -0.1, rx - 0.04, ry, 0, Math.PI, 0, true); c.lineTo(rx - 0.04, -0.03); c.ellipse(0, -0.0, rx - 0.04, ry, 0, 0, Math.PI); c.closePath(); c.fill();
        const dw = k * 1.5 + zu * d * 0.5; for (let i = 0; i < 8; i++) { const f = FARB[[0, 2, 1, 3][i % 4]], g = glut(k, i % 2 * 0.5) * e, w = i / 8 * TAU + dw; c.beginPath(); c.moveTo(0, oy); c.ellipse(0, oy, rx, ry, 0, w, w + TAU / 8); c.closePath(); c.fillStyle = misch(DUNKEL[f], f, g); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.035; c.stroke(); } c.beginPath(); c.ellipse(0, oy, rx, ry, 0, 0, TAU); c.lineWidth = LW; c.stroke(); c.restore();
      }),
      face: c => boden(c, p, r, () => { if (br <= 0.02) return; const D = a.dir; c.translate(D * 0.14, -1.02 - (1 - br) * 0.6); c.scale(br, br); c.strokeStyle = INK; c.lineWidth = 0.1; c.beginPath(); c.moveTo(-0.2, -0.06); c.lineTo(0.2, -0.06); c.stroke();
        for (const s of [-1, 1]) { const st = R => q => { for (let i = 0; i < 10; i++) { const w = i * TAU / 10, h = i % 2 ? R * 0.58 : R; q[i ? "lineTo" : "moveTo"](s * 0.33 + Math.sin(w) * h, -Math.cos(w) * h); } q.closePath(); }; kleb(c, [[st(0.37), "#ff4fa3"]], 0.06); c.beginPath(); st(0.23)(c); c.fillStyle = "#3b1d7a"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 0.05; c.beginPath(); c.moveTo(s * 0.33 - 0.09, 0.02); c.lineTo(s * 0.33 + 0.01, -0.1); c.stroke(); } }),
      front: c => fest(c, a, p, r, () => {
        const y = -2.12 - (1 - glatt((k - 0.1) / 0.3)) * 0.35; c.globalAlpha = cl((k - 0.1) * 8) * cl((2.12 - k) * 8); c.save(); c.translate(0, y); kugel(c, 0.26, k, 0.12); c.restore();
        [[0.62, -1.72, 0.44], [-0.72, -1.6, 0.94]].forEach(([x, yy, v]) => funkel(c, d * x, yy, 0.22 * Math.sin(cl((k - v) / 0.4) * Math.PI), "#fff"));
      }),
    };
    return a;
  },
};
// C ------------------------------------------------------------
const C = {
  idee: "Platten hüpfen wie ein Equalizer, er reitet mit",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = glatt(k / 0.3) * cl((2.18 - k) * 6), wel = (v, o = 0.14, h = 0.42) => (o + h * (0.5 - 0.5 * Math.cos((k * TAKT + v) * Math.PI * 1))) * da, H = wel(0, 0.14, 0.36), sw = Math.sin(k * TAKT * Math.PI), wippe = Math.cos(k * TAKT * TAU), schl = bahn(k, [[0.3, 0], [0.5, 1], [2.0, 1], [2.18, 0]]);
    const S = [[-1.27, 0.5, 0.5], [-0.8, 0.44, 1], [0.8, 0.44, 1.5], [1.27, 0.5, 0.5]];
    const a = {
      sc: 1 - 0.34 * e, dy: -H * r, feet: true, rot: d * sw * 0.19 * e, dx: 0, sy: 1 - 0.07 * wippe * e, sx: 1 + 0.05 * wippe * e, mood: "happy", blink: wippe > 0.45, dir: d,
      back: c => boden(c, p, r, () => {
        if (da < 0.02) return; strahlen(c, -2.36, k, e * cl((k - 0.2) * 4));
        const turm = (x, b, h, i) => { const f = FARB[i], g = glut(k * 0.999, i * 0.31) * e, y = -h - 0.02, fr = b * 0.92; kleb(c, [[q => q.roundRect(x - fr / 2, y, fr, h + 0.12, 0.06), DUNKEL[f]]]); c.save(); c.beginPath(); c.roundRect(x - fr / 2, y, fr, h + 0.12, 0.06); c.clip(); for (let j = 0; j < 6; j++) { const yy = y + 0.13 + j * 0.17; c.fillStyle = misch(DUNKEL[f], f, 0.35 + 0.65 * g * (1 - j * 0.12)); c.fillRect(x - fr / 2, yy + 0.02, fr, 0.12); } c.fillStyle = misch(f, "#ffffff", 0.25 + 0.5 * g); c.fillRect(x - fr / 2, y, fr, 0.12); c.restore(); c.beginPath(); c.roundRect(x - fr / 2, y, fr, h + 0.12, 0.06); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); };
        S.forEach(([x, b, v], i) => turm(x, b, wel(v, 0.12, i % 3 ? 0.62 : 0.95), [2, 0, 3, 5][i])); turm(0, 1.22, H, 1);
      }),
      front: c => fest(c, a, p, r, () => {
        // Kugel pendelt am Faden gegen den Kopf
        c.save(); c.globalAlpha = cl(k * 7) * cl((2.18 - k) * 7); c.translate(0, -3.0 + 0.3 * schl); c.rotate(-d * sw * 0.3 * e); c.translate(0, 0.42); c.strokeStyle = INK; kugel(c, 0.25, k, 0.17); c.restore();
        [[-1.18, 0.35, 1.0], [1.2, 0.7, -0.8], [-1.32, 1.1, 0.5], [1.05, 1.35, -0.6]].forEach(([x, v, w], i) => { const u = (k - v) / 0.8; if (u > 0 && u < 1) { c.save(); c.translate(x + Math.sin(u * 7) * 0.09, -1.25 - u * 1.05); c.globalAlpha = cl((1 - u) * 4); note(c, 0.2 * auf(u * 4), Math.sin(u * 8 + w) * 0.25, FARB[[0, 1, 2, 4][i]]); c.restore(); } });
      }),
    };
    return a;
  },
};
export const varianten = [A, B, C];
