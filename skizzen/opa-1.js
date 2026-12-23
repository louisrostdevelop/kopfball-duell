// Opa Willi: Fußball-Opa mit Schiebermütze, genäht aus dem Leder seines ersten Balls, und einem Schnauzbart, der alles sagt.
// Reine Canvas-2D-Zeichnung ohne Abhängigkeiten. Maße in Kopfradien (r = 1), Blick nach rechts; dir = -1 spiegelt.
// drawKopf(ctx, x, y, r, { dir, mood: "" | happy | sad | angry, blink, t, meister: 0..1, tor: 0..1, ruhig })
export const FARBEN = { skin: "#f0bd97", leder: "#cf8a3c", lederD: "#9c5620", lederH: "#f5c06e", bart: "#fbf8ef", bartD: "#c3cbdc", gruen: "#1f8a5b", gold: "#ffd23f" };
const INK = "#0a1230", TAU = Math.PI * 2, F = FARBEN;
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), glatt = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const P = fn => { const p = new Path2D(); fn(p); return p; };
const ell = (x, y, a, b = a, w = 0) => P(p => p.ellipse(x, y, a, b, w, 0, TAU));

// ---------- Schnauzbart: Mittellinie (Bezier, dann Zwirbel) mit Breite; jede Stimmung ist nur ein Satz Zahlen ----------
// x, y: Spitze vor dem Zwirbel; b: Bauch der Linie; w: Dicke; roll: Zwirbel in Radiant (nach oben eingerollt); zr: Zwirbelradius
const BART = {
  "":    { x: 1.0, y: 0.08, b: 0.27, w: 0.2, roll: 4.1, zr: 0.17, zack: 0 },
  happy: { x: 0.98, y: -0.12, b: 0.36, w: 0.215, roll: 5.0, zr: 0.2, zack: 0 },
  sad:   { x: 0.84, y: 0.56, b: -0.2, w: 0.18, roll: 0, zr: 0.1, zack: 0 },
  angry: { x: 1.2, y: -0.26, b: 0.16, w: 0.19, roll: 0, zr: 0.1, zack: 1 },
};
function bartLinie(s, B) {
  const L = [], n = 16, x1 = 0.3, y1 = B.b * 0.35, x2 = B.x * 0.72, y2 = B.b < 0 ? 0.02 : B.y + B.b;
  for (let i = 0; i <= n; i++) { const k = i / n, q = 1 - k; L.push([3 * q * q * k * x1 + 3 * q * k * k * x2 + k * k * k * B.x, 3 * q * q * k * y1 + 3 * q * k * k * y2 + k * k * k * B.y]); }
  if (B.roll > 0) {
    let [x, y] = L[n], a = Math.atan2(y - L[n - 1][1], x - L[n - 1][0]); const m = 18, da = B.roll / m;
    for (let i = 1; i <= m; i++) { a -= da; const rr = B.zr * (1 - 0.55 * i / m); x += Math.cos(a) * rr * da; y += Math.sin(a) * rr * da; L.push([x, y]); }
  }
  let w = 0; const out = L.map((p, i) => { if (i) w += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]); return [p[0], p[1], w]; });
  return out.map((p, i) => {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = p[2] / w;
    const br = B.w * (k < 0.22 ? mix(0.72, 1, k / 0.22) : Math.pow(1 - (k - 0.22) / 0.78, B.roll ? 0.75 : 0.62)) + (B.roll ? 0.028 : 0.004);
    return { x: p[0] * s, y: p[1], nx: -(b[1] - a[1]) / d * s, ny: (b[0] - a[0]) / d, br, k };
  });
}
function bartForm(L, zack) {
  return P(p => {
    p.moveTo(0, -L[0].br * 0.8);
    const N = L.filter(q => q.k > 0.05);   // an der Nase glatt ansetzen
    N.forEach(q => p.lineTo(q.x - q.nx * q.br, q.y - q.ny * q.br));
    const R = N.slice().reverse();
    if (!zack) R.forEach(q => p.lineTo(q.x + q.nx * q.br, q.y + q.ny * q.br));
    else {   // Borsten: gleichmäßige Zacken an der Unterkante
      const an = k => { let j = 0; while (j < L.length - 2 && L[j + 1].k < k) j++; const a = L[j], b = L[j + 1], m = clamp((k - a.k) / (b.k - a.k), 0, 1), f = n => mix(a[n], b[n], m); return [f("x") + f("nx") * f("br"), f("y") + f("ny") * f("br"), Math.sign(b.x)]; };
      for (let j = 4; j > 0; j--) { const [x, y, s] = an(0.1 + j / 4 * 0.78), [x2, y2] = an(0.1 + (j - 0.86) / 4 * 0.78); p.lineTo(x, y); p.lineTo(mix(x, x2, 0.3) + s * 0.07, mix(y, y2, 0.3) + 0.17); p.lineTo(x2, y2); }
    }
    p.lineTo(0, L[0].br * 1.15); p.closePath();
  });
}
function bartSpitze(s, B, cx, cy) { const L = bartLinie(s, B); let o = L[0]; for (const q of L) if (q.y < o.y) o = q; return [cx + o.x, cy + o.y - o.br]; }

