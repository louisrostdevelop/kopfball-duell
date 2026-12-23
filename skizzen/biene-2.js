// Entwurf 2: "Königin Turmfrisur". Ihre Haare SIND der Bienenkorb (Beehive-Frisur), im Flugloch wohnt eine kleine Hofbiene,
// die Flügel stehen als Königinnen-Kragen hinter dem Kopf. Reine Canvas-2D-Zeichnung, keine Importe, kein Zufall, keine Uhr.
// drawKopf(ctx, x, y, r, o)  o = { dir: 1|-1, mood: ""|"happy"|"sad"|"angry", blink, t (s), meister: 0..1, tor: 0..1 }
// meister = Phase der Meister-Animation (2,4 s), tor = Phase der Tor-Reaktion (1,6 s); weggelassen = normales Spiel.
const INK = "#0a1230", TAU = Math.PI * 2;
const HAUT = "#ffd23a", HONIG = "#ff9d1c", HONIG_HELL = "#ffc65c", BRAUN = "#5a2a1b", BRAUN_HELL = "#9a5232";
const GOLD = "#ffe14d", GOLD_DUNKEL = "#e79a10", LILA = "#8b3fe0", PINK = "#ff3f8e", WACHS = "#fff4cf";
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const weich = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const buckel = (a, b, v) => (v <= a || v >= b ? 0 : Math.sin((v - a) / (b - a) * Math.PI));

const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const linie = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function wabe(c, x, y, r, a = 0) { c.beginPath(); for (let k = 0; k < 6; k++) { const w = a + k * TAU / 6; c.lineTo(x + Math.cos(w) * r, y + Math.sin(w) * r); } c.closePath(); }

/** Stimmung und Animation in wenige Zahlen übersetzt: daraus zeichnet sich alles andere */
function haltung(o) {
  const t = o.t || 0, m = o.mood || "", M = o.meister, T = o.tor;
  const h = { m, t, neig: 0, hoch: 1, breit: 1, wipp: Math.sin(t * 3) * 0.012, fuehl: 0, krX: 0, krY: 0, krA: 0.1, biene: 0.5, fl: Math.sin(t * 6) * 0.05, dreh: 0, zwinker: false, tuete: 0 };
  if (m === "happy") { h.hoch = 1.09; h.fuehl = 0.3; h.krY = -0.07; h.krA = 0.04; h.biene = 0.75; h.fl += 0.14; }
  if (m === "sad") { h.hoch = 0.86; h.neig = -0.19; h.fuehl = -1; h.krA = -0.42; h.krX = -0.03; h.biene = 0.05; h.fl -= 0.3; }
  if (m === "angry") { h.hoch = 0.95; h.breit = 1.08; h.boese = true; h.neig = 0.07; h.fuehl = -0.35; h.krA = 0.24; h.biene = 0.62; h.fl += 0.1; }
  if (M !== undefined) {   // Verbeugen, Korb springt auf, drei Hofbienen setzen die Krone neu auf, Zwinkern
    const auf = weich(0.2, 0.42, M) * (1 - weich(0.74, 0.88, M)), plumps = buckel(0.86, 1, M);
    h.dreh = 0.3 * buckel(0, 0.26, M) - 0.05 * auf; h.hoch = 1.05 + 0.85 * auf - 0.2 * plumps; h.breit = 1 - 0.05 * auf + 0.06 * plumps;
    h.krY = -0.34 * auf; h.krA = 0.1 + Math.sin(M * 26) * 0.12 * auf; h.fl += 0.32 * auf; h.fuehl = 0.4 * auf; h.biene = 0.8 * weich(0.86, 0.94, M); h.fest = auf; h.glanz = weich(0.84, 0.93, M); h.zwinker = M > 0.88; h.m = M < 0.24 ? "" : "happy";
  }
  if (T !== undefined) {   // Staunen, Schwung nach links und rechts (Schwänzeltanz), Hofbiene bläst Fanfare
    const w = Math.sin(T * TAU * 2.5) * buckel(0.12, 0.8, T);
    h.dreh = w * 0.2; h.neig = -w * 0.3; h.hoch = 1.04 + 0.1 * buckel(0.05, 0.95, T); h.krY = -0.24 * buckel(0.1, 0.7, T); h.krA = 0.1 + w * 0.3;
    h.biene = 0.5 + 0.95 * weich(0.12, 0.34, T) * (1 - weich(0.86, 1, T)); h.tuete = weich(0.3, 0.42, T) * (1 - weich(0.84, 0.94, T)); h.fl += 0.24 * buckel(0, 1, T); h.fuehl = 0.35; h.m = T < 0.1 ? "staunen" : "happy";
  }
  return h;
}

