// Ritterstiefel: Der Schuh ist ein Ritterhelm mit Klappvisier und großen Augen, dahinter Schaft und Sporn. Spur: Funken
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((x, i) => g.addColorStop(i / (f.length - 1), x)); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

const HELL = "#ffffff", STAHL = "#b9c8e6", DUNKEL = "#7083b4", GOLD = "#ffc933", PX = -0.04, PY = 0.04;   // PX, PY = Drehpunkt des Visiers
// Klappern im Schritt-Takt: kurzer Ausschlag beim Auftreten, klingt schnell ab; i verschiebt je Platte
const klapp = (t, i) => { if (t === undefined) return 0; const u = Math.max(0, ((t * 7 / TAU - 0.5) % 1 + 1) % 1 - i * 0.06); return u ? Math.exp(-u * 4.5) * Math.sin(u * 34) : 0; };
// Öffnung des Visiers 0..1: meist offen, klappt einmal je Runde kurz zu und federt wieder hoch
const offen = t => { const u = (t ?? 0) % 3; return u < 1.7 ? 1 : u < 1.8 ? (1.8 - u) * 10 : u < 2.05 ? 0 : u < 2.2 ? (u - 2.05) / 0.15 : 1 + 0.1 * Math.exp(-(u - 2.2) * 8) * Math.sin((u - 2.2) * 30); };
const ZACKEN = (c, x, y, g, a, n, tief) => { c.beginPath(); for (let k = 0; k < n * 2; k++) { const w = a + k * Math.PI / n, q = k % 2 ? g * tief : g; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); };

const SCHAFT = c => { c.beginPath(); c.moveTo(-1.0, 0.66); c.quadraticCurveTo(-1.14, 0.1, -0.94, -0.6); c.lineTo(-0.2, -0.6); c.lineTo(0.3, 0.66); c.closePath(); };
const STULPE = c => { c.beginPath(); c.moveTo(-0.96, -0.36); c.quadraticCurveTo(-0.98, -0.74, -1.14, -1.02); c.quadraticCurveTo(-0.7, -1.16, -0.2, -1.02); c.quadraticCurveTo(-0.3, -0.74, -0.28, -0.36); c.quadraticCurveTo(-0.6, -0.22, -0.96, -0.36); c.closePath(); };
const HELM = c => { c.beginPath(); c.moveTo(-0.34, 0.66); c.bezierCurveTo(-0.72, -0.2, -0.4, -0.82, 0.34, -0.82); c.bezierCurveTo(1.0, -0.82, 1.36, -0.5, 1.38, 0.66); c.closePath(); };
const KAPPE = c => { c.beginPath(); c.moveTo(1.0, 0.66); c.lineTo(1.1, 0.02); c.quadraticCurveTo(1.8, 0.02, 2.12, 0.44); c.quadraticCurveTo(2.22, 0.66, 2.0, 0.68); c.closePath(); };
const PLATTE = c => { c.beginPath(); c.moveTo(1.0, 0.66); c.lineTo(1.06, -0.06); c.quadraticCurveTo(1.4, -0.06, 1.62, 0.06); c.quadraticCurveTo(1.78, 0.34, 1.7, 0.66); c.closePath(); };
const SOHLE = c => { c.beginPath(); c.roundRect(-1.1, 0.58, 3.24, 0.27, 0.12); };
const VISIER = c => { c.beginPath(); c.moveTo(-0.24, -0.08); c.quadraticCurveTo(0.3, -0.36, 0.96, -0.36); c.quadraticCurveTo(1.3, -0.2, 1.46, 0.1); c.quadraticCurveTo(1.26, 0.36, 0.9, 0.38); c.quadraticCurveTo(0.3, 0.36, -0.24, 0.16); c.closePath(); };
// Eine Feder des Buschs, wächst aus (0,0) nach oben und biegt sich nach hinten
const FEDER = (c, l, b) => { c.beginPath(); c.moveTo(0.14, 0.1); c.bezierCurveTo(b * 1.0, -l * 0.5, b * 0.7, -l * 1.05, -b * 1.1, -l); c.quadraticCurveTo(-b * 0.6, -l * 0.82, -b * 0.75, -l * 0.62); c.quadraticCurveTo(-b * 0.6, -l * 0.3, -0.14, 0.1); c.closePath(); };
const BUSCH = [[0.96, 0.4, -1.0, "#c8143a"], [1.0, 0.48, -0.52, "#ff4a58"], [0.86, 0.4, -0.02, "#c8143a"]];

