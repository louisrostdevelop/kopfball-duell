// Schneemann, Entwurf 0: „Ein Loch ist im Eimer“. Durch das Loch schaut der Untermieter, ein Mini-Schneemann.
// Reine Canvas-2D-Zeichnung ohne Zufall. Gezeichnet wird in Kopf-Einheiten (Radius 1), Blick nach rechts; dir spiegelt.
export const INK = "#0a1230", TAU = Math.PI * 2;
export const FARBE = { schnee: "#eef8ff", schatten: "#a9d3f5", tief: "#79b4e8", eimer: "#ef3b4f", eimerD: "#b81f3d", eimerH: "#ff8389", creme: "#fff1cf", karotte: "#ff8a1f", karotteD: "#e0590c", karotteH: "#ffc069", schal: "#14b8a0", schalD: "#0a8279", schalH: "#ffe14d", holz: "#7b4a2c" };
const F = FARBE;
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const oval = (c, x, y, a, b, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const mix = (a, b, k) => a + (b - a) * k;

/** Teil: Durchgang 0 malt nur den weißen Sticker-Rand, Durchgang 1 Fläche und dunkle Kontur */
function teil(c, S, bau, fuell, k = 1) {
  bau();
  if (!S.p) { c.lineWidth = S.lw * (k + 2.8); c.strokeStyle = "#fff"; c.stroke(); return; }
  c.fillStyle = fuell; c.fill(); c.lineWidth = S.lw * k; c.strokeStyle = INK; c.stroke();
}
function linie(c, S, bau, w, col) {
  if (!S.p) { bau(); c.lineWidth = w + S.lw * 4.4; c.strokeStyle = "#fff"; c.stroke(); return; }
  bau(); c.lineWidth = w + S.lw * 1.7; c.strokeStyle = INK; c.stroke();
  bau(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}

// ---------- Kopfform: rund, beim Schmelzen (m 0..1) sackt sie zur Pfütze ----------
const hoehe = (v, m) => 1 - (1 - v) * (1 - 0.8 * m);
function kopfForm(c, m, t, ein = 0) {
  c.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = i / 72 * TAU, s = Math.sin(a), u = (1 + s) / 2;
    const breit = 1 + m * (0.15 + 0.85 * Math.min(1, Math.max(0, 1.25 + s)) ** 2), wo = m * 0.05 * Math.sin(a * 7 + t * 2) * u;
    const e = 1 - 0.55 * m * Math.min(1, 1.6 * u), v = s > 0 ? s ** e : s;   // unten bauchig statt spitz
    c.lineTo(Math.cos(a) * (breit + wo - ein), hoehe(v * (1 - ein), m));
  }
  c.closePath();
}

function schalEnden(c, S, o) {
  const t = o.t || 0, w = o.wind ?? 0;
  for (const [k, dy, len] of [[0, 0.1, 1.02], [1, -0.12, 0.86]]) {
    const flat = i => Math.sin(t * 5 + i * 1.5 + k * 2) * 0.07 * i;
    const bau = () => {
      const p = [0, 1, 2, 3].map(i => [-0.62 - len * i / 3, 0.72 + dy * i * 0.9 + flat(i) - w * i * 0.1 + (o.mood === "sad" ? i * 0.12 : 0)]);
      c.beginPath(); c.moveTo(p[0][0], p[0][1] - 0.14);
      c.bezierCurveTo(p[1][0], p[1][1] - 0.15, p[2][0], p[2][1] - 0.16, p[3][0], p[3][1] - 0.18);
      c.lineTo(p[3][0] + 0.09, p[3][1]); c.lineTo(p[3][0] - 0.03, p[3][1] + 0.17);
      c.bezierCurveTo(p[2][0], p[2][1] + 0.16, p[1][0], p[1][1] + 0.15, p[0][0], p[0][1] + 0.14); c.closePath();
    };
    teil(c, S, bau, k ? F.schal : F.schalD);
    if (S.p) { // gelber Streifen am Ende
      c.save(); bau(); c.clip(); const x = -0.62 - len * 0.72; c.beginPath(); c.moveTo(x + 0.03, -1); c.lineTo(x + 0.03, 2); c.lineWidth = 0.13; c.strokeStyle = F.schalH; c.stroke(); c.restore();
      bau(); c.lineWidth = S.lw; c.strokeStyle = INK; c.stroke();
    }
  }
}
function schalBand(c, S) {
  const bau = () => {
    c.beginPath(); c.moveTo(-0.99, 0.34); c.bezierCurveTo(-0.72, 0.98, 0.66, 1.02, 0.99, 0.3);
    c.quadraticCurveTo(1.17, 0.42, 1.08, 0.58); c.bezierCurveTo(0.74, 1.4, -0.74, 1.4, -1.08, 0.62); c.quadraticCurveTo(-1.16, 0.44, -0.99, 0.34); c.closePath();
  };
  teil(c, S, bau, F.schal);
  if (!S.p) return;
  c.save(); bau(); c.clip();
  c.beginPath(); c.moveTo(-1.2, 0.72); c.bezierCurveTo(-0.7, 1.46, 0.7, 1.46, 1.2, 0.66); c.lineWidth = 0.2; c.strokeStyle = F.schalD; c.stroke();
  for (const x of [-0.3, 0.2, 0.68]) { c.beginPath(); c.moveTo(x, 0.6); c.lineTo(x * 1.12, 1.3); c.lineWidth = 0.13; c.strokeStyle = F.schalH; c.stroke(); }
  c.restore(); bau(); c.lineWidth = S.lw; c.strokeStyle = INK; c.stroke();
}
function knoten(c, S) { teil(c, S, () => oval(c, -0.7, 0.76, 0.22, 0.19, 0.7), F.schal); if (S.p) { oval(c, -0.75, 0.7, 0.08, 0.045, 0.7); c.fillStyle = "rgba(255,255,255,.55)"; c.fill(); } }

/** Schnee läuft über den Schal: weiße Nasen, die langsam länger werden und abtropfen */
function tropfnasen(c, S, t, stark) {
  if (!S.p) return;
  for (const [x, w, l0, ph] of [[-0.42, 0.115, 0.2, 0], [-0.17, 0.08, 0.06, 2.2], [0.6, 0.11, 0.16, 4]]) {
    const o = 0.82 - 0.42 * x * x, l = l0 * (0.8 + 0.35 * Math.sin(t * 1.6 + ph)) + stark * 0.15, u = o + l + 0.1;
    const bau = () => { c.beginPath(); c.moveTo(x - w * 1.5, o - 0.07); c.quadraticCurveTo(x - w, o - 0.02, x - w, o + 0.08); c.lineTo(x - w, u - w); c.arc(x, u - w, w, Math.PI, 0, true); c.lineTo(x + w, o + 0.08); c.quadraticCurveTo(x + w, o - 0.02, x + w * 1.5, o - 0.07); };
    bau(); c.lineTo(x + w * 1.5, o - 0.14); c.lineTo(x - w * 1.5, o - 0.14); c.closePath(); const g = c.createLinearGradient(0, o - 0.1, 0, u); g.addColorStop(0, "#f4fbff"); g.addColorStop(1, "#c3e2fa"); c.fillStyle = g; c.fill();
    bau(); c.lineWidth = S.lw * 0.85; c.strokeStyle = INK; c.stroke();
    oval(c, x - w * 0.3, u - w * 1.5, w * 0.25, w * 0.5); c.fillStyle = "#fff"; c.fill();
  }
}

function karotte(c, S, w, k = 1) {
  c.save(); c.translate(0.34, 0.25); c.rotate(w); c.scale(k, 1);
  const bau = () => { c.beginPath(); c.moveTo(0.02, -0.165); c.bezierCurveTo(0.35, -0.19, 0.8, -0.15, 1.18, -0.17); c.quadraticCurveTo(1.3, -0.13, 1.2, -0.05); c.bezierCurveTo(0.9, 0.09, 0.45, 0.2, 0.05, 0.17); c.quadraticCurveTo(-0.17, 0.0, 0.02, -0.165); c.closePath(); };
  teil(c, S, bau, F.karotte);
  if (S.p) {
    c.save(); bau(); c.clip();
    c.beginPath(); c.moveTo(0, 0.2); c.quadraticCurveTo(0.7, 0.2, 1.4, -0.06); c.lineWidth = 0.17; c.strokeStyle = F.karotteD; c.stroke();
    c.beginPath(); c.moveTo(0.06, -0.1); c.quadraticCurveTo(0.5, -0.15, 0.95, -0.1); c.lineWidth = 0.06; c.strokeStyle = F.karotteH; c.stroke();
    c.lineWidth = S.lw * 0.6; c.strokeStyle = INK;
    for (const [x, h, oben] of [[0.34, 0.15, 1], [0.6, 0.13, 0], [0.86, 0.12, 1]]) { c.beginPath(); if (oben) { c.moveTo(x, -0.22); c.quadraticCurveTo(x + 0.05, -0.15, x + 0.03, -0.22 + h); } else { c.moveTo(x, 0.22); c.quadraticCurveTo(x + 0.05, 0.12, x + 0.03, 0.18 - h); } c.stroke(); }
    c.restore(); bau(); c.lineWidth = S.lw; c.strokeStyle = INK; c.stroke();
  }
  c.restore();
}

/** Kohlestück: kantig, mit Glanz */
function kohle(c, x, y, r, dreh = 0, glanz = true) {
  c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + dreh, q = r * (i % 2 ? 0.98 : 1.05); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 1.08); }
  c.closePath(); c.fillStyle = INK; c.fill(); c.lineWidth = r * 0.25; c.strokeStyle = INK; c.stroke();
  if (glanz) { oval(c, x + r * 0.3, y - r * 0.38, r * 0.33, r * 0.4, 0.4); c.fillStyle = "#fff"; c.fill(); oval(c, x - r * 0.35, y + r * 0.42, r * 0.17, r * 0.14); c.fillStyle = "#8fc4ff"; c.fill(); }
}
function gesicht(c, S, o, m) {
  const mood = o.mood || "", y0 = v => hoehe(v, m) - 0, lw = S.lw, sad = mood === "sad" ? 1 : 0;
  c.lineCap = "round";
  for (const s of [-1, 1]) {
    const x = 0.09 + s * 0.36 + m * s * 0.15, y = y0(-0.13 + sad * 0.03), r = s > 0 ? 0.165 : 0.185;
    if (mood === "happy" && !m) { c.beginPath(); c.arc(x, y + 0.08, 0.16, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = lw * 1.5; c.strokeStyle = INK; c.stroke(); }
    else if (o.blink) { c.beginPath(); c.moveTo(x - 0.14, y + 0.02); c.lineTo(x + 0.14, y + 0.02); c.lineWidth = lw * 1.4; c.strokeStyle = INK; c.stroke(); }
    else kohle(c, x, y, r, s);
  }
  mund(c, S, o, m);
}
/** Zweig-Brauen mit einem kleinen Ast, liegen über dem Eimerrand */
function brauen(c, S, o, m) {
  const mood = o.mood || "", y0 = v => hoehe(v, m), lw = S.lw, sad = mood === "sad" ? 1 : 0;
  if (m < 0.75) for (const s of [-1, 1]) {
    const x = 0.1 + s * 0.38, n = mood === "angry" ? 0.13 : sad ? -0.12 : s > 0 ? -0.05 : 0.0, y = y0(mood === "angry" ? -0.33 : mood === "happy" ? -0.42 : s > 0 && !mood ? -0.47 : -0.42);
    const zug = () => { c.beginPath(); c.moveTo(x - 0.2, y + s * n); c.quadraticCurveTo(x, y - 0.03, x + 0.2, y - s * n); c.moveTo(x + s * 0.08, y - n * 0.4); c.lineTo(x + s * 0.17, y - n * 0.6 - 0.1); };
    zug(); c.lineWidth = lw * 1.8; c.strokeStyle = INK; c.stroke(); zug(); c.lineWidth = lw * 0.8; c.strokeStyle = "#b9713f"; c.stroke();
  }
}
/** Mund aus Kohle */
function mund(c, S, o, m) {
  const mood = o.mood || "", y0 = v => hoehe(v, m), lw = S.lw, sad = mood === "sad";
  const mx = -0.06, my = y0(0.5);
  if (mood === "happy") {
    const maul = () => { c.beginPath(); c.moveTo(mx - 0.36, my - 0.09); c.quadraticCurveTo(mx, my + 0.03, mx + 0.36, my - 0.09); c.quadraticCurveTo(mx + 0.28, my + 0.29, mx, my + 0.29); c.quadraticCurveTo(mx - 0.28, my + 0.3, mx - 0.36, my - 0.09); c.closePath(); }; maul();
    c.fillStyle = "#17306e"; c.fill(); c.save(); c.clip(); oval(c, mx, my + 0.31, 0.22, 0.14); c.fillStyle = "#6fb9ff"; c.fill(); c.restore(); maul(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.rect(mx - 0.14, my - 0.04, 0.13, 0.11); c.fillStyle = "#fff"; c.fill(); c.lineWidth = lw * 0.5; c.stroke();
  } else {
    const P = mood === "angry" ? [[-0.28, 0.06], [-0.14, -0.03], [0, 0.06], [0.14, -0.03], [0.28, 0.06]] : sad ? [[-0.24, 0.13], [-0.13, 0.04], [0, 0.0], [0.13, 0.04], [0.24, 0.13]] : [[-0.3, -0.04], [-0.17, 0.06], [-0.01, 0.1], [0.15, 0.06], [0.28, -0.05]];
    P.forEach(([x, y], i) => kohle(c, mx + x * 1.08, my + y, 0.068, i, false));
  }
}

// ---------- Eimer ----------
/** Eimer mit Öffnung nach unten, Ursprung in der Mitte des Rands. gold: Pokal. innen: Blick in die Öffnung */
export function eimer(c, S, o = {}) {
  const g = o.gold, A = g ? "#ffc928" : F.eimer, D = g ? "#d98a00" : F.eimerD, H = g ? "#fff0a0" : F.eimerH, t = o.t || 0;
  // Henkel hängt hinten herunter und schaukelt
  if (!o.ohneHenkel) {
    const sw = Math.sin(t * 5) * 0.09 + (o.henkel || 0);
    c.save(); c.translate(-0.84, -0.1); c.rotate(sw);
    linie(c, S, () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-0.38, -0.12, -0.58, 0.2, -0.36, 0.5); }, 0.04, g ? "#ffe98a" : "#dfe8f5");
    linie(c, S, () => { c.beginPath(); c.moveTo(-0.47, 0.2); c.lineTo(-0.39, 0.45); }, 0.11, g ? D : F.creme);
    c.restore();
  }
  const bau = () => { c.beginPath(); c.moveTo(-0.84, -0.05); c.lineTo(-0.61, -0.92); c.quadraticCurveTo(0, -1.12, 0.61, -0.92); c.lineTo(0.84, -0.05); c.quadraticCurveTo(0, 0.24, -0.84, -0.05); c.closePath(); };
  teil(c, S, bau, A);
  if (S.p) {
    c.save(); bau(); c.clip();
    c.beginPath(); c.moveTo(0.5, -1.2); c.lineTo(1, -1.2); c.lineTo(1, 0.3); c.lineTo(0.62, 0.3); c.closePath(); c.fillStyle = D; c.fill();
    c.beginPath(); c.moveTo(-0.8, -0.72); c.quadraticCurveTo(0, -0.94, 0.8, -0.72); c.lineWidth = 0.13; c.strokeStyle = g ? "#fff6c2" : F.creme; c.stroke();
    c.beginPath(); c.moveTo(-0.44, -0.84); c.lineTo(-0.6, -0.2); c.lineWidth = 0.1; c.strokeStyle = H; c.stroke();
    c.restore(); bau(); c.lineWidth = S.lw; c.strokeStyle = INK; c.stroke();
  }
  // Rand
  const rand = () => { c.beginPath(); c.moveTo(-0.92, -0.14); c.quadraticCurveTo(0, 0.17, 0.92, -0.14); c.quadraticCurveTo(1.02, -0.05, 0.94, 0.06); c.quadraticCurveTo(0, 0.4, -0.94, 0.06); c.quadraticCurveTo(-1.02, -0.05, -0.92, -0.14); c.closePath(); };
  teil(c, S, rand, H);
  if (S.p) { c.save(); rand(); c.clip(); c.beginPath(); c.moveTo(-1, 0.1); c.quadraticCurveTo(0, 0.42, 1, 0.08); c.lineWidth = 0.13; c.strokeStyle = A; c.stroke(); c.restore(); rand(); c.lineWidth = S.lw; c.strokeStyle = INK; c.stroke(); }
  // Das Loch und wer darin wohnt
  if (S.p) {
    const lx = 0.14, ly = -0.43, z = [1.22, 0.84, 1.02, 0.86, 1.28, 0.84, 1.08, 0.88, 1.2, 0.84, 1.02, 0.86, 1.25, 0.86];
    if (o.raus) z.forEach((v, i) => { z[i] = v * (1 + 0.32 * o.raus); });
    const loch = q => { c.beginPath(); z.forEach((v, i) => { const a = i / z.length * TAU; c.lineTo(lx + Math.cos(a) * 0.31 * v * q, ly + Math.sin(a) * 0.25 * v * q); }); c.closePath(); };
    loch(1.12); c.fillStyle = H; c.fill(); c.lineWidth = S.lw * 0.5; c.strokeStyle = INK; c.stroke(); loch(0.95); c.fillStyle = "#101a45"; c.fill();
    if (o.raus) { c.save(); c.translate(lx + 0.02, ly); c.rotate(0.12); mini(c, 0, 0.02 - 0.05 * o.raus, 0.25 + 0.08 * o.raus, { froh: true, arm: 0.35 + 0.65 * o.raus, nackt: true, lw: S.lw * 0.7, dreh: Math.sin(t * 7) * 0.12 }); c.restore(); }
    else if (!o.leer) {
      const mo = o.mood || "", zu = mo === "happy" || (t % 2.9) > 2.76;
      for (const s of [-1, 1]) {
        const x = lx + 0.02 + s * 0.12, y = ly + 0.01;
        if (zu) { c.beginPath(); c.arc(x, y + 0.04, 0.075, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 0.05; c.strokeStyle = "#fff"; c.stroke(); continue; }
        oval(c, x, y, 0.095, mo === "sad" ? 0.125 : 0.11); c.fillStyle = "#fff"; c.fill(); kreis(c, x + (mo === "sad" ? 0 : 0.035), y + (mo === "sad" ? 0.045 : 0.01), 0.05); c.fillStyle = INK; c.fill();
        if (mo === "angry") { c.beginPath(); c.moveTo(x - 0.12, y - 0.13 + (s < 0 ? 0 : 0.09)); c.lineTo(x + 0.12, y - 0.04 - (s < 0 ? 0 : 0.09)); c.lineTo(x + 0.12, y - 0.2); c.lineTo(x - 0.12, y - 0.2); c.closePath(); c.fillStyle = "#101a45"; c.fill(); }
      }
    }
  }
}

/** Mini-Schneemann (Untermieter), Radius 1: arm 0 unten .. 1 hoch */
export function mini(c, x, y, r, o = {}) {
  c.save(); c.translate(x, y); c.scale(r * (o.dir || 1), r); c.rotate(o.dreh || 0); c.lineJoin = c.lineCap = "round";
  const lw = o.lw ? o.lw / r : 0.17, arm = o.arm ?? 1;
  for (const p of o.nackt ? [1] : [0, 1]) {
    const S = { p, lw };
    if (arm !== null) for (const s of [-1, 1]) { const ex = s * 1.7, ey = mix(0.5, -0.95, arm); linie(c, S, () => { c.beginPath(); c.moveTo(s * 0.8, 0.05); c.lineTo(ex, ey); c.moveTo(mix(s * 0.8, ex, 0.62), mix(0.05, ey, 0.62)); c.lineTo(s * 1.72, ey + 0.55); }, 0.1, "#b9713f"); }
    linie(c, S, () => { c.beginPath(); c.moveTo(0, -0.9); c.quadraticCurveTo(0, -1.3, 0.2, -1.5); }, 0.1, "#b9713f");
    teil(c, S, () => oval(c, 0.38, -1.52, 0.27, 0.15, -0.5), "#5fd35a", 0.8);
    teil(c, S, () => kreis(c, 0, 0, 1), F.schnee);
    if (!p) continue;
    c.save(); kreis(c, 0, 0, 0.94); c.clip(); c.beginPath(); c.arc(-0.25, -0.3, 1.18, 0, TAU); c.rect(2, -2, -4, 4); c.fillStyle = F.schatten; c.fill("evenodd"); c.restore();
    kreis(c, 0, 0, 1); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    for (const s of [-1, 1]) if (o.froh) { c.beginPath(); c.arc(0.12 + s * 0.4, -0.12, 0.2, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = lw; c.stroke(); } else kohle(c, 0.12 + s * 0.4, -0.18, 0.19, s);
    c.beginPath(); c.arc(0.12, 0.3, 0.34, 0.1 * Math.PI, 0.9 * Math.PI); c.closePath(); c.fillStyle = "#17306e"; c.fill(); c.lineWidth = lw * 0.7; c.stroke();
    c.beginPath(); c.moveTo(0.1, -0.05); c.lineTo(0.95, 0.12); c.lineTo(0.1, 0.27); c.closePath(); c.fillStyle = F.karotte; c.fill(); c.lineWidth = lw * 0.75; c.stroke();
  }
  c.restore();
}

/**
 * Kopf. o: { dir, mood: ""|happy|sad|angry, blink, t }
 * dazu für die Animationen: schmelz 0..1, heben (Eimer 0..1), ohneEimer, leer (Untermieter unterwegs), quetsch, nase (Winkel), schalAus
 */
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, dir = o.dir || 1, t = o.t || 0, mood = o.mood || "", m = o.schmelz || 0, lw = Math.max(2, r * 0.085) / r;
  const heben = o.heben ?? (mood === "happy" ? 1 : 0), q = o.quetsch || 0;
  const zitter = mood === "angry" ? Math.sin(t * 38) * 0.012 : 0;
  c.save(); c.translate(x, y + r); c.scale(r * dir * (1 + q), r * (1 - q)); c.translate(0, -1); c.lineJoin = c.lineCap = "round";
  const eimerLage = () => {
    // vorne aufgeklappt (Drehpunkt hinten), wenn der Untermieter mitjubelt
    c.translate(-0.05 + zitter * 2, hoehe(-0.68, m) + m * 0.02); c.rotate(-0.13 + Math.sin(t * 3) * 0.02 - m * 0.12);
    if (heben) { c.translate(-0.88, 0); c.rotate(-0.13 * heben); c.translate(0.88, 0); }
  };
  const nase = o.nase ?? (mood === "sad" ? 0.42 : mood === "happy" ? -0.16 : mood === "angry" ? -0.05 : 0) + Math.sin(t * 4.4) * 0.035;
  const kopf = () => kopfForm(c, m, t);
  for (const p of [0, 1]) {
    const S = { p, lw };
    if (m < 0.25) schalEnden(c, S, o); else if (p) { c.save(); schalAmBoden(c, 1); c.restore(); }
    if (!p) { kopf(); c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); }
    else {
      kopf(); const g = c.createRadialGradient(-0.3 * dir, -0.35, 0.1, 0, 0, 1.15 + m); g.addColorStop(0, "#fff"); g.addColorStop(0.62, F.schnee); g.addColorStop(1, F.schatten); c.fillStyle = g; c.fill();
      c.save(); kopf(); c.clip();
      c.beginPath(); c.rect(-3, -2, 6, 5); c.ellipse(-0.14 * dir, hoehe(-0.16, m), 1.02 + m * 0.9, 1.03 * (1 - 0.8 * m), 0, 0, TAU); c.fillStyle = "rgba(121,180,232,.62)"; c.fill("evenodd");
      if (!m) { c.fillStyle = "rgba(121,180,232,.4)"; for (const [a, b, s] of [[-0.72, 0.12, 0.07], [-0.6, 0.3, 0.045], [0.78, -0.18, 0.05]]) { kreis(c, a, b, s); c.fill(); } }
      c.globalAlpha = 0.75; c.fillStyle = mood === "angry" ? "#ff8a9a" : "#ffb3c6"; for (const s of [-1, 1]) { oval(c, 0.06 + s * 0.6, hoehe(0.17, m), 0.12, 0.08); c.fill(); } c.globalAlpha = 1;
      c.restore(); kopf(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    }
    if (!m) { schalBand(c, S); knoten(c, S); tropfnasen(c, S, t, mood === "sad" ? 1 : mood === "angry" ? 0.5 : 0); }
    if (p) gesicht(c, S, o, m);
    if (!o.ohneEimer) { c.save(); eimerLage(); eimer(c, S, { t, mood, leer: o.leer, raus: o.leer ? 0 : heben, henkel: heben * 0.5 }); c.restore(); }
    if (p) brauen(c, S, o, m);
    c.save(); c.translate(0, m * 0.68); karotte(c, S, nase + m * 0.35, o.naseK ?? 1); c.restore();
    if (p && mood === "sad" && !m) { const k = (t * 0.7) % 1; traene(c, -0.26, 0.1 + k * 0.42, 0.075, lw); }
    if (p && mood === "angry" && !m) for (const [i, a] of [[0, -0.5], [1, 0.9]]) dampf(c, a < 0 ? -1.02 : 1.06, (a < 0 ? -1.15 : -0.85) - ((t * 0.8 + i * 0.5) % 1) * 0.25, 0.13, lw);
  }
  c.restore();
}
export function traene(c, x, y, r, lw) { c.beginPath(); c.moveTo(x, y - r * 2.1); c.quadraticCurveTo(x + r * 1.3, y - r * 0.2, x + r, y + r * 0.2); c.arc(x, y + r * 0.1, r, 0, Math.PI); c.quadraticCurveTo(x - r * 1.3, y - r * 0.2, x, y - r * 2.1); c.closePath(); c.fillStyle = "#5fb8ff"; c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = INK; c.stroke(); }
export function dampf(c, x, y, r, lw) { const b = () => { c.beginPath(); c.arc(x - r * 0.7, y, r * 0.65, Math.PI * 0.5, Math.PI * 1.5); c.arc(x, y - r * 0.5, r * 0.8, Math.PI, TAU); c.arc(x + r * 0.8, y, r * 0.6, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); }; b(); c.lineWidth = lw * 2.6; c.strokeStyle = "#fff"; c.stroke(); b(); c.fillStyle = "#fff"; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = INK; c.stroke(); }
export function flocke(c, x, y, r, w = 0, col = "#fff") { c.save(); c.translate(x, y); c.rotate(w); c.lineCap = "round"; for (const [b, f] of [[r * 0.62, INK], [r * 0.3, col]]) { c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(-Math.cos(a) * r, -Math.sin(a) * r); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.lineWidth = b; c.strokeStyle = f; c.stroke(); } c.restore(); }

// ---------- Animationen (k 0..1) ----------
const freiEimer = (c, x, y, r, w, o) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(r, r); c.lineJoin = c.lineCap = "round"; for (const p of [0, 1]) eimer(c, { p, lw: 0.085 }, o); c.restore(); };
/** Meister: Eimer fliegt hoch, dreht sich, landet als goldener Pokal auf dem Kopf, der Untermieter jubelt darin */
export function drawMeister(ctx, x, y, r, dir, k, t = k * 3) {
  const c = ctx;
  if (k < 0.2) { drawKopf(c, x, y, r, { dir, mood: "", t, quetsch: 0.16 }); for (const s of [-1, 1]) for (const i of [0, 1]) { c.beginPath(); c.arc(x, y - r * 0.55, r * (1.42 + i * 0.2), s > 0 ? -0.75 : Math.PI + 0.35, s > 0 ? -0.35 : Math.PI + 0.75); c.lineWidth = r * 0.07; c.strokeStyle = "#fff"; c.stroke(); } return; }
  const u = Math.min(1, (k - 0.2) / 0.5), flug = Math.sin(u * Math.PI);
  c.save(); c.translate(x, y); c.scale(dir, 1); x = 0; y = 0;
  const fertig = u >= 1, ey = fertig ? -r * 0.86 : -r * (0.95 + flug * 1.35), dreh = u * Math.PI * (fertig ? 1 : 1);
  if (fertig) { // Strahlen, ruhig
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.2; c.beginPath(); c.moveTo(0, -r * 1.3); c.arc(0, -r * 1.3, r * 2.0, a - 0.12, a + 0.12); c.closePath(); c.fillStyle = "rgba(255,255,255,.28)"; c.fill(); }
  }
  if (fertig) mini(c, 0, -r * 2.12 - Math.abs(Math.sin(t * 6)) * r * 0.1, r * 0.36, { froh: true, arm: 1 });
  drawKopf(c, 0, 0, r, { dir: 1, mood: "happy", t, ohneEimer: true, quetsch: fertig ? 0 : -0.07 * flug });
  if (fertig) freiEimer(c, 0, -r * 1.82, r * 0.92, Math.PI, { t, gold: true, leer: true, ohneHenkel: true }), henkelOhren(c, r);
  else { const hoch = u > 0.5; mini(c, r * (hoch ? 0.12 : 0.85), -r * (hoch ? 3.1 : 1.75), r * 0.34, { froh: true, arm: 1, dreh: hoch ? 0.15 : 0.5 }); freiEimer(c, -r * (hoch ? 0.05 : 0.45), hoch ? -r * 2.35 : -r * 1.75, r * 0.86, hoch ? Math.PI * 0.94 : -0.95, { t, leer: true, gold: hoch, ohneHenkel: hoch }); }
  if (fertig) [[-1.7, -1.9], [1.65, -2.1], [-1.55, -0.7], [1.75, -0.9], [-0.95, -2.75], [1.0, -2.8]].forEach(([a, b], i) => flocke(c, a * r, b * r + Math.sin(t * 2 + i) * r * 0.1, r * 0.15, t + i, i % 2 ? "#ffe14d" : "#fff"));
  c.restore();
}
function henkelOhren(c, r) { for (const s of [-1, 1]) for (const [w, f] of [[0.33, "#fff"], [0.23, INK], [0.09, "#ffe14d"]]) { c.beginPath(); c.moveTo(s * r * 0.8, -r * 1.62); c.bezierCurveTo(s * r * 1.4, -r * 1.7, s * r * 1.25, -r * 1.0, s * r * 0.67, -r * 1.12); c.lineWidth = r * w; c.strokeStyle = f; c.stroke(); } }

