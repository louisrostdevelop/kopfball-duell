// Bienenkönigin, Entwurf 0: „Der Bienenkorb ist die Frisur“.
// Hochgesteckte Haare als gestreifter Bienenkorb mit Flugloch (darin wohnt eine Arbeiterin, die mitfühlt), Krönchen schief
// obendrauf, die Flügel stehen wie ein Königinnen-Kragen hinter dem Kopf. Reine Canvas-2D-Zeichnung, kein Zufall.
// drawKopf(ctx, x, y, r, o)   o: { dir, mood: ""|happy|sad|angry, blink, t }
// zusätzlich für die Szenen: { look, wink, krone:{dx,dy,rot,weg}, korb (Streckung), fluegel (-1..1), biene (0..1) }
const INK = "#0a1230", TAU = Math.PI * 2, S3 = Math.sqrt(3) / 2;
export const FARBE = { skin: "#ffcb2e", hair: "#5a2f17", gold: "#ffb01f", acc: "#ff3f94", wachs: "#ffd75e", honig: "#f58a07" };
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const line = (c, lw, col = INK) => { c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
/** Sechseck mit flacher Oberkante */
export function hex(c, x, y, r, neu = true) { if (neu) c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; k ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + r, y); } c.closePath(); }
const fuell = (c, col) => { c.fillStyle = col; c.fill(); };

// ---------- kleine Arbeiterin (Szenen, Super, Flugloch) ----------
export function drawArbeiterin(c, x, y, s, o = {}) {
  const t = o.t || 0, dir = o.dir || 1, lw = Math.max(1.4, s * 0.16);
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(dir, 1); c.lineJoin = c.lineCap = "round";
  const f = Math.sin(t * 16) * 0.22;
  for (const [a, l] of [[-0.95 + f, 1.1], [-0.35 + f, 0.95]]) {
    c.save(); c.translate(-s * 0.1, -s * 0.55); c.rotate(a - 0.5);
    c.beginPath(); c.ellipse(0, -s * l * 0.55, s * 0.36, s * l * 0.62, 0, 0, TAU); line(c, lw * 2.6, "#fff"); fuell(c, "#dff4ff"); line(c, lw); c.restore();
  }
  const leib = () => { c.beginPath(); c.ellipse(0, 0, s, s * 0.74, 0, 0, TAU); };
  leib(); line(c, lw * 2.8, "#fff"); fuell(c, "#ffcf33");
  c.save(); leib(); c.clip(); c.fillStyle = FARBE.hair; c.fillRect(-s * 0.72, -s, s * 0.34, s * 2); c.fillRect(-s * 0.12, -s, s * 0.34, s * 2); c.restore();
  leib(); line(c, lw);
  circ(c, s * 0.56, -s * 0.1, s * 0.15); fuell(c, INK); circ(c, s * 0.6, -s * 0.15, s * 0.055); fuell(c, "#fff");
  c.beginPath(); c.arc(s * 0.62, s * 0.16, s * 0.16, 0.2, 2.2); line(c, lw * 0.7);
  c.beginPath(); c.moveTo(s * 0.45, -s * 0.62); c.quadraticCurveTo(s * 0.6, -s * 1.05, s * 0.95, -s * 1.0); line(c, lw * 0.8);
  c.restore();
}

export function drawKrone(c, x, y, r, rot = 0) {
  const lw = Math.max(r < 17 ? 1 : 1.5, r * 0.075);
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = "round";
  const w = r * 0.32, h = r * 0.37;
  const form = () => { c.beginPath(); c.moveTo(-w * 0.86, 0); c.lineTo(-w * 1.22, -h * 0.78); c.lineTo(-w * 0.52, -h * 0.46); c.lineTo(0, -h * 1.12); c.lineTo(w * 0.52, -h * 0.46); c.lineTo(w * 1.22, -h * 0.78); c.lineTo(w * 0.86, 0); c.quadraticCurveTo(0, h * 0.2, -w * 0.86, 0); c.closePath(); };
  const kugeln = [[-w * 1.22, -h * 0.78, 0.075], [0, -h * 1.14, 0.095], [w * 1.22, -h * 0.78, 0.075]];
  form(); line(c, lw * 3, "#fff"); for (const [a, b, q] of kugeln) { circ(c, a, b, r * q); line(c, lw * 3, "#fff"); }
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, "#fff3a6"); g.addColorStop(0.55, "#ffdc3d"); g.addColorStop(1, "#f7a614");
  form(); fuell(c, g); line(c, lw);
  for (const [a, b, q] of kugeln) { circ(c, a, b, r * q); fuell(c, FARBE.acc); line(c, lw * 0.75); }
  if (r >= 17) { hex(c, 0, -h * 0.28, r * 0.095); fuell(c, FARBE.acc); line(c, lw * 0.55); }
  c.restore();
}

