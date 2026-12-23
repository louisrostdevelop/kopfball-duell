// Rahmen "Drachenburg": Mauer mit Zinnen, Fähnchen, kleiner Drache wedelt mit dem Schwanz. Einheiten von r (Avatar = 1).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const { sin, cos, PI, max, min } = Math, ROT = "#ff3d5e", BLAU = "#2f8cff";
const raum = (c, x, y, r, lw, fn) => { c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(min(0.085, lw / r), r < 26); c.restore(); };
const linie = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function sticker(c, w, teile) {
  for (const [p] of teile) { p(); linie(c, w * 3.6, "#fff"); }
  for (const [p] of teile) { p(); linie(c, w * 1.9); }
  for (const [p, f] of teile) { p(); c.fillStyle = f; c.fill(); }
}
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
const stein = c => verlauf(c, -1.2, -1.2, 1.2, 1.2, "#eef1fb", "#b4bdd8", "#7480a6");
const FUGE = "rgba(40,50,95,.5)";
const pol = (R, a) => [cos(a) * R, sin(a) * R];
/** Schlauch entlang einer Mittellinie: p = [[x, y, halbeBreite], …] -> Pfad */
function schlauch(c, p) {
  const n = p.length, N = p.map((_, i) => { const a = p[max(0, i - 1)], b = p[min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  return () => { c.beginPath(); p.forEach((q, i) => c.lineTo(q[0] + N[i][0] * q[2], q[1] + N[i][1] * q[2])); for (let i = n - 1; i >= 0; i--) c.lineTo(p[i][0] - N[i][0] * p[i][2], p[i][1] - N[i][1] * p[i][2]); c.closePath(); };
}
/** Runde Mauer mit Fugen */
function mauerring(c, a, b, w, klein) {
  c.beginPath(); c.arc(0, 0, b, 0, TAU); c.arc(0, 0, a, TAU, 0, true); c.closePath(); c.fillStyle = stein(c); c.fill();
  const m = (a + b) / 2; if (!klein) { circ(c, 0, 0, m); linie(c, 0.032, FUGE); for (let k = 0; k < 22; k++) { const q = (k + 0.5) * TAU / 22; for (const [i, o, d] of [[a, m, 0], [m, b, TAU / 44]]) { c.beginPath(); c.moveTo(...pol(i, q + d)); c.lineTo(...pol(o, q + d)); linie(c, 0.032, FUGE); } } }
  circ(c, 0, 0, a); linie(c, w);
}
/** Fähnchen weht nach s; Fuß bei 0/0, Höhe h */
function fahne(c, h, s, col, t, w, k = 0) {
  const p = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); }, y = u => sin(t * 5 + k - u * 2.6) * 0.035 * u, b = h * 0.8;
  const tuch = () => { c.beginPath(); c.moveTo(0, -h); c.quadraticCurveTo(s * b * 0.5, -h * 0.98 + y(0.6), s * b, -h * 0.72 + y(1.2)); c.quadraticCurveTo(s * b * 0.5, -h * 0.55 + y(0.8), 0, -h * 0.46); c.closePath(); };
  p(); linie(c, 0.05 + w * 3, "#fff"); tuch(); linie(c, w * 3.2, "#fff"); p(); linie(c, 0.04 + w * 1.5); tuch(); linie(c, w * 1.8); p(); linie(c, 0.045, "#ffd65c"); tuch(); c.fillStyle = col; c.fill();
}
function auge(c, x, y, s, w, zu, bx = 0, by = 0) {
  if (zu) { c.beginPath(); c.arc(x, y - s * 0.2, s * 0.8, 0.12 * PI, 0.88 * PI); linie(c, max(0.035, w * 0.8)); return; }
  circ(c, x, y, s); c.fillStyle = "#fff"; c.fill(); linie(c, w * 0.7); circ(c, x + bx * s, y + by * s, s * 0.6); c.fillStyle = INK; c.fill(); circ(c, x + bx * s - s * 0.2, y + by * s - s * 0.25, s * 0.22); c.fillStyle = "#fff"; c.fill();
}
/** Schwanzspitze als Herzblatt */
const spitze = (c, x, y, a, s) => () => { c.beginPath(); const P = (u, v) => [x + cos(a) * u * s - sin(a) * v * s, y + sin(a) * u * s + cos(a) * v * s]; c.moveTo(...P(1.5, 0)); c.quadraticCurveTo(...P(0.7, 0.3), ...P(-0.25, 0.95)); c.quadraticCurveTo(...P(0.1, 0.3), ...P(-0.1, 0)); c.quadraticCurveTo(...P(0.1, -0.3), ...P(-0.25, -0.95)); c.quadraticCurveTo(...P(0.7, -0.3), ...P(1.5, 0)); c.closePath(); };
const zacken = (c, p, von, bis, n, h, seite) => Array.from({ length: n }, (_, k) => { const f = von + (bis - von) * k / (n - 1), i = Math.round(f * (p.length - 1)), a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / d, ty = (b[1] - a[1]) / d, nx = ty * seite, ny = -tx * seite, q = p[i], H = h * (0.7 + 0.3 * sin(k / (n - 1) * PI)); return () => { c.beginPath(); c.moveTo(q[0] + nx * q[2] * 0.7 - tx * H * 0.65, q[1] + ny * q[2] * 0.7 - ty * H * 0.65); c.lineTo(q[0] + nx * (q[2] + H), q[1] + ny * (q[2] + H)); c.lineTo(q[0] + nx * q[2] * 0.7 + tx * H * 0.65, q[1] + ny * q[2] * 0.7 + ty * H * 0.65); c.closePath(); }; });
/** Drachenkopf von der Seite, Schnauze nach -x, liegt bei 0/0 auf */
function kopfSeite(c, w, col, bauch, horn, zu, klein) {
  const k = () => { c.beginPath(); c.moveTo(0.2, 0.06); c.bezierCurveTo(0.27, -0.22, 0.1, -0.36, -0.06, -0.33); c.bezierCurveTo(-0.16, -0.31, -0.18, -0.22, -0.24, -0.2); c.bezierCurveTo(-0.42, -0.19, -0.42, 0.06, -0.26, 0.07); c.closePath(); };
  const h = (x, r) => () => { c.save(); c.translate(x, -0.28); c.rotate(r); c.beginPath(); c.moveTo(-0.06, 0.04); c.quadraticCurveTo(-0.02, -0.14, 0.1, -0.17); c.quadraticCurveTo(0.08, -0.04, 0.07, 0.05); c.closePath(); c.restore(); };
  sticker(c, w, [[h(0.1, 0.25), horn], [h(-0.01, 0), horn], [k, col]]);
  c.save(); k(); c.clip(); c.beginPath(); c.ellipse(-0.24, 0.1, 0.3, 0.1, 0, 0, TAU); c.fillStyle = bauch; c.fill(); c.restore();
  circ(c, -0.33, -0.12, 0.024); c.fillStyle = INK; c.fill();
  if (!klein) { c.beginPath(); c.moveTo(-0.3, 0.0); c.quadraticCurveTo(-0.16, 0.03, -0.1, -0.05); linie(c, 0.034); }
  circ(c, 0.05, -0.05, 0.05); c.fillStyle = "rgba(255,90,110,.6)"; c.fill();
  auge(c, -0.05, -0.17, 0.095, w, zu, -0.22, 0.1);
}

const A = {
  idee: "Runde Mauer, der Drache liegt bäuchlings oben auf",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.5;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx;
      if (L === "back") {
        const n = 16, zin = Array.from({ length: n }, (_, k) => { const a = PI / 2 + k * TAU / n, d = 0.115; return [() => { c.beginPath(); c.moveTo(...pol(1.15, a - d)); c.lineTo(...pol(1.38, a - d)); c.lineTo(...pol(1.38, a + d)); c.lineTo(...pol(1.15, a + d)); c.closePath(); }, stein(c)]; });
        sticker(c, w, [...zin, [() => circ(c, 0, 0, 1.24), stein(c)]]); mauerring(c, 1, 1.24, w, klein); return;
      }
      for (const s of [-1, 1]) { c.save(); c.translate(s * 1.27, s < 0 ? -0.12 : 0.36); c.rotate(s * 0.06); fahne(c, 0.46, -s, s < 0 ? ROT : BLAU, z, w, s); c.restore(); }
      // Drache folgt der Rundung: Kopf links, Schwanz hängt rechts herunter
      const wd = sin(z * 3.4), at = sin(z * 1.7) * 0.012, p = [];
      for (let i = 0; i <= 34; i++) { const u = i / 34, a = -PI / 2 - 0.5 + u * 1.62, sw = max(0, u - 0.55) / 0.45, R = 1.24 + at + 0.02 * sin(u * PI) + sw * sw * (0.07 + 0.15 * wd); p.push([...pol(R, a - sw * sw * 0.17 * wd), 0.045 + 0.145 * Math.pow(max(0, sin(min(1, u * 1.15 + 0.2) * PI)), 0.8) * (1 - sw * 0.5) + (u < 0.5 ? 0.02 : 0)]); }
      const e = p[34], v = p[32], G = "#46c46a", D = "#1f9a52";
      sticker(c, w, [...zacken(c, p, 0.16, 0.86, 7, 0.1, 1).map(q => [q, "#ffb02e"]), [spitze(c, e[0], e[1], Math.atan2(e[1] - v[1], e[0] - v[0]), 0.13), "#ffb02e"], [schlauch(c, p), verlauf(c, 0, -1.5, 0, -0.9, "#7fe68f", G, D)]]);
      // Pfoten halten sich fest
      for (const [a, s] of [[-PI / 2 - 0.2, 1], [-PI / 2 + 0.36, 1]]) { const [px, py] = pol(1.13, a), h = () => { c.beginPath(); c.ellipse(px, py, 0.1, 0.13, a + PI / 2, 0, TAU); }; h(); linie(c, w * 1.8); h(); c.fillStyle = G; c.fill(); void s; }
      // Flügelchen zuckt
      c.save(); c.translate(0.12, -1.3); c.rotate(0.18 + wd * 0.07); const fl = () => { c.beginPath(); c.moveTo(-0.08, 0.06); c.quadraticCurveTo(-0.06, -0.18, 0.2, -0.22); c.quadraticCurveTo(0.2, -0.12, 0.32, -0.08); c.quadraticCurveTo(0.24, -0.02, 0.26, 0.07); c.quadraticCurveTo(0.12, 0.02, -0.08, 0.06); c.closePath(); }; fl(); linie(c, w * 1.8); fl(); c.fillStyle = "#ffb02e"; c.fill(); c.restore();
      c.save(); c.translate(-0.56, -1.07 + at); c.rotate(-0.38); kopfSeite(c, w, G, "#fff0b0", "#fff3d0", z % 3.2 > 2.95, klein); c.restore();
      // Rauchwölkchen aus der Nase
      const q = (z * 0.45) % 1; for (let k = 0; k < 2; k++) { const u = q - k * 0.16; if (u <= 0 || u > 0.75) continue; c.globalAlpha = min(1, (0.75 - u) * 4); circ(c, -0.98 - u * 0.12, -0.92 - u * 0.4, 0.04 + u * 0.08); c.fillStyle = "#fff"; c.fill(); linie(c, w * 0.6); c.globalAlpha = 1; }
    });
  },
};

