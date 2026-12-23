// Schwimmflosse: schmaler Fuß mit Taucherbrille, der Spann läuft in ein breites Flossenblatt, das peitscht. Spur: runde Spritzer und nasse Abdrücke
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((x, i) => g.addColorStop(i / (f.length - 1), x)); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

const FUSS = c => { c.beginPath(); c.moveTo(-0.72, 0.85); c.quadraticCurveTo(-1.06, 0.84, -1.04, 0.48); c.bezierCurveTo(-1.02, 0.1, -0.86, -0.3, -0.92, -1.0); c.lineTo(-0.06, -1.0); c.bezierCurveTo(-0.04, -0.68, 0.4, -0.6, 0.6, -0.2); c.bezierCurveTo(0.7, 0.02, 0.84, 0.14, 1.0, 0.2); c.quadraticCurveTo(0.86, 0.54, 0.98, 0.85); c.closePath(); };
const BUND = c => { c.beginPath(); c.roundRect(-1.02, -1.2, 1.06, 0.32, 0.15); };
const BRILLE = c => { c.beginPath(); c.roundRect(-0.76, -0.68, 1.46, 1.04, 0.4); };
const GLAS = c => { c.beginPath(); c.roundRect(-0.54, -0.48, 1.06, 0.64, 0.24); };
// Schnorchel als dicke Linie: Kontur, Farbe und Rand sind nur verschiedene Breiten
const ROHR = c => { c.moveTo(-0.5, 0.06); c.bezierCurveTo(-0.9, 0.2, -1.24, 0.14, -1.24, -0.3); c.lineTo(-1.24, -0.86); };

// Peitschen: das Blatt schnellt hoch und schwingt zurück, die Spitze kommt später
const schlag = (t, u) => { const w = (t ?? 0.12) * 7 - u * 1.7; return Math.sin(w) + 0.32 * Math.sin(w * 2 + 0.6); };
const biege = (x, y, t, tief = 0.87) => { const u = Math.max(0, (x - 0.6) / 1.65), h = u ** 1.6 * (0.14 + 0.4 * schlag(t, u)); return [x - Math.abs(h) * 0.12, Math.min(tief, y - h)]; };
const BLATT = (c, t) => {
  const b = (x, y) => biege(x, y, t), q = (...z) => c.quadraticCurveTo(...b(z[0], z[1]), ...b(z[2], z[3]));
  c.beginPath(); c.moveTo(...b(0.6, 0.0)); q(1.0, 0.2, 1.4, -0.0); q(1.7, -0.16, 1.92, -0.24); q(2.2, -0.28, 2.16, -0.02); q(2.12, 0.1, 2.2, 0.18); q(2.38, 0.34, 2.24, 0.46); q(2.18, 0.54, 2.24, 0.62); q(2.32, 0.88, 2.04, 0.88); q(1.7, 0.88, 1.4, 0.86); q(1.0, 0.86, 0.6, 0.84); c.closePath();
};
const RIPPEN = [[1.18, 0.28, 1.55, 0.14, 1.92, -0.03], [1.22, 0.5, 1.6, 0.42, 2.02, 0.32], [1.18, 0.7, 1.6, 0.7, 2.0, 0.68]];
const TROPFEN = (c, x, y, g, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.arc(0, 0, g, -0.5, Math.PI + 0.5); c.quadraticCurveTo(-g * 0.35, -g * 1.05, 0, -g * 1.6); c.quadraticCurveTo(g * 0.35, -g * 1.05, g * Math.cos(0.5), -g * Math.sin(0.5)); c.closePath(); c.restore(); };
// Nasser Abdruck: runde Ferse, dahinter drei weiche Lappen, alles Kreise
const ABDRUCK = (c, g) => { c.beginPath(); [[-0.8, 0, 0.34], [-0.3, 0, 0.42], [0.25, 0, 0.55], [0.8, -0.5, 0.42], [0.95, 0, 0.42], [0.8, 0.5, 0.42]].forEach(([x, y, q]) => { c.moveTo(x + q + g, y); c.arc(x, y, q + g, 0, TAU); }); };

