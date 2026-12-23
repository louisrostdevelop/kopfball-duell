// High Five: riesige Schaumstoffhand klatscht nach vorn ab, Sternchen und Druckwelle
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";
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
const herz = q => { q.moveTo(0, 0.85); q.bezierCurveTo(-1.5, -0.1, -0.85, -1.15, 0, -0.42); q.bezierCurveTo(0.85, -1.15, 1.5, -0.1, 0, 0.85); q.closePath(); };
/** Schaumstoffhand: Handgelenk 0/0, Finger nach oben, Höhe etwa 1.5; fing = [[x, Länge, Neigung]], sp = Finger gespreizt 0..1, bild = Zeichen auf der Handfläche */
function hand(c, f, buend, fing, sp, dw, bild) {
  const B = fing.breit || 0.27, teil = [];
  for (const [x, l, n] of fing) teil.push(q => { const a = n * (0.35 + sp), s = Math.sin(a), k = Math.cos(a), h = B / 2; q.moveTo(x - h * k, -0.62 - h * s); q.lineTo(x - h * k + s * l, -0.62 - h * s - k * l); q.arc(x + s * l, -0.62 - k * l, h, Math.PI + a, TAU + a); q.lineTo(x + h * k, -0.62 + h * s); q.closePath(); });
  const da = dw * (0.75 + 0.35 * sp); // Daumen: dw = Seite -1 / 1
  teil.push(q => { const s = Math.sin(da), k = Math.cos(da), h = 0.15, x = dw * 0.32, y = -0.36, l = 0.44; q.moveTo(x - h * k, y - h * s); q.lineTo(x - h * k + s * l, y - h * s - k * l); q.arc(x + s * l, y - k * l, h, Math.PI + da, TAU + da); q.lineTo(x + h * k, y + h * s); q.closePath(); });
  teil.push(q => q.roundRect(-0.48, -0.86, 0.96, 0.84, 0.25));
  c.lineCap = c.lineJoin = "round"; const alle = () => { c.beginPath(); for (const t of teil) t(c); }, ma = q => q.roundRect(-0.4, -0.08, 0.8, 0.25, 0.09);
  for (const [s, l] of [["#fff", 0.27], [INK, 0.15]]) { c.strokeStyle = s; c.lineWidth = l; for (const t of [...teil, ma]) { c.beginPath(); t(c); c.stroke(); } }
  // Grund dunkel, Licht nach oben links versetzt und auf die Form begrenzt
  c.fillStyle = shade(f, -0.24); for (const t of teil) { c.beginPath(); t(c); c.fill(); }
  c.save(); alle(); c.clip(); c.translate(-0.05, -0.05); c.fillStyle = f; for (const t of teil) { c.beginPath(); t(c); c.fill(); } c.restore();
  c.strokeStyle = INK; c.lineWidth = 0.055; c.beginPath(); for (let i = 1; i < fing.length; i++) { const x = (fing[i - 1][0] + fing[i][0]) / 2; c.moveTo(x, -0.8); c.lineTo(x + (fing[i - 1][2] + fing[i][2]) * 0.06, -0.98); } c.stroke();
  c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 0.055; c.beginPath(); for (const [x, l, n] of fing) { const a = n * (0.35 + sp); c.moveTo(x + Math.sin(a) * l * 0.55 - B * 0.22, -0.62 - Math.cos(a) * l * 0.72); c.lineTo(x + Math.sin(a) * l - B * 0.2, -0.62 - Math.cos(a) * l * 0.98); } c.stroke();
  c.beginPath(); ma(c); c.fillStyle = buend; c.fill(); c.lineWidth = 0.06; c.strokeStyle = INK; c.stroke(); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.roundRect(-0.32, -0.025, 0.4, 0.05, 0.02); c.fill();
  if (bild) { c.save(); c.translate(0, -0.46); bild(c); c.restore(); }
}
const VIER = [[-0.35, 0.5, -0.24], [-0.115, 0.68, -0.07], [0.12, 0.66, 0.08], [0.35, 0.48, 0.25]];
const DREI = Object.assign([[-0.3, 0.5, -0.3], [0.0, 0.64, 0], [0.3, 0.5, 0.3]], { breit: 0.33 });
const zeichen = (c, pf, s, f, w = 0) => { c.save(); c.rotate(w); c.scale(s, s); c.beginPath(); pf(c); c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 0.055 / s * 2; c.stroke(); c.fillStyle = f; c.fill(); c.restore(); };
/** Druckwelle: Ring, der wächst und dünner wird; sx staucht (Seitenansicht), von/bis als Winkel */
function welle(c, x, y, q, R, f, sx = 1, von = 0, bis = TAU) { if (q <= 0 || q >= 1) return; const g = 1 - (1 - q) ** 2.2; c.lineCap = "round"; for (const [s, l] of [[INK, 0.27], [f, 0.17]]) { c.strokeStyle = s; c.lineWidth = Math.max(0.001, l * (1 - q) ** 0.6); c.beginPath(); c.ellipse(x, y, (0.15 + g * (R - 0.15)) * sx, 0.15 + g * (R - 0.15), 0, von, bis); c.stroke(); } }
const knall = (c, x, y, s, f, g, w) => { if (s < 0.02) return; c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); kleb(c, [[zack(9, 0.64), f]], 0.12); c.scale(0.58, 0.58); c.beginPath(); zack(9, 0.64)(c); c.fillStyle = g; c.fill(); c.restore(); };
// A ------------------------------------------------------------
const A = {
  idee: "Holt weit aus und klatscht seitlich in die Luft ab",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = auf((k - 0.02) / 0.24) * cl((2.2 - k) * 5), T = 0.8, hol = bahn(k, [[0.25, 0], [0.62, 1.15], [0.7, 1.15], [T, -0.35], [0.98, 0.12], [1.12, 0]]), tr = k - T, q = tr / 0.45, feder = tr > 0 ? Math.exp(-tr * 6) * Math.sin(tr * 32) : 0;
    const wx = bahn(k, [[0.25, 0.62], [0.62, 0.42], [0.7, 0.42], [T, 0.72], [1.1, 0.66]]), wi = 0.08 - hol * 0.75 + feder * 0.1, o = { dx: d * (-0.52 - 0.1 * cl(hol) + 0.12 * cl(-hol * 3)) * e * r, dy: 0 };
    return {
      ...o, sc: 1 - 0.1 * e, rot: d * (-hol * 0.17) * e, mood: tr > 0 ? "happy" : "",
      front: c => raum(c, p, r, () => {
        c.scale(d, 1);
        // Wischspur der Hand
        if (k > 0.7 && tr < 0.16) { c.save(); c.globalAlpha = 0.8 * (1 - cl(tr / 0.16)); c.fillStyle = "#fff"; const a0 = -Math.PI / 2 - 0.65, a1 = -Math.PI / 2 + Math.min(wi, 0.15) - 0.15; if (a1 > a0) { c.beginPath(); c.arc(0.4, 0.85, 1.42, a0, a1); c.arc(0.55, 0.9, 0.85, a1, a0, true); c.closePath(); c.fill(); } c.restore(); }
        welle(c, 0.76, -0.4, q, 1.15, "#fff", 0.72); welle(c, 0.76, -0.4, (tr - 0.12) / 0.5, 1.1, "#9fe8ff", 0.74);
        knall(c, 0.74, -0.42, 1.0 * huegel(q * 0.8 + 0.18) * (tr > 0 ? 1 : 0), "#ffe14a", "#fff", 0.2);
        c.save(); c.translate(wx, 0.86); c.rotate(wi); c.scale(Math.max(0.01, 1.16 * da * (1 - 0.1 * huegel(tr / 0.14))), Math.max(0.01, 1.16 * da * (1 + 0.08 * huegel(tr / 0.14)))); hand(c, "#ff7a1f", "#2b62ff", VIER, 0.25 + 0.75 * cl(1 - Math.abs(tr) * 3), -1, x => zeichen(x, zack(5, 0.5), 0.23, "#fff", 0)); c.restore();
        [[-1.15, 0.95, "#ffe14a"], [-0.45, 1.0, "#fff"], [0.35, 0.95, "#ffe14a"], [0.95, 0.9, "#7fe3ff"], [-1.9, 1.05, "#7fe3ff"], [-2.6, 1.05, "#fff"]].forEach(([a, w, f], i) => { const z = cl((tr - i * 0.02) / 0.85), g = 1 - (1 - z) ** 3; stern(c, cl(0.76 + Math.cos(a) * w * (0.5 + 0.5 * g), -1.45, 1.42), Math.max(-1.4, -0.4 + Math.sin(a) * w * (0.5 + 0.5 * g) + z * z * 0.25), tr > 0 ? 0.17 * Math.min(1, z * 6) * cl((1 - z) * 3) : 0, f, z * 3 + i); });
      }, o),
    };
  },
};
// B ------------------------------------------------------------
const B = {
  idee: "Fairplay: zwei Schaumstoffhände treffen sich, Herz springt heraus",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 0.78, tr = k - T, da = auf((k - 0.02) / 0.24) * cl((2.2 - k) * 5), db = auf((k - 0.22) / 0.24) * cl((2.2 - k) * 5), hol = bahn(k, [[0.3, 0.55], [0.62, 1], [0.69, 1], [T, -0.12], [0.9, 0.16], [1.02, 0.03]]), feder = tr > 0 ? Math.exp(-tr * 5) * Math.sin(tr * 30) : 0;
    const wink = k < 0.5 ? Math.sin(k * 16) * 0.07 : 0, o = { dx: d * (-0.62 - 0.08 * cl(hol)) * e * r, dy: 0 }, hz = tr > 0 ? auf(tr / 0.3) * cl((2.12 - k) * 6) : 0;
    return {
      ...o, sc: 1 - 0.12 * e, rot: d * (-hol * 0.12 + feder * 0.04) * e, mood: tr > 0 ? "happy" : "",
      back: c => raum(c, p, r, () => { c.scale(d, 1); strahlen(c, 0.66, -0.5, 10, k * 0.5, 0.75 * glatt(tr / 0.12) * cl((2.1 - k) * 3), "255,238,130"); }),
      front: c => raum(c, p, r, () => {
        c.scale(d, 1); const S = 0.92; welle(c, 0.68, -0.4, tr / 0.5, 1.15, "#fff", 0.8); welle(c, 0.68, -0.4, (tr - 0.12) / 0.5, 1.1, "#ffe14a", 0.8);
        knall(c, 0.68, -0.5, 0.95 * huegel(tr / 0.42 * 0.85 + 0.15) * (tr > 0 ? 1 : 0), "#ffe14a", "#fff", 0.1);
        c.save(); c.translate(1.1 + 0.02 * hol, 0.86); c.rotate(-0.16 + hol * 0.3 - feder * 0.06 + wink); c.scale(S * db + 0.001, S * db + 0.001); hand(c, "#25c3e8", "#ffd23b", VIER, 0.2 + hol * 0.3, 1); c.restore();
        c.save(); c.translate(0.26 - 0.06 * hol, 0.86); c.rotate(0.2 - hol * 0.55 + feder * 0.06); c.scale(S * da + 0.001, S * da + 0.001); hand(c, "#ff5a4f", "#ffd23b", VIER, 0.2 + hol * 0.3, -1, x => zeichen(x, zack(5, 0.5), 0.23, "#fff")); c.restore();
        [[-2.7, 1], [-2.1, 0.95], [-0.95, 0.9], [-0.4, 0.85], [0.35, 0.85], [2.6, 0.9]].forEach(([a, w], i) => { const y = cl((tr - 0.03 * (i % 3)) / 0.9), g = 1 - (1 - y) ** 3; stern(c, cl(0.68 + Math.cos(a) * w * (0.4 + 0.6 * g), -1.45, 1.42), cl(-0.42 + Math.sin(a) * w * (0.4 + 0.6 * g) + y * y * 0.3, -1.4, 0.9), tr > 0 ? 0.16 * Math.min(1, y * 6) * cl((1 - y) * 3) : 0, ["#ffe14a", "#fff", "#ff8fb0"][i % 3], y * 3 + i); });
        if (hz > 0.02) { c.save(); c.translate(0.68 + Math.sin(k * 5) * 0.05, -0.62 - glatt(tr / 0.4) * 0.5); c.rotate(Math.sin(k * 5) * 0.12); const s = 0.34 * hz * (1 + 0.08 * Math.sin(k * 14)); c.scale(s, s); kleb(c, [[herz, "#ff3f6e"]], 0.21); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(-0.45, -0.35, 0.2, 0.13, -0.7, 0, TAU); c.fill(); c.restore(); }
      }, o),
    };
  },
};
// C ------------------------------------------------------------
const C = {
  idee: "Lachende Riesenhand klatscht dir direkt entgegen",
  fx(c0, p, r, k, e) {
    const d = p.dir, T = 0.82, tr = k - T, da = auf((k - 0.02) / 0.24) * cl((2.2 - k) * 5), nah = bahn(k, [[0.3, 0], [0.62, -0.32], [0.69, -0.32], [T, 1.1], [0.98, 0.9], [1.2, 0.35]]), feder = tr > 0 ? Math.exp(-tr * 5) * Math.sin(tr * 28) : 0, lach = tr > 0;
    const S = 1.06 + 0.42 * nah, hx = 0.42 - 0.1 * cl(nah), fuss = 0.9 + 0.0 * nah, o = { dx: -0.52 * d * e * r, dy: -Math.max(0, tr > 0.25 ? Math.sin((k - T - 0.25) * 9) : 0) * 0.08 * e * r }, my = fuss - 0.72 * S;
    return {
      ...o, sc: 1 - 0.08 * e, rot: d * (-0.1 * e + 0.14 * cl(nah) * e), mood: lach ? "happy" : "",
      front: c => raum(c, p, r, () => {
        const X = d * hx, ringe = (q, f) => welle(c, X, my, q, 1.12, f);
        ringe(tr / 0.5, "#fff"); ringe((tr - 0.12) / 0.5, "#ffe14a");
        // Fluglinien rund um die Hand beim Vorschnellen
        const li = cl((tr + 0.02) / 0.4); if (li > 0 && li < 1) { c.lineCap = "round"; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.2, m = 0.85 + li * 0.3, x1 = X + Math.cos(a) * m, y1 = my + Math.sin(a) * m, x2 = X + Math.cos(a) * (m + 0.2 * (1 - li)), y2 = my + Math.sin(a) * (m + 0.2 * (1 - li)); if (y1 > 0.95 || y2 < -1.55 || Math.abs(x2) > 1.55) continue; for (const [s, l] of [[INK, 0.17], ["#fff", 0.09]]) { c.strokeStyle = s; c.lineWidth = l * (1 - li) + 0.001; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } } }
        c.save(); c.translate(X, fuss); c.rotate(d * (0.1 - 0.1 * cl(nah)) + feder * 0.06 + (tr > 0.45 ? Math.sin((tr - 0.45) * 11) * 0.13 * cl((2.1 - k) * 4) : 0)); c.scale(S * da * (1 + feder * 0.06) + 0.001, S * da * (1 - feder * 0.06) * Math.min(1, 1.13 / S * 1.02) + 0.001);
        hand(c, "#ffc82e", "#ff4f7b", DREI, 0.15 + 0.85 * cl(nah), -d, x => {
          x.lineJoin = x.lineCap = "round"; x.strokeStyle = INK; x.fillStyle = "rgba(255,95,120,.55)"; circ(x, -0.31, 0.1, 0.07); x.fill(); circ(x, 0.31, 0.1, 0.07); x.fill();
          if (lach) { x.lineWidth = 0.06; for (const v of [-1, 1]) { x.beginPath(); x.arc(v * 0.17, -0.05, 0.085, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); } x.beginPath(); x.moveTo(-0.19, 0.08); x.quadraticCurveTo(0, 0.42, 0.19, 0.08); x.closePath(); x.fillStyle = "#7a1f2b"; x.fill(); x.lineWidth = 0.05; x.stroke(); }
          else { for (const v of [-1, 1]) { x.beginPath(); x.ellipse(v * 0.16, -0.06, 0.095, 0.12, 0, 0, TAU); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 0.045; x.stroke(); circ(x, v * 0.16 + 0.015, -0.04, 0.055); x.fillStyle = INK; x.fill(); circ(x, v * 0.16 - 0.005, -0.065, 0.02); x.fillStyle = "#fff"; x.fill(); } x.lineWidth = 0.05; x.beginPath(); x.arc(0, 0.08, 0.1, 0.3, Math.PI - 0.3); x.stroke(); }
        }); c.restore();
        [-2.85, -2.3, -0.75, -0.2, 0.3, 2.85].forEach((a, i) => { const z = cl((tr - 0.025 * (i % 3)) / 1.0), g = 1 - (1 - z) ** 3; stern(c, cl(X + Math.cos(a) * (0.8 + 0.4 * g), -1.42, 1.42), cl(my + Math.sin(a) * (0.75 + 0.35 * g) + z * z * 0.3, -1.4, 0.88), tr > 0 ? 0.18 * Math.min(1, z * 6) * cl((1 - z) * 3) : 0, ["#fff", "#7fe3ff", "#ff8fb0"][i % 3], z * 3 + i); });
      }, o),
    };
  },
};
export const varianten = [A, B, C];