// ---------- Flügel als Kragen ----------
function fluegel(c, r, lw, s, heben, t, fein) {
  const f = Math.sin(t * 5 + s) * 0.035;
  c.save(); c.translate(s * r * 0.66, r * 0.42); c.scale(s, 1); c.rotate(-heben * 0.24 + f);
  const unten = () => { c.beginPath(); c.moveTo(0, r * 0.12); c.bezierCurveTo(r * 0.45, -r * 0.2, r * 1.0, -r * 0.12, r * 0.93, r * 0.16); c.bezierCurveTo(r * 0.86, r * 0.46, r * 0.35, r * 0.4, 0, r * 0.12); c.closePath(); };
  const oben = () => { c.beginPath(); c.moveTo(-r * 0.1, r * 0.1); c.bezierCurveTo(r * 0.02, -r * 0.62, r * 0.42, -r * 1.3, r * 0.82, -r * 1.2); c.bezierCurveTo(r * 1.24, -r * 1.06, r * 0.98, -r * 0.2, -r * 0.1, r * 0.1); c.closePath(); };
  for (const form of [unten, oben]) { form(); line(c, lw * 3.8, "#fff"); }
  for (const form of [unten, oben]) {
    const g = c.createLinearGradient(0, r * 0.2, r * 0.8, -r * 1.1); g.addColorStop(0, "#7fd0f5"); g.addColorStop(0.6, "#c9efff"); g.addColorStop(1, "#ffffff");
    form(); fuell(c, g);
    if (fein) {   // Adern bilden Waben
      c.save(); form(); c.clip(); c.beginPath(); const q = r * 0.21;
      for (let i = -1; i < 6; i++) for (let j = -7; j < 4; j++) hex(c, i * q * 1.5, (j + (i & 1) * 0.5) * q * S3 * 2, q, false);
      line(c, lw * 0.42, "rgba(38,120,180,.5)"); c.restore();
    }
    form(); line(c, lw);
  }
  c.restore();
}