export const varianten = [
  { idee: "Peitschende Schwimmflosse mit Taucherbrille",
    outline: s => [() => FUSS(s.c), () => BUND(s.c)],
    draw(s, t, lw) {
      const c = s.c, T = t ?? 0.4, z = T % 2.6, w = schlag(t, 0.2), prust = z > 1 && z < 1.8 ? (z - 1) / 0.8 : 0, blatt = () => BLATT(c, t), fuss = () => FUSS(c), brille = () => BRILLE(c), rohr = (f, b) => strich(c, f, b, () => ROHR(c));
      // Prusten: runder Strahl, oben lösen sich nacheinander drei Tropfen
      const h = 0.34 * Math.sin(Math.min(1, prust * 1.7) * Math.PI), strahl = () => { c.beginPath(); c.roundRect(-1.35, -0.96 - h, 0.22, h + 0.14, 0.11); };
      const tropfen = [[-0.16, 0.11], [1.1, 0.13], [0.5, 0.12]].map(([x, g], i) => [x, g, (prust - 0.14 - i * 0.16) / 0.52]).filter(([, , u]) => u > 0 && u < 1).map(([x, g, u]) => () => TROPFEN(c, -1.24 + x * u, -1.02 - 1.7 * u * (1 - u), g * Math.min(1, (1 - u) * 4), x * (u - 0.3)));
      rand(c, lw, blatt, brille, ...tropfen); rohr("#fff", 0.2 + lw * 2.4); if (h > 0.04) rand(c, lw, strahl);
      if (h > 0.04) fi(c, strahl, "#8fe6ff", lw * 0.5);
      rohr(INK, 0.2 + lw * 1.7); rohr("#ff4f6d", 0.2); strich(c, "#fff", 0.2, () => { c.moveTo(-1.24, -0.72); c.lineTo(-1.24, -0.84); });
      // Blatt mit drei Rippen, der Fuß greift weich darüber
      fi(c, blatt, grad(c, -0.5, 0.85, "#ffe95e", "#ffae14"), lw);
      strich(c, "#f07a0c", 0.12, () => RIPPEN.forEach(([x, y, a, b, d, e]) => { c.moveTo(...biege(x, y, t, 0.7)); c.quadraticCurveTo(...biege(a, b, t, 0.7), ...biege(d, e, t, 0.7)); }));
      fi(c, fuss, grad(c, -1, 0.85, "#4deedb", "#12b3bf"), lw);
      clip(c, fuss, () => { strich(c, "#078496", 0.3, () => { c.moveTo(-1.1, 0.84); c.lineTo(1.1, 0.84); }); strich(c, INK, 0.3, () => { c.moveTo(-1.2, -0.32); c.lineTo(0, -0.14); }); strich(c, "#ff4f6d", 0.16, () => { c.moveTo(-1.2, -0.32); c.lineTo(0, -0.14); }); strich(c, "#d6fffa", 0.1, () => { c.moveTo(-0.72, -0.78); c.lineTo(-0.72, -0.56); }); });
      fuss(); stroke(c, lw); fi(c, () => BUND(c), "#fff", lw);
      // Große Brille; beim Prusten kneift er die Augen zu
      fi(c, brille, "#ff4f6d", lw * 0.8); fi(c, () => GLAS(c), "#dcf7ff", lw * 0.45);
      const zu = prust > 0.05 && prust < 0.8 || z > 2.45 && z < 2.55;
      clip(c, () => GLAS(c), () => [-0.24, 0.24].forEach(x => {
        if (zu) return strich(c, INK, 0.1, () => c.arc(x, -0.06, 0.17, Math.PI + 0.3, TAU - 0.3));
        fi(c, () => { c.beginPath(); c.ellipse(x + 0.04, -0.14 - 0.03 * w, 0.18, 0.23, 0, 0, TAU); }, INK); fi(c, () => circ(c, x - 0.02, -0.23 - 0.03 * w, 0.085), "#fff");
      }));
      tropfen.forEach(f => fi(c, f, "#8fe6ff", lw * 0.45));
    },
    spur(c, pts, r) {
      c.save(); c.lineJoin = "round";
      pts.forEach(p => { // Abdrücke liegen flach auf dem Boden, abwechselnd links und rechts
        if (p.id % 11) return; const links = p.id / 11 % 2; c.save(); c.translate(p.x, p.y + (links ? -0.06 : 0.12) * r); c.scale(p.dir * r * 0.72, r * 0.34); c.globalAlpha = Math.max(0, Math.min(1, (0.5 - p.age) * 4)) * p.k;
        fi(c, () => ABDRUCK(c, 0.13), "#2a78c4"); fi(c, () => ABDRUCK(c, -0.04), "#a5eaff"); c.restore();
      });
      pts.forEach(p => {
        if (p.id % 4 || p.age > 0.44) return; const n = p.id / 4, s = n * 7 % 5, u = p.age / 0.44, vx = -p.dir * (0.4 + s * 0.24), h = 0.6 + (n * 3 % 4) * 0.2;
        const x = p.x + vx * u * r, y = p.y - r * (0.14 + 4 * h * u * (1 - u)), g = r * (0.15 + s * 0.03) * (u > 0.8 ? (1 - u) * 5 : 1) * p.k; if (g < 0.4) return;
        fi(c, () => TROPFEN(c, x, y, g, vx * (u - 0.5) * 0.9), "#5fd4ff", r * 0.085); fi(c, () => circ(c, x - g * 0.3, y, g * 0.32), "#fff");
      }); c.restore();
    } },
];
