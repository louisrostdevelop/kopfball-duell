// Königin Summ: Ihre Frisur ist ein Bienenkorb, und darin wohnt ihre Hofbiene. Gezeichnet wird in Kopfradien (r = 1), der
// Blick geht nach +x, dir = -1 spiegelt.
import { G, INK, TAU, back, blit, clamp, ell, eo, hash, inside, layer, lin, poly, shape, smooth, stuecke } from "../../zeichnen.js";

const GOLD = "#ffc93d", HELL = "#ffe98f", HONIG = "#ffb31f", TIEF = "#e07a00", BRAUN = "#6b3a1a", LILA = "#8b3fe0", FLIEDER = "#c79bff", PINK = "#ff4f8b", FLUEGEL = "#d9f4ff";
const strich = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const punkt = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); };
const wabe = (x, y, s, a = 0, sy = 1) => c => { for (let k = 0; k < 6; k++) { const w = a + k * TAU / 6, px = x + Math.cos(w) * s, py = y + Math.sin(w) * s * sy; if (k) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); };
const mix = (a, b, k) => a + (b - a) * k, zug = (a, b, v) => smooth((v - a) / (b - a)), huepf = (a, b, v) => (v <= a || v >= b ? 0 : Math.sin((v - a) / (b - a) * Math.PI));

// ---------- Was der Kopf vom Feld weiß ----------
// feld() läuft im Spiel vor dem Kopf und legt hier ab, wie er sich bewegt und wie lange ein Tor her ist. Es gilt nur für den
// Kopf genau an dieser Stelle; Köpfe in Menüs und Karten stehen woanders und bekommen davon nichts mit.
const orte = [null, null];
const JUBEL = 3, KNAPP = 1.75;   // Laufzeit von p.moodT nach einem Tor; so lange dauert die Szene (die Zeitlupe danach ist herausgerechnet)
const ort = (x, y) => orte.find(q => q && q.x === x && q.y === y);

/** Stimmung, Bewegung und Tor-Szene in wenigen Zahlen: daraus zeichnet sich alles andere */
function haltung(c, x, y, r, dir, lw, o) {
  const M = c.getTransform(), px = r * Math.hypot(M.a, M.b), t = o.t ?? 0.4, m = o.mood || (o.effort ? "angry" : ""), q = ort(x, y), P = o.pose;
  const h = { m, t, dir, L: Math.min(lw / r, px < 17 ? 0.115 : 0.15), klein: px < 17, fein: px >= 26, blink: o.blink, look: o.look, hoch: 1, breit: 1, neig: 0, fuehl: 0.1, krX: 0.03, krY: 0, krA: 0.16, krG: 1, frei: null, biene: 1, licht: 0, fl: 0.05 + Math.sin(t * 5) * 0.05, bote: null, tuch: 0, zwinker: false };
  if (m === "happy") { h.hoch = 1.05; h.fuehl = 0.35; h.krY = Math.abs(Math.sin(t * 5)) * 0.1; h.krA = 0.1; h.fl += 0.2; }
  if (m === "sad") { h.hoch = 0.74; h.neig = -0.2; h.fuehl = -1; h.krA = -0.5; h.krX = -0.1; h.biene = 0.45; h.fl = -0.32 + Math.sin(t * 2) * 0.02; }
  if (m === "angry") { h.hoch = 0.94; h.breit = 1.1; h.neig = 0.06; h.fuehl = 0; h.krA = 0.34; h.krX = 0.1; h.fl += 0.16 + Math.sin(t * 17) * 0.03; }
  if (q) {
    h.spiel = true;
    h.krA += clamp(q.kipp * dir, -0.5, 0.5); h.krX += clamp(q.kipp * dir, -0.5, 0.5) * 0.1; h.krY += Math.max(0, q.hub); h.neig += clamp(q.kipp * dir, -0.4, 0.4) * 0.22; h.fuehl += clamp(q.hub * 1.6, -0.2, 0.5);
    if (q.luft) h.fl += clamp(q.vy / 1400, -0.25, 0.45); else if (Math.abs(q.vx) > 60) h.fl += Math.sin(t * 15) * 0.09;
    if (q.k !== null) (m === "happy" ? tor : m === "sad" ? gegentor : () => {})(h, q.calm ? 0.95 : q.k, q.calm);
  } else if (o.t === undefined) { h.hoch = Math.min(1, h.hoch) * 0.74; h.krY = -0.09; h.menue = true; }   // Karten in den Menüs schneiden bei 1,85 r ab
  h.vorrat = h.spiel ? 1 : o.t && m === "angry" && r > 90 ? 2.6 : 0;
  if (P) Object.assign(h, P);
  return h;
}
/** Tor: Der Korb staucht sich und schnellt hoch, die Krone fliegt, die Hofbiene schießt heraus, fängt sie und setzt sie schief auf */
function tor(h, k, calm) {
  const zu = zug(0, 0.12, k) * (1 - zug(0.14, 0.2, k)), auf = huepf(0.16, 0.5, k), plumps = huepf(0.98, 1.16, k);
  h.hoch = 1.05 - 0.45 * zu + 0.42 * auf - 0.25 * plumps; h.breit = 1 + 0.12 * zu - 0.06 * auf + 0.08 * plumps; h.staunen = k < 0.2; h.fl = 0.1 + 0.4 * auf + (k > 0.5 ? 0.18 + Math.sin(h.t * 9) * 0.1 : 0);
  const flug = eo((k - 0.16) / 0.3) * (1 - smooth((k - 0.58) / 0.4)), sitzt = k >= 0.98 && !calm;
  h.krY = 0.95 * flug + 0.12 * huepf(1.0, 1.2, k); h.krX = 0.03 - 0.22 * flug - 0.12 * zug(0.7, 0.95, k); h.krA = sitzt || calm ? -0.5 : k < 0.58 ? 0.16 - TAU * eo((k - 0.16) / 0.42) * (k > 0.16 ? 1 : 0) : 0.16 - 0.66 * zug(0.58, 0.95, k);
  if (calm) { h.krY = 0; h.krX = -0.09; h.bote = { x: -1.3, y: -1.55 }; h.biene = 0; return; }
  h.biene = k < 0.16 ? 1 : k > KNAPP - 0.2 ? zug(KNAPP - 0.2, KNAPP, k) : 0;
  if (k < 0.16 || k > KNAPP - 0.15) return;
  // Weg der Hofbiene: aus dem Loch, im Bogen hinter dem Korb hoch, an die Krone, dann daneben schweben
  const a = eo((k - 0.16) / 0.24), g = zug(0.4, 0.58, k), w = zug(0.99, 1.25, k), kr = [h.krX - 0.05, -2.36 - h.krY];
  let x = mix(0.12, 1.25, a), y = mix(-0.95, -1.75, a) - 0.35 * Math.sin(a * Math.PI); x = mix(x, kr[0], g); y = mix(y, kr[1], g) - 0.3 * Math.sin(g * Math.PI);
  x = mix(x, -1.32, w); y = mix(y, -1.5 + Math.sin(k * 14) * 0.07, w) - 0.25 * Math.sin(w * Math.PI);
  h.bote = { x, y, a: k < 0.4 ? -0.6 : 0, dir: k > 0.45 && k < 1.02 ? -1 : 1, spur: k < 0.62 ? 1 - zug(0.45, 0.62, k) : 0, kq: a };
}
/** Gegentor: Korb sackt, Krone rutscht, das Loch ist leer. Dann lugt die Hofbiene, kommt heraus und tupft die Honigträne ab */
function gegentor(h, k, calm) {
  const s = back(k / 0.3); h.hoch = mix(1, 0.7, s); h.neig = -0.22 * s; h.krA = mix(0.16, -0.78, s); h.krX = mix(0.03, -0.24, s); h.krY = 0.1 * huepf(0, 0.18, k);
  h.biene = calm ? 0 : k < 0.32 ? 1 - zug(0, 0.06, k) : zug(0.32, 0.45, k) * 0.62 * (1 - zug(0.62, 0.68, k)); h.schuechtern = true;
  if (calm || (k > 0.66 && k < KNAPP)) { const w = calm ? 1 : zug(0.66, 0.92, k); h.bote = { x: mix(0.12, -1.22, w), y: mix(-0.8, 0.12, w) - 0.5 * Math.sin(w * Math.PI), dir: w < 0.5 ? -1 : 1, a: 0.05, traurig: true }; h.tuch = calm ? 1 : zug(0.9, 1, k); h.tupf = Math.sin(k * 16) * 0.03; }
}