// ---------- Teile (Maße in Kopfradien, Blick immer nach rechts) ----------
/** Flügelkragen: großer Flügel oben, kleiner unten; Adern sind Waben */
function fluegel(c, r, lw, s, h, fein) {
  c.save(); c.translate(s * r * 0.55, r * 0.1); c.rotate(-s * h.fl * 0.8); c.scale(s * (s > 0 ? 0.8 : 0.93), 0.95);
  const unten = () => { c.beginPath(); c.moveTo(0, r * 0.05); c.bezierCurveTo(r * 0.5, -r * 0.05, r * 1.02, r * 0.16, r * 0.98, r * 0.5); c.bezierCurveTo(r * 0.94, r * 0.82, r * 0.35, r * 0.74, 0, r * 0.4); c.closePath(); };
  const oben = () => { c.beginPath(); c.moveTo(0, r * 0.22); c.bezierCurveTo(r * 0.1, -r * 0.42, r * 0.5, -r * 1.12, r * 0.98, -r * 1.06); c.bezierCurveTo(r * 1.5, -r * 0.98, r * 1.36, -r * 0.05, r * 0.78, r * 0.14); c.bezierCurveTo(r * 0.45, r * 0.26, r * 0.2, r * 0.28, 0, r * 0.22); c.closePath(); };
  for (const f of [unten, oben]) { f(); linie(c, lw * 3.3, "#fff"); }
  for (const f of [unten, oben]) {
    f(); const g = c.createLinearGradient(0, r * 0.3, r * 1.1, -r); g.addColorStop(0, "#6fc4f5"); g.addColorStop(0.55, "#b9ecff"); g.addColorStop(1, "#f2fdff"); c.fillStyle = g; c.fill();
    if (fein) {
      c.save(); f(); c.clip(); const q = r * 0.2;
      for (let i = -1; i < 6; i++) for (let j = -6; j < 5; j++) { wabe(c, i * q * 1.5 + r * 0.1, (j + (i & 1) / 2) * q * 1.732, q); linie(c, lw * 0.42, "rgba(46,120,190,.42)"); }
      c.beginPath(); c.moveTo(r * 0.42, -r * 0.62); c.quadraticCurveTo(r * 0.68, -r * 0.94, r * 1.02, -r * 0.93); linie(c, lw * 1.1, "rgba(255,255,255,.95)");
      c.restore();
    }
    f(); linie(c, lw);
  }
  c.restore();
}
/** Fühler: wachsen seitlich aus der Frisur, die Spitzen kringeln sich */
function fuehler(c, r, lw, h, s, fein) {
  const f = h.fuehl, wip = Math.sin(h.t * 4 + s) * 0.04;
  const x0 = s * r * 0.6, y0 = -r * 0.72, x1 = s * r * (1.06 - 0.04 * f), y1 = -r * (1.42 + (f > 0 ? f * 0.3 : f * 0.72) + wip), xk = s * r * (0.72 + (f < 0 ? -f * 0.42 : 0)), yk = -r * (1.42 + (f < 0 ? -f * 0.2 : f * 0.3));
  const weg = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(xk, yk, x1, y1); };
  weg(); linie(c, lw * 4.4, "#fff"); kreis(c, x1, y1, r * 0.135 + lw * 1.7); c.fillStyle = "#fff"; c.fill();
  weg(); linie(c, lw * 1.7);
  kreis(c, x1, y1, r * (fein ? 0.135 : 0.2)); c.fillStyle = PINK; c.fill(); linie(c, lw * 0.9);
  kreis(c, x1 - r * 0.04, y1 - r * 0.045, r * 0.035); c.fillStyle = "#fff"; c.fill();
}
/** Lage der Korbringe von unten nach oben: x, y, halbe Breite, halbe Höhe, Drehung */
function ringe(r, h) {
  const B = [0.93, 0.78, 0.6, 0.41], H = [0.18, 0.175, 0.155, 0.13], out = []; let y = -0.66;
  for (let k = 0; k < 4; k++) {
    const u = k / 3, x = h.neig * u * u * 1.7 + h.wipp * k * 1.5 + 0.02 * k;
    out.push({ x: x * r, y: y * r, w: B[k] * h.breit * r, q: H[k] * r, a: h.neig * u * 1.1 });
    if (k < 3) y -= (H[k] + H[k + 1]) * 0.86 * h.hoch - (k ? 0 : 0.03);
  }
  return out;
}
function ringPfad(c, R) { // Wulst: Enden rund, Mitte leicht nach oben gewölbt
  const { w, q } = R, b = q * 0.3;
  c.beginPath(); c.moveTo(-w + q, -q + b * 0.6); c.quadraticCurveTo(0, -q - b * 0.8, w - q, -q + b * 0.6); c.bezierCurveTo(w + q * 0.32, -q + b * 0.8, w + q * 0.32, q + b * 0.6, w - q, q + b * 0.4);
  c.quadraticCurveTo(0, q - b * 1.1, -w + q, q + b * 0.4); c.bezierCurveTo(-w - q * 0.32, q + b * 0.6, -w - q * 0.32, -q + b * 0.8, -w + q, -q + b * 0.6); c.closePath();
}
const amRing = (c, R, fn) => { c.save(); c.translate(R.x, R.y); c.rotate(R.a); fn(); c.restore(); };
function ringMalen(c, r, lw, R, k, fein) {
  const dunkel = k % 2 === 0;
  amRing(c, R, () => {
    ringPfad(c, R); const g = c.createLinearGradient(0, -R.q, 0, R.q); g.addColorStop(0, dunkel ? BRAUN_HELL : HONIG_HELL); g.addColorStop(0.5, dunkel ? BRAUN : HONIG); g.addColorStop(1, dunkel ? "#3a180f" : "#dc7206"); c.fillStyle = g; c.fill();
    if (fein) { // Strähnen laufen schräg wie geflochtenes Stroh
      c.save(); ringPfad(c, R); c.clip();
      for (let i = -4; i <= 4; i++) { const x = i * R.w * 0.25; c.beginPath(); c.moveTo(x - r * 0.07, R.q * 1.1); c.quadraticCurveTo(x - r * 0.02, -R.q * 0.1, x + r * 0.1, -R.q * 1.3); linie(c, lw * 0.42, dunkel ? "rgba(20,6,10,.5)" : "rgba(150,62,0,.5)"); }
      c.beginPath(); c.moveTo(-R.w * 0.76, -R.q * 0.3); c.quadraticCurveTo(-R.w * 0.45, -R.q * 0.66, -R.w * 0.08, -R.q * 0.74); linie(c, lw * 0.85, dunkel ? "rgba(255,196,150,.8)" : "rgba(255,250,220,.95)");
      c.restore();
    }
    ringPfad(c, R); linie(c, lw * 0.95);
  });
}
function kronePfad(c, r) {
  c.beginPath(); c.moveTo(-r * 0.36, r * 0.02); c.lineTo(-r * 0.47, -r * 0.33); c.lineTo(-r * 0.2, -r * 0.17); c.lineTo(0, -r * 0.5); c.lineTo(r * 0.2, -r * 0.17); c.lineTo(r * 0.47, -r * 0.33); c.lineTo(r * 0.36, r * 0.02);
  c.quadraticCurveTo(0, r * 0.12, -r * 0.36, r * 0.02); c.closePath();
}
function kroneLage(R, r, h) { const s = R[3]; return { x: s.x + (Math.sin(s.a) * 0.13 + h.krX + h.neig * 0.1) * r, y: s.y + (-0.16 + h.krY) * r, a: s.a + h.krA }; }
function krone(c, r, lw, K, weiss) {
  c.save(); c.translate(K.x, K.y); c.rotate(K.a);
  if (weiss) { kronePfad(c, r); linie(c, lw * 3.5, "#fff"); for (const [x, y] of [[-0.47, -0.35], [0, -0.53], [0.47, -0.35]]) { kreis(c, x * r, y * r, r * 0.085 + lw * 1.5); c.fillStyle = "#fff"; c.fill(); } }
  else {
    kronePfad(c, r); const g = c.createLinearGradient(-r * 0.4, -r * 0.3, r * 0.4, r * 0.1); g.addColorStop(0, "#fff6b0"); g.addColorStop(0.45, GOLD); g.addColorStop(1, GOLD_DUNKEL); c.fillStyle = g; c.fill(); linie(c, lw * 0.95);
    for (const [x, y, col] of [[-0.47, -0.35, PINK], [0, -0.53, PINK], [0.47, -0.35, PINK]]) { kreis(c, x * r, y * r, r * 0.08); c.fillStyle = col; c.fill(); linie(c, lw * 0.75); }
    wabe(c, 0, -r * 0.09, r * 0.115, Math.PI / 6); c.fillStyle = LILA; c.fill(); linie(c, lw * 0.65);
    c.beginPath(); c.moveTo(-r * 0.05, -r * 0.13); c.lineTo(r * 0.01, -r * 0.16); linie(c, lw * 0.5, "#fff");
  }
  c.restore();
}
/** Kleine Hofbiene. s = Körperradius; tuete: Fanfare 0..1; frei: ganzer Körper (sonst schaut sie nur heraus) */
export function hofbiene(c, x, y, s, o = {}) {
  const lw = Math.max(1, s * 0.17), t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(o.dir || 1, 1); c.rotate(o.a || 0); c.lineJoin = c.lineCap = "round";
  if (o.frei) {
    for (const [a, w] of [[-0.5, 1], [0.25, 0.85]]) { c.save(); c.translate(-s * 0.2, -s * 0.55); c.rotate(a + Math.sin(t * 9) * 0.16); const f = () => { c.beginPath(); c.ellipse(-s * 0.1, -s * 0.72 * w, s * 0.42 * w, s * 0.78 * w, 0, 0, TAU); }; f(); if (o.rand !== false) linie(c, lw * 3, "#fff"); c.fillStyle = "#dff6ff"; c.fill(); linie(c, lw); c.restore(); }
    const leib = () => { c.beginPath(); c.moveTo(-s * 1.85, s * 0.12); c.quadraticCurveTo(-s * 1.2, -s * 0.8, -s * 0.2, -s * 0.72); c.lineTo(-s * 0.2, s * 0.78); c.quadraticCurveTo(-s * 1.2, s * 0.92, -s * 1.85, s * 0.12); c.closePath(); };
    if (o.rand !== false) { leib(); linie(c, lw * 3, "#fff"); kreis(c, 0, 0, s + lw * 1.1); c.fillStyle = "#fff"; c.fill(); }
    leib(); c.fillStyle = HAUT; c.fill(); c.save(); leib(); c.clip(); c.fillStyle = BRAUN; c.fillRect(-s * 1.02, -s, s * 0.3, s * 2); c.fillRect(-s * 1.55, -s, s * 0.27, s * 2); c.restore(); leib(); linie(c, lw);
  }
  for (const q of [-0.3, 0.42]) { c.beginPath(); c.moveTo(s * q, -s * 0.8); c.quadraticCurveTo(s * q * 1.1, -s * 1.4, s * (q * 1.6 + 0.1), -s * 1.45); linie(c, lw * 0.95); }
  kreis(c, 0, 0, s); c.fillStyle = HAUT; c.fill(); linie(c, lw);
  for (const q of [0.02, 0.58]) { if (o.froh) { c.beginPath(); c.arc(s * q, -s * 0.02, s * 0.17, Math.PI * 1.1, Math.PI * 1.9); linie(c, lw); } else { c.beginPath(); c.ellipse(s * q, -s * 0.1, s * 0.13, s * 0.2, 0, 0, TAU); c.fillStyle = INK; c.fill(); } }
  if (o.boese) { c.beginPath(); c.moveTo(-s * 0.25, -s * 0.5); c.lineTo(s * 0.2, -s * 0.28); c.moveTo(s * 0.85, -s * 0.5); c.lineTo(s * 0.45, -s * 0.28); linie(c, lw); }
  c.fillStyle = "rgba(255,80,110,.6)"; kreis(c, -s * 0.32, s * 0.32, s * 0.17); c.fill();
  if (!(o.tuete > 0)) { c.beginPath(); c.arc(s * 0.3, s * 0.28, s * 0.22, 0.2, Math.PI - 0.2); linie(c, lw * 0.9); }
  else { // Fanfare aus einer Trichterblüte
    const L = s * 2.5 * o.tuete; c.save(); c.translate(s * 0.55, s * 0.4); c.rotate(-0.32);
    const f = () => { c.beginPath(); c.moveTo(0, -s * 0.14); c.lineTo(L * 0.6, -s * 0.2); c.quadraticCurveTo(L * 0.85, -s * 0.32, L, -s * 0.8); c.quadraticCurveTo(L * 1.16, 0, L, s * 0.8); c.quadraticCurveTo(L * 0.85, s * 0.32, L * 0.6, s * 0.2); c.lineTo(0, s * 0.14); c.closePath(); };
    f(); linie(c, lw * 3, "#fff"); f(); c.fillStyle = PINK; c.fill(); linie(c, lw); c.beginPath(); c.ellipse(L, 0, s * 0.17, s * 0.62, 0, 0, TAU); c.fillStyle = WACHS; c.fill(); linie(c, lw * 0.8); c.restore();
  }
  c.restore();
}
function flugloch(c, r, lw, R, h, fein) { // Eingang zwischen dem ersten und zweiten Ring, die Hofbiene schaut heraus
  const x = (R[1].x * 0.7 + R[2].x * 0.3) + r * 0.14, y = R[1].y - r * 0.05, a = R[1].a;
  c.save(); c.translate(x, y); c.rotate(a);
  if (!fein) c.scale(1.15, 1.15);
  const tor = () => { c.beginPath(); c.moveTo(-r * 0.2, r * 0.17); c.lineTo(-r * 0.2, -r * 0.03); c.arc(0, -r * 0.03, r * 0.2, Math.PI, 0); c.lineTo(r * 0.2, r * 0.17); c.closePath(); };
  if (fein) { tor(); linie(c, lw * 2.5); tor(); linie(c, lw * 1.05, GOLD); } tor(); c.fillStyle = "#26070f"; c.fill();
  if (fein && h.biene > 0.02) {
    const raus = clamp(h.biene - 0.75, 0, 1);
    c.save(); if (raus <= 0) { tor(); c.clip(); }
    hofbiene(c, r * (0.02 + raus * 0.34), r * (0.32 - 0.27 * Math.min(1, h.biene * 1.35)), r * (0.16 + raus * 0.14), { t: h.t, boese: h.boese, froh: h.m === "happy", tuete: h.tuete });
    c.restore();
  }
  c.restore();
}
/** Unter 30 px Durchmesser: nur, was man wirklich sieht */
function gesichtKlein(c, r, h, o) {
  const m = h.m, fx = r * 0.16, ey = r * 0.12, w = r * 0.11;
  for (const s of [-1, 1]) {
    const ex = fx + s * r * 0.38;
    if (o.blink || m === "happy") { c.beginPath(); c.arc(ex, ey + (m === "happy" ? r * 0.12 : -r * 0.08), r * 0.22, m === "happy" ? Math.PI : 0, m === "happy" ? TAU : Math.PI); linie(c, w * 1.35); continue; }
    c.beginPath(); c.ellipse(ex, ey, r * 0.27, r * 0.31, 0, 0, TAU); c.fillStyle = "#fff"; c.fill();
    kreis(c, ex + r * 0.07, ey + r * 0.09, r * 0.17); c.fillStyle = INK; c.fill();
    const k = m === "angry" ? 0.17 : m === "sad" ? -0.15 : 0; c.beginPath(); c.moveTo(ex - r * 0.2, ey - r * 0.22 + s * k * r); c.lineTo(ex + r * 0.2, ey - r * 0.22 - s * k * r); linie(c, w * 1.7, m === "angry" ? INK : "#8b3fe0");
  }
  const mx = fx, my = r * 0.62; c.beginPath();
  if (m === "happy") { c.arc(mx, my - r * 0.1, r * 0.27, 0, Math.PI); c.closePath(); c.fillStyle = "#7a1230"; c.fill(); }
  else if (m === "sad") { c.arc(mx, my + r * 0.18, r * 0.2, Math.PI * 1.1, Math.PI * 1.9); linie(c, w * 1.4); }
  else if (m === "angry") { c.moveTo(mx - r * 0.22, my); c.lineTo(mx + r * 0.22, my); linie(c, w * 2); }
  else { c.ellipse(mx + r * 0.04, my, r * 0.2, r * 0.1, -0.15, 0, TAU); c.fillStyle = PINK; c.fill(); }
}
function gesicht(c, r, lw, h, o, fein) {
  if (!fein) return gesichtKlein(c, r, h, o);
  const m = h.m, fx = r * 0.17, ey = r * (fein ? 0.05 : 0.08), gr = fein ? 1 : 1.28;
  // Wabenwangen: je drei Zellen, wie Rouge
  for (const [x, y] of [[-0.4, 0.42], [0.68, 0.4]]) for (const [i, j] of fein ? [[0, 0], [1, 0.5], [0, 1]] : [[0.4, 0.5]]) { const q = r * (fein ? 0.088 : 0.17); wabe(c, x * r + (i * 1.5 - 0.75) * q, y * r + (j - 0.5) * q * 1.732, q * 0.93); c.fillStyle = "#ff7a2f"; c.globalAlpha = m === "angry" ? 0.95 : 0.75; c.fill(); c.globalAlpha = 1; }
  // Augen: groß, lila Lider, Wimpern nach außen; von Natur aus halb geschlossen (erhaben)
  for (const s of [-1, 1]) {
    const ex = fx + s * r * 0.285 * gr, eb = r * 0.215 * gr, eh = r * (m === "staunen" ? 0.31 : 0.265) * gr, zu = o.blink || (h.zwinker && s > 0);
    const wimpern = y => { if (!fein) return; c.beginPath(); for (const [a, b, d] of [[0.72, 1.32, -0.42], [0.92, 1.5, -0.06]]) { c.moveTo(ex + s * eb * a, y + r * (d < -0.2 ? -0.06 : 0)); c.lineTo(ex + s * eb * b, y + r * d * 0.42 - r * 0.02); } linie(c, lw * 0.95); };
    if (zu || (m === "happy" && !h.zwinker)) {
      c.beginPath(); if (m === "happy") c.arc(ex, ey + r * 0.08, eb * 0.92, Math.PI * 1.08, Math.PI * 1.92); else c.arc(ex, ey - r * 0.06, eb * 0.95, Math.PI * 0.12, Math.PI * 0.88);
      linie(c, lw * 1.25); wimpern(ey + (zu && m !== "happy" ? r * 0.02 : 0)); continue;
    }
    wimpern(ey - r * 0.04);
    const auge = () => { c.beginPath(); c.ellipse(ex, ey, eb, eh, 0, 0, TAU); };
    auge(); c.fillStyle = "#fff"; c.fill(); c.save(); auge(); c.clip();
    const bx = ex + r * (m === "sad" ? 0.03 : 0.07), by = ey + r * (m === "sad" ? 0.1 : m === "staunen" ? -0.02 : 0.045);
    kreis(c, bx, by, r * gr * (m === "staunen" ? 0.11 : 0.15)); c.fillStyle = "#6a2fc0"; c.fill(); kreis(c, bx, by, r * (m === "staunen" ? 0.075 : 0.105)); c.fillStyle = INK; c.fill();
    kreis(c, bx - r * 0.05, by - r * 0.055, r * 0.045); c.fillStyle = "#fff"; c.fill();
    const lid = m === "staunen" || m === "happy" ? 0 : m === "angry" ? 0.4 : m === "sad" ? 0.42 : 0.36, k = m === "angry" ? 0.13 : m === "sad" ? -0.12 : -0.02, ly = ey - eh + 2 * eh * lid;
    c.beginPath(); c.moveTo(ex - eb * 1.2, ey - eh * 1.3); c.lineTo(ex + eb * 1.2, ey - eh * 1.3); c.lineTo(ex + eb * 1.2, ly - s * k * r); c.lineTo(ex - eb * 1.2, ly + s * k * r); c.closePath();
    if (lid) { c.fillStyle = "#a45cf0"; c.fill(); linie(c, lw * 1.2); }
    c.restore(); auge(); linie(c, lw * 0.75);
  }
  // Brauen: dünn und hoch, die vordere immer etwas höher (hochnäsig)
  for (const s of [-1, 1]) {
    if (!fein && m !== "angry") break;
    const ex = fx + s * r * 0.285 * gr, y = r * (m === "angry" ? -0.2 : m === "happy" || m === "staunen" ? -0.33 : -0.27) - (s > 0 && !m ? r * 0.055 : 0), k = m === "angry" ? 0.12 : m === "sad" ? -0.11 : -0.01;
    c.beginPath(); c.moveTo(ex - s * r * 0.16, y + r * k); c.quadraticCurveTo(ex + s * r * 0.05, y - r * (m === "angry" ? 0.02 : 0.1), ex + s * r * 0.23, y - r * k + r * 0.02); linie(c, lw * 1.15, BRAUN);
  }
  // Mund: Lippenstift
  const mx = fx + r * 0.02, my = r * 0.52;
  if (m === "happy") {
    const maul = () => { c.beginPath(); c.moveTo(mx - r * 0.27, my - r * 0.06); c.quadraticCurveTo(mx, my + r * 0.03, mx + r * 0.27, my - r * 0.08); c.quadraticCurveTo(mx + r * 0.2, my + r * 0.3, mx, my + r * 0.3); c.quadraticCurveTo(mx - r * 0.2, my + r * 0.29, mx - r * 0.27, my - r * 0.06); c.closePath(); };
    maul(); c.fillStyle = "#7a1230"; c.fill(); c.save(); c.clip(); c.fillStyle = PINK; c.beginPath(); c.ellipse(mx, my + r * 0.29, r * 0.15, r * 0.1, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(mx - r * 0.3, my - r * 0.1, r * 0.6, r * 0.13); c.restore(); maul(); linie(c, lw * 0.95);
  } else if (m === "sad") {
    c.beginPath(); c.moveTo(mx - r * 0.17, my + r * 0.1); c.quadraticCurveTo(mx, my - r * 0.13, mx + r * 0.18, my + r * 0.08); linie(c, lw * 1.9); c.beginPath(); c.moveTo(mx - r * 0.14, my + r * 0.09); c.quadraticCurveTo(mx, my - r * 0.1, mx + r * 0.15, my + r * 0.07); linie(c, lw * 0.6, PINK);
    // Honigträne
    const f = (h.t * 0.45) % 1, ty = r * (0.33 + f * 0.3); c.beginPath(); c.moveTo(-r * 0.2, ty - r * 0.17); c.quadraticCurveTo(-r * 0.33, ty + r * 0.03, -r * 0.2, ty + r * 0.06); c.quadraticCurveTo(-r * 0.07, ty + r * 0.03, -r * 0.2, ty - r * 0.17); c.closePath(); c.fillStyle = "#ffa51f"; c.fill(); linie(c, lw * 0.6); kreis(c, -r * 0.225, ty - r * 0.01, r * 0.022); c.fillStyle = "#fff"; c.fill();
  } else if (m === "angry") {
    c.beginPath(); c.moveTo(mx - r * 0.22, my + r * 0.1); c.quadraticCurveTo(mx, my - r * 0.18, mx + r * 0.24, my + r * 0.05); c.quadraticCurveTo(mx + r * 0.02, my + r * 0.18, mx - r * 0.22, my + r * 0.1); c.closePath(); c.fillStyle = "#fff"; c.fill(); linie(c, lw); c.beginPath(); c.moveTo(mx - r * 0.06, my - r * 0.03); c.lineTo(mx - r * 0.05, my + r * 0.12); c.moveTo(mx + r * 0.08, my - r * 0.03); c.lineTo(mx + r * 0.09, my + r * 0.1); linie(c, lw * 0.45);
  } else if (m === "staunen") { c.beginPath(); c.ellipse(mx, my + r * 0.06, r * 0.1, r * 0.13, 0, 0, TAU); c.fillStyle = "#7a1230"; c.fill(); linie(c, lw * 1.1, PINK); c.beginPath(); c.ellipse(mx, my + r * 0.06, r * 0.13, r * 0.16, 0, 0, TAU); linie(c, lw * 0.5); }
  else { // schiefes Siegerlächeln mit Kussmund
    const L = () => { c.beginPath(); c.moveTo(mx - r * 0.2, my + r * 0.02); c.quadraticCurveTo(mx - r * 0.06, my - r * 0.13, mx + r * 0.02, my - r * 0.05); c.quadraticCurveTo(mx + r * 0.09, my - r * 0.14, mx + r * 0.29, my - r * 0.13); c.quadraticCurveTo(mx + r * 0.16, my + r * 0.24, mx - r * 0.2, my + r * 0.02); c.closePath(); };
    L(); linie(c, lw * 1.5); c.fillStyle = PINK; c.fill(); c.beginPath(); c.moveTo(mx - r * 0.16, my + r * 0.015); c.quadraticCurveTo(mx + r * 0.08, my + r * 0.05, mx + r * 0.25, my - r * 0.1); linie(c, lw * 0.5);
  }
  if (fein && m !== "happy") { kreis(c, mx + r * 0.33, my + r * 0.14, r * 0.032); c.fillStyle = BRAUN; c.fill(); }   // Schönheitsfleck
}

export function drawKopf(ctx, x, y, r, o = {}) {
  const c = ctx, lw = Math.max(1.2, r * 0.085), fein = r >= 15, h = haltung(o);
  c.save(); c.translate(x, y); c.scale((o.dir || 1) < 0 ? -1 : 1, 1); c.rotate(h.dreh); c.lineJoin = c.lineCap = "round";
  const R = ringe(r, h), K = kroneLage(R, r, h);
  fluegel(c, r, lw, 1, h, fein); fluegel(c, r, lw, -1, h, fein);
  for (const s of [-1, 1]) fuehler(c, r, lw, h, s, fein);
  // Sticker-Rand der Frisur, dann Kopf
  for (const q of R) amRing(c, q, () => { ringPfad(c, q); linie(c, lw * 3.3, "#fff"); });
  krone(c, r, lw, K, true);
  kreis(c, 0, 0, r + lw * 1.4); c.fillStyle = "#fff"; c.fill(); kreis(c, 0, 0, r); c.fillStyle = INK; c.fill();
  const g = c.createRadialGradient(-r * 0.35, -r * 0.3, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, "#ffee9a"); g.addColorStop(0.62, HAUT); g.addColorStop(1, "#f0a015"); kreis(c, 0, 0, r - lw); c.fillStyle = g; c.fill();
  gesicht(c, r, lw, h, o, fein);
  // Schmachtlocke unter dem ersten Ring
  if (fein) { c.beginPath(); c.moveTo(-r * 0.88, -r * 0.5); c.bezierCurveTo(-r * 0.98, r * 0.02, -r * 0.92, r * 0.36, -r * 0.7, r * 0.3); c.bezierCurveTo(-r * 0.54, r * 0.24, -r * 0.62, r * 0.06, -r * 0.73, r * 0.13); linie(c, lw * 2.9); c.beginPath(); c.moveTo(-r * 0.88, -r * 0.5); c.bezierCurveTo(-r * 0.98, r * 0.02, -r * 0.92, r * 0.36, -r * 0.7, r * 0.3); c.bezierCurveTo(-r * 0.54, r * 0.24, -r * 0.62, r * 0.06, -r * 0.73, r * 0.13); linie(c, lw * 1.15, "#7a3b24"); }
  if (h.fest > 0.02) lichthof(c, r, R, h.fest);
  krone(c, r, lw, K, false);
  for (let k = 3; k >= 0; k--) ringMalen(c, r, lw, R[k], k, fein);
  flugloch(c, r, lw, R, h, fein);
  if (h.fest > 0.02) hofstaat(c, r, lw, K, h);
  if (h.glanz > 0.02) funkeln(c, r, lw, K, h);
  if (h.tuete > 0.1) noten(c, r, lw, R, h);
  c.restore();
}
/** Aus dem geöffneten Korb leuchtet Honiglicht zwischen den Ringen */
function lichthof(c, r, R, k) { c.save(); c.globalAlpha = k; for (let i = 0; i < 3; i++) { const a = R[i], b = R[i + 1], w = Math.min(a.w, b.w) * 0.86; c.beginPath(); c.rect((a.x + b.x) / 2 - w, b.y, w * 2, a.y - b.y); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, "#ffb31f"); g.addColorStop(0.5, "#fffbe0"); g.addColorStop(1, "#ffb31f"); c.fillStyle = g; c.fill(); linie(c, r * 0.05); } c.restore(); }
function hofstaat(c, r, lw, K, h) { // zwei Bienen halten die Krone
  c.save(); c.globalAlpha = clamp(h.fest * 3, 0, 1);
  const f = 0.6 + 0.4 * h.fest;
  hofbiene(c, K.x - r * 0.74 * f, K.y - r * 0.14, r * 0.17, { t: h.t, frei: true, froh: true, dir: 1, a: -0.15 }); hofbiene(c, K.x + r * 0.74 * f, K.y - r * 0.14, r * 0.17, { t: h.t + 0.2, frei: true, froh: true, dir: -1, a: -0.15 });
  c.restore();
}
function noten(c, r, lw, R, h) { // zwei Töne aus der Fanfare, Notenköpfe sind Waben
  for (const [dx, dy, s, col] of [[1.62, -0.62, 1.2, LILA], [1.5, -1.2, 1, PINK]]) {
    const x = R[1].x + r * dx, y = R[1].y + r * dy + Math.sin(h.t * 5 + dx) * r * 0.05, q = r * 0.115 * s;
    const n = () => { c.beginPath(); c.moveTo(x + q * 0.8, y); c.lineTo(x + q * 0.8, y - q * 3); c.quadraticCurveTo(x + q * 2.2, y - q * 2.6, x + q * 2.1, y - q * 1.4); };
    c.save(); c.globalAlpha = h.tuete; n(); linie(c, lw * 2.6, "#fff"); wabe(c, x, y, q); linie(c, lw * 2.6, "#fff"); n(); linie(c, lw * 0.9); wabe(c, x, y, q); c.fillStyle = col; c.fill(); linie(c, lw * 0.7); c.restore();
  }
}
function funkeln(c, r, lw, K, h) { // die Krone sitzt: Goldsterne und Pollen-Waben springen im Kranz auf
  const g = h.glanz;
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI * (0.02 + k * 0.12), d = r * (0.6 + 0.42 * g + (k % 2) * 0.24), x = K.x + Math.cos(a) * d * 1.25, y = K.y - r * 0.12 + Math.sin(a) * d * 0.9, q = r * (k % 2 ? 0.1 : 0.17) * g;
    const f = () => { if (k % 2) wabe(c, x, y, q, h.t + k); else { c.beginPath(); for (let i = 0; i < 8; i++) { const w = i * TAU / 8 - Math.PI / 2, z = i % 2 ? q * 0.55 : q * 1.35; c.lineTo(x + Math.cos(w) * z, y + Math.sin(w) * z); } c.closePath(); } };
    f(); linie(c, lw * 2.1, "#fff"); f(); c.fillStyle = k % 2 ? PINK : GOLD; c.fill(); linie(c, lw * 0.5);
  }
}