const B = {
  idee: "Burg mit zwei Türmen, der Drache breitet die Flügel aus",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.4;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx, wd = sin(z * 3), O = "#ff6a3d", H = "#ffd98a";
      if (L === "back") {
        // Flügel und Schwanz hinter der Mauer
        const auf = 0.05 + 0.1 * sin(z * 2.2);
        const fl = s => [() => { const R = (u, v) => { const a = -auf * s, X = s * u, Y = v + 1.1; return [X * cos(a) - Y * sin(a), X * sin(a) + Y * cos(a) - 1.1]; }; c.beginPath(); c.moveTo(...R(0.1, -1.0)); c.quadraticCurveTo(...R(0.25, -1.42), ...R(0.72, -1.36)); c.quadraticCurveTo(...R(0.7, -1.22), ...R(0.82, -1.1)); c.quadraticCurveTo(...R(0.62, -1.12), ...R(0.55, -0.96)); c.closePath(); }, s < 0 ? "#ffc04a" : "#f79a28"];
        for (const s of [-1, 1]) { c.save(); c.translate(s * 1.12, -0.88); fahne(c, 0.24, -s, s < 0 ? ROT : BLAU, z, w * 0.9, s); c.restore(); }
        sticker(c, w, [fl(-1), fl(1)]);
        for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.2, -1.08); c.quadraticCurveTo(s * 0.35, -1.3, s * 0.68, -1.32 - auf * 0.6); linie(c, 0.035, "#b8541a"); }
        const turm = s => [[() => { c.beginPath(); c.roundRect(s * 1.12 - 0.2, -0.55, 0.4, 1.35, 0.04); }, verlauf(c, s * 1.12 - 0.2, 0, s * 1.12 + 0.2, 0, "#eef1fb", "#b4bdd8", "#7f8aae")]], dach = s => () => { c.beginPath(); c.moveTo(s * 1.12, -0.96); c.quadraticCurveTo(s * 1.12 + 0.1, -0.68, s * 1.12 + 0.28, -0.5); c.lineTo(s * 1.12 - 0.28, -0.5); c.quadraticCurveTo(s * 1.12 - 0.1, -0.68, s * 1.12, -0.96); c.closePath(); };
        const fuss = () => { c.beginPath(); c.moveTo(-1.2, 0.7); c.lineTo(1.2, 0.7); c.lineTo(0.98, 1.12); c.quadraticCurveTo(0, 1.68, -0.98, 1.12); c.closePath(); };
        sticker(c, w, [[() => circ(c, 0, 0, 1.18), stein(c)], [fuss, verlauf(c, -1, 0.7, 1, 1.4, "#dfe4f4", "#aab4d2", "#7480a6")], ...turm(-1), ...turm(1), [dach(-1), verlauf(c, -1.4, 0, -0.85, 0, "#8f7bff", "#5b45d6")], [dach(1), verlauf(c, 0.85, 0, 1.4, 0, "#8f7bff", "#5b45d6")]]);
        mauerring(c, 1, 1.18, w, klein);
        for (const s of [-1, 1]) { dach(s)(); linie(c, w * 0.8); c.beginPath(); c.roundRect(s * 1.12 - 0.2, -0.5, 0.4, 1.3, 0.04); c.fillStyle = verlauf(c, s * 1.12 - 0.2, 0, s * 1.12 + 0.2, 0, "#eef1fb", "#b4bdd8", "#7f8aae"); c.fill(); linie(c, w * 0.8);
          for (const [fy, i] of [[-0.24, 0], [0.24, 1]]) { const an = 0.75 + 0.25 * sin(z * 3 + i * 2 + s); c.beginPath(); c.moveTo(s * 1.16 - 0.07, fy + 0.12); c.lineTo(s * 1.16 - 0.07, fy); c.arc(s * 1.16, fy, 0.07, PI, 0); c.lineTo(s * 1.16 + 0.07, fy + 0.12); c.closePath(); c.fillStyle = `rgb(255,${170 + an * 50 | 0},${50 + an * 60 | 0})`; c.fill(); linie(c, w * 0.8); }
          if (!klein) for (const [a, b] of [[-0.12, 0.05], [0.06, 0.5], [-0.1, 0.62]]) { c.beginPath(); c.moveTo(s * 1.12 + a - 0.05, b); c.lineTo(s * 1.12 + a + 0.05, b); linie(c, 0.034, FUGE); } }
        return;
      }
      // Torhaus mit Zinnen vorn unten
      const zin = [-0.62, -0.31, 0, 0.31, 0.62].map(q => [() => { c.beginPath(); c.roundRect(q - 0.095, 0.93 + 0.02 * cos(q * 4), 0.19, 0.22, 0.025); }, "#cfd6ea"]);
      sticker(c, w, [...zin, [() => { c.beginPath(); c.moveTo(-0.76, 1.08); c.lineTo(0.76, 1.08); c.lineTo(0.72, 1.26); c.quadraticCurveTo(0, 1.6, -0.72, 1.26); c.closePath(); }, verlauf(c, -0.7, 1, 0.7, 1.4, "#e4e9f7", "#b4bdd8", "#8490b4")]]);
      c.beginPath(); c.moveTo(-0.15, 1.41); c.lineTo(-0.15, 1.27); c.arc(0, 1.27, 0.15, PI, 0); c.lineTo(0.15, 1.41); c.closePath(); c.fillStyle = "#7a4a2a"; c.fill(); linie(c, w * 0.9);
      if (!klein) { c.beginPath(); c.moveTo(0, 1.13); c.lineTo(0, 1.41); linie(c, 0.034); circ(c, 0.05, 1.3, 0.022); c.fillStyle = "#ffd65c"; c.fill(); for (const [a, b] of [[-0.5, 1.2], [-0.33, 1.32], [0.33, 1.2], [0.5, 1.29]]) { c.beginPath(); c.moveTo(a - 0.07, b); c.lineTo(a + 0.07, b); linie(c, 0.034, FUGE); } }
      // Schwanz hängt rechts über die Mauer und wedelt
      const p = []; for (let i = 0; i <= 20; i++) { const u = i / 20; p.push([0.2 + u * 0.42 + sin(u * 3.2) * 0.03 + u * u * 0.1 * wd, -1.12 + 0.12 * u + sin(u * PI) * 0.05 - u * u * (0.12 + 0.09 * wd), 0.1 - u * 0.06]); }
      const e = p[20], v = p[17], kipp = sin(z * 1.1) * 0.07;
      sticker(c, w, [[spitze(c, e[0], e[1], Math.atan2(e[1] - v[1], e[0] - v[0]), 0.115), "#ffc04a"], [schlauch(c, p), O]]);
      // Kopf von vorn, Kinn auf den Pfoten
      c.save(); c.translate(0, -1.1 + 0.012 * sin(z * 1.7)); c.rotate(kipp);
      const horn = s => [() => { c.beginPath(); c.moveTo(s * 0.1, -0.24); c.quadraticCurveTo(s * 0.12, -0.38, s * 0.27, -0.41); c.quadraticCurveTo(s * 0.27, -0.27, s * 0.22, -0.16); c.closePath(); }, "#fff3d0"], ohr = s => [() => { c.beginPath(); c.moveTo(s * 0.24, -0.16); c.quadraticCurveTo(s * 0.36, -0.2, s * 0.43, -0.14); c.quadraticCurveTo(s * 0.38, -0.03, s * 0.24, -0.02); c.closePath(); }, "#ffc04a"];
      const k = () => { c.beginPath(); c.moveTo(0, -0.31); c.bezierCurveTo(0.24, -0.31, 0.3, -0.16, 0.29, -0.02); c.bezierCurveTo(0.28, 0.16, 0.12, 0.17, 0, 0.17); c.bezierCurveTo(-0.12, 0.17, -0.28, 0.16, -0.29, -0.02); c.bezierCurveTo(-0.3, -0.16, -0.24, -0.31, 0, -0.31); c.closePath(); };
      sticker(c, w, [horn(-1), horn(1), ohr(-1), ohr(1), [k, verlauf(c, -0.2, -0.3, 0.2, 0.2, "#ff9a63", O, "#e0452a")]]);
      c.beginPath(); c.ellipse(0, 0.06, 0.2, 0.095, 0, 0, TAU); c.fillStyle = H; c.fill();
      for (const s of [-1, 1]) { circ(c, s * 0.06, 0.03, 0.022); c.fillStyle = INK; c.fill(); auge(c, s * 0.13, -0.11, 0.095, w, z % 3.4 > 3.15, sin(z * 0.9) * 0.25, 0.15); }
      if (!klein) { c.beginPath(); c.arc(0, 0.06, 0.07, 0.15 * PI, 0.85 * PI); linie(c, 0.034); } c.restore();
      for (const s of [-1, 1]) { const h = () => { c.beginPath(); c.ellipse(s * 0.26, -0.96, 0.1, 0.075, 0, 0, TAU); }; h(); linie(c, w * 1.8); h(); c.fillStyle = O; c.fill(); }
    });
  },
};

