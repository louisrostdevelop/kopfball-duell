// Disco: springt mit Sternbrille unter der Discokugel von Platte zu Platte, die getroffene leuchtet auf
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
  for (const [l, f] of [[0.17, "#fff"], [0.075, INK]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(0, -R - 0.2); c.lineTo(0, -R); c.stroke(); }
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
/** Neonbogen über der Tanzfläche, daran hängt die Kugel */
function bogen(c, k) {
  const g = c.createLinearGradient(-1.3, 0, 1.3, 0); [["#ff4fae", 0], ["#ffcf33", 0.5], ["#25dccb", 1]].forEach(([f, u]) => g.addColorStop(u, f));
  for (const [l, f] of [[0.3, "#fff"], [0.2, INK], [0.1, g]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(-1.24, -0.3); c.lineTo(-1.24, -1.75); c.bezierCurveTo(-1.2, -2.72, 1.2, -2.72, 1.24, -1.75); c.lineTo(1.24, -0.3); c.stroke(); }
}
/** Tanzboden, drei mal zwei Platten in Perspektive; an(i, z) = Helligkeit 0..1 */
const YK = -2.02, YS = [-0.5, -0.2, 0.12], BS = [1.16, 1.33, 1.5], FARBE = [["#ff86cb", "#e5268f"], ["#fff06a", "#f7a414"], ["#74ffec", "#10b2c6"]];
const plattenX = (i, z) => BS[z] * (i * 2 / 3 - 1);
function tanzboden(c, an) {
  kleb(c, [[q => { q.moveTo(-BS[0], YS[0]); q.lineTo(BS[0], YS[0]); q.lineTo(BS[2], YS[2]); q.lineTo(BS[2], YS[2] + 0.11); q.lineTo(-BS[2], YS[2] + 0.11); q.lineTo(-BS[2], YS[2]); q.closePath(); }, "#5a45e0"]]);
  for (let z = 0; z < 2; z++) for (let i = 0; i < 3; i++) {
    const [f, matt] = FARBE[(i + z * 2) % 3], g = an(i, z), form = m => { const my = m * 0.75; c.beginPath(); c.moveTo(plattenX(i, z) + m, YS[z] + my); c.lineTo(plattenX(i + 1, z) - m, YS[z] + my); c.lineTo(plattenX(i + 1, z + 1) - m, YS[z + 1] - my); c.lineTo(plattenX(i, z + 1) + m, YS[z + 1] - my); c.closePath(); };
    form(0); c.fillStyle = misch(matt, f, g); c.fill(); c.strokeStyle = INK; c.lineWidth = 0.055; c.stroke();
    if (g > 0.2) { form(0.075); c.strokeStyle = `rgba(255,255,235,${g})`; c.lineWidth = 0.05; c.stroke(); }
  }
}
/** Weicher Strahl von der Kugel auf die Plattenspalte i, von dort steigt Schein auf und läuft nach oben aus */
function schein(c, i, a) {
  if (a < 0.05) return; const h = 1.25, g = c.createLinearGradient(0, YS[2], 0, YS[2] - h), f = ["255,120,190", "255,226,90", "90,240,225"][(i + 2) % 3];
  const m = (i - 1) * 0.94, s = c.createLinearGradient(0, YK, 0, YS[2]); s.addColorStop(0, `rgba(${f},${a})`); s.addColorStop(1, `rgba(${f},${0.3 * a})`); c.fillStyle = s;
  for (const b of [0.44, 0.34, 0.22]) { c.globalAlpha = 0.5; c.beginPath(); c.moveTo(-0.06, YK); c.lineTo(0.06, YK); c.lineTo(m + b, -0.05); c.lineTo(m - b, -0.05); c.closePath(); c.fill(); } c.globalAlpha = 1;
  g.addColorStop(0, `rgba(${f},${0.85 * a})`); g.addColorStop(0.4, `rgba(${f},${0.6 * a})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g;
  c.beginPath(); c.moveTo(plattenX(i, 2), YS[2]); c.lineTo(plattenX(i + 1, 2), YS[2]); c.lineTo(plattenX(i + 1, 2), YS[2] - h); c.lineTo(plattenX(i, 2), YS[2] - h); c.closePath(); c.fill();
}
/** Lichtband um den Kopf, an den Enden spitz; vorn = untere Hälfte */
function band(c, y, R, f, st, vorn) {
  if (st < 0.05) return; const h = 0.3, b = 0.15 * st, z = vorn ? 1 : -1;
  kleb(c, [[q => { q.moveTo(-R, y); q.bezierCurveTo(-R * 0.8, y + z * (h + b), R * 0.8, y + z * (h + b), R, y); q.bezierCurveTo(R * 0.75, y + z * (h - b), -R * 0.75, y + z * (h - b), -R, y); q.closePath(); }, f]], 0.055);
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
  idee: "Sternbrille, Sprünge von Leuchtplatte zu Leuchtplatte, Drehsprung, Pose",
  fx(c0, p, r, k, e, t) {
    // ort: -1 hinten, 1 vorne; drei Sprünge, dann Drehsprung und Schlusspose
    const d = p.dir, D0 = 1.26, D1 = 1.66, S = [[0.1, 0.32], [0.48, 0.7], [0.84, 1.04]], ort = bahn(k, [[0.1, 0], [0.32, -1], [0.48, -1], [0.7, 1], [0.84, 1], [1.04, -1], [D0, -1], [D1, 0.9], [2.0, 0.9], [2.18, 0]]);
    const da = auf(k / 0.28) * cl((2.19 - k) * 8), h = glatt(k / 0.2) * glatt((2.2 - k) / 0.18), dreh = puls(k, D0, D1), zu = glatt((k - D0) / (D1 - D0)), co = Math.cos(zu * TAU);
    const sprung = S.reduce((q, [a, b]) => q + puls(k, a, b), 0) * 0.27 + dreh * 0.22, land = [...S.map(q => q[1]), D1].reduce((q, a) => q + puls(k, a, a + 0.17), 0), hol = [...S.map(q => q[0]), D0].reduce((q, a) => q + puls(k, a - 0.1, a + 0.04), 0), fin = bahn(k, [[D1 + 0.08, 0], [D1 + 0.2, 1], [2.0, 1], [2.14, 0]]);
    const s = 1 - 0.36 * h, sy = 1 - 0.2 * land - 0.1 * hol + 0.3 * sprung, X = d * 0.52 * ort * h, M = s * sy + 0.42 * h + sprung, rot = d * (0.3 * ort * (1 - dreh) - 0.62 * fin) * h, br = auf((k - 0.08) / 0.22) * cl((2.15 - k) * 8), blick = co < 0 ? -d : d;
    const an = i => dreh > 0.05 ? 0.75 * dreh : Math.max(cl(1.15 - Math.abs(d * ort - (i - 1)) * 1.5) * cl(1.2 - sprung * 3) * h, fin * 0.75), ring = (c, vorn) => band(c, -M + 0.62 * s, 1.4 * s, "#ffd62e", dreh, vorn);
    return {
      weg: true,
      back: c => boden(c, p, r, () => {
        const g = Math.max(0.01, da); c.save(); c.scale(g, g); bogen(c, k); tanzboden(c, (i, z) => an(i) * (z ? 1 : 0.6)); for (let i = 0; i < 3; i++) schein(c, i, an(i)); c.save(); c.translate(0, YK); c.rotate(0.06 * Math.sin(k * TAU)); kugel(c, 0.33, k); c.restore(); c.restore(); ring(c, false);
        c.save(); c.translate(X, -M); c.rotate(rot); c.scale(s * (1 + 0.14 * land) * (1 - 0.6 * dreh * (1 - Math.abs(co))), s * sy); c.save(); c.scale(1 / r, 1 / r); drawHead(c, p.ch, 0, 0, r, { dir: blick, look: blick > 0 ? 0 : Math.PI, mood: "happy", t }); c.restore();
        if (br > 0.03) { c.translate(blick * 0.13, -0.09 - Math.max(0, 1 - br) * 0.9); c.scale(0.94, 0.94); brille(c); } c.restore(); ring(c, true);
        // Schuh hebt im Sprung ab und kippt, in der Pose steht er auf der Hacke
        c.save(); c.translate(X + d * (0.26 + 0.14 * h + 0.04 * fin), -0.26 * (1 - 0.3 * h) - 0.27 * h - sprung * 1.3 - 0.1 * fin); c.scale(1 / r, 1 / r); drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46 * (1 - 0.3 * h), d, p.i ? "#22d3ee" : "#ff6b1a", d * (1.9 * sprung * (dreh > 0 ? -1 : 1) - 0.5 * fin), t); c.restore();
      }),
      front: c => boden(c, p, r, () => {
        [[0.85, 0.1, -1], [-0.85, 0.52, 1], [0.8, 0.98, -1]].forEach(([x, v, w]) => { const u = (k - v) / 0.42; if (u <= 0 || u >= 1) return; c.save(); c.translate(d * x + Math.sin(u * 7) * 0.08, -1.1 - u * 0.8); note(c, 0.25 * auf(u * 4) * cl((1 - u) * 6), w * 0.15 + Math.sin(k * TAU) * 0.2); c.restore(); });
        for (const [x, y, g] of [[-0.85, -1.5, 0.3], [-0.55, -0.85, 0.2], [0.72, -1.95, 0.2]]) funkel(c, d * x, y, g * fin);
      }),
    };
  },
}];