export const varianten = [
  { idee: "Ritterhelm als Schuh, Visier klappt, Augen gucken",
    outline: s => [() => SOHLE(s.c), () => SCHAFT(s.c), () => STULPE(s.c), () => HELM(s.c), () => KAPPE(s.c)],
    draw(s, t, lw) {
      const c = s.c, T = t ?? 0, a = offen(t), stahl = grad(c, -0.95, 0.66, HELL, STAHL, DUNKEL), schaft = () => SCHAFT(c), stulpe = () => STULPE(c), helm = () => HELM(c), stern = () => ZACKEN(c, -1.18, 0.16, 0.3, T * 1.5 + klapp(t, 0) * 0.6, 6, 0.55);
      const feder = (i, fn) => { const [l, b, w] = BUSCH[i]; c.save(); c.translate(-0.02, -0.66); c.rotate(w + 0.09 * Math.sin(T * 7 - i * 0.7) + klapp(t, i) * 0.06); fn(() => FEDER(c, l, b)); c.restore(); };
      const visier = fn => { c.save(); c.translate(PX, PY); c.rotate(-1.08 * a + klapp(t, 1) * 0.05); c.translate(-PX, -PY); fn(); c.restore(); };
      [0, 2, 1].forEach(i => feder(i, f => rand(c, lw, f))); rand(c, lw, stern); visier(() => rand(c, lw, () => VISIER(c)));
      [0, 2, 1].forEach(i => feder(i, f => { fi(c, f, BUSCH[i][3], lw * 0.85); if (i === 1) strich(c, "#ffb0b0", 0.09, () => { c.moveTo(0.2, -0.36); c.quadraticCurveTo(0.22, -0.66, -0.02, -0.8); }); }));
      fi(c, stern, GOLD, lw * 0.75); fi(c, () => circ(c, -1.18, 0.16, 0.09), "#fff3b0");
      // Zehenkappe und klappernde Schuppe
      fi(c, () => KAPPE(c), stahl, lw); strich(c, "#fff", 0.1, () => { c.moveTo(1.84, 0.26); c.lineTo(1.93, 0.34); });
      c.save(); c.translate(1.0, 0.6); c.rotate(-Math.abs(klapp(t, 1)) * 0.2); c.translate(-1.0, -0.6); fi(c, () => PLATTE(c), stahl, lw * 0.8); strich(c, "#fff", 0.09, () => { c.moveTo(1.46, 0.12); c.quadraticCurveTo(1.56, 0.22, 1.57, 0.34); }); c.restore();
      // Schaft aus zwei Plattenschuppen mit Nieten
      fi(c, schaft, stahl, lw); clip(c, schaft, () => [0.3, -0.08].forEach((y, i) => { const k = Math.abs(klapp(t, i)) * 0.07; fi(c, () => { c.beginPath(); c.moveTo(-1.3, -0.8); c.lineTo(0.2, -0.8); c.lineTo(0.2, y - k); c.quadraticCurveTo(-0.6, y + 0.18 - k, -1.3, y - k - 0.04); c.closePath(); }, i ? "#dbe5f8" : "#93a6d0", lw * 0.65); fi(c, () => circ(c, -0.78, y - 0.1 - k, 0.075), GOLD); }));
      schaft(); stroke(c, lw); fi(c, stulpe, grad(c, -1.2, -0.4, "#4f90ff", "#1f49c4"), lw);
      clip(c, stulpe, () => [[INK, 0.4], [GOLD, 0.26]].forEach(([f, w]) => strich(c, f, w, () => { c.moveTo(-1.3, -0.97); c.quadraticCurveTo(-0.7, -1.1, 0, -0.97); }))); stulpe(); stroke(c, lw);
      fi(c, () => { c.beginPath(); c.moveTo(-0.65, -0.78); c.lineTo(-0.5, -0.57); c.lineTo(-0.65, -0.36); c.lineTo(-0.8, -0.57); c.closePath(); }, "#fff");
      // Helm mit Sehschlitz und Augen
      fi(c, helm, stahl, lw); fi(c, () => { c.beginPath(); c.roundRect(0.46, -0.34, 0.96, 0.72, 0.26); }, "#141c3c", lw * 0.5);
      const zu = T % 3 > 0.9 && T % 3 < 0.99, schau = 0.05 * Math.sin(T * 2.1);
      [0.76, 1.14].forEach(x => { fi(c, () => { c.beginPath(); c.ellipse(x, 0.02, 0.19, zu ? 0.04 : 0.29, 0, 0, TAU); }, "#fff"); if (zu) return; fi(c, () => circ(c, x + 0.05 + schau, 0.05, 0.125), INK); fi(c, () => circ(c, x + schau, -0.03, 0.055), "#fff"); });
      // Visier dreht um die goldene Niete
      visier(() => { fi(c, () => VISIER(c), grad(c, -0.45, 0.5, "#ffffff", "#d3def4"), lw * 0.9); strich(c, INK, 0.13, () => [-0.09, 0.14].forEach(y => { c.moveTo(0.6, y); c.lineTo(1.06, y + 0.01); })); });
      fi(c, () => circ(c, PX, PY, 0.17), GOLD, lw * 0.65); fi(c, () => circ(c, PX - 0.05, PY - 0.05, 0.055), "#fff"); fi(c, () => SOHLE(c), "#34436f", lw); strich(c, GOLD, 0.07, () => { c.moveTo(-0.92, 0.7); c.lineTo(1.96, 0.7); });
    },
    // Je Schritt eine kleine Funkenkrone, dazwischen fliegen Sterne nach hinten
    spur(c, pts, r) {
      c.save(); c.lineCap = c.lineJoin = "round";
      pts.forEach(p => {
        if (p.id % 12 === 0 && p.age < 0.34) { const u = p.age / 0.34, q = r * (0.3 + u * 0.75), l = q + r * 0.42 * (1 - u); [[INK, 0.24], ["#ffd23f", 0.12]].forEach(([f, w]) => strich(c, f, r * w * (1 - u * 0.5) * p.k, () => { for (let k = 0; k < 5; k++) { const a = -Math.PI * (0.12 + k * 0.19), x = Math.cos(a), y = Math.sin(a) * 0.9; c.moveTo(p.x + x * q, p.y + y * q); c.lineTo(p.x + x * l, p.y + y * l); } })); }
        if (p.id % 4) return; const n = p.id / 4, s = n * 7 % 5, u = p.age / (0.3 + s * 0.045); if (u >= 1) return;
        const x = p.x - p.dir * (1.1 + s * 0.3) * u * r, y = p.y - r * (0.1 + (1.8 + (n * 3 % 4) * 0.8) * u * (1 - u)), g = r * (0.34 + s * 0.05) * (1 - u * 0.6) * p.k, form = () => ZACKEN(c, x, y, g, n + p.age * 9, 4, 0.38);
        form(); stroke(c, r * 0.17); fi(c, form, ["#fff3a0", "#ffd23f", "#ff9a1f"][n % 3]);
      }); c.restore();
    } },
];
