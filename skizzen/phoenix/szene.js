// Phönix „Feuerritt“: Das Tor lodert auf, der Phönix bricht aus den Flammen, steigt steil auf und steht mit gewaltigen
// Flammenflügeln in der Luft. Auf seinem Rücken jubelt der Torschütze, in den Krallen glüht der Ball. Eine brennende Feder
// schaukelt dem Gegner auf den Kopf und verpufft, dann schießt der Vogel mit einer Feuerspur aus dem Bild.
import { ENDE, INK, L, TAU, W, at, aus, back, blit, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, rand, rohr, shape, smooth, strich, welt, zungen } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

/** Feuer von außen nach innen; der Vogel ist immer rot und gold, die Teamfarbe tragen Schal und Reiter */
const FEUER = ["#d81f3c", "#ff6a1c", "#ffc02b", "#fff6c4"], LEIB = "#ee3a20", LICHT = "#ff8a3c", DUNKEL = "#a5143a", GOLD = "#ffc727", GOLD_H = "#fff3b0";

/** Wert zur Zeit t zwischen Stützstellen [Zeit, Wert], weich überblendet */
const takt = (t, l) => { const k = l.findIndex(([z]) => z > t); return k < 0 ? l.at(-1)[1] : k ? mix(l[k - 1][1], l[k][1], smooth((t - l[k - 1][0]) / (l[k][0] - l[k - 1][0]))) : l[0][1]; };
/** Flügelschlag: 1 hoch, -1 unten; zwei volle Schläge, der letzte Abschlag schießt den Vogel davon */
const schlag = t => takt(t, [[0.26, 1], [0.44, -1], [0.66, 0.85], [0.88, -0.6], [1.1, 0.62], [1.2, 0.85], [1.34, -1.1]]);
/** 1: Flügel eingeklappt wie ein Pfeil, 0: offen */
const falte = t => takt(t, [[0.19, 1], [0.35, 0], [1.34, 0], [1.48, 0.8]]);

/** Flugbahn der Brust: aus dem Tor, steil hinauf, Bogen zum Platz X (Welteinheiten, damit er bei fahrender Kamera neben den Spielern bleibt), dort im Takt der Flügel wippen, dann davon */
function lage(s, t) {
  const k = eo((t - 0.08) / 0.4), r = 1 - k, ab = Math.max(0, t - 1.24), b = (p1, p2, p3, p4) => p1 * r ** 3 + 3 * p2 * r * r * k + 3 * p3 * r * k * k + p4 * k ** 3;
  const steht = smooth((t - 0.3) / 0.2);
  return {
    x: b(-60, 170, 210, s.X / s.gr) + (t - 0.8) * 30 * steht + ab * ab * 14000,
    y: b(-60, -90, -355, -212) + schlag(t - 0.05) * 15 * steht - ab * ab * 12500,
    rot: takt(t, [[0.1, 1], [0.24, 0.62], [0.5, -0.07], [0.88, -0.05], [1.12, 0.05], [1.4, 0.8]]),
    g: mix(0.4, 1, back((t - 0.06) / 0.3)),
  };
}

