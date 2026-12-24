// Herr Tropf: Schneekopf mit blauem Emaille-Eimer, durch dessen Loch ein kleiner Untermieter schaut. Gezeichnet in
// Kopfradien (Mitte 0, 0, vorne = +x). Bei einem Tor fliegt der Hut samt Untermieter hoch und landet über den Augen, bei einem
// Gegentor schmilzt er zur Pfütze, und der Kleine winkt aus dem Eimer mit der Karotte.
import { G, INK, TAU, TEAMFARBE, blit, clamp, drawHead, layer, mix, smooth, starPath, stuecke } from "../../zeichnen.js";

const F = { schnee: "#f7fbff", schatten: "#c4d9f2", tief: "#9dbce6", blau: "#2f6fe0", dunkel: "#1c479f", hell: "#77a8ff", weiss: "#ffffff", karotte: "#ff8a1f", karotteD: "#df5a0c", karotteH: "#ffc27a", schal: "#e23b3b", schalD: "#a81f36", creme: "#fff0cf", kohle: "#1a2036", holz: "#b06b3a", blatt: "#5fcf5a", loch: "#10193f" };
const PI = Math.PI, sin = Math.sin, cos = Math.cos;

// ---------- Bausteine ----------
// Jedes Teil kommt in zwei Durchgängen: S.p 0 = weißer Sticker-Rand, S.p 1 = Farbe mit Kontur
const oval = (c, x, y, a, b = a, w = 0) => { c.beginPath(); c.ellipse(x, y, a, b, w, 0, TAU); };
const malen = (c, col) => { c.fillStyle = col; c.fill(); };
const zieh = (c, w, col) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
function teil(c, S, bau, col, innen) {
  bau();
  if (!S.p) { zieh(c, S.lw * 3.8, "#fff"); return; }
  malen(c, col);
  if (innen) { c.save(); c.clip(); innen(); c.restore(); bau(); }
  zieh(c, S.lw, INK);
}
function draht(c, S, bau, w, col) {
  bau(); if (!S.p) { zieh(c, w + S.lw * 4.4, "#fff"); return; }
  zieh(c, w + S.lw * 1.7, INK); zieh(c, w, col);
}
const beide = (c, lw, fn) => { for (const p of [0, 1]) fn({ p, lw }); };
/** Zwischenbild in Kopfradien: im Spiel aus dem Speicher (R = 54, in anderthalbfacher Auflösung), in Menüs direkt */
function ruhig(c, S, name, [x0, y0, x1, y1], fn, k = 1.5) {
  if (!S.spiel) { fn(c); return; }
  const R = 54; c.save(); c.scale(1 / R, 1 / R); blit(c, layer(`schneemann-${name}`, x0 * R, y0 * R, x1 * R, y1 * R, q => { q.scale(R, R); fn(q); }, k)); c.restore();
}