// ---------- Teile auf Vorrat ----------
/** Teil des Kopfs: im Spiel und im Namensband des Supers (h.vorrat = Auflösung) einmal gemalt und dann aufkopiert (die feinen Linien kosten sonst zu viel), sonst direkt */
function teil(c, h, name, [x0, y0, x1, y1], malen) {
  if (!h.vorrat) { malen(c); return; }
  const l = layer(`biene-${name}-${h.klein ? 0 : h.fein ? 2 : 1}${h.dir}${h.spiel ? "" : "-band"}`, x0 * 54, y0 * 54, x1 * 54, y1 * 54, q => { q.scale(54, 54); malen(q); }, h.vorrat);
  c.save(); c.scale(1 / 54, 1 / 54); blit(c, l); c.restore();
}

// ---------- Hofbiene ----------
/** Kleine Hofbiene; s = Radius des Köpfchens. kopf: nur der Kopf (im Flugloch); mund: froh, traurig, boese; tuch: Taschentuch */
function hofbiene(c, x, y, s, { t = 0, a = 0, dir = 1, kopf = false, mund = "", tuch = 0, tupf = 0, fein = true, horn = false } = {}) {
  const L = s * 0.17;
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.rotate(a); c.lineJoin = c.lineCap = "round"; const l = L / s;
  if (!kopf) {
    const f = Math.sin(t * 16) * 0.16, leib = q => { q.moveTo(-1.95, 0.2); q.quadraticCurveTo(-1.35, -0.78, -0.3, -0.66); q.lineTo(-0.3, 0.84); q.quadraticCurveTo(-1.4, 1.05, -1.95, 0.2); q.closePath(); };
    const fl = q => { for (const [w, g] of [[-0.75 - f, 0.85], [0.02 + f, 1]]) { const cw = Math.cos(w), sw = Math.sin(w); q.moveTo(-0.55, -0.5); q.ellipse(-0.55 + sw * 0.85 * g, -0.55 - cw * 0.85 * g, 0.44 * g, 0.86 * g, w, 0, TAU); } };
    c.beginPath(); fl(c); leib(c); c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU); strich(c, l * 3.1, "#fff");
    shape(c, fl, FLUEGEL, INK, l); shape(c, leib, GOLD, null);
    inside(c, leib, () => { c.fillStyle = BRAUN; c.fillRect(-1.12, -1, 0.34, 2.2); c.fillRect(-1.68, -1, 0.27, 2.2); }); shape(c, leib, null, INK, l);
  }
  c.beginPath(); for (const q of [-0.25, 0.4]) { c.moveTo(q, -0.85); c.quadraticCurveTo(q * 1.1, -1.35, q * 1.7 + 0.1, -1.4); } strich(c, l);
  shape(c, ell(0, 0, 1), fein ? "#ffd95e" : GOLD, INK, l);
  if (mund === "froh") { c.beginPath(); for (const q of [-0.12, 0.52]) { c.moveTo(q - 0.2, 0); c.arc(q, 0.02, 0.2, Math.PI, 0); } strich(c, l); }
  else for (const q of [-0.14, 0.52]) { shape(c, ell(q, -0.08, 0.25, 0.32), "#fff", INK, l * 0.5); punkt(c, q + 0.08, mund === "traurig" ? 0.02 : -0.05, 0.15, INK); }
  if (mund === "boese") { c.beginPath(); c.moveTo(-0.45, -0.55); c.lineTo(0.08, -0.28); c.moveTo(0.85, -0.55); c.lineTo(0.35, -0.28); strich(c, l * 1.1); }
  punkt(c, -0.45, 0.36, 0.17, "rgba(255,90,60,.45)");
  c.beginPath(); if (mund === "traurig" || mund === "boese") c.arc(0.22, 0.66, 0.2, Math.PI * 1.15, Math.PI * 1.85); else c.arc(0.22, 0.32, 0.22, 0.15, Math.PI - 0.15); strich(c, l * 0.85);
  if (tuch) { c.save(); c.translate(0.95 + tupf * 4, 0.35); c.scale(tuch, tuch); shape(c, q => { q.moveTo(-0.35, 0); q.quadraticCurveTo(0.3, -0.5, 1.5, -0.35); q.quadraticCurveTo(1.25, 0.1, 1.45, 0.65); q.quadraticCurveTo(0.8, 0.45, 0.45, 0.8); q.quadraticCurveTo(0.2, 0.2, -0.35, 0); }, FLIEDER, INK, l); c.restore(); }
  if (horn) { const f = q => { q.moveTo(0.75, 0.3); q.lineTo(1.9, 0.02); q.quadraticCurveTo(2.35, -0.1, 2.5, -0.62); q.lineTo(2.78, 0.75); q.quadraticCurveTo(2.4, 0.42, 1.95, 0.42); q.lineTo(0.8, 0.52); q.closePath(); }; shape(c, f, null, "#fff", l * 3); shape(c, f, HELL, INK, l); }
  c.restore();
}

/** Hofbiene auf dem Feld aus dem Vorrat, drei Flügelschläge; Größe 22 */
function flieger(c, x, y, t, o) {
  const k = [0, 1, 2, 1][Math.floor(t * 12) & 3], l = layer(`biene-flieger${k}${o.mund || ""}${o.horn ? "h" : ""}`, -56, -62, 68, 36, q => hofbiene(q, 0, 0, 22, { t: [-0.098, 0, 0.098][k], mund: o.mund, horn: o.horn }));
  c.save(); c.translate(x, y); c.scale(o.dir || 1, 1); c.rotate(o.a || 0); blit(c, l); c.restore();
}

