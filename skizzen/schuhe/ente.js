// Schuh "ente": Quietscheente als Schuh, der Schnabel ist die Spitze
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const GELB = "#ffd62e", HELL = "#fff07a", SATT = "#f7ab12", ORANGE = "#ff8a1f", ROST = "#e0590c";
const fi = (c, bau, farbe, w) => { bau(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, bau, fn) => { c.save(); bau(); c.clip(); fn(); c.restore(); };
const verlauf = (c, y0, y1, a, b, m) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); if (m) g.addColorStop(0.45, m); g.addColorStop(1, b); return g; };
const glanz = (c, w, x0, y0, qx, qy, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(qx, qy, x1, y1); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = w; c.stroke(); };
const lid = (t, runde = 2.8, ab = 1.9) => { const u = (t % runde) - ab; return u > 0 && u < 0.28 ? Math.sin(u / 0.28 * Math.PI) : 0; };
/** Quak: Schnabel geht kurz zweimal auf, 0..1 */
const quak = (t, runde = 2.8, ab = 0.5) => { const u = (t % runde) - ab; return u > 0 && u < 0.6 ? Math.abs(Math.sin(u / 0.6 * TAU)) : 0; };

function auge(c, x, y, r, t, lw) {
  const zu = lid(t);
  if (zu > 0.6) { c.beginPath(); c.arc(x - r * 0.3, y + r * 0.5, r * 0.75, 1.15 * Math.PI, 1.85 * Math.PI); stroke(c, lw * 1.1); return; }
  c.save(); c.translate(x, y); c.scale(1, 1 - zu * 0.7);
  fi(c, () => circ(c, 0, 0, r), "#fff", lw); fi(c, () => circ(c, r * 0.25, r * 0.05, r * 0.62), INK); fi(c, () => circ(c, r * 0.02, -r * 0.25, r * 0.24), "#fff"); c.restore();
}
const fluegel = (c, x, y, g, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(g, g); c.beginPath(); c.moveTo(0.42, -0.12); c.quadraticCurveTo(0.35, 0.36, -0.08, 0.34); c.quadraticCurveTo(-0.45, 0.3, -0.62, -0.12); c.quadraticCurveTo(-0.35, 0, -0.2, -0.14); c.quadraticCurveTo(0.1, -0.34, 0.42, -0.12); c.closePath(); c.restore(); };

// ---- A: ganze Badeente ----
const rumpfA = c => { c.beginPath(); c.moveTo(-1.3, -0.78); c.quadraticCurveTo(-0.85, -0.36, -0.3, -0.34); c.quadraticCurveTo(0.1, -0.34, 0.3, -0.5); c.lineTo(1.3, -0.1); c.quadraticCurveTo(1.66, 0.25, 1.4, 0.62); c.quadraticCurveTo(1.2, 0.86, 0.7, 0.86); c.lineTo(-0.5, 0.86); c.quadraticCurveTo(-1.2, 0.84, -1.24, 0); c.closePath(); };
const KA = [0.82, -0.62, 0.68];
const schnabelA = c => { c.beginPath(); c.moveTo(1.28, -0.68); c.quadraticCurveTo(1.55, -0.86, 1.8, -0.66); c.quadraticCurveTo(1.95, -0.62, 2.12, -0.66); c.quadraticCurveTo(2.3, -0.4, 2, -0.32); c.lineTo(1.3, -0.3); c.closePath(); };
const kieferA = (c, q) => { c.beginPath(); c.moveTo(1.24, -0.38); c.lineTo(1.92, -0.34 + q * 0.12); c.quadraticCurveTo(1.85, -0.1 + q * 0.16, 1.26, -0.16); c.closePath(); };

