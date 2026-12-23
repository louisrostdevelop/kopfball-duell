// Emote Trampolin: Hüpfen, Salto, Landung. Rechnet in Kopf-Radien: Boden = 0, Kopfmitte = (0, -1), +x = Blickrichtung
// Im Salto dreht die ganze Figur samt Schuh: dann weg = true und die Figur zeichnet sich hier selbst (p.ch, Teamfarbe).
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawHead, drawShoe } from "/js/ui/render/art.js";
const L = 0.075, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = x => (x = cl(x), x * x * (3 - 2 * x));
const plopp = x => (x = cl(x), 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2), mix = (a, b, u) => a + (b - a) * u, huegel = (x, m, w) => glatt(1 - Math.abs(x - m) / w);
const zufall = n => { const s = Math.sin(n * 57.3 + 2.1) * 43758.5; return s - Math.floor(s); };
function raum(c, p, r, f, a = {}) { c.save(); c.translate(p.x - (a.dx || 0), p.y + r - (a.dy || 0)); c.scale(p.dir * r, r); c.lineJoin = c.lineCap = "round"; f(); c.restore(); }
const KONF = ["#ffd23f", "#ff4f9a", "#27c4ff", "#5ee08a", "#fff"];
const stern = (c, x, y, s, a = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? s * 0.48 : s, w = a - Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.closePath(); };
/** Ganze Figur starr gedreht um die Kopfmitte. x, y = Fußpunkt ohne Drehung, sc = Kopfgröße */
function figur(c, p, r, t, { x = 0, y = 0, rot = 0, sc = 1, sx = 1, sy = 1, mood = "happy" }) {
  c.save(); c.translate(p.x + x * p.dir * r, p.y + r + y * r - sc * r); c.rotate(rot * p.dir);
  c.save(); c.scale(sc * sx, sc * sy); drawHead(c, p.ch, 0, 0, r, { dir: p.dir, look: p.dir > 0 ? 0 : Math.PI, mood, t }); c.restore();
  drawShoe(c, p.dir * 12 * r / 46, sc * r - 12 * r / 46, 18 * r / 46, p.dir, p.i ? "#22d3ee" : "#ff6b1a", 0); c.restore();
}
/** Hüpfplan: [Beginn, Ende, Höhe] je Flug; dazwischen Kontakt. Liefert { y, tief 0..1, flug, u } */
function huepf(plan, k, tiefe) {
  for (let i = 0; i < plan.length; i++) {
    const [a, b, h] = plan[i]; if (k >= a && k < b) { const u = (k - a) / (b - a); return { y: -h * 4 * u * (1 - u), tief: 0, flug: i, u, v: 1 - 2 * u }; }
    const von = i ? plan[i - 1][1] : a - 0.13; if (k >= von && k < a) { const u = (k - von) / (a - von), t = Math.sin(u * Math.PI) * tiefe * (0.65 + 0.35 * i / plan.length); return { y: t, tief: t, flug: -1, u, v: 0 }; }
  }
  const n = plan[plan.length - 1][1], q = k - n, t = q > 0 ? Math.exp(-q * 7) * Math.sin(q * 17) * tiefe : 0; return { y: Math.max(0, t), tief: Math.max(0, t), flug: -1, u: 0, v: 0 };
}
/** Schwung-Bögen um die drehende Figur: u = Saltofortschritt */
function schwung(c, x, y, q, a, st, richt = 1, col = "#fff") {
  if (st < 0.03) return;
  for (const o of [0, Math.PI]) for (const [f, d] of [[INK, 0.045], [col, 0]]) {
    c.beginPath(); for (let i = 0; i <= 14; i++) { const w = a + o - richt * i * 0.085, b = 0.1 * Math.sin((1 - i / 14) * Math.PI * 0.9) * st + d; c.lineTo(x + Math.cos(w) * (q + b), y + Math.sin(w) * (q + b)); }
    for (let i = 14; i >= 0; i--) { const w = a + o - richt * i * 0.085, b = 0.1 * Math.sin((1 - i / 14) * Math.PI * 0.9) * st + d; c.lineTo(x + Math.cos(w) * (q - b), y + Math.sin(w) * (q - b)); }
    c.closePath(); c.fillStyle = f; c.fill();
  }
}
function konfetti(c, k, t0, x, y, n, w = 1) {
  const s = k - t0; if (s <= 0 || s > 0.9) return;
  for (let i = 0; i < n; i++) { const a = -Math.PI * (0.05 + 0.9 * (i + 0.5) / n), v = (1.1 + 0.8 * zufall(i)) * w, q = 1 - Math.exp(-s * 5), g = cl((0.9 - s) * 5), px = x + Math.cos(a) * v * q, py = Math.max(-2.62, Math.min(-0.06, y + Math.sin(a) * v * 0.75 * q + 1.5 * s * s)); c.save(); c.translate(px, py); c.rotate(i + s * 9); c.scale(g, g * (0.45 + 0.55 * Math.abs(Math.cos(s * 10 + i)))); c.fillStyle = INK; c.fillRect(-0.12, -0.09, 0.24, 0.18); c.fillStyle = KONF[i % 5]; c.fillRect(-0.08, -0.05, 0.16, 0.1); c.restore(); }
}

