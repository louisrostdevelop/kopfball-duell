// Verbeugung: Vorhang auf, Scheinwerfer, tiefe Verbeugung, Rosen fliegen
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
const ROT = "#e8283f", TIEF = "#a3122f", HELL = "#ff6a6f", GOLD = "#ffc93a";
/** Bühne klappt wie im Klappbuch aus dem Boden hoch, am Ende wird sie kleiner und blendet aus */
const klapp = k => k < 1 ? Math.max(0.001, auf(k / 0.3)) : 1 - 0.12 * glatt((k - 1.98) / 0.18);
const buehne = (c, k) => { const s = klapp(k); c.scale(0.75 + 0.25 * Math.min(1, s), s); c.globalAlpha = cl(s * 5) * (1 - glatt((k - 1.98) / 0.17)); };
/** Vorhangbahn von xo (außen) bis xi (innen): Falten stauchen sich beim Öffnen, raff = in der Mitte eingeschnürt */
function bahnTuch(c, xo, xi, yT, yB, n, raff, schwung, nurRand) {
  const N = 9, w = xi - xo, X = (u, v) => xo + w * u * (1 - raff * Math.exp(-((v - 0.6) ** 2) / 0.022)) + schwung * v * v * u, Y = (v, u) => yT + (yB - yT) * v - (v === 1 ? 0.05 * Math.abs(Math.sin(u * n * Math.PI)) : 0);
  const kante = (u, ab) => { for (let j = 0; j <= N; j++) { const v = ab ? j / N : 1 - j / N; c.lineTo(X(u, v), yT + (yB - yT) * v); } };
  const form = () => { c.beginPath(); c.moveTo(xo, yT); kante(0, true); for (let i = 1; i <= n * 4; i++) { const u = i / (n * 4); c.lineTo(X(u, 1), Y(1, u) + (i % 4 ? 0.04 : 0)); } kante(1, false); c.closePath(); };
  form(); if (nurRand) { c.lineJoin = "round"; c.strokeStyle = "#fff"; c.lineWidth = LW * 3.2; c.stroke(); return; } c.fillStyle = ROT; c.fill(); c.save(); c.clip();
  for (let i = 0; i < n; i++) for (const [a, b, f] of [[0.62, 1, TIEF], [0.14, 0.32, HELL]]) { c.beginPath(); kante((i + a) / n, true); kante((i + b) / n, false); c.closePath(); c.fillStyle = f; c.fill(); }
  c.strokeStyle = GOLD; c.lineWidth = 0.1; c.beginPath(); c.moveTo(X(0, 0.92), yT + (yB - yT) * 0.92); c.lineTo(X(1, 0.92), yT + (yB - yT) * 0.92); c.stroke(); c.restore();
  form(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
  if (raff > 0.25) { const y = yT + (yB - yT) * 0.6, a = X(0, 0.6), b = X(1, 0.6); kleb(c, [[q => q.roundRect(Math.min(a, b) - 0.03, y - 0.055, Math.abs(b - a) + 0.06, 0.13, 0.05), GOLD]], 0.05); }
}
/** Rose mit Stiel, Blüte im Ursprung */
function rose(c, s, w, f = "#ff3355") {
  if (s < 0.02) return; c.save(); c.rotate(w); c.scale(s, s);
  for (const [l, g] of [[0.62, "#fff"], [0.38, INK], [0.17, "#35b54a"]]) { c.strokeStyle = g; c.lineWidth = l; c.beginPath(); c.moveTo(0, 0.5); c.quadraticCurveTo(0.2, 1.5, 0, 2.5); c.stroke(); }
  kleb(c, [[q => { q.moveTo(0.1, 1.6); q.quadraticCurveTo(0.5, 0.85, 1.15, 1.05); q.quadraticCurveTo(0.9, 1.7, 0.1, 1.6); }, "#4fd05e"]], 0.2);
  kleb(c, [[q => { q.moveTo(-0.95, -0.25); q.bezierCurveTo(-1, -1.05, -0.35, -1.15, 0, -0.9); q.bezierCurveTo(0.35, -1.15, 1, -1.05, 0.95, -0.25); q.bezierCurveTo(1, 0.6, 0.45, 0.95, 0, 0.95); q.bezierCurveTo(-0.45, 0.95, -1, 0.6, -0.95, -0.25); }, f]], 0.22);
  c.strokeStyle = INK; c.lineWidth = 0.16; c.beginPath(); c.moveTo(-0.9, -0.2); c.quadraticCurveTo(-0.2, 0.75, 0.55, -0.1); c.moveTo(0.9, -0.2); c.quadraticCurveTo(0.6, 0.3, 0.2, 0.33); c.stroke();
  c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-0.42, -0.6, 0.24, 0.13, -0.5, 0, TAU); c.fill(); c.restore();
}
/** Rose fliegt im Bogen von x0/y0 nach x1/y1 und bleibt liegen */
function wurf(c, k, t0, x0, y0, x1, y1, h, s, w1, f, dreh = 9) {
  const u = (k - t0) / 0.5; if (u <= 0) return; const v = cl(u), hop = u > 1 ? Math.sin(cl((u - 1) * 2.4) * Math.PI) * 0.12 : 0;
  c.save(); c.translate(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - 4 * h * v * (1 - v) - hop); rose(c, s * cl(u * 6), w1 - (1 - v) * dreh, f); c.restore();
}
/** Lichtkegel als Fläche, oben schmal */
function kegel(c, x0, y0, b0, x1, b1, a) {
  const g = c.createLinearGradient(0, y0, 0, 0); g.addColorStop(0, `rgba(255,246,190,${a})`); g.addColorStop(1, `rgba(255,236,150,${a * 0.55})`); c.fillStyle = g;
  c.beginPath(); c.moveTo(x0 - b0, y0); c.lineTo(x0 + b0, y0); c.lineTo(x1 + b1, -0.12); c.ellipse(x1, -0.12, b1, 0.12, 0, 0, Math.PI); c.closePath(); c.fill();
}
// A ------------------------------------------------------------
const A = {
  idee: "Theaterbühne, Vorhang zieht zur Seite, Rosen",
  fx(c0, p, r, k, e) {
    const d = p.dir, auf1 = bahn(k, [[0.4, 0], [0.82, 1]]), bow = bahn(k, [[0.86, 0], [1.0, -0.14], [1.24, 1], [1.5, 1], [1.74, 0]]), licht = cl((k - 0.5) * 5) * cl((2.02 - k) * 8), freu = Math.sin(cl((k - 1.74) / 0.22) * Math.PI);
    const a = {
      sc: 1 - 0.27 * e, rot: d * 0.85 * bow * e, dx: -d * 0.36 * r * Math.max(0, bow) * e, dy: -(freu * 0.1 + 0.73 * (1 - Math.cos(0.85 * bow))) * r, sy: 1 - 0.07 * Math.max(0, bow), mood: "happy", blink: bow > 0.45,
      back: c => boden(c, p, r, () => {
        buehne(c, k); kleb(c, [[q => q.roundRect(-1.42, -2.42, 2.84, 2.42, 0.08), "#2a1d6b"]]);
        c.save(); c.beginPath(); c.rect(-1.38, -2.38, 2.76, 2.36); c.clip(); c.fillStyle = "#37288a"; for (let i = -2; i <= 2; i++) c.fillRect(i * 0.56 - 0.14, -2.4, 0.28, 2.1);
        c.fillStyle = "#d98a45"; c.fillRect(-1.42, -0.34, 2.84, 0.36); c.fillStyle = "#b4652c"; c.fillRect(-1.42, -0.1, 2.84, 0.12); c.fillStyle = INK; c.fillRect(-1.42, -0.37, 2.84, 0.06);
        if (licht > 0) { c.globalAlpha *= licht; c.fillStyle = "#fff0a8"; c.beginPath(); c.ellipse(0, -0.17, 1.02, 0.13, 0, 0, TAU); c.fill(); kegel(c, -d * 0.5, -2.4, 0.18, 0, 1.02, 0.85); } c.restore();
      }),
      front: c => fest(c, a, p, r, () => {
        c.save(); buehne(c, k); if (licht > 0) { c.save(); c.globalAlpha *= licht * 0.22; kegel(c, -d * 0.5, -2.3, 0.18, 0, 1.02, 1); c.restore(); }
        const inn = -0.05 + 1.12 * auf1, sw = Math.sin(k * 9) * 0.05 * (1 - Math.abs(auf1 * 2 - 1)) + 0.1 * Math.sin(auf1 * Math.PI), rf = 0.45 * glatt((k - 0.72) / 0.16);
        for (const rand of [true, false]) for (const s of [-1, 1]) bahnTuch(c, s * 1.5, s * inn, -2.3, -0.01, 4, rf, -s * sw, rand);
        // Blende oben: Bögen mit Goldrand
        const bl = q => { q.moveTo(-1.54, -2.56); q.lineTo(1.54, -2.56); q.lineTo(1.54, -2.24); for (let i = 4; i >= 0; i--) { const x = -1.54 + i * 0.616; q.quadraticCurveTo(x + 0.308, -1.98, x, -2.24); } q.closePath(); };
        kleb(c, [[bl, ROT]]); c.save(); c.beginPath(); bl(c); c.clip(); c.strokeStyle = GOLD; c.lineWidth = 0.17; c.beginPath(); c.moveTo(1.54, -2.24); for (let i = 4; i >= 0; i--) { const x = -1.54 + i * 0.616; c.quadraticCurveTo(x + 0.308, -1.98, x, -2.24); } c.stroke(); c.fillStyle = HELL; c.fillRect(-1.5, -2.5, 3, 0.06); c.restore();
        c.beginPath(); bl(c); c.lineWidth = LW; c.strokeStyle = INK; c.stroke(); c.restore();
        c.globalAlpha = cl((2.18 - k) * 7);
        wurf(c, k, 1.02, -1.5, -0.7, -0.98, -0.16, 0.85, 0.15, -1.9, "#ff8fb8"); wurf(c, k, 1.12, 1.5, -0.8, 0.98, -0.14, 0.95, 0.16, 1.8, "#ff3355", -9);
        wurf(c, k, 1.24, -1.45, -1.0, -0.42, -0.03, 0.8, 0.15, 1.5, "#ff3355", -8); wurf(c, k, 1.34, 1.45, -1.0, 0.5, 0, 0.75, 0.15, -1.4, "#ffd23f");
      }),
    };
    return a;
  },
};
// B ------------------------------------------------------------
const MR = i => Math.PI + i / 7 * Math.PI, MX = w => Math.cos(w) * 1.38, MY = w => -0.42 + Math.sin(w) * 1.92;
function muschelRand(q) { q.moveTo(-1.38, 0); q.lineTo(MX(MR(0)), MY(MR(0))); for (let i = 0; i < 7; i++) { const m = MR(i + 0.5), b = MR(i + 1); q.quadraticCurveTo(Math.cos(m) * 1.66, -0.42 + Math.sin(m) * 2.4, MX(b), MY(b)); } q.lineTo(1.38, 0); q.closePath(); }
const B = {
  idee: "Muschelbühne, Vorhang rafft sich hoch, Rosenstrauß",
  fx(c0, p, r, k, e) {
    const d = p.dir, h = bahn(k, [[0.38, 0], [0.86, 1]]), b1 = bahn(k, [[0.86, 0], [1.06, 1], [1.2, 1], [1.36, 0]]), b2 = bahn(k, [[1.34, 0], [1.54, 1], [1.72, 1], [1.88, 0]]), licht = cl((k - 0.55) * 5) * cl((2.02 - k) * 8), da = k > 1.5 ? 1 : 0;
    const lampen = cl((k - 0.4) * 4) * cl((2.05 - k) * 6);
    const a = {
      sc: 1 - 0.28 * e, rot: d * (0.72 * b2 - 0.66 * b1) * e, dy: -r * 0.72 * (1 - Math.cos(0.72 * b2 - 0.66 * b1)), dx: d * r * (0.28 * b1 - 0.32 * b2) * e, sy: 1 - 0.07 * Math.max(b1, b2), mood: "happy", blink: Math.max(b1, b2) > 0.45, dir: b1 > 0.3 ? -d : d,
      back: c => boden(c, p, r, () => {
        buehne(c, k); kleb(c, [[muschelRand, "#ffd9a0"]]); c.save(); c.beginPath(); muschelRand(c); c.clip();
        for (let i = 0; i < 7; i++) { const w0 = MR(i), w1 = MR(i + 1); c.beginPath(); c.moveTo(0, 0.1); c.lineTo(Math.cos(w0) * 3, -0.42 + Math.sin(w0) * 3.6); c.lineTo(Math.cos(w1) * 3, -0.42 + Math.sin(w1) * 3.6); c.closePath(); c.fillStyle = i % 2 ? "#ff9d6b" : "#ffc07a"; c.fill(); c.strokeStyle = "#d9633f"; c.lineWidth = 0.05; c.stroke(); }
        const g = c.createRadialGradient(0, -0.6, 0.3, 0, -0.6, 2); g.addColorStop(0, `rgba(255,250,200,${0.95 * licht})`); g.addColorStop(0.55, `rgba(255,240,170,${0.45 * licht})`); g.addColorStop(1, "rgba(255,230,140,0)"); c.fillStyle = g; c.fillRect(-2, -3, 4, 3); c.restore();
      }),
      front: c => fest(c, a, p, r, () => {
        c.save(); buehne(c, k);
        // Raffvorhang: fünf Bahnen, Säume als Bögen, Stoff staut sich oben
        c.save(); c.beginPath(); muschelRand(c); c.clip(); const yb = -0.16 - 1.7 * h, n = 4, B0 = 2.9 / n, lagen = 5;
        const saum = (y, tief, f) => { for (let i = 0; i < n; i++) { const x = -1.45 + i * B0, t1 = tief + 0.03 * Math.sin(k * 8 + i * 1.7); c.beginPath(); c.moveTo(x, -2.7); c.lineTo(x, y); c.quadraticCurveTo(x + B0 / 2, y + t1 * 2, x + B0, y); c.lineTo(x + B0, -2.7); c.closePath(); c.fillStyle = f; c.fill(); if (f === GOLD) { c.strokeStyle = INK; c.lineWidth = LW * 1.6; c.stroke(); c.fill(); } } };
        const T0 = 0.06 + 0.24 * h; saum(yb, T0, GOLD); saum(yb - 0.12, T0, ROT); c.save(); c.beginPath(); for (let i = 0; i < n; i++) { const x = -1.45 + i * B0; c.moveTo(x, -2.7); c.lineTo(x, yb - 0.12); c.quadraticCurveTo(x + B0 / 2, yb - 0.12 + T0 * 2, x + B0, yb - 0.12); c.lineTo(x + B0, -2.7); } c.clip();
        // zu: senkrechte Falten; gerafft: Bögen
        c.globalAlpha *= 1 - 0.8 * h; for (let i = 0; i < n * 3; i++) { const x = -1.45 + (i + 0.55) * B0 / 3; c.fillStyle = TIEF; c.fillRect(x, -2.7, 0.1, 2.8); c.fillStyle = HELL; c.fillRect(x - 0.1, -2.7, 0.045, 2.8); }
        c.globalAlpha = h * (1 - glatt((k - 1.98) / 0.17)); for (let L = 1; L < lagen; L++) for (let i = 0; i < n; i++) { const x = -1.45 + i * B0, y = -2.62 + (yb + 2.5) * L / lagen; for (const [f, o, l] of [[TIEF, 0, 0.075], [HELL, 0.085, 0.04]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(x + 0.04, y + o); c.quadraticCurveTo(x + B0 / 2, y + T0 * 2 + o, x + B0 - 0.04, y + o); c.stroke(); } }
        c.restore(); c.strokeStyle = TIEF; c.lineWidth = 0.05; for (let i = 1; i < n; i++) { c.beginPath(); c.moveTo(-1.45 + i * B0, -2.7); c.lineTo(-1.45 + i * B0, yb); c.stroke(); }
        c.restore(); c.beginPath(); muschelRand(c); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
        for (let i = 1; i < n; i++) kleb(c, [[q => q.arc(-1.45 + i * B0, yb + 0.05, 0.075, 0, TAU), GOLD]], 0.045);
        // Rampe mit Lampen
        kleb(c, [[q => q.roundRect(-1.5, -0.13, 3, 0.22, 0.09), "#7a3fd0"]]);
        for (let i = 0; i < 6; i++) { const x = -1.2 + i * 0.48; c.beginPath(); c.arc(x, -0.1, 0.12, Math.PI, 0); c.closePath(); c.fillStyle = lampen > (i + 1) / 7 ? "#fff3a6" : "#c79bff"; c.fill(); c.lineWidth = 0.05; c.strokeStyle = INK; c.stroke(); } c.restore();
        // Strauß
        c.globalAlpha = cl((2.18 - k) * 7); const u = cl((k - 1.02) / 0.5), hop = Math.sin(cl((k - 1.52) / 0.22) * Math.PI) * 0.14; if (u > 0) { c.save(); c.translate(-d * (1.45 - 0.35 * u), -0.95 + 0.42 * u - 4 * 0.75 * u * (1 - u) - hop); c.rotate(-d * (0.28 - (1 - u) * 5)); c.scale(cl(u * 5), cl(u * 5)); strauss(c); c.restore(); }
        if (da) for (let i = 0; i < 7; i++) { const q = cl((k - 1.52) / 0.55), w = -Math.PI * (0.1 + 0.8 * i / 6), x = cl(-d * 1.05 + Math.cos(w) * 0.7 * q, -1.5, 1.5), y = -0.55 + Math.sin(w) * 1.0 * q + 0.9 * q * q; c.save(); c.translate(x, y); c.rotate(i + q * 5); c.globalAlpha = 1 - q ** 3; kleb(c, [[f => f.ellipse(0, 0, 0.1, 0.06, 0, 0, TAU), i % 2 ? "#ff8fb8" : "#ff3355"]], 0.035); c.restore(); }
      }),
    };
    return a;
  },
};
function strauss(c) {
  c.save(); c.scale(0.92, 0.92); kleb(c, [[q => { q.moveTo(-0.34, -0.08); q.lineTo(0.34, -0.08); q.lineTo(0.12, 0.5); q.lineTo(-0.12, 0.5); q.closePath(); }, "#5ad0ff"]], 0.06);
  c.fillStyle = "#c2efff"; c.beginPath(); c.moveTo(-0.24, -0.03); c.lineTo(-0.08, -0.03); c.lineTo(-0.04, 0.42); c.closePath(); c.fill();
  for (const [x, y, f] of [[-0.24, -0.12, "#ff8fb8"], [0.24, -0.12, "#ff8fb8"], [0, -0.32, "#ff3355"], [0, -0.06, "#ff3355"]]) { c.save(); c.translate(x, y); blueteR(c, 0.18, f); c.restore(); }
  kleb(c, [[q => q.roundRect(-0.17, 0.2, 0.34, 0.1, 0.04), GOLD]], 0.045); c.restore();
}
function blueteR(c, s, f) { c.save(); c.scale(s, s); kleb(c, [[q => q.arc(0, 0, 1, 0, TAU), f]], 0.27); c.strokeStyle = INK; c.lineWidth = 0.17; c.beginPath(); c.moveTo(-0.62, -0.1); c.quadraticCurveTo(0, 0.75, 0.6, 0); c.quadraticCurveTo(0.2, -0.65, -0.2, -0.15); c.stroke(); c.restore(); }
// C ------------------------------------------------------------
const C = {
  idee: "Kasperletheater: guckt heraus, Rosen auf die Brüstung",
  fx(c0, p, r, k, e) {
    const d = p.dir, auf1 = bahn(k, [[0.38, 0], [0.68, 1]]), da = auf((k - 0.6) / 0.3), bow = bahn(k, [[0.98, 0], [1.08, -0.15], [1.28, 1], [1.5, 1], [1.7, 0]]), hoch = cl(k * 6) * cl((2.16 - k) * 6), licht = cl((k - 0.55) * 5) * cl((2.02 - k) * 8), freu = Math.sin(cl((k - 1.72) / 0.24) * Math.PI);
    const a = {
      sc: 1 - 0.24 * e, sy: k < 1 ? 1 - 0.35 * glatt(k / 0.3) * (1 - Math.max(0, da)) : 1 - 0.05 * bow, dy: -r * (0.42 * hoch + 0.1 * freu), rot: d * 0.55 * bow, dx: -d * r * 0.24 * bow, mood: "happy", blink: bow > 0.45,
      back: c => boden(c, p, r, () => {
        buehne(c, k); kleb(c, [[q => q.rect(-1.24, -2.1, 2.48, 2.1), "#234fae"]]); c.fillStyle = "#3f7be0"; for (const [x, y, s] of [[-0.85, -1.75, 0.1], [0.8, -1.5, 0.08], [0.2, -1.95, 0.07], [-0.5, -1.1, 0.07]]) { circ(c, x, y, s); c.fill(); }
        if (licht > 0) { c.globalAlpha *= licht; circ(c, 0, -1.22, 0.98); c.save(); c.clip(); c.fillStyle = "#ffe98a"; c.fillRect(-2, -3, 4, 3); c.fillStyle = "#fff7cf"; circ(c, 0, -1.22, 0.78); c.fill(); c.restore(); }
      }),
      front: c => fest(c, a, p, r, () => {
        c.save(); buehne(c, k); const sw = 0.1 * Math.sin(auf1 * Math.PI);
        for (const rand of [true, false]) for (const s of [-1, 1]) bahnTuch(c, s * 1.16, s * (-0.05 + 0.89 * auf1), -2.08, -0.5, 3, 0.4 * glatt((k - 0.6) / 0.14), -s * sw, rand);
        // Pfosten, Brüstung mit Stern, spitzes Streifendach
        const brett = q => q.rect(-1.3, -0.54, 2.6, 0.54); kleb(c, [[q => q.rect(-1.36, -2.1, 0.2, 1.7), "#ffe9b8"], [q => q.rect(1.16, -2.1, 0.2, 1.7), "#ffe9b8"], [brett, "#2fb8a6"]]);
        c.save(); c.beginPath(); brett(c); c.clip(); c.fillStyle = "#5fe0cb"; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-1.3 + i * 0.74, -0.54); c.lineTo(-0.95 + i * 0.74, -0.54); c.lineTo(-1.1 + i * 0.74, 0); c.lineTo(-1.45 + i * 0.74, 0); c.fill(); } c.restore(); c.beginPath(); brett(c); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
        kleb(c, [[stern(0, -0.25, 0.2), GOLD]], 0.05); kleb(c, [[q => q.roundRect(-1.46, -0.64, 2.92, 0.17, 0.07), "#ffe9b8"]], 0.06);
        const dach = q => { q.moveTo(0, -2.72); q.quadraticCurveTo(0.7, -2.36, 1.52, -2.16); for (let i = 5; i > 0; i--) { const x = -1.52 + i * 0.608; q.quadraticCurveTo(x - 0.1, -1.87, x - 0.304, -1.87); q.quadraticCurveTo(x - 0.508, -1.87, x - 0.608, -2.16); } q.quadraticCurveTo(-0.7, -2.36, 0, -2.72); };
        kleb(c, [[dach, ROT]]); c.save(); c.beginPath(); dach(c); c.clip(); c.fillStyle = "#fff4dc"; for (const i of [-1, 1]) { c.beginPath(); c.moveTo(0, -2.75); c.lineTo(i * 0.304, -2.16); c.lineTo(i * 0.304, -1.8); c.lineTo(i * 0.912, -1.8); c.lineTo(i * 0.912, -2.16); c.closePath(); c.fill(); } c.strokeStyle = INK; c.lineWidth = 0.045; c.beginPath(); c.moveTo(-1.52, -2.16); c.lineTo(1.52, -2.16); c.stroke(); c.restore(); c.beginPath(); dach(c); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
        kleb(c, [[q => q.arc(0, -2.74, 0.11, 0, TAU), GOLD]], 0.055); c.restore();
        c.globalAlpha = cl((2.14 - k) * 8);
        wurf(c, k, 1.02, -1.5, -0.2, -0.88, -0.72, 1.0, 0.145, -1.45, "#ff3355"); wurf(c, k, 1.16, 1.5, -0.2, 0.9, -0.72, 1.1, 0.145, 1.45, "#ff8fb8", -9);
        wurf(c, k, 1.3, 1.5, -0.3, d * 0.2 + 0.1, -0.7, 0.9, 0.14, 1.75, "#ff3355", -9);
      }),
    };
    return a;
  },
};
const stern = (x, y, s) => q => { for (let i = 0; i < 10; i++) { const w = i * TAU / 10, h = i % 2 ? s * 0.5 : s; q[i ? "lineTo" : "moveTo"](x + Math.sin(w) * h, y - Math.cos(w) * h); } q.closePath(); };
export const varianten = [A, B, C];
