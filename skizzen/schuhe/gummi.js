// Gummistiefel: A Klassiker mit rollendem Tropfen, B Entenstiefel, C Frosch wohnt im Stiefel
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const G1 = "#fff06a", G2 = "#ffcf14", G3 = "#f09a00", BL = "#2f6fe0", BL2 = "#1c3f9c", ORA = "#ff7a1a";
const fuell = (c, bau, f, w) => { bau(); c.fillStyle = f; c.fill(); stroke(c, w); };
const inForm = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const verl = (c, x0, x1, l) => { const g = c.createLinearGradient(x0, 0, x1, 0); l.forEach(([o, f]) => g.addColorStop(o, f)); return g; };
const linie = (c, f, w, bau) => { c.beginPath(); bau(); c.strokeStyle = f; c.lineWidth = w; c.stroke(); };
const zufall = n => { const v = Math.sin(n * 57.1) * 3911.3; return v - Math.floor(v); };
const tropfen = (c, x, y, g) => { c.beginPath(); c.moveTo(x, y - g * 1.5); c.quadraticCurveTo(x + g * 1.05, y - g * 0.2, x + g * 0.9, y + g * 0.2); c.arc(x, y + g * 0.1, g * 0.9, 0.1, Math.PI - 0.1); c.quadraticCurveTo(x - g * 1.05, y - g * 0.2, x, y - g * 1.5); c.closePath(); };
/** Profilsohle mit Absatz */
const sohle = (c, h = 0.42, v = 1.9) => { c.beginPath(); c.moveTo(-1.08, h); c.lineTo(v - 0.1, h); c.quadraticCurveTo(v + 0.06, h + 0.04, v, 0.66); c.quadraticCurveTo(v - 0.06, 0.86, v - 0.3, 0.86); c.lineTo(0.16, 0.86); c.lineTo(0.06, 0.74); c.lineTo(-0.24, 0.74); c.lineTo(-0.32, 0.86); c.lineTo(-0.94, 0.86); c.quadraticCurveTo(-1.12, 0.84, -1.08, h); c.closePath(); };
const kopfkreis = (c, a) => { c.beginPath(); c.ellipse(...a, 0, 0, TAU); };

// ---------- Spur ----------
const W1 = "#5fd0ff", W2 = "#2f8fe8", WR = "rgba(18,52,130,.9)";
const ring = (c, x, y, b, w, a, f = "#d9f5ff") => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.beginPath(); c.ellipse(x, y, b, b * 0.3, 0, 0, TAU); c.lineWidth = w; c.strokeStyle = f; c.stroke(); c.restore(); };
const pfuetze = (c, x, y, b, a) => { if (b < 1) return; c.save(); c.globalAlpha *= a; const f = () => { c.beginPath(); c.ellipse(x, y, b, b * 0.3, 0, 0, TAU); }; f(); c.lineWidth = 3; c.strokeStyle = WR; c.stroke(); f(); c.fillStyle = W2; c.fill(); c.beginPath(); c.ellipse(x, y - b * 0.05, b * 0.82, b * 0.2, 0, 0, TAU); c.fillStyle = W1; c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x - b * 0.35, y - b * 0.1, b * 0.22, b * 0.05, 0, 0, TAU); c.fill(); c.restore(); };
const spritz = (c, x, y, g, vx, vy) => { if (g < 0.6) return; c.save(); c.translate(x, y); c.rotate(Math.atan2(vy, vx) + Math.PI / 2); tropfen(c, 0, 0, g); c.lineWidth = 2.8; c.lineJoin = "round"; c.strokeStyle = WR; c.stroke(); c.fillStyle = W1; c.fill(); c.fillStyle = "#fff"; circ(c, -g * 0.25, -g * 0.1, g * 0.3); c.fill(); c.restore(); };
/** Tropfen im Bogen: vx, h = Scheitelhöhe, u 0..1 */
const bogen = (c, x, y, vx, h, u, g) => { if (u >= 0 && u < 1) spritz(c, x + vx * u, y - 4 * h * u * (1 - u), g * (1 - u * 0.35), -vx, 4 * h * (1 - 2 * u)); };
const jeder = (pts, n, fn, v = 0) => { for (let i = pts.length - 1; i >= 0; i--) if (pts[i].id % n === v && pts[i].age < 0.5) fn(pts[i], Math.round(pts[i].id / n), pts[i].age / 0.5); };