// ---------- Mütze ----------
const KRONE = P(p => { p.moveTo(-1.02, -0.3); p.bezierCurveTo(-1.5, -0.42, -1.44, -1.12, -0.86, -1.36); p.bezierCurveTo(-0.36, -1.6, 0.42, -1.5, 0.8, -1.16); p.bezierCurveTo(1.16, -0.98, 1.22, -0.72, 1.06, -0.55); p.bezierCurveTo(0.5, -0.72, -0.3, -0.68, -1.02, -0.3); p.closePath(); });
const SCHIRM = P(p => { p.moveTo(0.02, -0.66); p.bezierCurveTo(0.5, -0.74, 0.86, -0.68, 1.06, -0.58); p.bezierCurveTo(1.34, -0.5, 1.5, -0.34, 1.46, -0.22); p.bezierCurveTo(1.42, -0.12, 1.24, -0.2, 1.06, -0.27); p.bezierCurveTo(0.7, -0.4, 0.36, -0.42, 0.04, -0.4); p.bezierCurveTo(-0.08, -0.46, -0.08, -0.6, 0.02, -0.66); p.closePath(); });
const KNOPF = ell(-0.14, -1.49, 0.13, 0.085, -0.03);
const MUETZE = [KRONE, SCHIRM, KNOPF];
function muetze(c, lw, klein) {
  // Knopf hinter der Naht, Krone in Lederbahnen wie ein alter Ball
  c.fillStyle = F.gruen; c.fill(KNOPF); tinte(c, KNOPF, lw * 0.8);
  const g = c.createRadialGradient(-0.35, -1.25, 0.05, -0.1, -0.85, 1.35); g.addColorStop(0, F.lederH); g.addColorStop(0.45, F.leder); g.addColorStop(1, F.lederD);
  c.fillStyle = g; c.fill(KRONE);
  c.save(); c.clip(KRONE);
  const bahn = (x0, x1, x2, x3) => P(p => { p.moveTo(-0.14, -1.52); p.bezierCurveTo(x0, -1.3, x1, -0.95, x1, -0.3); p.lineTo(x3, -0.3); p.bezierCurveTo(x3, -0.95, x2, -1.3, -0.14, -1.52); p.closePath(); });
  c.fillStyle = "rgba(110,48,8,.34)"; c.fill(bahn(-0.95, -1.12, -0.62, -0.62)); c.fill(bahn(0.0, 0.02, 0.5, 0.62));
  // Nähte: dunkle Rille, helle Stiche
  for (const [a, b] of [[-0.95, -1.12], [-0.55, -0.6], [0.02, 0.04], [0.5, 0.64]]) {
    const n = P(p => { p.moveTo(-0.14, -1.52); p.bezierCurveTo(a, -1.32, b, -0.95, b, -0.35); });
    c.lineWidth = lw * 0.62; c.strokeStyle = INK; c.stroke(n);
    if (!klein) { c.save(); c.translate(0.055, 0); c.setLineDash([0.05, 0.055]); c.lineWidth = lw * 0.26; c.strokeStyle = "#ffdda6"; c.stroke(n); c.restore(); }
  }
  c.fillStyle = "rgba(255,240,210,.5)"; c.fill(ell(-0.82, -1.08, 0.26, 0.09, -0.75));
  c.restore();
  tinte(c, KRONE, lw);
  // Schnürung des alten Balls auf der Vorderbahn
  c.save(); c.translate(0.36, -1.0); c.rotate(0.16); c.lineCap = "round";
  c.beginPath(); c.ellipse(0, 0, 0.1, 0.3, 0, 0, TAU); c.fillStyle = INK; c.fill();
  const q = klein ? [-0.1, 0.12] : [-0.17, 0, 0.17], z = klein ? 0.11 : 0.075;
  for (const [w, col] of [[lw * 1.1 + 0.055, INK], [klein ? 0.075 : 0.06, "#fff8e6"]]) {
    c.lineWidth = w; c.strokeStyle = col; c.beginPath();
    for (const y of q) { c.moveTo(-0.14, y - z); c.lineTo(0.14, y + z); c.moveTo(0.14, y - z); c.lineTo(-0.14, y + z); }
    if (!klein) for (const s of [-1, 1]) { c.moveTo(0, -0.25); c.bezierCurveTo(s * 0.12, -0.5, s * 0.34, -0.42, s * 0.24, -0.29); c.quadraticCurveTo(s * 0.14, -0.22, 0, -0.25); }
    c.stroke();
  }
  c.restore();
  // Schirm
  const s = c.createLinearGradient(0, -0.7, 0, -0.2); s.addColorStop(0, "#b4662a"); s.addColorStop(1, "#7c3e15");
  c.fillStyle = s; c.fill(SCHIRM);
  c.save(); c.clip(SCHIRM); c.lineCap = "round"; c.lineWidth = 0.06; c.strokeStyle = "rgba(255,214,150,.85)"; c.stroke(P(p => { p.moveTo(0.2, -0.58); p.bezierCurveTo(0.7, -0.62, 1.16, -0.5, 1.34, -0.32); })); c.restore();
  tinte(c, SCHIRM, lw);
}
const tinte = (c, p, lw) => { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(p); };

