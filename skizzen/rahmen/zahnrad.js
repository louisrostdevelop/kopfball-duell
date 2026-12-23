// Rahmen "Zahnrad": Messing-Zahnräder, die wirklich ineinandergreifen, Dampfwölkchen und ein Manometer.
// Einheit = r, Mitte 0/0. Zahnstellung wird aus Zähnezahl und Berührungswinkel gerechnet, nie geschätzt.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, RAD = PI / 180, STILL = 1.6, TAKT = 4;
const MESS = "#ffc53a", KUPF = "#f0884a", STAHL = "#a9b9d8", ROT = "#ff4d5e", DUNKEL = { [MESS]: "#d9780f", [KUPF]: "#a8452a", [STAHL]: "#5f72a6" };
const klemm = v => Math.min(1, Math.max(0, v)), weich = v => (v = klemm(v), v * v * (3 - 2 * v));
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
function einheit(ctx, x, y, r, lw, fn) { ctx.save(); ctx.translate(x, y); ctx.scale(r, r); ctx.lineJoin = ctx.lineCap = "round"; fn(ctx, lw / r); ctx.restore(); }
const metall = (c, x, y, r, col) => { const g = c.createLinearGradient(x - r * 0.8, y - r * 0.8, x + r * 0.8, y + r * 0.8); g.addColorStop(0, shade(col, 0.6)); g.addColorStop(0.42, col); g.addColorStop(1, DUNKEL[col]); return g; };
function rand(c, wege, lw) { c.strokeStyle = "#fff"; c.lineWidth = lw * 4; wege.forEach(w => { w(); c.stroke(); }); c.strokeStyle = INK; c.lineWidth = lw * 1.9; wege.forEach(w => { w(); c.stroke(); }); }

