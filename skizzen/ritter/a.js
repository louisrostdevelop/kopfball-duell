// Ritter Klapper: sein Visier ist Mütze, Augenlid und Katapult in einem.
import { INK, TAU, shade, circ, stroke } from "/js/ui/render/paint.js";
import { drawStyledHead } from "/js/ui/render/meme-heads.js";
import { drawBall } from "/js/ui/render/art.js";

const STAHL = "#b9cbe6", STAHL_D = "#7e95bd", GOLD = "#ffc928", ROT = "#f0283c", ROT_D = "#b01230";
const CH = { skin: "#f2bd92", hair: "#8a4a22", style: "ritter" };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const weich = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const poly = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };

// ---------- Visier: v = 0 zu, v = 1 offen. Jeder Punkt dreht um die Schläfe (Polarkoordinaten) ----------
//          oben hinten     oben vorn      Schnabel       unten vorn     unten hinten
const ZU = [[-0.66, -0.5], [0.72, -0.56], [1.5, 0.16], [0.72, 0.86], [-0.54, 0.74]];
const AUF = [[-0.5, -0.94], [0.42, -1.26], [1.5, -1.42], [1.02, -0.46], [-0.74, -0.46]];
const DX = 0.02, DY = -0.12;
const DREH = ZU.map((z, i) => {
  const a = AUF[i], w0 = Math.atan2(z[1] - DY, z[0] - DX); let w1 = Math.atan2(a[1] - DY, a[0] - DX);
  while (w1 - w0 > Math.PI) w1 -= TAU; while (w1 - w0 < -Math.PI) w1 += TAU;
  return [w0, w1, Math.hypot(z[0] - DX, z[1] - DY), Math.hypot(a[0] - DX, a[1] - DY)];
});
const visierPunkte = v => DREH.map(([w0, w1, r0, r1]) => { const w = lerp(w0, w1, v), q = lerp(r0, r1, v); return [DX + Math.cos(w) * q, DY + Math.sin(w) * q]; });
function visierPfad(c, r, v) {
  const [a, b, s, d, e] = visierPunkte(v).map(p => [p[0] * r, p[1] * r]), m = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  const bauch = lerp(0.1, 0.16, clamp(v)) * r;
  c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - bauch, ...b);
  c.lineTo(...m(b, s, 0.93)); c.quadraticCurveTo(...s, ...m(s, d, 0.09)); c.lineTo(...d);
  c.quadraticCurveTo((d[0] + e[0]) / 2, (d[1] + e[1]) / 2 + (v > 0.5 ? -bauch * 1.1 : bauch), ...e); c.closePath();
}
/** Ort des Schnabels in der Welt (hier liegt der Ball im Katapult) */
const schnabel = (x, y, r, dir, v) => { const p = visierPunkte(v)[2]; return [x + dir * p[0] * r, y + p[1] * r]; };