// ---------- Flügel ----------
/** Drei Lagen Flammenfedern als Pfade, Schulter bei 0,0, zeigt nach rechts */
function fluegelPfade(t) {
  const auf = schlag(t), spaet = schlag(t - 0.05), zu = falte(t);
  const w1 = mix(-0.3 - auf * 0.42, 1.0, zu), w2 = mix(0.02 - spaet * 0.5, 1.35, zu), spitze = mix(-0.06 - spaet * 0.52, 1.4, zu), innen = mix(1.72, 1.65, zu);
  const E = [Math.cos(w1) * 104, Math.sin(w1) * 104], H = [E[0] + Math.cos(w2) * 128, E[1] + Math.sin(w2) * 128];
  const ort = u => (u < 0.45 ? [E[0] * u / 0.45, E[1] * u / 0.45] : [mix(E[0], H[0], (u - 0.45) / 0.55), mix(E[1], H[1], (u - 0.45) / 0.55)]);
  const kiele = new Path2D(), lagen = [[9, 1, 0], [7, 0.66, 1], [5, 0.36, 2]].map(([n, lang, nr]) => {
    const p = new Path2D(), feder = Array.from({ length: n }, (_, j) => {
      const q = j / (n - 1), [x, y] = ort(1 - q * 0.94), w = mix(spitze, innen, q ** 0.85), l = mix(238, 128, q ** 0.7) * lang * (1 + 0.05 * Math.sin(t * 13 + j * 1.9 + nr));
      return { ort: (v, seite) => [x + Math.cos(w) * l * v - Math.sin(w) * l * seite, y + Math.sin(w) * l * v + Math.cos(w) * l * seite] };
    });
    p.moveTo(0, -8); p.quadraticCurveTo(E[0], E[1] - 10, H[0], H[1] - 6); p.quadraticCurveTo(...feder[0].ort(0.6, -0.13), ...feder[0].ort(1, -0.06));
    feder.forEach((f, j) => {
      if (!nr) { kiele.moveTo(...f.ort(0.62, -0.05)); kiele.quadraticCurveTo(...f.ort(0.8, -0.07), ...f.ort(0.9, -0.06)); }
      if (j === n - 1) return;
      const g = feder[j + 1], a = f.ort(0.7, 0.06), b = g.ort(0.7, -0.06), kerbe = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      p.quadraticCurveTo(...f.ort(0.84, 0.1), ...kerbe); p.quadraticCurveTo(...g.ort(0.86, -0.17), ...g.ort(1, -0.06));
    });
    p.quadraticCurveTo(...feder[n - 1].ort(0.6, 0.2), -6, 26); p.closePath();
    return p;
  });
  // schlanker Arm, zur Spitze hin dünner
  const arm = new Path2D(), n = [Math.sin(w2) * 7, -Math.cos(w2) * 7]; arm.moveTo(-4, -15); arm.quadraticCurveTo(E[0], E[1] - 17, H[0] + n[0], H[1] + n[1]); arm.quadraticCurveTo(H[0] + n[1] * -2, H[1] + n[0] * 2, H[0] - n[0], H[1] - n[1]); arm.quadraticCurveTo(E[0], E[1] + 15, 0, 18); arm.closePath();
  return { lagen, kiele, arm, E, H };
}
function fluegel(c, { lagen, kiele, arm, E, H }) {
  c.lineWidth = 13; c.strokeStyle = INK; c.stroke(lagen[0]);
  lagen.forEach((p, k) => { c.fillStyle = FEUER[k]; c.fill(p); if (!k) { c.lineWidth = 7; c.strokeStyle = FEUER[1]; c.stroke(kiele); } });
  c.lineWidth = 9; c.strokeStyle = INK; c.stroke(arm); c.fillStyle = LEIB; c.fill(arm);
  c.beginPath(); c.moveTo(6, -5); c.quadraticCurveTo(E[0], E[1] - 6, H[0], H[1] - 4); strich(c, 6, LICHT);
}