// ---------- Eimer ----------
const LOCH = [0.14, -0.6];
const LOCHRAND = [1.22, 0.92, 1.14, 0.88, 1.26, 0.92, 1.1, 0.9, 1.24, 0.9, 1.12, 0.9, 1.24, 0.92, 1.1, 0.9];
const eimerForm = c => { c.beginPath(); c.moveTo(-0.85, -0.04); c.lineTo(-0.6, -1.08); c.quadraticCurveTo(0, -1.25, 0.6, -1.08); c.lineTo(0.66, -0.78); c.quadraticCurveTo(0.655, -0.66, 0.72, -0.55); c.lineTo(0.85, -0.04); c.quadraticCurveTo(0, 0.25, -0.85, -0.04); c.closePath(); };
const randForm = c => { c.beginPath(); c.moveTo(-0.93, -0.15); c.quadraticCurveTo(0, 0.14, 0.93, -0.15); c.quadraticCurveTo(1.03, -0.05, 0.95, 0.06); c.quadraticCurveTo(0, 0.38, -0.95, 0.06); c.quadraticCurveTo(-1.03, -0.05, -0.93, -0.15); c.closePath(); };
/** Körper des Eimers mit der Öffnung nach unten, Ursprung in der Mitte des Rands. o: { gross: Loch, team: Farbe des Rands, klein } */
function eimerBlech(c, S, o) {
  teil(c, S, () => eimerForm(c), F.blau, () => {
    c.beginPath(); c.moveTo(0.42, -1.4); c.quadraticCurveTo(0.62, -0.6, 0.6, 0.4); c.lineTo(1.2, 0.4); c.lineTo(1.2, -1.4); c.closePath(); malen(c, F.dunkel);
    c.beginPath(); c.moveTo(-0.47, -0.98); c.lineTo(-0.66, -0.2); zieh(c, 0.12, F.hell); c.beginPath(); c.moveTo(-0.33, -1.0); c.lineTo(-0.35, -0.9); zieh(c, 0.08, "#dbe8ff");
    if (o.klein) return;
    for (const y of [-0.98, -0.27]) { c.beginPath(); c.moveTo(-0.9, y + 0.04); c.quadraticCurveTo(0, y - 0.13 + (y > -0.5 ? 0.32 : 0), 0.9, y + 0.04); zieh(c, S.lw * 0.75, F.dunkel); }   // Rillen
    for (const [x, y, a] of [[-0.42, -0.5, 0.05], [0.54, -0.92, 0.042], [0.64, -0.3, 0.045]]) { oval(c, x, y, a); malen(c, "#eaf2ff"); }   // Emaille-Sprenkel
    c.beginPath(); for (const [x, y] of [[-0.58, -0.17], [-0.46, -0.22], [-0.36, -0.15], [-0.38, -0.04], [-0.52, -0.02]]) c.lineTo(x, y); c.closePath(); malen(c, "#3a4562"); zieh(c, 0.035, "#cfe0ff");   // abgeplatzte Stelle
  });
  teil(c, S, () => randForm(c), o.team || F.weiss, () => {
    c.beginPath(); if (o.team) { c.moveTo(-0.8, -0.03); c.quadraticCurveTo(0, 0.2, 0.55, 0.02); zieh(c, 0.055, "#fff"); } else { c.moveTo(-1, 0.13); c.quadraticCurveTo(0, 0.44, 1, 0.13); zieh(c, 0.15, F.schatten); }
  });
  if (!S.p) return;
  const g = o.gross || 1, loch = q => { c.beginPath(); LOCHRAND.forEach((v, i) => { const a = i / LOCHRAND.length * TAU + 0.2; c.lineTo(LOCH[0] + cos(a) * 0.41 * g * v * q, LOCH[1] + sin(a) * 0.35 * g * v * q); }); c.closePath(); };
  if (o.klein) { oval(c, LOCH[0], LOCH[1], 0.4, 0.3); malen(c, F.loch); return; }
  loch(1.08); malen(c, F.hell); zieh(c, S.lw * 0.7, INK); loch(0.9); malen(c, F.loch);
}
/** Henkel: hängt hinten herunter und schwingt um w nach */
function henkel(c, S, w) {
  c.save(); c.translate(-0.85, -0.06); c.rotate(w);
  draht(c, S, () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-0.36, -0.2, -0.62, 0.12, -0.42, 0.52); }, 0.045, "#e4ecf8");
  draht(c, S, () => { c.beginPath(); c.moveTo(-0.52, 0.18); c.lineTo(-0.45, 0.46); }, 0.12, F.creme);
  if (S.p) { oval(c, 0, 0, 0.07); malen(c, "#e4ecf8"); zieh(c, S.lw * 0.6, INK); }
  c.restore();
}
/** Augen des Kleinen im dunklen Loch. o: { blick: [x, y], mood, blink, klein } */
function bewohner(c, S, o) {
  const [x0, y0] = LOCH, zu = o.blink, lw = S.lw;
  c.lineCap = "round";
  if (o.klein) { for (const s of [-1, 1]) { const x = x0 + s * 0.17; if (o.mood === "angry") { c.beginPath(); c.moveTo(x + s * 0.13, y0 - 0.15); c.lineTo(x - s * 0.1, y0); c.lineTo(x + s * 0.13, y0 + 0.15); zieh(c, 0.09, "#cfe0ff"); } else { oval(c, x, y0, 0.13, 0.17); malen(c, "#cfe0ff"); oval(c, x + o.blick[0] * 0.04, y0 + o.blick[1] * 0.07, 0.075); malen(c, INK); } } return; }
  for (const s of [-1, 1]) {
    const x = x0 + 0.01 + s * 0.155, y = y0 - 0.02;
    if (o.mood === "angry") { c.beginPath(); c.moveTo(x + s * 0.1, y - 0.12); c.lineTo(x - s * 0.09, y); c.lineTo(x + s * 0.1, y + 0.12); zieh(c, 0.075, "#fff"); continue; }
    if (zu) { c.beginPath(); c.moveTo(x - 0.11, y + 0.02); c.lineTo(x + 0.11, y + 0.02); zieh(c, 0.06, "#fff"); continue; }
    oval(c, x, y, 0.138, 0.165); malen(c, "#fff");
    oval(c, x + o.blick[0] * 0.06, y + o.blick[1] * 0.075, 0.078); malen(c, INK); oval(c, x + o.blick[0] * 0.06 - 0.025, y + o.blick[1] * 0.075 - 0.03, 0.026); malen(c, "#fff");
  }
  c.beginPath(); c.moveTo(x0 - 0.06, y0 + 0.09); c.lineTo(x0 + 0.2, y0 + 0.17); c.lineTo(x0 - 0.05, y0 + 0.24); c.closePath(); malen(c, F.karotte); zieh(c, lw * 0.45, INK);
}
/** Körper und Gesicht des Kleinen */
function rumpf(c, S, o) {
  draht(c, S, () => { c.beginPath(); c.moveTo(0, -0.9); c.quadraticCurveTo(0, -1.25, 0.14, -1.42); }, 0.12, F.holz);
  teil(c, S, () => oval(c, 0.42, -1.5, 0.32, 0.17, -0.45), F.blatt);
  teil(c, S, () => oval(c, 0, 0, 1), F.schnee, () => { c.beginPath(); c.rect(-2, -2, 4, 4); c.arc(-0.25, -0.3, 1.15, 0, TAU); c.fillStyle = F.schatten; c.fill("evenodd"); });
  if (!S.p) return;
  const lw = S.lw, m = o.mund || "froh";
  for (const s of [-1, 1]) {
    const ax = 0.12 + s * 0.4;
    if (o.dreh !== undefined) { oval(c, ax, -0.2, 0.3); malen(c, "#fff"); zieh(c, lw * 0.5, INK); c.beginPath(); for (let k = 0; k <= 12; k++) { const a = o.dreh * s + k * 0.8, q = 0.03 + k * 0.018; c.lineTo(ax + cos(a) * q, -0.2 + sin(a) * q); } zieh(c, 0.075, INK); }
    else if (m === "froh") { c.beginPath(); c.arc(ax, -0.1, 0.2, PI * 1.05, PI * 1.95); zieh(c, lw, INK); }
    else if (m === "oh") { oval(c, ax, -0.24, 0.3, 0.36); malen(c, "#fff"); zieh(c, lw * 0.6, INK); oval(c, ax + (o.blick || 0) * 0.13, -0.22, 0.12); malen(c, INK); }
    else { oval(c, ax, -0.18, 0.17, 0.2); malen(c, F.kohle); oval(c, ax + 0.05, -0.25, 0.06); malen(c, "#fff"); }
  }
  if (m === "oh") oval(c, 0.12, 0.56, 0.18, 0.24); else if (m === "froh") { c.beginPath(); c.arc(0.12, 0.3, 0.4, 0.06 * PI, 0.94 * PI); c.closePath(); } else { c.beginPath(); c.arc(0.12, 0.72, 0.24, 1.15 * PI, 1.85 * PI); }
  if (m !== "ernst") malen(c, "#17306e"); zieh(c, lw * 0.7, INK);
  if (o.klein) return;
  c.beginPath(); c.moveTo(0.06, -0.06); c.lineTo(1.02, 0.13); c.lineTo(0.06, 0.28); c.closePath(); malen(c, F.karotte); zieh(c, lw * 0.75, INK);
}
/** Der Kleine ganz (Radius r): Schneekugel mit Zweig-Armen und Blatt. o: { arm: 0 unten .. 1 hoch, arm2, mund: froh|oh|ernst, blick, dreh, w, lw, halt(c): etwas in der vorderen Hand, nur: 0 Rand oder 1 Farbe allein, klein, bild: Name des Zwischenbilds } */
function kleiner(c, x, y, r, o = {}) {
  c.save(); c.translate(x, y); c.scale(r, r); c.rotate(o.w || 0);
  const a1 = o.arm ?? 1, a2 = o.arm2 ?? a1;
  beide(c, o.lw / r, S => {
    if (o.nur !== undefined && o.nur !== S.p) return;
    for (const [s, arm] of [[-1, a2], [1, a1]]) {
      const ex = s * 1.75, ey = mix(0.55, -1.05, arm);
      draht(c, S, () => { c.beginPath(); c.moveTo(s * 0.8, 0.1); c.lineTo(ex, ey); if (!o.klein) { c.moveTo(s * 1.4, mix(0.4, -0.63, arm)); c.lineTo(s * 1.9, mix(0.4, -0.5, arm)); } }, 0.12, F.holz);
      if (s > 0 && o.halt) { c.save(); c.translate(ex, ey); o.halt(c, S); c.restore(); }
    }
    ruhig(c, { spiel: o.bild && o.dreh === undefined }, `klein-${o.bild}-${S.p}${o.mund || "froh"}`, [-1.4, -2, 1.5, 1.4], q => rumpf(q, S, o), 0.7);
  });
  c.restore();
}

