// Schuh "robo": Roboterfuß in Türkis und Weiß, Antenne über dem Leuchtauge, Greifzehen, Schaft auf gelber Schraubenfeder
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GRAU = "#b9c7de", TUERKIS = "#19c9c4", TIEF = "#0c7f90", DUNKEL = "#16224a", LICHT = "#7dfff2", GELB = "#ffd23f";
const fi = (c, bau, farbe, w) => { bau(c); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(c); c.clip(); fn(); c.restore(); };
const strich = (c, farbe, w, pts) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
const verlauf = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
/** Geschlossene Form: [x, y] = Linie, [qx, qy, x, y] = Bogen */
const form = (...pts) => c => { c.beginPath(); pts.forEach(p => (p.length > 2 ? c.quadraticCurveTo(...p) : c.lineTo(...p))); c.closePath(); };
const kasten = (x, y, b, h, r) => c => { c.beginPath(); c.roundRect(x, y, b, h, r); };
const kreis = (x, y, r) => c => circ(c, x, y, r);

const ferse = form([-1.06, 0.6], [-1.1, 0.16], [-1.08, -0.06, -0.84, -0.06], [0.3, -0.06], [0.7, 0.6]);
// Vorfuß und zwei Greifzehen, jedes Glied flacher als das davor
const ZEHEN = [[0.4, -0.5, 0.72, "#ffffff", GRAU], [0.9, -0.24, 0.66, "#4be6dc", TIEF], [1.36, 0.02, 0.63, "#6ff2e8", "#12a3ac"]].map(([x, y, b, f, g]) => [c => { c.beginPath(); c.roundRect(x, y, b, 0.62 - y, [0.1, 0.32, 0, 0]); }, f, g, y]);
const sohle = kasten(-1.14, 0.44, 3.16, 0.42, 0.18);
const schaft = kasten(-1.14, -1.52, 1.24, 0.42, 0.15);
const AUGE = [0.48, -0.28, 0.55], FUSS = [0.6, -0.7], KNOPF = [0.92, -1.38];

/** Drei schräge Windungen mit dunklen Lücken, rücken beim Einfedern zusammen */
function feder(c, oben, unten) {
  const h = (unten - oben) / 3;
  strich(c, INK, 0.5, [[-0.52, oben], [-0.52, unten]]);
  [[INK, 0.33], [GELB, 0.17]].forEach(([f, w]) => { for (let i = 0; i < 3; i++) strich(c, f, w, [[-0.86, oben + h * (i + 0.68)], [-0.18, oben + h * (i + 0.32)]]); });
}
function auge(c, t, lw) {
  const [x, y, r] = AUGE, u = (t % 3) - 2, zu = u > 0 && u < 0.3 ? Math.sin(u / 0.3 * Math.PI) : 0, bx = x + 0.05 + Math.sin(t * 1.7) * 0.07;
  const glas = kreis(x, y, r);
  fi(c, glas, LICHT);
  clip(c, glas, () => {
    fi(c, kreis(bx, y + 0.03, 0.31), "#0fa9b4"); fi(c, kreis(bx, y + 0.03, 0.2), INK); fi(c, kreis(bx - 0.1, y - 0.08, 0.09), "#fff");
    for (let i = 0; i < 6; i++) fi(c, kreis(x + Math.cos(t * 0.7 + i * TAU / 6) * 0.38, y + Math.sin(t * 0.7 + i * TAU / 6) * 0.38, 0.04), "#fff");
    // Metalllider: das obere ruht freundlich halb hoch, beim Blinzeln treffen sich beide in einer klaren Linie
    const o = y - 0.27 + 0.36 * zu, un = y + 0.52 - 0.43 * zu;
    fi(c, kasten(x - r, y - r, 2 * r, o - y + r, 0), "#2fd6cf"); fi(c, kasten(x - r, un - 0.02, 2 * r, r, 0), TUERKIS);
    c.beginPath(); c.moveTo(x - r, o - 0.08 * zu); c.quadraticCurveTo(x, o + 0.2 * zu, x + r, o - 0.08 * zu); stroke(c, 0.1);
    if (zu < 0.5) strich(c, "#fff", 0.07, [[x - 0.2, y - 0.38], [x, y - 0.41]]);
  });
  glas(c); stroke(c, lw);
}

