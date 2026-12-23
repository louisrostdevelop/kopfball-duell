// Rodel-Schneemann: Schneekopf mit langer Zipfelmütze (weht nach hinten) und langer Karottennase (zeigt nach vorne).
// Reine Canvas-2D-Zeichnung ohne Abhängigkeiten und ohne Zufall; alles hängt nur an o.
// drawKopf(ctx, x, y, r, o): o = { dir, mood: "" | happy | sad | angry, blink, t }
//   dazu freiwillig: melt 0..1 (schmilzt zur Pfütze), vogel { x, y, flap, pick } (Rotkehlchen, in Kopfradien), schiel 0..1,
//   nase (Drehung der Karotte), hut (Mütze hebt ab, in Kopfradien), haube 0..1 (Schneehaube)
const INK = "#0a1230", TAU = Math.PI * 2;
const VIO = "#6d3bea", VIO_D = "#4a22b4", VIO_L = "#9a74ff", GELB = "#ffd83a", GELB_D = "#f0a818", KAROTTE = "#ff7a1a", ROT = "#ff4d3a";
const mix = (a, b, k) => a + (b - a) * k;

export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, dir = o.dir || 1, t = o.t || 0, mood = o.mood || "", m = Math.max(0, Math.min(1, o.melt || 0));
  const klein = r < 17, lw = Math.max(klein ? 1.5 : 2, r * 0.085) / r;
  // Schmelzen: jeder Punkt des Kopfes sackt nach unten und läuft auseinander; der Boden (y = 1) bleibt stehen
  const M = (px, py) => [px * (1 + 0.72 * m), 1 - (1 - py) * (1 - 0.6 * m)];
  c.save();
  c.translate(x, y); c.scale(dir * r, r); c.lineJoin = c.lineCap = "round";
  // wackelt wie frisch aufgetürmter Schnee, unten fest
  const wob = Math.sin(t * 5.2) * 0.018 * (1 - m);
  c.translate(0, 1); c.transform(1 - wob, 0, -wob * 1.4, 1 + wob, 0, 0); c.translate(0, -1);

  const [hx, hy] = M(-0.1, -0.62), hut = o.hut || 0;
  const mitHut = fn => { c.save(); c.translate(hx + 0.1 - 0.12 * m, hy + 0.62 - hut - 0.16 * m); c.rotate(m * 0.1 - hut * 0.25); fn(); c.restore(); };
  mitHut(() => { kappe(c); kontur(c, lw * 3.8, "#fff"); zipfel(c, lw, t, mood, m); });
  if (m > 0.02) pfuetze(c, lw, t, m);
  schnee(c, lw, t, m, M, klein);
  mitHut(() => muetze(c, lw, klein));
  gesicht(c, lw, t, m, M, mood, o, klein);
  if (o.haube) haube(c, lw, o.haube);
  if (o.vogel) rotkehlchen(c, lw, o.vogel);
  c.restore();
}

