// Springteufel: Kopf verschwindet in der Kiste, Kurbel dreht, er springt an der Feder heraus
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
/** Ursprung am Boden unter dem Kopf, Einheit r */
const boden = (c, p, r, fn) => { c.save(); c.translate(p.x, p.y + r); c.scale(r, r); fn(c); c.restore(); };
const zug = (...ps) => q => { ps.forEach(([x, y], i) => q[i ? "lineTo" : "moveTo"](x, y)); q.closePath(); };
const sternP = (q, x, y, R) => { for (let j = 0; j < 10; j++) { const a = j / 10 * TAU, d = j % 2 ? R * 0.5 : R; q[j ? "lineTo" : "moveTo"](x + Math.sin(a) * d, y - Math.cos(a) * d); } q.closePath(); };
const ZU = 0.46, AUF = 1.16, ENDE = 1.93;
/** Ablauf: Höhe des Kopfes, Stauchung, Deckel, Kurbel, Kiste */
function ablauf(k, hoch, klein) {
  const s = { dy: 0, sx: 1, sy: 1, weg: false, neig: 0, feder: 0, kiste: auf(k / 0.2), deckel: 1, kurbel: 0, rappel: 0, druck: 0, knall: k - AUF };
  if (k < 0.2) { const u = k / 0.2; s.dy = -1.05 * Math.sin(u * Math.PI / 2); s.sy = 1 + 0.1 * Math.sin(u * Math.PI); }
  else if (k < ZU) { const u = cl((k - 0.2) / 0.2), v = glatt(u); s.dy = -1.05 * (1 - u * u); s.sx = mix(1, 0.72, v); s.sy = mix(1, 0.34, v); s.deckel = 1 - glatt((k - 0.38) / 0.08); }
  else if (k < AUF) { const u = (k - ZU) / (AUF - ZU); s.weg = true; s.deckel = 0; s.kurbel = 13 * (1 - (1 - cl(u / 0.86)) ** 1.6); s.rappel = Math.sin(k * 42) * 0.035 * cl(u * 4) * cl((0.86 - u) * 6); s.druck = glatt((u - 0.8) / 0.2); s.sx = 0.6; s.sy = 0.3; }
  else {
    const u = k - AUF, f = 1 - Math.exp(-6.5 * u) * Math.cos(14 * u), z = cl((k - ENDE) / 0.19) ** 2, v = Math.exp(-6.5 * u) * Math.sin(14 * u);
    s.deckel = 1; s.kurbel = 13; s.dy = -hoch * f * (1 - z); s.sx = mix(klein, 1, z) * (1 - 0.14 * v); s.sy = mix(klein, 1, z) * (1 + 0.2 * v); s.neig = Math.sin(u * 9.5) * 0.2 * Math.min(1, u * 5) * Math.exp(-u * 1.3) * (1 - z); s.feder = 1 - z; s.kiste = 1 - glatt((k - ENDE - 0.03) / 0.15); s.sy *= 1 - 0.16 * Math.sin(cl((k - ENDE - 0.17) / 0.1) * Math.PI); s.druck = -0.6 * v;
  }
  return s;
}
/** Kopf-Lage als Rückgabe; seit = seitlicher Ausschlag aus der Neigung */
const lage = (s, d, r, mood) => ({ dx: s.neig * 1.5 * d * r, dy: s.dy * r, rot: s.neig * d, sx: s.sx, sy: s.sy, weg: s.weg, feet: false, mood, blink: false });
/** Feder als Schraube von (0, y0) nach (x1, y1) */
function feder(c, y0, x1, y1, w, n, f, hell) {
  const pfad = von => { c.beginPath(); for (let i = 0; i <= n * 14; i++) { const u = i / (n * 14), a = u * n * TAU + von, x = x1 * u * u, y = mix(y0, y1, u); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * w, y + Math.sin(a) * 0.06); } };
  c.lineCap = c.lineJoin = "round"; pfad(0);
  for (const [b, ff] of [[0.25, "#fff"], [0.19, INK], [0.11, f]]) { c.strokeStyle = ff; c.lineWidth = b; c.stroke(); }
  c.save(); c.translate(-0.02, -0.02); pfad(0); c.strokeStyle = hell; c.lineWidth = 0.035; c.stroke(); c.restore();
}
/** Kurbel an der Seite: Achse x/y, Winkel a */
function kurbel(c, x, y, d, a, knauf) {
  const kx = x + d * (0.27 + 0.07 * Math.cos(a)), ky = y - Math.sin(a) * 0.3; c.lineCap = c.lineJoin = "round";
  for (const [b, f] of [[0.29, "#fff"], [0.2, INK], [0.09, "#ffb02e"]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(x + d * (f === "#fff" ? 0.2 : 0.02), y); c.lineTo(x + d * 0.24, y); c.lineTo(kx, ky); c.stroke(); }
  kleb(c, [[q => q.arc(kx + d * 0.07, ky, 0.13, 0, TAU), knauf]], 0.06); c.fillStyle = "rgba(255,255,255,.8)"; circ(c, kx + d * 0.03, ky - 0.045, 0.035); c.fill();
}
/** Konfetti und Knall-Striche beim Aufspringen, u = Sekunden seit dem Knall */
function knall(c, u, y, farben, n = 12) {
  if (u < 0 || u > 0.85) return; const q = u / 0.85;
  for (let j = 0; j < n; j++) { const a = (j < n / 2 ? 0.1 + 0.95 * j / (n / 2 - 1) : Math.PI - 0.1 - 0.95 * (j - n / 2) / (n / 2 - 1)), w = 1 + (j * 7 % 5) * 0.14, x = Math.cos(a) * (0.45 + (1 - (1 - q) ** 2)), yy = y - Math.sin(a) * 1.25 * w * (1 - (1 - q) ** 2) + q * q * 0.8; c.save(); c.translate(x, yy); c.rotate(j + u * 9); const s = Math.min(1, (1 - q) * 3); c.scale(s, s * (0.55 + 0.45 * Math.abs(Math.cos(u * 11 + j)))); c.fillStyle = farben[j % farben.length]; c.strokeStyle = INK; c.lineWidth = 0.04; c.beginPath(); if (j % 3 === 0) c.arc(0, 0, 0.08, 0, TAU); else if (j % 3 === 1) c.rect(-0.1, -0.06, 0.2, 0.12); else sternP(c, 0, 0, 0.14); c.fill(); c.stroke(); c.restore(); }
  const b = cl(u / 0.2); if (b < 1) { c.strokeStyle = "#fff"; c.lineCap = "round"; c.lineWidth = 0.1 * (1 - b); for (const v of [-1, 1]) for (const w of [0.25, 0.65]) { c.beginPath(); c.moveTo(v * Math.cos(w) * (0.95 + b * 0.2), y - Math.sin(w) * (0.7 + b * 0.2)); c.lineTo(v * Math.cos(w) * (1.05 + b * 0.45), y - Math.sin(w) * (0.8 + b * 0.5)); c.stroke(); } }
}
const steh = (c, s) => { c.rotate(s.rappel * 1.4); const q = Math.max(0.01, s.kiste); c.scale(q * (1 + 0.1 * s.druck), q * (1 - 0.16 * s.druck)); };
// A ------------------------------------------------------------
const A = {
  idee: "Bunte Holzkiste mit Stern, Spiralfeder",
  fx(c0, p, r, k) {
    const d = p.dir, s = ablauf(k, 1.42, 0.6), l = lage(s, d, r, k > AUF ? "happy" : ""), H = 0.82, T = 0.2, W = 1.0, V = 0.85;
    return { ...l,
      back: c => boden(c, p, r, () => { c.save(); steh(c, s);
        if (s.deckel > 0.03) { const y = -H - T, o = s.deckel, spitze = y + mix(T, -0.66, o), w = mix(W, W * 0.86, o); kleb(c, [[zug([-V, y], [V, y], [w, spitze], [-w, spitze]), "#ffd23e"]]); c.fillStyle = "#ff9d1f"; c.beginPath(); zug([-V * 0.72, y - 0.1 * o], [V * 0.72, y - 0.1 * o], [w * 0.74, spitze + 0.12 * o], [-w * 0.74, spitze + 0.12 * o])(c); c.fill(); }
        kleb(c, [[zug([-V, -H - T], [V, -H - T], [W, -H], [-W, -H]), "#2a1a5e"]]); c.restore();
        if (s.feder > 0.05) feder(c, -H + 0.1, l.dx / r, l.dy / r + 0.02, 0.31, 3, "#b9c8ea", "#fff"); }),
      front: c => { c.translate(-l.dx, -l.dy); boden(c, p, r, () => { c.save(); steh(c, s);
        const t = [[q => q.roundRect(-W, -H, W * 2, H, 0.09), "#26b7ff"]]; if (s.deckel < 0.03) t.push([zug([-V, -H - T], [V, -H - T], [W + 0.05, -H + 0.02], [-W - 0.05, -H + 0.02]), "#ffd23e"]); kleb(c, t); kurbel(c, d * W, -H * 0.5, d, s.kurbel, "#ff4f6d");
        c.save(); c.beginPath(); c.roundRect(-W + 0.03, -H + 0.03, W * 2 - 0.06, H - 0.06, 0.07); c.clip(); c.fillStyle = "#ff4f6d"; c.beginPath(); c.rect(-W, -H, W, H / 2); c.rect(0, -H / 2, W, H / 2); c.fill(); c.fillStyle = "rgba(10,18,48,.2)"; c.fillRect(-W, -0.14, W * 2, 0.14); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-W, -H, W * 2, 0.11); c.restore();
        kleb(c, [[q => sternP(q, 0, -H * 0.46, 0.34), "#ffe14d"]], 0.06); c.lineWidth = LW; c.strokeStyle = INK; c.beginPath(); c.roundRect(-W, -H, W * 2, H, 0.09); c.stroke();
        if (s.deckel < 0.03) { c.fillStyle = "#fff3a8"; c.fillRect(-V * 0.85, -H - T + 0.05, V * 0.9, 0.05); } c.restore();
        knall(c, s.knall, -H, ["#ffe14d", "#ff4f6d", "#26b7ff", "#7be35c"]); }); },
    };
  },
};
// B ------------------------------------------------------------
const B = {
  idee: "Zirkuszelt: Dach wird Hut, Balgfeder",
  fx(c0, p, r, k) {
    const d = p.dir, s = ablauf(k, 1.3, 0.55), l = lage(s, d, r, k > AUF ? "happy" : ""), H = 0.8, W = 0.99, E = 0.17;
    const trommel = q => { q.moveTo(-W, -H); q.lineTo(-W * 0.94, -0.1); q.bezierCurveTo(-W * 0.9, 0.06, W * 0.9, 0.06, W * 0.94, -0.1); q.lineTo(W, -H); q.ellipse(0, -H, W, E, 0, 0, Math.PI); q.closePath(); };
    const dach = (c, wind, br = 1) => { c.scale(br, 1); // Fuß bei y = 0, Spitze bei -0.78
      kleb(c, [[q => { q.moveTo(0, -0.74); q.lineTo(0, -1.02); q.quadraticCurveTo(-d * 0.16, -1.1 + wind, -d * 0.36, -0.97 + wind); q.quadraticCurveTo(-d * 0.18, -0.9, 0, -0.84); }, "#ffe14d"], [q => { q.moveTo(0, -0.78); q.quadraticCurveTo(0.25, -0.35, 0.94, -0.06); for (let i = 0; i < 6; i++) { const x = 0.94 - i * 0.3133; q.quadraticCurveTo(x - 0.157, 0.24 + Math.sin((i + 0.5) / 6 * Math.PI) * 0.1, x - 0.3133, Math.sin((i + 1) / 6 * Math.PI) * 0.1 - 0.06); } q.quadraticCurveTo(-0.25, -0.35, 0, -0.78); }, "#ff4654"]]);
      c.fillStyle = "#fff"; for (const [a, b] of [[-0.62, -0.31], [0, 0.31], [0.62, 0.92]]) { c.beginPath(); c.moveTo(0, -0.73); c.quadraticCurveTo(a * 0.3, -0.35, a, -0.02 + (1 - Math.abs(a)) * 0.04); c.quadraticCurveTo((a + b) / 2, 0.15, b, -0.02 + (1 - Math.abs(b)) * 0.04); c.quadraticCurveTo(b * 0.3, -0.35, 0, -0.73); c.fill(); }
      c.fillStyle = "rgba(10,18,48,.16)"; c.beginPath(); c.moveTo(0, -0.73); c.quadraticCurveTo(0.23, -0.35, 0.88, -0.06); c.lineTo(0.55, 0.05); c.quadraticCurveTo(0.14, -0.35, 0, -0.73); c.fill();
    };
    const zu = 1 - s.deckel, ein = glatt((k - 0.27) / 0.19);
    return { ...l,
      back: c => boden(c, p, r, () => { c.save(); steh(c, s); kleb(c, [[q => q.ellipse(0, -H, W, E, 0, 0, TAU), "#2a1a5e"]]); c.restore();
        if (s.feder > 0.05) { const y1 = l.dy / r + 0.02, n = 7, t = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), y = mix(-H + 0.12, y1, u); t.push([q => q.ellipse(l.dx / r * u * u, y, 0.42 - 0.07 * u, 0.12, l.rot * u, 0, TAU), i % 2 ? "#fff" : "#ff9d1f"]); } kleb(c, t, 0.06); } }),
      face: c => { if (k < AUF) return; boden(c, p, r, () => { const z = glatt((k - ENDE) / 0.2); if (z > 0.95) return; c.translate(0, -1.62); c.rotate(-d * 0.1 + s.neig * d * 0.6); c.scale(1 - z, 1 - z); dach(c, Math.sin(k * 14) * 0.05); }); },
      front: c => { c.translate(-l.dx, -l.dy); boden(c, p, r, () => { c.save(); steh(c, s);  kleb(c, [[trommel, "#28c7b7"]]); kurbel(c, d * W * 0.97, -H * 0.5, d, s.kurbel, "#ffe14d");
        c.save(); c.beginPath(); trommel(c); c.clip(); c.fillStyle = "#ffe14d"; for (let i = -3; i < 4; i++) { const x = i * 0.36; c.beginPath(); zug([x, -H + 0.12], [x + 0.17, -0.31], [x, 0.0], [x - 0.17, -0.31])(c); c.fill(); } c.fillStyle = "rgba(10,18,48,.18)"; c.fillRect(W * 0.55, -1, 1, 1.2); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(-W * 0.8, -1, 0.1, 1.2); c.restore();
        c.strokeStyle = "#ff4654"; c.lineWidth = 0.09; c.beginPath(); c.ellipse(0, -H + 0.09, W * 0.96, E, 0, 0.1, Math.PI - 0.1); c.stroke(); c.lineWidth = LW; c.strokeStyle = INK; c.beginPath(); trommel(c); c.stroke();
        if (k < AUF && (ein > 0 || zu > 0.9)) { c.translate(0, mix(-2.0, -H - 0.03, ein) - Math.max(0, s.rappel) * 2); c.scale(cl(ein * 4), cl(ein * 4)); if (ein > 0.01) dach(c, Math.sin(k * 14) * 0.05, 1.18); } c.restore();
        knall(c, s.knall, -H, ["#ffe14d", "#ff4654", "#28c7b7", "#fff"]); }); },
    };
  },
};
// C ------------------------------------------------------------
const C = {
  idee: "Kistenwesen verschluckt ihn und niest ihn aus",
  fx(c0, p, r, k) {
    const d = p.dir, s = ablauf(k, 1.42, 0.6), l = lage(s, d, r, k > AUF ? "happy" : ""), H = 0.74, W = 1.0;
    const kau = s.weg ? Math.abs(Math.sin(k * 15)) * cl((AUF - 0.12 - k) * 9) : 0, nies = s.weg ? glatt((k - AUF + 0.14) / 0.14) : 0, o = s.deckel, dy = -H - 0.06 - kau * 0.09;
    const zahn = (c, y, v, w) => { const t = []; for (let i = -2; i < 3; i++) t.push([q => { const x = i * 0.36 * w; q.moveTo(x - 0.11, y); q.lineTo(x + 0.11, y); q.quadraticCurveTo(x + 0.09, y + v * 0.17, x, y + v * 0.17); q.quadraticCurveTo(x - 0.09, y + v * 0.17, x - 0.11, y); }, "#fff"]); c.lineJoin = "round"; for (const [q, f] of t) { c.beginPath(); q(c); c.fillStyle = f; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.05; c.stroke(); } };
    const deckel = (c, h) => q => { q.moveTo(-W - 0.04, 0); q.bezierCurveTo(-W - 0.04, -h * 1.1, -W * 0.5, -h * 1.25, 0, -h * 1.25); q.bezierCurveTo(W * 0.5, -h * 1.25, W + 0.04, -h * 1.1, W + 0.04, 0); q.closePath(); };
    return { ...l,
      back: c => boden(c, p, r, () => { c.save(); steh(c, s);
        if (o > 0.03) { c.save(); c.translate(0, -H - 0.14); const h = mix(0.3, 0.62, o); kleb(c, [[deckel(c, h), "#8a4cf5"]]); c.save(); c.scale(0.8, 0.8); c.beginPath(); deckel(c, h)(c); c.fillStyle = "#c22a62"; c.fill(); c.restore(); c.restore(); }
        kleb(c, [[q => q.ellipse(0, -H, W * 0.95, 0.17, 0, 0, TAU), "#7a1746"]]); c.restore();
        if (s.feder > 0.05) feder(c, -H + 0.08, l.dx / r, l.dy / r + 0.02, 0.29, 3, "#ff7fb0", "#ffd0e2"); }),
      front: c => { c.translate(-l.dx, -l.dy); boden(c, p, r, () => { c.save(); steh(c, s); const b = 1 + kau * 0.05;

        const t = [[q => q.ellipse(-0.45, -0.03, 0.27, 0.11, 0, 0, TAU), "#ffb02e"], [q => q.ellipse(0.45, -0.03, 0.27, 0.11, 0, 0, TAU), "#ffb02e"], [q => { q.moveTo(-W, -H); q.quadraticCurveTo(-W * b * 1.08, -H / 2, -W * 0.92, -0.08); q.quadraticCurveTo(0, 0, W * 0.92, -0.08); q.quadraticCurveTo(W * b * 1.08, -H / 2, W, -H); q.closePath(); }, "#8a4cf5"]];
        if (o < 0.03) { c.save(); c.translate(0, dy); kleb(c, [[deckel(c, 0.36), "#8a4cf5"]]); c.restore(); }
        kleb(c, t);
 kurbel(c, d * W * b, -H * 0.45, d, s.kurbel, "#ffd23e");        if (o < 0.03) { c.fillStyle = "#7a1746"; c.fillRect(-W * 0.92, dy, W * 1.84, -H - dy + 0.02); c.save(); c.translate(0, dy); c.fillStyle = "#8a4cf5"; c.beginPath(); deckel(c, 0.36)(c); c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); c.fillStyle = "#c7a3ff"; c.beginPath(); c.ellipse(-0.42, -0.31, 0.22, 0.055, -0.2, 0, TAU); c.fill(); c.restore(); zahn(c, dy, 1, 1); }
        else zahn(c, -H, -1, 1);
        c.fillStyle = "#5dead0"; for (const [x, y, R] of [[-0.72, -0.22, 0.1], [0.72, -0.46, 0.09], [0.78, -0.2, 0.06], [-0.78, -0.5, 0.06]]) { circ(c, x, y, R); c.fill(); }
        // Augen: kauen genüsslich, vor dem Niesen fest zu, danach groß
        for (const v of [-1, 1]) { const x = v * 0.25, y = -H * 0.5; c.lineCap = "round"; c.strokeStyle = INK;
          if (s.weg) { c.lineWidth = 0.075; c.beginPath(); if (nies > 0.3) { c.moveTo(x + v * 0.14, y - 0.12); c.lineTo(x - v * 0.06, y); c.lineTo(x + v * 0.14, y + 0.12); } else c.arc(x, y + 0.05, 0.14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
          else { const g = k > AUF ? 1.12 : 1; c.beginPath(); c.ellipse(x, y, 0.17 * g, 0.2 * g, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 0.05; c.stroke(); const px = x + (k > AUF ? s.neig * d * 0.3 : 0), py = y - 0.07; circ(c, px, py, 0.1); c.fillStyle = INK; c.fill(); circ(c, px - 0.035, py - 0.04, 0.035); c.fillStyle = "#fff"; c.fill(); } }
        c.restore(); knall(c, s.knall, -H, ["#5dead0", "#ff7fb0", "#ffd23e", "#fff"]); }); },
    };
  },
};
export const varianten = [A, B, C];