// ---------- A: Klassiker ----------
const stA = c => { c.beginPath(); c.moveTo(-0.96, 0.5); c.quadraticCurveTo(-0.8, -0.2, -1.0, -1.28); c.lineTo(0.3, -1.28); c.quadraticCurveTo(0.24, -0.7, 0.42, -0.42); c.quadraticCurveTo(0.7, -0.28, 1.14, -0.24); c.quadraticCurveTo(1.92, -0.14, 1.82, 0.5); c.closePath(); };
const randA = c => { c.beginPath(); c.moveTo(-1.12, -1.32); c.quadraticCurveTo(-0.34, -1.08, 0.44, -1.32); c.lineTo(0.42, -1.06); c.quadraticCurveTo(-0.34, -0.84, -1.1, -1.06); c.closePath(); };
const lochA = c => { c.beginPath(); c.ellipse(-0.34, -1.35, 0.76, 0.21, 0, 0, TAU); };
const lasche = c => { c.beginPath(); c.roundRect(-1.3, -1.02, 0.42, 0.5, 0.2); };
const A = {
  idee: "Der Klassiker: hoch und glänzend, ein Regentropfen kullert herunter",
  outline: s => [() => stA(s.c), () => randA(s.c), () => lochA(s.c), () => lasche(s.c), () => sohle(s.c)],
  draw(s, t = 0.5, lw) {
    const c = s.c; fuell(c, () => lasche(c), BL, lw * 0.9); fuell(c, () => stA(c), verl(c, -1, 1.8, [[0, G2], [0.18, G1], [0.42, G2], [1, G2]]), lw);
    inForm(c, () => stA(c), () => {
      c.fillStyle = G3; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(0.44, -1.3); c.lineTo(0.06, -1.3); c.quadraticCurveTo(0.02, -0.5, 0.2, -0.28); c.quadraticCurveTo(0.34, -0.12, 0.6, -0.08); c.lineTo(0.6, -0.5); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-1.1, 0.34); c.quadraticCurveTo(0.4, 0.16, 1.9, 0.3); c.lineTo(1.9, 0.6); c.lineTo(-1.1, 0.6); c.fill(); c.globalAlpha = 1;
      linie(c, "#fff", 0.17, () => { c.moveTo(-0.68, -0.66); c.quadraticCurveTo(-0.62, -0.46, -0.64, -0.24); }); linie(c, "#fff", 0.17, () => { c.moveTo(-0.65, -0.03); c.lineTo(-0.65, -0.02); });
      linie(c, G3, 0.1, () => { c.moveTo(-0.24, -0.02); c.quadraticCurveTo(0.02, 0.1, 0.3, -0.04); c.moveTo(-0.14, 0.2); c.quadraticCurveTo(0.06, 0.26, 0.24, 0.18); });
      linie(c, "#fff", 0.2, () => { c.moveTo(0.92, 0.0); c.quadraticCurveTo(1.32, 0.0, 1.5, 0.16); });
    });
    stA(c); stroke(c, lw);
    fuell(c, () => lochA(c), "#8fc4ff", lw * 0.8); inForm(c, () => lochA(c), () => { c.fillStyle = "#4b7fd8"; c.beginPath(); c.ellipse(-0.34, -1.22, 0.66, 0.2, 0, 0, TAU); c.fill(); }); fuell(c, () => randA(c), BL, lw); linie(c, "rgba(255,255,255,.75)", 0.09, () => { c.moveTo(-0.92, -1.15); c.quadraticCurveTo(-0.7, -1.09, -0.44, -1.07); });
    fuell(c, () => sohle(c), BL, lw); linie(c, "rgba(255,255,255,.45)", 0.07, () => { c.moveTo(-0.9, 0.55); c.lineTo(0.7, 0.55); });
    // Tropfen: hängt am Rand, kullert über den Schaft, hüpft von der Kappe
    const u = (t % 2) / 2, w = u < 0.25 ? 0 : (u - 0.25) / 0.55; let x = -0.2, y = -0.72, g = 0.21 * Math.min(1, u * 6);
    if (w > 0 && w < 0.5) y = -0.72 + (w * 2) ** 2 * 0.5; else if (w >= 0.5 && w < 1) { const k = (w - 0.5) * 2; x = -0.2 + k * 0.62; y = -0.22 + k * 0.46; g *= 1 - k * 0.2; } else if (w >= 1) g = 0;
    if (g > 0.02) { fuell(c, () => tropfen(c, x, y, g), W1, lw * 0.55); c.fillStyle = "#fff"; circ(c, x - g * 0.3, y, g * 0.28); c.fill(); }
  },
  spur(c, pts, r) {
    jeder(pts, 9, (p, n, u) => { const b = r * 0.95 * Math.min(1, 0.45 + u * 3) * (u > 0.65 ? 1 - (u - 0.65) * 2 : 1), a = p.k * Math.min(1, (1 - u) * 3.5); pfuetze(c, p.x, p.y + 4, b, a); ring(c, p.x, p.y + 4, r * (0.3 + u * 1.25), 2.4, a * (1 - u)); });
    jeder(pts, 9, (p, n, u) => { for (let i = 0; i < 5; i++) { const z = zufall(n * 5 + i); bogen(c, p.x + (i - 2) * 3, p.y + 2, (i - 2) * 9 - p.dir * 4, 12 + z * 8 - Math.abs(i - 2) * 3, u * 1.35 + 0.08, r * (0.17 + z * 0.08) * p.k); } });
  },
};

