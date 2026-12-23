// Schwimmflossen: Ein Fisch verschluckt den Fuß, sein Schwanz ist die Flosse. Spur: Tropfen und nasse Schwanzflossen-Abdrücke
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((x, i) => g.addColorStop(i / (f.length - 1), x)); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

const KOERPER = c => { c.beginPath(); c.moveTo(-1.02, 0.84); c.quadraticCurveTo(-1.4, 0.1, -1.0, -0.72); c.lineTo(0.06, -0.72); c.bezierCurveTo(0.2, -0.3, 0.72, -0.24, 1.24, 0.1); c.lineTo(1.24, 0.5); c.quadraticCurveTo(1.0, 0.84, 0.6, 0.84); c.closePath(); };
const SCHAFT = c => { c.beginPath(); c.moveTo(-0.98, -0.6); c.quadraticCurveTo(-0.84, -1.0, -1.02, -1.4); c.quadraticCurveTo(-0.5, -1.62, 0.0, -1.52); c.quadraticCurveTo(-0.08, -1.0, 0.06, -0.6); c.closePath(); };
// Dicke Fischlippe um das Bein; g = Schluck, drückt sie breit und flach
const LIPPE = (c, g) => { const b = 0.68 + g * 0.06, y = -0.88 + g * 0.08, u = -0.34; c.beginPath(); c.moveTo(-0.47 - b, y); c.quadraticCurveTo(-0.47, y + 0.3, -0.47 + b, y); c.bezierCurveTo(-0.24 + b, y + 0.04, -0.3 + b, u - 0.06, -0.62 + b, u); c.quadraticCurveTo(-0.47, u + 0.12, -0.32 - b, u); c.bezierCurveTo(-0.64 - b, u - 0.06, -0.7 - b, y + 0.04, -0.47 - b, y); c.closePath(); };
// Offenes Maul, schaut hinter dem Bein hervor
const RACHEN = (c, g) => { c.beginPath(); c.ellipse(-0.47, -0.86 + g * 0.08, 0.68 + g * 0.06, 0.16, 0, 0, TAU); };

// Schwanz schwingt nach vorn immer stärker, die Spitzen kommen später (weiches Wabbeln)
const biege = (x, y, t) => { const u = Math.max(0, (x - 1.0) / 1.2); return [x - u * u * 0.05, Math.min(0.86, y - u * (0.08 + 0.24 * Math.sin((t ?? 0.2) * 7 - u * 1.5)))]; };
const SCHWANZ = (c, t) => {
  const b = (x, y) => biege(x, y, t); c.beginPath(); c.moveTo(...b(0.98, 0.1));
  c.bezierCurveTo(...b(1.24, 0.06), ...b(1.42, -0.62), ...b(1.98, -0.76)); c.bezierCurveTo(...b(2.3, -0.8), ...b(2.26, -0.42), ...b(2.0, 0.06));
  c.bezierCurveTo(...b(2.3, 0.3), ...b(2.42, 0.72), ...b(2.16, 0.82)); c.bezierCurveTo(...b(1.7, 0.92), ...b(1.36, 0.6), ...b(0.98, 0.5)); c.closePath();
};
const RUECKEN = (c, t) => { const w = 0.05 * Math.sin((t ?? 0) * 7 + 2); c.beginPath(); c.moveTo(0.42, -0.2); c.quadraticCurveTo(0.5, -0.66, 0.92 + w, -0.72); c.quadraticCurveTo(1.04 + w, -0.7, 0.98, -0.5); c.quadraticCurveTo(0.9, -0.2, 1.06, 0.06); c.closePath(); };
const SEITE = c => { c.beginPath(); c.moveTo(-0.04, -0.13); c.bezierCurveTo(0.3, -0.34, 0.74, -0.16, 0.76, 0.12); c.quadraticCurveTo(0.62, 0.16, 0.58, 0.28); c.quadraticCurveTo(0.24, 0.34, -0.04, 0.15); c.closePath(); };
const TROPFEN = (c, x, y, g, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -g * 1.7); c.quadraticCurveTo(g * 1.05, -g * 0.5, g, g * 0.1); c.arc(0, g * 0.1, g, 0, Math.PI); c.quadraticCurveTo(-g * 1.05, -g * 0.5, 0, -g * 1.7); c.closePath(); c.restore(); };
const ABDRUCK = c => { c.beginPath(); c.moveTo(-0.95, -0.16); c.quadraticCurveTo(-0.2, -0.1, 0.5, -0.92); c.quadraticCurveTo(1.0, -1.0, 0.86, -0.62); c.quadraticCurveTo(0.5, 0, 0.86, 0.62); c.quadraticCurveTo(1.0, 1.0, 0.5, 0.92); c.quadraticCurveTo(-0.2, 0.1, -0.95, 0.16); c.closePath(); };

