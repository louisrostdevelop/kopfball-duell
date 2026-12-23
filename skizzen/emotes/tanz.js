// Disco: groovt mit Sternbrille unter der großen Discokugel von Platte zu Platte, die Platte unter dem Schuh leuchtet
import { INK, TAU, circ } from "/js/ui/render/paint.js";
import { drawHead, drawWornShoe } from "/js/ui/render/art.js";
const LW = 0.07, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => {
  const i = ps.findIndex(q => k < q[0]); if (i < 0) return ps[ps.length - 1][1]; if (!i) return ps[0][1];
  const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a));
};
/** Buckel 0..1..0 zwischen a und b */
const puls = (k, a, b) => Math.sin(cl((k - a) / (b - a)) * Math.PI);
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = lw * 3.2; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
/** Einheit r, Ursprung am Boden unter dem Kopf, y nach oben negativ */
const boden = (c, p, r, fn) => { c.save(); c.translate(p.x, p.y + r); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(c); c.restore(); };
const misch = (a, b, u) => { const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), y = n(b); return `rgb(${n(a).map((v, i) => Math.round(v + (y[i] - v) * cl(u))).join()})`; };
const stern = (x, R, tief = 0.55, n = 5) => q => { for (let i = 0; i < n * 2; i++) { const w = i * Math.PI / n, h = i % 2 ? R * tief : R; q[i ? "lineTo" : "moveTo"](x + Math.sin(w) * h, -Math.cos(w) * h); } q.closePath(); };
/** Discokugel an der Schnur: gewölbte Spiegelplättchen wandern, Glanz oben links */
function kugel(c, R, k) {
  for (const [l, f] of [[0.17, "#fff"], [0.075, INK]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(0, -R - 0.12); c.lineTo(0, -R); c.stroke(); }
  kleb(c, [[q => q.roundRect(-0.09, -R - 0.08, 0.18, 0.14, 0.03), "#ffc93a"], [q => q.arc(0, 0, R, 0, TAU), "#4f6cc4"]], 0.06);
  c.save(); circ(c, 0, 0, R - 0.03); c.clip(); const Z = 4, S = 9, g = 0.022, H = Math.PI / 2;
  for (let z = 0; z < Z; z++) for (let i = 0; i < S; i++) {
    const w = (i / S * TAU + k * 0.9 + z % 2 * 0.3) % TAU - Math.PI, w0 = Math.max(w, -H), w1 = Math.min(w + TAU / S, H); if (w0 >= w1) continue;
    const b0 = -H + z / Z * Math.PI, b1 = b0 + Math.PI / Z, X = (w, b) => Math.sin(w) * Math.cos(b) * R, h = (i * 7 + z * 3) % 9;
    c.beginPath(); c.moveTo(X(w0, b0) + g, Math.sin(b0) * R + g); c.lineTo(X(w1, b0) - g, Math.sin(b0) * R + g); c.lineTo(X(w1, b1) - g, Math.sin(b1) * R - g); c.lineTo(X(w0, b1) + g, Math.sin(b1) * R - g); c.closePath();
    c.fillStyle = h === 0 ? "#ff8fd0" : h === 4 ? "#7ff0e0" : h === 7 ? "#ffe26a" : misch("#7f9ff0", "#ffffff", 0.6 - 0.45 * Math.sin((w0 + w1) / 2) - 0.45 * Math.sin((b0 + b1) / 2)); c.fill();
  }
  c.restore(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R * 0.42, -R * 0.45, R * 0.24, R * 0.15, -0.7, 0, TAU); c.fill();
}
/** Tanzboden, drei mal zwei Platten in Perspektive; an(i, z) = Helligkeit 0..1 */
const YK = -2.13, RK = 0.38, YS = [-0.5, -0.2, 0.12], BS = [1.16, 1.33, 1.5], FARBE = [["#ff5cba", "#a81d78"], ["#ffe838", "#d98412"], ["#3ff5e2", "#0c7f9c"]];
const plattenX = (i, z) => BS[z] * (i * 2 / 3 - 1);
function tanzboden(c, an) {
  kleb(c, [[q => { q.moveTo(-BS[0], YS[0]); q.lineTo(BS[0], YS[0]); q.lineTo(BS[2], YS[2]); q.lineTo(BS[2], YS[2] + 0.11); q.lineTo(-BS[2], YS[2] + 0.11); q.lineTo(-BS[2], YS[2]); q.closePath(); }, "#5a45e0"]]);
  for (let z = 0; z < 2; z++) for (let i = 0; i < 3; i++) {
    const [f, matt] = FARBE[(i + z * 2) % 3], g = an(i, z), form = m => { const my = m * 0.75; c.beginPath(); c.moveTo(plattenX(i, z) + m, YS[z] + my); c.lineTo(plattenX(i + 1, z) - m, YS[z] + my); c.lineTo(plattenX(i + 1, z + 1) - m, YS[z + 1] - my); c.lineTo(plattenX(i, z + 1) + m, YS[z + 1] - my); c.closePath(); };
    form(0); c.fillStyle = misch(matt, f, g); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.055; c.stroke();
    if (g > 0.2) { form(0.075); c.strokeStyle = `rgba(255,255,235,${g})`; c.lineWidth = 0.05; c.stroke(); }
  }
}
/** Klar begrenzter Lichtstrahl steigt von der vorderen Platte i auf und läuft oben aus */
function strahl(c, i, a) {
  if (a < 0.05) return; const f = ["255,70,180", "255,214,40", "40,235,220"][(i + 2) % 3], m = (i - 1) * 0.89, g = c.createLinearGradient(0, YS[1], 0, -1.95);
  g.addColorStop(0, `rgba(${f},${0.95 * a})`); g.addColorStop(0.5, `rgba(${f},${0.6 * a})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g;
  c.beginPath(); c.moveTo(m - 0.4, YS[1]); c.lineTo(m - 0.62, -1.95); c.lineTo(m + 0.62, -1.95); c.lineTo(m + 0.4, YS[1]); c.closePath(); c.fill();
}
/** Schwung beim Drehen: helle Streifen links und rechts neben dem Kopf */
function schwung(c, s, a) {
  c.strokeStyle = "#fff"; for (const [y, R, l] of [[-0.35, 1.32, 0.1], [0.05, 1.5, 0.13], [0.45, 1.3, 0.1]]) for (const q of [-1, 1]) { c.globalAlpha = 0.75 * a; c.lineWidth = l * s; c.beginPath(); c.ellipse(0, y * s, R * s, 0.3 * s, 0, q > 0 ? 0.1 : Math.PI - 0.75, q > 0 ? 0.75 : Math.PI - 0.1); c.stroke(); } c.globalAlpha = 1;
}
function brille(c) {
  c.strokeStyle = INK; c.lineWidth = 0.13; c.beginPath(); c.moveTo(-0.2, -0.02); c.lineTo(0.2, -0.02); c.stroke();
  kleb(c, [-1, 1].map(s => [stern(s * 0.4, 0.46, 0.6), "#ff2f92"]), 0.07);
  for (const s of [-1, 1]) { c.beginPath(); stern(s * 0.4, 0.27, 0.62)(c); c.fillStyle = "#ffe14a"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 0.075; c.beginPath(); c.moveTo(s * 0.4 - 0.1, 0.05); c.lineTo(s * 0.4 + 0.03, -0.1); c.stroke(); }
}
function note(c, s, w) {
  if (s < 0.02) return; c.save(); c.rotate(w); c.scale(s, s);
  for (const [l, f] of [[0.85, "#fff"], [0.55, INK], [0.2, "#ffd62e"]]) { c.strokeStyle = c.fillStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(0.36, 0.5); c.lineTo(0.36, -1); c.quadraticCurveTo(0.55, -0.55, 1, -0.45); c.stroke(); c.beginPath(); c.ellipse(0, 0.55, 0.42, 0.32, -0.3, 0, TAU); if (l > 0.2) c.stroke(); c.fill(); } c.restore();
}
const funkel = (c, x, y, s) => { if (s < 0.02) return; c.save(); c.translate(x, y); c.scale(s, s); kleb(c, [[stern(0, 1, 0.36, 4), "#fff6b0"]], 0.2); c.restore(); };
export const varianten = [{
  idee: "Sternbrille, Groove von Leuchtplatte zu Leuchtplatte, Drehung, Siegerpose unter der blitzenden Kugel",
  fx(c0, p, r, k, e, t) {
    // ort: -1 hinten, 1 vorne; je Platte flach hinüber, dann am Platz hoch federn; Drehung zur Mitte, Pose
    const d = p.dir, D0 = 1.32, D1 = 1.66, ort = bahn(k, [[0.12, 0], [0.32, -1], [0.66, -1], [0.88, 1], [D0, 1], [D1, 0]]), quer = puls(k, 0.12, 0.32) + puls(k, 0.66, 0.88);
    const da = auf(k / 0.28) * cl((2.19 - k) * 8), h = glatt(k / 0.2) * glatt((2.2 - k) / 0.18), dreh = puls(k, D0, D1), co = Math.cos(glatt((k - D0) / (D1 - D0)) * TAU), fin = bahn(k, [[D1, 0], [D1 + 0.12, 1], [2.04, 1], [2.14, 0]]);
    const feder = puls(k, 0.36, 0.62) + puls(k, 0.94, 1.26), land = [0.3, 0.6, 0.86, 1.22, D1 - 0.02].reduce((q, a) => q + puls(k, a, a + 0.14), 0), hops = 0.03 * (quer + dreh);
    const s = 1 - 0.42 * h, sy = 1 - 0.13 * land + 0.08 * feder, X = d * 0.92 * ort * h, M = s * sy + 0.27 * h + hops + 0.17 * feder, rot = d * ort * h * (0.06 + 0.16 * feder) * (1 - dreh), br = auf((k - 0.08) / 0.22) * cl((2.15 - k) * 8), blick = co < 0 ? -d : d;
    const an = i => Math.max(cl(1.2 - Math.abs(d * ort - (i - 1)) * 1.6) * h * (1 - fin), fin);
    return {
      weg: true,
      back: c => boden(c, p, r, () => {
        const g = Math.max(0.01, da); c.save(); c.scale(g, g); tanzboden(c, (i, z) => an(i) * (z ? 1 : Math.max(0.35, fin))); for (let i = 0; i < 3; i++) strahl(c, i, an(i));
        c.translate(0, YK); if (fin > 0.05) { c.save(); c.rotate(k * 0.8); kleb(c, [[stern(0, 0.36 + 0.28 * fin, 0.68, 8), "#ffd62e"]], 0.05); c.restore(); } c.rotate(0.06 * Math.sin(k * TAU)); kugel(c, RK, k); c.restore();
        // Schuh steht auf der Platte und wippt mit der Spitze, der Kopf federt darüber
        c.save(); c.translate(X + d * (0.26 - 0.14 * h), -0.26 + 0.09 * h - hops * 1.4); c.scale(1 / r, 1 / r); drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46 * (1 - 0.32 * h), blick, p.i ? "#22d3ee" : "#ff6b1a", -d * 0.3 * feder, t); c.restore();
        c.save(); c.translate(X, -M); if (dreh > 0.05) schwung(c, s, dreh); c.rotate(rot); c.scale(s * (2 - sy) * (1 - 0.4 * dreh * (1 - Math.abs(co))), s * sy); c.save(); c.scale(1 / r, 1 / r); drawHead(c, p.ch, 0, 0, r, { dir: blick, look: blick > 0 ? 0 : Math.PI, mood: "happy", t }); c.restore();
        if (br > 0.03) { c.translate(blick * 0.13, -0.09 - Math.max(0, 1 - br) * 0.9); c.scale(0.94, 0.94); brille(c); } c.restore();
      }),
      front: c => boden(c, p, r, () => {
        [[0.95, 0.3, -1], [-0.95, 0.86, 1]].forEach(([x, v, w]) => { const u = (k - v) / 0.48; if (u <= 0 || u >= 1) return; c.save(); c.translate(d * x + Math.sin(u * 7) * 0.08, -1.0 - u * 0.8); note(c, 0.3 * auf(u * 4) * cl((1 - u) * 6), w * 0.15 + Math.sin(k * TAU) * 0.2); c.restore(); });
        for (const [x, y, g] of [[-1.05, -1.5, 0.3], [1.05, -1.6, 0.26]]) funkel(c, d * x, y, g * fin);
        funkel(c, -0.16, YK - 0.18, 0.2 * fin);
      }),
    };
  },
}];