const PLAN = [[0.32, 0.58, 0.26], [0.7, 1.0, 0.42], [1.14, 1.76, 0.62]];
/** Rundes Trampolin: hinten() Beine, Rand, Tuch; vorn() vordere Randhälfte mit Beule des Tuchs */
function rund(c, teil, H, tief, da, d, farben, w = 1.28) {
  const q = 0.2, y = -H; c.save(); c.translate(0, 0); c.scale(da, da);
  const rand = (a, b) => { c.beginPath(); c.ellipse(0, y, w, q, 0, a, b); };
  if (teil === "hinten") {
    c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(0, 0.02, w * 1.08, 0.1, 0, 0, TAU); c.fill();
    for (const [x, x2] of [[-0.98, -1.12], [0.98, 1.12], [-0.42, -0.46], [0.42, 0.46]]) for (const [lw, f] of [[0.27, "#fff"], [0.19, INK], [0.09, "#c9d3ea"]]) { c.strokeStyle = f; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y + 0.1); c.lineTo(x2, -0.03); c.stroke(); }
    rand(0, TAU); c.lineWidth = 0.4; c.strokeStyle = "#fff"; c.stroke();
    c.fillStyle = "#1c2a5e"; c.fill();
    c.fillStyle = "#33488f"; c.beginPath(); c.ellipse(-d * 0.1, y + 0.03 + tief * 0.5, w * 0.72, q * 0.55, 0, 0, TAU); c.fill();
    polster(Math.PI, TAU);
  } else {
    // Tuch beult unter dem Rand durch
    if (tief > 0.01) { c.beginPath(); c.moveTo(-0.95, y + 0.1); c.bezierCurveTo(-0.5, y + 0.16 + tief * 1.35, 0.5, y + 0.16 + tief * 1.35, 0.95, y + 0.1); c.closePath(); c.fillStyle = "#33488f"; c.fill(); stroke(c, L); }
    polster(0, Math.PI);
  }
  function polster(a, b) {
    rand(a, b); c.lineWidth = 0.27; c.strokeStyle = INK; c.stroke();
    const n = 6; c.lineCap = "butt"; for (let i = 0; i < n; i++) { rand(mix(a, b, i / n) - 0.01, mix(a, b, (i + 1) / n) + 0.01); c.strokeStyle = farben[i % farben.length]; c.lineWidth = 0.14; c.stroke(); } c.lineCap = "round";
    if (a === 0) { c.beginPath(); c.ellipse(0, y - 0.03, w, q, 0, d > 0 ? 1.9 : 0.55, d > 0 ? 2.55 : 1.2); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 0.045; c.stroke(); }
  }
  c.restore();
}
/** Gemeinsamer Ablauf für A und B: Höhe H, Kopfgröße S, Drehsinn */
function ablauf(p, r, k, H, S, richt, tiefe) {
  const rein = glatt(k / 0.19), ab = glatt((k - 1.95) / 0.22), auf = rein * (1 - ab), h = k < 0.19 ? { y: -0.18 * Math.sin(k / 0.19 * Math.PI), tief: 0, flug: -1, v: 0, u: 0 } : huepf(PLAN, k, tiefe), sc = mix(1, S, auf);
  const salto = h.flug === 2 && h.u > 0.06 && h.u < 0.94, us = cl((h.u - 0.06) / 0.88), dreh = salto ? richt * TAU * mix(us, glatt(us), 0.6) : 0, y = -H * auf + h.y, st = Math.max(0, h.v) * 0.1, q = h.tief / tiefe;
  return { h, sc, salto, dreh, y, us, sx: 1 + 0.14 * q - st * 0.7, sy: 1 - 0.18 * q + st, da: k < 0.3 ? plopp(k / 0.22) : 1 - ab };
}
const rueck = (r, z, x = {}) => z.salto ? { weg: true, ...x } : { dy: z.y * r, sc: z.sc, sx: z.sx, sy: z.sy, feet: true, mood: "happy", ...x };