// ---------- Kopf ----------
export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, dir = o.dir || 1, mood = o.mood || "", t = o.t || 0, mini = r < 17, lw = Math.max(mini ? 1.15 : 1.8, r * 0.085), fein = r >= 34;
  const heben = o.fluegel ?? (mood === "happy" ? 0.7 : mood === "sad" ? -1.5 : mood === "angry" ? 1.1 : 0);
  const sack = mood === "sad" ? 0.9 : 1, streck = (o.korb ?? 1) * sack, neig = mood === "sad" ? -0.1 : 0;
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = "round";

  for (const s of [-1, 1]) fluegel(c, r, lw, s, heben, t, fein);

  // Fühler (hinter dem Korb): Stimmung ist an ihnen ablesbar
  const wipp = Math.sin(t * 3) * 0.04;
  for (const s of [-1, 1]) {
    const F = mood === "sad" ? [0.86, -1.6, 1.16, -1.0] : mood === "angry" ? [0.95, -1.2, 1.02, -1.66] : mood === "happy" ? [0.6, -1.5, 0.92, -1.8] : [0.6, -1.62, 1.04, -1.5];
    const pfad = () => { c.beginPath(); c.moveTo(s * r * 0.42, -r * 1.05); c.quadraticCurveTo(s * r * F[0], r * F[1], s * r * (F[2] + wipp), r * (F[3] + wipp * s)); };
    const tx = s * r * (F[2] + wipp), ty = r * (F[3] + wipp * s);
    pfad(); line(c, lw * 3.7, "#fff"); circ(c, tx, ty, r * 0.13); line(c, lw * 3, "#fff");
    pfad(); line(c, lw * 1.25); circ(c, tx, ty, r * 0.13); fuell(c, FARBE.acc); line(c, lw * 0.85);
    circ(c, tx - dir * r * 0.04, ty - r * 0.045, r * 0.035); fuell(c, "#fff");
  }

  // Bienenkorb: vier Wülste. Erst weißer Rand für alles, dann Flächen von oben nach unten
  const W3 = [[-1.44, 0.3, 0.15, FARBE.gold], [-1.23, 0.54, 0.18, FARBE.hair], [-0.97, 0.74, 0.21, FARBE.gold], [-0.66, 0.91, 0.24, FARBE.hair]];
  const ww = ([cy, w, h]) => { const yy = r * (-0.5 + (cy + 0.5) * streck), xx = r * neig * (-0.5 - cy) * 1.6; c.beginPath(); if (c.roundRect) c.roundRect(xx - r * w, yy - r * h, r * w * 2, r * h * 2, r * h * 0.98); else c.ellipse(xx, yy, r * w, r * h, 0, 0, TAU); return [xx, yy]; };
  for (const w of W3) { ww(w); line(c, lw * 3.8, "#fff"); }
  circ(c, 0, 0, r + lw * 1.4); fuell(c, "#fff"); circ(c, 0, 0, r); fuell(c, INK);
  for (const w of W3) {
    const [xx, yy] = ww(w), g = c.createLinearGradient(0, yy - r * w[2], 0, yy + r * w[2]), dkl = w[3] === FARBE.hair;
    g.addColorStop(0, dkl ? "#8a5128" : "#ffd65a"); g.addColorStop(0.5, w[3]); g.addColorStop(1, dkl ? "#3a1b0e" : "#e07c06");
    fuell(c, g);
    c.save(); ww(w); c.clip();   // Flechtstriche
    if (fein) for (let k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(xx + (k + 0.35) * r * 0.19, yy - r * w[2]); c.quadraticCurveTo(xx + (k + 0.1) * r * 0.19, yy, xx + (k - 0.35) * r * 0.19, yy + r * w[2]); line(c, lw * 0.4, dkl ? "rgba(20,8,6,.5)" : "rgba(140,64,4,.55)"); }
    c.beginPath(); c.moveTo(xx - dir * r * w[1] * 0.72, yy - r * w[2] * 0.42); c.lineTo(xx - dir * r * w[1] * 0.3, yy - r * w[2] * 0.5); line(c, lw * 0.95, dkl ? "rgba(255,205,150,.6)" : "rgba(255,255,255,.85)");
    c.restore(); ww(w); line(c, lw);
  }

  // Gesicht
  circ(c, 0, 0, r - lw * 0.5);
  c.save(); c.beginPath(); c.moveTo(-r * 1.1, -r * 0.35); c.quadraticCurveTo(-r * 0.75, -r * 0.48, -r * 0.3, -r * 0.56); c.quadraticCurveTo(r * 0.02, -r * 0.64, r * 0.17, -r * 0.4); c.quadraticCurveTo(r * 0.42, -r * 0.68, r * 1.1, -r * 0.35); c.lineTo(r * 1.1, r * 1.1); c.lineTo(-r * 1.1, r * 1.1); c.closePath(); c.clip();
  circ(c, 0, 0, r - lw * 0.5);
  const g = c.createRadialGradient(-dir * r * 0.35, -r * 0.3, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, "#ffec8a"); g.addColorStop(0.65, FARBE.skin); g.addColorStop(1, "#ef9c0c"); fuell(c, g);
  if (fein) { // Wabenmuster an Wange und Kinn, läuft zum Gesicht hin aus
    c.save(); circ(c, 0, 0, r - lw * 0.6); c.clip(); const q = r * 0.17;
    for (const [i, j, a] of [[-6, 1, 0.9], [-6, 0, 0.9], [-5, 1, 0.8], [-5, 2, 0.9], [-4, 3, 0.9], [-5, 0, 0.45], [-4, 2, 0.45], [-3, 2.5, 0.9], [-2, 3, 0.8], [-3, 1.5 + 2, 0.9], [-1, 3, 0.4], [-6, -1, 0.5], [5, 0, 0.7], [5, 1, 0.8], [4, 2, 0.6]]) {
      hex(c, i * q * 1.05 * 1.0, (Math.floor(j) + (Math.abs(i) % 2) * 0.5) * q * S3 * 1.4 + r * 0.05, q * 0.66); c.globalAlpha = a; fuell(c, "#f7a91a"); line(c, lw * 0.3, "#d97a08");
    } c.globalAlpha = 1; c.restore();
  }
  c.restore();
  // Haaransatz
  c.save(); circ(c, 0, 0, r - lw * 0.2); c.clip(); c.beginPath(); c.moveTo(-r * 1.1, -r * 0.35); c.quadraticCurveTo(-r * 0.75, -r * 0.48, -r * 0.3, -r * 0.56); c.quadraticCurveTo(r * 0.02, -r * 0.64, r * 0.17, -r * 0.4); c.quadraticCurveTo(r * 0.42, -r * 0.68, r * 1.1, -r * 0.35); line(c, lw * 0.95); c.restore();
  c.beginPath(); c.arc(0, 0, r - lw * 0.5, -Math.PI * 0.12, Math.PI * 1.12); line(c, lw);

  // Locke an der hinteren Schläfe: macht aus dem Korb eine Frisur
  if (r >= 18) {
    const L = () => { c.beginPath(); c.moveTo(-r * 0.9, -r * 0.42); c.bezierCurveTo(-r * 1.1, -r * 0.1, -r * 1.02, r * 0.24, -r * 0.82, r * 0.2); c.bezierCurveTo(-r * 0.66, r * 0.16, -r * 0.7, -r * 0.03, -r * 0.83, r * 0.01); };
    L(); line(c, r * 0.1 + lw * 1.5); L(); line(c, r * 0.1, "#7a4220");
  }
  gesicht(c, r, lw, dir, mood, o, fein);

  // Flugloch mit Arbeiterin (ganz klein: weggelassen, dort zählen Streifen, Krone und Augen)
  if (!mini) {
  const [lx, ly0] = [r * 0.13 + r * neig * 0.8, r * (-0.5 + (-0.95 + 0.5) * streck)], lr = r * 0.215;
  c.beginPath(); c.arc(lx, ly0, lr, 0, TAU); fuell(c, "#2a1008"); line(c, lw * 0.9);
  const raus = o.biene ?? (mood === "happy" ? 1 : mood === "sad" ? 0.12 : mood === "angry" ? 0.75 : 0.8);
  if (raus > 0) {
    c.save(); c.beginPath(); c.arc(lx, ly0, lr - lw * 0.35, 0, TAU); if (raus >= 0.95) c.rect(lx - lr * 2, ly0 - lr * 3, lr * 4, lr * 3); c.clip();
    const by = ly0 + lr * (1.05 - raus * 1.05), br = lr * 0.86;
    if (mood === "sad") { for (const s of [-1, 1]) { circ(c, lx + s * lr * 0.36, ly0 + lr * 0.1, lr * 0.24); fuell(c, "#fff"); circ(c, lx + s * lr * 0.36, ly0 + lr * 0.2, lr * 0.12); fuell(c, INK); } }
    else {
      circ(c, lx, by, br); fuell(c, "#ffd83f"); line(c, lw * 0.45);
      for (const s of [-1, 1]) {
        if (mood === "happy" && fein) { c.beginPath(); c.arc(lx + s * br * 0.4, by - br * 0.05, br * 0.22, Math.PI, 0); line(c, lw * 0.42); }
        else { circ(c, lx + s * br * 0.4, by - br * 0.12, br * 0.2); fuell(c, INK); }
        if (mood === "angry") { c.beginPath(); c.moveTo(lx + s * br * 0.75, by - br * 0.65); c.lineTo(lx + s * br * 0.15, by - br * 0.32); line(c, lw * 0.45); }
      }
      if (mood === "happy") { c.beginPath(); c.arc(lx, by + br * 0.22, br * 0.32, 0, Math.PI); c.closePath(); fuell(c, "#7a1f2b"); }
      if (!mood && fein) { c.beginPath(); c.arc(lx, by + br * 0.12, br * 0.26, 0.25, Math.PI - 0.25); line(c, lw * 0.35); }
    }
    c.restore();
  }

  }

  // Krönchen
  const K = o.krone || {}; if (!K.weg) {
    const top = r * (-0.5 + (-1.49 + 0.5) * streck);
    const sch = mood === "sad" ? [0.24, 0.1, 0.62] : mood === "angry" ? [0.02, 0, 0.05] : mood === "happy" ? [-0.06, -0.05, -0.2] : [-0.06, 0, -0.17];
    drawKrone(c, r * (sch[0] + (K.dx || 0)), top + r * (sch[1] + (K.dy || 0)), mini ? r * 1.3 : r, sch[2] + (K.rot || 0));
  }
  c.restore();
}