// ---------- B: Entenstiefel ----------
const stB = c => { c.beginPath(); c.moveTo(-0.92, 0.5); c.quadraticCurveTo(-1.02, 0.1, -0.88, -0.3); c.lineTo(-1.0, -1.12); c.lineTo(0.02, -1.12); c.quadraticCurveTo(-0.02, -0.72, 0.26, -0.42); c.quadraticCurveTo(0.5, -0.94, 1.02, -0.94); c.quadraticCurveTo(1.62, -0.92, 1.68, -0.28); c.quadraticCurveTo(1.7, 0.1, 1.48, 0.5); c.closePath(); };
const randB = c => { c.beginPath(); c.roundRect(-1.12, -1.32, 1.28, 0.32, 0.15); };
const feder = (c, w = 0) => { c.beginPath(); c.moveTo(-0.7, 0.4); c.quadraticCurveTo(-1.3, 0.36, -1.44, -0.12 + w); c.quadraticCurveTo(-1.48, -0.34 + w, -1.28, -0.3 + w); c.quadraticCurveTo(-1.3, -0.62 + w, -1.08, -0.56 + w); c.quadraticCurveTo(-0.86, -0.44, -0.7, -0.2); c.closePath(); };
const schn = (c, m = 0) => { c.beginPath(); c.moveTo(1.4, -0.34); c.quadraticCurveTo(1.72, -0.5, 1.92, -0.3 - m); c.quadraticCurveTo(2.24, -0.28 - m, 2.18, -0.08 - m); c.quadraticCurveTo(1.9, 0.06, 1.44, 0.0); c.closePath(); };
const schnU = (c, m = 0) => { c.beginPath(); c.moveTo(1.42, -0.12); c.lineTo(2.02, -0.06 + m * 0.6); c.quadraticCurveTo(1.98, 0.18 + m, 1.7, 0.16 + m * 0.7); c.quadraticCurveTo(1.44, 0.14, 1.42, -0.12); c.closePath(); };
const B = {
  idee: "Entenstiefel: die Kappe ist ein Entenkopf, der blinzelt und quakt",
  outline: s => [() => stB(s.c), () => randB(s.c), () => feder(s.c), () => schn(s.c), () => schnU(s.c), () => sohle(s.c, 0.44, 1.76)],
  draw(s, t = 0, lw) {
    const c = s.c, q = (t % 1.8) - 1.0, m = q > 0 && q < 0.44 ? Math.abs(Math.sin(q / 0.22 * Math.PI)) * 0.13 : 0, blink = (t + 0.9) % 2.3 < 0.13;
    fuell(c, () => feder(c, Math.sin(t * 7) * 0.05 * (q > 0 && q < 0.6 ? 2 : 0.6)), G1, lw * 0.8);
    fuell(c, () => stB(c), verl(c, -1, 1.7, [[0, G2], [0.16, G1], [0.4, G2], [0.62, G1], [1, G2]]), lw);
    inForm(c, () => stB(c), () => {
      c.fillStyle = G3; c.globalAlpha = 0.7; c.beginPath(); c.moveTo(0.1, -1.2); c.lineTo(-0.16, -1.2); c.quadraticCurveTo(-0.2, -0.5, 0.14, -0.16); c.quadraticCurveTo(0.24, -0.04, 0.42, 0.04); c.quadraticCurveTo(0.2, -0.3, 0.36, -0.56); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-1.1, 0.36); c.quadraticCurveTo(0.4, 0.16, 1.9, 0.3); c.lineTo(1.9, 0.6); c.lineTo(-1.1, 0.6); c.fill(); c.globalAlpha = 1;
      linie(c, "#fff", 0.15, () => { c.moveTo(-0.72, -0.86); c.lineTo(-0.64, -0.3); }); linie(c, "#fff", 0.12, () => { c.moveTo(0.62, -0.62); c.quadraticCurveTo(0.74, -0.76, 0.92, -0.79); });
      linie(c, G3, 0.1, () => { c.moveTo(-0.5, 0.1); c.quadraticCurveTo(-0.2, 0.34, 0.16, 0.14); });
      c.fillStyle = "#ff9b6b"; c.beginPath(); c.ellipse(0.98, 0.04, 0.16, 0.1, 0, 0, TAU); c.fill();
    });
    stB(c); stroke(c, lw);
    fuell(c, () => schnU(c, m), "#d9540a", lw * 0.8); fuell(c, () => schn(c, m), ORA, lw * 0.9); linie(c, "rgba(255,255,255,.6)", 0.07, () => { c.moveTo(1.64, -0.28 - m * 0.6); c.lineTo(1.84, -0.2 - m); });
    if (blink) linie(c, INK, lw * 0.7, () => c.arc(1.16, -0.44, 0.17, 0.2, Math.PI - 0.2));
    else { fuell(c, () => kopfkreis(c, [1.16, -0.44, 0.22, 0.26]), "#fff", lw * 0.65); c.fillStyle = INK; c.beginPath(); c.ellipse(1.21, -0.42, 0.135, 0.17, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; circ(c, 1.16, -0.5, 0.06); c.fill(); }
    fuell(c, () => randB(c), "#fff", lw); c.fillStyle = "#bfe9ff"; c.fillRect(-0.98, -1.12, 1.0, 0.06);
    fuell(c, () => sohle(c, 0.44, 1.76), ORA, lw);
  },
  spur(c, pts, r) {
    jeder(pts, 8, (p, n, u) => { const a = p.k * Math.min(1, (1 - u) * 2.2); pfuetze(c, p.x, p.y + 4, r * 0.5 * (1 - u * 0.75), a); [0, 0.22].forEach(v => { if (u > v) { ring(c, p.x, p.y + 4, r * (0.45 + (u - v) * 1.35), 4.4, a * 0.85, WR); ring(c, p.x, p.y + 4, r * (0.45 + (u - v) * 1.35), 2.2, a, "#c9f1ff"); } }); });
    jeder(pts, 4, (p, n, u) => bogen(c, p.x, p.y, -p.dir * (12 + zufall(n) * 10), 9 + zufall(n + 9) * 10, u * 1.5, r * 0.2 * p.k), 2);
  },
};