function schalAmBoden(c, r) { for (const [w, f] of [[0.62, '#fff'], [0.4, INK], [0.23, F.schal]]) { c.beginPath(); c.moveTo(-r * 0.7, r * 0.84); c.bezierCurveTo(-r * 1.2, r * 0.55, -r * 1.5, r * 1.05, -r * 1.95, r * 0.78); c.lineWidth = r * w; c.strokeStyle = f; c.stroke(); } for (const q of [1.72, 1.45]) { c.beginPath(); c.moveTo(-r * q, r * 0.72); c.lineTo(-r * (q + 0.02), r * 0.96); c.lineWidth = r * 0.09; c.strokeStyle = F.schalH; c.stroke(); } }
/** Gegentor: schmilzt zur Pfütze, der Eimer plumpst, der Untermieter schaut heraus und schwenkt die Karotte */
export function drawGegentor(ctx, x, y, r, dir, k, t = k * 3) {
  if (k < 0.8) return drawKopf(ctx, x, y, r, { dir, mood: "sad", t, schmelz: Math.max(0, k / 0.8) ** 1.2, nase: 0.42 });
  const c = ctx; c.save(); c.translate(x, y); c.scale(dir, 1);
  c.lineJoin = c.lineCap = "round"; c.save(); c.scale(r, r);
  kopfForm(c, 1, t); c.lineWidth = 0.32; c.strokeStyle = "#fff"; c.stroke(); kopfForm(c, 1, t); c.fillStyle = "#cfe9fd"; c.fill(); c.lineWidth = 0.085; c.strokeStyle = INK; c.stroke();
  oval(c, -0.9, 0.86, 0.35, 0.05); c.fillStyle = "#fff"; c.fill(); kohle(c, 1.15, 0.82, 0.13, 1); kohle(c, 1.5, 0.9, 0.12, 2); c.restore();
  schalAmBoden(c, r); mini(c, r * 0.02, -r * 0.42, r * 0.4, { arm: 0.9, froh: false });
  c.save(); c.translate(r * 0.75, -r * 0.8); c.rotate(-1.15); c.scale(r * 0.62, r * 0.62); c.translate(-0.2, -0.17); for (const p of [0, 1]) karotte(c, { p, lw: 0.13 }, 0); c.restore();
  freiEimer(c, 0, r * 0.72, r * 0.8, -0.04, { t, leer: true });
  c.restore();
}