// ---------- Karotte, Schal, Kohle ----------
/** Karotte vom Ansatz (0, 0) nach +x, 1,16 lang; schlapp biegt sie nach unten */
function karotte(c, S, schlapp = 0, klein = false) {
  const N = 7, L = 1.18, P = [];
  let x = 0, y = 0, a = 0; for (let i = 0; i <= N; i++) { P.push([x, y, a, 0.19 * (1 - i / N) ** 0.72 + 0.03]); a += schlapp / N * (0.6 + i * 0.35); x += cos(a) * L / N; y += sin(a) * L / N; }
  const bau = () => { c.beginPath(); c.moveTo(P[0][0], P[0][1] - P[0][3]); for (let i = 1; i <= N; i++) { const [u, v, w, d] = P[i]; c.lineTo(u + sin(w) * d, v - cos(w) * d); } const [ex, ey, ew, ed] = P[N]; c.arc(ex, ey, ed, ew - PI / 2, ew + PI / 2); for (let i = N - 1; i > 0; i--) { const [u, v, w, d] = P[i]; c.lineTo(u - sin(w) * d, v + cos(w) * d); } c.lineTo(0, P[0][3]); c.quadraticCurveTo(-0.16, 0, 0, -P[0][3]); c.closePath(); };
  teil(c, S, bau, F.karotte, () => {
    if (klein) return;
    c.beginPath(); P.forEach(([u, v, w, d]) => c.lineTo(u - sin(w) * d, v + cos(w) * d)); zieh(c, 0.16, F.karotteD);
    c.beginPath(); P.slice(0, 6).forEach(([u, v, w, d]) => c.lineTo(u + sin(w) * d * 0.55 + 0.03, v - cos(w) * d * 0.55)); zieh(c, 0.055, F.karotteH);
    c.beginPath(); for (const [i, s] of [[2, 1], [3, -1], [5, 1]]) { const [u, v, w, d] = P[i]; c.moveTo(u + sin(w) * d * s, v - cos(w) * d * s); c.lineTo(u + 0.02 + sin(w) * d * s * 0.25, v - cos(w) * d * s * 0.25); } zieh(c, S.lw * 0.65, INK);
  });
}
/** Schalende hinter dem Kopf: weht mit dem Tempo (wind 0..1) und dem Steigen (hoch -1..1) */
function schalEnde(c, S, o) {
  const p = [0, 1, 2, 3, 4].map(i => [-0.66 - i * (0.23 + 0.05 * o.wind), 0.8 + i * (0.09 - 0.1 * o.wind) * (1 + (o.schlaff || 0)) + sin(o.t * (4 + 5 * o.wind) - i * 1.25) * 0.035 * i + o.hoch * 0.1 * i, 0.14 + i * 0.022]);
  const bau = () => {
    c.beginPath(); c.moveTo(p[0][0], p[0][1] - p[0][2]); for (const i of [1, 2, 3]) c.quadraticCurveTo(p[i][0], p[i][1] - p[i][2], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] - p[i][2] + p[i + 1][1] - p[i + 1][2]) / 2); c.lineTo(p[4][0], p[4][1] - p[4][2]);
    const [x, y, w] = p[4]; for (const k of [-0.33, 0.33]) { c.lineTo(x - 0.13, y + w * (k - 0.3)); c.lineTo(x - 0.03, y + w * k); } c.lineTo(x - 0.13, y + w * 0.75); c.lineTo(x, y + w);
    for (const i of [3, 2, 1]) c.quadraticCurveTo(p[i][0], p[i][1] + p[i][2], (p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i][2] + p[i - 1][1] + p[i - 1][2]) / 2); c.lineTo(p[0][0], p[0][1] + p[0][2]); c.closePath();
  };
  teil(c, S, bau, F.schal, () => { c.beginPath(); for (const i of [2, 4]) { const [x, y] = p[i], k = i > 3 ? 0.08 : 0; c.moveTo(x + k, y - 0.4); c.lineTo(x + k, y + 0.4); } zieh(c, 0.1, F.creme); c.beginPath(); p.forEach(([x, y, w]) => c.lineTo(x, y + w)); zieh(c, 0.09, F.schalD); });
}
const schalForm = c => { c.beginPath(); c.moveTo(-0.92, 0.5); c.bezierCurveTo(-0.6, 0.94, 0.56, 0.98, 0.93, 0.46); c.quadraticCurveTo(1.09, 0.52, 1.03, 0.66); c.bezierCurveTo(0.62, 1.29, -0.62, 1.27, -1.01, 0.7); c.quadraticCurveTo(-1.07, 0.55, -0.92, 0.5); c.closePath(); };
function schalBand(c, S) {
  teil(c, S, () => schalForm(c), F.schal, () => {
    c.beginPath(); c.moveTo(-1.15, 0.76); c.bezierCurveTo(-0.62, 1.34, 0.62, 1.36, 1.15, 0.7); zieh(c, 0.14, F.schalD);
    c.beginPath(); for (const x of [-0.32, 0.12, 0.56]) { c.moveTo(x, 0.6); c.lineTo(x * 1.14, 1.3); } zieh(c, 0.1, F.creme);
  });
  teil(c, S, () => oval(c, -0.72, 0.8, 0.2, 0.17, 0.6), F.schal); if (S.p) { oval(c, -0.77, 0.74, 0.07, 0.04, 0.6); malen(c, "rgba(255,255,255,.6)"); }
}
/** Kohlestück mit wenigen Kanten */
function kohle(c, x, y, r, w = 0) { c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + w, q = r * (i % 2 ? 0.94 : 1.08); c.lineTo(x + cos(a) * q, y + sin(a) * q * 1.08); } c.closePath(); malen(c, F.kohle); zieh(c, r * 0.22, INK); }
function tropfen(c, x, y, r, lw, col = "#7cc4ff") { c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x + r * 1.25, y - r * 0.2, x + r, y + r * 0.2); c.arc(x, y + r * 0.1, r, 0, PI); c.quadraticCurveTo(x - r * 1.25, y - r * 0.2, x, y - r * 2); c.closePath(); malen(c, col); zieh(c, lw * 0.6, INK); }
function dampf(c, x, y, r, lw) { const b = () => { c.beginPath(); c.arc(x - r * 0.75, y, r * 0.65, PI * 0.5, PI * 1.5); c.arc(x, y - r * 0.5, r * 0.8, PI, TAU); c.arc(x + r * 0.8, y, r * 0.6, PI * 1.5, PI * 0.5); c.closePath(); }; b(); zieh(c, lw * 2.6, "#fff"); b(); malen(c, "#fff"); zieh(c, lw * 0.7, INK); }

// ---------- Haltung ----------
// feld() läuft vor den Köpfen und kennt den Spieler (Tempo, Tor, Eimer unterwegs); der Kopf holt sich die Notiz im selben
// Bild am genau gleichen Ort ab. Ohne Notiz (Menüs, Einblendungen) steht er einfach da
const NOTIZ = [null, null];
let H = null;   // Haltung zwischen back und front desselben Kopfs
const flugbahn = (a, b, k, hoch, seit = 0) => ({ x: mix(a.x, b.x, k) + seit * 4 * k * (1 - k), y: mix(a.y, b.y, k) - hoch * 4 * k * (1 - k), w: mix(a.w, b.w, k), q: mix(a.q ?? 1, b.q ?? 1, k) });
const STIMMUNG = {
  "": { e: { x: -0.08, y: -0.6, w: -0.17 }, k: 0 }, happy: { e: { x: -0.1, y: -0.66, w: -0.27 }, k: -0.14 },
  sad: { e: { x: -0.3, y: -0.5, w: -0.46 }, k: 0.22 }, angry: { e: { x: 0.02, y: -0.47, w: 0.05 }, k: -0.02 }, sorge: { e: { x: -0.08, y: -0.6, w: -0.17 }, k: 0.06 },
};
/** o wie in drawHead, dazu für Szenen: kahl (ohne Eimer), szene (Teile aus Zwischenbildern) */
function haltung(x, y, r, dir, lw, o) {
  const i = NOTIZ.findIndex(q => q && q.x === x && q.y === y), n = i < 0 ? null : NOTIZ[i], t = o.t || 0; if (n) NOTIZ[i] = null;
  let mood = o.mood || (o.effort ? "angry" : "");
  const weg = o.kahl ? 1 : n ? n.weg : 0, look = o.look ?? (dir > 0 ? 0 : PI), blick = [cos(look) * dir, sin(look)];
  const wind = n ? clamp(n.vx * dir / 480, -0.6, 1) : 0, fall = n && !n.boden ? clamp(n.vy / 1100, -1, 1) : 0, land = n ? n.land : 0;
  const h = { t, blick, blink: o.blink, lw: lw / r, klein: r < 23, spiel: (!!n || !!o.szene) && r > 30, weg, wind, fall, m: 0, hub: 0, quer: 1, hoch: 1, raus: 0, winkt: 0, tor: -1, gegen: -1, calm: n && n.calm };
  if (n && n.k >= 0 && n.mood === "happy") h.tor = n.calm ? (n.k < 1.25 ? 0.9 : 3) : n.k;
  if (n && n.k >= 0 && n.mood === "sad") h.gegen = n.calm ? (n.k < 2.7 ? 1.2 : 3) : n.k;
  if (h.tor >= 0) mood = "happy"; else if (h.gegen >= 0) mood = "sad"; else if (weg > 0.4 && mood !== "happy") mood = "sorge";
  h.mood = mood; const M = STIMMUNG[mood] || STIMMUNG[""];
  // Eimer sitzt lose: er lehnt sich beim Laufen zurück, hebt beim Fallen ab und klappert bei der Landung
  h.eimer = { x: M.e.x - wind * 0.05, y: M.e.y - Math.max(0, fall) * 0.17 - land * 0.4 + sin(t * 2.2) * 0.008, w: M.e.w - wind * 0.09 + sin(t * 2.6) * 0.018 + (land ? sin(land * 40) * 0.08 : 0), q: 1 };
  h.karotte = { x: 0.45, y: 0.21, w: M.k + sin(t * 4.2) * 0.03 + fall * 0.14, q: 1 };
  if (mood === "angry") Object.assign(h.karotte, { x: 0.5, y: 0.29, q: 1.12 });
  h.henkel = sin(t * 3.1) * 0.1 - wind * 0.35 - fall * 0.7; h.schlapp = mood === "sad" ? 1.25 : 0; h.raus = mood === "happy" ? 1 : 0;
  // Schrägstreifen beim Super: nur ein Streifen des Kopfs ist zu sehen (die Fläche liegt schräg). Kleiner, damit der Eimer hineinpasst
  h.streifen = !n && !o.szene && mood === "angry" && r > 30;
  if (weg > 0 && h.tor < 0 && h.gegen < 0) { if (weg > 0.98) h.eimer = null; else { h.eimer.y -= weg * 2.6; h.eimer.w += weg * 2.2; } }
  if (h.tor >= 0) torHaltung(h, h.tor, weg); if (h.gegen >= 0) schmelze(h, h.gegen);
  return h;
}
/** Tor: Jubelsprung, der Hut fliegt samt Untermieter hoch, dreht sich einmal und landet über den Augen; der Kleine zieht ihn
 *  wieder hoch. weg: der Eimer liegt gerade im Tor (feld), dann springt er mit Glatze */