// ---------- C: Frosch wohnt im Stiefel ----------
const stC = c => { c.beginPath(); c.moveTo(-0.92, 0.5); c.quadraticCurveTo(-0.76, 0.0, -1.0, -0.72); c.lineTo(0.5, -0.72); c.quadraticCurveTo(0.44, -0.44, 0.62, -0.3); c.quadraticCurveTo(0.86, -0.24, 1.2, -0.2); c.quadraticCurveTo(1.92, -0.08, 1.82, 0.5); c.closePath(); };
const stulpe = c => { c.beginPath(); c.moveTo(-1.18, -0.92); c.lineTo(0.68, -0.92); c.quadraticCurveTo(0.76, -0.66, 0.6, -0.46); c.quadraticCurveTo(-0.26, -0.3, -1.08, -0.46); c.quadraticCurveTo(-1.28, -0.66, -1.18, -0.92); c.closePath(); };
const frosch = (c, h) => { c.beginPath(); c.moveTo(-0.92, -0.6); c.quadraticCurveTo(-1.0, -1.18 + h, -0.72, -1.22 + h); c.arc(-0.56, -1.3 + h, 0.24, Math.PI * 0.95, Math.PI * 1.95); c.quadraticCurveTo(-0.24, -1.3 + h, -0.12, -1.32 + h); c.arc(0.1, -1.3 + h, 0.24, Math.PI * 1.05, Math.PI * 0.05); c.quadraticCurveTo(0.5, -1.18 + h, 0.42, -0.6); c.closePath(); };
const C = {
  idee: "Im Stiefel wohnt ein Frosch, der auftaucht und abtaucht",
  outline: s => [() => stC(s.c), () => stulpe(s.c), () => sohle(s.c)],
  draw(s, t = 0, lw) {
    const c = s.c, u = (t % 2.6) / 2.6, ab = u > 0.62 && u < 0.86 ? Math.sin((u - 0.62) / 0.24 * Math.PI) : 0, h = Math.sin(t * 4) * 0.02 + Math.min(1, ab * 1.4) * 0.26, zu = u > 0.3 && u < 0.35;
    frosch(c, h); c.lineWidth = lw * 2.4; c.strokeStyle = "#fff"; c.stroke(); fuell(c, () => frosch(c, h), "#4fce4a", lw);
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(-0.23, -1.2 + h, 0.12, 0.05, 0, 0, TAU); c.fill();
    [-0.56, 0.1].forEach(x => { if (zu) linie(c, INK, lw * 0.6, () => c.arc(x, -1.34 + h, 0.12, 0.2, Math.PI - 0.2)); else { circ(c, x, -1.31 + h, 0.175); c.fillStyle = "#fff"; c.fill(); c.fillStyle = INK; circ(c, x + 0.04, -1.3 + h, 0.115); c.fill(); c.fillStyle = "#fff"; circ(c, x, -1.35 + h, 0.045); c.fill(); } });
    linie(c, INK, lw * 0.5, () => { c.moveTo(-0.52, -1.02 + h); c.quadraticCurveTo(-0.23, -0.88 + h, 0.08, -1.02 + h); });
    fuell(c, () => stC(c), verl(c, -1, 1.8, [[0, G2], [0.18, G1], [0.42, G2], [1, G2]]), lw);
    inForm(c, () => stC(c), () => {
      c.fillStyle = G3; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(-1.1, -0.44); c.quadraticCurveTo(-0.2, -0.24, 0.7, -0.44); c.lineTo(0.7, -0.6); c.lineTo(-1.1, -0.6); c.fill(); c.beginPath(); c.moveTo(-1.1, 0.34); c.quadraticCurveTo(0.4, 0.16, 1.9, 0.3); c.lineTo(1.9, 0.6); c.lineTo(-1.1, 0.6); c.fill(); c.globalAlpha = 1;
      linie(c, "#fff", 0.16, () => { c.moveTo(1.02, 0.0); c.quadraticCurveTo(1.36, 0.01, 1.52, 0.16); }); linie(c, "#fff", 0.14, () => { c.moveTo(-0.62, -0.14); c.lineTo(-0.6, 0.14); });
    });
    stC(c); stroke(c, lw);
    fuell(c, () => stulpe(c), "#ffffff", lw); inForm(c, () => stulpe(c), () => { c.fillStyle = BL; for (let x = -1.1; x < 0.8; x += 0.46) { c.beginPath(); c.rect(x, -1, 0.22, 0.7); c.fill(); } }); stulpe(c); stroke(c, lw);
    // Froschhände halten sich am Rand fest
    [-0.72, 0.22].forEach(x => { const f = () => { c.beginPath(); [-0.11, 0, 0.11].forEach(d => { c.moveTo(x + d + 0.085, -0.78); c.arc(x + d, -0.78 + (d ? 0 : 0.05), 0.085, 0, TAU); }); }; f(); c.lineWidth = lw * 0.9; c.strokeStyle = INK; c.stroke(); f(); c.fillStyle = "#7be86a"; c.fill(); });
    fuell(c, () => sohle(c), BL2, lw);
  },
  spur(c, pts, r) {
    // Zusammenhängende Wasserspur, darüber hüpfende Tropfen
    const l = []; jeder(pts, 2, (p, n, u) => { const b = r * (0.5 + 0.34 * Math.abs(Math.sin(n * 0.8))) * Math.min(1, 0.5 + u * 3) * (1 - u ** 2); if (b > 2 && (n % 5 > 1 || u < 0.5)) l.push([p.x, p.y + 4, b]); });
    const f = (d, dy) => { c.beginPath(); l.forEach(([x, y, b]) => { const w = Math.max(0.5, b - d); c.moveTo(x + w, y + dy); c.ellipse(x, y + dy, w, w * 0.32, 0, 0, TAU); }); };
    c.save(); c.globalAlpha *= pts[0]?.k ?? 1; f(0, 0); c.lineWidth = 3.4; c.strokeStyle = WR; c.stroke(); f(0, 0); c.fillStyle = W2; c.fill(); f(2, -1); c.fillStyle = W1; c.fill(); c.restore();
    jeder(pts, 6, (p, n, u) => { ring(c, p.x, p.y + 3, r * (0.15 + u * 0.6), 2, p.k * (1 - u), "#fff"); [[-1, 0], [1, 0.1], [0.2, 0.2]].forEach(([d, v], i) => bogen(c, p.x, p.y + 1, d * 13, 12 + zufall(n + i) * 9, u * 1.6 - v, r * 0.22 * p.k)); }, 1);
  },
};
export const varianten = [A, B, C];