// A: kleines rundes Trampolin, jeder Hüpfer höher, oben der Salto, Landung mit Sternen
const A = {
  idee: "Rundes Trampolin, dreimal höher, Salto, Sterne zur Landung",
  fx(c0, p, r, k, e, t) {
    const H = 0.44, z = ablauf(p, r, k, H, 0.8, 1, 0.26), F = ["#ff4f64", "#ffd23f"], a = rueck(r, z), l = k - 1.76;
    return {
      ...a,
      back: c => {
        raum(c, p, r, () => { rund(c, "hinten", H, z.h.tief, z.da, p.dir, F); if (z.salto) schwung(c, 0, z.y - z.sc, 0.98, z.dreh + 0.6, Math.sin(z.us * Math.PI)); });
        if (z.salto) figur(c, p, r, t, { y: z.y, rot: z.dreh, sc: z.sc });
      },
      front: c => raum(c, p, r, () => {
        rund(c, "vorn", H, z.h.tief, z.da, p.dir, F);
        for (const t0 of [0.58, 1.0]) { const u = (k - t0) / 0.25; if (u > 0 && u < 1) for (const s of [-1, 1]) { c.strokeStyle = "#fff"; c.lineWidth = 0.07 * (1 - u); c.beginPath(); c.arc(s * (1.15 + 0.2 * u), -0.62, 0.16 + 0.1 * u, s > 0 ? -1.4 : Math.PI + 0.3, s > 0 ? -0.3 : Math.PI + 1.4); c.stroke(); } }
        if (l > 0 && l < 0.42) for (let i = 0; i < 6; i++) { const u = l / 0.42, w = -Math.PI * [0.04, 0.17, 0.3, 0.7, 0.83, 0.96][i], q = 1 - (1 - u) ** 3; stern(c, Math.cos(w) * (0.75 + 0.72 * q), -0.6 + Math.sin(w) * (0.5 + 1.0 * q), 0.24 * (1 - u * u), u * 3 + i); c.fillStyle = i % 2 ? "#fff" : "#ffd23f"; c.lineWidth = 0.13; c.strokeStyle = INK; c.stroke(); c.fill(); }
      }, a),
    };
  },
};