/** Alter Lederball: 18 Bahnen, Schnürung. nass 1..0: dunkel und schwer bis hell und trocken */
export function lederball(c, x, y, r, a = 0, nass = 0, qx = 1, qy = 1, rand = true) {
  const lw = r * 0.13, h = (u, v) => { const f = i => Math.round(mix(parseInt(u.slice(i, i + 2), 16), parseInt(v.slice(i, i + 2), 16), nass)); return `rgb(${f(1)},${f(3)},${f(5)})`; };
  c.save(); c.translate(x, y); c.scale(qx, qy); c.lineCap = c.lineJoin = "round";
  if (rand) { c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, r + lw * 1.5, 0, TAU); c.fill(); }
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = h("#f2ad55", "#7a3d17"); c.fill(); c.save(); c.clip(); c.rotate(a);
  // Mittelbahn mit gewölbten Nähten, oben und unten je drei Bahnen
  const bogen = v => { c.moveTo(-r, v * r * 0.24); c.quadraticCurveTo(0, v * r * 0.62, r, v * r * 0.24); };
  c.fillStyle = h("#d98838", "#5c2b0e"); c.beginPath(); c.moveTo(-r, -r * 0.24); c.quadraticCurveTo(0, -r * 0.62, r, -r * 0.24); c.lineTo(r, r * 0.24); c.quadraticCurveTo(0, r * 0.62, -r, r * 0.24); c.fill();
  c.strokeStyle = INK; c.lineWidth = lw * 0.62; c.beginPath(); bogen(-1); bogen(1);
  for (const v of [-1, 1]) for (const u of [-1, 1]) { c.moveTo(u * r * 0.34, v * r * 0.42); c.quadraticCurveTo(u * r * 0.32, v * r * 0.75, u * r * 0.18, v * r); } c.stroke();
  // Schleife wie an der Mütze: das Erkennungszeichen seines Balls
  for (const [w, col] of [[lw * 1.9, INK], [lw * 0.95, "#fff8e6"]]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (const u of [-1, 1]) { c.moveTo(0, 0); c.bezierCurveTo(u * r * 0.2, -r * 0.42, u * r * 0.66, -r * 0.3, u * r * 0.46, -r * 0.02); c.quadraticCurveTo(u * r * 0.3, r * 0.1, 0, 0); c.lineTo(u * r * 0.24, r * 0.32); } c.stroke(); }
  c.restore();
  c.fillStyle = `rgba(255,255,255,${0.4 + nass * 0.35})`; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.5, r * 0.26, r * 0.13, -0.7, 0, TAU); c.fill();
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); c.restore();
}
function funkel(c, x, y, s, lw) { const p = P(q => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, m = k % 2 ? s * 0.3 : s; q.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m); } q.closePath(); }); c.lineWidth = lw * 2.6; c.strokeStyle = "#fff"; c.stroke(p); tinte(c, p, lw * 1.2); c.fillStyle = F.gold; c.fill(p); }

