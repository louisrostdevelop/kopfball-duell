// Pokal: stemmt eine Trophäe, die größer ist als er, mit Konfetti und Glanzstrahl
import { INK, TAU, circ } from "/js/ui/render/paint.js";
import { drawHead } from "/js/ui/render/art.js";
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
const BUNT = ["#ff4f7b", "#35b6ff", "#ffe14a", "#5fdc6b", "#a46bff", "#ff8a2b"], zuf = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Konfetti: schießt ab x/y nach oben, rieselt dann flatternd weiter; aus = Mitte frei lassen (Gesicht) */
function konfetti(c, x, y, u, n, a = 1, aus = 0, s0 = 0) {
  if (u <= 0 || a <= 0) return; c.save(); c.lineJoin = "round";
  for (let i = 0; i < n; i++) {
    const z = j => zuf(i + s0, j); let v = u - z(1) * (i % 3 ? 0.14 : 0.5); if (v <= 0) continue; const tief = 0.6 + z(3) * 0.95, dauer = 0.22 + 2.3 / tief, neu = v > dauer, oben = -1.52 + z(2) * 0.4; if (neu) v -= dauer;
    const m = i % 2 ? 1 : -1, zx = m * (aus + (1 - aus) * ((i >> 1) + 0.2 + z(5) * 0.6) / Math.ceil(n / 2)) * 1.48, auf1 = neu ? 1 : 1 - (1 - cl(v / 0.22)) ** 2;
    const x0 = x + (zx - x) * 0.45, px = x0 + (zx - x0) * (neu ? 1 : 1 - Math.exp(-v * 9)) + Math.sin(v * 5 + i) * 0.05, py = y + (oben - y) * auf1 + Math.max(0, v - (neu ? 0 : 0.18)) * tief; if (py > 0.96) continue;
    c.save(); c.globalAlpha = a * cl((0.96 - py) * 6) * cl(v * 12); c.translate(cl(px, -1.5, 1.5), py); c.rotate(i + v * (2 + z(4) * 3)); c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(v * 6 + i))); c.beginPath(); if (i % 4 === 0) c.arc(0, 0, 0.085, 0, TAU); else c.roundRect(-0.065, -0.105, 0.13, 0.21, 0.03);
    c.strokeStyle = INK; c.lineWidth = 0.07; c.stroke(); c.fillStyle = BUNT[i % 6]; c.fill(); c.restore();
  }
  c.restore();
}
const GOLD = "#ffc21f", HELL = "#fff0a0", TIEF = "#e8860c";
const kelch = (b, o, u) => q => { q.moveTo(-b, o); q.lineTo(b, o); q.bezierCurveTo(b, o + (u - o) * 0.62, b * 0.52, u, 0, u); q.bezierCurveTo(-b * 0.52, u, -b, o + (u - o) * 0.62, -b, o); q.closePath(); };
/** Trophäe: Boden der Platte bei 0/0, Höhe H, halbe Kelchbreite b, Henkel h; sch = Lage des Glanzstreifens -1..1, bild = Zeichnung im Gold */
function pokal(c, H, b, h, sch, bild, tief = 0.34, pl = 0.69) {
  const o = -H + 0.1, u = -H * tief;
  const griffe = q => { for (const v of [-1, 1]) { q.moveTo(v * b * 0.96, o + 0.16); q.bezierCurveTo(v * (b + h * 1.35), o + 0.02, v * (b + h * 1.25), o + (u - o) * 0.75, v * b * 0.62, o + (u - o) * 0.76); } };
  c.lineCap = c.lineJoin = "round"; for (const [f, l] of [["#fff", 0.36], [INK, 0.24], [TIEF, 0.11]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); griffe(c); c.stroke(); }
  c.save(); c.translate(-0.012, -0.014); c.strokeStyle = GOLD; c.lineWidth = 0.075; c.beginPath(); griffe(c); c.stroke(); c.restore();
  kleb(c, [[q => { q.moveTo(-0.11, u - 0.05); q.lineTo(0.11, u - 0.05); q.quadraticCurveTo(0.1, -H * 0.2, 0.32, -H * 0.15); q.lineTo(-0.32, -H * 0.15); q.quadraticCurveTo(-0.1, -H * 0.2, -0.11, u - 0.05); }, TIEF], [q => q.roundRect(-pl, -H * 0.16, pl * 2, H * 0.16, 0.05), "#3d49c9"], [kelch(b, o, u), GOLD], [q => q.roundRect(-b - 0.09, o - 0.1, b * 2 + 0.18, 0.19, 0.09), GOLD]]);
  c.fillStyle = "#7f8cff"; c.beginPath(); c.roundRect(-pl + 0.08, -H * 0.16 + 0.055, pl * 1.1, 0.045, 0.02); c.fill();
  c.save(); c.beginPath(); kelch(b - 0.035, o + 0.1, u - 0.035)(c); c.clip();
  c.fillStyle = TIEF; c.beginPath(); c.rect(-b, o, b * 2, u - o); c.ellipse(-b * 0.2, o - 0.05, b * 0.98, (u - o) * 0.98, 0, 0, TAU, true); c.fill("evenodd");
  if (bild) bild(c, o, u); else { c.save(); c.translate(0, o + (u - o) * 0.47); const s = Math.min(b * 0.36, (u - o) * 0.3); c.scale(s, s); c.beginPath(); zack(5, 0.5)(c); c.lineJoin = "round"; c.strokeStyle = TIEF; c.lineWidth = 0.34; c.stroke(); c.fillStyle = "#fff8d8"; c.fill(); c.restore(); }
  c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-b * 0.74, o + (u - o) * 0.34, b * 0.075, (u - o) * 0.2, 0.12, 0, TAU); c.fill();
  c.rotate(0.35); c.fillStyle = "rgba(255,255,255,.55)"; const gx = sch * b * 1.9; c.fillRect(gx - b * 0.3, -3, b * 0.26, 4); c.fillRect(gx + b * 0.04, -3, b * 0.1, 4); c.restore();
  c.fillStyle = HELL; c.beginPath(); c.roundRect(-b - 0.02, o - 0.06, b * 1.25, 0.055, 0.03); c.fill();
}
/** weißer Handschuh: Faust von vorn, v = Seite */
function faust(c, x, y, v, s) {
  c.save(); c.translate(x, y); c.scale(v * s, s); kleb(c, [[q => q.roundRect(-0.16, 0.08, 0.32, 0.2, 0.06), "#ff4f4f"], [q => q.roundRect(-0.19, -0.17, 0.38, 0.31, 0.14), "#fff"]], LW * 0.8);
  c.strokeStyle = INK; c.lineWidth = 0.04; c.beginPath(); for (const w of [-0.09, 0, 0.09]) { c.moveTo(w, -0.15); c.lineTo(w, -0.05); } c.stroke(); c.restore();
}
// A ------------------------------------------------------------
const A = {
  idee: "Gewichtheber: geht in die Knie, stemmt ihn hoch",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = auf((k - 0.02) / 0.26) * cl((2.2 - k) * 5), gr = bahn(k, [[0.8, 0.8], [0.88, 0.78], [1.0, 1.04], [1.12, 1]]), last = bahn(k, [[0.12, 0], [0.34, 1], [0.8, 0.86], [0.88, 1.08], [1.02, 0]]), hoch = auf((k - 0.86) / 0.26), zit = Math.sin(k * 46) * cl((k - 0.4) * 6) * cl((0.9 - k) * 9);
    const jub = k > 1.12 ? Math.sin((k - 1.12) * 9) * cl((2.05 - k) * 4) : 0, sc = 1 - 0.3 * e, sy = 1 - 0.24 * last * e, sx = 1 + 0.17 * last * e, dy = -0.12 * hoch * e;
    const kopfO = 1 - 2 * sc * sy + dy, basis = kopfO + 0.2, w = zit * 0.03 + jub * 0.07 * d, o = { dx: zit * 0.02 * r, dy: dy * r };
    return {
      ...o, sc, sx, sy, rot: jub * 0.09 * d, mood: k > 0.92 ? "happy" : k > 0.24 ? "angry" : "", feet: true,
      back: c => raum(c, p, r, () => { strahlen(c, 0, -0.72, 11, k * 0.5, 0.95 * glatt((k - 0.95) / 0.2) * e, "255,238,130"); konfetti(c, 0, -0.7, k - 0.96, 16, e, 0, 40); }),
      front: c => raum(c, p, r, () => {
        c.save(); c.translate(0, basis); c.rotate(w); const s = Math.max(0.01, da * gr); c.scale(s, s); pokal(c, 1.33, 0.86, 0.4, bahn(k, [[1.05, -1.2], [1.55, 1.2]]));
        faust(c, -0.66, 0.05, 1, 0.95); faust(c, 0.66, 0.05, -1, 0.95); c.restore();
        // Schweiß beim Drücken
        for (const [i, v] of [[0, -1], [1, 1], [2, -1]]) { const q = (k - 0.42 - i * 0.13) / 0.32; if (q > 0 && q < 1) { c.save(); c.translate(v * (0.92 + q * 0.4), 0.1 - huegel(q) * 0.25 + q * 0.2); c.rotate(v * 0.9); c.scale(1, 1.25); kleb(c, [[z => { z.moveTo(0, -0.13); z.quadraticCurveTo(0.17, 0.09, 0, 0.1); z.quadraticCurveTo(-0.17, 0.09, 0, -0.13); }, "#6fd2ff"]], 0.045); c.restore(); } }
        konfetti(c, 0, -0.9, k - 0.98, 18, e, 0.42);
        stern(c, -0.62, -1.24, 0.34 * huegel((k - 1.12) / 0.5), "#fff", k * 1.5, 4); stern(c, 0.78, -0.72, 0.24 * huegel((k - 1.42) / 0.45), "#fff", -k, 4);
      }, o),
    };
  },
};
// B ------------------------------------------------------------
const B = {
  idee: "Springt mit einer Konfettifontäne aus dem Riesenpokal",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = auf((k - 0.02) / 0.28) * cl((2.2 - k) * 5), rein = glatt((k - 0.02) / 0.2) * cl((2.2 - k) * 6), raus = auf((k - 0.72) / 0.28) * cl((2.12 - k) * 8), wack = Math.sin(k * 30) * cl((k - 0.38) * 6) * cl((0.76 - k) * 8), jub = k > 1.05 ? Math.abs(Math.sin((k - 1.05) * 7.5)) * cl((2 - k) * 4) : 0;
    const sc = 1 - 0.22 * rein, dy = (-0.36 * rein - 0.32 * raus - 0.07 * jub) * 1, o = { dx: 0, dy: dy * r };
    return {
      ...o, sc, rot: (Math.sin(k * 7.5) * 0.1 * raus) * d, mood: k > 0.75 ? "happy" : "", feet: true, sy: 1 + 0.14 * huegel((k - 0.72) / 0.25),
      back: c => { raum(c, p, r, () => { strahlen(c, 0, -0.35, 13, -k * 0.4, 0.95 * glatt((k - 0.8) / 0.2) * e, "255,238,130"); konfetti(c, 0, -0.5, k - 0.74, 18, e, 0, 40); c.translate(0, 1); c.scale(Math.max(0.01, da), Math.max(0.01, da)); kleb(c, [[q => q.ellipse(0, -1.12, 1.14, 0.17, 0, 0, TAU), "#a8560a"]]); }); },
      front: c => raum(c, p, r, () => {
        c.save(); c.translate(0, 1); c.rotate(wack * 0.05); c.scale(Math.max(0.01, da * (1 + 0.05 * huegel((k - 0.68) / 0.2))), Math.max(0.01, da * (1 - 0.08 * huegel((k - 0.62) / 0.2)))); pokal(c, 1.22, 1.08, 0.34, bahn(k, [[1.05, -1.2], [1.6, 1.2]]), null, 0.2, 0.8); c.restore();
        faust(c, -0.72, -0.13 + (1 - raus) * 0.3, 1, 0.95 * raus); faust(c, 0.72, -0.13 + (1 - raus) * 0.3, -1, 0.95 * raus);
        konfetti(c, 0, -0.6, k - 0.76, 18, e, 0.5); stern(c, -0.95, 0.02, 0.32 * huegel((k - 1.15) / 0.5), "#fff", k * 1.5, 4); stern(c, 1.05, 0.35, 0.24 * huegel((k - 1.5) / 0.45), "#fff", -k, 4);
      }, o),
    };
  },
};
// C ------------------------------------------------------------
const C = {
  idee: "Poliert ihn blank, bis er sich selbst darin spiegelt",
  fx(c0, p, r, k, e) {
    const d = p.dir, da = auf((k - 0.02) / 0.28) * cl((2.2 - k) * 5), reib = cl((k - 0.32) * 6) * cl((1.12 - k) * 7), wi = Math.sin(k * 15) * reib, blank = glatt((k - 0.45) / 0.65), blitz = huegel((k - 1.12) / 0.7), froh = k > 1.14;
    const o = { dx: (-0.52 + wi * 0.05) * e * d * r, dy: froh ? -Math.abs(Math.sin((k - 1.14) * 8)) * 0.09 * e * r : 0 };
    return {
      ...o, sc: 1 - 0.18 * e, rot: d * (0.1 + wi * 0.05) * e, mood: froh ? "happy" : "",
      back: c => raum(c, p, r, () => { strahlen(c, d * 0.62, -0.5, 12, k * 0.45, 0.95 * glatt((k - 1.12) / 0.16) * e, "255,238,130"); konfetti(c, d * 0.62, -0.9, k - 1.12, 16, e, 0, 40); }),
      front: c => raum(c, p, r, () => {
        c.save(); c.translate(d * 0.62, 1); c.rotate(wi * 0.02); c.scale(Math.max(0.01, da), Math.max(0.01, da));
        pokal(c, 2.42, 0.68, 0.27, bahn(k, [[1.15, -1.4], [1.6, 1.4]]), (q, oo, u) => {
          // Spiegelbild: der eigene Kopf, rund verzerrt, erscheint mit dem Polieren
          q.save(); q.globalAlpha *= 0.12 + 0.8 * blank; q.translate(0, oo + (u - oo) * 0.5); q.scale(0.92 * 0.01, 1.12 * 0.01); drawHead(q, p.ch || "kalle", 0, 0, 40, { dir: -d, mood: froh ? "happy" : "", t: k }); q.restore(); q.fillStyle = `rgba(255,190,40,${0.42 - 0.2 * blank})`; q.fillRect(-1, -3, 2, 3);
          // matter Belag verschwindet
          q.fillStyle = `rgba(120,84,40,${0.4 * (1 - blank)})`; q.fillRect(-1, -3, 2, 3);
        }, 0.36, 0.74); c.restore();
        // Poliertuch
        const tu = cl((k - 0.2) * 7) * cl((1.34 - k) * 7); if (tu > 0.02) { c.save(); c.translate(d * (0.5 + wi * 0.34), -0.32 + Math.cos(k * 15) * 0.17 * reib); c.rotate(wi * 0.25); c.scale(tu * 1.3, tu * 1.3); kleb(c, [[q => { q.moveTo(-0.3, -0.2); q.quadraticCurveTo(0, -0.31, 0.3, -0.18); q.quadraticCurveTo(0.24, 0.04, 0.36, 0.24); q.quadraticCurveTo(0.12, 0.17, 0, 0.29); q.quadraticCurveTo(-0.14, 0.17, -0.35, 0.25); q.quadraticCurveTo(-0.24, 0, -0.3, -0.2); }, "#ff5d8f"]]); c.fillStyle = "#ffd0de"; for (const [x, y] of [[-0.17, -0.08], [0.02, 0.1], [0.17, 0.06], [-0.18, 0.12]]) { circ(c, x, y, 0.04); c.fill(); } faust(c, 0.02, -0.07, d, 0.6); c.restore(); }
        konfetti(c, d * 0.62, -0.9, k - 1.14, 14, e, 0.5); stern(c, d * 0.62 - 0.44, -1.06, 0.5 * blitz, "#fff", k * 0.9, 4); stern(c, d * 0.62 + 0.5, -0.45, 0.26 * huegel((k - 1.4) / 0.5), "#fff", -k, 4);
      }, o),
    };
  },
};
export const varianten = [A, B, C];