function visier(c, r, lw, v, o, dir) {
  const P = visierPunkte(v).map(p => [p[0] * r, p[1] * r]);
  // Punkt auf der Platte: u von hinten nach vorn, w von oben nach unten
  const auf = (u, w) => { const [a, b, , d, e] = P; return [lerp(lerp(a[0], b[0], u), lerp(e[0], d[0], u), w), lerp(lerp(a[1], b[1], u), lerp(e[1], d[1], u), w)]; };
  visierPfad(c, r, v); c.fillStyle = "#dbe7f8"; c.fill();
  c.save(); visierPfad(c, r, v); c.clip();
  // untere Fläche im Schatten: eine klare Kante vom Schnabel nach hinten
  const h = auf(0, 0.58), q = auf(1, 0.55);
  poly(c, [h, q, P[2], [P[2][0] + r * 0.1, P[2][1] + r * 0.2], P[3], P[4]]); c.fillStyle = "#93a9ce"; c.fill();
  c.beginPath(); c.moveTo(...P[4]); c.quadraticCurveTo((P[3][0] + P[4][0]) / 2, (P[3][1] + P[4][1]) / 2 + (v > 0.5 ? -1 : 1) * lerp(0.1, 0.176, clamp(v)) * r, ...P[3]);
  c.lineWidth = lw * 4; c.strokeStyle = INK; c.stroke(); c.lineWidth = lw * 2.6; c.strokeStyle = GOLD; c.stroke();
  c.restore();
  // Sehschlitz
  const s0 = auf(0.1, 0.4), s1 = auf(0.98, 0.4), hoch = r * lerp(0.36, 0.13, clamp(v * 1.4));
  c.lineCap = "round"; c.beginPath(); c.moveTo(...s0); c.lineTo(...s1); c.lineWidth = hoch; c.strokeStyle = INK; c.stroke();
  if (v < 0.35 && !o.blink) [-1, 1].forEach(s => {   // Augen blitzen im Schlitz
    const ex = r * (0.14 + s * 0.27), ey = lerp(s0[1], s1[1], 0.5) + r * 0.01, es = r * 0.155, look = o.look ?? (dir > 0 ? 0 : Math.PI);
    c.save(); poly(c, [[ex - es * 1.15, ey - es * (s < 0 ? 1.05 : 0.15)], [ex + es * 1.15, ey - es * (s < 0 ? 0.15 : 1.05)], [ex + es * 1.05, ey + es * 0.9], [ex - es * 1.05, ey + es * 0.9]]); c.fillStyle = "#fff"; c.fill(); c.clip();
    circ(c, ex + Math.cos(look) * dir * es * 0.42, ey + Math.sin(look) * es * 0.3 + es * 0.12, es * 0.52); c.fillStyle = INK; c.fill(); c.restore();
  });
  // Luftlöcher
  if (v < 0.8) for (const [u, w] of [[0.5, 0.78], [0.72, 0.75], [0.94, 0.72]]) { const p = auf(u, w); circ(c, p[0], p[1], r * 0.052); c.fillStyle = INK; c.fill(); }
  visierPfad(c, r, v); stroke(c, lw);
}

// ---------- Feder: Rückgrat aus Startrichtung und Krümmung, Rand mit drei großen Wellen ----------
function rueckgrat(r, F, N = 40) {
  const P = []; let x = -0.12 * r, y = -0.84 * r;
  for (let i = 0; i <= N; i++) { const s = i / N, a = F.a + F.k * s + Math.sin(s * 4 - F.ph) * F.w * s; P.push([x, y, Math.sin(a), -Math.cos(a), s, a]); x += Math.cos(a) * F.l * r / N; y += Math.sin(a) * F.l * r / N; }
  return P;
}
const federBreite = (s, r) => r * (0.15 + 0.25 * Math.sin(Math.PI * Math.min(1, s * 0.8 + 0.02)));
function federPfad(c, r, F) {
  const P = rueckgrat(r, F), n = P.length - 1, aus = [], inn = [];
  P.forEach(p => { const s = p[4], b = federBreite(s, r), z = r * 0.16 * Math.abs(Math.sin(s * Math.PI * 3.6)) ** 0.65 * Math.min(1, s * 5); aus.push([p[0] + p[2] * (b + z), p[1] + p[3] * (b + z)]); inn.push([p[0] - p[2] * b * 0.75, p[1] - p[3] * b * 0.75]); });
  const e = P[n], q = federBreite(1, r), kap = []; for (let i = 1; i < 8; i++) { const w = i / 8 * Math.PI; kap.push([e[0] + e[2] * q * Math.cos(w) * (w < 1.57 ? 1 : 0.75) + Math.cos(e[5]) * q * 1.1 * Math.sin(w), e[1] + e[3] * q * Math.cos(w) * (w < 1.57 ? 1 : 0.75) + Math.sin(e[5]) * q * 1.1 * Math.sin(w)]); }
  poly(c, [...aus, ...kap, ...inn.reverse()]); return P;
}
function feder(c, r, lw, F) {
  const L = federPfad(c, r, F), zug = (von, bis, q) => { c.beginPath(); for (let i = von; i <= bis; i++) { const p = L[i], b = federBreite(p[4], r) * q; c.lineTo(p[0] + p[2] * b, p[1] + p[3] * b); } };
  c.fillStyle = ROT; c.fill(); c.save(); c.clip();
  zug(0, 40, -0.62); c.lineWidth = r * 0.24; c.strokeStyle = ROT_D; c.stroke();
  zug(9, 24, 0.62); c.lineWidth = r * 0.1; c.strokeStyle = "#ff8d86"; c.stroke();
  c.restore(); federPfad(c, r, F); stroke(c, lw);
}

