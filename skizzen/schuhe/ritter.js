// Ritterstiefel: A Plattenstiefel mit Federbusch, B Helm mit Klappvisier, C Schnabelschuh mit Stulpe. Spur: Funken
import { INK, TAU, circ, stroke } from "/js/ui/render/paint.js";

const fi = (c, form, farbe, w) => { form(); c.fillStyle = farbe; c.fill(); if (w) stroke(c, w); };
const clip = (c, form, fn) => { c.save(); form(); c.clip(); fn(); c.restore(); };
const grad = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const strich = (c, farbe, w, form) => { c.beginPath(); form(); c.strokeStyle = farbe; c.lineWidth = w; c.stroke(); };
// Sticker-Rand für bewegte Teile (outline() kennt die Zeit nicht), immer vor allem anderen zeichnen
const rand = (c, lw, ...formen) => formen.forEach(f => { f(); c.strokeStyle = "#fff"; c.lineWidth = lw * 2.4; c.stroke(); });

const STAHL = ["#f6faff", "#93a6c8"], GOLD = "#ffc933", GOLD2 = "#e09112", ROT = "#f0394b";
// Klappern im Schritt-Takt: kurzer Ausschlag beim Auftreten, der schnell abklingt; i verschiebt je Platte
const takt = t => (((t ?? 0) * 7 / TAU - 0.5) % 1 + 1) % 1;
const klapp = (t, i) => { if (t === undefined) return 0; const u = Math.max(0, takt(t) - i * 0.045); return u ? Math.exp(-u * 4.5) * Math.sin(u * 34) : 0; };
const sporn = (c, x, y, g, t, lw) => {
  strich(c, INK, 0.3, () => { c.moveTo(-0.85, y + 0.02); c.lineTo(x, y); }); strich(c, GOLD, 0.13, () => { c.moveTo(-0.85, y + 0.02); c.lineTo(x, y); });
  fi(c, () => STERN(c, x, y, g, t), GOLD, lw * 0.7); fi(c, () => circ(c, x, y, g * 0.24), INK);
};
const STERN = (c, x, y, g, t) => { const a = t === undefined ? 0 : t * 1.5 + klapp(t, 0) * 0.8; c.beginPath(); for (let k = 0; k < 12; k++) { const w = a + k * TAU / 12, q = k % 2 ? g * 0.52 : g; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); };
// Feder: Kiel von (0,0) nach oben hinten, mit Einschnitt
const FEDER = (c, l, b) => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-b * 0.2, -l * 0.7, -b * 0.55, -l * 0.92); c.quadraticCurveTo(-b * 1.15, -l * 1.12, -b * 1.5, -l * 0.8); c.quadraticCurveTo(-b * 1.55, -l * 0.62, -b * 1.18, -l * 0.6); c.quadraticCurveTo(-b * 1.45, -l * 0.42, -b * 1.05, -l * 0.34); c.quadraticCurveTo(-b * 0.75, -l * 0.05, 0, 0); c.closePath(); };

// ---------- A ----------
const oben = x => -0.42 + 0.9 * Math.max(0, (x + 0.1) / 2.2) ** 1.9;
const PLATTE = (c, x0, x1) => { c.beginPath(); c.moveTo(x0, 0.62); c.lineTo(x0, oben(x0) - 0.06); c.quadraticCurveTo((x0 + x1) / 2, oben((x0 + x1) / 2) - 0.11, x1, oben(x1) - 0.03); c.quadraticCurveTo(x1 + 0.24, (oben(x1) + 0.62) / 2, x1 + 0.04, 0.62); c.closePath(); };
const SPITZE = c => { c.beginPath(); c.moveTo(1.2, 0.62); c.lineTo(1.2, oben(1.2)); c.quadraticCurveTo(1.86, 0.06, 2.14, 0.5); c.quadraticCurveTo(2.2, 0.66, 2.0, 0.68); c.closePath(); };
const SCHAFT = c => { c.beginPath(); c.moveTo(-0.96, 0.62); c.quadraticCurveTo(-1.12, 0.1, -0.88, -0.38); c.quadraticCurveTo(-1.0, -0.66, -1.04, -0.92); c.quadraticCurveTo(-0.5, -0.8, 0.22, -1.0); c.quadraticCurveTo(0.2, -0.64, 0.06, -0.42); c.quadraticCurveTo(0.42, 0.0, 0.3, 0.62); c.closePath(); };
const SOHLE = c => { c.beginPath(); c.roundRect(-1.06, 0.56, 3.14, 0.28, 0.12); };