/** Zahnkranz: n Zähne, Teilkreis rt, Drehung a (Zahnmitte bei a) */
function zahnPfad(c, x, y, rt, n, a, z) {
  const st = TAU / n, ri = rt - z, ra = rt + z * 0.85; c.beginPath();
  for (let k = 0; k < n; k++) { const m = a + k * st; [[ri, -0.33], [ra, -0.17], [ra, 0.17], [ri, 0.33]].forEach(([q, d]) => c.lineTo(x + Math.cos(m + d * st) * q, y + Math.sin(m + d * st) * q)); }
  c.closePath();
}
/** Rad { x, y, rt, n, a, z, col }, Rand zuvor mit rand() zeichnen */
const weg = (c, g) => () => zahnPfad(c, g.x, g.y, g.rt, g.n, g.a, g.z);
function rad(c, g, lw, speichen = 0) {
  const { x, y, rt, a, z, col } = g, ri = rt - z; weg(c, g)(); c.fillStyle = metall(c, x, y, rt, col); c.fill();
  if (speichen) { for (let k = 0; k < speichen; k++) { const m = a + (k + 0.5) * TAU / speichen, d = PI / speichen * 0.62; c.beginPath(); c.arc(x, y, ri * 0.74, m - d, m + d); c.arc(x, y, ri * 0.42, m + d * 0.75, m - d * 0.75, true); c.closePath(); c.fillStyle = "#3a2550"; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.7; c.stroke(); } }
  else { circ(c, x, y, ri * 0.66); c.fillStyle = shade(col, -0.2); c.fill(); }
  c.beginPath(); c.arc(x, y, ri * 0.87, PI * 1.05, PI * 1.65); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = ri * 0.11; c.stroke();
  circ(c, x, y, ri * 0.3); c.fillStyle = shade(col, 0.45); c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke();
  c.beginPath(); c.moveTo(x - Math.cos(a) * ri * 0.17, y - Math.sin(a) * ri * 0.17); c.lineTo(x + Math.cos(a) * ri * 0.17, y + Math.sin(a) * ri * 0.17); c.lineWidth = lw * 0.8; c.stroke();
}
/** Drehwinkel des Nachbarn h, damit seine Zähne in die Lücken von g greifen */
function greif(g, h) { const al = Math.atan2(h.y - g.y, h.x - g.x), p = (al - g.a) * g.n / TAU; h.a = al + PI - (0.5 - p) * TAU / h.n; return h; }
/** Dampfwölkchen: steigt von x/y in Richtung w auf, wächst, verblasst; k 0..1 */
function dampf(c, x, y, w, weit, s, k, lw) {
  if (k <= 0 || k >= 1) return; const q = 1 - (1 - k) * (1 - k), px = x + Math.cos(w) * weit * q, py = y + Math.sin(w) * weit * q, g = s * (0.45 + 0.55 * q) * (1 - 0.65 * weich((k - 0.65) / 0.35)), al = Math.min(1, k * 8) * (1 - weich((k - 0.82) / 0.18));
  const b = [[0, 0, 1], [-0.85, 0.28, 0.66], [0.85, 0.24, 0.7], [0.2, -0.55, 0.62]], z = d => { c.beginPath(); b.forEach(([u, v, m]) => { c.moveTo(px + u * g + m * g + d, py + v * g); c.arc(px + u * g, py + v * g, m * g + d, 0, TAU); }); };
  c.save(); c.globalAlpha = al; z(lw * 0.95); c.fillStyle = INK; c.fill(); z(0); c.fillStyle = "#dbe9ff"; c.fill(); c.beginPath(); b.forEach(([u, v, m]) => { const xx = px + u * g - g * 0.1, yy = py + v * g - g * 0.14; c.moveTo(xx + m * g * 0.8, yy); c.arc(xx, yy, m * g * 0.8, 0, TAU); }); c.fillStyle = "#fff"; c.fill(); c.restore();
}
/** Druck 0..1: steigt langsam, wird abgelassen */
const druck = t => { const u = (t % TAKT) / TAKT; return u < 0.72 ? 0.12 + weich(u / 0.72) * 0.82 : 0.94 - weich((u - 0.72) / 0.16) * 0.82; };
function manometer(c, x, y, s, p, t, lw) {
  const zit = p > 0.8 ? Math.sin(t * 34) * 0.035 : 0; circ(c, x, y, s); c.fillStyle = metall(c, x, y, s, MESS); c.fill();
  circ(c, x, y, s * 0.76); c.fillStyle = "#fffaf0"; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.8; c.stroke(); c.lineCap = "butt";
  [["#36c96b", 0, 0.42], ["#ffc928", 0.42, 0.72], [ROT, 0.72, 1]].forEach(([col, a, b]) => { c.beginPath(); c.arc(x, y, s * 0.57, PI * (0.82 + a * 1.36), PI * (0.82 + b * 1.36)); c.strokeStyle = col; c.lineWidth = s * 0.24; c.stroke(); }); c.lineCap = "round";
  const w = PI * (0.82 + (p + zit) * 1.36), e = polar(w, s * 0.6); c.beginPath(); c.moveTo(x - e[0] * 0.25, y - e[1] * 0.25); c.lineTo(x + e[0], y + e[1]); c.strokeStyle = INK; c.lineWidth = Math.max(lw, s * 0.13); c.stroke(); circ(c, x, y, s * 0.15); c.fillStyle = INK; c.fill();
  c.beginPath(); c.arc(x, y, s * 0.88, PI * 1.08, PI * 1.6); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = s * 0.09; c.stroke();
}
function niete(c, x, y, s, col) { circ(c, x, y, s); c.fillStyle = shade(col, -0.45); c.fill(); circ(c, x - s * 0.2, y - s * 0.22, s * 0.6); c.fillStyle = shade(col, 0.55); c.fill(); }

const A = {
  idee: "Ein großes Zahnrad als Ring dreht drei kleine Kupferräder, oben zittert das Manometer",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL, p = druck(tt);
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      if (layer === "back") {
        const N = 30, RT = 1.13, G = { x: 0, y: 0, rt: RT, n: N, a: tt * 0.16, z: 0.05, col: MESS }, n = 5, rk = RT * n / N;
        const K = [[38, STAHL], [142, KUPF], [-14, KUPF], [194, STAHL]].map(([w, col]) => { const [a, b] = polar(w * RAD, RT + rk); return greif(G, { x: a, y: b, rt: rk, n, z: 0.05, col }); });
        rand(c, [weg(c, G), ...K.map(g => weg(c, g))], lw);
        K.forEach(g => rad(c, g, lw)); weg(c, G)(); c.fillStyle = metall(c, 0, 0, 1.1, MESS); c.fill();
        circ(c, 0, 0, 1.0); c.strokeStyle = shade(MESS, -0.42); c.lineWidth = 0.05; c.stroke();
        c.beginPath(); c.arc(0, 0, 1.05, PI * 1.02, PI * 1.32); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.035; c.stroke();
        for (let k = 0; k < 10; k++) niete(c, ...polar(G.a + (k + 0.5) * TAU / 10, 1.035), 0.034, MESS); return;
      }
      const u = (tt % TAKT) / TAKT; [-1, 1].forEach(s => [0, 0.09].forEach((v, i) => dampf(c, s * 0.27, -1.24, s > 0 ? -0.35 : PI + 0.35, 0.44 - i * 0.2, 0.15 - i * 0.03, (u - 0.64 - v) / 0.27, lw)));
      [-1, 1].forEach(s => { const d = () => { c.beginPath(); c.roundRect(s > 0 ? 0.16 : -0.33, -1.3, 0.17, 0.12, 0.03); }; rand(c, [d], lw); d(); c.fillStyle = KUPF; c.fill(); });
      const gr = 1 + weich((p - 0.7) / 0.25) * 0.05 * (1 + Math.sin(tt * 17) * 0.3), m = () => circ(c, 0, -1.24, 0.275 * gr); rand(c, [m], lw); manometer(c, 0, -1.24, 0.275 * gr, p, tt, lw);
    });
  },
};