const LOCH = [0.14, 0.13, 0.76, 0.69];
const loch = (c, r) => c.ellipse(LOCH[0] * r, LOCH[1] * r, LOCH[2] * r, LOCH[3] * r, 0, 0, TAU);
/** Helmschale mit Gesichtsöffnung, ohne Visier */
function schale(c, r, lw, dir) {
  const g = c.createRadialGradient(-dir * r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, "#f1f7ff"); g.addColorStop(0.55, STAHL); g.addColorStop(1, STAHL_D);
  c.beginPath(); c.arc(0, 0, r - lw * 0.5, 0, TAU); loch(c, r); c.fillStyle = g; c.fill("evenodd");
  c.beginPath(); loch(c, r); c.lineWidth = r < 17 ? lw * 1.5 : lw * 2.7; c.strokeStyle = r < 17 ? GOLD : INK; c.stroke(); c.lineWidth = lw * 1.2; c.strokeStyle = GOLD; c.stroke();
  circ(c, 0, 0, r - lw * 0.5); stroke(c, lw);
}
const bolzen = (c, r, lw) => { circ(c, -0.7 * r, -0.36 * r, r * 0.13); c.fillStyle = GOLD; c.fill(); stroke(c, lw * 0.8); circ(c, -0.73 * r, -0.4 * r, r * 0.035); c.fillStyle = "#fff"; c.fill(); };

/** Haltung aus Stimmung und Zeit; o.v und o.F überschreiben (Super, Jubel) */
function haltung(o) {
  const t = o.t || 0, m = o.mood || "", wipp = Math.sin(t * 3.2);
  const T = { "": [1, -1.62, -2.05, 1.42, 0.14], happy: [1.1, -1.5, -0.75, 1.28, 0.3], sad: [0.68, -2.4, -2.0, 1.4, 0.05], angry: [0, -2.2, -0.75, 1.4, 0.2] }[m];
  let v = T[0];
  if (m === "") { const p = (t % 4) / 4; v += wipp * 0.012; if (p > 0.6) v -= p < 0.93 ? (p - 0.6) * 1.0 : 0.33 * (1 - (p - 0.93) / 0.07); }   // rutscht langsam herunter, schnappt wieder hoch
  if (m === "happy") v += Math.sin(t * 9) * 0.05;
  if (m === "angry") v += Math.max(0, Math.sin(t * 11)) * 0.045;     // klappert vor Wut
  if (m === "sad") v += wipp * 0.02;
  if (o.blink) v = 0;                                               // blinzelt mit dem ganzen Visier
  return { v: o.v ?? v, F: { a: T[1] + (o.wind || 0), k: T[2], l: T[3], w: T[4], ph: t * (m === "happy" ? 7 : 4) } };
}
const spiegel = (c, x, y, dir, fn) => { c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };
const weiss = (c, lw) => { c.lineWidth = lw * 3.8; c.strokeStyle = "#fff"; c.stroke(); };