const kontur = (c, lw, col = INK) => { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
/** Form mit weißem Sticker-Rand, dunkler Kontur und Fläche */
function teil(c, pfad, fill, lw, rand = true) {
  if (rand) { pfad(); kontur(c, lw * 3.8, "#fff"); }
  pfad(); kontur(c, lw * 2); c.fillStyle = fill; c.fill();
}

// ---------- Schneekopf ----------
/** Kreis (schmilzt er: flacher Hügel) und runde Tropfnasen am Kinn; plus > 0 macht alles um so viel dicker */
function schneeForm(c, t, m, M, plus) {
  c.beginPath();
  for (let i = 0; i < 80; i++) {
    const a = -i / 80 * TAU, py = Math.sin(a), [X, Y] = M(Math.cos(a), py);
    const breit = 1 + 0.1 * m * Math.max(0, py);
    const px = X * breit + Math.cos(a) * plus, qy = Y + Math.sin(a) * plus;
    i ? c.lineTo(px, qy) : c.moveTo(px, qy);
  }
  c.closePath();
  if (m < 0.35) for (const [zx, zb, zl] of t === null ? [] : [[-0.42, 0.17, 0.04], [-0.08, 0.14, 0.15 + 0.05 * Math.sin(t * 2.1)], [0.24, 0.12, 0]]) {
    const y0 = Math.sqrt(1 - zx * zx) - 0.12, y1 = y0 + 0.12 + zl * (1 - m / 0.35), b = Math.max(0.02, zb + plus);
    c.moveTo(zx - b - 0.05, y0 - 0.2 + plus); c.quadraticCurveTo(zx - b, y0 + 0.05, zx - b, y1); c.arc(zx, y1, b, Math.PI, 0, true); c.quadraticCurveTo(zx + b, y0 + 0.05, zx + b + 0.05, y0 - 0.2 + plus); c.closePath();
  }
}
function schnee(c, lw, t, m, M, klein) {
  const pfad = p => schneeForm(c, klein ? null : t, m, M, p);
  c.save(); if (m > 0.02) { c.beginPath(); c.rect(-3, -4, 6, 4.9); c.clip(); } pfad(lw * 1.4); c.fillStyle = "#fff"; c.fill(); c.restore();
  pfad(0); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-0.3, -0.35, 0.1, 0, 0, 1.15);
  g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, "#f1f9ff"); g.addColorStop(0.82, "#cbe6fc"); g.addColorStop(1, "#93c4f0");
  c.save(); pfad(-lw); c.clip(); pfad(-lw); c.fillStyle = g; c.fill();
  // kräftiger blauer Schatten unten, gibt der Kugel Gewicht; darin ein heller Rand vom Boden
  const [, sy] = M(0, 0.5);
  c.beginPath(); c.moveTo(-1.9, sy - 0.62); c.quadraticCurveTo(-0.85, sy + 0.42, 0.75, sy + 0.34); c.lineTo(1.9, sy + 0.1); c.lineTo(1.9, 1.5); c.lineTo(-1.9, 1.5); c.closePath(); c.fillStyle = "rgba(84,152,224,.42)"; c.fill();
  c.restore();
}
function pfuetze(c, lw, t, m) {
  const p = q => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU; c.lineTo(Math.cos(a) * (0.7 + 1.25 * m + q + 0.07 * Math.sin(a * 3 + t * 3)), 1.0 + Math.sin(a) * (0.17 * m + q * 0.8)); } c.closePath(); };
  p(lw * 1.9); c.fillStyle = "#fff"; c.fill(); p(lw * 0.7); c.fillStyle = INK; c.fill(); p(-lw * 0.4); c.fillStyle = "#6cc6f7"; c.fill();
  c.beginPath(); c.ellipse(-1.15 * m, 0.96, 0.22, 0.035, 0, 0, TAU); c.ellipse(1.3 * m, 1.0, 0.16, 0.03, 0, 0, TAU); c.fillStyle = "#e6f7ff"; c.fill();
}

