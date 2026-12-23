// Seifenblase: schwebt entspannt hoch, dreht sich, Blase platzt, federnde Landung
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
/** Kopfmitte soll bei X / M über dem Boden liegen (Einheit r), auch gedreht und verkleinert */
const lage = (r, X, M, rot, s) => ({ dx: r * (X - s * Math.sin(rot)), dy: r * (-M + s * Math.cos(rot)) });
/** Seifenblase um 0/0: durchsichtig, schillernder Rand, wabbelt */
function blase(c, R, k, w = 0.03, voll = 1) {
  if (R < 0.02) return; const q = w * Math.sin(k * 7), sx = 1 + q, sy = 1 - q; c.save(); c.scale(R * sx, R * sy); const l = Math.min(0.055 / R, 0.24);
  const g = c.createRadialGradient(-0.1, -0.15, 0.45, 0, 0, 1); g.addColorStop(0, "rgba(190,240,255,.05)"); g.addColorStop(0.7, "rgba(150,225,255,.22)"); g.addColorStop(1, "rgba(255,170,240,.6)"); circ(c, 0, 0, 1); c.fillStyle = g; c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = l * 3.2; circ(c, 0, 0, 1); c.stroke(); c.strokeStyle = "#1c3f9c"; c.lineWidth = l * 1.1; circ(c, 0, 0, 1 + l * 0.2); c.stroke();
  if (voll) { c.lineCap = "round"; c.lineWidth = l * 1.7; const a = k * 0.9; for (const [f, o, n] of [["#ff7fd6", 0, 1.3], ["#ffe45c", 1.75, 0.8], ["#5df0d0", 3.0, 1.2], ["#a58bff", 4.6, 0.9]]) { c.strokeStyle = f; c.beginPath(); c.arc(0, 0, 0.93 - l * 0.5, a + o, a + o + n); c.stroke(); } }
  c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-0.56, -0.58, 0.25, 0.115, -0.8, 0, TAU); c.fill(); circ(c, -0.79, -0.23, 0.065); c.fill(); if (voll) { c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 0.07; c.beginPath(); c.arc(0, 0, 0.76, 0.35, 1.0); c.stroke(); } c.restore();
}
/** Blase legt sich von außen um den Kopf */
const huelle = (k, R) => R * (1 + 0.4 * (1 - auf(k / 0.32)));
const tropfen = (c, x, y, s, w, f) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); kleb(c, [[q => { q.moveTo(1.5, 0); q.quadraticCurveTo(0.3, 0.95, -0.4, 0.75); q.arc(-0.4, 0, 0.75, Math.PI / 2, -Math.PI / 2); q.quadraticCurveTo(0.3, -0.95, 1.5, 0); }, f]], 0.28); c.restore(); };
/** Platzen: Randstücke reißen auf, Tropfen fliegen und fallen */
function platz(c, x, y, R, u) {
  if (u <= 0 || u >= 1) return; const o = 1 - (1 - u) ** 3; c.save(); c.translate(x, y); c.lineCap = "round";
  if (u < 0.5) for (let i = 0; i < 9; i++) { const w = i / 9 * TAU + 0.2, h = 0.24 * (1 - u * 2), q = R * (1 + o * 0.2); for (const [l, f] of [[0.17, "#fff"], [0.07, ["#ff7fd6", "#5bc8ff", "#a58bff"][i % 3]]]) { c.strokeStyle = f; c.lineWidth = l * (1 - u * 1.6); c.beginPath(); c.arc(0, 0, q, w - h, w + h); c.stroke(); } }
  for (let i = 0; i < 10; i++) { const w = i / 10 * TAU + 0.35, q = R * (0.95 + (0.42 + 0.12 * (i % 3)) * o), px = cl(Math.cos(w) * q, -1.5 - x, 1.5 - x), py = Math.sin(w) * q + u * u * 0.6; tropfen(c, px, py, 0.105 * (1 - u * u), w, i % 3 ? "#8fe6ff" : "#ffb0ea"); } c.restore();
}
/** Fall und Federn: M = Höhe, st = Stauchung nach der Landung */
function fall(k, t0, t1, hoehe) { const u = cl((k - t0) / (t1 - t0)), q = k - t1; if (q <= 0) return { h: hoehe * (1 - u * u), st: -0.1 * u * (k > t0 ? 1 : 0) }; return { h: 0.24 * Math.max(0, Math.sin((q - 0.1) / 0.24 * Math.PI)) * (q > 0.1 && q < 0.34 ? 1 : 0), st: q < 0.1 ? 0.21 * Math.sin(q / 0.1 * Math.PI / 2 + 0.3) : q < 0.34 ? -0.06 : 0.13 * Math.exp(-(q - 0.34) * 12) * Math.cos((q - 0.34) * 22) }; }
const spritz = (c, u, n = 6) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, v = 0.55 + 0.3 * (i >> 1); blase0(c, s * (0.75 + v * u * 0.75), -0.1 - Math.sin(u * Math.PI) * 0.35 * v, 0.12 * (1 - u * u)); } };
const blase0 = (c, x, y, R) => { if (R < 0.05) return; c.save(); c.translate(x, y); kleb(c, [[q => q.arc(0, 0, R, 0, TAU), "#a8ecff"]], Math.min(0.05, R * 0.4)); c.fillStyle = "#fff"; circ(c, -R * 0.3, -R * 0.35, R * 0.3); c.fill(); c.restore(); };
// A ------------------------------------------------------------
const A = {
  idee: "Schwebt mit Schuh in der Blase, dreht Pirouette",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 1.42, s = 1 - 0.35 * bahn(k, [[0, 0], [0.3, 1], [T, 1], [T + 0.22, 0]]), hoch = bahn(k, [[0.24, 0], [0.95, 1]]), zu = bahn(k, [[0.6, 0], [1.22, 1]]) * TAU, f = k > T ? fall(k, T + 0.06, T + 0.24, 0.86) : { h: 0.86 * hoch + 0.05 * Math.sin(k * 5) * hoch, st: 0 };
    const rot = k < T ? d * (-0.2 * hoch + 0.13 * Math.sin(k * 4.2) * hoch) : -d * 0.2 * cl(1 - (k - T) / 0.24), co = Math.cos(zu), M = s + f.h, X = k < T ? 0.1 * Math.sin(k * 3.2) * hoch : 0, sy = 1 - f.st;
    const a = {
      ...lage(r, X, M - s * f.st, rot, s * sy), rot, sc: s, sx: (k < T ? Math.max(0.42, Math.abs(co)) : 1) * (1 + f.st * 0.7), sy, dir: co < 0 ? -d : d, feet: true, mood: "happy", blink: k > 0.35 && k < T - 0.05,
      back: c => boden(c, p, r, () => { if (k < T) { const q = hoch * 0.4; c.fillStyle = `rgba(10,18,48,${0.28 - q * 0.3})`; c.beginPath(); c.ellipse(0, 0.03, 1 - q * 0.6, 0.1, 0, 0, TAU); c.fill(); } }),
      front: c => fest(c, a, p, r, () => {
        const R = huelle(k, 1.12); if (k < T) { c.save(); c.globalAlpha = cl(k / 0.2); c.translate(X + d * 0.05, -M); blase(c, R, k); c.restore(); }
        [[-1.35, 0.3, 0.13], [1.3, 0.62, 0.17], [-1.2, 0.86, 0.1], [1.42, 0.12, 0.09]].forEach(([x, v, g]) => { const u = (k - 0.2 - v * 0.5) / 1.2; if (u > 0 && u < 1) blase0(c, x + Math.sin(k * 4 + v * 9) * 0.06, -0.15 - u * 2.1, g * cl(u * 5) * cl((1 - u) * 12)); });
        platz(c, X, -1.52, 1.1, (k - T) / 0.42); spritz(c, (k - T - 0.24) / 0.4);
      }),
    };
    return a;
  },
};
// B ------------------------------------------------------------
const B = {
  idee: "Schuh bleibt stehen, Purzelbaum in der Blase, zurück",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 1.5, s = 1 - 0.36 * bahn(k, [[0, 0], [0.3, 1], [T, 1], [T + 0.24, 0]]), hoch = bahn(k, [[0.22, 0], [0.72, 1]]), rot = d * TAU * bahn(k, [[0.42, 0], [1.46, 1]]);
    const f = k > T ? fall(k, T + 0.05, T + 0.24, 0.97) : { h: 0.97 * hoch + 0.04 * Math.sin(k * 6) * hoch, st: 0 }, M = s + f.h, sy = 1 - f.st, X = 0.12 * Math.sin(k * 4) * hoch * cl((T - k) * 8), wach = k > T;
    const a = {
      ...lage(r, X, M - s * f.st, rot, s * sy), rot, sc: s, sx: 1 + f.st * 0.7, sy, mood: "happy", blink: !wach && k > 0.3,
      back: c => boden(c, p, r, () => { // kleine Blasen quellen aus dem leeren Schuh
        for (let i = 0; i < 7; i++) { const u = (k - 0.35 - i * 0.14) / 0.8; if (u <= 0 || u >= 1 || k > T + 0.3) continue; const z = i % 2 ? 1 : -1; blase0(c, d * 0.2 + z * (0.3 + 1.1 * glatt(u)) * (0.8 + 0.05 * i), -0.4 - u * (0.9 + 0.12 * i), (0.09 + 0.02 * (i % 3)) * cl(u * 6) * cl((1 - u) * 8)); }
      }),
      front: c => fest(c, a, p, r, () => {
        if (k < T) { c.save(); c.globalAlpha = cl(k / 0.2); c.translate(X, -M); blase(c, huelle(k, 1.03), k, 0.035); c.restore(); // Drehschwung
          const v = Math.sin(cl((k - 0.5) / 0.9) * Math.PI) * 0.75; if (v > 0.05) for (const o of [0, Math.PI]) { c.strokeStyle = "#fff"; c.lineWidth = 0.075; c.beginPath(); const w = rot + o - Math.PI / 2; d > 0 ? c.arc(X, -M, 0.86, w - v, w) : c.arc(X, -M, 0.86, w, w + v); c.stroke(); } }
        platz(c, X, -1.63, 0.96, (k - T) / 0.4); spritz(c, (k - T - 0.24) / 0.4);
      }),
    };
    return a;
  },
};
// C ------------------------------------------------------------
const wolke = (ps, y0) => q => { ps.forEach(([x, y, R]) => { q.moveTo(x + R, y); q.arc(x, y, R, 0, TAU); }); void y0; };
/** Schaumberg: Bälle mit gemeinsamer Kontur */
function schaum(c, ps, f = "#fff", f2 = "#c9e6ff") {
  for (const [l, col] of [[LW * 3.2, "#fff"], [LW * 1.7, INK]]) { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); wolke(ps)(c); c.stroke(); }
  c.fillStyle = f2; c.beginPath(); wolke(ps)(c); c.fill(); c.fillStyle = f; for (const [x, y, R] of ps) { circ(c, x - R * 0.12, y - R * 0.16, R * 0.8); c.fill(); }
  c.strokeStyle = "#9cc8f2"; c.lineWidth = 0.04; for (const [x, y, R] of ps) if (R > 0.2) { c.beginPath(); c.arc(x, y, R * 0.55, 0.3, 1.4); c.stroke(); }
}
function ente(c, w) {
  c.save(); c.rotate(w); kleb(c, [[q => { q.moveTo(-0.32, -0.16); q.quadraticCurveTo(-0.3, 0.2, 0, 0.2); q.quadraticCurveTo(0.32, 0.2, 0.28, -0.1); q.quadraticCurveTo(0, 0.02, -0.32, -0.16); }, "#ffd62e"], [q => q.ellipse(0.38, -0.23, 0.13, 0.07, 0.1, 0, TAU), "#ff8a1f"], [q => q.arc(0.16, -0.24, 0.19, 0, TAU), "#ffd62e"]], 0.055);
  c.fillStyle = "#ffd62e"; c.beginPath(); c.ellipse(0.12, -0.05, 0.13, 0.08, 0, 0, TAU); c.fill(); c.fillStyle = INK; circ(c, 0.22, -0.28, 0.05); c.fill(); c.fillStyle = "#fff"; circ(c, 0.205, -0.3, 0.02); c.fill(); c.restore();
}
const C = {
  idee: "Liegt in der Blase, plumpst weich in den Schaumberg",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 1.36, s = 1 - 0.35 * bahn(k, [[0, 0], [0.3, 1], [T, 1], [T + 0.24, 0]]), hoch = bahn(k, [[0.22, 0], [0.78, 1]]), rot = -d * (k < T ? 1.15 * hoch + 0.3 * Math.sin(k * 4.5) * hoch : 1.3 * cl(1 - (k - T) / 0.22) ** 0.7);
    const f = k > T ? fall(k, T + 0.06, T + 0.26, 0.95) : { h: 0.95 * hoch, st: 0 }, M = s + f.h, sy = 1 - f.st, L = k - T - 0.26, plumps = L > 0 ? Math.exp(-L * 6) * Math.cos(L * 20) : 0, da = auf(k / 0.35) * cl((2.18 - k) * 6), nass = L > 0 ? auf(L / 0.2) * cl((2.18 - k) * 8) : 0, X = d * 0.1 * Math.sin(k * 3.5) * hoch * cl((T - k) * 9);
    const berg = (hz, y) => hz.map(([x, h, R]) => [x * (1 + 0.1 * plumps), y - h * (1 - 0.7 * plumps * (1 - Math.abs(x) / 1.7)), R]), wuchs = c => { c.scale(0.6 + 0.4 * da, Math.max(0.01, da)); c.globalAlpha = cl((2.17 - k) * 8); };
    const a = {
      ...lage(r, X, M - s * f.st, rot, s * sy), rot, sc: s, sx: 1 + f.st * 0.7, sy, mood: "happy", blink: k > 0.32 && k < T,
      back: c => boden(c, p, r, () => { wuchs(c); schaum(c, berg([[-1.2, 0.2, 0.3], [-0.72, 0.36, 0.4], [0, 0.4, 0.45], [0.7, 0.36, 0.42], [1.2, 0.2, 0.3]], 0), "#e4f3ff", "#a9d2f7"); }),
      face: c => boden(c, p, r, () => { if (nass > 0.02) { c.translate(-d * 0.2, -1.93); c.rotate(-d * 0.14); c.scale(nass, nass); schaum(c, [[-0.34, 0.04, 0.2], [0.34, 0.05, 0.19], [0, -0.06, 0.29], [0.05, -0.3, 0.15]]); } }),
      front: c => fest(c, a, p, r, () => {
        if (k < T) { c.save(); c.translate(X, -M); c.globalAlpha = cl(k / 0.2); blase(c, huelle(k, 1.07), k, 0.035); c.restore(); }
        c.save(); wuchs(c); schaum(c, berg([[-1.3, 0.1, 0.22], [-0.86, 0.16, 0.3], [0.92, 0.16, 0.29], [1.32, 0.1, 0.2], [-0.32, 0.08, 0.3], [0.3, 0.1, 0.31]], 0.02)); c.restore();
        const sp = L > 0 ? Math.abs(Math.sin(cl(L / 0.42) * Math.PI)) * 0.75 : 0; c.save(); c.translate(-d * 1.12, -0.44 * da - sp - 0.03 * Math.sin(k * 6)); c.scale(d * Math.max(0.01, da), Math.max(0.01, da)); ente(c, L > 0 ? -cl(L / 0.42) * TAU * (sp > 0 ? 1 : 0) : Math.sin(k * 6) * 0.1); c.restore();
        platz(c, X, -1.58, 1.0, (k - T) / 0.4);
        if (L > 0) for (let i = 0; i < 6; i++) { const u = cl(L / 0.5), z = i % 2 ? 1 : -1, j = i >> 1, x = z * (0.72 + 0.2 * j + (0.25 + 0.12 * j) * u), y = -0.3 - 4 * (0.85 - 0.25 * j) * u * (1 - u); if (u < 0.9) schaum(c, [[x, y, (0.15 - 0.02 * j) * (1 - u ** 3) + 0.001]]); }
      }),
    };
    return a;
  },
};
export const varianten = [A, B, C];