const RITTER = {
  back(c, ch, x, y, r, dir, lw, o) { const h = haltung(o); spiegel(c, x, y, dir, () => { federPfad(c, r, h.F); weiss(c, lw); visierPfad(c, r, h.v); weiss(c, lw); feder(c, r, lw, h.F); }); },
  face: { eyeS: 1.08, eyeGap: 1.05, browCol: () => "#6d3516" },
  front(c, ch, x, y, r, dir, lw, o) { const h = haltung(o); spiegel(c, x, y, dir, () => {
    schale(c, r, lw, dir);
    if (o.mood === "sad" && !o.blink) { c.beginPath(); const tx = r * 0.55, ty = r * (0.26 + 0.05 * Math.sin((o.t || 0) * 2)); c.moveTo(tx, ty - r * 0.14); c.quadraticCurveTo(tx + r * 0.14, ty + r * 0.08, tx, ty + r * 0.12); c.quadraticCurveTo(tx - r * 0.14, ty + r * 0.08, tx, ty - r * 0.14); c.fillStyle = "#6fd3ff"; c.fill(); stroke(c, lw * 0.55); }
    visier(c, r, lw, h.v, o, dir); bolzen(c, r, lw);
  }); },
};
const ritter = (c, x, y, r, o = {}) => drawStyledHead(c, CH, RITTER, x, y, r, o);

/** Ohne Helm: plattgedrückte Haare (nur im Jubel) */
const OHNE = { face: { browCol: () => "#6d3516" }, front(c, ch, x, y, r, dir, lw) { spiegel(c, x, y, dir, () => {
  const p = () => { c.beginPath(); c.moveTo(-r * 0.95, -r * 0.12); c.quadraticCurveTo(-r * 0.9, -r * 1.1, 0, -r * 1.06); c.quadraticCurveTo(r * 0.9, -r * 1.08, r * 0.95, -r * 0.2); c.quadraticCurveTo(r * 0.75, -r * 0.55, r * 0.5, -r * 0.42); c.quadraticCurveTo(r * 0.3, -r * 0.66, r * 0.08, -r * 0.44); c.quadraticCurveTo(-r * 0.15, -r * 0.66, -r * 0.38, -r * 0.42); c.quadraticCurveTo(-r * 0.7, -r * 0.5, -r * 0.95, -r * 0.12); c.closePath(); };
  p(); c.fillStyle = CH.hair; c.fill(); stroke(c, lw); c.beginPath(); c.arc(0, 0, r * 0.84, -2.3, -1.7); c.lineWidth = lw; c.strokeStyle = shade(CH.hair, 0.35); c.stroke(); }); } };
function helmAllein(c, x, y, r, dir, o) {
  const lw = Math.max(2, r * 0.085), h = haltung(o);
  spiegel(c, x, y, dir, () => {
    federPfad(c, r, h.F); weiss(c, lw); visierPfad(c, r, h.v); weiss(c, lw); circ(c, 0, 0, r + lw * 1.4); c.fillStyle = "#fff"; c.fill();
    feder(c, r, lw, h.F); circ(c, 0, 0, r); c.fillStyle = "#26365f"; c.fill(); schale(c, r, lw, dir); visier(c, r, lw, h.v, { blink: true }, dir); bolzen(c, r, lw);
  });
}

// ---------- kleine Teile ----------
function klapper(c, x, y, r, a, k) {   // drei Bögen: "Klonk"
  c.save(); c.globalAlpha *= clamp((1 - k) * 2.5); c.lineCap = "round";
  for (const [w, col] of [[9, INK], [4.5, GOLD]]) for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(x, y, r * (1 + k * 0.5) + i * r * 0.3, a - 0.42, a + 0.42); c.lineWidth = w * r / 54; c.strokeStyle = col; c.stroke(); }
  c.restore();
}
function raute(c, x, y, s, a, col) { c.save(); c.translate(x, y); c.rotate(a); poly(c, [[0, -s], [s * 0.7, 0], [0, s], [-s * 0.7, 0]]); c.fillStyle = col; c.fill(); c.lineJoin = "round"; stroke(c, Math.max(1.5, s * 0.28)); c.restore(); }
const FARBEN = [GOLD, ROT, "#ffffff"];