// ---------- Schweif und Feuerspur ----------
/** Flammenbänder: je Band Punkte { x, y, b halbe Breite }; innere Lagen schmaler und kürzer */
function baender(c, l, tone) {
  const pfad = (kb, ende) => {
    c.beginPath();
    for (const p of l) {
      const n = Math.max(2, Math.round((p.length - 1) * ende)), seite = f => p.slice(0, n + 1).map((q, k) => { const v = p[Math.max(0, k - 1)], w = p[Math.min(p.length - 1, k + 1)], d = Math.hypot(w.x - v.x, w.y - v.y) || 1, b = k === n ? 0 : q.b * kb * f; return [q.x - (w.y - v.y) / d * b, q.y + (w.x - v.x) / d * b]; });
      const pt = [...seite(1), ...seite(-1).reverse().slice(1)]; c.moveTo(...pt[0]);
      for (let k = 1; k < pt.length - 1; k++) { if (k === n) c.lineTo(...pt[k]); else c.quadraticCurveTo(...pt[k], k === n - 1 ? pt[k][0] : (pt[k][0] + pt[k + 1][0]) / 2, k === n - 1 ? pt[k][1] : (pt[k][1] + pt[k + 1][1]) / 2); }
      c.lineTo(...pt.at(-1)); c.closePath();
    }
  };
  pfad(1, 1); strich(c, 12, INK);
  tone.forEach((f, k) => { pfad([1, 0.62, 0.28][k], [1, 0.9, 0.78][k]); c.fillStyle = f; c.fill(); });
}
/** Schweiffedern: jeder Punkt hinkt der Flugbahn nach, dazu weht das Band zum Tor hin */
const schweif = (s, t) => [[-0.34, 300], [-0.1, 390], [0.13, 420], [0.36, 330]].map(([w, lang], i) => Array.from({ length: 10 }, (_, k) => {
  const q = k / 9, p = lage(s, t - q * 0.12), l = q * lang * smooth((t - 0.1) / 0.4), v = w - 0.75 * smooth((t - 1.24) / 0.12);
  return { x: p.x - Math.sin(p.rot) * 60 * p.g - Math.cos(v) * l, y: p.y + Math.cos(p.rot) * 60 * p.g - Math.sin(v) * l + Math.sin(t * 9 - q * 5 + i * 1.3) * 26 * q, b: (7 + 19 * Math.sin(q * 2.6) ** 2 * (0.7 + q * 0.5)) * p.g };
}));
const spur = (s, t) => [Array.from({ length: 12 }, (_, k) => { const q = k / 11, p = lage(s, t - q * 0.2); return { x: p.x, y: p.y, b: Math.sqrt(1 - q) * Math.min(1, 0.3 + q * 4) * (82 + 24 * Math.sin(k * 2.4 - t * 30)) }; })];

