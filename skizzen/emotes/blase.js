// Seifenblase: steigt aus dem Schaum, Purzelbaum in der Blase, sie platzt, weiche Landung im Schaumberg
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
/** front wird mit dx/dy verschoben: hier zurück auf den Boden */
const fest = (c, a, p, r, fn) => { c.save(); c.translate(-a.dx, -a.dy); boden(c, p, r, fn); c.restore(); };
const REGEN = ["#2fd6c8", "#6fa8ff", "#ff6fc8", "#ffd23c", "#3fe0b8"];
/** Regenbogenhaut als Bogen von w0 bis w1 mit Kontur */
function haut(c, R, k, w0, w1) {
  const w = k * 1.3, g = c.createLinearGradient(-Math.cos(w) * R, -Math.sin(w) * R, Math.cos(w) * R, Math.sin(w) * R); REGEN.forEach((f, i) => g.addColorStop(i / 4, f));
  for (const [b, f] of [[0.3, "#fff"], [0.2, INK], [0.1, g]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.arc(0, 0, R, w0, w1); c.stroke(); }
}
/** Kugel um 0/0: hinten = helles Inneres, sonst Haut und Reflexe vor dem Kopf; zu = von unten her geschlossen 0..1 */
function blase(c, R, k, zu, hinten) {
  const q = 0.03 * Math.sin(k * 7), l = Math.PI * zu; c.scale(1 + q, 1 - q);
  if (hinten) { const h = c.createRadialGradient(-0.2 * R, -0.25 * R, 0.1, 0, 0, R); [[0, "225,250,255,.9"], [0.5, "140,232,244,.92"], [0.7, "120,214,250,.95"], [0.9, "255,150,220,.95"]].forEach(([u, f]) => h.addColorStop(u, `rgba(${f})`)); c.beginPath(); c.arc(0, 0, R, Math.PI / 2 - l, Math.PI / 2 + l); c.fillStyle = h; c.fill(); return; }
  haut(c, R, k, Math.PI / 2 - l, Math.PI / 2 + l); if (zu < 1) return;
  c.strokeStyle = "#fff"; for (const [b, rad, w0, w1] of [[0.16, 0.8, 3.55, 4.25], [0.13, 0.8, 3.22, 3.24], [0.11, 0.81, 0.4, 1.05]]) { c.lineWidth = b; c.beginPath(); c.arc(0, 0, R * rad, w0, w1); c.stroke(); }
}
const perle = (c, x, y, R) => { if (R < 0.03) return; kleb(c, [[q => q.arc(x, y, R, 0, TAU), "#a8ecff"]], Math.min(0.05, R * 0.4)); c.fillStyle = "#ffc3ec"; c.beginPath(); c.ellipse(x + R * 0.25, y + R * 0.35, R * 0.42, R * 0.25, -0.7, 0, TAU); c.fill(); c.fillStyle = "#fff"; circ(c, x - R * 0.3, y - R * 0.35, R * 0.3); c.fill(); };
const tropfen = (c, x, y, s, w, f) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); kleb(c, [[q => { q.moveTo(1.5, 0); q.quadraticCurveTo(0.3, 0.95, -0.4, 0.75); q.arc(-0.4, 0, 0.75, Math.PI / 2, -Math.PI / 2); q.quadraticCurveTo(0.3, -0.95, 1.5, 0); }, f]], 0.26); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-0.35, -0.3, 0.32, 0.17, 0, 0, TAU); c.fill(); c.restore(); };
/** Platzen: Haut reißt in Bogenstücke, dazwischen ein Kranz großer Tropfen und Schaumflocken */
function platz(c, x, y, R, k, u) {
  if (u <= 0 || u >= 1) return; const o = 1 - (1 - u) ** 3, g = 1 - glatt((u - 0.62) / 0.38), N = 6; c.save(); c.translate(x, y);
  const ort = (w, q) => { c.translate(cl(Math.cos(w) * q, -1.3 - x, 1.3 - x), Math.sin(w) * q * 0.92 + u * u * 0.75); };
  for (let i = 0; i < N; i++) { const w = (i + 0.5) / N * TAU, b = 0.4 * (1 - 0.35 * o) * g; if (g > 0.05) { c.save(); ort(w, R + 0.32 * o); c.rotate(o * (i % 2 ? 0.7 : -0.7)); c.scale(g, g); c.translate(-Math.cos(w) * R, -Math.sin(w) * R); haut(c, R, k, w - b, w + b); c.restore(); } }
  for (let i = 0; i < N * 2; i++) { const w = i / N * Math.PI, q = R + (i % 2 ? 0.12 : 0.38) * o; c.save(); ort(w, q); if (g > 0.05 && i % 4 === 3 && i > 3) { c.scale(g, g); schaum(c, [[0, 0, 0.13], [0.13, 0.05, 0.09], [-0.12, 0.06, 0.08]], 0, 0.05); } else if (i % 2 === 0) tropfen(c, 0, 0, 0.2 * g * cl(u * 6), w, i % 4 ? "#ff9fe0" : "#6fdcff"); c.restore(); }
  c.restore();
}
/** Schaumberg: viele Größen, eine gemeinsame Kontur, Schatten rosa und blau nur unten rechts; bogen = Blasen mit Innenbogen */
function schaum(c, ps, bogen = 0, v = 0.1) {
  const alle = (dx, dy, k) => { c.beginPath(); for (const [x, y, R] of ps) { const q = Math.max(0.001, R - k); c.moveTo(x + dx + q, y + dy); c.arc(x + dx, y + dy, q, 0, TAU); } };
  alle(0, 0, 0); for (const [l, f] of [[LW * 3.4, "#fff"], [LW * 2, INK]]) { c.strokeStyle = f; c.lineWidth = l; c.stroke(); }
  c.fillStyle = "#8fc0f7"; c.fill(); alle(-v * 0.35, -v * 0.55, v * 0.35); c.fillStyle = "#ffc6e8"; c.fill(); alle(-v * 0.7, -v * 1.2, v * 0.65); c.fillStyle = "#fff"; c.fill();
  c.lineWidth = 0.045; c.lineCap = "round"; ps.slice(0, bogen).forEach(([x, y, R], i) => { c.strokeStyle = i % 2 ? "#ffb5e0" : "#9ccbf8"; c.beginPath(); c.arc(x, y, R * 0.62, 0.1, 1.5); c.stroke(); });
}
function ente(c) {
  kleb(c, [[q => { q.moveTo(-0.34, -0.2); q.quadraticCurveTo(-0.32, 0.2, 0, 0.2); q.quadraticCurveTo(0.33, 0.2, 0.28, -0.1); q.quadraticCurveTo(0, 0.02, -0.34, -0.2); }, "#ffd62e"], [q => q.ellipse(0.39, -0.23, 0.13, 0.07, 0.1, 0, TAU), "#ff8a1f"], [q => q.arc(0.16, -0.25, 0.2, 0, TAU), "#ffd62e"]], 0.055);
  c.fillStyle = "#ffd62e"; c.beginPath(); c.ellipse(0.12, -0.05, 0.13, 0.08, 0, 0, TAU); c.fill(); c.strokeStyle = "#e09a12"; c.lineWidth = 0.045; c.beginPath(); c.arc(-0.06, 0.0, 0.11, 0.2, 2.4); c.stroke();
  c.fillStyle = INK; circ(c, 0.22, -0.29, 0.055); c.fill(); c.fillStyle = "#fff"; circ(c, 0.2, -0.31, 0.022); c.fill();
}
const HINTEN = [[-0.95, 0.42, 0.3], [-0.5, 0.62, 0.34], [0.1, 0.62, 0.4], [0.62, 0.7, 0.32], [1.05, 0.48, 0.3], [1.33, 0.2, 0.2]];
const VORN = [[0.42, 0.36, 0.36], [-0.28, 0.32, 0.34], [0.98, 0.28, 0.32], [-0.86, 0.17, 0.27], [0.08, 0.14, 0.26], [0.68, 0.12, 0.22], [-1.2, 0.13, 0.2], [1.34, 0.1, 0.17], [-1.41, 0.06, 0.11], [-0.55, 0.1, 0.2], [0.76, 0.58, 0.16]];
const HUT = [[0.02, -0.1, 0.3], [-0.34, 0.03, 0.22], [0.36, 0.05, 0.18], [0.16, -0.38, 0.19], [0.52, 0.12, 0.1], [0.07, -0.6, 0.1]];
const PERLEN = [[-1.28, 0.05, 0.16], [1.36, 0.3, 0.12], [-1.4, 0.5, 0.08], [1.24, 0.62, 0.19]];
export const varianten = [{
  idee: "Purzelbaum in der Blase, plumpst weich in den Schaumberg",
  fx(c0, p, r, k, e, t) {
    const d = p.dir, T = 1.34, L = k - T - 0.24, R = 0.95, weg = cl((2.19 - k) * 20), da = auf(k / 0.32) * cl((2.19 - k) * 7);
    const s = bahn(k, [[0, 1], [0.2, 0.62], [T, 0.62], [T + 0.24, 0.76], [2.0, 0.76], [2.19, 1]]), hoch = bahn(k, [[0, 0], [0.42, 1]]), sitz = 0.52 * bahn(k, [[T, 0], [T + 0.2, 1], [2.0, 1], [2.19, 0]]);
    const fall = cl((k - T - 0.05) / 0.19), feder = L > 0 ? Math.exp(-L * 7) * Math.cos(L * 21) : 0, st = L > 0 ? 0.24 * feder : -0.1 * fall, sy = 1 - st, hops = 0.16 * puls(k, T + 0.36, T + 0.58);
    // unter der Blase sinkt der Schaum zusammen, bei der Landung quillt er wieder auf
    const oben = 1.7 + 0.03 * Math.sin(k * 5), flach = 1 - 0.42 * bahn(k, [[0.1, 0], [0.4, 1], [T + 0.06, 1], [T + 0.26, 0]]), M = k < T ? s + (oben - s) * hoch : (s * sy + sitz + hops) * fall ** 2 + oben * (1 - fall ** 2), X = d * (k < T ? 0.05 * Math.sin(k * 3.4) * hoch : 0.27 * bahn(k, [[T, 0], [T + 0.24, 1], [2.0, 1], [2.19, 0]]));
    const rot = -d * bahn(k, [[0.12, 0], [0.45, 0.45], [0.62, 0.55], [T - 0.04, TAU]]) + (L > 0 ? d * 0.1 * Math.sin(L * 9) * Math.exp(-L * 4) : 0), hut = L > 0 ? auf(L / 0.2) * cl((2.18 - k) * 7) : 0, zu = k < T ? cl((k - 0.16) / 0.22) : 0;
    const berg = hz => hz.map(([x, h, q]) => [d * x * (1 + 0.1 * feder), -h * flach * (1 - 0.6 * feder * (1 - Math.abs(x) / 1.7)), q * (0.35 + 0.65 * flach)]), wuchs = c => { c.scale(0.6 + 0.4 * da, Math.max(0.01, da)); c.globalAlpha = weg; };
    const kugel = (c, hinten) => { if (zu <= 0) return; c.save(); c.translate(X, -M); blase(c, R, k, zu, hinten); c.restore(); };
    return {
      weg: true,
      back: c => boden(c, p, r, () => {
        c.fillStyle = `rgba(10,18,48,${0.25 * da * weg})`; c.beginPath(); c.ellipse(0, 0.06, 1.5, 0.1, 0, 0, TAU); c.fill(); c.save(); wuchs(c); schaum(c, berg(HINTEN)); c.restore(); kugel(c, true);
        // Schuh steckt im Schaum; Kopf dreht um seine Mitte
        if (flach > 0.96) { c.save(); c.translate(d * 0.26, -0.26); c.scale(1 / r, 1 / r); drawWornShoe(c, p.shoes, 0, 0, r * 18 / 46, d, p.i ? "#22d3ee" : "#ff6b1a", 0, t); c.restore(); }
        c.save(); c.translate(X, -M); c.rotate(rot); c.scale(s * (1 + st * 0.7), s * sy); c.save(); c.scale(1 / r, 1 / r); drawHead(c, p.ch, 0, 0, r, { dir: d, look: d > 0 ? 0 : Math.PI, mood: k > T - 0.01 && L < 0.04 ? "sad" : "happy", t }); c.restore();
        if (hut > 0.02) { c.translate(-d * 0.12, -1.02); c.rotate(-d * (0.1 - 0.3 * feder)); c.scale(d * hut, hut * (1 + 0.3 * feder)); schaum(c, HUT, 2, 0.06); } c.restore();
      }),
      front: c => boden(c, p, r, () => {
        kugel(c); c.save(); wuchs(c); schaum(c, berg(VORN), 5); c.restore();
        PERLEN.forEach(([x, v, g]) => { const u = (k - 0.25 - v) / 1.05; if (u > 0 && u < 1) perle(c, d * x + Math.sin(k * 4 + v * 9) * 0.06, -0.55 - u * 1.8, g * cl(u * 5) * cl((1 - u) * 12) * cl((T + 0.12 - k) * 9)); });
        // Ente: schaukelt, hüpft bei der Landung mit Salto zur Seite und schwimmt weiter
        const u = cl(L / 0.4), g = Math.max(0.01, da) * 0.86; c.save(); c.globalAlpha = weg; c.translate(-d * (1.06 + 0.13 * u), -(0.48 * (0.4 + 0.6 * flach) - 0.02 * Math.sin(k * 6)) * da - 0.85 * Math.sin(u * Math.PI)); c.scale(d * g, g); c.rotate(-u * TAU + Math.sin(k * 6) * 0.09); ente(c); c.restore();
        platz(c, X, -oben, R, k, (k - T) / 0.5);
      }),
    };
  },
}];