// ---------- B ----------
const HELM = c => { c.beginPath(); c.moveTo(-0.98, 0.84); c.quadraticCurveTo(-1.16, 0.3, -1.0, -0.42); c.lineTo(-0.2, -0.42); c.quadraticCurveTo(0.08, -0.98, 0.82, -0.98); c.quadraticCurveTo(1.72, -0.94, 1.84, 0.0); c.quadraticCurveTo(1.94, 0.5, 1.76, 0.84); c.closePath(); };
const VISIER = c => { c.beginPath(); c.moveTo(-0.1, -0.24); c.quadraticCurveTo(0.55, -0.42, 1.18, -0.26); c.quadraticCurveTo(1.42, 0.02, 1.5, 0.24); c.quadraticCurveTo(1.12, 0.62, 0.42, 0.7); c.quadraticCurveTo(-0.1, 0.5, -0.1, -0.24); c.closePath(); };
const BUSCH = (c, t) => { const w = 0.07 * Math.sin((t ?? 0) * 7) + klapp(t, 0) * 0.05; c.beginPath(); c.moveTo(1.3, -0.82); c.quadraticCurveTo(1.36, -1.3, 0.86, -1.42 - w * 0.5); c.quadraticCurveTo(0.6, -1.62, 0.26, -1.44 - w); c.quadraticCurveTo(-0.1, -1.56, -0.36, -1.24 - w); c.quadraticCurveTo(-0.78, -1.2, -0.8, -0.74 - w * 1.6); c.quadraticCurveTo(-0.5, -0.92 - w, -0.3, -0.72); c.quadraticCurveTo(0.2, -1.0, 0.5, -0.92); c.closePath(); };
const visier = t => { if (t === undefined) return 0.5; const u = t % 2.4; const auf = u < 0.6 ? 0 : u < 0.8 ? (u - 0.6) * 5 : u < 1.7 ? 1 : u < 1.8 ? (1.8 - u) * 10 : 0; return auf * 1.3 + (auf < 1 && auf > 0 ? 0 : klapp(t, 1) * 0.07); };

// ---------- C ----------
const SCHNABEL = c => { c.beginPath(); c.moveTo(-0.98, 0.84); c.quadraticCurveTo(-1.16, 0.3, -0.9, -0.36); c.lineTo(0.05, -0.4); c.quadraticCurveTo(0.5, 0.06, 1.1, 0.08); c.quadraticCurveTo(1.74, 0.04, 1.72, -0.5); c.quadraticCurveTo(1.66, -0.8, 1.26, -0.76); c.quadraticCurveTo(1.36, -1.16, 1.78, -1.08); c.quadraticCurveTo(2.2, -0.96, 2.16, -0.24); c.quadraticCurveTo(2.1, 0.84, 1.0, 0.84); c.closePath(); };
const STULPE = c => { c.beginPath(); c.moveTo(-0.92, -0.28); c.quadraticCurveTo(-0.98, -0.8, -1.34, -1.14); c.quadraticCurveTo(-0.44, -1.42, 0.5, -1.18); c.quadraticCurveTo(0.14, -0.8, 0.1, -0.3); c.quadraticCurveTo(-0.4, -0.12, -0.92, -0.28); c.closePath(); };
const FITTICH = (c, t, i) => { const a = -1.0 - i * 0.42 + klapp(t, i) * 0.12 + 0.12 * Math.sin((t ?? 0) * 7 - i * 0.6); c.beginPath(); const x = -0.62, y = 0.22, l = 0.92 - i * 0.08, q = (u, v) => [x + Math.sin(a) * u - Math.cos(a) * v, y - Math.cos(a) * u - Math.sin(a) * v]; c.moveTo(...q(0, 0.12)); c.quadraticCurveTo(...q(l * 0.7, 0.3), ...q(l, 0.04)); c.quadraticCurveTo(...q(l * 0.75, -0.24), ...q(0, -0.14)); c.closePath(); };

