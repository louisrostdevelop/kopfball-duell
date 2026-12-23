// Ritterstiefel: hoher Helm mit Klappvisier als Schaft, gepanzerte Spitze, wehende Feder und Sporn. Spur: Funken
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((x, i) => g.addColorStop(i / (f.length - 1), x)); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

const DUNKEL = "#141c3c", BLAU = "#2f74f0", GOLD = "#ffc933", PX = -0.16, PY = -0.22;   // PX, PY = Scharnier des Visiers
// Klappern im Schritt-Takt: kurzer Ausschlag beim Auftreten, klingt schnell ab; i verschiebt je Platte
const klapp = (t, i) => { if (t === undefined) return 0; const u = Math.max(0, ((t * 7 / TAU - 0.5) % 1 + 1) % 1 - i * 0.06); return u ? Math.exp(-u * 4.5) * Math.sin(u * 34) : 0; };
// Öffnung des Visiers 0..1: meist zu, die Augen lugen durch den Schlitz; einmal je Runde springt es auf, federt und fällt wieder zu
const offen = t => { const u = (t ?? 0) % 3; return u < 1.5 ? 0 : u < 1.62 ? (u - 1.5) / 0.12 : u < 2.5 ? 1 + 0.1 * Math.exp(-(u - 1.62) * 8) * Math.sin((u - 1.62) * 30) : u < 2.6 ? (2.6 - u) * 10 : 0; };
const ZACKEN = (c, x, y, g, a, n, tief) => { c.beginPath(); for (let k = 0; k < n * 2; k++) { const w = a + k * Math.PI / n, q = k % 2 ? g * tief : g; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); };


const HELM = c => { c.beginPath(); c.moveTo(-0.86, 0.5); c.bezierCurveTo(-1.02, -0.5, -0.72, -1.14, 0.06, -1.14); c.bezierCurveTo(0.62, -1.14, 0.9, -0.72, 0.88, 0.5); c.closePath(); };
const KRAGEN = c => { c.beginPath(); c.roundRect(-0.96, 0.26, 1.88, 0.4, 0.17); };
const SOHLE = c => { c.beginPath(); c.moveTo(-0.9, 0.56); c.lineTo(1.9, 0.56); c.quadraticCurveTo(2.2, 0.5, 2.24, 0.62); c.quadraticCurveTo(2.2, 0.85, 1.9, 0.85); c.lineTo(-0.9, 0.85); c.quadraticCurveTo(-1.08, 0.85, -1.08, 0.7); c.quadraticCurveTo(-1.08, 0.56, -0.9, 0.56); c.closePath(); };
// Gepanzerte Spitze: drei Lamellen, die hintere liegt oben
const SPITZE = c => { c.beginPath(); c.moveTo(1.2, 0.62); c.lineTo(1.3, 0.06); c.quadraticCurveTo(1.86, 0.06, 2.24, 0.46); c.quadraticCurveTo(2.2, 0.64, 2.0, 0.64); c.closePath(); };
const LAMELLE = (c, x, y) => { c.beginPath(); c.moveTo(0.5, 0.64); c.lineTo(0.5, y - 0.1); c.quadraticCurveTo(x - 0.22, y - 0.12, x, y + 0.12); c.quadraticCurveTo(x + 0.14, 0.36, x + 0.06, 0.64); c.closePath(); };
const LAMELLEN = [[1.72, -0.02], [1.24, -0.2]];
// Visier um das Scharnier, geschlossen gezeichnet, vorn mit Nase
const VISIER = c => { c.beginPath(); c.moveTo(-0.2, 0.02); c.quadraticCurveTo(-0.16, -0.4, 0.2, -0.42); c.lineTo(0.84, -0.42); c.quadraticCurveTo(1.04, -0.16, 1.18, 0.12); c.quadraticCurveTo(1.08, 0.44, 0.84, 0.5); c.lineTo(0.3, 0.46); c.quadraticCurveTo(-0.16, 0.34, -0.2, 0.02); c.closePath(); };
const SCHLITZ = c => { c.beginPath(); c.roundRect(0.1, -0.25, 0.92, 0.36, 0.12); };
const GESICHT = c => { c.beginPath(); c.roundRect(-0.06, -0.68, 0.92, 0.94, 0.32); };
const FEDER = c => { c.beginPath(); c.moveTo(0.16, 0.14); c.bezierCurveTo(0.34, -0.42, -0.1, -0.74, -0.56, -0.62); c.bezierCurveTo(-1.0, -0.5, -1.16, -0.16, -1.2, 0.34); c.quadraticCurveTo(-1.02, 0.12, -0.86, 0.1); c.quadraticCurveTo(-0.84, 0.2, -0.88, 0.3); c.quadraticCurveTo(-0.62, 0.0, -0.44, -0.02); c.quadraticCurveTo(-0.4, 0.08, -0.42, 0.2); c.quadraticCurveTo(-0.3, 0.0, -0.16, 0.14); c.closePath(); };

