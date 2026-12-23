// Rahmen „Orbit“: drei Skizzen. Alle Maße in Einheiten von r (Avatar-Radius), Nullpunkt = Gesichtsmitte
import { INK, TAU, shade, circ } from "/js/ui/render/paint.js";

const S = t => (t === undefined ? 1.3 : t);
const raum = (ctx, x, y, r, lw, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(r, r); fn(ctx, lw / r); ctx.restore(); };
const ink = (c, l) => { c.lineWidth = l; c.strokeStyle = INK; c.stroke(); };
const rand = (c, l, formen) => { for (const [w, col] of [[l * 4.6, "#fff"], [l * 2, INK]]) for (const f of formen) { f(c); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } };
const auf = (w, R) => [Math.cos(w) * R, Math.sin(w) * R];
const zufall = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
const stern = (c, x, y, s, col) => { c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fillStyle = col; c.fill(); };
/** Sterne zwischen zwei Radien, funkeln langsam versetzt */
function sterne(c, n, a, b, z, saat = 0) {
  for (let k = 0; k < n; k++) {
    const w = (k + 0.7 * zufall(k + saat)) * TAU / n, R = a + (b - a) * (0.18 + 0.64 * zufall(k * 3.3 + saat + 5)), [X, Y] = auf(w, R), f = 0.55 + 0.45 * Math.sin(z * 2 + k * 2.4);
    if (k % 3 === 0) stern(c, X, Y, 0.065 + 0.055 * f, k % 2 ? "#ffe680" : "#fff"); else { circ(c, X, Y, 0.022 + 0.013 * f); c.fillStyle = k % 2 ? "#bfe0ff" : "#fff"; c.fill(); }
  }
}
/** Rakete, Nase nach +x, Länge etwa 2 s; k: Flammenstärke */
function rakete(c, l, s, z, k = 1) {
  const fl = (0.75 + 0.2 * Math.sin(z * 11) + 0.1 * Math.sin(z * 17)) * k;
  const flamme = c => { c.beginPath(); c.moveTo(-0.62 * s, -0.3 * s); c.quadraticCurveTo(-1.1 * s, -0.3 * s, (-0.75 - 0.75 * fl) * s, 0); c.quadraticCurveTo(-1.1 * s, 0.3 * s, -0.62 * s, 0.3 * s); c.closePath(); };
  const rumpf = c => { c.beginPath(); c.moveTo(1.1 * s, 0); c.bezierCurveTo(0.7 * s, -0.52 * s, 0, -0.62 * s, -0.68 * s, -0.36 * s); c.lineTo(-0.68 * s, 0.36 * s); c.bezierCurveTo(0, 0.62 * s, 0.7 * s, 0.52 * s, 1.1 * s, 0); c.closePath(); };
  const fl1 = v => c => { c.beginPath(); c.moveTo(0.02 * s, v * 0.4 * s); c.quadraticCurveTo(-0.35 * s, v * 0.95 * s, -0.98 * s, v * 0.86 * s); c.quadraticCurveTo(-0.72 * s, v * 0.6 * s, -0.66 * s, v * 0.28 * s); c.closePath(); };
  rand(c, l, [flamme, fl1(-1), fl1(1), rumpf]);
  flamme(c); c.fillStyle = "#ff8a1f"; c.fill(); c.beginPath(); c.ellipse(-0.74 * s, 0, 0.36 * s * fl, 0.15 * s, 0, 0, TAU); c.fillStyle = "#ffe97a"; c.fill();
  for (const v of [-1, 1]) { fl1(v)(c); c.fillStyle = "#ff3d5e"; c.fill(); ink(c, l); }
  rumpf(c); c.fillStyle = "#fff"; c.fill(); c.save(); c.clip(); c.fillStyle = "#c9d6f2"; c.fillRect(-s, 0.16 * s, 2.2 * s, s); c.fillStyle = "#ff3d5e"; c.beginPath(); c.arc(1.35 * s, 0, 0.75 * s, 0, TAU); c.fill(); c.restore(); rumpf(c); ink(c, l);
  circ(c, 0.12 * s, 0, 0.25 * s); c.fillStyle = "#35c8ff"; c.fill(); ink(c, l * 0.9); circ(c, 0.05 * s, -0.08 * s, 0.075 * s); c.fillStyle = "#fff"; c.fill();
}
/** Ringplanet */
function planet(c, l, s, z, col = "#ff9d3b", ring = "#ffe08a") {
  const kug = c => circ(c, 0, 0, s), bog = (a, b) => c => { c.beginPath(); c.ellipse(0, 0, s * 1.62, s * 0.5, -0.35, a, b); };
  const reif = (a, b) => { bog(a, b)(c); c.lineCap = "butt"; c.lineWidth = s * 0.26 + l * 1.8; c.strokeStyle = INK; c.stroke(); c.lineWidth = s * 0.26; c.strokeStyle = ring; c.stroke(); c.lineCap = "round"; };
  bog(0, TAU)(c); c.lineWidth = s * 0.26 + l * 4.4; c.strokeStyle = "#fff"; c.stroke(); rand(c, l, [kug]); reif(0, TAU);
  kug(c); const g = c.createRadialGradient(-s * 0.4, -s * 0.45, s * 0.1, 0, 0, s * 1.15); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.35)); c.fillStyle = g; c.fill();
  c.save(); kug(c); c.clip(); c.lineWidth = s * 0.2; c.strokeStyle = shade(col, -0.22); for (const v of [-0.45, 0.62]) { c.beginPath(); c.ellipse(0, v * s, s * 1.2, s * 0.25, -0.35, 0, Math.PI); c.stroke(); } c.restore(); kug(c); ink(c, l);
  reif(-0.12, Math.PI + 0.12); circ(c, -s * 0.42, -s * 0.48, s * 0.16); c.fillStyle = "#fff"; c.fill(); void z;
}
const nacht = (c, R) => { const g = c.createLinearGradient(-R, -R, R, R); g.addColorStop(0, "#5a3bd1"); g.addColorStop(0.45, "#2a2478"); g.addColorStop(1, "#101447"); return g; };