function gesicht(c, r, lw, dir, mood, o, fein) {
  const fx = r * 0.15, ey = -r * 0.02, mini = r < 17, es = r * (mini ? 0.3 : 0.245), gap = r * (mini ? 0.34 : 0.29);
  // Wangen
  c.globalAlpha = 0.55; for (const s of [-1, 1]) { hex(c, fx + s * r * 0.5, r * 0.32, r * 0.125); fuell(c, "#ff6a5c"); } c.globalAlpha = 1;
  for (const s of [-1, 1]) {
    const ex = fx + s * gap, zu = o.blink || mood === "happy" || (o.wink && s > 0);
    if (zu) {
      const lach = mood === "happy" || o.wink;
      c.beginPath(); if (lach) c.arc(ex, ey + es * 0.42, es * 0.8, Math.PI * 1.08, Math.PI * 1.92); else c.arc(ex, ey - es * 0.35, es * 0.8, Math.PI * 0.12, Math.PI * 0.88);
      line(c, lw * 1.05);
      const wy = lach ? ey + es * 0.18 : ey - es * 0.1; c.beginPath(); for (const [a, b] of [[1.18, -0.1], [1.12, 0.28]]) { c.moveTo(ex + s * es * 0.74, wy); c.lineTo(ex + s * es * a, wy + es * (lach ? -b : b) - es * 0.08); } line(c, lw * 0.75);
    } else {
      const form = () => { c.beginPath(); c.ellipse(ex, ey, es * 0.86, es, 0, 0, TAU); };
      form(); fuell(c, "#fff");
      const px = ex + es * (mood === "sad" ? 0.12 : 0.3) * (o.look ?? 1), py = ey + es * (mood === "sad" ? 0.3 : 0.12);
      circ(c, px, py, es * 0.5); fuell(c, INK); circ(c, px - dir * es * 0.16, py - es * 0.18, es * 0.17); fuell(c, "#fff");
      if (mood === "sad") { circ(c, px + dir * es * 0.18, py + es * 0.2, es * 0.1); fuell(c, "#fff"); }
      // Lid: majestätisch halb gesenkt, eines höher als das andere
      const lid = mood === "sad" ? 0.24 : mood === "angry" ? 0.36 : s > 0 ? 0.24 : 0.38, k = mood === "sad" ? -s * 0.26 : mood === "angry" ? s * 0.34 : 0.0;
      c.save(); form(); c.clip(); const ly = ey - es + es * 2 * lid;
      c.beginPath(); c.moveTo(ex - es * 1.2, ey - es * 1.3); c.lineTo(ex + es * 1.2, ey - es * 1.3); c.lineTo(ex + es * 1.2, ly - k * es); c.lineTo(ex - es * 1.2, ly + k * es); c.closePath(); fuell(c, "#c0378f");
      c.beginPath(); c.moveTo(ex - es * 1.2, ly + k * es); c.lineTo(ex + es * 1.2, ly - k * es); line(c, lw * 0.95); c.restore();
      form(); line(c, lw * 0.68);
      // Wimpern außen
      if (!mini) {      c.beginPath(); for (const [a, b, d, e] of [[0.8, -0.38, 1.32, -0.62], [0.62, -0.74, 1.02, -1.08]]) { c.moveTo(ex + s * es * a, ey + es * b); c.lineTo(ex + s * es * d, ey + es * e); } line(c, lw * 0.85); }
    }
    // Brauen: eine hochgezogen
    const hoch = mood === "" ? (s > 0 ? 0.2 : -0.02) : mood === "happy" ? 0.12 : 0, by = ey - es * (1.42 + hoch), ti = mood === "angry" ? 0.36 : mood === "sad" ? -0.34 : 0;
    if (mood === "angry" || mood === "sad" || mood === "" ) {
      const y0 = by + (mood === "angry" ? es * 0.12 : 0);
      c.beginPath(); c.moveTo(ex - es * 0.72, y0 + s * ti * es + (ti ? 0 : es * 0.12)); c.quadraticCurveTo(ex, y0 - es * (ti ? 0 : 0.32), ex + es * 0.72, y0 - s * ti * es + (ti ? 0 : es * 0.12)); line(c, lw * 1.0, "#3a1b0e");
    }
  }
  // Mund
  const mx = fx + r * 0.02, my = r * 0.46;
  c.beginPath();
  if (mood === "happy") {
    c.moveTo(mx - r * 0.3, my - r * 0.1); c.quadraticCurveTo(mx, my - r * 0.02, mx + r * 0.32, my - r * 0.13); c.quadraticCurveTo(mx + r * 0.26, my + r * 0.3, mx, my + r * 0.3); c.quadraticCurveTo(mx - r * 0.24, my + r * 0.28, mx - r * 0.3, my - r * 0.1); c.closePath(); fuell(c, "#7a1636");
    c.save(); c.clip(); c.beginPath(); c.ellipse(mx + r * 0.02, my + r * 0.28, r * 0.17, r * 0.12, 0, 0, TAU); fuell(c, FARBE.acc);
    c.beginPath(); c.moveTo(mx - r * 0.3, my - r * 0.1); c.quadraticCurveTo(mx, my - r * 0.02, mx + r * 0.32, my - r * 0.13); line(c, r * 0.13, "#fff"); c.restore();
    c.beginPath(); c.moveTo(mx - r * 0.3, my - r * 0.1); c.quadraticCurveTo(mx, my - r * 0.02, mx + r * 0.32, my - r * 0.13); c.quadraticCurveTo(mx + r * 0.26, my + r * 0.3, mx, my + r * 0.3); c.quadraticCurveTo(mx - r * 0.24, my + r * 0.28, mx - r * 0.3, my - r * 0.1); c.closePath(); line(c, lw * 0.85);
  } else if (mood === "sad") {
    c.moveTo(mx - r * 0.17, my + r * 0.14); c.quadraticCurveTo(mx - r * 0.07, my - r * 0.06, mx + r * 0.02, my + r * 0.04); c.quadraticCurveTo(mx + r * 0.12, my - r * 0.04, mx + r * 0.19, my + r * 0.13); line(c, lw);
    // Träne aus Honig
    const tx = fx + gap + r * 0.22, ty = r * 0.33; c.beginPath(); c.moveTo(tx, ty - r * 0.17); c.quadraticCurveTo(tx + r * 0.16, ty + r * 0.07, tx, ty + r * 0.11); c.quadraticCurveTo(tx - r * 0.16, ty + r * 0.07, tx, ty - r * 0.17); c.closePath(); fuell(c, FARBE.honig); line(c, lw * 0.55); circ(c, tx - dir * r * 0.03, ty + r * 0.02, r * 0.025); fuell(c, "#fff");
  } else if (mood === "angry") {
    c.moveTo(mx - r * 0.24, my + r * 0.1); c.quadraticCurveTo(mx, my - r * 0.14, mx + r * 0.24, my + r * 0.04); c.quadraticCurveTo(mx + r * 0.24, my + r * 0.2, mx + r * 0.16, my + r * 0.2); c.lineTo(mx - r * 0.16, my + r * 0.22); c.quadraticCurveTo(mx - r * 0.25, my + r * 0.22, mx - r * 0.24, my + r * 0.1); c.closePath(); fuell(c, "#fff"); line(c, lw * 0.85);
    c.beginPath(); c.moveTo(mx - r * 0.08, my + r * 0.0); c.lineTo(mx - r * 0.08, my + r * 0.2); c.moveTo(mx + r * 0.09, my); c.lineTo(mx + r * 0.09, my + r * 0.19); line(c, lw * 0.45);
  } else {
    c.moveTo(mx - r * 0.18, my + r * 0.05); c.quadraticCurveTo(mx + r * 0.06, my + r * 0.17, mx + r * 0.25, my - r * 0.08); line(c, lw * 1.05);
    c.beginPath(); c.moveTo(mx + r * 0.19, my - r * 0.12); c.lineTo(mx + r * 0.3, my - r * 0.05); line(c, lw * 0.75);
  }
  if (fein && mood !== "happy") { hex(c, mx - r * 0.3, my + r * 0.13, r * 0.035); fuell(c, "#3a1b0e"); }   // Schönheitsfleck
}