// ---------- Super: Katapult ----------
const LADEN = 0.4, FLUG = 1.35, FALL = 1875, LINIE_Y = 520;   // s, s, px/s², Höhe auf der Torlinie
const PRO = 0.16;                                             // Anteil des Ablaufs fürs Laden; bei k 0,8 ist der Ball im Tor
function bahn(F, x0, y0) { // Schuss aus Startpunkt: nur Startpunkt und Flugzeit nötig
  const lx = F.dir > 0 ? F.W - F.GOAL_W : F.GOAL_W, T = Math.min(FLUG, Math.max(0.3, Math.abs(lx - x0) / 600)), vx = (lx - x0) / T, vy = (LINIE_Y - y0) / T - FALL * T / 2;
  return { lx, T, ort: t => [x0 + vx * t, y0 + vy * t + FALL * t * t / 2] };
}
function ziel(c, x, G, nah, da) {   // Zielscheibe liegt am Boden, goldener Ring zieht sich bis zum Einschlag zusammen
  if (da <= 0) return; c.save(); c.translate(x, G + 8); c.scale(da, da * 0.27);
  for (const [q, col] of [[88, INK], [80, ROT], [56, "#fff"], [32, ROT], [12, "#fff"]]) { circ(c, 0, 0, q); c.fillStyle = col; c.fill(); }
  const R = lerp(185, 86, nah); circ(c, 0, 0, R); c.lineWidth = 24; c.strokeStyle = INK; c.stroke(); c.lineWidth = 13; c.strokeStyle = GOLD; c.stroke(); c.restore();
}
function fahne(c, B, r, t) {   // Banner in Rot und Gold, hinten Schwalbenschwanz; B: neuester Punkt zuerst
  const n = B.length - 1; if (n < 3) return;
  const P = B.map((p, i) => { const a = B[Math.max(0, i - 1)], b = B[Math.min(n, i + 1)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, w = Math.sin(i * 0.75 - t * 16) * 7 * Math.min(1, i / 6); return { x: p[0] - (a[1] - b[1]) / d * w, y: p[1] + (a[0] - b[0]) / d * w, nx: -(a[1] - b[1]) / d, ny: (a[0] - b[0]) / d }; });
  const h = i => r * lerp(0.86, 1.1, i / n), k = (i, s, m = 1) => [P[i].x + P[i].nx * h(i) * s * m, P[i].y + P[i].ny * h(i) * s * m];
  const um = []; for (let i = 0; i <= n; i++) um.push(k(i, 1)); um.push([P[Math.max(0, n - 4)].x, P[Math.max(0, n - 4)].y]); for (let i = n; i >= 0; i--) um.push(k(i, -1));
  c.lineJoin = "round"; poly(c, um); c.lineWidth = 11; c.strokeStyle = INK; c.stroke(); c.fillStyle = ROT; c.fill();
  c.save(); poly(c, um); c.clip(); const o = []; for (let i = 0; i <= n; i++) o.push(k(i, 0.34)); for (let i = n; i >= 0; i--) o.push(k(i, -0.34)); poly(c, o); c.fillStyle = GOLD; c.fill(); c.restore();
}
const GRAU = { face: { blush: false, browCol: () => "#5d6780" } }, NPC = { skin: "#aab3c6", hair: "#5d6780" };

export default {
  id: "ritter", name: "Ritter Klapper", superName: "Visier-Katapult",
  idee: "Sein Visier ist Mütze, Augenlid und Katapult: Klappe zu, Ball drauf, Klappe auf, und der Ball fliegt im hohen Bogen über das ganze Feld.",
  regel: "0,4 s liegt der Ball auf dem Visier, dann 1,35 s hoher Bogen (Scheitel etwa y 90, immer im Bild) knapp unter der Latte ins Tor. Ab dem Abwurf liegt vor dem Tor eine Zielscheibe, ihr goldener Ring zieht sich zu, bis der Ball da ist.",
  abwehr: "Zurück zur Zielscheibe laufen und springen, wenn der Ring sie berührt. Preis: Dem Blocker sitzt 1,0 s ein viel zu großer Eisenhelm auf dem Kopf: Laufen geht, Springen nicht.",
  kopf(c, x, y, r, o) { ritter(c, x, y, r, o); },

  super(c, k, F) {
    const { W, G, dir } = F, X = x => dir > 0 ? x : W - x, sx = X(420), y0 = G - 54, t = k * (LADEN + FLUG) * 1.1;
    const start = schnabel(sx, y0, 54, dir, 0.62), S = [start[0] + dir * 8, start[1] - 20], B = bahn(F, S[0], S[1]);
    const los = PRO, u = (k - los) / (0.8 - los), tf = clamp(u) * B.T;            // Flugzeit bis zur Torlinie
    const netz = clamp((k - 0.8) / 0.05), geladen = k < los;
    const zx = B.lx - dir * 45, nah = clamp(u);
    // Boden: Zielscheibe, Schatten des Balls
    const v = geladen ? 0.12 * Math.max(0, 1 - k / 0.03) : clamp((k - los) / 0.022) * 1.12 - 0.12 * clamp((k - los - 0.03) / 0.05);
    let ball;
    if (geladen) { const p = schnabel(sx, y0, 54, dir, v); ball = [p[0] - dir * 12, p[1] - 30]; }
    else if (k < 0.8) ball = B.ort(tf);
    else { const a = B.ort(B.T), q = clamp((k - 0.85) / 0.07); ball = [lerp(a[0], B.lx + dir * 74, weich(netz)), lerp(lerp(a[1], 575, netz), G - 24, q * q)]; }
    ziel(c, zx, G, nah, k < 0.8 ? weich((k - los) / 0.03) : 1 - clamp((k - 0.8) / 0.08));
    if (!geladen) { const hoehe = clamp((G - ball[1]) / 560), q = lerp(46, 26, hoehe); c.fillStyle = "rgba(6,14,38,.55)"; c.beginPath(); c.ellipse(ball[0], G + 8, q, q * 0.27, 0, 0, TAU); c.fill(); }
    // Bogen bleibt als Punkte stehen
    if (!geladen) { c.save(); c.globalAlpha = clamp((0.98 - k) / 0.14); for (let i = 1; i / 26 * B.T < tf - 0.3; i++) { const p = B.ort(i / 26 * B.T); circ(c, p[0], p[1], 11); c.fillStyle = i % 2 ? GOLD : "#fff"; c.fill(); stroke(c, 4); } c.restore(); }
    // Spieler
    const jubel = k > 0.84, sprung = jubel ? Math.abs(Math.sin((k - 0.84) * 24)) * 34 : 0;
    const blick = Math.atan2(ball[1] - y0, ball[0] - sx);
    ritter(c, sx, y0 - sprung + (geladen ? 3 : 0), 54, { dir, look: blick, mood: jubel ? "happy" : geladen ? "angry" : "", t, v: jubel ? undefined : v });
    const vx = X(lerp(1350, 1440, weich((k - 0.35) / 0.35))), hin = Math.atan2(ball[1] - y0, ball[0] - vx), vd = Math.abs(ball[0]) * dir > vx * dir ? dir : -dir;
    drawStyledHead(c, NPC, GRAU, vx, y0, 54, { dir: k < 0.5 ? -dir : vd, look: hin, mood: k > 0.79 ? "sad" : "", t });
    // Spur und Ball
    if (!geladen && netz < 1) { const P = []; for (let i = 0; i <= 18; i++) { const q = tf - i * 0.018; if (q < 0) break; P.push(i ? B.ort(q) : ball); } c.save(); c.globalAlpha = 1 - netz; fahne(c, P, 24, t); c.restore(); }
    if (geladen) { const z = (k / los * 2) % 1; if (k > 0.01) klapper(c, sx, y0, 84, dir > 0 ? Math.PI : 0, z); }
    else if (k < los + 0.09) { const z = (k - los) / 0.09; klapper(c, ...start, 50, dir > 0 ? -0.95 : Math.PI + 0.95, z); }
    if (!geladen && k < 0.8) { circ(c, ball[0], ball[1], 31); c.fillStyle = "#fffbe0"; c.fill(); stroke(c, 4); }
    drawBall(c, "klassik", ball[0], ball[1], 24, dir * t * 5);
    // Tor: Klonk-Ringe und Rauten aus dem Netz
    if (k > 0.8) { const e = clamp((k - 0.8) / 0.2), mx = B.lx + dir * 60, my = 540; klapper(c, mx, my, 62, dir > 0 ? Math.PI * 1.2 : -Math.PI * 0.2, e * 0.8); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.27, d = 40 + (90 + i * 37 % 60) * (1 - (1 - e) ** 2); c.globalAlpha = clamp((1.1 - e) * 4); raute(c, mx + Math.cos(a) * d - dir * 20, my + Math.sin(a) * d + e * e * 40, 13, i + e * 5, FARBEN[i % 3]); } c.globalAlpha = 1; }
  },

  // Der Helm springt vor Freude vom Kopf, darunter platte Haare, dann scheppert er wieder drauf
  torreaktion(c, r, k, dir) {
    const auf = clamp((k - 0.2) / 0.46), hoch = k > 0.2 && k < 0.66 ? Math.sin(auf * Math.PI) : 0, t = k * 1.6;
    const nach = k >= 0.66 ? clamp((k - 0.66) / 0.3) : 0, hopp = k < 0.2 ? Math.sin(k / 0.2 * Math.PI) * r * 0.25 : 0;
    const y = r * 0.55 - hopp;
    if (hoch > 0.02) {
      drawStyledHead(c, CH, OHNE, 0, y, r, { dir, look: -Math.PI / 2, mood: "", t });
      c.save(); c.translate(0, y - hoch * r * 1.6); c.rotate(dir * Math.sin(auf * TAU) * 0.22); helmAllein(c, 0, 0, r * 0.92, dir, { mood: "happy", t, v: 0.5 + 0.5 * Math.cos(auf * TAU * 1.5) }); c.restore();
    } else {
      c.save(); c.translate(0, y); const d = nach ? (1 - nach) * 0.16 : 0; c.scale(1 + d, 1 - d); ritter(c, 0, 0, r, { dir, mood: "happy", t, v: nach ? weich((nach - 0.3) / 0.25) * 1.08 : 1.08 }); c.restore();
      if (nach && nach < 1) { klapper(c, 0, y, r * 1.12, -0.75, nach); klapper(c, 0, y, r * 1.12, Math.PI - 0.35, nach); }
    }
  },

  // Reitet auf dem Steckenpferd zur Ehrenrunde, am Ende steigt es und der Wimpel weht
  meister(c, r, k, dir) {
    const t = k * 2.4, end = weich((k - 0.72) / 0.2), gal = Math.sin(t * 9), hop = (1 - end) * Math.abs(gal) * r * 0.3, kipp = lerp(gal * 0.09, -0.24, end);
    c.save(); c.scale(dir, 1); c.lineCap = c.lineJoin = "round";
    c.fillStyle = "rgba(6,14,38,.4)"; c.beginPath(); c.ellipse(0, r * 1.95, r * (1.5 - hop / r), r * 0.2, 0, 0, TAU); c.fill();
    for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; c.globalAlpha = (1 - q) * (1 - end); circ(c, -r * (1.0 + q * 1.1), r * (1.8 - q * 0.3), r * (0.12 + q * 0.2)); c.fillStyle = "#efe3c8"; c.fill(); stroke(c, 2.5); } c.globalAlpha = 1;
    c.translate(0, r * 0.35 - hop - end * r * 0.1); c.rotate(kipp);
    const L = r * 0.09, st = (pts, w, col) => { for (const [d, f] of [[w + L * 2, INK], [w, col]]) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] * r, p[1] * r) : c.moveTo(p[0] * r, p[1] * r)); c.lineWidth = d; c.strokeStyle = f; c.stroke(); } };
    // Lanze vorn, der Wimpel weht nach hinten über den Kopf; am Ende fährt sie hoch
    const lh = lerp(-1.5, -2.75, weich((k - 0.2) / 0.55)), w = i => Math.sin(t * 8 - i * 1.4) * 0.1; st([[1.5, 1.2], [1.5, lh]], r * 0.12, "#e9b873");
    const wim = () => { c.beginPath(); c.moveTo(1.44 * r, lh * r); c.quadraticCurveTo(0.7 * r, (lh - 0.12 + w(1)) * r, -0.35 * r, (lh + 0.02 + w(2)) * r); c.lineTo(0.02 * r, (lh + 0.4 + w(1.6)) * r); c.lineTo(-0.35 * r, (lh + 0.78 + w(2)) * r); c.quadraticCurveTo(0.7 * r, (lh + 0.72 + w(1)) * r, 1.44 * r, (lh + 0.84) * r); c.closePath(); };
    wim(); c.fillStyle = GOLD; c.fill(); stroke(c, L); raute(c, 0.72 * r, (lh + 0.36 + w(1)) * r, r * 0.27, 0, ROT); circ(c, 1.5 * r, lh * r, r * 0.13); c.fillStyle = ROT; c.fill(); stroke(c, L);
    // Stecken und Rad
    st([[-1.05, 1.5], [1.1, 0.75]], r * 0.17, "#e9b873"); circ(c, -1.05 * r, 1.5 * r, r * 0.2); c.fillStyle = ROT; c.fill(); stroke(c, L);
    c.restore();
    c.save(); c.translate(0, r * 0.35 - hop - end * r * 0.1); c.rotate(kipp * dir); ritter(c, -dir * r * 0.12, 0, r, { dir, mood: k > 0.3 ? "happy" : "angry", t }); c.scale(dir, 1); c.lineCap = c.lineJoin = "round";
    // Pferdekopf vor dem Ritter
    c.translate(r * 1.12, r * 0.62); c.rotate(-0.12);
    const H = () => { c.beginPath(); c.moveTo(-r * 0.32, r * 0.42); c.lineTo(-r * 0.36, -r * 0.35); c.lineTo(-r * 0.2, -r * 0.88); c.lineTo(r * 0.02, -r * 0.55); c.quadraticCurveTo(r * 0.5, -r * 0.4, r * 0.82, -r * 0.02); c.quadraticCurveTo(r * 0.9, r * 0.28, r * 0.6, r * 0.28); c.quadraticCurveTo(r * 0.36, r * 0.24, r * 0.22, r * 0.12); c.lineTo(r * 0.26, r * 0.46); c.closePath(); };
    H(); c.lineWidth = L * 3.6; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#fff"; c.fill(); H(); c.fillStyle = "#c97a3a"; c.fill(); stroke(c, L);
    for (let i = 0; i < 4; i++) { circ(c, r * (-0.36 + (i === 0 ? 0.1 : 0)), r * (-0.58 + i * 0.28), r * 0.17); c.fillStyle = "#fff1d0"; c.fill(); stroke(c, L * 0.8); }
    circ(c, r * 0.16, -r * 0.2, r * 0.12); c.fillStyle = "#fff"; c.fill(); stroke(c, L * 0.6); circ(c, r * 0.19, -r * 0.19, r * 0.06); c.fillStyle = INK; c.fill(); circ(c, r * 0.68, r * 0.06, r * 0.045); c.fill();
    c.beginPath(); c.moveTo(-r * 0.18, r * 0.02); c.lineTo(r * 0.42, r * 0.2); c.lineTo(r * 0.52, -r * 0.3); c.lineWidth = L * 1.3; c.strokeStyle = ROT; c.stroke();
    c.restore();
    if (end > 0) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.3, d = r * (1.2 + 0.95 * end + (i % 3) * 0.12); c.globalAlpha = end; raute(c, Math.cos(a) * d * 0.95, -r * 0.1 + Math.sin(a) * d * 1.1, r * 0.15, i, FARBEN[i % 3]); } c.globalAlpha = 1;
  },
};