// Lichtpunkt: eckig, mit dunklem Rand (liest sich auf Wiese und Himmel)
const punkt = (c, x, y, g, kern) => { c.fillStyle = INK; c.fillRect(x - g / 2 - 1.6, y - g / 2 - 1.6, g + 3.2, g + 3.2); c.fillStyle = kern; c.fillRect(x - g / 2, y - g / 2, g, g); };

export const varianten = [{
  idee: "Roboterfuß mit Leuchtauge, der Schaft federt",
  outline: s => [
    c => { c.beginPath(); c.rect(-0.96, -0.9, 0.88, 0.9); }, c => { c.beginPath(); c.moveTo(...FUSS); c.lineTo(...KNOPF); },
    kreis(...KNOPF, 0.17), ferse, kreis(...AUGE), ...ZEHEN.map(z => z[0]), sohle,
  ].map(bau => () => bau(s.c)),
  draw(s, t = 0, lw) {
    // Hub des Schafts: sackt weich ein und schnellt zurück; die Antenne wippt nach
    const c = s.c, d = 0.24 * (0.5 - 0.5 * Math.cos(t * 4.2 + 0.5 * Math.sin(t * 4.2))), w = 0.1 * Math.sin(t * 4.2 - 0.9);
    c.save(); c.translate(0, d); schaft(c); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); c.restore(); // weißer Rand wandert mit
    feder(c, -1.12 + d, -0.06);
    c.save(); c.translate(0, d);
    fi(c, schaft, verlauf(c, -1.52, -1.1, "#4be6dc", TIEF), lw); strich(c, "#fff", 0.1, [[-0.94, -1.36], [-0.5, -1.36]]);
    c.restore();
    c.beginPath(); c.moveTo(...FUSS); c.quadraticCurveTo(0.72, -1.05, KNOPF[0] + w, KNOPF[1]); c.lineWidth = 0.16; c.strokeStyle = INK; c.stroke();
    fi(c, kreis(KNOPF[0] + w, KNOPF[1], 0.17), GELB, lw * 0.8);
    fi(c, ferse, verlauf(c, -0.06, 0.5, "#ffffff", GRAU), lw);
    [...ZEHEN].reverse().forEach(([bau, f, g, y]) => fi(c, bau, verlauf(c, y, 0.5, f, g), lw));
    auge(c, t, lw * 0.9);
    fi(c, sohle, DUNKEL, lw);
    for (let i = 0; i < 3; i++) { // Lauflicht, wandert nach vorn
      const h = Math.max(0, Math.cos(t * 4 - i * TAU / 3));
      fi(c, kasten(-0.9 + i * 0.94, 0.55, 0.74, 0.2, 0.07), h > 0.6 ? "#eafffd" : h > 0.1 ? LICHT : "#2fd8d2");
    }
  },
  // Leiterbahn: knickt schräg zwischen zwei Höhen, an den Knoten sitzen Lichtpunkte
  spur(c, pts, r) {
    const kn = pts.filter(p => p.id % 4 === 0 && p.age < 0.5).map(p => ({ x: p.x, y: p.y - r * ((p.id / 4) % 2 ? 0.8 : 0.22), f: (1 - p.age / 0.5) * p.k, id: p.id }));
    c.save(); c.lineJoin = c.lineCap = "round";
    kn.forEach((a, i) => {
      const b = kn[i + 1]; if (!b || a.id - b.id !== 4) return;
      const m = (a.x + b.x) / 2, s = (b.x - a.x) * 0.15, bahn = [[a.x, a.y], [m - s, a.y], [m + s, b.y], [b.x, b.y]];
      c.globalAlpha = Math.min(1, b.f * 1.5); strich(c, INK, 5.6, bahn); strich(c, TUERKIS, 2.8, bahn);
    });
    kn.forEach(a => { c.globalAlpha = Math.min(1, a.f * 2); punkt(c, a.x, a.y, 3 + 4 * a.f, a.f > 0.7 ? "#fff" : (a.id / 4) % 3 ? LICHT : GELB); });
    c.restore();
  },
}];