const B = {
  idee: "Der Ring besteht nur aus Zahnrädern: eine Kette, die reihum ineinandergreift, vom Manometer unten angetrieben",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL, p = druck(tt);
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      const MOD = 0.066, ZN = [8, 11, 8, 12, 8, 11, 8, 12, 8], COL = [KUPF, MESS, STAHL, MESS, KUPF, MESS, STAHL, MESS, KUPF], g = [];
      // Kette: jedes Rad so weit auf dem Kreis weiter, dass sich die Teilkreise berühren
      const RM = n => (n > 9 ? 1.115 : 1.2), W = i => { const a = RM(ZN[i]), b = RM(ZN[i + 1]), d = (ZN[i] + ZN[i + 1]) * MOD / 2; return Math.acos((a * a + b * b - d * d) / (2 * a * b)); };
      let ges = 0; for (let i = 0; i < ZN.length - 1; i++) ges += W(i); let w = -PI / 2 - ges / 2;
      ZN.forEach((n, i) => { const [a, b] = polar(w, RM(n)), h = { x: a, y: b, rt: n * MOD / 2, n, z: 0.05, col: COL[i], a: tt * 0.75 }; if (i) greif(g[i - 1], h); g.push(h); if (i < ZN.length - 1) w += W(i); });
      if (layer === "back") {
        const ring = () => circ(c, 0, 0, 1.12); rand(c, [ring, ...g.map(h => weg(c, h))], lw); ring(); c.fillStyle = "#5a3a63"; c.fill();
        g.forEach(h => { weg(c, h)(); c.strokeStyle = INK; c.lineWidth = lw * 1.3; c.stroke(); }); g.forEach(h => rad(c, h, lw, h.n > 9 ? 5 : 0));
        circ(c, 0, 0, 0.98); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); return;
      }
      const u = (tt % TAKT) / TAKT; [-1, 1].forEach(s => [0, 0.1].forEach((v, i) => dampf(c, s * 0.34, 1.2, s > 0 ? -0.2 : PI + 0.2, 0.44 - i * 0.2, 0.15 - i * 0.03, (u - 0.64 - v) / 0.27, lw)));
      const gr = 1 + weich((p - 0.7) / 0.25) * 0.04 * (1 + Math.sin(tt * 17) * 0.3), m = () => circ(c, 0, 1.2, 0.33 * gr), roh = () => { c.beginPath(); c.roundRect(-0.42, 1.1, 0.84, 0.17, 0.05); };
      rand(c, [roh, m], lw); roh(); c.fillStyle = metall(c, 0, 1.18, 0.4, KUPF); c.fill(); m(); c.strokeStyle = INK; c.lineWidth = lw * 1.9; c.stroke(); manometer(c, 0, 1.2, 0.33 * gr, p, tt, lw);
    });
  },
};