// B: Gartentrampolin mit Netz und Wimpelkette; Stangen biegen sich, oben Rückwärtssalto, die Wimpel werfen Konfetti
const B = {
  idee: "Gartentrampolin mit Netz und Wimpeln, Rückwärtssalto",
  fx(c0, p, r, k, e, t) {
    const H = 0.34, z = ablauf(p, r, k, H, 0.76, -1, 0.2), F = ["#5ee08a", "#27b36a"], a = rueck(r, z), q = z.h.tief / 0.2, biegen = q * 0.1 - 0.05 * Math.max(0, z.h.v), da = z.da, zug = Math.sin(k * 13) * 0.02 - q * 0.06;
    const X = 1.28, T = -2.42, stange = s => { c1.beginPath(); c1.moveTo(s * X, -H); c1.quadraticCurveTo(s * (X + 0.02), -1.4, s * (X + 0.08 - biegen * 1.6), T + q * 0.05); }; let c1 = c0;
    return {
      ...a,
      back: c => {
        c1 = c; raum(c, p, r, () => {
          c.save(); c.scale(mix(0.9, 1, da), da);
          // Netz: heller Schleier mit wenigen kräftigen Maschen
          c.beginPath(); c.moveTo(-X, -H); c.lineTo(-X - 0.05 + biegen, T + 0.2); c.quadraticCurveTo(0, T + 0.36 - zug, X + 0.05 - biegen, T + 0.2); c.lineTo(X, -H); c.closePath(); c.fillStyle = "rgba(214,236,255,.34)"; c.fill(); c.save(); c.clip();
          c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 0.035; for (let i = -7; i < 8; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(i * 0.38, -H); c.lineTo(i * 0.38 + s * 2.1, T); c.stroke(); } c.restore();
          for (const s of [-1, 1]) { for (const [lw, f] of [[0.3, "#fff"], [0.22, INK], [0.11, "#ffb01f"]]) { stange(s); c.lineWidth = lw; c.strokeStyle = f; c.stroke(); } circ(c, s * (X + 0.08 - biegen * 1.6), T, 0.12); c.fillStyle = "#ff4f64"; c.fill(); stroke(c, L * 0.8); }
          // Wimpelkette
          const xe = X + 0.02 - biegen * 1.6, bog = u => [mix(-xe, xe, u), T + 0.06 + (0.3 - zug * 3) * 4 * u * (1 - u)]; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...bog(i / 12)); stroke(c, 0.06);
          for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, [x, y] = bog(u); c.save(); c.translate(x, y); c.rotate((u - 0.5) * -0.6 + Math.sin(k * 11 + i) * 0.16 * (1 + q)); c.beginPath(); c.moveTo(-0.15, 0); c.lineTo(0.15, 0); c.lineTo(0, 0.31); c.closePath(); c.fillStyle = KONF[[1, 0, 2][i % 3]]; c.fill(); stroke(c, 0.055); c.restore(); }
          c.restore(); rund(c, "hinten", H, z.h.tief, da, p.dir, F, 1.3);
          if (z.salto) schwung(c, 0, z.y - z.sc, 0.95, z.dreh + 2.4, Math.sin(z.us * Math.PI), -1, "#ffe14d");
        });
        if (z.salto) figur(c, p, r, t, { y: z.y, rot: z.dreh, sc: z.sc });
      },
      front: c => raum(c, p, r, () => { rund(c, "vorn", H, z.h.tief, da, p.dir, F, 1.3); konfetti(c, k, 1.42, 0, -1.9, 12, 0.85); }, a),
    };
  },
};

