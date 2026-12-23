// Meteor B „Goldspritzer“: Der Meteor taucht in den Rasen wie ein Tropfen in Milch. Eine Krone aus flüssigem Gold schießt hoch,
// erstarrt mit einem Pling zum Pokal – und fängt den Ball auf.
import { ENDE, INK, TAU, at, back, clamp, drawBall, einmal, ell, eo, feld, frei, glut, inside, mix, shape, smooth, staub, strich, rng } from "../kit.js";
import { brocken, funkel, kraterVorn, risse, schweif } from "./teile.js";

const AUF = 0.2, STARR = 0.72, FANG = 0.9;
const farbe = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("");
const HEISS = ["#ff9a1f", "#ffe36b", "#ff6a1a", "#d93c12"], KALT = ["#ffc42e", "#fff3ae", "#e08a14", "#a8560c"];
// Umriss rechts von unten nach oben, [halbe Breite, Höhe]: Pfütze, Spritzer, Pokal
const FORM = [[[190, 0], [150, 6], [120, 10], [112, 14], [118, 18], [130, 22]], [[176, 0], [96, 34], [86, 90], [104, 150], [142, 200], [186, 236]], [[104, 0], [30, 34], [24, 74], [110, 104], [142, 156], [150, 224]]];
export default {
  dur: ENDE, still: 1.12, hoch: 356, ball: true, react: { me: ["krone", 0.86] },
  reaktionen: {
    // ein verirrter Goldtropfen erstarrt auf dem Schützen zur Krone
    krone: (p, r, k, e) => ({
      mood: "happy",
      front: c => { const q = Math.min(1, k * 7), f = back((k - 0.14) / 0.16); c.save(); c.globalAlpha = Math.min(1, e * 2); c.translate(p.x, p.y - r * 0.86 - (1 - q * q) * 190); c.scale(r / 50, r / 50); c.lineJoin = "round";
        if (q < 1) shape(c, u => { u.moveTo(0, -44); u.quadraticCurveTo(20, -10, 20, 0); u.arc(0, 0, 20, 0, Math.PI); u.quadraticCurveTo(-20, -10, 0, -44); }, "#ffb526", INK, 5);
        else { c.scale(1, Math.max(0.15, f)); shape(c, u => { u.moveTo(-40, 6); for (const [x, y] of [[-48, -42], [-22, -20], [0, -56], [22, -20], [48, -42], [40, 6]]) u.lineTo(x, y); u.quadraticCurveTo(0, 16, -40, 6); }, KALT[0], INK, 5); shape(c, u => { u.moveTo(12, 9); u.lineTo(22, -14); u.lineTo(44, -34); u.lineTo(37, 5); u.closePath(); }, KALT[2], null); for (const [x, y] of [[-48, -44], [0, -60], [48, -44]]) shape(c, ell(x, y, 8), KALT[1], INK, 4); }
        c.restore(); },
    }),
  },
  start(s) { s.X = frei(s, [215, 600, 700, 340, 860], 130); s.f = glut(s); },
  back(c, s, a) {
    const t = s.t, e = t - AUF; if (e < 0) return;
    einmal(s, "rums", AUF, () => { a.shake(28); staub(s, a, s.X, 220, 12, "rgba(255,214,120,.8)"); });
    einmal(s, "pling", STARR, () => a.shake(8));
    const auf = eo(e / 0.26), fest = smooth((t - 0.5) / 0.22), weg = smooth((t - 1.36) / 0.2), F = HEISS.map((h, i) => farbe(h, KALT[i], smooth((t - 0.6) / 0.14) * (1 - weg)));
    const wa = t > STARR && !a.calm ? Math.sin((t - STARR) * 40) * 0.05 * Math.max(0, 1 - (t - STARR) * 5) : 0, fang = t > FANG && !a.calm ? Math.sin((t - FANG) * 34) * 0.07 * Math.max(0, 1 - (t - FANG) * 5) : 0;
    const p = FORM[0].map((q, i) => [0, 1].map(j => mix(mix(mix(q[j], FORM[1][i][j], auf), FORM[2][i][j], fest), q[j], weg))), R = p[5][0], Y = -p[5][1], ry = mix(18, 30, auf * (1 - weg)), zack = mix(mix(20, 72, Math.sin(Math.PI * clamp(e / 0.5, 0, 0.6))), 50, fest) * (1 - weg), n = 12;
    feld(c, s, () => {
      const g = 1 - smooth((t - 1.52) / 0.07); if (g < 0.02) return; c.translate(s.X, 0); c.scale(g * (1 + wa + fang), g * (1 - wa - fang));
      // Goldpfütze mit Ringwelle
      shape(c, ell(0, 6, 236 * auf * (1 - 0.1 * fest), 30 * auf), F[2], INK, 6); shape(c, ell(-6, 2, 206 * auf, 21 * auf), F[0], null); c.beginPath(); c.ellipse(-10, 1, 180 * auf, 15 * auf, 0, 2.4, 5.4); strich(c, 6, F[1]);
      // Zackenrand: hintere Hälfte (von innen gesehen), vorn später
      const spitze = i => { const w = i / n * TAU + 0.13, hh = zack * (i % 2 ? 0.72 : 1.05); return [Math.cos(w) * R * (1.05 + 0.1 * (1 - fest)), Y + Math.sin(w) * ry - hh, w, hh]; };
      const rand = (i0, i1) => q => { let [x, y] = spitze(i0); const tal = i => { const w = (i + 0.5) / n * TAU + 0.13; return [Math.cos(w) * R * 0.98, Y + Math.sin(w) * ry]; }; const [sx, sy] = tal(i0 - 1); q.moveTo(sx, sy); for (let i = i0; i <= i1; i++) { [x, y] = spitze(i); const [ax, ay] = tal(i - 1), [bx, by] = tal(i); q.quadraticCurveTo(mix(ax, x, 0.75), ay, x - 5, y); q.quadraticCurveTo(x, y - 7, x + 0, y); q.quadraticCurveTo(mix(bx, x, 0.75), by, bx, by); } };
      const kugeln = (i0, i1, hell) => { for (let i = i0; i <= i1; i++) { const [x, y] = spitze(i), r = (i % 2 ? 10 : 14) * (1 - weg); if (zack < 12) continue; shape(c, ell(x, y - r * 0.5, r), hell ? F[0] : F[2], INK, 5); shape(c, ell(x - r * 0.3, y - r * 0.8, r * 0.35), F[1], null); } };
      shape(c, q => { rand(6, 11)(q); q.ellipse(0, Y, R, ry, 0, 0, Math.PI); q.closePath(); }, F[3], INK, 6); kugeln(6, 11, false);
      // Henkel: zwei Spritzer, die zurück in den Kelch fallen
      const he = smooth((t - 0.42) / 0.26) * (1 - weg); if (he > 0.05) for (const f of [-1, 1]) { const b = q => { q.moveTo(f * R * 0.94, Y + 34); q.bezierCurveTo(f * (R + 96 * he), Y + 34 - 46 * he, f * (R + 86 * he), Y + 34 + 104 * he, f * mix(R * 0.95, 96, he), mix(Y + 40, -108, he)); }; c.beginPath(); b(c); strich(c, 35, INK); strich(c, 23, f < 0 ? F[0] : F[2]); c.save(); c.translate(-3, -4); c.beginPath(); b(c); strich(c, 7, f < 0 ? F[1] : F[0]); c.restore(); }
      // Ball: fällt von oben, wippt in der Krone
      if (t > 0.62 && t < 1.5) { const k = (t - 0.62) / (FANG - 0.62), y = k < 1 ? mix(-620, Y - 34, k * k) : Y - 34 - Math.abs(Math.sin((t - FANG) * 11)) * 34 * Math.max(0, 1 - (t - FANG) * 3.4) * (a.calm ? 0 : 1); drawBall(c, s.skin, 0, y + weg * 60, 68, t * 3 * (k < 1 ? 1 : 0) + 0.3, 1 - smooth((t - 1.42) / 0.08)); }
      // Kelch vorn
      const kelch = q => { rand(0, 5)(q); q.lineTo(-R, Y); for (let i = 4; i > 0; i--) q.quadraticCurveTo(-p[i][0], -p[i][1], -(p[i][0] + p[i - 1][0]) / 2, -(p[i][1] + p[i - 1][1]) / 2); q.lineTo(-p[0][0], 6); q.quadraticCurveTo(0, 26, p[0][0], 6); q.lineTo((p[0][0] + p[1][0]) / 2, -(p[0][1] + p[1][1]) / 2); for (let i = 1; i < 5; i++) q.quadraticCurveTo(p[i][0], -p[i][1], (p[i][0] + p[i + 1][0]) / 2, -(p[i][1] + p[i + 1][1]) / 2); q.lineTo(R, Y); q.closePath(); };
      shape(c, kelch, F[0], null);
      inside(c, kelch, () => {
        const seite = (o, col) => { c.beginPath(); c.moveTo(260, -340); c.lineTo(R * o, Y - 40); for (let i = 5; i >= 0; i--) c.lineTo(p[i][0] * o, -p[i][1]); c.lineTo(260, 30); c.fillStyle = col; c.fill(); }; seite(0.46, F[2]); seite(0.78, F[3]);
        c.beginPath(); c.moveTo(-R * 0.76, Y + 30); for (let i = 4; i > 1; i--) c.lineTo(-p[i][0] * 0.74, -p[i][1]); strich(c, 15, F[1]);
        const sch = (t - STARR) / 0.3; if (sch > 0 && sch < 1) { const x = -260 + 520 * sch; c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 90, -330); c.lineTo(x + 140, -330); c.lineTo(x + 50, 20); c.fill(); }
      });
      shape(c, kelch, null, INK, 6); kugeln(0, 5, true);
      if (!weg) { funkel(c, -172, -262, 42 * Math.sin(Math.PI * smooth((t - 0.76) / 0.5))); funkel(c, 186, -88, 32 * Math.sin(Math.PI * smooth((t - 0.92) / 0.45))); }
    });
  },
  front(c, s, a) {
    const t = s.t;
    feld(c, s, () => {
      if (t < AUF + 0.05) { const k = (t + 0.03) / (AUF + 0.03), w = Math.atan2(620, -150); c.save(); c.beginPath(); c.rect(-900, -1200, 2600, 1204); c.ellipse(s.X, 4, 210, 30, 0, 0, Math.PI); c.clip(); at(c, s.X + 150 * (1 - k), mix(-720, -100, k), w, 1, () => { schweif(c, 125, 900, t, s.f); at(c, 0, 0, -w + 1 - k, 1, () => { brocken(c, 125); risse(c, 125, 1, HEISS); }); }); c.restore(); }
      // Tropfen fliegen im Bogen davon
      const e = t - AUF; if (e > 0.16 && e < 0.95 && !a.calm) { const r = rng(17), n = a.n(12); for (let i = 0; i < n; i++) { const vx = (i % 2 ? 1 : -1) * r(330, 760), vy = r(-640, -260), g = r(7, 19), y = -120 + vy * e + 1500 * e * e; if (y > 0) continue; at(c, s.X + vx * e, y, Math.atan2(vy + 3000 * e, vx), 1, () => { shape(c, q => { q.moveTo(-g * 2.1, 0); q.quadraticCurveTo(-g * 0.4, -g, g * 0.3, -g); q.arc(g * 0.3, 0, g, -Math.PI / 2, Math.PI / 2); q.quadraticCurveTo(-g * 0.4, g, -g * 2.1, 0); }, "#ffb526", INK, 5); shape(c, ell(g * 0.3, -g * 0.35, g * 0.35), "#fff3ae", null); }); } }
    });
  },
  ton({ osc, noise }) {
    osc("sine", 1400, 180, 0.2, 0.12, 0); noise(0.2, 0.14, "bandpass", 2000, 0.8, 0, 500);
    osc("sine", 130, 40, 0.3, 0.38, AUF); osc("sine", 180, 720, 0.32, 0.16, AUF + 0.04); noise(0.4, 0.18, "lowpass", 700, 0.8, AUF, 2600);
    for (const [f, l] of [[1568, 0.16], [2349, 0.1], [3136, 0.06]]) osc("sine", f, f, 0.6, l, STARR);
    osc("triangle", 320, 170, 0.1, 0.22, FANG); [784, 1047, 1319].forEach((f, i) => osc("triangle", f, f, 0.22, 0.13, FANG + 0.05 + i * 0.05));
  },
};
