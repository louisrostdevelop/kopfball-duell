// Rahmen „Donut“: drei Skizzen. Alle Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, shade, circ } from "/js/ui/render/paint.js";

const S = t => (t === undefined ? 1.3 : t), TEIG = "#e9a557", KRUME = "#ffe3a8", BUNT = ["#ffe14d", "#35c8ff", "#ffffff", "#5ddb6a", "#8f5cff"];
const raum = (ctx, x, y, r, lw, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(r, r); fn(ctx, lw / r); ctx.restore(); };
const ink = (c, l) => { c.lineWidth = l; c.strokeStyle = INK; c.stroke(); };
const rand = (c, l, formen) => { for (const [w, col] of [[l * 4.6, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];
const zufall = k => { const s = Math.sin(k * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
const abstand = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** Biss als Zahnbögen: Kreise auf einem Bogen um den Punkt (w, R); liefert je Winkel den Radius, ab dem gebissen ist */
function biss(w, R, g, z, plus = 0) {
  const m = auf(w, R), kr = [[...m, g * 0.8 + plus]]; for (let k = -2; k <= 2; k++) { const a = w + Math.PI + k * 0.62; kr.push([m[0] + Math.cos(a) * g * 0.72, m[1] + Math.sin(a) * g * 0.72, z + plus]); }
  return a => { let e = 9; const ux = Math.cos(a), uy = Math.sin(a); for (const [X, Y, q] of kr) { const b = ux * X + uy * Y, d = b * b - (X * X + Y * Y - q * q); if (d > 0 && b > 0) e = Math.min(e, b - Math.sqrt(d)); } return e; };
}
/** Ringform aus zwei Radius-Funktionen */
const form = (aus, inn, n = 220) => { const p = [], q = []; for (let i = 0; i < n; i++) { const a = i * TAU / n, R = aus(a), I = inn(a); p.push(auf(a, Math.max(I, R))); q.push(auf(a, I)); } return c => { c.beginPath(); p.forEach(v => c.lineTo(...v)); c.closePath(); c.moveTo(...q[0]); for (let i = n - 1; i > 0; i--) c.lineTo(...q[i]); c.closePath(); }; };
const teigFarbe = c => { const g = c.createLinearGradient(-1.3, -1.3, 1.3, 1.3); g.addColorStop(0, "#ffd08a"); g.addColorStop(0.5, TEIG); g.addColorStop(1, "#b86a2c"); return g; };
const streusel = (c, l, x, y, w, col, s = 1) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); c.lineCap = "round"; for (const [b, f] of [[0.062 + l * 1.5, INK], [0.062, col]]) { c.beginPath(); c.moveTo(-0.045, 0); c.lineTo(0.045, 0); c.lineWidth = b; c.strokeStyle = f; c.stroke(); } c.restore(); };
/** Tropfennase: 0..1..0 über die Breite b, oben rund */
const nase = (a, w, b) => { const d = Math.abs(abstand(a, w)) / b; return d >= 1 ? 0 : d < 0.55 ? 1 - 0.16 * (d / 0.55) ** 2 : 0.84 * (1 - ((d - 0.55) / 0.45)) ** 1.4; };
const tropfen = (c, l, x, y, s, col) => { const p = () => { c.beginPath(); c.moveTo(x, y - s * 1.7); c.bezierCurveTo(x + s * 0.4, y - s * 0.8, x + s, y - s * 0.5, x + s, y); c.arc(x, y, s, 0, Math.PI); c.bezierCurveTo(x - s, y - s * 0.5, x - s * 0.4, y - s * 0.8, x, y - s * 1.7); }; p(); ink(c, l * 2); p(); c.fillStyle = col; c.fill(); };

export const varianten = [
  { idee: "Rosa Riesen-Donut, Glasur tropft, ein Biss fehlt",
    draw(ctx, f, x, y, r, t, lw, L) {
      if (L !== "back") return;
      const z = S(t), G = "#ff5fae", b = biss(-0.16, 1.52, 0.4, 0.14), bg = biss(-0.16, 1.52, 0.4, 0.14, 0.1);
      const N = [[1.0, 0.16, 0.2, 0], [1.5, 0.17, 0.24, 1.7], [2.02, 0.15, 0.17, 3.1], [2.6, 0.16, 0.21, 4.4], [3.25, 0.14, 0.12, 5.2]];
      const teig = form(a => Math.min(1.38 + 0.012 * Math.sin(a * 5), b(a)), () => 0.93);
      const guss = form(a => { let R = 1.26 + 0.022 * Math.sin(a * 9 + 1) + 0.014 * Math.sin(a * 4); for (const [w, q, h, ph] of N) R += nase(a, w, q) * h * (0.72 + 0.3 * Math.sin(z * 1.3 + ph)); return Math.min(R, bg(a)); }, a => 1.0 + 0.018 * Math.sin(a * 8));
      raum(ctx, x, y, r, lw, (c, l) => {
        rand(c, l, [teig, guss]);
        teig(c); c.fillStyle = teigFarbe(c); c.fill();
        // helle Krume an der Bissstelle
        c.save(); teig(c); c.clip(); const k = form(a => 9, a => Math.min(9, bg(a))); k(c); c.fillStyle = KRUME; c.fill(); c.restore(); teig(c); ink(c, l);
        guss(c); const g = c.createLinearGradient(-1.2, -1.2, 1.2, 1.2); g.addColorStop(0, "#ff9ccf"); g.addColorStop(0.5, G); g.addColorStop(1, "#d92f86"); c.fillStyle = g; c.fill(); ink(c, l);
        c.lineWidth = 0.065; c.strokeStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(0, 0, 1.22, Math.PI * 1.06, Math.PI * 1.36); c.stroke(); c.beginPath(); c.arc(0, 0, 1.22, Math.PI * 1.42, Math.PI * 1.45); c.stroke();
        // Streusel: eine kleine Welle hüpft herum
        for (let i = 0; i < 26; i++) { const a = i * TAU / 26 + 0.05, R = i % 2 ? 1.2 : 1.08, h = Math.max(0, Math.cos(abstand(a, z * 1.4) * 1.6)) * (Math.abs(abstand(a, z * 1.4)) < 0.9 ? 1 : 0); if (bg(a) < 1.34 || (i % 2 && a > 3.3 && a < 4.65)) continue; const [X, Y] = auf(a, R); streusel(c, l, X, Y, zufall(i) * 6 + h * 0.7, BUNT[i % 5], 1 + 0.28 * h); }
        // von der untersten Nase löst sich ab und zu ein Tropfen
        { const u = (z * 0.42) % 1, X = 0.09, q = 0.06 * Math.min(1, u * 5) * Math.min(1, (1 - u) * 5); if (q > 0.03) tropfen(c, l * 0.7, X, 1.47 + 0.05 * u + 0.02, q, G); }
        // Krümel fallen aus dem Biss
        for (let i = 0; i < 3; i++) { const u = (z * 0.55 + i / 3) % 1, [X, Y] = auf(-0.1, 1.3); circ(c, X + (i - 1) * 0.12, Y - 0.05 + u * u * 0.42, 0.04 * Math.sin(Math.min(1, u * 1.15) * Math.PI)); c.fillStyle = KRUME; c.fill(); ink(c, l * 0.8); }
      });
    } },

  { idee: "Schoko läuft herunter, Sahne und Kirsche obenauf",
    draw(ctx, f, x, y, r, t, lw, L) {
      const z = S(t), G = "#6b3520", b = biss(0.72, 1.5, 0.4, 0.13), bg = biss(0.72, 1.5, 0.4, 0.13, 0.1), wk = 0.09 * Math.sin(z * 2.2);
      // Glasurkappe oben; Laufnasen folgen links und rechts dem Ring nach unten
      const teig = form(a => Math.min(1.39, b(a)), () => 0.93);
      const kappe = c => { c.beginPath(); c.arc(0, 0, 1.44, Math.PI * 0.96, TAU + 0.02);
        const re = [[1.32, 0.34, 0], [1.1, 0.62, 1.5]], li = [[-1.1, 0.3, 2.4], [-1.31, 0.66, 3.7]];
        let vx = 1.44; for (const [X, h, ph] of re) { const q = 0.115, H = h * (0.82 + 0.2 * Math.sin(z * 0.9 + ph)) - (Math.abs(X) > 1.2 ? 0 : 0.1); c.lineTo(vx, H); c.arc(X, H, q, 0, Math.PI); vx = X - q; c.lineTo(vx, 0.08); c.quadraticCurveTo(vx - 0.02, 0.0, vx - 0.02, 0); }
        c.lineTo(0.95, 0); c.arc(0, 0, 0.96, 0, -Math.PI, true);
        for (const [X, h, ph] of li) { const q = 0.115, H = h * (0.82 + 0.2 * Math.sin(z * 0.9 + ph)); c.lineTo(X + q, 0.05); c.lineTo(X + q, H); c.arc(X, H, q, 0, Math.PI); c.lineTo(X - q, 0.05); } c.closePath(); };
      raum(ctx, x, y, r, lw, (c, l) => {
        if (L === "back") {
          rand(c, l, [teig, kappe]); teig(c); c.fillStyle = teigFarbe(c); c.fill();
          c.save(); teig(c); c.clip(); form(() => 9, a => Math.min(9, bg(a)))(c); c.fillStyle = KRUME; c.fill(); c.restore(); teig(c); ink(c, l);
          c.beginPath(); c.arc(0, 0, 1.16, Math.PI * 0.42, Math.PI * 0.68); c.lineWidth = 0.05; c.strokeStyle = "rgba(255,236,190,.55)"; c.stroke();
          kappe(c); const g = c.createLinearGradient(-1.2, -1.2, 1.2, 0.8); g.addColorStop(0, "#a45a34"); g.addColorStop(0.5, G); g.addColorStop(1, "#4a2114"); c.fillStyle = g; c.fill(); ink(c, l);
          c.beginPath(); c.arc(0, 0, 1.3, Math.PI * 1.07, Math.PI * 1.32); c.lineWidth = 0.065; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke();
          for (let i = 0; i < 13; i++) { const a = Math.PI * 1.03 + i * Math.PI * 0.94 / 12, R = i % 2 ? 1.1 : 1.27; if (Math.abs(a - Math.PI * 1.5) < 0.3 || (!(i % 2) && i < 4)) continue; const [X, Y] = auf(a, R); streusel(c, l, X, Y, zufall(i + 40) * 6 + 0.25 * Math.sin(z * 2 + i), BUNT[i % 4]); }
          return;
        }
        // Sahnetupfer und Kirsche, wippt
        c.translate(0, -1.02); c.rotate(wk * 0.5);
        const sahne = [[-0.2, -0.03, 0.13], [0.2, -0.03, 0.13], [0, -0.06, 0.17], [-0.1, -0.15, 0.12], [0.1, -0.15, 0.12]].map(([a, b, q]) => c => circ(c, a, b, q));
        rand(c, l, [...sahne, c => circ(c, wk * 0.3, -0.31, 0.145)]); for (const s of sahne) { s(c); c.fillStyle = "#fff6e6"; c.fill(); }
        c.beginPath(); c.arc(0, -0.05, 0.14, 0.3, 2.4); c.lineWidth = 0.04; c.strokeStyle = "#f0c9a0"; c.stroke();
        c.translate(wk * 0.3, -0.31); c.rotate(wk); circ(c, 0, 0, 0.145); const g = c.createRadialGradient(-0.05, -0.05, 0.01, 0, 0, 0.16); g.addColorStop(0, "#ff7a7a"); g.addColorStop(0.5, "#f0263f"); g.addColorStop(1, "#a80f2c"); c.fillStyle = g; c.fill(); ink(c, l);
        c.beginPath(); c.moveTo(0.01, -0.1); c.quadraticCurveTo(0.05, -0.17, 0.15, -0.16); c.lineWidth = 0.045 + l; c.strokeStyle = INK; c.stroke(); c.lineWidth = 0.035; c.strokeStyle = "#5ddb6a"; c.stroke(); circ(c, -0.055, -0.045, 0.035); c.fillStyle = "#fff"; c.fill();
      });
    } },

  { idee: "Kugel-Donut: eine Kugel wird vernascht und ploppt nach",
    draw(ctx, f, x, y, r, t, lw, L) {
      if (L !== "back") return;
      const z = S(t), n = 10, D = 1.5, u = z / D + 0.6, nr = Math.floor(u), q = u - nr, plop = p => (p >= 1 ? 1 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2);
      const GL = ["#ff6fb5", "#fff3dc", "#54d6c4"];
      // laufende Kugel nr: Biss 1, Biss 2, weg; die vorige wächst wieder nach
      const kug = Array.from({ length: n }, (_, k) => { const j = (k * 1 - nr % n + n) % n, a = k * TAU / n - 0.18; let s = 1, bi = 0; if (j === n - 1) s = plop(Math.min(1, q / 0.3)); if (j === 0) { bi = q < 0.12 ? 0 : q < 0.62 ? 1 : 2; s = q > 0.92 ? 0 : 1; } const w = 0.03 * Math.sin(z * 2.4 - k * 1.257); return { k, a, s: s * (1 + w), bi, p: auf(a, 1.19) }; }).filter(v => v.s > 0.02);
      const bissK = bi => (bi === 0 ? [] : bi === 1 ? [[0.3, 0, 0.17], [0.2, 0.19, 0.12], [0.2, -0.19, 0.12]] : [[0.22, 0, 0.2], [0.08, 0.24, 0.16], [0.08, -0.24, 0.16], [0.02, 0, 0.13]]);
      const R = 0.335, umriss = (bi, rr, plus = 0) => { const kr = bissK(bi); const p = []; for (let i = 0; i < 48; i++) { const a = i * TAU / 48; let e = rr(a); const ux = Math.cos(a), uy = Math.sin(a), ox = bi ? -0.17 : 0; /* Strahl ab der Restmitte */ if (bi) { const B = ux * ox, W = B * B - (ox * ox - e * e); e = -B + Math.sqrt(Math.max(0, W)); for (const [X, Y, g0] of kr) { const g = g0 + plus, dx = X - ox, b2 = ux * dx + uy * Y, d = b2 * b2 - (dx * dx + Y * Y - g * g); if (d > 0 && b2 > 0) e = Math.min(e, Math.max(0.02, b2 - Math.sqrt(d))); } } p.push([ox + ux * e, uy * e]); } return p; };
      raum(ctx, x, y, r, lw, (c, l) => {
        const in1 = (v, fn) => { c.save(); c.translate(...v.p); c.rotate(v.a); c.scale(v.s, v.s); fn(); c.restore(); }, weg = p => { c.beginPath(); p.forEach(w => c.lineTo(...w)); c.closePath(); };
        for (const [b, col] of [[l * 4.6, "#fff"], [l * 2, INK]]) for (const v of kug) in1(v, () => { weg(umriss(v.bi, () => R)); c.lineWidth = b; c.strokeStyle = col; c.stroke(); });
        for (const v of kug) in1(v, () => {
          const gl = GL[v.k % 2 ? 2 : 0], dn = 0.02 * Math.sin(z * 1.5 + v.k * 2);
          const te = umriss(v.bi, () => R), li = c.createLinearGradient(...auf(-2.36 - v.a, R), ...auf(0.78 - v.a, R)); li.addColorStop(0, "#ffd08a"); li.addColorStop(0.5, TEIG); li.addColorStop(1, "#b86a2c"); weg(te); c.fillStyle = v.bi ? KRUME : li; c.fill(); ink(c, l);
          weg(umriss(v.bi, a => 0.255 + (0.028 + dn) * Math.sin(a * 5 + v.k), 0.05)); c.fillStyle = gl; c.fill(); ink(c, l * 0.8);
          if (!v.bi) { const [hx, hy] = auf(-2.36 - v.a, 0.12); circ(c, hx, hy, 0.042); c.fillStyle = "#fff"; c.fill(); for (let i = 0; i < 3; i++) { const [X, Y] = auf(i * 2.1 + v.k - 0.4, 0.1); if (Math.hypot(X - hx, Y - hy) > 0.1) streusel(c, l, X, Y, i * 1.3 + v.k * 2, v.k % 2 ? ["#ffffff", "#ff4d8d"][i % 2] : ["#ffe14d", "#ffffff"][i % 2], 0.85); } }
        });
        // Krümel beim Zubeißen
        const h = q < 0.12 ? 9 : q < 0.62 ? (q - 0.12) * D : (q - 0.62) * D; if (h < 0.4) { const a = nr % n * TAU / n - 0.18, [X, Y] = auf(a, 1.36); for (let i = 0; i < 4; i++) { const w = a + (i - 1.5) * 1.1, d = 0.05 + h * 0.35; circ(c, X + Math.cos(w) * d * 0.6 - Math.cos(a) * 0.05, Y + Math.sin(w) * d + h * h * 1.2, 0.045 * (1 - h / 0.4)); c.fillStyle = KRUME; c.fill(); ink(c, l * 0.7); } }
      });
    } },
];
