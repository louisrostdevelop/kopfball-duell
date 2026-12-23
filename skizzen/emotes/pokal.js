// Pokal: Kraftmoment im Riesenpokal, dann Sprung heraus mit Konfettifontäne, Faust hoch, Glanzstern
import { INK, TAU } from "/js/ui/render/paint.js";
import { drawHead } from "/js/ui/render/art.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; }, huegel = u => Math.sin(cl(u) * Math.PI);
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => { if (k <= ps[0][0]) return ps[0][1]; for (let i = 1; i < ps.length; i++) if (k < ps[i][0]) { const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a)); } return ps[ps.length - 1][1]; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur; teile = [[Pfad, Farbe]] */
function kleb(c, teile, lw = LW, rand = 3.2) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * rand; if (rand) for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
/** eigener Zeichenraum: verschoben, gedreht, skaliert */
const an = (c, x, y, w, sx, sy, fn) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(Math.max(0.01, sx), Math.max(0.01, sy)); fn(c); c.restore(); };
const zack = (n, inn) => q => { for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, d = i % 2 ? inn : 1; q[i ? "lineTo" : "moveTo"](Math.sin(a) * d, -Math.cos(a) * d); } q.closePath(); };
/** Stern (n = 5) oder Funkeln (n = 4) */
const stern = (c, x, y, s, f, w = 0, n = 5) => { if (s > 0.04) an(c, x, y, w, s, s, () => kleb(c, [[zack(n, n === 4 ? 0.36 : 0.5), f]], n === 4 ? 0.2 : 0.3)); };
/** Kopf selbst zeichnen (bei weg: true): Mitte x/y, Größe s */
const kopf = (c, p, x, y, s, w, sx, sy, o) => an(c, x, y, w, s * sx / 46, s * sy / 46, () => drawHead(c, p.ch || "kalle", 0, 0, 46, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, ...o }));
const BUNT = ["#ff4f7b", "#35b6ff", "#ffe14a", "#5fdc6b", "#a46bff", "#ff8a2b"], zuf = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Konfettifontäne aus dem Becher: breiter Fächer, steigt schnell und rieselt außen herab (liegt hinter dem Kopf) */
function konfetti(c, u, a, n = 28) {
  if (u <= 0) return; c.lineJoin = "round"; c.strokeStyle = INK; c.lineWidth = 0.065;
  for (let i = 0; i < n; i++) {
    const v = u - zuf(i, 1) * 0.1; if (v <= 0) continue;
    const zx = (i % 2 ? 1 : -1) * (0.3 + (i + zuf(i, 5)) / n * 1.18), x = zx * (1 - Math.exp(-v * 9)) + Math.sin(v * 5 + i) * 0.04, y = -0.3 - (0.45 + i * 0.618 % 1 * 0.78) * (1 - (1 - cl(v / 0.22)) ** 2) + Math.max(0, v - 0.28) * (0.25 + zuf(i, 3) * 0.3);
    const sicht = a * cl((0.9 - y) * 6) * (Math.abs(x) < 1.05 && v > 0.2 ? cl((-0.35 - y) * 8) : 1); if (sicht <= 0) continue;
    c.globalAlpha = sicht; an(c, x, y, i + v * (2 + zuf(i, 4) * 3), 1, 0.45 + 0.55 * Math.abs(Math.cos(v * 6 + i)), () => { c.beginPath(); if (i % 4) c.roundRect(-0.07, -0.11, 0.14, 0.22, 0.03); else c.arc(0, 0, 0.09, 0, TAU); c.stroke(); c.fillStyle = BUNT[i % 6]; c.fill(); });
  }
  c.globalAlpha = 1;
}
// Pokal: Boden y = 1, Rand als Ellipse um 0/Y, halbe Breite R
const GOLD = "#ffc21f", HELL = "#fff0a0", TIEF = "#e8860c", R = 0.86, RY = 0.15, Y = -0.32;
const kelch = q => { q.moveTo(-R, Y); q.ellipse(0, Y, R, RY, 0, Math.PI, 0, true); q.bezierCurveTo(R * 0.98, 0.3, 0.46, 0.36, 0.1, 0.48); q.lineTo(-0.1, 0.48); q.bezierCurveTo(-0.46, 0.36, -R * 0.98, 0.3, -R, Y); q.closePath(); };
const oval = (x, y, a, b) => q => q.ellipse(x, y, a, b, 0, 0, TAU), kasten = (x, y, b, h, e) => q => q.roundRect(x - b / 2, y, b, h, e);
const griffe = q => { for (const v of [-1, 1]) { q.moveTo(v * R * 0.95, -0.14); q.bezierCurveTo(v * 1.42, -0.32, v * 1.36, 0.3, v * 0.62, 0.28); } };
const FUSS = [[q => { q.moveTo(-0.1, 0.45); q.lineTo(0.1, 0.45); q.quadraticCurveTo(0.1, 0.7, 0.34, 0.76); q.lineTo(-0.34, 0.76); q.quadraticCurveTo(-0.1, 0.7, -0.1, 0.45); }, TIEF], [kasten(0, 0.72, 0.92, 0.12, 0.04), "#7381ff"], [kasten(0, 0.82, 1.24, 0.17, 0.05), "#4453d6"], [oval(0, 0.55, 0.19, 0.06), GOLD]];
/** alles hinter dem Kopf: weißer Rand, Henkel, dunkles Innenoval mit hinterer Randkante */
function hinten(c) {
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = LW * 3.2; for (const p of [kelch, oval(0, Y, R, RY), ...FUSS.map(f => f[0])]) { c.beginPath(); p(c); c.stroke(); }
  for (const [f, l] of [["#fff", 0.38], [INK, 0.26], [TIEF, 0.12]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); griffe(c); c.stroke(); }
  c.save(); c.translate(-0.012, -0.018); c.strokeStyle = GOLD; c.lineWidth = 0.075; c.beginPath(); griffe(c); c.stroke(); c.restore();
  kleb(c, [[oval(0, Y - 0.02, R, RY + 0.03), GOLD]], LW, 0); c.fillStyle = "#8a430a"; c.beginPath(); oval(0, Y + 0.02, R - 0.1, RY - 0.03)(c); c.fill();
}
/** alles vor dem Kopf: Kelch, Randlippe, Stern, wandernder Glanzstreifen (sch -1..1), Sockel mit Plakette */
function vorn(c, sch) {
  kleb(c, [...FUSS, [kelch, GOLD]], LW, 0);
  c.fillStyle = "#8b97ff"; c.fillRect(-0.4, 0.75, 0.42, 0.035); kleb(c, [[kasten(0, 0.855, 0.4, 0.1, 0.03), HELL]], 0.04, 0);
  c.save(); c.beginPath(); kelch(c); c.clip();
  c.fillStyle = TIEF; c.beginPath(); c.rect(-1, -0.4, 2, 1.1); c.ellipse(-0.15, -0.2, 0.86, 0.6, 0, 0, TAU, true); c.fill("evenodd");
  an(c, 0, 0.12, 0, 0.23, 0.23, () => { c.beginPath(); zack(5, 0.5)(c); c.strokeStyle = TIEF; c.lineWidth = 0.4; c.stroke(); c.fillStyle = "#fffbe2"; c.fill(); });
  c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.ellipse(-0.63, 0.0, 0.065, 0.16, -0.25, 0, TAU); c.fill();
  c.rotate(0.35); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(sch * 1.8 - 0.3, -2, 0.24, 4); c.fillRect(sch * 1.8 + 0.03, -2, 0.08, 4); c.restore();
  for (const [f, l, y, a, b] of [[INK, 0.2, 0, 0, 1], [GOLD, 0.1, 0, 0, 1], [HELL, 0.045, -0.02, 0.5, 0.93]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.ellipse(0, Y + y, R, RY, 0, Math.PI * a, Math.PI * b); c.stroke(); }
}
/** Handschuh, der von innen über den Rand greift */
const griff = (c, x, z) => an(c, x, Y + RY * Math.sqrt(1 - (x / R) ** 2) + (1 - z) * 0.1, -x * 0.25, 0.7 + 0.3 * z, 0.7 + 0.3 * z, () => kleb(c, [[kasten(0, -0.2, 0.46, 0.24, 0.1), "#fff"], ...[-0.165, -0.055, 0.055, 0.165].map((v, i) => [kasten(v, -0.12, 0.115, i % 3 ? 0.31 : 0.27, 0.055), "#fff"])], 0.036, 5));
/** hochgereckte Faust mit roter Stulpe */
const faust = (c, x, y, w, s) => { if (s > 0.02) an(c, x, y, w, s, s, () => kleb(c, [[kasten(0, 0.13, 0.32, 0.2, 0.06), "#ff4f4f"], [kasten(0, -0.2, 0.46, 0.38, 0.16), "#fff"], ...[-0.15, -0.05, 0.05, 0.15].map(v => [kasten(v, -0.23, 0.1, 0.19, 0.05), "#fff"]), [kasten(-0.02, -0.03, 0.27, 0.1, 0.05), "#fff"]], 0.036, 5)); };
const tropfen = q => { q.moveTo(0, -0.15); q.quadraticCurveTo(0.19, 0.1, 0, 0.11); q.quadraticCurveTo(-0.19, 0.1, 0, -0.15); };
const SPRUNG = 0.78;
export const varianten = [{
  idee: "Müht sich im Riesenpokal, springt mit Konfettifontäne heraus und reckt die Faust",
  fx(c0, p, r, k, e, t) {
    const d = p.dir, raus = k > SPRUNG, u = k - SPRUNG, da = auf((k - 0.02) / 0.18) * cl((2.2 - k) * 8), kraft = cl((k - 0.28) * 8) * cl((0.72 - k) * 12), jub = k > 1.12 ? Math.sin((k - 1.12) * 8.5) * cl((2.06 - k) * 7) : 0;
    const s = bahn(k, [[0, 1], [0.2, 0.59], [2.02, 0.59], [2.16, 1]]), y = bahn(k, [[0, 0], [0.11, -0.55], [0.24, -0.4], [0.64, -0.42], [0.75, -0.16], [0.9, -0.8], [1.1, -0.65], [2.02, -0.66], [2.16, 0]]) - Math.abs(jub) * 0.1;
    const sy = bahn(k, [[0.6, 1], [0.74, 0.84], [0.84, 1.15], [0.98, 1.02], [1.1, 0.88], [1.22, 1]]) + Math.abs(jub) * 0.05, sx = 2 - sy, kipp = Math.sin(k * 34) * 0.05 * kraft + (raus ? Math.exp(-u * 2.2) * Math.sin(u * 13) * 0.17 * d : 0) + jub * 0.045 * d;
    const weg = k > 0.12 && k < 2.1, stau = 0.13 * huegel((k - 0.64) / 0.16) - 0.09 * huegel(u / 0.16) + 0.05 * huegel((k - 1.06) / 0.16), mood = raus ? "happy" : k > 0.24 ? "angry" : "";
    return {
      weg, mood, dy: (y - 1 + s) * r, sc: s, feet: true,
      front: c => {
        c.translate(p.x, p.y - (y - 1 + s) * r); c.scale(r, r);
        const fuss = Math.sign(kipp) * 0.6; c.save(); c.translate(fuss, 1); c.rotate(kipp); c.scale(da * (1 + stau), da * (1 - stau)); c.translate(-fuss, -1);
        hinten(c); if (weg) { konfetti(c, u, e); kopf(c, p, 0, y, s, d * (jub * 0.13 + kraft * Math.sin(k * 17) * 0.05), sx, sy, { mood, t }); }
        vorn(c, bahn(k, [[1.05, -1.1], [1.5, 1.1]]));
        const z = auf((k - 0.24) / 0.12) * cl((2.08 - k) * 9); if (z > 0.3) { griff(c, -d * 0.67, z); if (k < SPRUNG) griff(c, d * 0.67, z); }
        c.restore();
        faust(c, d * (1.08 + jub * 0.05), bahn(k, [[SPRUNG, -0.5], [0.9, -1.2], [1.08, -1.05]]) - Math.abs(jub) * 0.16, d * (0.2 + jub * 0.2), 1.15 * auf(u / 0.1) * cl((2.08 - k) * 9));
        // Schweiß spritzt beim Drücken
        for (const [i, v] of [[0, -1], [1, 1], [2, -1], [3, 1]]) { const q = (k - 0.34 - i * 0.08) / 0.26; if (q > 0 && q < 1) an(c, v * (0.72 + q * 0.5), -0.62 - huegel(q) * 0.3 + q * 0.25, v * (0.5 + q), 1.1 * cl((1 - q) * 5), 1.35 * cl((1 - q) * 5), () => kleb(c, [[tropfen, "#6fd2ff"]], 0.05)); }
        // Schlusspunkt: großer Glanzstern am Rand, kleiner am Sockel
        stern(c, -d * 1.02, 0.0, 0.44 * huegel((k - 1.36) / 0.6), "#fff", (k - 1.36) * 1.2, 4); stern(c, d * 0.5, 0.62, 0.22 * huegel((k - 1.58) / 0.42), "#fff", -k, 4);
      },
    };
  },
}];