// ---- B: flacher Schuh, riesiger Schnabel als Kappe, Auge steht heraus ----
const koerperB = c => { c.beginPath(); c.moveTo(-1.02, 0.52); c.lineTo(-1.1, -0.42); c.quadraticCurveTo(-1.0, -0.66, -0.72, -0.56); c.quadraticCurveTo(-0.42, -0.44, -0.16, -0.62); c.quadraticCurveTo(0.25, -1.0, 0.72, -0.78); c.quadraticCurveTo(1.12, -0.5, 1.2, 0.52); c.closePath(); };
const schnabelB = (c, q) => { c.beginPath(); c.moveTo(0.66, 0.3); c.quadraticCurveTo(0.72, -0.32, 1.12, -0.26); c.quadraticCurveTo(1.55, -0.02 - q * 0.05, 1.95, -0.1 - q * 0.1); c.quadraticCurveTo(2.32, -0.08 - q * 0.1, 2.18, 0.2 - q * 0.08); c.quadraticCurveTo(2.08, 0.36, 1.7, 0.36); c.closePath(); };
const sohleB = c => { c.beginPath(); c.moveTo(-1.1, 0.5); c.lineTo(0.7, 0.4); c.lineTo(1.7, 0.36); c.quadraticCurveTo(2.05, 0.36, 1.98, 0.62); c.quadraticCurveTo(1.92, 0.86, 1.66, 0.86); c.quadraticCurveTo(1.4, 0.76, 1.14, 0.86); c.quadraticCurveTo(0.86, 0.76, 0.6, 0.86); c.lineTo(-0.86, 0.86); c.quadraticCurveTo(-1.16, 0.86, -1.1, 0.5); c.closePath(); };
const schopfB = (c, w) => { c.beginPath(); c.moveTo(-0.08, -0.6); c.quadraticCurveTo(-0.42 + w, -0.9, -0.36 + w, -1.24); c.quadraticCurveTo(-0.12 + w, -1.2, 0.0 + w, -1.06); c.quadraticCurveTo(0.02 + w, -1.36, 0.3 + w, -1.48); c.quadraticCurveTo(0.5 + w, -1.2, 0.5, -0.8); c.closePath(); };

// ---- C: Entengummistiefel im Schaumbad ----
const stiefelC = c => { c.beginPath(); c.moveTo(-0.98, 0.7); c.lineTo(-1.0, -1.2); c.lineTo(0.02, -1.2); c.quadraticCurveTo(0.02, -0.72, 0.3, -0.62); c.quadraticCurveTo(0.66, -0.84, 1.06, -0.66); c.quadraticCurveTo(1.55, -0.4, 1.62, 0.7); c.closePath(); };
const randC = c => { c.beginPath(); c.roundRect(-1.1, -1.5, 1.24, 0.36, 0.16); };
const schnabelC = (c, q) => { c.beginPath(); c.moveTo(1.24, -0.28); c.quadraticCurveTo(1.5, -0.5, 1.8, -0.3 - q * 0.05); c.quadraticCurveTo(2.0, -0.22, 2.16, -0.28 - q * 0.08); c.quadraticCurveTo(2.3, 0.06, 1.95, 0.1); c.lineTo(1.3, 0.16); c.closePath(); };
const SCHAUM = [[-0.9, 0.62, 0.23], [-0.5, 0.56, 0.27], [-0.02, 0.62, 0.22], [0.42, 0.55, 0.28], [0.9, 0.61, 0.23], [1.32, 0.56, 0.27], [1.7, 0.64, 0.2]];
const schaumC = (c, t) => { c.beginPath(); SCHAUM.forEach(([x, y, r], i) => { const g = r + (t === undefined ? 0 : 0.025 * Math.sin(t * 3 + i * 2.1)); c.moveTo(x + g, y); c.arc(x, y, g, 0, TAU); }); };

const zufall = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Seifenblase; u = Lebenszeit 0..1, platzt am Ende mit kurzen Strahlen */
function blase(c, x, y, r, u) {
  if (u > 0.82) { const k = (u - 0.82) / 0.18; c.globalAlpha = 1 - k; [["rgba(20,70,150,.8)", 3.4], ["#fff", 1.8]].forEach(([f, w]) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4; c.moveTo(x + Math.cos(a) * r * (0.7 + k * 0.3), y + Math.sin(a) * r * (0.7 + k * 0.3)); c.lineTo(x + Math.cos(a) * r * (1 + k * 0.5), y + Math.sin(a) * r * (1 + k * 0.5)); } c.strokeStyle = f; c.lineWidth = w; c.stroke(); }); c.globalAlpha = 1; return; }
  fi(c, () => circ(c, x, y, r), "rgba(190,240,255,.55)"); c.lineWidth = 1.6; c.strokeStyle = "rgba(20,80,170,.85)"; c.stroke();
  c.lineWidth = Math.max(1, r * 0.24); c.strokeStyle = "#ff9be0"; c.beginPath(); c.arc(x, y, r * 0.7, 0.2, 1.3); c.stroke();
  fi(c, () => circ(c, x - r * 0.35, y - r * 0.38, r * 0.26), "#fff");
}