// ---------- Zipfelmütze ----------
function zipfel(c, lw, t, mood, m) {
  // Mittellinie: aus der Mütze nach hinten oben, dann im Fahrtwind; Laune bestimmt, wie hoch sie steht
  const hoch = mood === "happy" ? -0.42 : mood === "sad" ? 0.62 : mood === "angry" ? -0.12 : 0, w = Math.sin(t * 4.4) * 0.09, w2 = Math.sin(t * 4.4 - 1.3) * 0.13;
  const P = [[-0.14, -0.95], [-0.86, -1.62], [-1.32, -1.42 + w + hoch * 0.5], [-1.72, -0.8 + w2 + hoch]];
  const bez = u => { const v = 1 - u, f = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map(k => P.reduce((s, p, i) => s + p[k] * f[i], 0)); };
  const N = 30, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, [px, py] = bez(u), [qx, qy] = bez(Math.min(1, u + 0.01)), [vx, vy] = bez(Math.max(0, u - 0.01));
    const d = Math.hypot(qx - vx, qy - vy) || 1, nx = -(qy - vy) / d, ny = (qx - vx) / d, b = mix(0.56, 0.12, Math.pow(u, 0.72));
    L.push([px + nx * b, py + ny * b]); R.push([px - nx * b, py - ny * b]);
  }
  const pfad = () => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); [...R].reverse().forEach(p => c.lineTo(...p)); c.closePath(); };
  teil(c, pfad, VIO, lw);
  c.save(); pfad(); c.clip();
  // Ringel: gelbe Streifen quer zur Mütze, unten dunkler
  for (const [a, b] of [[9, 14], [19, 23]]) { c.beginPath(); c.moveTo(...L[a]); for (let i = a; i <= b; i++) c.lineTo(...L[i]); for (let i = b; i >= a; i--) c.lineTo(...R[i]); c.closePath(); c.fillStyle = GELB; c.fill(); kontur(c, lw * 0.5); }
  c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); kontur(c, 0.17, "rgba(30,8,96,.32)");
  c.beginPath(); R.forEach((p, i) => { const q = [mix(p[0], L[i][0], 0.24), mix(p[1], L[i][1], 0.24)]; i > 3 && i < 27 && (i === 4 ? c.moveTo(...q) : c.lineTo(...q)); }); kontur(c, 0.06, "rgba(255,255,255,.45)");
  c.restore();
  // Bommel: flauschiger Stern
  const [bx, by] = bez(1), bom = () => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = 0.27 + 0.035 * Math.cos(a * 9 + t); c.lineTo(bx - 0.08 + Math.cos(a) * q, by + 0.1 + Math.sin(a) * q); } c.closePath(); };
  teil(c, bom, GELB, lw);
  c.beginPath(); c.arc(bx - 0.08, by + 0.1, 0.17, 0.3, 2.4); kontur(c, 0.07, GELB_D);
  c.beginPath(); c.arc(bx - 0.13, by + 0.02, 0.07, 0, TAU); c.fillStyle = "#fff6c4"; c.fill();
}
const RAND = [[-1, -0.3], [-0.26, -0.8], [0.72, -0.84]];
function randPfad(c) { c.beginPath(); c.moveTo(...RAND[0]); c.quadraticCurveTo(...RAND[1], ...RAND[2]); }
function kappe(c) { c.beginPath(); c.moveTo(...RAND[0]); c.bezierCurveTo(-1.08, -0.92, -0.64, -1.4, -0.12, -1.38); c.bezierCurveTo(0.32, -1.37, 0.6, -1.18, ...RAND[2]); c.quadraticCurveTo(...RAND[1], ...RAND[0]); c.closePath(); }
function muetze(c, lw, klein) {
  kappe(c); kontur(c, lw * 2);
  const g = c.createLinearGradient(-0.2, -1.3, -0.4, -0.3); g.addColorStop(0, VIO_L); g.addColorStop(0.45, VIO); g.addColorStop(1, VIO_D); c.fillStyle = g; kappe(c); c.fill();
  // dicker Strickrand, schräg über die Stirn gezogen
  const rand = () => randPfad(c);
  rand(); kontur(c, 0.27 + lw * 3.6, "#fff");
  c.save(); c.beginPath(); c.arc(0, 0, 0.99, 0, TAU); c.clip(); rand(); kontur(c, 0.27 + lw * 3.6, "#cfe6fa"); c.restore();   // auf dem Schnee: weicher Schatten statt weißem Rand
  kappe(c); c.save(); c.clip(); c.fillStyle = g; c.fill(); c.restore();
  rand(); kontur(c, 0.27 + lw * 1.8); rand(); kontur(c, 0.27, GELB);
  if (!klein) for (let i = 1; i < 11; i++) {   // Rippen
    const u = i / 11, v = 1 - u, [px, py] = [0, 1].map(k => v * v * RAND[0][k] + 2 * v * u * RAND[1][k] + u * u * RAND[2][k]);
    const [dx, dy] = [0, 1].map(k => v * (RAND[1][k] - RAND[0][k]) + u * (RAND[2][k] - RAND[1][k])), d = Math.hypot(dx, dy);
    c.beginPath(); c.moveTo(px + dy / d * 0.1, py - dx / d * 0.1); c.lineTo(px - dy / d * 0.1, py + dx / d * 0.1); kontur(c, 0.035, GELB_D);
  }
}