// ---------- Spur ----------
const FUNKE = (c, x, y, g, a) => { c.beginPath(); for (let k = 0; k < 8; k++) { const w = a + k * TAU / 8, q = k % 2 ? g * 0.36 : g; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); };
const FARBEN = ["#fff3a0", "#ffd23f", "#ff9a1f"];
// Funken fliegen nach hinten oben und fallen; schweif = Länge des Strichs hinter dem Funken
function funken(c, pts, r, jede, schweif, stern) {
  c.save(); c.lineCap = c.lineJoin = "round";
  pts.forEach(p => {
    if (p.id % jede) return; const n = Math.floor(p.id / jede), s = n * 7 % 5, dauer = 0.28 + s * 0.045, u = p.age / dauer; if (u >= 1) return;
    const vx = -p.dir * (1.1 + s * 0.3), h = 0.45 + (n * 3 % 4) * 0.2, ort = v => [p.x + vx * v * r, p.y - r * (0.08 + 4 * h * v * (1 - v))], [x, y] = ort(u), [x0, y0] = ort(Math.max(0, u - schweif)), g = r * (0.2 + s * 0.035) * (1 - u * 0.6) * p.k;
    const form = () => (stern ? FUNKE(c, x, y, g * 1.7, n + p.age * 9) : circ(c, x, y, g * 0.7)), schwanz = () => { const nx = y0 - y, ny = x - x0, l = Math.hypot(nx, ny) || 1, q = g * 0.7 / l; c.beginPath(); c.moveTo(x + nx * q, y + ny * q); c.lineTo(x0, y0); c.lineTo(x - nx * q, y - ny * q); c.closePath(); };
    // Kontur zuerst und doppelt breit, dann die Fläche: hält auch kleine Funken hell
    if (schweif) { schwanz(); stroke(c, r * 0.17); } form(); stroke(c, r * 0.17); if (schweif) fi(c, schwanz, "#ff8a1f"); fi(c, form, FARBEN[n % 3]);
  }); c.restore();
}