function torHaltung(h, k, weg) {
  if (weg) h.eimer = null;
  if (k >= 1.42) return;
  const u = clamp((k - 0.12) / 0.46, 0, 1), z = clamp((k - 1.08) / 0.2, 0, 1);
  if (k < 0.12) { const q = sin(k / 0.12 * PI / 2) * 0.2; h.hoch = 1 - q; h.quer = 1 + q * 0.7; if (h.eimer) h.eimer.y += q * 0.5; return; }
  h.hub = sin(u * PI) * 0.5 + sin(z * PI) * 0.14; h.hoch = 1 + sin(u * PI) * 0.1; h.quer = 2 - h.hoch;
  if (k > 0.58) { const q = clamp((k - 0.58) / 0.16, 0, 1); h.hoch -= sin(q * PI) * 0.13; h.quer += sin(q * PI) * 0.1; }
  if (!h.eimer) return;
  const oben = h.eimer, tief = { x: 0.03, y: 0.02, w: 0.05 }, ruck = k > 0.78 && k < 1.08 ? sin((k - 0.78) * 21) * 0.05 : 0;
  h.eimer = z > 0 ? flugbahn(tief, oben, 1 - (1 - z) ** 2, 0.16) : flugbahn(oben, { ...tief, w: tief.w + TAU }, u, 2.2);
  if (z <= 0 && u >= 1) h.eimer.y += ruck;
  Object.assign(h.karotte, { y: mix(0.21, 0.34, smooth((u - 0.7) / 0.3) * (1 - z)) });
}
/** Gegentor: m 0 bis 1 sackt er zur Pfütze zusammen, dann steigt der Kleine aus dem Loch und winkt; zum Schluss steht er wieder auf */
function schmelze(h, k) {
  const m = smooth(k / 0.72) * (1 - smooth((k - 2.62) / 0.3)); h.m = m; if (m <= 0) return;
  h.quer = 1 + 0.62 * m; h.hoch = 1 - 0.74 * m;
  const s = STIMMUNG.sad.e, k2 = smooth((k - 0.7) / 0.2) * (1 - smooth((k - 2.5) / 0.15));
  h.eimer = { x: mix(s.x, -0.2, m), y: mix(s.y, 0.74, m), w: mix(s.w, -0.07, m) + sin(k * 9) * 0.05 * m * (1 - m), q: 1 };
  h.karotte = { x: mix(0.45, 0.75, m), y: mix(0.21, 0.76, m), w: 0.22 - 0.1 * m, q: 1 - 0.1 * m }; h.schlapp = m > 0.97 ? 0 : 1.25 * (1 - m); h.henkel = -0.2 * m; h.winkt = k2;
}

// ---------- Kopf ----------
const setz = (c, l, fn) => { if (!l) return; c.save(); c.translate(l.x, l.y); c.rotate(l.w); if (l.q !== 1) c.scale(l.q, l.q); fn(); c.restore(); };
/** Eimer mit Henkel und Bewohner an der Lage h.eimer */
function eimerDran(c, S, h) {
  setz(c, h.eimer, () => {
    const auf = h.raus || h.winkt > 0;   // der Kleine hat das Loch aufgebogen
    if (!h.klein) henkel(c, S, h.henkel);
    ruhig(c, S, `eimer${S.p}${auf ? "auf" : ""}`, [-1.15, -1.32, 1.15, 0.5], q => eimerBlech(q, S, { klein: h.klein, gross: auf ? 1.22 : 1 }));
    if (S.p && !h.raus && !h.winkt) bewohner(c, S, { blick: h.mood === "sad" ? [0.1, 1] : [h.blick[0] * 0.8 + 0.2, h.blick[1]], mood: h.mood, blink: h.t % 3.1 > 2.95, klein: h.klein });
  });
}
/** Froh: der Kleine platzt jubelnd aus dem Loch */
function jubelgast(c, h, nur) { setz(c, h.eimer, () => kleiner(c, LOCH[0] + 0.03, LOCH[1] - 0.04 - 0.03 * Math.abs(sin(h.t * 6)), h.klein ? 0.46 : 0.4, { nur, bild: h.spiel ? "froh" : "", klein: h.klein, lw: h.lw * (h.klein ? 0.6 : 0.8), arm: 0.8 + 0.2 * sin(h.t * 8), w: 0.18 + sin(h.t * 6) * 0.07 })); }
function karotteDran(c, S, h) { setz(c, h.karotte, () => (h.schlapp > 0.02 && h.schlapp < 1.25 ? karotte(c, S, h.schlapp, h.klein) : ruhig(c, S, `karotte${S.p}${h.schlapp ? "s" : ""}`, h.schlapp ? [-0.4, -0.5, 1.6, 1.3] : [-0.25, -0.42, 1.45, 0.42], q => karotte(q, S, h.schlapp, h.klein)))); }
/** Kopf auf die Fußlinie bezogen verformen (Schmelzen, Stauchen, Sprung) */
const form = (c, h) => { c.translate(0, 1 - h.hub); c.scale(h.quer, h.hoch); c.translate(0, -1); };
const entform = (c, h) => { c.translate(0, 1); c.scale(1 / h.quer, 1 / h.hoch); c.translate(0, -1 + h.hub); };