const C = {
  idee: "Der Drache ist der Ring und schläft auf der Mauer",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.5;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx, wd = sin(z * 3.2), M = "#7a5cff", at = sin(z * 1.6), p = [];
      for (let i = 0; i <= 80; i++) { const u = i / 80, sw = max(0, u - 0.78) / 0.22, a = PI * 0.86 + u * PI * 1.4 + sw * sw * 0.08 * wd; p.push([...pol(1.17 + 0.012 * at * sin(u * PI) + sw * 0.03 + sw * sw * (0.07 + 0.09 * wd), a), 0.13 + 0.07 * sin(u * PI) + at * 0.006 - sw * 0.09]); }
      const haut = verlauf(c, -1, -1.2, 1, 1, "#b7a4ff", M, "#4a2fc8");
      if (L === "back") {
        circ(c, 0, 0, 1.06); c.fillStyle = "#4a35b8"; c.fill();
        sticker(c, w, [...zacken(c, p, 0.08, 0.8, 11, 0.15, 1).map(q => [q, "#ff9ad5"]), [schlauch(c, p), haut]]);
        c.save(); schlauch(c, p)(); c.clip(); circ(c, 0, 0, 1.0); linie(c, 0.16, "#ffe9b8");
        if (!klein) for (let k = 1; k < 30; k++) { const [q] = [PI * 0.86 + k / 30 * PI * 1.32]; c.beginPath(); c.moveTo(...pol(0.95, q)); c.lineTo(...pol(1.08, q)); linie(c, 0.032, "rgba(150,90,60,.45)"); }
        c.beginPath(); c.arc(0, 0, 1.27, PI * 1.12, PI * 1.45); linie(c, 0.05, "rgba(255,255,255,.55)"); c.restore(); circ(c, 0, 0, 1); linie(c, w); return;
      }
      // Schwanz: kommt rechts herunter, liegt über der Mauer, Spitze wedelt nach außen
      // Mauer unten mit Zinnen und Fahne
      c.save(); c.translate(0.36, 1.06); fahne(c, 0.36, 1, ROT, z, w, 0); c.restore();
      const zin = [-0.78, -0.47, -0.16, 0.16, 0.47, 0.78].map(q => [() => { c.beginPath(); c.roundRect(q - 0.1, 0.97, 0.2, 0.24, 0.025); }, "#d5dbee"]);
      const wand = () => { c.beginPath(); c.moveTo(-0.92, 1.1); c.lineTo(0.92, 1.1); c.lineTo(0.84, 1.24); c.quadraticCurveTo(0, 1.72, -0.84, 1.24); c.closePath(); };
      sticker(c, w, [...zin, [wand, verlauf(c, -0.8, 1, 0.8, 1.5, "#eef1fb", "#b4bdd8", "#7f8aae")]]);
      if (!klein) { c.save(); wand(); c.clip(); for (const [a, y0, y1] of [[-0.3, 1.1, 1.25], [0, 1.25, 1.4], [0.3, 1.1, 1.25], [-0.52, 1.25, 1.4], [0.52, 1.25, 1.4], [0, 1.1, 1.0]]) { c.beginPath(); c.moveTo(a, y0); c.lineTo(a, y1); linie(c, 0.034, FUGE); } c.beginPath(); c.moveTo(-1, 1.25); c.lineTo(1, 1.25); linie(c, 0.034, FUGE); c.restore(); }
      const s = p.slice(66), e = p[80], v = p[77]; sticker(c, w, [[spitze(c, e[0], e[1], Math.atan2(e[1] - v[1], e[0] - v[0]), 0.15), "#ff9ad5"]]);
      c.save(); c.lineCap = "butt"; const rand = q => { for (const d of [-1, 1]) { c.beginPath(); s.forEach((b, i) => { const a = s[max(0, i - 1)], n = s[min(s.length - 1, i + 1)], l = Math.hypot(n[0] - a[0], n[1] - a[1]); c.lineTo(b[0] - (n[1] - a[1]) / l * b[2] * d, b[1] + (n[0] - a[0]) / l * b[2] * d); }); linie(c, ...q); } }; rand([w * 3.6, "#fff"]); rand([w * 1.9]); c.restore();
      schlauch(c, p.slice(63))(); c.fillStyle = haut; c.fill(); c.save(); c.clip(); c.beginPath(); c.arc(0, 0, 1.0, 0, 0.8); c.lineCap = "butt"; linie(c, 0.16, "#ffe9b8"); c.restore();
      // angelegter Flügel auf dem Rücken
      c.save(); c.translate(...pol(1.27, -0.62)); c.rotate(0.78 + 0.05 * at); const fl = () => { c.beginPath(); c.moveTo(-0.3, 0.08); c.quadraticCurveTo(-0.26, -0.2, 0.02, -0.28); c.quadraticCurveTo(0.06, -0.16, 0.2, -0.17); c.quadraticCurveTo(0.2, -0.05, 0.33, 0); c.quadraticCurveTo(0.18, 0.0, 0.12, 0.09); c.quadraticCurveTo(-0.08, 0.02, -0.3, 0.08); c.closePath(); }; sticker(c, w, [[fl, "#ff9ad5"]]); c.beginPath(); c.moveTo(-0.22, 0.02); c.quadraticCurveTo(-0.1, -0.12, 0.02, -0.16); c.moveTo(-0.16, 0.03); c.quadraticCurveTo(0, -0.07, 0.14, -0.08); linie(c, 0.034, "#c94f9d"); c.restore();
      // Kopf schläft links auf den Zinnen, öffnet manchmal ein Auge
      c.save(); c.translate(-0.72, 0.97 + at * 0.012); c.scale(-1.12, 1.12); c.rotate(0.1); kopfSeite(c, w, M, "#ffe9b8", "#fff3d0", z % 4 < 3.2, klein); c.restore();
      const q = (z * 0.4) % 1; for (let k = 0; k < 2; k++) { const u = (q + k * 0.5) % 1; c.globalAlpha = min(1, u * 6, (1 - u) * 3); circ(c, -0.2 + u * 0.08 + sin(u * 6) * 0.03, 0.96 - u * 0.12, 0.03 + u * 0.05); c.fillStyle = "#fff"; c.fill(); linie(c, w * 0.6); } c.globalAlpha = 1;
    });
  },
};

export const varianten = [A, B, C];