// ---------- Kopf ----------
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, lw = Math.max(2, r * 0.085) / r, t = o.t || 0, klein = r < 34, M = o.meister, T = o.tor;
  let mood = o.mood || "", neig = 0, hoch = 0;
  const B = { ...BART[mood] || BART[""] }, K = { x: 0, y: 0, a: 0 };   // Mütze
  let zw = [0, 0], zwinker = false, ball = null;
  if (!o.ruhig && !mood) { zw = [Math.sin(t * 3) * 0.03, Math.sin(t * 3 + 0.6) * 0.03]; }
  // Tor-Reaktion: Mütze ab, darunter sitzt noch eine; Verbeugung; Mütze fällt zurück; Zwinkern
  let kleinM = false;
  if (T != null) {
    const auf = glatt(T / 0.3) * (1 - glatt((T - 0.68) / 0.2)); mood = T > 0.1 ? "happy" : ""; Object.assign(B, BART[mood]);
    K.y = -1.02 * auf; K.x = -0.12 * auf; K.a = -0.42 * auf + Math.sin(T * 26) * 0.03 * auf; kleinM = auf > 0.08; zwinker = T > 0.88;
    neig = 0.2 * glatt((T - 0.38) / 0.15) * (1 - glatt((T - 0.64) / 0.14)); hoch = -Math.sin(clamp(T / 0.35, 0, 1) * Math.PI) * 0.1;
  }
  // Meister: Er jongliert den kleinen Lederball mit den Bartspitzen und fängt ihn mit dem Knopf der Mütze
  if (M != null) {
    const L = 0.35, S = [[-1.24, -0.38], [1.5, -0.38], [-0.14, -1.9]];
    const b = (p, q, k, h) => [mix(p[0], q[0], k), mix(p[1], q[1], k) - Math.sin(k * Math.PI) * h];
    let q; const stoss = [0, 0];
    if (M < 0.12) { q = S[0]; stoss[0] = -M; } else if (M < 0.42) { const k = (M - 0.12) / 0.3; q = b(S[0], S[1], k, 1.85); stoss[0] = Math.max(0, 0.22 - k * 0.5); }
    else if (M < 0.52) { q = [S[1][0], S[1][1] + Math.sin((M - 0.42) / 0.1 * Math.PI) * 0.1]; stoss[1] = -Math.sin((M - 0.42) / 0.1 * Math.PI) * 0.1; }
    else if (M < 0.82) { const k = (M - 0.52) / 0.3; q = b(S[1], S[2], k, 0.75); stoss[1] = Math.max(0, 0.22 - k * 0.5); } else q = S[2];
    zw = stoss; ball = { x: q[0], y: q[1], a: M * 14, r: L }; zwinker = M > 0.86; mood = M > 0.86 ? "happy" : ""; if (mood) Object.assign(B, BART.happy); else { B.y = 0.02; B.roll = 4.6; }
  }
  c.save(); c.translate(x, y); c.scale((o.dir || 1) * r, r); c.translate(0, hoch); c.rotate(neig);
  c.lineJoin = c.lineCap = "round";
  const cx = 0.18, cy = 0.36;   // Mitte des Schnauzbarts
  const bl = [-1, 1].map((s, i) => { const Q = { ...B, y: B.y - zw[i], x: B.x + (s < 0 ? 0.08 : 0) }; return bartForm(bartLinie(s, Q), Q.zack); });
  // Backenbart: zwei weiße Büschel
  const back = s => P(p => { const X = s < 0 ? -1 : 1; p.moveTo(X * 0.86, -0.5); p.quadraticCurveTo(X * 1.16, -0.4, X * 1.13, -0.2); p.quadraticCurveTo(X * 1.3, -0.08, X * 1.15, 0.05); p.quadraticCurveTo(X * 1.24, 0.24, X * 1.0, 0.27); p.quadraticCurveTo(X * 0.96, 0.42, X * 0.8, 0.36); p.quadraticCurveTo(X * 0.92, 0.0, X * 0.78, -0.4); p.closePath(); });
  const BB = [back(-1), back(1)];
  const kopf = ell(0, 0, 1 - lw / 2);
  // Fliege
  const fl = P(p => { for (const s of [-1, 1]) { p.moveTo(0.08, 0.92); p.quadraticCurveTo(0.08 + s * 0.18, 0.79, 0.08 + s * 0.36, 0.77); p.quadraticCurveTo(0.08 + s * 0.44, 0.95, 0.08 + s * 0.36, 1.13); p.quadraticCurveTo(0.08 + s * 0.18, 1.1, 0.08, 0.98); p.closePath(); } });
  const fk = ell(0.08, 0.95, 0.09, 0.105);
  // 1. Weißer Sticker-Rand um alles zusammen
  c.strokeStyle = "#fff"; c.lineWidth = lw * 3.7;
  for (const p of [kopf, fl, ...BB]) c.stroke(p);
  c.save(); c.translate(cx, cy); bl.forEach(p => c.stroke(p)); c.restore();
  const mz = fn => { c.save(); c.translate(-0.05 + K.x, -0.65 + K.y); c.rotate(K.a + (mood === "angry" ? 0.1 : mood === "sad" ? 0.03 : 0)); c.translate(0.05, 0.65 + (mood === "angry" ? 0.08 : mood === "sad" ? 0.06 : 0)); fn(); c.restore(); };
  const kl = fn => { c.save(); c.translate(0.02, -0.4); c.scale(0.62, 0.62); c.translate(0, 0.3); fn(); c.restore(); };
  mz(() => MUETZE.forEach(p => c.stroke(p)));
  if (kleinM) kl(() => { c.lineWidth = lw * 5.8; MUETZE.forEach(p => c.stroke(p)); });
  // 2. Haut
  const g = c.createRadialGradient(-0.35, -0.4, 0.1, 0, 0, 1.05); g.addColorStop(0, "#fbdcc0"); g.addColorStop(0.7, F.skin); g.addColorStop(1, "#c98a63");
  c.fillStyle = g; c.fill(kopf); tinte(c, kopf, lw);
  c.fillStyle = F.gruen; c.fill(fl); tinte(c, fl, lw * 0.85); c.fillStyle = "#fff3c9"; if (!klein) for (const [u, v] of [[-0.15, 0.9], [-0.2, 1.03], [0.31, 0.9], [0.36, 1.03]]) c.fill(ell(u, v, 0.04));
  c.fillStyle = "#2fae76"; c.fill(fk); tinte(c, fk, lw * 0.8);
  // Schatten der Mütze auf der Stirn
  c.save(); c.clip(ell(0, 0, 1 - lw)); c.fillStyle = "rgba(120,50,20,.28)"; if (!kleinM) c.fill(P(p => { p.moveTo(-1.1, -0.18); p.quadraticCurveTo(0.1, -0.58, 1.2, -0.1); p.lineTo(1.2, -1.2); p.lineTo(-1.1, -1.2); p.closePath(); }));
  c.fillStyle = "rgba(255,110,110,.42)"; c.fill(ell(-0.42, 0.22, 0.17, 0.13)); c.fill(ell(0.78, 0.2, 0.15, 0.13));
  c.restore();
  // 3. Augen
  const ey = -0.09, A = [[-0.13, ey], [0.49, ey]], es = 0.225;
  A.forEach(([ax, ay], i) => {
    const hinten = i === 0;
    if (mood === "happy" && !zwinker || (zwinker && i === 1) || o.blink) {
      const p = P(q => { if (o.blink && mood !== "happy" && !zwinker) { q.moveTo(ax - 0.17, ay + 0.02); q.quadraticCurveTo(ax, ay + 0.1, ax + 0.17, ay + 0.02); } else q.arc(ax, ay + 0.1, 0.17, Math.PI * 1.08, Math.PI * 1.92); });
      tinte(c, p, lw * 1.05); return;
    }
    const e = ell(ax, ay, es * 0.88, es); c.fillStyle = "#fff"; c.fill(e);
    c.save(); c.clip(e);
    const px = ax + 0.075, py = ay + (mood === "sad" ? 0.07 : 0.03);
    c.fillStyle = "#2f7fd0"; c.fill(ell(px, py, 0.13)); c.fillStyle = INK; c.fill(ell(px, py, klein ? 0.11 : 0.082)); c.fillStyle = "#fff"; c.fill(ell(px - 0.04, py - 0.055, 0.042));
    // Lider: vorne pfiffig zugekniffen, hinten wach
    const lid = mood === "angry" ? 0.36 : mood === "sad" ? 0.34 : hinten ? 0.1 : 0.36, sch = mood === "sad" ? (hinten ? -0.1 : 0.1) : mood === "angry" ? (hinten ? 0.12 : -0.12) : 0;
    const ly = ay - es + es * 2 * lid, lp = P(q => { q.moveTo(ax - 0.3, ay - 0.4); q.lineTo(ax + 0.3, ay - 0.4); q.lineTo(ax + 0.3, ly + sch); q.lineTo(ax - 0.3, ly - sch); q.closePath(); });
    c.fillStyle = "#e0a680"; c.fill(lp); tinte(c, P(q => { q.moveTo(ax - 0.3, ly - sch); q.lineTo(ax + 0.3, ly + sch); }), lw * 0.95);
    c.restore(); tinte(c, e, lw * 0.72);
    if (mood === "" && !hinten && !klein) tinte(c, P(q => { q.moveTo(ax - 0.1, ay + 0.3); q.quadraticCurveTo(ax + 0.04, ay + 0.34, ax + 0.15, ay + 0.27); }), lw * 0.4);
  });
  if (mood === "sad" && !klein) { const tr = P(p => { const a = -0.45, b = 0.12 + (o.t ? (t * 0.4 % 1) * 0.1 : 0); p.moveTo(a, b - 0.13); p.quadraticCurveTo(a + 0.12, b + 0.06, a, b + 0.08); p.quadraticCurveTo(a - 0.12, b + 0.06, a, b - 0.13); p.closePath(); }); c.fillStyle = "#6fd0ff"; c.fill(tr); tinte(c, tr, lw * 0.55); }
  // Mund unter dem Bart
  const mund = P(p => {
    if (mood === "happy") { p.moveTo(cx - 0.32, 0.5); p.lineTo(cx + 0.32, 0.5); p.quadraticCurveTo(cx + 0.26, 0.88, cx, 0.88); p.quadraticCurveTo(cx - 0.26, 0.88, cx - 0.32, 0.5); p.closePath(); }
    else if (mood === "angry") { p.roundRect(cx - 0.19, 0.56, 0.38, 0.19, 0.05); }
    else if (mood === "sad") { p.moveTo(cx - 0.13, 0.74); p.quadraticCurveTo(cx, 0.62, cx + 0.13, 0.74); }
    else { p.moveTo(cx - 0.12, 0.7); p.quadraticCurveTo(cx + 0.1, 0.8, cx + 0.24, 0.62); }
  });
  if (mood === "happy") { c.fillStyle = "#7a1f2b"; c.fill(mund); c.save(); c.clip(mund); c.fillStyle = "#ff7f8f"; c.fill(ell(cx, 0.86, 0.2, 0.12)); c.fillStyle = "#fff"; c.fillRect(cx - 0.3, 0.5, 0.6, 0.12); c.restore(); }
  if (mood === "angry") { c.fillStyle = "#fff"; c.fill(mund); tinte(c, P(p => { p.moveTo(cx - 0.065, 0.56); p.lineTo(cx - 0.065, 0.75); p.moveTo(cx + 0.065, 0.56); p.lineTo(cx + 0.065, 0.75); }), lw * 0.5); }
  tinte(c, mund, lw * 0.85);
  // Backenbart
  BB.forEach((p, i) => { c.fillStyle = "#dfe4ef"; c.fill(p); c.save(); c.clip(p); c.fillStyle = "rgba(130,146,190,.45)"; c.fill(ell(i ? 0.86 : -0.86, 0.12, 0.14, 0.4)); c.restore(); tinte(c, p, lw * 0.85); });
  // Schnauzbart
  c.save(); c.translate(cx, cy);
  c.fillStyle = "rgba(120,50,20,.22)"; c.save(); c.clip(P(p => p.arc(-cx, -cy, 1 - lw, 0, TAU))); c.translate(0, 0.07); bl.forEach(p => c.fill(p)); c.restore();
  bl.forEach((p, i) => {
    const h = c.createLinearGradient(0, -0.25, 0, 0.35); h.addColorStop(0, "#fff"); h.addColorStop(0.55, F.bart); h.addColorStop(1, F.bartD);
    c.fillStyle = h; c.fill(p);
    if (!klein) { const s = i ? 1 : -1, L = bartLinie(s, { ...B, y: B.y - zw[i], x: B.x + (i ? 0 : 0.08) }); c.strokeStyle = "#8f9bb8"; for (const [v, a, b] of [[0.35, 0.14, 0.5], [-0.25, 0.22, 0.62]]) { c.lineWidth = lw * 0.36; c.beginPath(); let an = 0; for (const q of L) if (q.k > a && q.k < b) { const X = q.x + q.nx * q.br * v, Y = q.y + q.ny * q.br * v; an ? c.lineTo(X, Y) : c.moveTo(X, Y); an = 1; } c.stroke(); } }
    tinte(c, p, lw * 0.95);
  });
  c.restore();
  // Nase
  const na = ell(cx + 0.03, 0.2, 0.2, 0.175), ng = c.createRadialGradient(cx - 0.04, 0.12, 0.02, cx + 0.03, 0.2, 0.22); ng.addColorStop(0, "#ffd3bd"); ng.addColorStop(1, "#ea8f77");
  c.fillStyle = ng; c.fill(na); tinte(c, na, lw * 0.9); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(ell(cx - 0.05, 0.13, 0.05, 0.03, -0.5));
  // 4. Mütze
  if (kleinM) kl(() => muetze(c, lw * 1.5, true));
  mz(() => muetze(c, lw, klein));
  // Buschige Brauen liegen über dem Schirm: die hintere hochgezogen
  const br = (ax, ay, a, s) => { c.save(); c.translate(ax, ay); c.rotate(a); c.scale(s, 1); const p = P(q => { q.moveTo(-0.23, 0.05); q.quadraticCurveTo(-0.2, -0.13, 0.04, -0.1); q.quadraticCurveTo(0.2, -0.1, 0.27, 0.03); q.quadraticCurveTo(0.1, 0.02, 0.02, 0.07); q.quadraticCurveTo(-0.1, 0.03, -0.23, 0.05); q.closePath(); }); c.fillStyle = F.bart; c.fill(p); tinte(c, p, lw * 0.8); c.restore(); };
  if (mood === "angry") { br(-0.15, -0.29, 0.38, 1); br(0.52, -0.29, -0.38, -1); } else if (mood === "sad") { br(-0.17, -0.36, -0.42, -1); br(0.53, -0.36, 0.42, 1); }
  else if (mood === "happy") { br(-0.15, -0.34, -0.08, -1); br(0.5, -0.34, 0.08, 1); } else { br(-0.16, -0.44, -0.16, -1); br(0.51, -0.28, 0.06, 1); }
  if (ball) lederball(c, ball.x, ball.y, ball.r, ball.a, 0);
  if (zwinker) { const k = T != null ? (T - 0.88) / 0.12 : (M - 0.86) / 0.14, s = 0.12 + 0.12 * Math.sin(clamp(k, 0, 1) * Math.PI); funkel(c, 1.38, -0.5, s + 0.06, lw * 0.6); }
  c.restore();
}