export const varianten = [
  { idee: "Sternenring, Rakete jagt den Planeten",
    draw(ctx, f, x, y, r, t, lw, L) {
      const z = S(t), wp = z * 0.55 - 0.75, wr = wp + Math.PI + 0.75 * Math.sin(z * 0.8), wrv = 0.55 + 0.6 * Math.cos(z * 0.8);
      raum(ctx, x, y, r, lw, (c, l) => {
        if (L === "back") {
          rand(c, l, [c => circ(c, 0, 0, 1.36)]);
          circ(c, 0, 0, 1.36); c.fillStyle = nacht(c, 1.36); c.fill();
          c.lineWidth = 0.05; c.strokeStyle = "#8f7bff"; circ(c, 0, 0, 1.31); c.stroke(); c.lineWidth = 0.045; c.strokeStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(0, 0, 1.31, Math.PI * 1.08, Math.PI * 1.55); c.stroke();
          c.beginPath(); c.arc(0, 0, 1.14, 0, TAU); c.setLineDash([0.001, 0.1]); c.lineWidth = 0.028; c.strokeStyle = "rgba(170,190,255,.6)"; c.stroke(); c.setLineDash([]);
          sterne(c, 24, 0.95, 1.29, z); circ(c, 0, 0, 1.36); ink(c, l); return;
        }
        // Schweif folgt der Bahn
        for (let k = 9; k > 0; k--) { const [X, Y] = auf(wr - 0.28 - k * 0.085 * (0.7 + wrv * 0.5), 1.2); circ(c, X, Y, 0.12 * (1 - k / 11)); c.fillStyle = k < 4 ? "#ffd84a" : k < 7 ? "#ff8a3d" : "#ff5c9a"; c.globalAlpha = 1 - k / 12; c.fill(); } c.globalAlpha = 1;
        c.save(); c.translate(...auf(wp, 1.22)); planet(c, l, 0.19, z); c.restore();
        c.save(); c.translate(...auf(wr, 1.21)); c.rotate(wr + Math.PI / 2 + 0.06 * Math.sin(z * 3)); rakete(c, l, 0.29, z, 0.7 + 0.4 * Math.max(0, wrv)); c.restore();
      });
    } },

  { idee: "Dein Kopf ist der Planet, Ring und Rakete fliegen herum",
    draw(ctx, f, x, y, r, t, lw, L) {
      const z = S(t), K = -0.2, A = 1.3, B = 0.42, H = 0.5, w = z * 1.05 + 0.2;
      const ort = a => { const u = Math.cos(a) * A, v = Math.sin(a) * B; return [u * Math.cos(K) - v * Math.sin(K), H + u * Math.sin(K) + v * Math.cos(K)]; };
      const reif = (c, l, a, b) => { const e = () => { c.beginPath(); c.ellipse(0, H, A, B, K, a, b); }; c.lineCap = "butt";
        for (const [q, col] of [[0.2 + l * 5, "#fff"], [0.2 + l * 2, INK], [0.2, "#7a5cff"], [0.1, "#35d0ff"], [0.028, "#eafcff"]]) { e(); c.lineWidth = q; c.strokeStyle = col; c.stroke(); } c.lineCap = "round"; };
      const ding = (c, l, a, was) => { const [X, Y] = ort(a), g = 0.82 + 0.22 * Math.sin(a); c.save(); c.translate(X, Y); if (was) { const [X2, Y2] = ort(a + 0.02); c.rotate(Math.atan2(Y2 - Y, X2 - X)); rakete(c, l, 0.27 * g, z); } else planet(c, l, 0.17 * g, z, "#ff5fa2", "#ffe08a"); c.restore(); };
      const schweif = (c, a, vorn) => { for (let k = 10; k > 0; k--) { const q = a - 0.28 - k * 0.075; if ((Math.sin(q) > 0) !== vorn) continue; const [X, Y] = ort(q); circ(c, X, Y, 0.09 * (1 - k / 12)); c.globalAlpha = 1 - k / 13; c.fillStyle = k < 5 ? "#ffe14d" : "#ff8a3d"; c.fill(); } c.globalAlpha = 1; };
      raum(ctx, x, y, r, lw, (c, l) => {
        const vr = Math.sin(w) > 0, vp = Math.sin(w + Math.PI) > 0;
        if (L === "back") {
          rand(c, l, [c => circ(c, 0, -0.06, 1.24)]); circ(c, 0, -0.06, 1.24); c.fillStyle = nacht(c, 1.24); c.fill();
          c.save(); c.translate(0, -0.06); c.beginPath(); c.arc(0, 0, 1.17, Math.PI * 1.08, Math.PI * 1.5); c.lineWidth = 0.05; c.strokeStyle = "rgba(255,255,255,.8)"; c.stroke(); c.rotate(z * 0.05); sterne(c, 20, 0.9, 1.18, z, 7); c.restore();
          reif(c, l, Math.PI, TAU); schweif(c, w, false); if (!vr) ding(c, l, w, true); if (!vp) ding(c, l, w + Math.PI, false); return;
        }
        reif(c, l, -0.02, Math.PI + 0.02); schweif(c, w, true); if (vp) ding(c, l, w + Math.PI, false); if (vr) ding(c, l, w, true);
      });
    } },

  { idee: "Rakete malt den Ring mit ihrem Sternenschweif",
    draw(ctx, f, x, y, r, t, lw, L) {
      const z = S(t), w = z * 0.7 - 1.75, N = 26, LEN = 4.75;
      // Schweif aus Wolkenballen: vorn schmal, dick in der Mitte, läuft spitz aus
      const ball = Array.from({ length: N }, (_, k) => { const u = k / (N - 1), a = w - 0.34 - u * LEN, d = 0.05 + 0.17 * Math.sin(Math.pow(u, 0.62) * Math.PI) ** 0.8 + 0.014 * Math.sin(k * 2.3 + z * 2.4); return { u, a, p: auf(a, 1.21 + (k % 2 ? 0.035 : -0.02)), d }; });
      const farbe = u => { const F = [[255, 224, 92], [255, 122, 60], [240, 62, 150], [98, 60, 214], [38, 34, 120]], q = Math.min(3.999, u * 5.2), i = Math.floor(q), m = q - i; return `rgb(${F[i].map((v, j) => Math.round(v + (F[i + 1][j] - v) * m)).join(",")})`; };
      raum(ctx, x, y, r, lw, (c, l) => {
        if (L === "back") {
          rand(c, l, ball.map(b => c => circ(c, b.p[0], b.p[1], b.d)));
          for (const b of [...ball].reverse()) { circ(c, b.p[0], b.p[1], b.d + 0.004); c.fillStyle = farbe(b.u); c.fill(); }
          for (const b of ball) if (b.u > 0.05 && b.u < 0.9 && b.p[0] + b.p[1] < 0.3) { circ(c, b.p[0] - b.d * 0.35, b.p[1] - b.d * 0.4, b.d * 0.24); c.fillStyle = "rgba(255,255,255,.4)"; c.fill(); }
          ball.forEach((b, k) => { if (b.u > 0.3 && k % 2 === 0) { const q = 0.6 + 0.4 * Math.sin(z * 2.2 + k * 1.9); stern(c, b.p[0] + 0.05 * Math.sin(k * 5), b.p[1] + 0.05 * Math.cos(k * 3), 0.06 + 0.06 * q, k % 4 ? "#fff" : "#ffe680"); } });
          return;
        }
        c.save(); c.translate(...auf(w + 0.86, 1.24 + 0.03 * Math.sin(z * 1.7))); planet(c, l, 0.155, z, "#35c8ff", "#ffe08a"); c.restore();
        c.save(); c.translate(...auf(w, 1.2)); c.rotate(w + Math.PI / 2 + 0.08 + 0.05 * Math.sin(z * 2.6)); rakete(c, l, 0.33, z, 0.8); c.restore();
      });
    } },
];
