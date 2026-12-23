// Idee: grübelt, dann ploppt die Glühbirne auf, strahlt, und er freut sich
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, huegel = u => Math.sin(cl(u) * Math.PI);
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => { if (k <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (k < ps[i][0]) { const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a)); } return ps[ps.length - 1][1]; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.2; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
/** Zeichenraum: Einheit r, Mitte = Kopfmitte in Ruhe, Boden y = 1; o = Verschiebung, die front schon bekommen hat */
const raum = (c, p, r, fn, o) => { c.save(); if (o) c.translate(-(o.dx || 0), -(o.dy || 0)); c.translate(p.x, p.y); c.scale(r, r); fn(c); c.restore(); };
const zack = (n, inn) => q => { for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, d = i % 2 ? inn : 1; q[i ? "lineTo" : "moveTo"](Math.sin(a) * d, -Math.cos(a) * d); } q.closePath(); };
/** Stern (n = 5) oder Funkeln (n = 4), Größe s, mit Aufkleberrand */
const stern = (c, x, y, s, f, w = 0, n = 5) => { if (s < 0.05) return; c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); kleb(c, [[zack(n, n === 4 ? 0.42 : 0.5), f]], n === 4 ? 0.2 : 0.3); c.restore(); };
/** Verlauf, der genau am Rand der erlaubten Fläche (Ellipse um 0/-0.3) ausläuft; fn zeichnet den Pfad */
function licht(c, x, y, a, f, fn) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(0, -0.3); c.scale(1.6, 1.3); const X = x / 1.6, Y = cl((y + 0.3) / 1.3, -0.6, 0.6), g = c.createRadialGradient(X, Y, 0.05, 0, 0, 1);
  g.addColorStop(0, `rgba(${f},1)`); g.addColorStop(0.35, `rgba(${f},.8)`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.beginPath(); fn(X, Y); c.fill(); c.restore();
}
/** Strahlenkranz um x/y */
const strahlen = (c, x, y, n, w, a, f) => licht(c, x, y, a, f, (X, Y) => { for (let i = 0; i < n; i++) { const m = w + i / n * TAU, h = Math.PI / n * 0.5; c.moveTo(X, Y); c.lineTo(X + Math.cos(m - h) * 3, Y + Math.sin(m - h) * 3); c.lineTo(X + Math.cos(m + h) * 3, Y + Math.sin(m + h) * 3); c.closePath(); } });
const mix = (a, b, u) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, "0")).join("");
const glas = q => { q.moveTo(-0.19, -0.3); q.bezierCurveTo(-0.2, -0.46, -0.43, -0.5, -0.43, -0.78); q.arc(0, -0.78, 0.43, Math.PI, 0); q.bezierCurveTo(0.43, -0.5, 0.2, -0.46, 0.19, -0.3); q.closePath(); };
/** Glühbirne: Kontakt unten bei 0/0, Höhe 1.2; an = Helligkeit 0..1, lach = Glühdraht wird zum Lächeln */
function birne(c, an, lw = LW) {
  kleb(c, [[q => q.roundRect(-0.09, -0.1, 0.18, 0.12, 0.05), INK], [q => q.roundRect(-0.19, -0.31, 0.38, 0.24, 0.06), "#aeb9d6"], [glas, mix("#c4d6ea", "#ffe03a", an)]], lw);
  c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = 0.045; c.beginPath(); c.moveTo(-0.17, -0.17); c.lineTo(0.17, -0.22); c.stroke(); c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(-0.14, -0.285, 0.1, 0.05);
  c.save(); c.beginPath(); glas(c); c.clip(); if (an > 0.01) { const g = c.createRadialGradient(0, -0.76, 0.03, 0, -0.76, 0.46); g.addColorStop(0, `rgba(255,255,255,${an})`); g.addColorStop(0.4, `rgba(255,250,190,${an * 0.8})`); g.addColorStop(1, "rgba(255,190,0,0)"); c.fillStyle = g; c.fillRect(-0.5, -1.3, 1, 1); } c.restore();
  c.strokeStyle = mix("#6b7a99", "#ff8a00", an); c.lineWidth = 0.05; c.lineJoin = "round"; c.beginPath(); c.moveTo(-0.08, -0.33); c.lineTo(-0.16, -0.68); c.lineTo(-0.07, -0.58); c.lineTo(0, -0.72); c.lineTo(0.07, -0.58); c.lineTo(0.16, -0.68); c.lineTo(0.08, -0.33); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 0.065; c.beginPath(); c.arc(0, -0.78, 0.32, Math.PI * 1.08, Math.PI * 1.38); c.stroke(); c.beginPath(); c.arc(0, -0.78, 0.32, Math.PI * 1.5, Math.PI * 1.52); c.stroke();
  c.beginPath(); glas(c); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
}
/** kurze dicke Leuchtstriche um x/y, von Ri bis Ra, nur wo Platz ist */
function striche(c, x, y, Ri, Ra, winkel, q, f = "#ffe14a") { if (q <= 0) return; c.lineCap = "round"; for (const [s, l] of [["#fff", 0.24], [INK, 0.17], [f, 0.09]]) { c.strokeStyle = s; c.lineWidth = l * Math.min(1, q * 2); c.beginPath(); winkel.forEach((a, i) => { const m = Ri + (Ra - Ri) * (i % 2 ? 0.75 : 1) * q; c.moveTo(x + Math.cos(a) * Ri, y + Math.sin(a) * Ri); c.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m); }); c.stroke(); } }
/** Leuchten in der erlaubten Fläche */
const schein = (c, x, y, a) => licht(c, x, y, a * 0.75, "255,228,90", () => c.arc(0, 0, 1, 0, TAU));
// A ------------------------------------------------------------
const A = {
  idee: "Drei Grübelpunkte, plopp, Birne steckt im Kopf und geht an",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 0.95, tr = k - T, an = tr > 0 ? cl(tr / 0.06) : 0, plop = auf((k - 0.74) / 0.22) * cl((2.2 - k) * 5), gr = cl((k - 0.1) * 5) * cl((0.74 - k) * 9), stau = huegel((k - 0.66) / 0.14), hops = tr > 0.05 ? Math.abs(Math.sin((tr - 0.05) * 7.2)) * cl((2.05 - k) * 4) : 0;
    const sc = 1 - 0.27 * e, dy = -0.1 * hops, o = { dx: Math.sin(k * 6) * 0.05 * gr * r, dy: dy * r }, ob = 1 - 2 * sc + dy;
    return {
      ...o, sc, sy: 1 - 0.14 * stau + 0.04 * hops, sx: 1 + 0.1 * stau, feet: true, rot: d * (0.13 * gr * Math.sin(k * 6 + 0.6)), mood: tr > 0 ? "happy" : gr > 0.1 ? "angry" : "", dir: gr > 0.5 && Math.sin(k * 6) < -0.5 ? -d : d,
      back: c => raum(c, p, r, () => { schein(c, 0, -0.9, 0.95 * an * e); strahlen(c, 0, -0.95, 10, k * 0.45, 0.8 * an * e, "255,238,130"); }),
      front: c => raum(c, p, r, () => {
        for (let i = 0; i < 3; i++) { const u = auf((k - 0.12 - i * 0.15) / 0.16) * cl(1 - (k - 0.66) / 0.1), zu = glatt((k - 0.62) / 0.12), s = Math.max(0, u) * 0.12; if (s > 0.035) { c.save(); c.translate(d * (i - 1) * 0.42 * (1 - zu), -1.08 + 0.1 * Math.abs(i - 1) - 0.07 * Math.sin(k * 11 - i)); kleb(c, [[q => q.arc(0, 0, s, 0, TAU), ["#7fd0ff", "#a98bff", "#ff8fc0"][i]]], 0.06); c.fillStyle = "#fff"; circ(c, -s * 0.3, -s * 0.35, s * 0.22); c.fill(); c.restore(); } }
        if (plop > 0.02) { c.save(); c.translate(0, ob + 0.2 - 0.02 * hops); c.rotate(Math.sin((k - 0.74) * 22) * 0.2 * cl(1 - (k - 0.74) * 2.5) + Math.sin(k * 7.2) * 0.05 * an); c.scale(plop * (1.02 + 0.06 * huegel(tr / 0.2)), plop * 1.02); birne(c, an); c.restore(); }
        const g = tr > 0 ? auf(tr / 0.2) * cl((2.12 - k) * 6) * (0.9 + 0.1 * Math.sin(k * 12)) : 0; striche(c, 0, ob - 0.6, 0.64, 0.98, [Math.PI, Math.PI + 0.46, Math.PI - 0.46, 0, -0.46, 0.46], g);
        [[-1.2, -0.05, 0.12], [1.25, 0.0, 0.25], [-1.28, -1.0, 0.45], [1.2, -1.05, 0.35]].forEach(([x, y, v], i) => stern(c, x, y, 0.2 * huegel((tr - v) / 0.55), i % 2 ? "#fff" : "#ffe14a", k + i, 4));
      }, o),
    };
  },
};
// B ------------------------------------------------------------
const wolke = q => { [[-0.5, 0.02, 0.27], [-0.24, -0.22, 0.3], [0.16, -0.26, 0.31], [0.5, -0.03, 0.28], [0.22, 0.2, 0.28], [-0.2, 0.2, 0.28]].forEach(([x, y, s]) => { q.moveTo(x + s, y); q.arc(x, y, s, 0, TAU); }); };
/** Gedankenfaden: v = 0 Knäuel, v = 1 Glühbirnen-Umriss, u = gezeichneter Anteil */
function faden(c, v, u, k) {
  c.beginPath(); const N = 140; for (let i = 0; i <= N * u; i++) {
    const s = i / N, a = s * TAU * 3 + k * 1.2, kx = Math.cos(a) * 0.4 * (0.72 + 0.28 * Math.sin(s * 19)) + Math.sin(s * 9) * 0.1, ky = Math.sin(a * 1.13) * 0.27 * (0.68 + 0.32 * Math.cos(s * 14));
    let bx, by; if (s < 0.12) { bx = -0.09; by = 0.33 - s / 0.12 * 0.16; } else if (s > 0.88) { bx = 0.09; by = 0.17 + (s - 0.88) / 0.12 * 0.16; } else { const w = Math.PI * 0.66 + (s - 0.12) / 0.76 * TAU * 0.84; bx = Math.cos(w) * 0.25; by = -0.07 + Math.sin(w) * 0.25; }
    c[i ? "lineTo" : "moveTo"](kx + (bx - kx) * v, ky + (by - ky) * v);
  }
}
const B = {
  idee: "Wirrer Gedankenfaden entwirrt sich zur Glühbirne",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 1.12, tr = k - T, an = cl(tr / 0.08), v = glatt((k - 0.68) / 0.36), wo = auf((k - 0.12) / 0.26), weg = tr > 0 ? cl(1 - tr / 0.1) : 1, gr = cl((k - 0.1) * 5) * cl((T - k) * 7), hops = tr > 0 ? Math.abs(Math.sin(tr * 7.8)) * cl((2.05 - k) * 4) : 0;
    const X = -d * 0.55, Y = -0.92, o = { dx: d * 0.42 * e * r, dy: -0.1 * hops * r };
    return {
      ...o, sc: 1 - 0.2 * e, feet: true, rot: d * (0.13 * gr + Math.sin(k * 7) * 0.04 * gr - 0.08 * an * e), mood: tr > 0 ? "happy" : "", blink: k > 0.3 && k < 0.95,
      back: c => raum(c, p, r, () => { schein(c, X, Y, 0.95 * an * e); strahlen(c, X, Y, 11, k * 0.45, 0.8 * an * e, "255,238,130"); }),
      front: c => raum(c, p, r, () => {
        // Bläschen vom Kopf zur Wolke
        [[-0.05, -0.38, 0.075, 0.08], [-0.22, -0.5, 0.0, 0.13]].forEach(([x, y, s, z], i) => { const g = (s || 0.11) * auf((k - z) / 0.16) * weg; if (g > 0.01 && i === 0) kleb(c, [[q => q.arc(d * x, y, g, 0, TAU), "#fff"]], 0.055); });
        if (weg > 0.02 && wo > 0.02) { c.save(); c.translate(X, Y + Math.sin(k * 5) * 0.025); const s = wo * e * (0.96 + (1 - weg) * 0.3); c.globalAlpha = weg; c.scale(s * 1.1, s * 1.06);
          c.lineJoin = "round"; for (const [f, l] of [["#fff", 0.24], [INK, 0.14]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); wolke(c); c.stroke(); } c.fillStyle = "#cfe0ff"; c.beginPath(); wolke(c); c.fill(); c.save(); c.beginPath(); wolke(c); c.clip(); c.translate(-0.05, -0.07); c.fillStyle = "#fff"; c.beginPath(); wolke(c); c.fill(); c.restore();
          c.lineCap = "round"; c.strokeStyle = mix("#7a5cff", "#ff9500", v); c.lineWidth = 0.06 + 0.025 * v; c.scale(1.1, 1.1); faden(c, v, cl((k - 0.24) / 0.3), k * (1 - v)); c.stroke(); c.restore(); }
        if (an > 0) { const s = (0.72 + 0.28 * auf(tr / 0.22)) * cl((2.2 - k) * 5); c.save(); c.translate(X, Y + 0.62); c.rotate(Math.sin(k * 7.8) * 0.07 - d * 0.1); c.scale(s, s); birne(c, 1); c.restore(); }
        const g = tr > 0 ? auf(tr / 0.2) * cl((2.12 - k) * 6) * (0.9 + 0.1 * Math.sin(k * 12)) : 0; striche(c, X, Y - 0.14 + 0.02, 0.62, 0.9, [Math.PI, Math.PI + 0.5, Math.PI - 0.5, 0, 0.45, -0.45], g);
        [[1.3, -0.55, 0.15], [-1.3, 0.3, 0.25], [1.0, -1.15, 0.4]].forEach(([x, y, z], i) => stern(c, d * x, y, 0.2 * huegel((tr - z) / 0.55), i % 2 ? "#fff" : "#ffe14a", k + i, 4));
      }, o),
    };
  },
};
// C ------------------------------------------------------------
const kolben = q => { q.moveTo(-0.4, 0.62); q.bezierCurveTo(-0.42, 0.2, -1, 0.05, -1, -0.56); q.arc(0, -0.56, 1, Math.PI, 0); q.bezierCurveTo(1, 0.05, 0.42, 0.2, 0.4, 0.62); q.closePath(); };
const C = {
  idee: "Er selbst wird zur Glühbirne: Schnur ziehen, Licht an",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 0.98, tr = k - T, an = tr > 0 ? cl(tr / 0.06) : 0, zug = bahn(k, [[0.68, 0], [0.9, 1], [T, 0.95], [1.06, 0]]), geh = cl((2.2 - k) * 5), s = Math.max(0.01, auf((k - 0.06) / 0.3) * geh), gr = cl((k - 0.2) * 5) * cl((T - k) * 8), hops = tr > 0 ? Math.abs(Math.sin(tr * 7.4)) * cl((2.05 - k) * 4) : 0;
    const w = Math.sin(k * 4.5) * 0.03 * e + -d * 0.07 * zug * e + (tr > 0 ? Math.exp(-tr * 5) * Math.sin(tr * 26) * 0.06 : 0), h = glatt((k - 0.02) / 0.24) * geh, sc = 1 - 0.37 * h, dy = -0.84 * h - 0.06 * hops, o = { dx: -Math.sin(w) * dy * r, dy: dy * r };
    const am = (c, fn) => raum(c, p, r, () => { c.translate(0, 1); c.rotate(w); c.scale(s, s); c.translate(0, -1); fn(); });
    return {
      ...o, sc, rot: w + d * Math.sin(k * 6.5) * 0.1 * gr, mood: tr > 0 ? "happy" : gr > 0.1 ? "angry" : "", dir: gr > 0.5 && Math.sin(k * 6.5) < -0.4 ? -d : d,
      back: c => { raum(c, p, r, () => { schein(c, 0, -0.5, 0.95 * an * e); strahlen(c, 0, -0.5, 14, k * 0.4, 0.9 * an * e, "255,238,130"); });
        am(c, () => {
          // Schnur mit Kugel hängt an der Fassung
          const zx = -d * 1.02, zy = 0.5 + 0.28 * zug; c.lineCap = c.lineJoin = "round"; for (const [f, l] of [["#fff", 0.17], [INK, 0.07]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(-d * 0.4, 0.68); c.quadraticCurveTo(-d * 0.62, 0.22, -d * 0.9, 0.24); c.quadraticCurveTo(zx, 0.25, zx, zy); c.stroke(); }
          kleb(c, [[q => q.arc(zx, zy + 0.08, 0.13, 0, TAU), "#ff4f5e"]], 0.065); c.fillStyle = "#fff"; circ(c, zx - 0.04, zy + 0.04, 0.035); c.fill();
          kleb(c, [[q => q.roundRect(-0.24, 0.86, 0.48, 0.13, 0.06), INK], [q => q.roundRect(-0.5, 0.52, 1, 0.38, 0.1), "#aeb9d6"], [kolben, mix("#8fa6c8", "#ffd92e", an)]], 0.085);
          c.strokeStyle = INK; c.lineWidth = 0.055; c.beginPath(); c.moveTo(-0.47, 0.8); c.lineTo(0.47, 0.72); c.stroke();
          if (an) { c.save(); c.beginPath(); kolben(c); c.clip(); const g = c.createRadialGradient(0, -0.5, 0.35, 0, -0.5, 1.05); g.addColorStop(0, "#fffbe0"); g.addColorStop(0.62, "#fff08a"); g.addColorStop(1, "rgba(255,200,20,0)"); c.fillStyle = g; c.fillRect(-1.3, -1.7, 2.6, 2.5); c.restore(); }
        }); },
      front: c => raum(c, p, r, () => {
        c.translate(0, 1); c.rotate(w); c.scale(s, s); c.translate(0, -1);
        // Glas vor dem Kopf: Tönung, Glanz, Kontur; unten offen, damit der Schuh frei bleibt
        c.save(); c.beginPath(); c.rect(-1.3, -1.8, 2.6, 1.95); c.clip(); c.beginPath(); kolben(c); c.fillStyle = an ? "rgba(255,230,90,.10)" : "rgba(60,90,160,.30)"; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.085; c.stroke(); c.restore();
        c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 0.1; c.beginPath(); c.arc(0, -0.56, 0.84, Math.PI * 1.06, Math.PI * 1.32); c.stroke(); c.beginPath(); c.arc(0, -0.56, 0.84, Math.PI * 1.4, Math.PI * 1.405); c.stroke(); c.globalAlpha = 0.55; c.lineWidth = 0.07; c.beginPath(); c.arc(0, -0.56, 0.86, -0.25, 0.25); c.stroke(); c.globalAlpha = 1;
        const g = tr > 0 ? auf(tr / 0.2) * cl((2.12 - k) * 6) * (0.9 + 0.1 * Math.sin(k * 12)) : 0; striche(c, 0, -0.56, 1.16, 1.44, [Math.PI, Math.PI + 0.36, Math.PI - 0.36, 0, 0.36, -0.36], g);
        [[-1.2, -1.3, 0.1], [1.2, -1.28, 0.3], [1.2, 0.2, 0.35]].forEach(([x, y, z], i) => stern(c, d * x, y, 0.22 * huegel((tr - z) / 0.55), i % 2 ? "#fff" : "#ffe14a", k + i, 4));
      }, o),
    };
  },
};
export const varianten = [A, B, C];