// ---------- Szenen ----------
const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), eo = k => 1 - (1 - kl(k)) ** 3, back = k => { const q = kl(k) - 1; return 1 + 2.7 * q ** 3 + 1.7 * q * q; };
export function drawWabe(c, x, y, L, o = {}) {   // Wachswabe: großes Sechseck aus sieben Zellen. bau 0..1, riss 0..1
  const bau = o.bau ?? 1, lw = o.lw || L * 0.055;
  c.save(); c.translate(x, y); c.lineJoin = "round"; c.globalAlpha = o.a ?? 1;
  hex(c, 0, 0, L); line(c, lw * 3, "#fff"); fuell(c, "#ffdf73"); line(c, lw);
  const q = L * 0.335, Z = [[0, 0], [0, -1], [1, -0.5], [1, 0.5], [0, 1], [-1, 0.5], [-1, -0.5]];
  Z.forEach(([i, j], n) => {
    const k = kl(bau * 7 - n); hex(c, i * q * 1.5, j * q * S3 * 2, q * 0.86);
    fuell(c, k > 0 ? (n % 3 ? "#ffa81c" : "#f58a07") : "#fff0b8"); line(c, lw * 0.6);
    if (k > 0) { c.beginPath(); c.moveTo(i * q * 1.5 - q * 0.42, j * q * S3 * 2 - q * 0.2); c.lineTo(i * q * 1.5 - q * 0.18, j * q * S3 * 2 - q * 0.52); c.lineCap = "round"; line(c, lw * 0.75, "rgba(255,255,255,.85)"); }
  });
  c.restore();
}