export const varianten = [
  { idee: "Ritterhelm als Stiefel, das Visier klappt auf",
    outline: s => [() => SOHLE(s.c), () => HELM(s.c), () => KRAGEN(s.c), () => SPITZE(s.c), ...LAMELLEN.map(l => () => LAMELLE(s.c, ...l))],
    draw(s, t, lw) {
      const c = s.c, T = t ?? 0, z = T % 3, a = offen(t), stahl = grad(c, -1.1, 0.6, "#f4f8ff", "#a9bce6", "#6f87c4"), helm = () => HELM(c), stern = () => ZACKEN(c, -1.17, 0.14, 0.3, T * 1.5 + klapp(t, 0) * 0.6, 6, 0.62);
      // Die Feder weht im Laufwind und wippt nach, wenn das Visier zufällt
      const n = (T + 0.42) % 3, wipp = T > 2.5 ? 0.3 * Math.exp(-n * 3.5) * Math.sin(n * 15) : 0;
      const feder = fn => { c.save(); c.translate(-0.2, -0.98); c.rotate(-0.12 * a + 0.09 * Math.sin(T * 7) + wipp); c.transform(1, 0.06 * Math.sin(T * 7 - 1), 0, 1, 0, 0); fn(); c.restore(); };
      const visier = fn => { c.save(); c.translate(PX, PY); c.rotate(-2.25 * a + klapp(t, 1) * 0.04); c.scale(1 - 0.12 * a, 1 - 0.34 * a); fn(); c.restore(); };
      const augen = () => { const zu = z > 0.9 && z < 0.99, schau = 0.05 * Math.sin(T * 2.1); [0.24, 0.62].forEach(x => { fi(c, () => { c.beginPath(); c.ellipse(x, -0.28, 0.18, zu ? 0.04 : 0.25, 0, 0, TAU); }, "#fff"); if (zu) return; fi(c, () => circ(c, x + 0.04 + schau, -0.28, 0.12), DUNKEL); fi(c, () => circ(c, x + schau, -0.34, 0.05), "#fff"); }); };
      feder(() => rand(c, lw, () => FEDER(c))); rand(c, lw, stern); visier(() => rand(c, lw, () => VISIER(c)));
      feder(() => { fi(c, () => FEDER(c), grad(c, -0.7, 0.3, "#ff5262", "#d3173f"), lw); strich(c, "#ffb3b3", 0.09, () => { c.moveTo(0.06, -0.24); c.bezierCurveTo(-0.1, -0.52, -0.6, -0.56, -0.88, -0.18); }); });
      // Sporn: goldener Bügel mit Rädchen
      [[INK, 0.12 + lw * 1.7], [GOLD, 0.12]].forEach(([f, w]) => strich(c, f, w, () => { c.moveTo(-0.8, 0.4); c.lineTo(-1.17, 0.14); })); fi(c, stern, GOLD, lw * 0.5); fi(c, () => circ(c, -1.17, 0.14, 0.07), INK);
      // Spitze und klappernde Lamellen
      fi(c, () => SPITZE(c), "#93a9dd", lw);
      LAMELLEN.forEach((l, i) => { const f = () => LAMELLE(c, ...l); c.save(); c.translate(0.6, 0.6); c.rotate(-Math.abs(klapp(t, i + 1)) * 0.16); c.translate(-0.6, -0.6); fi(c, f, i ? "#f1f5ff" : "#c9d6f6", lw * 0.8); c.restore(); });
      fi(c, helm, stahl, lw); strich(c, "#fff", 0.12, () => { c.moveTo(-0.68, -0.36); c.quadraticCurveTo(-0.64, -0.7, -0.4, -0.86); });
      // Unter dem Visier: Gesicht mit Lächeln
      fi(c, () => GESICHT(c), "#28408f", lw * 0.6); augen(); strich(c, "#fff", 0.08, () => c.arc(0.45, 0.0, 0.13, 0.35, Math.PI - 0.35));
      fi(c, () => KRAGEN(c), BLAU, lw); strich(c, "#8fbaff", 0.08, () => { c.moveTo(-0.8, 0.37); c.lineTo(-0.3, 0.37); });
      visier(() => {
        const f = () => VISIER(c); fi(c, f, grad(c, -0.42, 0.5, "#6aa2ff", "#2557d6"), lw * 0.9); clip(c, f, () => strich(c, GOLD, 0.22, () => { c.moveTo(0.1, -0.42); c.lineTo(0.9, -0.42); })); f(); stroke(c, lw * 0.9);
        fi(c, () => SCHLITZ(c), a < 0.5 ? DUNKEL : "#1c3f9e"); if (a < 0.5) [0.62, 0.8].forEach(x => fi(c, () => circ(c, x, 0.3, 0.05), DUNKEL));
      });
      // Durch den Schlitz leuchten die Augen: gleiche Augen, vom Visier ausgeschnitten
      if (a < 0.5) { c.save(); visier(() => SCHLITZ(c)); c.clip(); augen(); c.restore(); }
      fi(c, () => circ(c, PX - 0.04, PY + 0.02, 0.14), GOLD, lw * 0.65);
      fi(c, () => SOHLE(c), GOLD, lw); strich(c, "#fff0a8", 0.08, () => { c.moveTo(-0.86, 0.67); c.lineTo(1.7, 0.67); });
    },
    // Metall auf Stein: je Schritt ein Funkenstoß, dazwischen fliegen Funkenstriche nach hinten und verglühen
    spur(c, pts, r) {
      c.save(); c.lineCap = c.lineJoin = "round";
      pts.forEach(p => {
        if (p.id % 12 === 0 && p.age < 0.34) { const u = p.age / 0.34, g = r * (0.55 + 0.5 * Math.sin(u * Math.PI)) * (1 - u * 0.6) * p.k, f = q => () => ZACKEN(c, p.x, p.y - r * 0.3, q, p.id, 7, 0.45); f(g)(); stroke(c, r * 0.17); fi(c, f(g), "#ff9a1f"); fi(c, f(g * 0.6), "#fff3a0"); }
        if (p.id % 3) return; const n = p.id / 3, s = n * 7 % 5, u = p.age / (0.32 + s * 0.045); if (u >= 1) return;
        const vx = -p.dir * (1.6 + s * 0.4), h = 2.6 + (n * 3 % 4) * 1.0, x = p.x + vx * u * r, y = p.y - r * (0.12 + h * u * (1 - u)), m = Math.hypot(vx, h * (1 - 2 * u)), l = r * 0.62 * (1 - u * 0.7) / m;
        [[INK, 0.36], [["#ffe04a", "#ffb52a", "#ff7a1f"][n % 3], 0.2]].forEach(([f, w]) => strich(c, f, r * w * (1 - u * 0.5) * p.k, () => { c.moveTo(x, y); c.lineTo(x - vx * l, y + h * (1 - 2 * u) * l); }));
      }); c.restore();
    } },
];