// ---------- Gesicht ----------
function kohle(c, px, py, q, dreh, glanz = true) {
  c.save(); c.translate(px, py); c.rotate(dreh);
  c.beginPath(); [[-0.75, -0.62], [0.05, -1.05], [0.78, -0.7], [0.98, 0.12], [0.5, 0.95], [-0.42, 0.98], [-0.98, 0.22]].forEach(([a, b], i) => i ? c.lineTo(a * q, b * q) : c.moveTo(a * q, b * q)); c.closePath();
  c.fillStyle = INK; c.fill(); c.lineWidth = q * 0.22; c.strokeStyle = INK; c.stroke();
  if (glanz) { c.beginPath(); c.moveTo(-0.62 * q, 0.2 * q); c.lineTo(-0.22 * q, 0.76 * q); c.lineTo(0.42 * q, 0.72 * q); c.lineTo(0.1 * q, 0.3 * q); c.closePath(); c.fillStyle = "#3d4f92"; c.fill(); }
  c.restore();
}
function gesicht(c, lw, t, m, M, mood, o, klein) {
  const [ax, ay] = M(0.02, -0.17), [bx, by] = M(0.6, -0.2), [nx, ny] = M(0.38, 0.2), [mx, my] = M(0.2, 0.55), flach = 1 - m * 0.35;
  // Backen
  c.globalAlpha = 0.5; c.fillStyle = "#ff8fa6"; for (const [px, py] of [M(-0.3, 0.2)]) { c.beginPath(); c.ellipse(px, py, 0.13, 0.1 * flach, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  // Mund
  if (mood === "happy") {
    c.save(); c.translate(mx, my + 0.02); c.scale(1, flach);
    const maul = () => { c.beginPath(); c.moveTo(-0.36, -0.12); c.quadraticCurveTo(0.02, 0, 0.4, -0.14); c.quadraticCurveTo(0.34, 0.36, 0.0, 0.36); c.quadraticCurveTo(-0.32, 0.34, -0.36, -0.12); c.closePath(); };
    maul(); c.fillStyle = "#7a1f3b"; c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(0.02, 0.34, 0.22, 0.15, 0, 0, TAU); c.fillStyle = "#ff6b86"; c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.roundRect ? c.roundRect(-0.2, -0.16, 0.17, 0.24, 0.04) : c.rect(-0.2, -0.16, 0.17, 0.24); c.fill(); c.restore();
    maul(); kontur(c, lw * 0.9); c.restore();
  } else {
    const n = klein ? 4 : 5;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) * 2 - 1;
      let px = u * 0.33, py = mood === "sad" ? 0.02 + 0.15 * u * u : mood === "angry" ? (i % 2 ? -0.045 : 0.045) + 0.04 : 0.17 - 0.17 * u * u - u * 0.035;
      if (mood === "angry") px *= 0.92;
      if (mood === "") px += 0.03;
      const q = (klein ? 0.088 : 0.072) * (1 + 0.12 * Math.sin(i * 2.3));
      kohle(c, mx + px, my + py * flach, q, i * 1.1, false);
    }
  }
  // Kohleaugen
  for (const [px, py, s, dreh] of [[ax, ay, 1, 0.1], [bx, by, 0.94, 0.7]]) {
    if (mood === "happy") { c.beginPath(); c.arc(px, py + 0.09, 0.17, Math.PI * 1.08, Math.PI * 1.92); kontur(c, 0.115); continue; }
    if (o.blink) { c.beginPath(); c.moveTo(px - 0.16, py + 0.04); c.quadraticCurveTo(px, py + 0.09, px + 0.16, py + 0.04); kontur(c, 0.1); continue; }
    const q = (klein ? 0.27 : 0.215) * s;
    c.save(); c.translate(px, py); c.scale(1, flach); c.translate(-px, -py);
    kohle(c, px, py, q, dreh * 0.3, !klein);
    // Glanz zeigt die Blickrichtung (nach vorne, traurig nach unten, schielend zur Nase)
    const sch = o.schiel || 0, lx = mix(0.07, px === ax ? 0.1 : -0.07, sch), ly = mix(mood === "sad" ? 0.05 : mood === "angry" ? 0.005 : -0.075, 0.04, sch);
    c.fillStyle = "#fff"; c.beginPath(); c.arc(px + lx, py + ly, klein ? 0.11 : 0.078, 0, TAU); c.fill();
    if (!klein) { c.beginPath(); c.arc(px + lx - 0.13, py + ly + 0.13, 0.032, 0, TAU); c.fill(); }
    if (mood === "sad" || mood === "angry") {   // Lid aus Schnee
      const s2 = px === ax ? 1 : -1, k = mood === "angry" ? 1 : -1;
      c.beginPath(); c.arc(px, py, 0.262, 0, TAU); c.clip(); c.beginPath(); c.moveTo(px - 0.28, py - 0.3); c.lineTo(px + 0.28, py - 0.3); c.lineTo(px + 0.28, py - 0.13 + s2 * k * 0.09); c.lineTo(px - 0.28, py - 0.13 - s2 * k * 0.09); c.closePath(); c.fillStyle = "#e9f5ff"; c.fill();
    }
    c.restore();
  }
  // Augenbrauen: kleine Äste mit Gabel
  const kipp = mood === "angry" ? 0.42 : mood === "sad" ? -0.42 : 0, heb = mood === "happy" ? -0.05 : mood === "angry" ? 0.075 : 0;
  if (!klein || mood === "angry") for (const [px, py, s] of [[ax, ay, 1], [bx, by, -1]]) {
    c.save(); c.translate(px - 0.01, py - 0.31 * flach + heb + (mood === "" && s < 0 ? -0.035 : 0)); c.rotate(s * kipp + (mood === "" ? -0.1 : 0));
    const ast = () => { c.beginPath(); c.moveTo(-0.19, 0.02); c.quadraticCurveTo(0, -0.05, 0.19, 0.01); if (!klein) { c.moveTo(-s * 0.05, -0.015); c.lineTo(-s * 0.13, -0.1); } };
    ast(); kontur(c, 0.075 + lw * 1.1); ast(); kontur(c, 0.075, "#a8642f"); c.restore();
  }
  karotte(c, lw, t, mood, nx, ny, m, o, klein);
  // Träne bzw. Schweißtropfen: er schmilzt ja
  const k = (t * 0.55) % 1;
  if (mood === "sad") tropfen(c, lw, ax - 0.16, ay + 0.2 + k * 0.5, 0.1 * (1 - k * 0.3));
  else if (!m && !klein) tropfen(c, lw, -0.6, -0.02 + k * 0.45, 0.075 * Math.sin(Math.min(1, k * 4) * Math.PI / 2) * (k > 0.85 ? (1 - k) / 0.15 : 1));
}
function tropfen(c, lw, px, py, q) {
  if (q < 0.01) return;
  c.beginPath(); c.moveTo(px, py - q * 1.7); c.bezierCurveTo(px + q * 0.5, py - q * 0.7, px + q, py - q * 0.2, px + q, py + q * 0.25); c.arc(px, py + q * 0.25, q, 0, Math.PI); c.bezierCurveTo(px - q, py - q * 0.2, px - q * 0.5, py - q * 0.7, px, py - q * 1.7); c.closePath();
  kontur(c, lw * 1.1); c.fillStyle = "#58c3ff"; c.fill(); c.beginPath(); c.arc(px - q * 0.3, py + q * 0.1, q * 0.28, 0, TAU); c.fillStyle = "#fff"; c.fill();
}
/** Karotte: zeigt die Laune (froh hoch, wütend als Lanze, traurig hängt sie schlapp) */
function karotte(c, lw, t, mood, px, py, m, o, klein) {
  const l = mood === "angry" ? 1.14 : 1.04, biege = mood === "sad" ? 0.62 : mood === "happy" ? -0.2 : 0.04;
  const a = (o.nase || 0) + (mood === "happy" ? -0.2 : mood === "sad" ? 0.16 : mood === "angry" ? 0.02 : -0.08) + Math.sin(t * 5.2) * 0.025, B = 0.175;
  c.save(); c.translate(px, py); c.rotate(a);
  const mitte = u => [u * l * (1 - Math.max(0, biege) * 0.22 * u), biege * u * u];
  const breite = u => B * Math.pow(1 - u, 0.62) * (1 + 0.05 * Math.sin(u * 19)) + 0.028;
  const pfad = () => {
    const o1 = [], o2 = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18, [cx, cy] = mitte(u), s = 2 * biege * u / l, d = Math.hypot(1, s), b = breite(u); o1.push([cx + s / d * b, cy - b / d]); o2.push([cx - s / d * b, cy + b / d]); }
    c.beginPath(); c.moveTo(...o1[0]); o1.forEach(p => c.lineTo(...p)); o2.reverse().forEach(p => c.lineTo(...p)); c.bezierCurveTo(-0.14, B, -0.14, -B, ...o1[0]); c.closePath();
  };
  // Sticker-Rand nur außerhalb des Kopfes, Schlagschatten auf dem Schnee
  c.save(); c.beginPath(); c.rect(0.52, -2, 3, 4); c.clip(); pfad(); kontur(c, lw * 3.8, "#fff"); c.restore();
  c.save(); c.beginPath(); c.rect(-1, -1, 1.5, 2); c.clip(); c.translate(-0.02, 0.09); pfad(); c.fillStyle = "rgba(64,124,200,.4)"; c.fill(); c.restore();
  pfad(); kontur(c, lw * 2); const g = c.createLinearGradient(0, -B, 0, B); g.addColorStop(0, "#ffab3d"); g.addColorStop(0.45, KAROTTE); g.addColorStop(1, "#e2500c"); c.fillStyle = g; c.fill();
  if (!klein) {
    c.save(); pfad(); c.clip();
    for (const [u, s] of [[0.16, -1], [0.33, 1], [0.5, -1], [0.68, 1]]) { const [cx, cy] = mitte(u), b = breite(u); c.beginPath(); c.moveTo(cx, cy + s * b); c.quadraticCurveTo(cx + 0.045, cy + s * b * 0.5, cx + 0.02, cy + s * b * 0.05); kontur(c, 0.042, "#b63d05"); }
    c.beginPath(); for (let i = 1; i <= 9; i++) { const u = i / 14, [cx, cy] = mitte(u); c.lineTo(cx, cy - breite(u) * 0.5); } kontur(c, 0.05, "rgba(255,240,190,.75)");
    c.restore();
  }
  c.restore();
}
/** Schneehaube: Preis fürs Zerbrechen der Bahn (auf jedem Kopf benutzbar), k = 1 frisch, 0 weg */
export function haube(c, lw, k = 1) {
  const p = () => { c.beginPath(); c.moveTo(-0.95 * k, -0.52); c.bezierCurveTo(-1.02, -1.05 - 0.2 * k, -0.45, -1.2 - 0.32 * k, 0, -1.12 - 0.3 * k); c.bezierCurveTo(0.5, -1.2 - 0.3 * k, 1.02, -1.05, 0.95 * k, -0.52); c.quadraticCurveTo(0.78, -0.3, 0.6, -0.56); c.quadraticCurveTo(0.42, -0.36, 0.2, -0.62); c.quadraticCurveTo(-0.05, -0.34, -0.3, -0.62); c.quadraticCurveTo(-0.55, -0.32, -0.95 * k, -0.52); c.closePath(); };
  teil(c, p, "#f3faff", lw); c.save(); p(); c.clip(); c.beginPath(); c.moveTo(-1.1, -0.72); c.quadraticCurveTo(0, -0.95, 1.1, -0.7); c.lineTo(1.1, 0); c.lineTo(-1.1, 0); c.closePath(); c.fillStyle = "#b9dcf8"; c.fill(); c.restore();
}