function gesicht(c, h) {
  const { mood, lw, klein } = h, sad = mood === "sad", sorge = mood === "sorge";
  c.lineCap = "round"; const by = 0.05, r = klein ? 0.25 : 0.205;
  for (const s of [-1, 1]) {
    const x = 0.02 + s * 0.35, y = -0.12 + (sad ? 0.04 : 0) + (mood === "angry" ? 0.1 : 0);
    if (mood === "happy") { c.beginPath(); c.arc(x, y + by + 0.03, klein ? 0.21 : 0.19, PI * 1.06, PI * 1.94); zieh(c, lw * (klein ? 1.9 : 1.7), INK); }
    else if (h.blink) { c.beginPath(); c.moveTo(x - 0.15, y + 0.03); c.lineTo(x + 0.15, y + 0.03); zieh(c, lw * 1.5, INK); }
    else {
      const bx = x + h.blick[0] * 0.035, yy = y + h.blick[1] * 0.03, g = sorge ? r * 1.1 : r; kohle(c, bx, yy, g, s);
      if (!klein) { oval(c, bx + h.blick[0] * 0.055 + 0.02, yy + h.blick[1] * 0.05 - 0.045, g * 0.36, g * 0.42); malen(c, "#fff"); oval(c, bx - 0.055, yy + 0.07, g * 0.16); malen(c, "#8fb4f0"); }
      else { oval(c, bx + 0.07, yy - 0.08, 0.08); malen(c, "#fff"); }
    }
    if (!klein && (sad || sorge)) { const u = y - 0.3; const zug = () => { c.beginPath(); c.moveTo(x - 0.17, u + (s > 0 ? -0.06 : 0.07)); c.lineTo(x + 0.17, u + (s > 0 ? 0.07 : -0.06)); }; zug(); zieh(c, lw * 1.9, INK); zug(); zieh(c, lw * 0.8, F.holz); }   // Zweig-Brauen
  }
  const x = -0.1, y = 0.5;
  if (mood === "happy") {
    const maul = () => { c.beginPath(); c.moveTo(x - 0.36, y - 0.12); c.quadraticCurveTo(x, y + 0.02, x + 0.38, y - 0.1); c.quadraticCurveTo(x + 0.28, y + 0.27, x, y + 0.27); c.quadraticCurveTo(x - 0.3, y + 0.27, x - 0.36, y - 0.12); c.closePath(); };
    maul(); malen(c, "#17306e"); c.save(); c.clip(); oval(c, x, y + 0.29, 0.22, 0.14); malen(c, "#ff8d9e"); c.restore(); maul(); zieh(c, lw, INK);
    if (!klein) { c.beginPath(); c.rect(x - 0.17, y - 0.06, 0.14, 0.11); malen(c, "#fff"); zieh(c, lw * 0.5, INK); }
  } else if (sorge) { oval(c, x + 0.02, y + 0.03, 0.12, 0.1 + sin(h.t * 5) * 0.02); malen(c, "#17306e"); zieh(c, lw, INK); }
  else if (klein) { c.beginPath(); if (sad) c.arc(x, y + 0.24, 0.24, PI * 1.15, PI * 1.85); else if (mood === "angry") { c.moveTo(x - 0.24, y + 0.06); c.lineTo(x + 0.24, y + 0.06); } else c.arc(x, y - 0.18, 0.3, PI * 0.2, PI * 0.8); zieh(c, lw * 1.65, INK); }
  else {
    const P = mood === "angry" ? [[-0.31, 0.12], [-0.17, 0.0], [-0.02, 0.12], [0.13, 0.0], [0.27, 0.12]] : sad ? [[-0.24, 0.15], [-0.08, 0.03], [0.09, 0.03], [0.24, 0.15]] : [[-0.34, -0.09], [-0.18, 0.06], [0.02, 0.11], [0.22, 0.07]];
    P.forEach(([a, b], i) => kohle(c, x + a, y + b, 0.086, i));
  }
}
/** Wütend: dicke Zweig-Brauen liegen wie ein V über dem Eimerrand */
function zornbrauen(c, h) {
  for (const [w, col] of [[h.lw * 2.9, INK], [h.lw * 1.35, F.holz]]) { c.beginPath(); for (const s of [-1, 1]) { const x = 0.02 + s * 0.36; c.moveTo(x + s * 0.27, -0.42); c.lineTo(x - s * 0.2, -0.16); if (!h.klein) { c.moveTo(x + s * 0.1, -0.33); c.lineTo(x + s * 0.12, -0.47); } } zieh(c, w, col); }
}
/** Schmelznasen über den Schal (rechts und links vom Mund) und ein Tropfen, der abfällt */
function nasen(c, h) {
  if (h.klein || h.m > 0.1) return;
  for (const [x, w, l0, f] of [[-0.44, 0.095, 0.2, 0], [0.42, 0.085, 0.16, 2.4]]) {
    const o = 0.76 - 0.3 * x * x, l = l0 * (1 + 0.3 * sin(h.t * 1.5 + f)) + (h.mood === "sad" ? 0.1 : 0), u = o + l;
    const bau = () => { c.beginPath(); c.moveTo(x - w * 1.7, o - 0.04); c.quadraticCurveTo(x - w, o - 0.02, x - w, o + 0.06); c.lineTo(x - w, u); c.arc(x, u, w, PI, 0, true); c.lineTo(x + w, o + 0.06); c.quadraticCurveTo(x + w, o - 0.02, x + w * 1.7, o - 0.04); };
    bau(); c.lineTo(x + w * 1.7, o - 0.1); c.lineTo(x - w * 1.7, o - 0.1); c.closePath(); malen(c, "#f2f8ff"); bau(); zieh(c, h.lw * 0.85, INK); oval(c, x - w * 0.3, u - 0.02, w * 0.22, w * 0.5); malen(c, "#fff");
    const k = (h.t * 0.45 + f) % 1; if (k > 0.55) tropfen(c, x, u + 0.12 + (k - 0.55) ** 2 * 1.6, 0.055, h.lw);
  }
}