// ---------- Leib, Kopf, Reiter ----------
const leib = (c) => blit(c, layer("phx-leib", -64, -84, 64, 84, k => {
  const w = q => { q.moveTo(0, -74); q.bezierCurveTo(50, -72, 62, -20, 48, 22); q.quadraticCurveTo(34, 62, 0, 78); q.quadraticCurveTo(-34, 62, -48, 22); q.bezierCurveTo(-62, -20, -50, -72, 0, -74); };
  shape(k, w, LEIB, null);
  inside(k, w, () => {
    k.fillStyle = DUNKEL; k.beginPath(); k.ellipse(-8, 80, 70, 44, 0, 0, TAU); k.fill();
    // Brust aus Flammen, innen am hellsten
    [[44, 60, FEUER[1]], [32, 40, FEUER[2]], [18, 16, FEUER[3]]].forEach(([b, h, f]) => shape(k, q => { q.moveTo(-b, -40); q.quadraticCurveTo(-b, h * 0.3, -b * 0.55, h * 0.75); q.lineTo(-b * 0.4, h * 0.4); q.lineTo(0, h); q.lineTo(b * 0.4, h * 0.4); q.lineTo(b * 0.55, h * 0.75); q.quadraticCurveTo(b, h * 0.3, b, -40); q.quadraticCurveTo(0, -80, -b, -40); }, f, null));
  });
  shape(k, w, null, INK, L + 1);
}));
/** Hals in S-Form von der Brust zum Kopf bei hx,hy */
function hals(c, hx, hy) {
  const p = k => { k.moveTo(8, -34); k.bezierCurveTo(88, -20, 62, -92, hx, hy); };
  c.beginPath(); p(c); strich(c, 54, INK); strich(c, 42, LEIB);
  c.beginPath(); c.moveTo(20, -44); c.bezierCurveTo(80, -34, 52, -96, hx - 8, hy + 6); strich(c, 11, LICHT);
}
/** Schal in der Teamfarbe um den Hals, das Ende flattert vor der Brust */
function schal(c, s, t) {
  const weht = k => Math.sin(t * 15 - k) * 8, ende = y => { c.beginPath(); c.moveTo(64, -50); c.bezierCurveTo(86, -22, 60 + weht(0), -2, 74 + weht(1), y); };
  c.lineCap = "butt"; ende(41); strich(c, 33, INK); ende(36); strich(c, 23, "#fff"); c.save(); c.setLineDash([32, 9, 11, 9, 11, 9, 90]); strich(c, 23, s.col); c.restore();
  c.lineCap = "round"; rohr(c, k => { k.moveTo(47, -72); k.quadraticCurveTo(66, -42, 95, -48); }, 20, s.col);
}
/** Kopf im Profil nach rechts, Mitte 0,0; zwinkert: Auge zu */
function kopf(c, t, zwinkert) {
  const kamm = [[-2.75, 62], [-2.3, 92], [-1.85, 78], [-1.42, 48]].map(([w, l], i) => [w + Math.sin(t * 9 + i) * 0.07, l]);
  const pfad = f => { c.beginPath(); for (const [w, l] of kamm) { const x = Math.cos(w), y = Math.sin(w), a = l * f, b = 17 * f; c.moveTo(x * 20 - y * b, y * 20 + x * b); c.quadraticCurveTo(x * (24 + a * 0.6) - y * b * 1.2, y * (24 + a * 0.6) + x * b * 1.2, x * (24 + a) - 8 * f, y * (24 + a)); c.quadraticCurveTo(x * (24 + a * 0.5) + y * b * 1.3, y * (24 + a * 0.5) - x * b * 1.3, x * 20 + y * b, y * 20 - x * b); c.closePath(); } };
  pfad(1); strich(c, 11, INK); [[1, 1], [0.7, 2], [0.36, 3]].forEach(([f, n]) => { pfad(f); c.fillStyle = FEUER[n]; c.fill(); });
  blit(c, layer("phx-kopf" + zwinkert, -48, -46, 102, 46, k => {
    shape(k, q => { q.moveTo(22, -20); q.bezierCurveTo(56, -26, 88, -10, 92, 26); q.bezierCurveTo(76, 12, 56, 16, 24, 20); q.closePath(); }, GOLD, INK, L + 1);
    k.beginPath(); k.moveTo(40, -13); k.quadraticCurveTo(64, -13, 78, 2); strich(k, 5, GOLD_H); k.beginPath(); k.moveTo(30, 7); k.quadraticCurveTo(48, 10, 66, 5); strich(k, 4, INK);
    shape(k, ell(0, 0, 39, 36), LEIB, INK, L + 1);
    inside(k, ell(0, 0, 36, 33), () => { k.fillStyle = LICHT; k.beginPath(); k.ellipse(-4, -28, 34, 14, 0, 0, TAU); k.fill(); k.fillStyle = DUNKEL; k.beginPath(); k.ellipse(-8, 36, 40, 14, 0, 0, TAU); k.fill(); });
    if (zwinkert) { k.beginPath(); k.arc(8, 2, 15, Math.PI * 1.08, Math.PI * 1.92); strich(k, 7, INK); return; }
    shape(k, ell(7, -3, 18, 20), "#fff", INK, 4); shape(k, ell(12, -2, 11.5, 14), GOLD, null); shape(k, ell(13, -2, 8, 11), INK, null); shape(k, ell(16, -8, 4.5), "#fff", null);
    k.beginPath(); k.moveTo(-18, -17); k.quadraticCurveTo(-4, -32, 18, -27); strich(k, 6, INK);
  }));
}
/** Torschütze auf dem Rücken: eine Hand am Hals, die andere jubelt; Sitz bei 0,0 */
function reiter(c, s, t) {
  const hub = Math.sin(t * 13) * 7;
  at(c, 0, -62, t * 0.8, 1.12, () => blit(c, sonne()));
  const arm = k => { k.moveTo(-18, -22); k.quadraticCurveTo(-64, -22, -86, -66 + hub); };
  c.beginPath(); arm(c); strich(c, 34, "#fff"); shape(c, ell(-88, -78 + hub, 20), "#fff", null);
  rohr(c, arm, 16, s.col); shape(c, ell(-88, -78 + hub, 14), "#fff", INK, L);
  rohr(c, k => { k.moveTo(18, -20); k.quadraticCurveTo(46, -2, 66, -14); }, 16, s.col);
  shape(c, k => { k.moveTo(-24, -34); k.lineTo(24, -34); k.lineTo(30, 14); k.lineTo(-30, 14); k.closePath(); }, s.col, INK, L);
  drawHead(c, s.ch, 0, -64, 49, { dir: 1, mood: "happy", look: 0, t });
}
/** Flammensonne, hinter Ball und Reiter */
const sonne = () => layer("phx-sonne", -66, -66, 66, 66, k => {
  const stern = r => q => { q.moveTo(r, 0); for (let j = 1; j <= 9; j++) { const w = j / 9 * TAU, v = w - TAU / 18; q.quadraticCurveTo(Math.cos(v) * r * 0.62, Math.sin(v) * r * 0.62, Math.cos(w) * r, Math.sin(w) * r); } q.closePath(); };
  shape(k, stern(60), FEUER[1], INK, L); shape(k, stern(53), FEUER[2], null); shape(k, ell(0, 0, 36), FEUER[3], null);
});
/** Glühender Ball in den Krallen */
function beute(c, s, t) {
  at(c, 0, 0, Math.sin(t * 6) * 0.1, 1 + Math.sin(t * 9) * 0.05, () => blit(c, sonne()));
  drawBall(c, s.skin, 0, 0, 30, t * 3);
  for (const f of [-1, 0, 1]) rohr(c, k => { k.moveTo(f * 9, -46); k.quadraticCurveTo(f * 30, -34, f * 25, -10); }, 8, GOLD);
}
function vogel(c, s) {
  const t = s.t, p = lage(s, t), pf = fluegelPfade(t);
  baender(c, schweif(s, t), FEUER.slice(0, 3));
  at(c, p.x, p.y, p.rot, p.g, () => {
    for (const f of [-1, 1]) { c.save(); c.translate(f * 30, -34); c.scale(f, 1); fluegel(c, pf); c.restore(); }
    at(c, -26, -40 + schlag(t - 0.09) * -7, -p.rot * 0.4, 1, () => reiter(c, s, t));
    at(c, 0, 100, -p.rot * 0.6, 1, () => beute(c, s, t));
    leib(c);
    const hy = -92 + schlag(t - 0.08) * 8;
    hals(c, 104, hy); schal(c, s, t); at(c, 114, hy, -p.rot * 0.5, 1.06, () => kopf(c, t, t > 0.98 && t < 1.18));
  });
}