// Wie weit die Schuhspitze gerade hochschwingt (0..1), aus der Lage der Leinwand: beim Schuss staunt der Fisch
const schwung = c => { const m = c.getTransform(); return Math.max(0, Math.min(1, -m.b / (Math.hypot(m.a, m.b) || 1) * 1.8 - 0.5)); };

function auge(c, x, y, g, lw, zu) {
  if (zu) return strich(c, INK, lw * 0.8, () => c.arc(x, y - g * 0.4, g * 0.9, 0.3, Math.PI - 0.3));
  fi(c, () => circ(c, x, y, g), "#fff", lw * 0.75); fi(c, () => circ(c, x - g * 0.14, y + g * 0.04, g * 0.6), INK); fi(c, () => circ(c, x - g * 0.36, y - g * 0.24, g * 0.25), "#fff");
}

export const varianten = [
  { idee: "Fisch verschluckt den Fuß, Schwanz paddelt",
    outline: s => [() => KOERPER(s.c), () => RACHEN(s.c, 0), () => SCHAFT(s.c), () => LIPPE(s.c, 0)],
    draw(s, t, lw) {
      const c = s.c, T = t ?? 0.4, z = T % 2.6, schluck = z > 1.2 && z < 1.7 ? Math.sin((z - 1.2) * TAU) : 0, staun = Math.max(schwung(c), schluck * 0.5);
      const schwanz = () => SCHWANZ(c, t), rue = () => RUECKEN(c, t), koerper = () => KOERPER(c), schaft = () => SCHAFT(c);
      rand(c, lw, schwanz, rue); fi(c, rue, "#ffc22e", lw * 0.9); fi(c, schwanz, grad(c, -0.8, 0.85, "#ffe36b", "#ff9a1f"), lw);
      strich(c, "#e87908", 0.1, () => [[1.42, 0.12, 1.94, -0.48], [1.5, 0.3, 1.82, 0.24], [1.46, 0.46, 2.04, 0.64]].forEach(([a, b, d, e]) => { c.moveTo(...biege(a, b, t)); c.lineTo(...biege(d, e, t)); }));
      // Neoprenschaft, sinkt beim Schlucken ein wenig ein
      fi(c, koerper, grad(c, -0.7, 0.7, "#ff8a9c", "#f5487a", "#e02e66"), lw); fi(c, () => RACHEN(c, schluck), "#7a1238", lw);
      c.save(); c.translate(0, schluck * 0.07); fi(c, schaft, grad(c, -1.5, -0.7, "#3fe0dc", "#0f96b8"), lw);
      clip(c, schaft, () => { strich(c, "#0b7f9f", 0.09, () => { c.moveTo(0.1, -1.12); c.quadraticCurveTo(-0.16, -1.0, -0.4, -1.04); c.moveTo(0.1, -0.88); c.quadraticCurveTo(-0.1, -0.8, -0.3, -0.84); }); strich(c, "rgba(255,255,255,.7)", 0.08, () => { c.moveTo(-0.74, -1.16); c.lineTo(-0.72, -0.94); }); });
      fi(c, () => { c.beginPath(); c.ellipse(-0.5, -1.44, 0.53, 0.11, -0.1, 0, TAU); }, "#fff", lw * 0.75); c.restore();
      clip(c, koerper, () => {
        fi(c, () => { c.beginPath(); c.moveTo(-1.5, 0.56); c.quadraticCurveTo(0, 0.66, 1.5, 0.42); c.lineTo(1.5, 1.2); c.lineTo(-1.5, 1.2); c.closePath(); }, "#ffeeda", lw * 0.65);
        strich(c, "rgba(255,255,255,.9)", 0.1, () => { c.moveTo(0.2, -0.24); c.quadraticCurveTo(0.42, -0.12, 0.66, -0.05); c.moveTo(0.86, 0.04); c.lineTo(0.88, 0.05); });
        strich(c, "#b81d55", 0.09, () => [[0.86, 0.26], [1.12, 0.3]].forEach(([x, y]) => { c.moveTo(x, y - 0.12); c.quadraticCurveTo(x + 0.13, y, x, y + 0.12); }));
      });
      koerper(); stroke(c, lw); fi(c, () => LIPPE(c, schluck), grad(c, -0.85, -0.3, "#ffc0c6", "#ff7f95"), lw); strich(c, "#fff", 0.09, () => { c.moveTo(-1.08, -0.68); c.quadraticCurveTo(-0.92, -0.61, -0.74, -0.59); });
      auge(c, -0.6, 0.13, 0.32 + staun * 0.09, lw, z > 2.45 && staun < 0.1);
      c.save(); c.translate(0.0, 0.2); c.rotate(0.05 + 0.3 * Math.sin(T * 7 + 1)); fi(c, () => SEITE(c), "#ffe268", lw * 0.75); strich(c, "#f09a14", 0.08, () => { c.moveTo(0.2, 0.02); c.lineTo(0.48, 0.04); }); c.restore();
      // Ein Tropfen löst sich von der Schwanzspitze
      const u = (T * 0.9) % 1, [x, y] = biege(2.12, -0.44, t); if (u > 0.1 && u < 0.74) fi(c, () => TROPFEN(c, x, y + u * u * 1.5, 0.14 * Math.min(1, u * 5, (0.8 - u) * 8)), "#d5f7ff", lw * 0.5);
    },
    spur(c, pts, r) {
      c.save(); c.lineJoin = "round";
      pts.forEach(p => {
        if (p.id % 11 === 0) { // Abdruck liegt flach auf dem Boden, abwechselnd links und rechts
          const links = p.id / 11 % 2, a = Math.max(0, Math.min(1, (0.5 - p.age) * 4)) * p.k; c.save(); c.translate(p.x, p.y + (links ? -0.08 : 0.1) * r); c.scale(p.dir * r * 1.05, r * 0.36); c.rotate(links ? -0.2 : 0.2); c.globalAlpha = a;
          fi(c, () => ABDRUCK(c), "#1c5fa8"); c.translate(0, -0.2); fi(c, () => ABDRUCK(c), "#a5eaff"); c.restore();
        }
        if (p.id % 5 || p.age > 0.44) return; const n = p.id / 5, s = n * 7 % 5, u = p.age / 0.44, vx = -p.dir * (0.5 + s * 0.22), h = 0.62 + (n * 3 % 4) * 0.16;
        const x = p.x + vx * u * r, y = p.y - r * (0.12 + 4 * h * u * (1 - u)), g = r * (0.15 + s * 0.022) * (u > 0.8 ? (1 - u) * 5 : 1) * p.k; if (g < 0.4) return;
        fi(c, () => TROPFEN(c, x, y, g, vx * (u - 0.5) * 0.9), "#5fd4ff", r * 0.085); fi(c, () => circ(c, x - g * 0.3, y, g * 0.32), "#fff");
      }); c.restore();
    } },
];