/** Alles vor der Haut: Schnee, Schal, Gesicht, Eimer, Karotte, der Kleine. Maß in Kopfradien */
function vorderseite(c, h, S) {
  // Schnee: weicher Schatten vorn unten, Grübchen, rosa Backen
  ruhig(c, S, `schnee${h.mood === "angry" ? 1 : 0}`, [-1, -1, 1, 1], q => {
    q.save(); oval(q, 0, 0, 1 - h.lw * 0.9); q.clip(); q.beginPath(); q.rect(-2, -2, 4, 4); q.arc(-0.2, -0.24, 1.05, 0, TAU); q.fillStyle = F.schatten; q.fill("evenodd");
    for (const [a, b, s] of [[-0.74, 0.02, 0.06], [-0.62, 0.2, 0.04], [0.74, -0.3, 0.045]]) { oval(q, a, b, s); malen(q, F.schatten); }
    q.globalAlpha *= h.mood === "angry" ? 0.75 : 0.5; for (const s of [-1, 1]) { oval(q, 0.02 + s * 0.6, 0.2, 0.14, 0.09); malen(q, "#ff8fa6"); } q.restore();
  });
  if (!h.eimer || h.tor > 0.12 && h.tor < 1.2) { oval(c, -0.36, -0.62, 0.24, 0.12, -0.55); malen(c, "#fff"); c.beginPath(); c.arc(0, 0, 0.8, -1.05, -0.7); zieh(c, 0.05, F.tief); if (!h.klein && !h.eimer) draht(c, S, () => { c.beginPath(); c.moveTo(-0.02, -0.98); c.quadraticCurveTo(-0.02, -1.2, 0.16, -1.24); }, 0.06, F.holz); }   // Glatze mit einem letzten Zweig
  if (h.m < 0.6) { c.globalAlpha *= 1 - h.m / 0.6; ruhig(c, S, "schal", [-1.3, 0.3, 1.3, 1.4], q => schalBand(q, S)); c.globalAlpha /= 1 - h.m / 0.6; } nasen(c, h); gesicht(c, h);
  if (h.mood === "sorge") { const k = h.t * 0.9 % 1; tropfen(c, -0.62, -0.5 + k * 0.3, 0.075, h.lw); }
  if (h.mood === "sad" && !h.m && !h.klein) { const k = h.t * 0.6 % 1; tropfen(c, -0.32, 0.18 + k * 0.42, 0.075, h.lw); }
  entform(c, h); if (!h.m) c.translate(0, -h.hub);
  if (h.m) for (const p of [0, 1]) { S.p = p; eimerDran(c, S, h); if (h.winkt < 0.3) karotteDran(c, S, h); }
  else {
    eimerDran(c, S, h); if (h.mood === "angry") zornbrauen(c, h);
    if (h.raus && h.eimer) jubelgast(c, h, 1);
    karotteDran(c, S, h);
  }
  if (h.winkt) setz(c, h.eimer, () => kleiner(c, LOCH[0], LOCH[1] - 0.16 * h.winkt, 0.16 + 0.28 * h.winkt, { bild: h.spiel ? "wink" : "", lw: h.lw * 0.85 * (0.36 + 0.64 * h.winkt), mund: "ernst", arm: 0.85, arm2: 0.25, w: (h.calm ? 0 : sin(h.gegen * 9) * 0.07) - 0.02, halt: (q, T) => { q.rotate(-1.45 + (h.calm ? 0 : sin(h.gegen * 9) * 0.42)); q.scale(1.7, 1.7); q.translate(-0.35, 0); karotte(q, { p: T.p, lw: T.lw / 1.7 }); } }));
}
/** Eingefroren: ein Eisblock um alles, auch um Eimer und Karotte */
function eisblock(c, h) {
  const bau = () => { c.beginPath(); for (const [a, b] of [[-1.62, -0.45], [-1.15, -1.62], [-0.5, -1.95], [0.55, -1.9], [0.95, -1.35], [1.2, -0.5], [1.78, -0.1], [1.72, 0.62], [1.12, 1.18], [-1.1, 1.22], [-1.5, 0.75]]) c.lineTo(a, b); c.closePath(); };
  bau(); zieh(c, h.lw * 3.8, "#fff"); bau(); malen(c, "rgba(92,178,240,.6)"); c.save(); c.clip();
  c.beginPath(); c.moveTo(1.2, -0.5); c.lineTo(0.72, 1.4); c.lineTo(2, 1.4); c.lineTo(2, -0.5); c.closePath(); malen(c, "rgba(28,90,180,.35)");
  c.beginPath(); c.moveTo(-1.15, -1.62); c.lineTo(-0.78, -1.2); c.lineTo(-1.05, 0.6); c.lineTo(-1.5, 0.75); c.moveTo(-0.72, -1.2); c.lineTo(0.62, -1.35); c.lineTo(0.95, -1.35); zieh(c, h.lw * 0.9, "#eaf8ff");
  c.beginPath(); c.moveTo(-0.5, -0.05); c.lineTo(0.1, -0.85); c.moveTo(-0.32, 0.12); c.lineTo(0.02, -0.33); c.moveTo(0.9, 0.95); c.lineTo(1.4, 0.35); zieh(c, 0.12, "rgba(255,255,255,.85)"); c.restore();
  bau(); zieh(c, h.lw * 1.2, INK);
}