// ---------- Pointe ----------
/** Goldene Flammenfeder mit hellem Rand, Kiel bei 0,0, zeigt nach rechts, 150 lang */
const feder = (c, glueht) => blit(c, layer("phx-feder" + glueht, -34, -62, 164, 44, k => {
  const w = q => {
    q.moveTo(6, 4); q.quadraticCurveTo(2, -12, 14, -20); q.quadraticCurveTo(18, -14, 24, -14); q.bezierCurveTo(40, -34, 62, -40, 84, -40); q.lineTo(82, -31); q.bezierCurveTo(104, -44, 132, -50, 152, -46);
    q.quadraticCurveTo(136, -36, 132, -22); q.quadraticCurveTo(126, -10, 112, -4); q.lineTo(108, -13); q.quadraticCurveTo(98, 8, 74, 17); q.lineTo(70, 7); q.quadraticCurveTo(52, 26, 26, 25); q.quadraticCurveTo(28, 19, 24, 16); q.quadraticCurveTo(12, 16, 6, 4);
  }, kiel = q => { q.moveTo(-22, 12); q.quadraticCurveTo(40, 6, 96, -24); };
  k.beginPath(); w(k); kiel(k); strich(k, 19, "#fff"); k.beginPath(); kiel(k); strich(k, 9, INK);
  shape(k, w, FEUER[glueht ? 3 : 2], null);
  if (!glueht) inside(k, w, () => {
    k.fillStyle = FEUER[1]; k.beginPath(); k.moveTo(96, -60); k.quadraticCurveTo(108, -26, 88, 30); k.lineTo(170, 30); k.lineTo(170, -60); k.fill();
    k.fillStyle = FEUER[0]; k.beginPath(); k.moveTo(128, -60); k.quadraticCurveTo(128, -26, 112, 10); k.lineTo(170, 30); k.lineTo(170, -60); k.fill();
    k.fillStyle = FEUER[3]; k.beginPath(); k.moveTo(4, 8); k.quadraticCurveTo(40, 2, 92, -26); k.lineTo(84, -50); k.lineTo(0, -30); k.fill();
  });
  shape(k, w, null, INK, 6); k.beginPath(); kiel(k); strich(k, 4.5, INK);
}));
/** Rußwölkchen über dem Kopf; k: 0 bis 1 */
function russ(c, k) {
  const h = back(k * 2.2) * (1 - smooth(k * 2 - 1)); if (h < 0.1) return;
  const ballen = g => { c.beginPath(); for (const [x, y, r] of [[-30, 2, 19], [-9, -16, 24], [18, -12, 21], [33, 5, 15], [4, 6, 21]]) { c.moveTo(x * h + r * h * g, y * h); c.arc(x * h, y * h, r * h * g, 0, TAU); } };
  ballen(1); strich(c, 11, INK); c.fillStyle = "#5b5569"; c.fill(); c.save(); c.translate(-3 * h, -5 * h); ballen(0.62); c.fillStyle = "#8d879c"; c.fill(); c.restore();
}