// ---------- Rotkehlchen (Meister) ----------
function rotkehlchen(c, lw, v) {
  c.save(); c.translate(v.x, v.y); c.rotate(v.pick || 0); c.scale(-1, 1);   // schaut zum Schneemann
  const s = 0.27, fl = v.flap || 0;
  const beine = () => { c.beginPath(); for (const q of [-0.06, 0.06]) { c.moveTo(q, -0.06); c.lineTo(q, 0.04); } };
  const leib = () => { c.beginPath(); c.moveTo(-s * 1.75, -s * 0.95); c.quadraticCurveTo(-s, -s * 0.9, -s * 0.75, -s * 1.45); c.quadraticCurveTo(-s * 0.2, -s * 2.55, s * 0.62, -s * 2.05); c.quadraticCurveTo(s * 1.25, -s * 1.5, s * 0.72, -s * 0.6); c.quadraticCurveTo(0, s * 0.35, -s * 0.85, -s * 0.45); c.closePath(); };
  const schnabel = () => { c.beginPath(); c.moveTo(s * 0.8, -s * 1.8); c.lineTo(s * 1.45, -s * 1.5); c.lineTo(s * 0.82, -s * 1.3); c.closePath(); };
  leib(); kontur(c, lw * 3.8, "#fff"); schnabel(); kontur(c, lw * 3.4, "#fff");
  if (!fl) { beine(); kontur(c, lw * 0.9); }
  schnabel(); kontur(c, lw * 1.6); c.fillStyle = GELB_D; c.fill();
  leib(); kontur(c, lw * 1.9); c.fillStyle = "#8a6242"; c.fill();
  c.save(); leib(); c.clip(); c.beginPath(); c.ellipse(s * 0.75, -s * 1.05, s * 0.82, s * 0.95, 0.2, 0, TAU); c.fillStyle = ROT; c.fill(); c.beginPath(); c.ellipse(s * 0.1, -s * 0.1, s * 0.75, s * 0.42, -0.2, 0, TAU); c.fillStyle = "#fff1dc"; c.fill(); c.restore();
  c.beginPath(); c.arc(s * 0.42, -s * 1.72, s * 0.17, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(s * 0.47, -s * 1.78, s * 0.06, 0, TAU); c.fillStyle = "#fff"; c.fill();
  const fluegel = () => { c.beginPath(); c.save(); c.translate(-s * 0.12, -s * 1.12); c.rotate(fl * 2.2); c.moveTo(0.05, -0.04); c.quadraticCurveTo(-s * 0.5, -s * 0.6, -s * (1.15 + Math.abs(fl) * 0.9), s * 0.12); c.quadraticCurveTo(-s * 0.4, s * 0.62, 0.05, 0.06); c.closePath(); c.restore(); };
  if (fl) { fluegel(); kontur(c, lw * 3.4, "#fff"); }
  fluegel(); kontur(c, lw * 1.3); c.fillStyle = "#6b4527"; c.fill();
  c.restore();
}

const eo = k => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;
/** Meister-Animation (k 0..1, 2,4 s): Rotkehlchen fliegt an, landet auf der Karotte (sie wippt), er schielt, es pickt, beide freuen sich */
export function drawMeister(ctx, x, y, r, k, o = {}) {
  const an = eo(k / 0.3), sitzt = k >= 0.3, wipp = sitzt ? Math.exp(-(k - 0.3) * 14) * Math.cos((k - 0.3) * 60) * 0.16 : 0;
  const pick = k > 0.52 && k < 0.74, froh = k >= 0.74, nase = sitzt ? 0.1 + wipp : 0;
  const v = { x: mix(2.5, 1.34, an), y: mix(-1.75, froh ? -0.62 : 0.1 + wipp, an), flap: sitzt ? (froh ? 0.5 * Math.sin(k * 90) : 0) : 0.55 * Math.cos(k * 80), pick: pick ? -0.42 * Math.abs(Math.sin((k - 0.52) / 0.22 * TAU)) : 0 };
  drawKopf(ctx, x, y, r, { ...o, t: k * 2.4, mood: froh ? "happy" : "", schiel: sitzt && !froh ? 1 : 0, nase, vogel: v });
}
/** Tor-Reaktion (k 0..1, 1,3 s): schmilzt vor Glück zur Pfütze, ploppt wieder hoch, Mütze fliegt und landet */
export function drawTor(ctx, x, y, r, k, o = {}) {
  const melt = k < 0.45 ? eo(k / 0.45) : k < 0.58 ? 1 : Math.max(0, 1 - eo((k - 0.58) / 0.16)), h = k > 0.62 ? Math.sin(Math.min(1, (k - 0.62) / 0.33) * Math.PI) : 0;
  drawKopf(ctx, x, y - r * h * 0.35, r, { ...o, t: k * 1.3, mood: "happy", melt, hut: h * 0.75 });
}