// ---------- Der Schneeball: der Untermieter rollt sich ein und wird groß ----------
/** stufe 0 klein, 1 mittel, 2 Brocken; a = Rollwinkel */
export function drawSchneeball(c, x, y, r, a, stufe, dir = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(r * dir, r); c.lineJoin = c.lineCap = "round"; const lw = Math.max(4, r * 0.085) / r, B = 14;
  const huckel = q => { c.beginPath(); for (let i = 0; i <= B * 6; i++) { const w = i / (B * 6) * TAU, d = q * (1 + (stufe * 0.018 + 0.008) * Math.sin(w * 9) + stufe * 0.012 * Math.sin(w * 5 + 1)); c.lineTo(Math.cos(w) * d, Math.sin(w) * d); } c.closePath(); };
  if (stufe) { // was unterwegs kleben blieb: Zweig, Grasbüschel, Blatt
    for (const [w, l] of stufe > 1 ? [[2.5, 0.42], [4.4, 0.36]] : [[2.5, 0.3]]) { for (const [b, f] of [[lw * 3.6, "#fff"], [lw * 2, INK], [lw * 0.8, "#b9713f"]]) { c.beginPath(); c.moveTo(Math.cos(w) * 0.9, Math.sin(w) * 0.9); c.lineTo(Math.cos(w) * (1 + l), Math.sin(w) * (1 + l)); c.moveTo(Math.cos(w) * (1 + l * 0.5), Math.sin(w) * (1 + l * 0.5)); c.lineTo(Math.cos(w + 0.2) * (1 + l * 0.8), Math.sin(w + 0.2) * (1 + l * 0.8)); c.lineWidth = b; c.strokeStyle = f; c.stroke(); } }
  }
  huckel(1); c.lineWidth = lw * 3.4; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = F.schnee; c.fill();
  c.save(); huckel(0.98); c.clip(); c.rotate(0); c.save(); c.scale(dir, 1); c.rotate(-a); c.beginPath(); c.rect(-2, -2, 4, 4); c.arc(-0.22, -0.28, 1.08, 0, TAU); c.fillStyle = F.schatten; c.fill("evenodd"); c.restore();
  c.fillStyle = "#58c25a"; if (stufe) for (const [w, d] of [[0.9, 0.78], [3.4, 0.7], [5.4, 0.82]].slice(0, stufe + 1)) { oval(c, Math.cos(w) * d, Math.sin(w) * d, 0.12, 0.055, w); c.fill(); }
  c.restore(); huckel(1); c.lineWidth = lw * 1.1; c.strokeStyle = INK; c.stroke();
  c.scale(dir, 1); c.rotate(-a); c.scale(dir, 1); c.rotate(0.22 * Math.sin(a * 1.0));   // Dreck und Zweige rollen, das Gesicht wippt nur: immer lesbar
  for (const s of [-1, 1]) kohle(c, 0.1 + s * 0.36, -0.16, 0.17, s);
  if (stufe) { c.lineWidth = lw * 1.2; c.strokeStyle = INK; const n = stufe > 1 ? 0.13 : 0.03; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0.1 + s * 0.36 - 0.2, -0.45 + s * n); c.lineTo(0.1 + s * 0.36 + 0.2, -0.45 - s * n); c.stroke(); } }
  c.beginPath(); c.arc(0.1, 0.28, 0.36, 0.06 * Math.PI, 0.94 * Math.PI); c.closePath(); c.fillStyle = "#17306e"; c.fill(); c.lineWidth = lw * 0.8; c.stroke();
  c.beginPath(); c.moveTo(0.05, -0.08); c.lineTo(1.32, 0.12); c.lineTo(0.05, 0.26); c.closePath(); c.fillStyle = F.karotte; c.fill(); c.lineWidth = lw * 0.9; c.stroke();
  c.restore();
}