/** Meister-Animation (k 0..1): Der Schwarm baut ihr einen Wabenthron, die Krone wird aufgesetzt */
export function drawMeister(c, x, y, r, k, o = {}) {
  const t = o.t ?? k * 3, dir = o.dir || 1, n = 6;
  c.save(); c.lineJoin = c.lineCap = "round";
  const Z = [[-1, 0.5], [1, 0.5], [-1, -0.5], [1, -0.5], [0, -1], [-1, -1.5], [1, -1.5], [0, -2]], q = r * 0.86;
  if (k > 0.55) { const s = eo((k - 0.55) / 0.3); c.save(); c.translate(x, y - r * 0.5); c.fillStyle = "rgba(255,246,178,.8)"; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-r * 0.16, 0); c.lineTo(-r * 0.42, -r * 2.35 * s); c.lineTo(r * 0.42, -r * 2.35 * s); c.lineTo(r * 0.16, 0); c.fill(); } c.restore(); }
  Z.forEach(([i, j], m) => { const s = back((k - 0.16 - m * 0.04) / 0.14); if (k < 0.16 + m * 0.04 || s <= 0) return; const zx = x + i * q * 1.5 * 0.88, zy = y - r * 0.05 + j * q * S3 * 2 * 0.88; hex(c, zx, zy, q * 0.92 * s); line(c, r * 0.24, "#fff"); });
  Z.forEach(([i, j], m) => { const s = back((k - 0.16 - m * 0.04) / 0.14); if (k < 0.16 + m * 0.04 || s <= 0) return; const zx = x + i * q * 1.5 * 0.88, zy = y - r * 0.05 + j * q * S3 * 2 * 0.88; hex(c, zx, zy, q * 0.95 * s); fuell(c, "#ffd75e"); line(c, r * 0.075); hex(c, zx, zy, q * 0.66 * s); fuell(c, m % 3 ? "#ffa81c" : "#f58a07"); line(c, r * 0.05); c.beginPath(); c.moveTo(zx - q * 0.32 * s, zy - q * 0.14 * s); c.lineTo(zx - q * 0.12 * s, zy - q * 0.42 * s); line(c, r * 0.06, "rgba(255,255,255,.85)"); });
  const drop = eo((k - 0.5) / 0.3), auf = k < 0.8;
  drawKopf(c, x, y - Math.sin(kl(k / 0.2) * Math.PI) * r * 0.2, r, { dir, t, mood: k > 0.8 ? "" : k > 0.3 ? "happy" : "", wink: k > 0.8, krone: auf ? { weg: true } : {}, fluegel: 0.3 + 0.8 * drop, biene: k > 0.12 && k < 0.8 ? 0 : 0.6 });
  if (auf) { const ky = y - r * (2.75 - 0.75 * drop); drawKrone(c, x, ky, r * (1.45 - 0.45 * drop), Math.sin(k * 14) * 0.12);
    for (const s of [-1, 1]) drawArbeiterin(c, x + s * r * (0.95 - 0.1 * drop), ky - r * 0.25, r * 0.25, { t, dir: -s, rot: 0 }); }
  if (k > 0.08) for (let i = 0; i < n - 2; i++) { const a = k * 5 + i * TAU / (n - 2), d = r * (0.6 + 1.2 * eo(k / 0.35)); const px = x + Math.cos(a) * d * 1.05, py = y + r * 0.25 + Math.sin(a) * d * 0.5; if (py > y || Math.abs(px - x) > r * 1.3) drawArbeiterin(c, px, py, r * 0.22, { t: t + i, dir: Math.sin(a) > 0 ? -1 : 1 }); }
  c.restore();
}