/** Platz der Brust in Welteinheiten vom Tor: Ball neben den Spielern, Vogelkopf nicht hinter der Feder des Gegners */
function platz(s) {
  const ort = s.pos.map(x => Math.abs(x - welt(s, 0, 0).x)), eng = x => ort.reduce((n, p) => n + Math.max(0, 100 - Math.abs(p - x)), 0) + Math.max(0, 95 - Math.abs(ort[1 - s.i] - x - 125 * s.ende));
  return [745, 775, 810, 850, 700, 640, 580, 520, 460, 400].reduce((m, x) => (eng(x) < eng(m) ? x : m));
}

export default {
  dur: ENDE, still: 1.1, hoch: 412, ball: true, react: { opp: ["phxfeder", 0.46] },
  reaktionen: {
    // Feder schaukelt herab, bleibt wippend stecken, glüht auf und verpufft; der Gegner schielt ihr nach
    phxfeder(p, r, k0) {
      const k = reducedMotion() ? 0.6 : k0, q = Math.min(1, k / 0.44), w = (1 - q) * 6.6, nach = Math.max(0, k - 0.44), puff = Math.max(0, (k - 0.9) / 0.24);
      // kommt von der Seite, die vom Reiter weg liegt
      const seite = (p.i ? -1 : 1) * ((p.i ? W - p.x : p.x) > 850 ? 1 : -1), x = Math.sin(w) * 62 + seite * (1 - q) * 110, y = -r * 1.06 - (1 - q) * 190, wippt = Math.sin(nach * 26) * Math.exp(-nach * 6) * 0.42;
      return {
        mood: "sad", rot: k > 0.44 ? wippt * 0.18 : 0,
        face(c) {
          for (const f of [-1, 1]) {
            const ex = p.x + p.dir * r * 0.14 + f * r * 0.27, ey = p.y - r * 0.02;
            shape(c, ell(ex, ey, r * 0.21, r * 0.25), "#fff", INK, r * 0.06); shape(c, ell(ex + mix(-f * r * 0.07, x / 62 * r * 0.08, 1 - q), ey - r * 0.12, r * 0.1), INK, null);
          }
        },
        front(c) {
          c.translate(p.x, p.y);
          if (puff < 0.35) at(c, x, y, mix(-0.35, -1.12, smooth(q * 3 - 2)) + Math.cos(w) * 0.55 * (1 - q) + wippt, r / 50 * mix(0.6, 1.15, eo(k * 5)), () => feder(c, k > 0.82));
          if (puff) at(c, 0, -r * 1.4 - puff * 24, 0, r / 50, () => russ(c, puff));
        },
      };
    },
  },
  start(s, a) {
    a.shake(12); s.X = platz(s);
    s.z = [[-112, 170, 34], [-72, 236, 42], [-26, 262, 46], [18, 196, 38], [54, 112, 30]].map(([x, h0, w], i) => ({ x, h0, w, p: i * 2 }));
  },
  back(c, s, a) {
    const t = s.t, p = lage(s, t);
    einmal(s, "wusch", 0.4, () => { a.shake(14); wirbel(s, a); });
    einmal(s, "abflug", 1.28, () => { a.shake(16); wirbel(s, a); });
    if (!a.calm && t > 0.12 && t < 1.45) for (let i = 0; i < (a.hi ? 2 : 1); i++) a.P({ type: "dot", ...welt(s, p.x + rand(-300, 120), p.y + rand(-30, 90)), vx: rand(-60, 60), vy: rand(-160, 60), life: rand(0.35, 0.7), size: rand(4, 8), col: FEUER[i + 1] });
    feld(c, s, () => {
      // Tor lodert auf und glimmt lange nach
      const h = takt(t, [[0, 0.3], [0.09, 1.08], [0.3, 0.8], [0.7, 0.42], [1.3, 0.25]]) * aus(s, 0.2);
      for (const f of s.z) f.h = f.h0 * h; zungen(c, s.z, t, FEUER.slice(1));
      const schnell = t < 0.6 ? smooth((t - 0.1) / 0.08) * smooth((0.62 - t) / 0.22) : smooth((t - 1.25) / 0.06);
      if (schnell > 0.02 && !a.calm) { c.save(); c.globalAlpha *= schnell; baender(c, spur(s, t), FEUER.slice(1)); c.restore(); }
      if (t > 0.06) vogel(c, s);
    });
  },
  front(c, s) {
    // Flammen vor dem Netz, aus denen der Vogel hervorbricht
    const t = s.t, h = takt(t, [[0, 0.4], [0.09, 1], [0.32, 0]]);
    if (h > 0.05) feld(c, s, () => zungen(c, s.z.slice(1, 4).map(f => ({ ...f, x: f.x + 24, w: f.w * 0.8, h: f.h0 * 0.5 * h, p: f.p + 1 })), t, FEUER.slice(1)));
  },
  ton({ osc, noise }) {
    // Aufflammen, Schrei, zwei Flügelschläge, Feder klingelt herab und verpufft, Abflug
    noise(0.4, 0.26, "bandpass", 260, 0.8, 0, 1500); osc("triangle", 560, 1320, 0.22, 0.16, 0.12); osc("triangle", 1320, 860, 0.34, 0.13, 0.33);
    noise(0.22, 0.28, "lowpass", 800, 0.7, 0.3, 150); noise(0.24, 0.2, "lowpass", 620, 0.7, 0.7, 140);
    [1319, 1175, 988, 784].forEach((f, i) => osc("sine", f, f * 0.97, 0.16, 0.08, 0.5 + i * 0.11)); osc("sine", 1568, 1568, 0.3, 0.1, 0.92);
    noise(0.14, 0.2, "bandpass", 900, 1, 1.36, 300); noise(0.36, 0.26, "bandpass", 400, 0.8, 1.22, 2400);
  },
};

/** Der Flügelschlag wirbelt Glut vom Rasen auf */
function wirbel(s, a) { for (let i = 0; i < a.n(20); i++) { const u = rand(-1, 1); a.P({ type: "spark", ...welt(s, s.X / s.gr + u * 330, rand(-30, -4)), vx: u * s.dir * 420, vy: rand(-260, -40), life: rand(0.3, 0.6), size: rand(4, 7), col: FEUER[1 + i % 3], drag: 2.5 }); } }