export default {
  kopf: {
    back(c, d, x, y, r, dir, lw, o) {
      const h = H = haltung(x, y, r, dir, lw, o), S = { p: 0, lw: h.lw, spiel: h.spiel };
      h.streifen = h.streifen && Math.abs(c.getTransform().b) > 0.01;
      if (h.streifen) { c.translate(x, y + r * 0.03); c.scale(0.59, 0.59); c.translate(-x, -y); }   // gilt bis nach front
      c.save(); c.translate(x, y); c.scale(r * dir, r);
      c.translate(-0.55 * h.m, -0.02 * h.m - h.hub);
      for (const p of [0, 1]) { S.p = p; schalEnde(c, S, { t: h.t, wind: mix(h.wind, 1, h.m), hoch: h.fall * -0.9, schlaff: h.mood === "sad" ? 0.7 : 0 }); }
      c.restore();
      // Sticker-Rand der Teile, die über den Kopf ragen
      S.p = 0; c.save(); c.translate(x, y); c.scale(r * dir, r); if (!h.m) { c.save(); form(c, h); schalBand(c, S); c.restore(); }
      if (!h.m) { c.translate(0, -h.hub); eimerDran(c, S, h); karotteDran(c, S, h); if (h.raus && h.eimer) jubelgast(c, h, 0); }
      c.restore();
      // Schneekugel, Haut und Gesicht des Spiels mitverformen: gilt bis front, der Aufrufer stellt danach alles zurück
      if (h.m || h.hub || h.hoch !== 1 || h.quer !== 1) { c.translate(x, y); c.scale(r, r); form(c, h); c.scale(1 / r, 1 / r); c.translate(-x, -y); }
    },
    face: { eye: "shades", brow: "none", blush: false, mouth() {} },
    front(c, d, x, y, r, dir, lw, o) {
      const h = H || haltung(x, y, r, dir, lw, o), S = { p: 1, lw: h.lw, spiel: h.spiel }; H = null;
      c.save(); c.translate(x, y); c.scale(r * dir, r);
      if (h.streifen) {   // groß im Schrägband des Supers: ein einziges Bild aus dem Speicher
        const R = 54; c.save(); c.scale(1 / R, 1 / R); blit(c, layer("schneemann-band", -1.6 * R, -2.2 * R, 2 * R, 1.4 * R, q => { q.scale(R, R); vorderseite(q, h, S); }, 2)); c.restore();
      } else vorderseite(c, h, S);
      if (h.mood === "angry") for (const [i, a] of [[0, -0.98], [1, 0.95]]) { const k = (h.t * 0.8 + i * 0.5) % 1; dampf(c, a * (1 + k * 0.15), -0.95 - k * 0.35, 0.13 + k * 0.05, h.lw); }
      if (o.frozen) eisblock(c, h);
      c.restore();
    },
  },

  /** Neben und hinter dem Kopf: Notiz für ihn, dazu Schneegestöber beim Tor und die Lache beim Gegentor */
  feld(c, { z, p, i, calm }) {
    // Sekunden seit dem Tor. moodT läuft mit der Spielzeit, und die ist nach dem Tor 0,9 s lang auf 28 % gebremst
    const q0 = p.moodT > 0 && p.moodT <= 3 && p.mood ? 3 - p.moodT : -1, k = q0 < 0.252 ? q0 / 0.28 : q0 + 0.648;
    const wut = p.wk && p.wk.k === "eimer" && p.moodT <= p.wk.t + 0.05;   // nur verärgert über den Eimer am Fuß, kein Gegentor
    NOTIZ[i] = { x: p.x, y: p.y, vx: p.vx || 0, vy: p.vy || 0, boden: p.onG, land: Math.max(0, p.land || 0), weg: z ? z.weg : 0, mood: p.mood, k: wut ? -1 : k, calm };
    if (k < 0 || k > 2.95 || wut) return;
    if (z && z.x > 0 && p.mood === "happy") imNetz(c, z.x, i ? -1 : 1, k, calm);
    const r = 54 * (p.sc || 1), fuss = p.y + r;
    if (p.mood === "sad") {
      const m = (calm ? 1 : smooth(k / 0.8)) * (1 - smooth((k - 2.6) / 0.3)); if (m <= 0) return;
      c.beginPath(); for (let j = 0; j <= 40; j++) { const a = j / 40 * TAU, w = 1 + 0.06 * sin(a * 3 + 1); c.lineTo(p.x + cos(a) * r * 2.15 * m * w, fuss + 6 + sin(a) * r * 0.24 * m * w); } c.closePath();
      malen(c, "#8ec3f5"); zieh(c, 4, INK); oval(c, p.x - r * 1.72 * m, fuss + 5, r * 0.2 * m, 3); malen(c, "#fff"); oval(c, p.x + r * 1.8 * m, fuss + 8, r * 0.13 * m, 2.5); malen(c, "#fff");
      return;
    }
    if (p.mood !== "happy" || k > 1.1) return;
    const u = calm ? 0.6 : clamp((k - 0.12) / 0.95, 0, 1); if (u <= 0) return;
    for (let j = 0; j < 8; j++) {   // ein paar Schneebälle und Flocken stieben nach links und rechts, Kopf und Hut bleiben frei
      const a = -PI / 2 + (j < 4 ? -1.35 + j * 0.3 : -0.35 + (j - 3) * 0.3) , v = r * (2.5 + (j * 7 % 5) * 0.3), x = p.x + cos(a) * v * (1 - (1 - u) ** 2) * 1.25, y = p.y + sin(a) * v * (1 - (1 - u) ** 2) + u * u * r * 1.5, q = r * (0.09 + (j % 3) * 0.035) * (1 - u ** 3); if (q < 2) continue;
      if (j % 2) { oval(c, x, y, q * 1.2); malen(c, "#fff"); zieh(c, Math.min(3, q * 0.8), INK); } else flocke(c, x, y, q * 1.9, j + u * 2);
    }
  },

  // ---------- Super Eimerpost ----------
  spur(c, o) {
    // breite Eisbahn im Gras, nur wo der Eimer am Boden rutschte; sie schmilzt von hinten weg
    const B = o.B.filter(q => q.y > G - 60);
    if (B.length > 1 && !(o.b.fxP === 1 && o.an && o.B.length - B.length > 8)) {
      const bahn = (w, y) => { c.beginPath(); B.forEach(q => c.lineTo(q.x, G + y - w * Math.min(1, 1.5 - 1.5 * q.u))); [...B].reverse().forEach(q => c.lineTo(q.x, G + y + w * Math.min(1, 1.5 - 1.5 * q.u))); c.closePath(); };
      bahn(18, 4); malen(c, INK); bahn(13, 4); malen(c, F.tief); bahn(9.5, 1); malen(c, "#e4f3ff"); bahn(3, -3); malen(c, "#fff");
      stuecke(c, B, 5, (q, k, z) => { const u = 13 * (1 - k * 0.7) + z * 4; oval(c, q.x, G - 11 - z * 5, u, u * 0.8); malen(c, "#fff"); zieh(c, 4, INK); });   // Schneewall
    }
    if (!o.an) return;
    if (o.b.fxP === 1) { stuecke(c, o.B, 3, (q, k) => { if (q.y > G - 60) return; oval(c, q.x, q.y, 14 * (1 - k * 0.7)); malen(c, "#fff"); zieh(c, 4, INK); }); return; }
    // Schneewolke hinter dem Eimer: wächst mit dem Tempo
    const v = clamp(Math.abs(o.b.vx) / 860, 0, 1.4), frei = Math.abs(o.x - B[B.length - 1]?.x) || 0; if (v < 0.25 || frei < 110) return;
    const W = [0, 1, 2, 3, 4].map(j => { const k = (o.t * 2.2 + j / 5) % 1; return [o.x - o.dir * (72 + k * 95 * v), G - 14 - k * 34 - (j % 2) * 10, (25 - 15 * k) * Math.min(1, v + 0.1)]; });
    for (const [d, col] of [[4.5, INK], [0, "#fff"]]) for (const [x, y, r] of W) { oval(c, x, y, r + d); malen(c, col); }
    for (const [x, y, r] of W) { oval(c, x + r * 0.2, y + r * 0.35, r * 0.6, r * 0.4); malen(c, F.schatten); }
  },
  dazu(c, b, t, o) {
    // kommt der Eimer dem Gegner nah, erschrickt der Kleine, der Rand leuchtet auf, und über dem Gegner steht: tritt!
    const q = o?.st?.p?.[1 - b.fxO], s = b.fxO ? -1 : 1, d = q ? (q.x - b.x) * s : -1;
    WARN = b.fx && b.fxP === 0 && b.fxT > 0.12 && d > 20 && d < 520 && q.y > G - 190 ? { k: smooth((520 - d) / 90), x: q.x, y: q.y - 54 * (q.sc || 1) * 2.25 } : null;
    if (b.fxP === 1 || !b.fxK || b.fxT > 0.3) return;   // Rückgabe: großes Plopp in der Farbe des neuen Besitzers
    const k = b.fxT / 0.3, r = 60 + 62 * (1 - (1 - k) ** 2); c.globalAlpha = 1 - k ** 3; starPath(c, b.x - s * 14, b.y - 6, r, 0.3, 9, 0.62); zieh(c, 10, INK); malen(c, TEAMFARBE[b.fxO]); starPath(c, b.x - s * 14, b.y - 6, r * 0.66, 0.1, 9, 0.62); malen(c, "#fff"); c.globalAlpha = 1;
  },
  kleid(c, br, b, t) {
    if (b.fxP === 1 || !b.fxT) return;   // der Eimer steckt am Fuß, der Ball fliegt frei; beim Zünden sitzt er noch auf dem Kopf
    const s = b.fxO ? -1 : 1, T = b.fxT, neu = !b.fxK, k = neu ? smooth(T / 0.17) : 1, fahrt = clamp(Math.abs(b.vx) / 860, 0, 1.4), w = WARN; WARN = null;
    c.save(); c.scale(s * br, br); c.rotate(-0.05 * fahrt + sin(t * 15) * 0.035 * fahrt);
    c.translate(-1.1 * (1 - k), -3.1 * (1 - k)); c.rotate(PI / 2 * (1 - k)); if (!neu && T < 0.16) { const q = 1 + 0.22 * sin(T / 0.16 * PI); c.scale(2 - q, q); }
    // der Kleine reitet: froh, vor dem Gegner und nach der Rückgabe erschrocken, mit jeder Runde schwindliger
    const schreck = (!neu && T < 0.32) || (w && w.k > 0.3);
    postEimer(c, { team: w && w.k > 0.3 ? "#ffe14d" : TEAMFARBE[b.fxO], t, arm: schreck ? 0.72 : 0.42 + 0.1 * sin(t * 9), arm2: schreck ? 0.72 : 0.3, mund: schreck || b.fxK > 1 ? "oh" : "froh", blick: 1, dreh: b.fxK > 1 && !schreck ? t * 5 : undefined, hopp: Math.abs(sin(t * 10)) * 0.1 * fahrt, fahrt });
    c.restore();
    if (w) { c.translate(w.x - b.x, Math.max(w.y, 120) - b.y); c.scale(w.k, w.k); trittZeichen(c, -s, t); }
  },
  // Eimer am Fuß: Lage des Schuhs wie in der Physik (Kreis um die Kopfmitte, 1,25 r)
  wirkung(c, p, r, t) {
    const dir = p.lgS && p.lgDir ? p.lgDir : p.dir, gr = p.slide > 0, a = 1.691 * (p.lgD || 0), rest = p.wk.t, an = smooth((1.2 - rest) / 0.1), ab = smooth(rest / 0.14), lauf = clamp((p.vx || 0) / 300, -1, 1), sc = p.sc || 1;
    if (!p.mood) drawHead(c, p.ch, p.x, p.y, r, { dir: p.dir, mood: "sad", look: PI / 2, t });   // im Spiel ärgert sich der Kopf selbst (mechanik.js), in der Vorschau hier
    // Dampf über dem Kopf: er ist genervt
    if (ab > 0.5) for (const s of [-1, 1]) { const k = (t * 1.3 + (s > 0 ? 0.5 : 0)) % 1; c.globalAlpha = 1 - k ** 3; dampf(c, p.x + s * r * (1.12 + k * 0.3), p.y - r * (0.6 + k * 0.45), r * (0.15 + k * 0.08), 4); } c.globalAlpha = 1;
    const x = p.x + (gr ? p.slideDir * r * 0.95 : dir * sin(a) * r * 1.25), y = p.y + (gr ? r * 0.8 : cos(a) * r * 1.25), q = 54 * sc * ab * (1.35 - 0.35 * an);
    if (q < 1) return;
    const huepf = p.onG === false ? 0 : Math.abs(sin(t * 12)) * 9 * Math.abs(lauf);
    c.translate(x, y - 20 * sc - huepf); c.rotate(-dir * a * 0.55 + sin(t * 12) * (0.06 + 0.16 * Math.abs(lauf)));
    if (an > 0.6 && (rest > 0.75 || Math.abs(lauf) > 0.3)) { c.lineCap = "round"; for (const s of [-1, 1]) for (const w of [0, 1]) { const u = 62 + 8 * an, v = 22 - w * 24; c.beginPath(); c.moveTo(s * u, v); c.lineTo(s * (u + 22), v - 7 + 12 * (1 - w)); zieh(c, 11, INK); zieh(c, 5, "#ffe14d"); } }   // Schepper
    c.scale(q * dir, q * 0.68);
    c.save(); c.rotate(PI); beide(c, 0.09, S => ruhig(c, { spiel: true }, `fuss${S.p}`, [-1.3, -1.5, 1.3, 0.6], u => eimerBlech(u, S, { gross: 1.3 }))); c.restore();
    // der Kleine schaut aus dem Loch, das jetzt auf dem Kopf steht
    c.translate(-2 * LOCH[0], -2 * LOCH[1]); c.translate(LOCH[0], LOCH[1]); c.scale(1.2, 1.7); c.translate(-LOCH[0], -LOCH[1]); bewohner(c, { p: 1, lw: 0.1 }, { blick: [sin(t * 5), -0.7], mood: "", blink: rest > 1.05 });
  },
};
let WARN = null;   // Trittchance dieses Bilds: von dazu an kleid, das direkt danach läuft
/** Eimer im Rutschen, in Ballradien um die Ballmitte, Öffnung nach vorn (+x): vorn schaut der Ball heraus, oben reitet der Kleine.
 *  o: { team: Farbe des Rands, t, arm, mund, blick, dreh, hopp, fahrt } */