export const varianten = [
  { idee: "Plattenstiefel, Schuppen klappern, Sternsporn",
    outline: s => [() => SOHLE(s.c), () => SCHAFT(s.c), () => PLATTE(s.c, 0.2, 1.3), () => SPITZE(s.c)],
    draw(s, t, lw) {
      const c = s.c, st = grad(c, -0.7, 0.62, ...STAHL), fed = (l, b, a, f) => { c.save(); c.translate(-0.42, -0.72); c.rotate(a + 0.1 * Math.sin((t ?? 0) * 7 - 0.6) + klapp(t, 0) * 0.08); f(() => FEDER(c, l, b)); c.restore(); };
      fed(0.82, 0.62, -0.04, f => rand(c, lw, f)); rand(c, lw, () => STERN(c, -1.24, 0.12, 0.29, t));
      fed(0.82, 0.62, -0.04, f => { fi(c, f, ROT, lw); strich(c, "#ff97a0", 0.08, () => { c.moveTo(-0.24, -0.36); c.quadraticCurveTo(-0.36, -0.6, -0.62, -0.68); }); });
      sporn(c, -1.24, 0.12, 0.29, t, lw); fi(c, () => SPITZE(c), grad(c, -0.1, 0.7, ...STAHL), lw); strich(c, "#fff", 0.08, () => { c.moveTo(1.6, 0.16); c.quadraticCurveTo(1.78, 0.24, 1.86, 0.36); });
      fi(c, () => PLATTE(c, 0.05, 1.24), INK, lw * 0.75);   // dunkel unter den Platten, sichtbar wenn sie hüpfen
      // Von vorn nach hinten, so liegt jede Platte über der nächsten
      [[0.7, 1.24], [0.05, 0.66]].forEach(([a, b], i) => { const k = klapp(t, 2 - i); c.save(); c.translate(0, -Math.abs(k) * 0.3); c.translate(a, 0.6); c.rotate(-Math.abs(k) * 0.16); c.translate(-a, -0.6); fi(c, () => PLATTE(c, a, b), st, lw * 0.75); strich(c, "#fff", 0.07, () => { c.moveTo(b - 0.1, oben(b) + 0.1); c.quadraticCurveTo(b + 0.03, 0.2, b - 0.02, 0.34); }); c.restore(); });
      const schaft = () => SCHAFT(c); fi(c, schaft, st, lw);
      clip(c, schaft, () => { c.fillStyle = "rgba(60,84,140,.35)"; c.beginPath(); c.moveTo(-1.2, -1.3); c.lineTo(-0.72, -1.3); c.quadraticCurveTo(-0.6, -0.4, -0.76, 0.7); c.lineTo(-1.2, 0.7); c.fill(); strich(c, "#fff", 0.12, () => { c.moveTo(-0.3, -0.6); c.lineTo(-0.34, -0.4); });
        strich(c, INK, 0.34, () => { c.moveTo(-1.1, -0.84); c.quadraticCurveTo(-0.5, -0.72, 0.3, -0.92); }); strich(c, GOLD, 0.2, () => { c.moveTo(-1.1, -0.86); c.quadraticCurveTo(-0.5, -0.74, 0.3, -0.94); });
        strich(c, INK, lw * 0.6, () => { c.moveTo(-1.0, -0.32); c.quadraticCurveTo(-0.4, -0.12, 0.16, -0.4); }); });
      schaft(); stroke(c, lw); fi(c, () => circ(c, -0.36, 0.14, 0.2), GOLD, lw * 0.65); fi(c, () => circ(c, -0.41, 0.09, 0.06), "#fff");
      fi(c, () => SOHLE(c), "#6f80a8", lw);
    },
    spur(c, pts, r) { funken(c, pts, r, 3, 0.22, false); } },

  { idee: "Ritterhelm als Kappe, Visier klappt, Augen gucken",
    outline: s => [() => HELM(s.c)],
    draw(s, t, lw) {
      const c = s.c, helm = () => HELM(c), busch = () => BUSCH(c, t); rand(c, lw, busch, () => STERN(c, -1.24, 0.16, 0.28, t));
      fi(c, busch, grad(c, -1.5, -0.7, "#ff5a62", "#d81f3c"), lw); strich(c, "#ffa3a6", 0.08, () => { c.moveTo(0.1, -1.24); c.quadraticCurveTo(0.45, -1.32, 0.8, -1.2); });
      sporn(c, -1.24, 0.16, 0.28, t, lw); fi(c, helm, grad(c, -0.95, 0.85, ...STAHL), lw);
      clip(c, helm, () => { c.fillStyle = "#53648f"; c.fillRect(-1.2, 0.62, 3.2, 0.3); strich(c, INK, 0.3, () => { c.moveTo(-1.1, -0.32); c.lineTo(-0.1, -0.32); }); strich(c, GOLD, 0.17, () => { c.moveTo(-1.1, -0.35); c.lineTo(-0.14, -0.35); }); strich(c, "#fff", 0.12, () => { c.moveTo(0.3, -0.62); c.quadraticCurveTo(0.55, -0.8, 0.85, -0.78); }); });
      helm(); stroke(c, lw);
      // Sehschlitz mit Augen, davor das Visier (Drehpunkt an der Seite)
      fi(c, () => { c.beginPath(); c.roundRect(0.3, -0.34, 1.34, 0.66, 0.26); }, "#1b2447", lw * 0.6);
      const a = visier(t), b = t !== undefined && t % 2.4 > 1.2 && t % 2.4 < 1.32; [[0.82, 0], [1.3, 0]].forEach(([x, y]) => { if (b) return strich(c, "#fff", 0.08, () => { c.moveTo(x - 0.14, y); c.lineTo(x + 0.14, y); }); fi(c, () => { c.beginPath(); c.ellipse(x, y, 0.19, 0.24, 0, 0, TAU); }, "#fff"); fi(c, () => circ(c, x + 0.05, y + 0.03, 0.115), INK); fi(c, () => circ(c, x + 0.01, y - 0.04, 0.045), "#fff"); });
      c.save(); c.translate(0.1, 0.06); c.rotate(-a); c.translate(-0.1, -0.06); const v = () => VISIER(c); fi(c, v, grad(c, -0.4, 0.7, "#ffffff", "#a9bad8"), lw);
      strich(c, INK, 0.1, () => { [[0.5, -0.04, 1.14, -0.02], [0.56, 0.2, 1.12, 0.2], [0.56, 0.42, 0.9, 0.4]].forEach(([x, y, z, w]) => { c.moveTo(x, y); c.lineTo(z, w); }); }); fi(c, () => circ(c, 0.1, 0.06, 0.15), GOLD, lw * 0.6); c.restore();
    },
    // Je Schritt eine kleine Funkenkrone, dazwischen einzelne Punkte
    spur(c, pts, r) {
      pts.forEach(p => { if (p.id % 12 || p.age > 0.34) return; const u = p.age / 0.34; c.save(); c.lineCap = "round"; [[INK, 0.24], ["#ffd23f", 0.12]].forEach(([f, w]) => { c.strokeStyle = f; c.lineWidth = r * w * (1 - u * 0.5); c.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI * (0.12 + k * 0.19), q0 = r * (0.3 + u * 0.75), q1 = q0 + r * 0.42 * (1 - u); c.moveTo(p.x + Math.cos(a) * q0, p.y + Math.sin(a) * q0 * 0.9); c.lineTo(p.x + Math.cos(a) * q1, p.y + Math.sin(a) * q1 * 0.9); } c.stroke(); }); c.restore(); });
      funken(c, pts, r, 5, 0, true); } },

  { idee: "Schnabelschuh mit Stulpe und Federflügel",
    outline: s => [() => SCHNABEL(s.c), () => STULPE(s.c)],
    draw(s, t, lw) {
      const c = s.c, schuh = () => SCHNABEL(c), stulpe = () => STULPE(c); rand(c, lw, ...[0, 1, 2].map(i => () => FITTICH(c, t, i)));
      fi(c, schuh, grad(c, -0.6, 0.85, ...STAHL), lw);
      clip(c, schuh, () => { c.fillStyle = "#53648f"; c.fillRect(-1.2, 0.66, 2.6, 0.3);
        [[0.5, 0], [0.98, 1], [1.46, 2]].forEach(([x, i]) => { const k = klapp(t, i) * 0.08; strich(c, INK, lw * 0.6, () => { c.moveTo(x - 0.1 + k, -0.3); c.quadraticCurveTo(x + 0.28 + k, 0.3, x - 0.05 + k, 0.9); }); strich(c, "#fff", 0.07, () => { c.moveTo(x - 0.06 + k, 0.2); c.quadraticCurveTo(x + 0.02 + k, 0.34, x - 0.02 + k, 0.48); }); });
        strich(c, INK, lw * 0.6, () => { c.moveTo(1.5, 0.02); c.lineTo(2.3, 0.24); c.moveTo(1.6, -0.42); c.lineTo(2.3, -0.42); }); });
      schuh(); stroke(c, lw);
      [2, 1, 0].forEach(i => fi(c, () => FITTICH(c, t, i), ["#ffe27a", GOLD, GOLD2][i], lw * 0.6)); fi(c, () => circ(c, -0.56, 0.24, 0.19), ROT, lw * 0.7); fi(c, () => circ(c, -0.61, 0.19, 0.06), "#fff");
      c.save(); c.translate(0, klapp(t, 0) * 0.04); fi(c, stulpe, grad(c, -1.3, -0.2, "#4b8bff", "#2350c8"), lw); clip(c, stulpe, () => { strich(c, INK, 0.36, () => { c.moveTo(-1.4, -1.12); c.quadraticCurveTo(-0.44, -1.38, 0.6, -1.14); }); strich(c, GOLD, 0.24, () => { c.moveTo(-1.4, -1.14); c.quadraticCurveTo(-0.44, -1.4, 0.6, -1.16); }); }); stulpe(); stroke(c, lw);
      fi(c, () => { c.beginPath(); c.moveTo(-0.42, -0.94); c.lineTo(-0.22, -0.68); c.lineTo(-0.42, -0.42); c.lineTo(-0.62, -0.68); c.closePath(); }, "#fff"); c.restore();
      // Glöckchen an der Schnabelspitze
      c.save(); c.translate(1.3, -0.76); c.rotate(0.3 * Math.sin((t ?? 0) * 7) + klapp(t, 1) * 0.5); fi(c, () => c.beginPath() || (c.moveTo(-0.07, 0.04), c.quadraticCurveTo(0, -0.04, 0.07, 0.04), c.quadraticCurveTo(0.14, 0.2, 0.22, 0.34), c.lineTo(-0.22, 0.34), c.quadraticCurveTo(-0.14, 0.2, -0.07, 0.04), c.closePath()), GOLD, lw * 0.65); fi(c, () => circ(c, 0, 0.42, 0.075), INK); c.restore();
    },
    spur(c, pts, r) { funken(c, pts, r, 4, 0, true); funken(c, pts.filter(p => p.id % 4 === 2).map(p => ({ ...p, id: p.id >> 1 })), r, 1, 0.16, false); } },
];
