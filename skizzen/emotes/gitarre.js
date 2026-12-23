// E-Gitarre: Kopf nickt im Takt, Saiten schwingen, Noten und Sterne fliegen
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.07, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
const lokal = (c, p, r, fn) => { c.save(); c.translate(p.x, p.y); c.scale(r, r); fn(c); c.restore(); };
const zug = (...ps) => q => { ps.forEach(([x, y], i) => q[i ? "lineTo" : "moveTo"](x, y)); q.closePath(); };
const sternP = (q, R, n = 5, i = 0.5) => { for (let j = 0; j < n * 2; j++) { const a = j / n / 2 * TAU, d = j % 2 ? R * i : R; q[j ? "lineTo" : "moveTo"](Math.sin(a) * d, -Math.cos(a) * d); } q.closePath(); };
/** Körperformen, Hals zeigt nach +x */
const KORPUS = {
  horn: q => { q.moveTo(0.52, -0.42); q.bezierCurveTo(0.44, -0.5, 0.2, -0.38, 0.08, -0.32); q.bezierCurveTo(-0.1, -0.26, -0.25, -0.48, -0.5, -0.45); q.bezierCurveTo(-0.92, -0.38, -0.92, 0.38, -0.5, 0.45); q.bezierCurveTo(-0.25, 0.48, -0.1, 0.28, 0.08, 0.32); q.bezierCurveTo(0.2, 0.38, 0.38, 0.48, 0.46, 0.38); q.bezierCurveTo(0.44, 0.28, 0.3, 0.2, 0.28, 0.1); q.lineTo(0.28, -0.1); q.bezierCurveTo(0.3, -0.2, 0.46, -0.28, 0.52, -0.42); q.closePath(); },
  vau: q => { q.moveTo(0.36, -0.12); q.lineTo(-0.86, -0.66); q.quadraticCurveTo(-1.02, -0.66, -0.96, -0.5); q.lineTo(-0.42, 0); q.lineTo(-0.96, 0.5); q.quadraticCurveTo(-1.02, 0.66, -0.86, 0.66); q.lineTo(0.36, 0.12); q.closePath(); },
  ball: q => q.arc(-0.2, 0, 0.5, 0, TAU),
};
/** Gitarre: Hals nach +x, Mitte 0/0, s = Saitenschwung 0..1 */
function gitarre(c, form, farbe, dunkel, hell, k, s, deko) {
  kleb(c, [
    [zug([1.16, -0.1], [1.5, -0.24], [1.58, -0.12], [1.5, 0.13], [1.16, 0.09]), farbe],
    [q => { for (const x of [1.24, 1.37]) { q.moveTo(x + 0.055, -0.27); q.arc(x, -0.27, 0.055, 0, TAU); } }, "#ffe27a"],
    [q => q.rect(0.1, -0.085, 1.1, 0.17), "#8a4a24"], [KORPUS[form], farbe],
  ]);
  c.save(); c.beginPath(); KORPUS[form](c); c.clip();
  c.fillStyle = dunkel; c.save(); c.translate(0.02, 0.13); c.beginPath(); c.rect(-2, -2, 4, 4); KORPUS[form](c); c.fill("evenodd"); c.restore();
  deko(c); c.beginPath(); KORPUS[form](c); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); c.restore();
  c.fillStyle = "#8a4a24"; c.strokeStyle = INK; c.lineWidth = LW * 0.8; c.beginPath(); c.rect(0.12, -0.085, 1.08, 0.17); c.fill(); c.stroke();
  c.fillStyle = "#ffe9b0"; for (const x of [0.42, 0.64, 0.86, 1.06]) c.fillRect(x, -0.06, 0.04, 0.12);
  c.fillStyle = INK; c.beginPath(); c.roundRect(-0.12, -0.13, 0.12, 0.26, 0.05); c.fill(); c.beginPath(); c.roundRect(-0.52, -0.14, 0.12, 0.28, 0.04); c.fillStyle = hell; c.fill(); c.lineWidth = LW * 0.6; c.stroke();
  // Saiten: stehende Welle, je Saite eigene Phase
  c.lineWidth = 0.034; c.strokeStyle = "#fff"; c.lineCap = "round";
  for (let j = 0; j < 3; j++) { const y = (j - 1) * 0.062; c.beginPath(); for (let i = 0; i <= 22; i++) { const u = i / 22; c[i ? "lineTo" : "moveTo"](-0.46 + 1.66 * u, y + Math.sin(u * Math.PI) * Math.sin(u * Math.PI * 3 + k * 26 + j * 2) * 0.085 * s); } c.stroke(); }
}
const plek = (c, x, y, w, f) => { c.save(); c.translate(x, y); c.rotate(w); kleb(c, [[q => { q.moveTo(0, 0.17); q.bezierCurveTo(-0.1, 0.1, -0.2, -0.1, -0.1, -0.14); q.quadraticCurveTo(0, -0.18, 0.1, -0.14); q.bezierCurveTo(0.2, -0.1, 0.1, 0.1, 0, 0.17); }, f]], 0.055); c.restore(); };
function note(c, x, y, s, w, f, art) {
  if (s < 0.03) return; c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s);
  if (art === 2) kleb(c, [[q => sternP(q, 0.85), f]], 0.17);
  else if (art === 1) kleb(c, [[q => { q.moveTo(-0.38, 0.55); q.lineTo(-0.38, -0.75); q.lineTo(0.75, -0.95); q.lineTo(0.75, 0.35); q.lineTo(0.55, 0.35); q.lineTo(0.55, -0.5); q.lineTo(-0.18, -0.36); q.lineTo(-0.18, 0.55); q.closePath(); }, f], [q => { q.ellipse(-0.42, 0.58, 0.34, 0.26, -0.3, 0, TAU); }, f], [q => q.ellipse(0.5, 0.4, 0.34, 0.26, -0.3, 0, TAU), f]], 0.17);
  else kleb(c, [[q => { q.moveTo(0, 0.5); q.lineTo(0, -0.95); q.lineTo(0.2, -0.95); q.quadraticCurveTo(0.28, -0.55, 0.72, -0.35); q.quadraticCurveTo(0.72, 0, 0.58, 0.12); q.quadraticCurveTo(0.52, -0.22, 0.2, -0.32); q.lineTo(0.2, 0.5); q.closePath(); }, f], [q => q.ellipse(-0.1, 0.55, 0.38, 0.29, -0.3, 0, TAU), f]], 0.17);
  c.restore();
}
const FARBE = ["#ffd84a", "#4fe3ff", "#ff6fb5", "#8bf06a"];
/** Schwarm: n Teile starten der Reihe nach bei (x, y) und fliegen in Bögen hinaus */
function schwarm(c, k, e, seite, von, ziel, gr = 0.3, start = 0.2) {
  const n = ziel.length;
  for (let j = 0; j < n; j++) {
    if (seite !== j % 2) continue;   // gerade: vorn vom Kopfstück, ungerade: hinter dem Kopf hervor
    const z = (k - start - j * 0.95 / n) / 0.95, q = z - Math.floor(z); if (z < 0) continue;
    const [x, y] = ziel[j], u = 1 - (1 - q) * (1 - q), g = Math.min(1, q * 6, (1 - q) * 4) * e;
    note(c, von[0] + (x - von[0]) * u + Math.sin(q * 7 + j) * 0.06, von[1] + (y - von[1]) * u, gr * g, Math.sin(q * 6 + j * 2) * 0.3, FARBE[j % 4], j % 3);
  }
}
// A ------------------------------------------------------------
const TAKT = 11.5, NA = [[1.42, -0.95], [-1.42, -0.55], [1.05, -1.4], [-1.05, -1.4], [1.5, -0.45], [-1.45, 0.15]];
const A = {
  idee: "Kopfnicken im Takt, Hopser zum Schluss",
  fx(c0, p, r, k, e) {
    const d = p.dir, b = Math.sin(k * TAKT), sp = Math.sin(cl((k - 1.5) / 0.4) * Math.PI), hart = 0.6 + 0.4 * Math.abs(b), g = auf(k / 0.3) * cl((2.2 - k) * 6);
    return {
      rot: d * (0.03 + b * 0.19) * e * (1 - sp) - d * sp * 0.2, dy: (-Math.abs(b) * 0.06 * e - sp * 0.42) * r, sy: 1 - Math.max(0, b) * 0.05 * e, feet: true, mood: k > 0.12 ? "happy" : "",
      back: c => lokal(c, p, r, () => schwarm(c, k, e, 1, [-d * 0.6, -0.1], NA.map(([x, y]) => [d * x, y]))),
      front: c => lokal(c, p, r, () => {
        c.save(); c.translate(-d * 0.22, 0.7); c.scale(d * Math.max(0.01, g), Math.max(0.01, g)); c.rotate(-0.3 + b * 0.07 * e - sp * 0.35);
        gitarre(c, "horn", "#ff3b4e", "#b81338", "#ffd84a", k, hart * e, q => { q.fillStyle = "#fff"; q.beginPath(); q.moveTo(0.3, 0.08); q.bezierCurveTo(0.1, 0.36, -0.2, 0.2, -0.36, 0.42); q.lineTo(-0.7, 0.3); q.lineTo(-0.36, -0.02); q.lineTo(0.3, -0.02); q.closePath(); q.fill(); q.fillStyle = "#ffa0a0"; q.beginPath(); q.ellipse(-0.52, -0.31, 0.17, 0.055, -0.25, 0, TAU); q.fill(); });
        plek(c, -0.24, Math.sin(k * TAKT * 2) * 0.16 * e, 0.2, "#4fe3ff"); c.restore();
        schwarm(c, k, e, 0, [d * 1.0, 0.1], NA.map(([x, y]) => [d * x, y]));
      }),
    };
  },
};
// B ------------------------------------------------------------
const B = {
  idee: "Rutscht auf der Zacken-Gitarre, Funken sprühen",
  fx(c0, p, r, k, e) {
    const d = p.dir, u = glatt((k - 0.3) / 0.75), z = glatt((k - 1.85) / 0.33), x = -0.42 * glatt(k / 0.25) * (1 - z) + 0.62 * u * (1 - z), lauf = Math.sin(cl((k - 0.28) / 0.8) * Math.PI), solo = glatt((k - 0.95) / 0.2) * e, b = Math.sin(k * 14), g = auf(k / 0.28) * cl((2.2 - k) * 6);
    return {
      dx: d * x * r, rot: -d * (0.26 * glatt(k / 0.3) + b * 0.07 * solo) * e, sy: 1 + 0.03 * b * solo, mood: k > 0.12 ? "happy" : "",
      back: c => lokal(c, p, r, () => { // Bremsspur aus Staub
        for (let j = 0; j < 5; j++) { const q = (k - 0.36 - j * 0.12) / 0.5; if (q <= 0 || q >= 1) continue; const xx = d * (-0.75 + j * 0.13 - q * 0.25), s = (0.1 + 0.2 * q) * (1 - q * q); c.globalAlpha = 1; kleb(c, [[w => w.arc(xx, 0.94 - q * 0.22, Math.max(0.01, s), 0, TAU), "#f3e6cf"]], 0.045); }
        schwarm(c, k, solo, 1, [-d * 0.6, -0.2], [0, [-d * 1.4, -0.7], 0, [-d * 0.95, -1.4], 0, [-d * 1.45, 0.05]], 0.27, 0.9);
      }),
      front: c => lokal(c, p, r, () => {
        // Funken am Boden beim Rutschen
        for (let j = 0; j < 7; j++) { const q = (k * 3.2 + j / 7) % 1, a = 0.25 + (j * 37 % 10) / 10 * 0.9, s = lauf * (1 - q) * 0.16; if (s > 0.02) note(c, -d * (0.2 + Math.cos(a) * q * 0.95), 0.92 - Math.sin(a) * q * 0.8 + q * q * 0.3, s, q * 5, j % 2 ? "#ffd84a" : "#ff9a2e", 2); }
        c.save(); c.translate(d * 0.46, 0.32); c.scale(d * Math.max(0.01, g), Math.max(0.01, g)); c.rotate(-0.82 - 0.12 * solo + b * 0.08 * solo); c.scale(0.86, 0.86);
        gitarre(c, "vau", "#ffcf2e", "#ef8a10", "#fff", k, (0.45 + 0.55 * solo) * e, q => { q.fillStyle = INK; q.beginPath(); q.moveTo(-0.62, -0.7); q.lineTo(-0.42, -0.7); q.lineTo(0.02, 0); q.lineTo(-0.42, 0.7); q.lineTo(-0.62, 0.7); q.lineTo(-0.2, 0); q.closePath(); q.fill(); q.fillStyle = "#fff3a8"; q.beginPath(); q.ellipse(-0.76, -0.55, 0.12, 0.04, 0.5, 0, TAU); q.fill(); });
        plek(c, -0.26, Math.sin(k * 30) * 0.13 * e, 0.2, "#ff5d8f"); c.restore();
        // Solo: Blitze wachsen langsam aus dem Kopfstück, Sterne steigen
        const kx = d * 1.3, ky = -0.72, w = solo * (0.8 + 0.2 * Math.sin(k * 9));
        [[-0.1, 0.42], [-0.95, 0.28], [0.95, 0.26]].forEach(([a, s], i) => { if (w < 0.05) return; c.save(); c.translate(kx, ky); c.rotate(d * a + b * 0.06); c.translate(0, -0.42 - 0.05 * w); c.scale(s * w, s * w); kleb(c, [[zug([0.12, -1.05], [-0.5, 0.12], [-0.08, 0.12], [-0.22, 0.95], [0.5, -0.28], [0.08, -0.28], [0.34, -1.05]), i ? "#4fe3ff" : "#fff36b"]], 0.17); c.restore(); });
        
      }),
    };
  },
};
// C ------------------------------------------------------------
const C = {
  idee: "Ballgitarre vor pumpendem Verstärker-Turm",
  fx(c0, p, r, k, e) {
    const d = p.dir, takt = k * 7.5, puls = Math.exp(-((takt / Math.PI) % 1) * 3.2) * e, seite = Math.sin(takt), g = auf(k / 0.3) * cl((2.2 - k) * 6), h = auf(k / 0.34) * cl((2.2 - k) * 5);
    return {
      dx: seite * 0.1 * r * e, rot: seite * 0.15 * e, dy: -puls * 0.13 * r, sy: 1 + puls * 0.06, sx: 1 - puls * 0.03, sc: 1 - 0.1 * e, mood: k > 0.12 ? "happy" : "",
      back: c => lokal(c, p, r, () => {
        c.translate(0, 1); c.scale(1 + puls * 0.03, Math.max(0.01, h) * (1 - puls * 0.03)); c.lineJoin = "round";
        kleb(c, [[q => q.roundRect(-1.54, -2.5, 3.08, 2.5, 0.16), "#6a3df0"]], 0.085);
        c.fillStyle = "#8d68ff"; c.beginPath(); c.roundRect(-1.48, -2.44, 2.96, 0.12, 0.06); c.fill(); c.fillStyle = "#32206e"; c.beginPath(); c.roundRect(-1.42, -2.02, 2.84, 1.92, 0.1); c.fill();
        c.strokeStyle = INK; c.lineWidth = 0.05; for (let i = 0; i < 5; i++) { circ(c, -1.25 + i * 0.34, -2.18, 0.1); c.fillStyle = i === Math.floor(takt / Math.PI) % 5 ? "#fff36b" : "#ff9a2e"; c.fill(); c.stroke(); }
        for (const [x, y, R] of [[-1.0, -1.57, 0.36], [1.0, -1.57, 0.36], [-1.0, -0.62, 0.41], [1.0, -0.62, 0.41]]) { const m = 1 + puls * 0.13; circ(c, x, y, R); c.fillStyle = "#ffd84a"; c.fill(); c.lineWidth = 0.065; c.stroke(); circ(c, x, y, R * 0.78); c.fillStyle = "#3a4468"; c.fill(); c.lineWidth = 0.045; c.stroke(); circ(c, x, y, R * 0.36 * m * m); c.fillStyle = "#ff5d8f"; c.fill(); c.stroke(); circ(c, x - R * 0.12, y - R * 0.12, R * 0.1); c.fillStyle = "#fff"; c.fill(); }
      }),
      front: c => lokal(c, p, r, () => {
        c.save(); c.translate(-d * 0.14, 0.76); c.scale(d * Math.max(0.01, g), Math.max(0.01, g)); c.scale(0.92, 0.92); c.rotate(-0.17 + seite * 0.12 * e);
        gitarre(c, "ball", "#ffffff", "#c9d6ea", "#ffd84a", k, (0.35 + 0.65 * puls) * e, q => { q.fillStyle = INK; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; q.save(); q.translate(-0.2 + Math.cos(a) * 0.47, Math.sin(a) * 0.47); q.beginPath(); for (let j = 0; j < 5; j++) { const w = a + j / 5 * TAU; q[j ? "lineTo" : "moveTo"](Math.cos(w) * 0.16, Math.sin(w) * 0.16); } q.fill(); q.restore(); } });
        const wm = k * 7.5; plek(c, -0.22 + Math.cos(wm) * 0.1, Math.sin(wm) * 0.34, wm * 0.1, "#ff5d8f"); c.restore();
        schwarm(c, k, e, 0, [d * 0.95, 0.2], [[d * 1.4, -0.7], 0, [d * 0.8, -1.5], 0, [d * 1.3, -1.35], 0]); schwarm(c, k, e, 1, [-d * 1.0, 0.1], [0, [-d * 1.4, -0.7], 0, [-d * 0.8, -1.5], 0, [-d * 1.3, -1.35]]);
      }),
    };
  },
};
export const varianten = [A, B, C];