function postEimer(c, o) {
  c.lineJoin = c.lineCap = "round"; const lw = 0.13; c.save(); c.translate(-0.5, 0);
  beide(c, lw, S => {
    // Henkel: klarer Bogen von oben nach unten, hängt beim Fahren nach hinten
    draht(c, S, () => { c.beginPath(); c.moveTo(-0.2, -1.12); c.bezierCurveTo(-1.5, -0.75 - 0.05 * sin(o.t * 15), -1.5, 0.75, -0.2, 0.95); }, 0.12, "#e4ecf8");
  });
  kleiner(c, -1.02, -1.62 - o.hopp, 0.74, { bild: "reiter", lw: 0.12, arm: o.arm, arm2: o.arm2, mund: o.mund, blick: o.blick, dreh: o.dreh, w: -0.1 - 0.1 * (o.fahrt || 0) + sin(o.t * 7) * 0.06 });
  beide(c, lw, S => ruhig(c, { spiel: true }, `rutsch${S.p}`, [-3, -1.8, 1, 1.6], q => teil(q, S, () => { q.beginPath(); q.moveTo(-0.05, -1.24); q.lineTo(-2.0, -0.86); q.quadraticCurveTo(-2.32, -0.02, -2.0, 0.78); q.lineTo(-0.05, 1.08); q.quadraticCurveTo(0.32, -0.08, -0.05, -1.24); q.closePath(); }, F.blau, () => {
    q.beginPath(); q.moveTo(-2.6, 0.32); q.quadraticCurveTo(-1, 0.55, 0.4, 0.5); q.lineTo(0.4, 1.4); q.lineTo(-2.6, 1.4); q.closePath(); malen(q, F.dunkel);
    q.beginPath(); q.moveTo(-1.86, -0.6); q.lineTo(-0.35, -0.86); zieh(q, 0.2, F.hell);
    q.beginPath(); q.moveTo(-1.6, -1.2); q.quadraticCurveTo(-1.86, -0.05, -1.6, 1.1); zieh(q, 0.1, F.dunkel);
  })));
  // der Kleine sitzt in seinem Loch: dunkler Rand vor ihm
  c.beginPath(); c.moveTo(-1.62, -0.93); c.quadraticCurveTo(-1.02, -0.62, -0.42, -1.16); zieh(c, 0.36, INK); zieh(c, 0.13, F.hell);
  // Rand der Öffnung vor dem Ball
  for (const [w, col] of [[0.62, "#fff"], [0.46, INK], [0.24, o.team]]) { c.beginPath(); c.moveTo(-0.02, -1.26); c.quadraticCurveTo(0.36, -0.08, -0.02, 1.1); zieh(c, w, col); }
  c.restore();
}
/** Nach dem Tor: der Eimer rutscht ins Netz, überschlägt sich und kippt den Ball aus; der Kleine jubelt obenauf */
function imNetz(c, x, s, k, calm) {
  const u = calm ? (k < 0.5 ? 0 : 1) : clamp((k - 0.1) / 0.42, 0, 1), aus = 1 - smooth((k - 2.3) / 0.3), r = 34; if (aus <= 0) return;
  c.save(); c.lineJoin = c.lineCap = "round"; c.translate(x + s * (mix(0, 34, clamp(k / 0.12, 0, 1)) - 62 * u), G - r - 4 - sin(u * PI) * 95); c.scale(s * r * aus, r * aus);
  c.rotate(-0.5 * u); c.translate(-0.4 * u, 0.1 * u);
  postEimer(c, { team: TEAMFARBE[s > 0 ? 0 : 1], t: calm ? 0 : k, arm: 0.62 + (calm ? 0 : 0.15 * sin(k * 11)), mund: "froh", blick: 1, hopp: calm ? 0 : Math.abs(sin(k * 8)) * 0.14, fahrt: 0 });
  c.restore();
}
/** Sprechblase mit einem tretenden Schuh, Spitze in Richtung dir; steht über dem, der jetzt treten sollte */
function trittZeichen(c, dir, t) {
  c.lineJoin = c.lineCap = "round"; const q = 1 + 0.06 * sin(t * 12); c.scale(q, q);
  const blase = () => { c.beginPath(); c.arc(0, -38, 44, PI * 0.6, PI * 2.4); c.lineTo(0, 20); c.closePath(); };
  blase(); zieh(c, 17, "#fff"); blase(); malen(c, "#ffe14d"); zieh(c, 7, INK);
  c.translate(0, -38); c.scale(dir * 1.15, 1.15);
  for (const [y, l] of [[-13, 11], [1, 14], [15, 11]]) { c.beginPath(); c.moveTo(-33 + Math.abs(y) * 0.3, y); c.lineTo(-33 + l, y); zieh(c, 5, INK); }
  c.rotate(-0.38); c.translate(5, 0);
  const schuh = () => { c.beginPath(); c.moveTo(-15, -20); c.lineTo(2, -20); c.lineTo(5, -6); c.quadraticCurveTo(24, -4, 25, 9); c.lineTo(-15, 9); c.closePath(); };
  schuh(); malen(c, "#ff6a1a"); zieh(c, 5, INK); c.beginPath(); c.moveTo(-15, 12); c.lineTo(25, 12); zieh(c, 11, INK); zieh(c, 5, "#fff");
}
/** Flocke mit dunkler Kontur */
function flocke(c, x, y, r, w = 0) { for (const [b, col] of [[r * 0.72, INK], [r * 0.32, "#fff"]]) { c.beginPath(); for (let i = 0; i < 3; i++) { const a = w + i * PI / 3; c.moveTo(x - cos(a) * r, y - sin(a) * r); c.lineTo(x + cos(a) * r, y + sin(a) * r); } c.lineCap = "round"; zieh(c, b, col); } }