// ---------- Teile des Kopfs ----------
const BREITE = [0.93, 0.77, 0.6, 0.42], HOCH = [0.17, 0.155, 0.145, 0.12];   // halbe Maße der Stufen in Ruhe
/** Lage der vier Korbstufen von unten nach oben: x, y, halbe Breite w, halbe Höhe q */
function stufen(h) {
  const B = BREITE, H = HOCH, out = []; let y = -0.63;
  for (let k = 0; k < 4; k++) {
    const u = k / 3, q = H[k] * mix(1, h.hoch, 0.65);
    out.push({ x: h.neig * u * u * 1.6 + 0.015 * k, y, w: B[k] * h.breit, q, a: h.neig * u });
    if (k < 3) y -= (H[k] + H[k + 1]) * h.hoch + 0.012;
  }
  return out;
}
const stufe = (R, m = 0) => c => { const { w, q } = R, e = q * 0.62, W = w + m, Q = q + m; if (c.roundRect) c.roundRect(-W, -Q, W * 2, Q * 2, e + m); else c.rect(-W, -Q, W * 2, Q * 2); };
const anStufe = (c, R, fn) => { c.save(); c.translate(R.x, R.y); c.rotate(R.a); fn(); c.restore(); };
/** Fuß der Krone auf der obersten Stufe */
function kroneOrt(R, h) { const s = R[3]; return [s.x + h.krX + Math.sin(s.a) * 0.1, s.y - s.q * 0.72 - h.krY, s.a + h.krA]; }
const ZACKEN = [[-0.47, -0.36], [0, -0.5], [0.47, -0.36]];
const kronePfad = c => { c.moveTo(-0.35, 0.03); c.lineTo(-0.45, -0.31); c.lineTo(-0.2, -0.17); c.lineTo(0, -0.44); c.lineTo(0.2, -0.17); c.lineTo(0.45, -0.31); c.lineTo(0.35, 0.03); c.quadraticCurveTo(0, 0.12, -0.35, 0.03); c.closePath(); };
function krone(c, h, [x, y, a], weiss) {
  const g = (h.klein ? 1.15 : 1) * (h.menue ? 0.78 : 1), L = h.L / g;
  c.save(); c.translate(x, y); c.rotate(a); c.scale(g * h.krG, g * h.krG);
  if (weiss) { c.beginPath(); kronePfad(c); strich(c, L * 3.1, "#fff"); for (const [u, v] of ZACKEN) punkt(c, u, v, 0.085 + L * 1.3, "#fff"); c.restore(); return; }
  teil(c, h, "krone", [-0.65, -0.68, 0.65, 0.2], c2 => kroneMalen(c2, h, L)); c.restore();
}
function kroneMalen(c, h, L) {
  shape(c, kronePfad, lin(c, -0.45, 0.08, [[0, "#fff7b8"], [0.5, "#ffe14d"], [1, "#ffa800"]]), INK, L * 0.9);
  for (const [u, v] of ZACKEN) shape(c, ell(u, v, h.klein ? 0.1 : 0.085), h.klein ? "#fff3a0" : FLIEDER, INK, L * 0.7);
  if (!h.klein) { shape(c, wabe(0, -0.1, 0.12, Math.PI / 6), LILA, INK, L * 0.6); c.beginPath(); c.moveTo(-0.05, -0.14); c.lineTo(0.0, -0.17); strich(c, L * 0.45, "#fff"); }
}
const obenF = c => { c.moveTo(0, 0.24); c.bezierCurveTo(0.08, -0.4, 0.42, -1.0, 0.86, -0.98); c.bezierCurveTo(1.32, -0.92, 1.22, -0.06, 0.72, 0.14); c.bezierCurveTo(0.42, 0.26, 0.2, 0.28, 0, 0.24); c.closePath(); };
const untenF = c => { c.moveTo(0, 0.05); c.bezierCurveTo(0.45, -0.02, 0.95, 0.16, 0.9, 0.46); c.bezierCurveTo(0.84, 0.76, 0.32, 0.7, 0, 0.4); c.closePath(); };
const ZELLEN = [[0.4, -0.02], [0.4, -0.306], [0.648, -0.163], [0.648, -0.449], [0.648, -0.735], [0.896, -0.02], [0.896, -0.306], [0.896, -0.592]];   // ganze Zellen, damit nichts beschnitten werden muss
/** Wabenflügel, stehen wie ein Kragen hinter dem Kopf */
function fluegel(c, h, s) {
  c.save(); const g0 = h.menue ? 0.78 : 0.94; c.translate(s * 0.56, 0.12); c.scale(s * g0, g0); c.rotate(-h.fl * 0.8);
  teil(c, h, "fluegel", [-0.2, -1.2, 1.4, 0.9], c2 => fluegelMalen(c2, h)); c.restore();
}
function fluegelMalen(c, h) {
  c.beginPath(); untenF(c); obenF(c); strich(c, h.L * 3.1, "#fff");
  const g = c.createLinearGradient(0.1, 0.3, 1, -0.9); g.addColorStop(0, "#79c8f2"); g.addColorStop(0.5, FLUEGEL); g.addColorStop(1, "#f6feff");
  for (const f of [untenF, obenF]) {
    shape(c, f, g, null);
    if (h.fein) { c.beginPath(); for (const [x, y] of f === obenF ? ZELLEN : [[0.5, 0.32], [0.72, 0.42]]) wabe(x, y, f === obenF ? 0.165 : 0.127)(c); strich(c, h.L * 0.42, "rgba(40,120,190,.42)"); if (f === obenF) { c.beginPath(); c.moveTo(0.36, -0.55); c.quadraticCurveTo(0.56, -0.84, 0.82, -0.86); strich(c, h.L * 1.1, "#fff"); } }
    shape(c, f, null, INK, h.L * 0.95);
  }
}
/** Fühler: neugierig hoch, hängend oder im Zickzack */
function fuehler(c, h) {
  const f = h.fuehl, w = Math.sin(h.t * 4) * 0.04, boese = h.m === "angry", enden = [];
  const weg = q => { for (const s of [-1, 1]) {
    const ex = s * (f < 0 ? mix(1.12, 1.36, -f) : 1.12 + 0.03 * f) + w * 0.6, ey = (f < 0 ? mix(-1.5, -0.98, -f) : -1.5 - f * 0.22) + w * s; enden[s > 0 ? 1 : 0] = [ex, ey];
    q.moveTo(s * 0.62, -0.7); if (boese) { q.lineTo(s * 1.2, -1.02); q.lineTo(s * 0.92, -1.26); q.lineTo(ex, ey); } else q.quadraticCurveTo(s * (0.78 + Math.max(0, -f) * 0.36), -1.45 - Math.max(0, -f) * 0.18, ex, ey);
  } };
  const R = h.klein ? 0.17 : 0.14;
  c.beginPath(); weg(c); strich(c, h.L * 4.1, "#fff"); for (const [x, y] of enden) punkt(c, x, y, R + h.L * 1.6, "#fff");
  c.beginPath(); weg(c); strich(c, h.L * 1.5);
  for (const [x, y] of enden) { shape(c, ell(x, y, R), LILA, INK, h.L * 0.85); if (!h.klein) punkt(c, x - 0.045 * h.dir, y - 0.05, 0.038, "#fff"); }
}
/** Der Korb: gerade Stufen aus geflochtenem Stroh, dazwischen dunkle Schattenringe; licht: Honiglicht aus den Fugen */
function korb(c, h, R) {
  const L = h.L;
  shape(c, q => { for (let k = 0; k < 3; k++) { const a = R[k], b = R[k + 1], w = b.w * 0.93; q.rect((a.x + b.x) / 2 - w, b.y, w * 2, a.y - b.y); } }, h.licht > 0.05 ? "#fffbe0" : BRAUN, INK, L * 0.8);
  for (let k = 3; k >= 0; k--) anStufe(c, R[k], () => {
    if (!h.vorrat) { stufeMalen(c, h, R[k], k); return; }
    const w = BREITE[k], q = HOCH[k]; c.scale(R[k].w / w, R[k].q / q); teil(c, h, "stufe" + k, [-w - 0.08, -q - 0.08, w + 0.08, q + 0.08], c2 => stufeMalen(c2, h, { w, q }, k));
  });
}
function stufeMalen(c, h, R, k) {
  const { w, q } = R, L = h.L;
  shape(c, stufe(R), lin(c, -q, q, k % 2 ? [[0, "#8a4a1e"], [0.5, "#5f2f12"], [1, "#43200c"]] : [[0, "#fff3ad"], [0.5, GOLD], [1, "#f0a01c"]]), null);
  if (h.fein) {
    c.beginPath(); const n = Math.round(w / 0.115); for (let i = -n; i < n; i++) { const x = (i + 0.5) * w / n; c.moveTo(x - 0.045, q * 0.72); c.quadraticCurveTo(x - 0.03, -q * 0.1, x + 0.05, -q * 0.62); } strich(c, L * 0.42, "rgba(160,72,0,.55)");
    c.beginPath(); c.moveTo(-w * 0.82 * h.dir, -q * 0.42); c.lineTo(-w * 0.35 * h.dir, -q * 0.52); strich(c, L * 0.7, "#fffbe0");
  }
  if (!h.klein) inside(c, stufe(R), () => { c.fillStyle = "rgba(107,58,26,.8)"; c.fillRect(-w, q * 0.7, w * 2, q * 0.4); });
  shape(c, stufe(R), null, INK, L * 0.95);
}
/** Bogenförmiges Flugloch, die Hofbiene schaut heraus */
function flugloch(c, h, R) {
  const x = mix(R[1].x, R[2].x, 0.35) + 0.13, y = mix(R[1].y, R[2].y, 0.32), g = h.klein ? 1.1 : 1, sy = clamp(h.hoch, 0.72, 1.15);
  c.save(); c.translate(x, y); c.rotate(R[1].a); c.scale(g, g * sy);
  const loch = q => { q.moveTo(-0.29, 0.2); q.lineTo(-0.29, -0.01); q.arc(0, -0.01, 0.29, Math.PI, 0); q.lineTo(0.29, 0.2); q.closePath(); };
  if (h.klein) { shape(c, loch, "#fff3b0", INK, h.L * 0.9); c.restore(); return; }
  const ganz = h.biene >= 1 && !(h.licht > 0.05); if (ganz) teil(c, h, "loch" + h.m, [-0.45, -0.46, 0.45, 0.36], c2 => lochMalen(c2, h, loch)); else lochMalen(c, h, loch); c.restore();
}
function lochMalen(c, h, loch) {
  c.beginPath(); loch(c); strich(c, h.L * 2.6); shape(c, loch, h.licht > 0.05 ? "#fff3b0" : "#4a1a08", "#fff0a0", h.L * 0.85);
  if (h.biene > 0.02) inside(c, loch, () => { const s = 0.18; hofbiene(c, 0.0, mix(0.44, 0.05, Math.min(1, h.biene)), s, { t: h.t, kopf: true, fein: h.fein, mund: h.m === "happy" ? "froh" : h.m === "sad" ? "traurig" : h.m === "angry" ? "boese" : "" }); });
}
/** Pony aus flüssigem Honig, tropft neben den Augen herunter */
function pony(c, h) {
  teil(c, h, "pony" + (h.m === "sad"), [-1.02, -1.02, 1.02, 0.5], c2 => ponyMalen(c2, h));
}
function ponyMalen(c, h) {
  const d = (h.spiel ? 0 : Math.sin(h.t * 1.7) * 0.02) + (h.m === "sad" ? 0.08 : 0), R = 1 - h.L * 0.4;
  if (h.klein) { inside(c, ell(0, 0, 1 - h.L), () => shape(c, q => { q.rect(-1, -1, 2, 0.7); q.rect(-1, -0.4, 0.28, 0.5); }, "#ff9f1a", null)); return; }
  const p = q => { q.moveTo(-1.1, -0.3); q.lineTo(-0.94, -0.12); q.quadraticCurveTo(-0.9, 0.2 + d, -0.8, 0.2 + d); q.quadraticCurveTo(-0.7, 0.2 + d, -0.69, -0.02); q.quadraticCurveTo(-0.67, -0.3, -0.54, -0.34); q.quadraticCurveTo(-0.46, -0.36, -0.43, -0.26); q.quadraticCurveTo(-0.36, -0.12 + d, -0.29, -0.28); q.quadraticCurveTo(-0.22, -0.46, 0.1, -0.46); q.quadraticCurveTo(0.62, -0.46, 0.72, -0.24); q.quadraticCurveTo(0.8, 0.0 - d, 0.88, -0.14); q.quadraticCurveTo(0.92, -0.26, 1.1, -0.36); q.lineTo(1, -1); q.lineTo(-1, -1); q.closePath(); };
  inside(c, ell(0, 0, R), () => {
    shape(c, p, lin(c, -0.6, 0.2, [[0, "#ffab1a"], [0.55, HONIG], [1, "#ff9410"]]), INK, h.L * 0.85);
    c.beginPath(); c.moveTo(-0.83, -0.24); c.quadraticCurveTo(-0.83, 0.0, -0.8, 0.08 + d); c.moveTo(-0.37, -0.36); c.lineTo(-0.36, -0.29); c.moveTo(0.79, -0.32); c.lineTo(0.8, -0.2); strich(c, h.L * 0.7, "#fffbe0");
  });
}
/** Ganz klein zählt nur, was man wirklich sieht: Augen, Lider, Mund */
function gesichtKlein(c, h) {
  const m = h.m, w = h.L * 0.8;
  for (const s of [-1, 1]) {
    const x = 0.18 + s * 0.36, y = 0.12;
    if (m === "happy" || h.blink) { c.beginPath(); if (m === "happy") c.arc(x, y + 0.1, 0.22, Math.PI, 0); else c.arc(x, y - 0.06, 0.22, 0, Math.PI); strich(c, w * 1.25); continue; }
    shape(c, ell(x, y, 0.3, 0.33), "#fff", null); punkt(c, x + 0.1, y + 0.06, 0.17, m ? INK : "#5a24a8"); if (!m) continue;
    const k = m === "angry" ? 0.17 : m === "sad" ? -0.16 : 0, v = y - 0.24; c.beginPath(); c.moveTo(x - 0.27, v + s * k); c.lineTo(x + 0.27, v - s * k); strich(c, w * (m === "angry" ? 1.6 : 1.3), m === "angry" ? INK : LILA);
  }
  c.beginPath();
  if (m === "happy") { c.arc(0.16, 0.46, 0.27, 0, Math.PI); c.closePath(); c.fillStyle = "#8a1238"; c.fill(); strich(c, w * 0.7); }
  else if (m === "sad") { c.arc(0.16, 0.76, 0.2, Math.PI * 1.1, Math.PI * 1.9); strich(c, w * 1.4); }
  else if (m === "angry") { c.moveTo(-0.06, 0.62); c.lineTo(0.38, 0.62); strich(c, w * 1.9); }
  else { c.moveTo(-0.02, 0.6); c.quadraticCurveTo(0.2, 0.72, 0.4, 0.5); strich(c, w * 1.6, "#d81e6a"); }
}
/** Waben am unteren Gesichtsrand */
function kinn(c, L) {
  inside(c, ell(0, 0, 1 - L), () => {
    const Z = [[-0.8, 0.52, 1], [-0.52, 0.68, 0], [-0.52, 1.0, 1], [-0.24, 0.84, 1], [0.6, 1.0, 0], [0.88, 0.52, 0], [0.88, 0.84, 1], [0.04, 1.0, 0], [0.6, 0.68, 1]];
    c.beginPath(); for (const [x, y, v] of Z) if (v) wabe(x, y, 0.178)(c); c.fillStyle = "rgba(255,168,24,.75)"; c.fill();
    c.beginPath(); for (const [x, y] of Z) wabe(x, y, 0.178)(c); strich(c, L * 0.42, "rgba(196,104,0,.75)");
  });
}
function gesicht(c, h) {
  const L = h.L, m = h.staunen ? "staunen" : h.m;
  if (!h.klein) teil(c, h, "kinn", [-1, 0.2, 1, 1], c2 => kinn(c2, L));
  if (h.klein) { gesichtKlein(c, h); return; }
  const fx = 0.16, ey = 0.06, look = h.look ?? (h.dir > 0 ? 0.15 : Math.PI - 0.15), lx = Math.cos(look) * h.dir, ly = Math.sin(look);
  for (const s of [-1, 1]) {
    const x = fx + s * 0.3, eb = 0.225, eh = m === "staunen" ? 0.31 : 0.27, zu = h.blink || (h.zwinker && s > 0);
    const wimpern = (y, k = 1) => { c.beginPath(); c.moveTo(x + s * eb * 0.75, y); c.lineTo(x + s * eb * 1.42, y - 0.13 * k); c.moveTo(x + s * eb * 0.95, y + 0.08); c.lineTo(x + s * eb * 1.62, y + 0.02 * k); strich(c, L * 0.9); };
    if (zu || m === "happy") {
      if (zu && m !== "happy") { c.beginPath(); c.arc(x, ey - 0.12, eb, Math.PI * 0.16, Math.PI * 0.84); strich(c, 0.13, "#a566ef"); }
      c.beginPath(); if (m === "happy") c.arc(x, ey + 0.1, eb * 0.95, Math.PI * 1.06, Math.PI * 1.94); else c.arc(x, ey - 0.05, eb, Math.PI * 0.1, Math.PI * 0.9); strich(c, L * 1.25); wimpern(ey + (m === "happy" ? 0 : 0.06), m === "happy" ? 1 : -0.4); continue;
    }
    wimpern(ey - 0.09, m === "sad" ? 0.3 : 1);
    const auge = ell(x, ey, eb, eh); shape(c, auge, "#fff", null);
    inside(c, auge, () => {
      const g = m === "staunen" ? 0.8 : 1, px = x + lx * 0.085, py = ey + 0.035 + ly * 0.07 + (m === "sad" ? 0.05 : 0);
      punkt(c, px, py, 0.155 * g, LILA); punkt(c, px, py, 0.1 * g, INK); punkt(c, px - 0.05 * h.dir, py - 0.06, 0.045, "#fff");
      const lid = { "": s > 0 ? 0.3 : 0.39, staunen: 0, sad: 0.36, angry: 0.38 }[m], k = m === "angry" ? 0.13 : m === "sad" ? -0.12 : -0.02, y = ey - eh + 2 * eh * lid;
      if (lid) { shape(c, poly([[x - 0.3, ey - 0.4], [x + 0.3, ey - 0.4], [x + 0.3, y - s * k], [x - 0.3, y + s * k]]), "#a566ef", null); c.beginPath(); c.moveTo(x - 0.3, y + s * k); c.lineTo(x + 0.3, y - s * k); strich(c, L * 1.15); }
    });
    shape(c, auge, null, INK, L * 0.8);
  }
  // Brauen: im Normalfall ist die vordere hochgezogen
  if (m !== "staunen") for (const s of [-1, 1]) {
    const x = fx + s * 0.3, y = (m === "angry" ? -0.19 : m === "happy" ? -0.2 : -0.26) - (s > 0 && !m ? 0.09 : 0), k = m === "angry" ? 0.11 : m === "sad" ? -0.1 : 0;
    c.beginPath(); c.moveTo(x - s * 0.17, y + k); c.quadraticCurveTo(x + s * 0.02, y - (m === "angry" ? 0 : 0.1), x + s * 0.21, y - k + 0.01); strich(c, L * 1.2, BRAUN);
  }
  const mx = 0.18, my = 0.54;
  if (m === "happy") {
    const maul = q => { q.moveTo(mx - 0.29, my - 0.08); q.quadraticCurveTo(mx, my + 0.02, mx + 0.3, my - 0.1); q.quadraticCurveTo(mx + 0.23, my + 0.3, mx, my + 0.3); q.quadraticCurveTo(mx - 0.22, my + 0.29, mx - 0.29, my - 0.08); q.closePath(); };
    shape(c, maul, "#8a1238", null); inside(c, maul, () => { shape(c, ell(mx, my + 0.3, 0.17, 0.12), PINK, null); c.beginPath(); c.moveTo(mx - 0.3, my - 0.1); c.quadraticCurveTo(mx, my, mx + 0.31, my - 0.12); strich(c, 0.15, "#fff"); }); shape(c, maul, null, INK, L);
  } else if (m === "sad") {
    c.beginPath(); c.moveTo(mx - 0.18, my + 0.13); c.quadraticCurveTo(mx, my - 0.12, mx + 0.19, my + 0.11); strich(c, L * 2); strich(c, L * 0.7, PINK);
    const f = (h.t * 0.45) % 1, y = 0.36 + f * 0.26, x = -0.25 - f * 0.05; if (!h.tuch) { shape(c, q => { q.moveTo(x, y - 0.19); q.quadraticCurveTo(x - 0.15, y + 0.04, x, y + 0.08); q.quadraticCurveTo(x + 0.15, y + 0.04, x, y - 0.19); }, HONIG, INK, L * 0.7); punkt(c, x - 0.03, y - 0.01, 0.025, "#fff"); }
  } else if (m === "angry") {
    const z = q => { q.moveTo(mx - 0.24, my + 0.12); q.quadraticCurveTo(mx - 0.02, my - 0.18, mx + 0.27, my + 0.04); q.quadraticCurveTo(mx + 0.04, my + 0.2, mx - 0.24, my + 0.12); q.closePath(); }; shape(c, z, "#fff", INK, L); c.beginPath(); c.moveTo(mx - 0.06, my - 0.03); c.lineTo(mx - 0.05, my + 0.13); c.moveTo(mx + 0.1, my - 0.03); c.lineTo(mx + 0.11, my + 0.11); strich(c, L * 0.5);
  } else if (m === "staunen") { shape(c, ell(mx, my + 0.06, 0.11, 0.15), "#8a1238", INK, L * 1.6); }
  else {   // schiefes, freches Lächeln mit Grübchen
    const l = q => { q.moveTo(mx - 0.17, my + 0.03); q.quadraticCurveTo(mx + 0.1, my + 0.09, mx + 0.29, my - 0.13); q.quadraticCurveTo(mx + 0.24, my + 0.23, mx + 0.03, my + 0.21); q.quadraticCurveTo(mx - 0.12, my + 0.19, mx - 0.17, my + 0.03); q.closePath(); };
    shape(c, l, PINK, INK, L * 0.95); c.beginPath(); c.moveTo(mx - 0.04, my + 0.075); c.quadraticCurveTo(mx + 0.12, my + 0.07, mx + 0.22, my - 0.02); strich(c, L * 0.85, "#fff"); c.beginPath(); c.arc(mx + 0.3, my - 0.14, 0.08, -0.9, 0.9); strich(c, L * 0.7);
  }
  if (h.fein && m !== "happy") shape(c, wabe(0.5, 0.58, 0.035), BRAUN, null);
}