/** Tor-Reaktion (k 0..1): Sie lacht, der Korb schnellt hoch, das Krönchen fliegt weg, die Arbeiterin fängt es und setzt es wieder auf, danach schaut sie, als wäre nichts gewesen */
export function drawTor(c, x, y, r, k, o = {}) {
  const dir = o.dir || 1, t = o.t ?? k * 3, sprung = Math.abs(Math.sin(kl(k / 0.62) * Math.PI)) * r * 0.62 * (k < 0.62 ? 1 : 0);
  const korb = k < 0.12 ? 1 - k * 1.8 : k < 0.62 ? 1 + 0.16 * Math.sin((k - 0.12) * 9) : 1;
  const flug = kl((k - 0.12) / 0.6), hoch = Math.sin(flug * Math.PI), weg = k > 0.12 && k < 0.86, yy = y - sprung;
  drawKopf(c, x, yy, r * (1 + 0.04 * hoch), { dir, t, mood: k > 0.92 ? "" : "happy", korb, fluegel: 0.2 + 1.2 * hoch, biene: weg ? 0 : 1, krone: { weg } });
  if (weg) {
    const kx = x + dir * r * (0.95 * hoch), ky = yy - r * (1.5 + 0.55 * hoch);
    drawKrone(c, kx, ky, r, flug < 0.5 ? dir * flug * 3.2 : dir * 0.25);
    if (flug > 0.3) drawArbeiterin(c, kx, ky - r * 0.74, r * 0.27, { t, dir: flug < 0.7 ? dir : -dir, rot: -0.1 });
  }
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.08 + i * 0.14), d = r * (1.5 + 1.0 * eo(flug)), s = r * 0.15 * (1 - Math.max(0, flug - 0.55) * 1.6); if (k < 0.12 || s <= r * 0.05) continue; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.95 + flug * flug * r * 0.7; hex(c, px, py, s); c.lineJoin = "round"; line(c, r * 0.13, "#fff"); fuell(c, i % 3 ? "#ffb01f" : FARBE.acc); line(c, r * 0.05); }
}