// C: Zwei schräge Federteller. Er flippert hin und her, dann hoch in der Mitte der Salto und Landung am Boden
const WEG = [[0, 0.2, 0, 0, 0.0], [0.2, 0.46, 0, 1, 0.34], [0.55, 0.85, 1, -1, 0.42], [0.94, 1.2, -1, 1, 0.34], [1.31, 1.86, 1, 0, 0.92]];
const C = {
  idee: "Flippert zwischen zwei Federtellern, dann Salto in der Mitte",
  fx(c0, p, r, k, e, t) {
    const S = mix(1, 0.78, glatt(k / 0.2) * (1 - glatt((k - 1.9) / 0.2))), kontakt = { 1: 0, "-1": 0 }, ort = s => [s * 0.42, s ? -0.52 : 0]; let x = 0, y = 0, rot = 0, sx = 1, sy = 1, us = 0, wo = 0;
    WEG.forEach(([a, b, von, zu, h], i) => {
      if (k >= a && k < b) { const u = (k - a) / (b - a), A0 = ort(von), B0 = ort(zu); x = mix(A0[0], B0[0], u); y = mix(A0[1], B0[1], u) - h * 4 * u * (1 - u); rot = mix(-von * 0.42, -zu * 0.42, glatt(u)); if (i === 4) { us = u; rot = -von * 0.42 - (TAU - 0.42) * mix(u, glatt(u), 0.7); } }
      const n = WEG[i + 1]; if (n && k >= b && k < n[0]) { const q = Math.sin((k - b) / (n[0] - b) * Math.PI); wo = zu; kontakt[zu] = q; const [bx, by] = ort(zu); x = bx + zu * 0.12 * q; y = by + 0.14 * q; rot = -zu * 0.42; sx = 1 + 0.12 * q; sy = 1 - 0.16 * q; }
    });
    const l = k - 1.86; if (l >= 0) { const q = Math.exp(-l * 9) * Math.cos(l * 22); sy = 1 - 0.2 * q; sx = 1 + 0.14 * q; }
    const nachwipp = s => { let q = kontakt[s]; for (const [, b, , zu] of WEG) { const n = k - b - 0.1; if (zu === s && n > 0 && n < 0.45) q -= 0.35 * Math.exp(-n * 7) * Math.sin(n * 28); } return q; };
    const da = plopp(k / 0.22) * (1 - glatt((k - 1.9) / 0.22)), ganz = k > 0.02 && k < 2.1; void wo;
    // Fußpunkt der starren Figur: um die Kopfmitte gedreht
    const teller = (c, s) => {
      const q = nachwipp(s); c.save(); c.translate(s * 1.08, 0); c.scale(da, da);
      c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(0, 0.02, 0.5, 0.09, 0, 0, TAU); c.fill();
      const tx = -s * 0.02 + s * 0.1 * q, ty = -0.66 + 0.2 * q, n = 9, fed = () => { c.beginPath(); c.moveTo(-0.2, -0.1); for (let i = 1; i <= n; i++) { const u = i / (n + 1); c.lineTo(mix(0, tx, u) + (i % 2 ? 0.24 : -0.24), mix(-0.1, ty, u)); } c.lineTo(tx, ty); };
      for (const [lw, f] of [[0.27, "#fff"], [0.18, INK], [0.09, "#dbe4f7"]]) { fed(); c.lineWidth = lw; c.strokeStyle = f; c.stroke(); }
      c.beginPath(); c.roundRect(-0.42, -0.15, 0.84, 0.17, 0.07); c.fillStyle = "#3f6bff"; c.fill(); stroke(c, L);
      c.translate(tx, ty); c.rotate(-s * (0.62 - 0.1 * q));
      const te = () => { c.beginPath(); c.ellipse(0, 0, 0.66, 0.17, 0, 0, TAU); }; te(); c.lineWidth = L * 3; c.strokeStyle = "#fff"; c.stroke();
      c.beginPath(); c.ellipse(0, 0.07, 0.66, 0.17, 0, 0, TAU); c.fillStyle = s > 0 ? "#d9318a" : "#0f9ad6"; c.fill(); stroke(c, L); te(); c.fillStyle = s > 0 ? "#ff6db6" : "#4fd3ff"; c.fill(); stroke(c, L); c.beginPath(); c.ellipse(0, 0.0, 0.42, 0.09, 0, 0, TAU); c.fillStyle = "#fff"; c.fill(); c.beginPath(); c.ellipse(0, 0.0, 0.22, 0.05, 0, 0, TAU); c.fillStyle = s > 0 ? "#ff6db6" : "#4fd3ff"; c.fill();
      c.restore();
    };
    const a = ganz ? { weg: true } : { sc: S, mood: "happy" };
    return {
      ...a,
      back: c => {
        raum(c, p, r, () => {
          c.fillStyle = `rgba(0,0,20,${0.3 * (1 + y * 0.3)})`; c.beginPath(); c.ellipse(x, 0.02, 0.7 * (1 + y * 0.25), 0.08, 0, 0, TAU); c.fill(); teller(c, -1); teller(c, 1);
          if (us) schwung(c, x, y - S, 0.96, rot + 2.4, Math.sin(us * Math.PI), -1, "#ffe14d");
          const u = l / 0.3; if (u > 0 && u < 1) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { circ(c, q * (0.7 + 0.55 * glatt(u) * (1 - i * 0.25)), -0.1 - i * 0.14 * u, 0.2 * (1 - u) + 0.03); c.fillStyle = "#fff"; c.fill(); stroke(c, 0.045); }
        });
        if (ganz) figur(c, p, r, t, { x, y: y + (1 - sy) * S, rot, sc: S, sx, sy });
      },
      front: c => raum(c, p, r, () => {
        [[0.5, 1], [0.89, -1], [1.25, 1]].forEach(([t0, s]) => { const u = (k - t0) / 0.26; if (u > 0 && u < 1) for (let i = 0; i < 3; i++) { const w = (s > 0 ? -0.75 : Math.PI + 0.75) + (i - 1) * 0.55, d0 = 0.35 + 0.3 * u; for (const [lw, f] of [[0.15, INK], [0.08, "#ffe14d"]]) { c.lineWidth = lw * (1 - u); c.strokeStyle = f; c.beginPath(); c.moveTo(s * 1.05 + Math.cos(w) * d0, -0.95 + Math.sin(w) * d0); c.lineTo(s * 1.05 + Math.cos(w) * (d0 + 0.2), -0.95 + Math.sin(w) * (d0 + 0.2)); c.stroke(); } } });
        konfetti(c, k, 1.86, 0, -0.9, 12, 0.95);
      }, a),
    };
  },
};
export const varianten = [A, B, C];
void shade;