// ---------- Honigteppich ----------
const ROLLE0 = 0.35, ROLLE = 2100, FALTE = 0.15, ZUG = 0.3;
/** Stand des Teppichs zur Zeit T: vorn (Kante der Rolle), zieh 0..1, Rand links */
function teppichStand(b, T) {
  const L = b.fxTX, z = clamp((T - b.fxDX) / ZUG, 0, 1);
  return { L, z, vorn: Math.min(L, Math.max(0, ROLLE * (T - ROLLE0))) * (1 - z * z), liegt: T >= ROLLE0 + L / ROLLE, falte: clamp((T - (b.fxDX - FALTE)) / FALTE, 0, 1) };
}
/** Höhe der Falten an der Stelle x: Ansage am Anfang, beim Zug läuft eine Welle durch */
const welle = (x, S, T) => (S.z > 0 ? -Math.max(0, Math.sin(x * 0.03 - T * 34)) * 30 * Math.min(1, S.z * 5) : S.falte > 0 ? -Math.max(0, Math.sin(x * 0.055 + S.falte * 3)) * 20 * S.falte * clamp(1 - x / 330, 0, 1) : 0);
function teppich(c, S, T, hi) {
  const e = S.vorn, a0 = -30 - S.z * 40; if (e < 6) return;
  const n = Math.max(2, Math.ceil((e - a0) / 22)), X = i => a0 + (e - a0) * i / n, oben = X0 => -13 + welle(X0, S, T), w = i => oben(X(i));
  const form = q => {
    q.moveTo(a0, w(0)); for (let i = 1; i <= n; i++) q.lineTo(X(i), w(i)); q.lineTo(e + 4, 19 + w(n) + 13);
    for (let i = n; i > 0; i--) { const x1 = X(i), x0 = X(i - 1), d = [20, 7, 27, 11, 15][i % 5], y = 32 + w(i - 1); q.bezierCurveTo(x1 - 2, y + d - 13, x0 + 6, y + d - 13, x0, y - 13); } q.closePath();
  };
  shape(c, ell((a0 + e) / 2, 20, (e - a0) / 2 + 46, 24), "rgba(255,196,40,.28)", null);
  shape(c, form, null, INK, 12); shape(c, form, lin(c, -16, 34, [[0, HELL], [0.35, GOLD], [0.7, HONIG], [1, TIEF]]), null);
  // Waben: ein Pfad für alle
  c.beginPath(); const s = 15; for (let x = a0 + 16, i = 0; x < e - 6; x += s * 1.55, i++) wabe(x, 1 + (i % 2 ? 8 : -2) + welle(x, S, T), s, 0, 0.55)(c); strich(c, 3.2, "rgba(176,84,0,.7)");
  if (hi) { c.beginPath(); for (let x = a0 + 16, i = 0; x < e - 6; x += s * 1.55, i++) if (i % 3 === 0) wabe(x, 1 + (i % 2 ? 8 : -2) + welle(x, S, T), s * 0.75, 0, 0.55)(c); c.fillStyle = "rgba(255,246,180,.85)"; c.fill(); }
  c.beginPath(); for (let i = 0; i <= n; i++) if (i) c.lineTo(X(i), w(i) + 4.5); else c.moveTo(X(i) + 6, w(i) + 4.5); strich(c, 4, "#fffbe0");
  // lila Fransen am Anfang
  c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(a0, -9 + k * 9 + w(0) + 13 - 11); c.lineTo(a0 - 24, -10 + k * 10.5 + w(0) + 13 - 11 + Math.sin(T * 9 + k) * 2); } strich(c, 11); strich(c, 6, LILA);
}
/** Honigrolle am vorderen Ende: wird kleiner, je mehr Teppich schon liegt */
function rolle(c, S, T, zu) {
  const k = S.L ? S.vorn / S.L : 0, R = (S.z > 0 ? 24 : mix(50, 24, k)) * zu; if (R < 3) return;
  c.save(); c.translate(S.vorn, 22 - R); c.rotate(S.z > 0 ? -S.z * 16 : S.vorn / 42);
  shape(c, ell(0, 0, R), GOLD, INK, 11); shape(c, ell(0, 0, R), GOLD, null);
  const sp = q => { for (let i = 0; i <= 22; i++) { const v = i / 22, w = v * TAU * 2.1, d = R * (0.1 + 0.82 * v); if (i) q.lineTo(Math.cos(w) * d, Math.sin(w) * d); else q.moveTo(Math.cos(w) * d, Math.sin(w) * d); } };
  c.beginPath(); sp(c); strich(c, R * 0.2, TIEF); strich(c, R * 0.07, HELL); c.restore();
}
/** Letzte Strecke vor dem Tor: hell markiert, hier klebt nichts */
function trocken(c, S, a) {
  if (a <= 0) return;
  c.save(); c.globalAlpha *= a; blit(c, layer("biene-trocken", 14, -14, 338, 28, q => {
    const f = poly([[26, -8], [322, -8], [330, 22], [20, 22]]); shape(q, f, "rgba(255,255,255,.34)", null); q.setLineDash([20, 13]); shape(q, f, null, "#fff", 4); q.setLineDash([]);
  }), S.L); c.restore();
}