const C = {
  idee: "Kleine Dampfmaschine: Kupferrohr mit Kolben und Pleuel, der das Zahnrad dreht, und eine Pfeife, die Wölkchen pustet",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    const tt = t ?? STILL, p = druck(tt);
    einheit(ctx, x, y, r, lw0, (c, lw) => {
      if (layer === "back") {
        const rohr = () => circ(c, 0, 0, 1.17); rand(c, [rohr], lw);
        rohr(); c.strokeStyle = INK; c.lineWidth = lw * 1.9; c.stroke(); c.fillStyle = metall(c, 0, 0, 1.15, KUPF); c.fill();
        c.beginPath(); c.arc(0, 0, 1.115, PI * 1.02, PI * 1.72); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 0.04; c.stroke(); c.beginPath(); c.arc(0, 0, 1.02, PI * 0.1, PI * 0.9); c.strokeStyle = "rgba(60,20,40,.35)"; c.lineWidth = 0.05; c.stroke();
        circ(c, 0, 0, 0.98); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
        [-8, 188, 236, -34].forEach(a => { c.save(); c.rotate(a * RAD); const fl = () => { c.beginPath(); c.roundRect(0.97, -0.075, 0.27, 0.15, 0.04); }; rand(c, [fl], lw * 0.9); fl(); c.fillStyle = metall(c, 1.1, 0, 0.2, MESS); c.fill(); c.restore(); }); return;
      }
      // Pfeife oben rechts, vor der Frisur
      const kopf = () => { c.beginPath(); c.roundRect(-0.14, -1.43, 0.28, 0.13, 0.06); }, hals = () => { c.beginPath(); c.roundRect(-0.085, -1.36, 0.17, 0.27, 0.02); }, sockel = () => { c.beginPath(); c.roundRect(-0.16, -1.17, 0.32, 0.11, 0.04); };
      c.save(); c.rotate(38 * RAD); rand(c, [hals, kopf, sockel], lw); [[hals, KUPF], [kopf, MESS], [sockel, MESS]].forEach(([f2, col]) => { f2(); c.strokeStyle = INK; c.lineWidth = lw * 1.4; c.stroke(); c.fillStyle = col; c.fill(); }); c.beginPath(); c.moveTo(-0.08, -1.385); c.lineTo(0.03, -1.385); c.strokeStyle = "#fff"; c.lineWidth = 0.035; c.stroke(); c.restore();
      const u = (tt % 2) / 2, w38 = -52 * RAD; [0, 0.28, 0.56].forEach((v, i) => dampf(c, ...polar(w38, 1.42), -PI / 2 + 0.5 * (i - 1), 0.16, 0.1 + i * 0.012, ((u + 1 - v) % 1) / 0.75, lw * 0.9));
      // Zahnräder unten rechts, Kolben unten links
      const g = { x: 0.66, y: 0.98, rt: 0.31, n: 11, a: tt * 1.9, z: 0.05, col: MESS }, k0 = { rt: 0.31 * 6 / 11, n: 6, z: 0.05, col: STAHL }, al = -52 * RAD, h = greif(g, { ...k0, x: g.x + Math.cos(al) * (g.rt + k0.rt), y: g.y + Math.sin(al) * (g.rt + k0.rt) });
      const zap = [g.x + Math.cos(g.a) * 0.17, g.y + Math.sin(g.a) * 0.17], ky = 1.2, L = 0.62, kx = zap[0] - Math.sqrt(L * L - (zap[1] - ky) ** 2);
      const zyl = () => { c.beginPath(); c.roundRect(-0.72, ky - 0.16, 0.6, 0.32, 0.07); }, kol = () => { c.beginPath(); c.roundRect(kx - 0.4, ky - 0.055, 0.44, 0.11, 0.05); };
      rand(c, [weg(c, g), weg(c, h), zyl, kol], lw); rad(c, h, lw); rad(c, g, lw, 5);
      kol(); c.strokeStyle = INK; c.lineWidth = lw * 1.9; c.stroke(); c.fillStyle = STAHL; c.fill();
      zyl(); c.strokeStyle = INK; c.lineWidth = lw * 1.9; c.stroke(); { const q = c.createLinearGradient(0, ky - 0.16, 0, ky + 0.16); q.addColorStop(0, "#ff9aa2"); q.addColorStop(0.4, ROT); q.addColorStop(1, "#a51d3c"); c.fillStyle = q; } c.fill();
      c.fillStyle = MESS; [-0.62, -0.25].forEach(v => { c.beginPath(); c.rect(v, ky - 0.16, 0.07, 0.32); c.fill(); }); c.beginPath(); c.moveTo(-0.5, ky - 0.09); c.lineTo(-0.32, ky - 0.09); c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 0.04; c.stroke();
      [[INK, 0.075 + lw * 1.9], ["#e6eefc", 0.075]].forEach(([col, w]) => { c.beginPath(); c.moveTo(kx, ky); c.lineTo(...zap); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }); [[kx, ky], zap].forEach(q => { circ(c, ...q, 0.065); c.fillStyle = ROT; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 0.9; c.stroke(); });
      const [mx, my] = polar(-128 * RAD, 1.2), gr = 1 + weich((p - 0.7) / 0.25) * 0.04, m = () => circ(c, mx, my, 0.31 * gr); rand(c, [m], lw); manometer(c, mx, my, 0.31 * gr, p, tt, lw);
    });
  },
};

export const varianten = [A, B, C];