export const varianten = [
  {
    idee: "Ganze Badeente, sie quakt und blinzelt",
    outline: s => { const c = s.c; return [() => rumpfA(c), () => circ(c, ...KA), () => schnabelA(c), () => kieferA(c, 0)]; },
    draw(s, t = 0, lw) {
      const c = s.c, q = quak(t);
      fi(c, () => rumpfA(c), verlauf(c, -0.6, 0.86, HELL, SATT, GELB), lw);
      clip(c, () => rumpfA(c), () => { c.fillStyle = "rgba(224,89,12,.28)"; c.beginPath(); c.ellipse(0.75, -0.05, 0.75, 0.34, 0, 0, TAU); c.fill(); c.fillStyle = ORANGE; c.fillRect(-1.3, 0.66, 3.2, 0.3); });
      rumpfA(c); stroke(c, lw); glanz(c, 0.1, -0.98, -0.22, -0.8, -0.1, -0.6, -0.08);
      fi(c, () => kieferA(c, q), ROST, lw * 0.8);
      fi(c, () => circ(c, ...KA), verlauf(c, -1.3, 0.1, HELL, "#ffc21c", GELB), lw);
      glanz(c, 0.12, 0.36, -0.82, 0.46, -1.04, 0.68, -1.1);
      fi(c, () => schnabelA(c), verlauf(c, -0.8, -0.3, "#ffa94a", ORANGE), lw);
      fi(c, () => { c.beginPath(); c.ellipse(0.8, -0.32, 0.13, 0.09, 0, 0, TAU); }, "rgba(255,120,60,.55)");
      auge(c, 1.04, -0.74, 0.21, t, lw * 0.7);
      fi(c, () => fluegel(c, -0.2, 0.2, 1, 0.1 + q * 0.35 + 0.06 * Math.sin(t * 3)), "#ffe45c", lw * 0.8);
    },
    // Blasen steigen in kleinen Bögen auf und platzen
    spur(c, pts, r) {
      c.save(); c.lineCap = "round"; pts.forEach(p => { if (p.id % 3 || p.age >= 0.5) return; const z = zufall(p.id), u = p.age / 0.5, g = r * (0.17 + 0.3 * z) * p.k * Math.min(1, 0.4 + u * 3); blase(c, p.x + Math.sin(u * 5 + z * 6) * 3, p.y - g - u * r * (0.35 + z * 0.75), g, u); }); c.restore();
    },
  },
  {
    idee: "Riesenschnabel als Kappe, Watschelsohle",
    outline: s => { const c = s.c; return [() => koerperB(c), () => sohleB(c), () => schnabelB(c, 0), () => schopfB(c, 0), () => circ(c, 0.62, -0.72, 0.36)]; },
    draw(s, t = 0, lw) {
      const c = s.c, q = quak(t), w = 0.06 * Math.sin(t * 3.4);
      fi(c, () => schopfB(c, w), GELB, lw * 0.9);
      fi(c, () => sohleB(c), verlauf(c, 0.4, 0.86, ORANGE, ROST), lw);
      fi(c, () => koerperB(c), verlauf(c, -0.9, 0.55, HELL, SATT, GELB), lw);
      fi(c, () => fluegel(c, -0.42, 0.0, 0.92, 0.08 + q * 0.3), "#ffe45c", lw * 0.8);
      fi(c, () => schnabelB(c, q), verlauf(c, -0.3, 0.36, "#ffab4d", ORANGE), lw);
      glanz(c, 0.11, 0.98, -0.04, 1.08, -0.1, 1.22, -0.02); fi(c, () => { c.beginPath(); c.ellipse(1.62, 0.1, 0.09, 0.05, 0.1, 0, TAU); }, INK);
      auge(c, 0.62, -0.7, 0.34, t, lw * 0.85);
    },
    // Watschelabdruck: orange Schwimmhaut am Boden, daneben kleine Blasen
    spur(c, pts, r) {
      c.save(); c.lineCap = "round"; pts.forEach(p => { if (p.age >= 0.5) return; const u = p.age / 0.5, z = zufall(p.id);
        if (p.id % 8 === 0) { c.save(); c.globalAlpha = (1 - u) * p.k; c.translate(p.x, p.y + 1); c.scale(p.dir * r * 0.55, r * 0.42); fi(c, () => { c.beginPath(); c.moveTo(-0.9, 0); c.quadraticCurveTo(-0.5, -0.5, 0.5, -1); c.quadraticCurveTo(0.8, -1, 0.7, -0.5); c.quadraticCurveTo(1.15, -0.3, 1.15, 0); c.quadraticCurveTo(1.15, 0.3, 0.7, 0.5); c.quadraticCurveTo(0.8, 1, 0.5, 1); c.quadraticCurveTo(-0.5, 0.5, -0.9, 0); c.closePath(); }, ORANGE); c.restore(); c.save(); c.globalAlpha = (1 - u) * p.k; c.lineWidth = 1.8; c.lineJoin = "round"; c.strokeStyle = INK; c.stroke(); c.restore(); }
        else if (p.id % 4 === 0) { const g = r * (0.24 + 0.16 * z) * p.k; blase(c, p.x, p.y - g - 2 - u * r * 0.9, g, u); } }); c.restore();
    },
  },
  {
    idee: "Entengummistiefel im Schaumbad",
    outline: s => { const c = s.c; return [() => stiefelC(c), () => randC(c), () => schnabelC(c, 0), () => schaumC(c)]; },
    draw(s, t = 0, lw) {
      const c = s.c, q = quak(t);
      fi(c, () => { c.beginPath(); c.moveTo(1.2, 0.0); c.lineTo(1.9, 0.08 + q * 0.1); c.quadraticCurveTo(1.8, 0.28 + q * 0.14, 1.25, 0.28); c.closePath(); }, ROST, lw * 0.8);
      fi(c, () => stiefelC(c), verlauf(c, -1.2, 0.6, HELL, SATT, GELB), lw);
      glanz(c, 0.13, -0.76, -0.95, -0.8, -0.6, -0.76, -0.34);
      fi(c, () => randC(c), "#ffffff", lw); c.fillStyle = "#38a8f0"; [-0.86, -0.42, 0.02].forEach(x => { circ(c, x - 0.05, -1.32, 0.075); c.fill(); });
      fi(c, () => fluegel(c, -0.36, -0.02, 0.85, 0.05 + q * 0.4 + 0.05 * Math.sin(t * 3)), "#ffe45c", lw * 0.8);
      fi(c, () => schnabelC(c, q), verlauf(c, -0.4, 0.15, "#ffab4d", ORANGE), lw);
      auge(c, 0.94, -0.3, 0.23, t, lw * 0.75);
      schaumC(c, t); stroke(c, lw * 2); fi(c, () => schaumC(c, t), verlauf(c, 0.3, 0.9, "#ffffff", "#bfe6ff"));
      c.lineWidth = 0.05; c.strokeStyle = "rgba(60,140,220,.6)"; SCHAUM.forEach(([x, y, r], i) => { if (i % 2) { c.beginPath(); c.arc(x, y, r * 0.55, 3.4, 4.9); c.stroke(); } });
    },
    // Schaumflocken bleiben liegen und schrumpfen, einzelne große Blasen
    spur(c, pts, r) {
      c.save(); c.lineCap = "round";
      const fl = pts.filter(p => p.id % 3 === 0 && p.age < 0.5).map(p => [p.x, p.y - 2, r * (0.26 + 0.16 * zufall(p.id)) * Math.sqrt(1 - p.age / 0.5) * p.k]);
      [["rgba(30,100,190,.75)", 1.6], ["#fff", 0]].forEach(([f, e]) => { c.fillStyle = f; fl.forEach(([x, y, g]) => { if (g > 0.6) { circ(c, x, y, g + e); c.fill(); } }); });
      pts.forEach(p => { if (p.id % 9 || p.age >= 0.5) return; const u = p.age / 0.5; blase(c, p.x, p.y - 7 - u * r * 0.8, r * 0.32 * p.k, u); }); c.restore();
    },
  },
];