export default {
  kopf: {
    back(c, d, x, y, r, dir, lw, o) {
      const h = haltung(c, x, y, r, dir, lw, o); c.save(); c.translate(x, y); c.scale(r * dir, r);
      const R = stufen(h); fluegel(c, h, 1); fluegel(c, h, -1); fuehler(c, h);
      for (const q of R) anStufe(c, q, () => shape(c, stufe(q, h.L * 1.55), "#fff", null));
      krone(c, h, kroneOrt(R, h), true); c.restore();
    },
    // Augen, Brauen und Mund sind eigene: das Gesicht zeichnet mouth
    face: { eye: "shades", brow: "none", blush: false, mouth(c, d, x, y, r, dir, lw, o) { c.save(); c.translate(x, y); c.scale(r * dir, r); gesicht(c, haltung(c, x, y, r, dir, lw, o)); c.restore(); } },
    front(c, d, x, y, r, dir, lw, o) {
      const h = haltung(c, x, y, r, dir, lw, o); c.save(); c.translate(x, y); c.scale(r * dir, r);
      const R = stufen(h), K = kroneOrt(R, h); pony(c, h);
      if (h.licht > 0.05) { c.save(); c.globalAlpha *= h.licht; const [kx, ky] = [R[3].x, R[3].y]; shape(c, poly([[kx - 0.34, ky], [kx - 0.85, ky - 1.3], [kx + 0.85, ky - 1.3], [kx + 0.34, ky]]), lin(c, ky - 1.3, ky, [[0, "rgba(255,240,150,0)"], [1, "rgba(255,240,150,.95)"]]), null); c.restore(); }
      const B = h.bote;
      if (B && B.spur > 0.02) { const p = q => { q.moveTo(0.15, -0.9); q.quadraticCurveTo(0.55, -1.95, mix(0.12, 1.1, B.kq), mix(-0.95, -1.72, B.kq)); }; c.save(); c.globalAlpha *= Math.min(1, B.spur * 2); c.beginPath(); p(c); strich(c, 0.2 * B.spur + h.L * 1.6); strich(c, 0.2 * B.spur, HONIG); strich(c, 0.06, HELL); c.restore(); }
      korb(c, h, R); krone(c, h, K, false); flugloch(c, h, R);
      if (B) hofbiene(c, B.x, B.y, 0.27, { t: h.t, a: B.a, dir: B.dir, mund: B.traurig ? "traurig" : "froh", tuch: h.tuch, tupf: h.tupf });
      c.restore();
    },
  },
  // Eigenes auf dem Feld: merkt sich die Lage für den Kopf und zeigt nach einem Tor, was von ihr wegfliegt (hinter den Spielern)
  feld(c, { z, p, i, t, calm }) {
    const n = p.moodT > 0 && p.moodT <= JUBEL && (p.mood === "happy" || p.mood === "sad") ? JUBEL - p.moodT : null, zeit = n === null ? KNAPP : n < 0.25 ? n * 2 : 0.5 + (n - 0.25) * 1.25, k = zeit < KNAPP ? zeit : null;
    orte[i] = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, luft: !p.onG, kipp: calm ? 0 : z.kipp, hub: calm ? 0 : z.hub, k, calm };
    if (k === null) return;
    const r = 54 * p.sc;
    if (p.mood === "happy") for (let q = 0; q < 14; q++) {   // Honigwaben spritzen aus dem Korb
      const u = calm ? 0.5 : (k - 0.17) / 1.15; if (u <= 0 || u >= 1) continue;
      const w = -Math.PI * (0.06 + 0.88 * (q + hash(q + 3) * 0.6) / 14), v = r * (3 + hash(q) * 2.1), x = p.x + Math.cos(w) * v * eo(u * 1.1), y = p.y - r * 0.9 + Math.sin(w) * v * eo(u * 1.1) * 0.8 + u * u * r * 2.6, s = r * (0.13 + hash(q + 9) * 0.13) * (1 - zug(0.75, 1, u));
      if (s > 3 && y < G) shape(c, wabe(x, y, s, w + (calm ? 0 : t * (q % 2 ? 3 : -3))), [GOLD, HONIG, LILA, "#fff6c8"][q % 4], INK, 3.5);
    } else {   // Honigpfütze aus Tränen
      const u = calm ? 1 : eo(k / 1.1); shape(c, ell(p.x - p.dir * 12, G + 4, 78 * u, 11 * u), HONIG, INK, 4 * Math.min(1, u * 3)); shape(c, ell(p.x - p.dir * 34, G + 1, 24 * u, 2.6 * u), "#fffbe0", null);
    }
  },
  spur(c, o) {
    const b = o.b, side = b.fxO < 0 ? o.dir : b.fxO ? -1 : 1, T = b.fxT, rest = o.an ? 1 : clamp(1 - o.B[0].u * 1.8, 0, 1);
    c.save(); c.lineCap = c.lineJoin = "round"; c.globalAlpha = rest;
    c.save(); c.translate(b.fxBX, G); c.scale(side, 1);
    const S = teppichStand(b, T), da = clamp(T / 0.2, 0, 1);
    if (b.fxTX) {
      if (S.z < 1) {
        trocken(c, S, da * (1 - S.z)); teppich(c, S, T, o.hi); if (S.z < 0.95) rolle(c, S, T, da);
        // zwei Hofbienen schieben die Rolle, zwei warten am Anfang und ziehen
        if (!S.liegt) for (const [dx, y, n] of [[-74, -58, 0], [-22, -104, 1]]) flieger(c, S.vorn + dx + 6, y + Math.sin(o.t * 9 + n * 2) * 4, o.t + n * 0.1, { a: 0.25, mund: "froh" });
        for (const [dx, y, n] of [[-196, -58, 0], [-216, -8, 1]]) { const zieh = S.falte * 16 + S.z * 74, X = dx - zieh, wa = S.falte > 0 && S.z === 0 ? Math.sin(T * 50) * 2 : 0; c.beginPath(); c.moveTo(-46 - S.z * 40, 6); if (S.falte) c.lineTo(X + 20, y + 8); else c.quadraticCurveTo(X * 0.55, 26, X + 20, y + 8); strich(c, 11); strich(c, 5.5, FLIEDER); flieger(c, X + wa, y + (S.falte ? 0 : Math.sin(o.t * 8 + n) * 3), o.t + n * 0.1, { dir: S.falte > 0 ? -1 : 1, a: S.falte > 0 ? -0.2 : 0, horn: S.falte === 0 && T < ROLLE0 + 0.12 }); }
        if (S.falte > 0 && S.z < 0.9) { c.beginPath(); for (const [u, v] of [[-268, -92], [-290, -40], [-286, 10]]) { c.moveTo(u, v); c.lineTo(u - 38 - S.z * 40, v + (v + 30) * 0.12); } strich(c, 12); strich(c, 6, "#fff"); }
      } else {   // danach liegen kurz Honigtropfen im Gras
        const u = clamp((T - b.fxDX - ZUG) / 0.35, 0, 1);
        if (u < 1) for (let k = 0; k * 74 < S.L; k++) { const s = (6 + hash(k) * 8) * (1 - u); shape(c, ell(k * 74 + hash(k + 5) * 40, 2 + hash(k + 8) * 14, s * 1.7, s * 0.6), HONIG, INK, 3); }
      }
    }
    // Bahn ins Tor: vom ersten Bild an zu sehen
    if (o.an) {
      const ya = o.y - G, yb = b.fxDY - G, xa = (o.x - b.fxBX) * side, x0 = b.fxP ? (o.x - b.fxBX) * side + 46 : 52, x1 = (b.fxTX || 0) + (b.fxTX ? 330 : 380) + 34, l = (o.t * 90) % 30;
      c.globalAlpha = rest * da; const y = x => mix(b.fxP ? ya : b.fxTY - G, yb, clamp((x - xa) / Math.max(1, x1 + 26 - xa), 0, 1));
      for (const [m, col] of [[5, INK], [2, "#fffbe0"]]) { c.beginPath(); for (let x = x0 + (b.fxP ? 0 : l); x < x1; x += 30) c.rect(x - m, y(x) - m, 12 + m * 2, m * 2); c.fillStyle = col; c.fill(); }
    }
    c.restore();
    if (b.fxP === 1 || !o.an) {
      // Schweif: Honigband, darin Waben
      const B = o.B.filter(p => Math.abs(p.y - o.y) < 90 && p.u < 0.62); if (B.length > 2 && o.an) {
        const e = B[B.length - 1], l = Math.min(230, Math.abs(o.x - e.x)); c.save(); c.translate(o.x, o.y); c.scale(side, 1);
        const zunge = (h, g) => q => { q.moveTo(0, -h); q.quadraticCurveTo(-g * 0.4, -h * 0.9, -g * 0.55, -h * 0.35); q.quadraticCurveTo(-g * 0.8, -h * 0.4, -g, 0); q.quadraticCurveTo(-g * 0.72, h * 0.3, -g * 0.62, h * 0.65); q.quadraticCurveTo(-g * 0.3, h * 1.15, 0, h); q.closePath(); };
        if (l > 20) { shape(c, zunge(27, l), HONIG, INK, 9); shape(c, zunge(27, l), HONIG, null); shape(c, zunge(18, l * 0.72), GOLD, null); shape(c, zunge(10, l * 0.45), "#fff3b0", null); } c.restore();
      }
      stuecke(c, o.B, 5, (p, k, v) => { if (b.fxP === 1 && Math.abs(p.x - b.fxBX) > 30) shape(c, wabe(p.x, p.y + (v - 0.5) * 70 + k * 34, 11 * (1 - k * 0.5), v * 3 + k * 3), v > 0.7 ? LILA : v > 0.35 ? GOLD : HONIG, INK, 3.5); });
    }
    c.restore();
  },
  // Klebefäden an dem Gegner, der auf dem Teppich steht; beim Zug fliegen ihm Striche um die Füße
  dazu(c, b, t, o) {
    const p = o.st.p[1 - b.fxO]; if (!p || !b.fxTX || !p.onG || p.shieldT > 0) return;
    const side = b.fxO ? -1 : 1, S = teppichStand(b, b.fxT), u = (p.x - b.fxBX) * side; if (S.z >= 1 || u < 0 || u > Math.min(S.L, Math.max(0, ROLLE * (b.fxT - ROLLE0)))) return;
    faeden(c, p.x, G, 1, 1); if (S.z > 0) { c.beginPath(); for (const [x, y] of [[62, -14], [74, -40], [60, -66]]) { c.moveTo(p.x + side * x, G + y); c.lineTo(p.x + side * (x + 44), G + y); } c.lineCap = "round"; strich(c, 11); strich(c, 5, "#fff"); }
  },
  // Der Ball ist ein gestreiftes Bienchen
  kleid(c, r, b, t) {
    const k = [0, 1, 2, 1][Math.floor(t * 12) & 3], s = r * 1.16 / 28; c.scale(b.fxO ? -s : s, s); c.rotate(b.fxP === 1 ? 0.06 : Math.sin(t * 5) * 0.1);
    blit(c, layer("biene-ball" + k, -44, -60, 40, 34, q => { q.scale(28, 28); bienchen(q, (k - 1) * 0.2); }));
  },
  // Klebeschuh: Honig zwischen Schuh und Rasen
  wirkung(c, p, r) { faeden(c, p.x, Math.min(G, p.y + r * 1.5 + 16), p.sc, clamp(p.wk.t / 0.15, 0, 1)); },
};
/** Honig am Schuh bei (x, G) mit Fäden nach oben; k: Größe, a: Deckkraft */
function faeden(c, x, y, k, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = "round";
  // Pfütze unter der Sohle, Zipfel links und rechts am Schuh, damit er zu sehen bleibt
  const f = q => { q.moveTo(-62, 27); q.quadraticCurveTo(-46, 22, -40, 2); q.quadraticCurveTo(-36, 17, -26, 18); q.quadraticCurveTo(-18, 14, -15, 6); q.quadraticCurveTo(-10, 18, 2, 18); q.quadraticCurveTo(12, 18, 17, 8); q.quadraticCurveTo(21, 18, 28, 18); q.quadraticCurveTo(37, 15, 42, -4); q.quadraticCurveTo(47, 22, 64, 27); q.quadraticCurveTo(44, 38, 0, 38); q.quadraticCurveTo(-44, 38, -62, 27); q.closePath(); };
  shape(c, f, lin(c, 0, 38, [[0, HELL], [0.45, HONIG], [1, TIEF]]), INK, 4.5); c.beginPath(); c.moveTo(-38, 26); c.quadraticCurveTo(-10, 23, 18, 25); strich(c, 3.5, "#fffbe0"); c.restore();
}
/** Der Ball als gestreiftes Bienchen, Radius 1; f: Flügelschlag */
function bienchen(c, f) {
  const w = 0.17; c.lineJoin = c.lineCap = "round";
  for (const [a, g] of [[-0.85 - f, 0.85], [-0.2 + f, 1]]) shape(c, ell(-0.15 + Math.sin(a) * 1.05 * g, -0.6 - Math.cos(a) * 0.75 * g, 0.42 * g, 0.86 * g, a), FLUEGEL, INK, w);
  shape(c, poly([[-0.85, -0.22], [-1.42, 0.05], [-0.85, 0.3]]), INK, INK, w * 0.6);
  const g = c.createRadialGradient(-0.2, -0.4, 0.1, 0, 0, 1.05); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.6, GOLD); g.addColorStop(1, "#f29a12");
  // halb durchsichtig: Das Muster des Balls bleibt unter der Verkleidung zu sehen
  c.save(); c.globalAlpha *= 0.6; shape(c, ell(0, 0, 1), g, null); inside(c, ell(0, 0, 1), () => { c.beginPath(); for (const x of [-0.72, -0.2]) { c.moveTo(x, -1.1); c.quadraticCurveTo(x + 0.22, 0, x, 1.1); } strich(c, 0.27, BRAUN); }); c.restore(); shape(c, ell(0, 0, 1), null, INK, w);
  c.beginPath(); c.moveTo(0.4, -0.88); c.quadraticCurveTo(0.5, -1.35, 0.92, -1.35); strich(c, w * 0.9); punkt(c, 0.95, -1.35, 0.15, LILA);
  for (const x of [0.32, 0.74]) { shape(c, ell(x, -0.16, 0.2, 0.27), "#fff", INK, w * 0.5); punkt(c, x + 0.06, -0.12, 0.12, INK); }
  c.beginPath(); c.arc(0.5, 0.26, 0.2, 0.1, Math.PI - 0.1); strich(c, w * 0.7); punkt(c, 0.1, 0.3, 0.13, "rgba(255,90,60,.5)");
}
