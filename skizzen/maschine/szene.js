// Maschine „Die Legehenne“: Ein mechanisches Riesenhuhn plumpst vors Tor, schluckt den Ball und schickt ihn durch die Zahnräder im
// Bauch. Hinten springt ein goldenes Ei mit Ballmuster heraus und plumpst aufs Förderband, der Hammer haut es auf: Heraus platzt der
// Torschütze als Riesenküken mit Schalenhut, und das Spiegelei klatscht dem Gegner auf den Kopf.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { COL, ENDE, G, GOAL_W, INK, L, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, rohr, shape, smooth, star, staub, strich, welt } from "../kit.js";

const CREME = "#fff5de", FALTE = "#d5c2ee", LILA = "#8d6bff", MESSING = "#ffc233", MESSINGD = "#d98d1a", ROT = "#ee3b45", ROTD = "#b81f35", ORANGE = "#ff9a1f", TUERKIS = "#35d3cb", TUERKISD = "#168f97", STAHL = "#8fa0c4";
const GOLD = "#ffd02e", GOLDD = "#e8991a", FLAUM = "#fff08a", FLAUMD = "#f2c43a", KLAR = "#fffdf6", DOTTER = "#ffab14";
const LANDE = 0.1, PICK = 0.19, SCHLUCK = 0.365, BAUCH = 0.465, LEGEN = 0.55, FALL = 0.7, HAU = 0.795, KNACKS = HAU + 0.045, AUF = 0.925, HUT = 1.1, KLATSCH = 1.12;
const LOS = 1.25, KIPP = 1.27, ABFLUG = 1.33, WEG = 1.43, RUTSCH = 1.45;   // Abgang gestaffelt: Huhn rennt mit Band, Hammer kippt, Küken, Hammer verpufft, Spiegelei
const HX = 172, HEB = 44, BAND = -36;                                 // Huhn: Mitte, Höhe des Rumpfs über den Beinen; Förderband: Oberkante
const HAMX = 190, HAMG = 0.87;                                        // Hammer: Abstand vom Ei, Größe
const RAND = 9;                                                       // weißer Rand um alles Große
const EG = 1.18, EM = 87 * EG, KR = 82, KY = -198;                    // Ei: Größe, Mitte über dem Band; Kopf des Kükens: Radius, Höhe
/** Linienzug durch die Punkte */
const zug = (c, l) => l.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
/** 0 vor a, 1 nach b, dazwischen weich */
const zw = (t, a, b) => smooth((t - a) / (b - a));
/** Ein Bogen 0 → 1 → 0 zwischen a und b */
const bogen = (t, a, b) => Math.sin(clamp((t - a) / (b - a), 0, 1) * Math.PI);

// ---------- Zwei Stifte: erst alles als weißer Umriss, dann farbig darüber ----------
const farbig = (c, path, fill, lw = L) => shape(c, path, fill, INK, lw);
const weiss = (c, path, _fill, lw = L) => shape(c, path, "#fff", "#fff", lw + 2 * RAND);
const weissRohr = (c, path, w) => { c.beginPath(); path(c); strich(c, w + 8 + 2 * RAND, "#fff"); };

// ---------- Huhn ----------
/** Haltung zu festen Zeiten, dazwischen weich: y tiefer, sq Stauchen, kx/ky Kopf, kr Drehung (minus = Schnabel ab), auf Schnabel, fl Flügel hoch, blick 1 Tor, -1 Feld */
const HALTUNG = [
  [0.00, { y: 0, sq: -0.1, kx: -112, ky: -244, kr: 0.15, auf: 0.7, fl: 1.1, blick: 1 }],
  [LANDE, { y: 0, sq: 0, kx: -108, ky: -226, kr: 0, auf: 0.9, fl: 0.7, blick: 1 }],
  [PICK, { y: 6, sq: 0.03, kx: -128, ky: -84, kr: -0.12, auf: 1.1, fl: 0.5, blick: 1 }],
  [PICK + 0.025, { y: 6, sq: 0.04, kx: -124, ky: -86, kr: -0.1, auf: 1, fl: 0.4, blick: 1 }],      // Ball klemmt im Schnabel
  [0.285, { y: -4, sq: -0.04, kx: -106, ky: -236, kr: 0.1, auf: 1.15, fl: 0.7, blick: 1 }],        // zieht ihn hoch
  [SCHLUCK, { y: 0, sq: 0, kx: -100, ky: -236, kr: 0.3, auf: 1.3, fl: 0.9, blick: 1 }],            // Kopf zurück, Schnabel weit offen
  [SCHLUCK + 0.04, { y: 0, sq: -0.03, kx: -108, ky: -246, kr: 0.36, auf: 0.06, fl: 0.2, blick: 1 }], // schluck
  [BAUCH, { y: 0, sq: -0.04, kx: -106, ky: -248, kr: 0.12, auf: 0.04, fl: 0, blick: 1 }],
  [0.5, { y: 0, sq: 0.02, kx: -98, ky: -238, kr: 0, auf: 0.04, fl: 0.1, blick: 1 }],
  [LEGEN - 0.01, { y: 16, sq: 0.13, kx: -96, ky: -206, kr: -0.16, auf: 0.02, fl: 0.45, blick: 1 }], // presst
  [0.595, { y: -10, sq: -0.05, kx: -88, ky: -242, kr: 0.08, auf: 0.9, fl: 1.15, blick: 0 }],       // plopp, schaut verdutzt nach vorn
  [0.68, { y: 0, sq: 0.02, kx: -86, ky: -236, kr: -0.04, auf: 0.4, fl: 0.3, blick: 0 }],
  [0.72, { y: 0, sq: 0.02, kx: -84, ky: -236, kr: -0.05, auf: 0.1, fl: 0, blick: -1 }],            // und dem Ei nach
  [HAU, { y: 0, sq: 0, kx: -80, ky: -238, kr: -0.05, auf: 0.12, fl: 0, blick: -1 }],
  [HAU + 0.04, { y: 0, sq: -0.04, kx: -100, ky: -244, kr: 0.12, auf: 0.75, fl: 0.9, blick: -1 }],  // schreckt zusammen
  [1.0, { y: 0, sq: 0, kx: -84, ky: -238, kr: 0.05, auf: 0.55, fl: 0.6, blick: -1 }],
  [1.2, { y: 0, sq: 0, kx: -84, ky: -238, kr: 0.05, auf: 0.55, fl: 0.6, blick: -1 }],
  [LOS, { y: 14, sq: 0.09, kx: -84, ky: -222, kr: 0, auf: 0.3, fl: 0.3, blick: 1 }],               // holt Schwung
  [LOS + 0.05, { y: -4, sq: -0.05, kx: -122, ky: -236, kr: 0.1, auf: 0.9, fl: 1.1, blick: 1 }],    // und rennt mit langem Hals los
  [ENDE, { y: -6, sq: -0.03, kx: -128, ky: -232, kr: 0.1, auf: 0.8, fl: 1, blick: 1 }],
];
function haltung(t) {
  const n = Math.max(1, HALTUNG.findIndex(([z]) => z >= t)), [t0, a] = HALTUNG[n - 1], [t1, b] = HALTUNG[n], q = smooth((t - t0) / (t1 - t0)), h = {};
  for (const k in a) h[k] = mix(a[k], b[k], q);
  // stolzes Gackern: Schnabel, Flügel und Kopf im selben Takt
  const g = zw(t, 0.96, 1.02) * (1 - zw(t, 1.18, 1.23)), schlag = Math.sin((t - 0.96) * 30);
  h.auf += g * schlag * 0.55; h.fl += g * schlag * 0.8; h.ky -= g * schlag * 7; h.kr += g * schlag * 0.1; h.y -= g * Math.max(0, schlag) * 10;
  h.x = 84 * bogen(t, PICK + 0.02, 0.47) + 36 * zw(t, 1.19, LOS) - 640 * Math.max(0, (t - LOS) / 0.23) ** 1.9;   // zerrt den Ball mit einem Satz aus dem Tor; am Ende geht es rückwärts in Stellung und rennt hinterm Tor davon
  h.lauf = t > LOS; h.neig = zw(t, LOS - 0.01, LOS + 0.05);
  if (h.lauf) { const w = (t - LOS) * 44; h.y -= Math.abs(Math.sin(w)) * 14; h.fl += Math.sin(w * 1.3) * 0.5; }
  return h;
}
const RUMPF = u => { u.moveTo(-150, -150); u.bezierCurveTo(-146, -70, -84, -40, 8, -40); u.bezierCurveTo(112, -40, 170, -92, 178, -176); u.bezierCurveTo(182, -212, 150, -222, 118, -204); u.bezierCurveTo(70, -186, 10, -196, -30, -214); u.bezierCurveTo(-100, -240, -152, -214, -150, -150); u.closePath(); };
const LUKE = [14, -124];

function zahnrad(c, x, y, r, rot, col, dk) {
  at(c, x, y, rot, 1, () => blit(c, layer("mas-rad" + r + col, -r - 14, -r - 14, r + 14, r + 14, q => {
    const n = Math.round(r / 5);
    shape(q, u => { for (let k = 0; k < n; k++) for (const [o, d] of [[-0.3, 0], [-0.18, 10], [0.18, 10], [0.3, 0]]) { const w = (k + o) / n * TAU; u.lineTo(Math.cos(w) * (r + d), Math.sin(w) * (r + d)); } u.closePath(); }, col, INK, 4);
    shape(q, ell(0, 0, r * 0.62), dk, null); q.beginPath(); for (let k = 0; k < 4; k++) { const w = k / 4 * TAU; q.moveTo(0, 0); q.lineTo(Math.cos(w) * r * 0.66, Math.sin(w) * r * 0.66); } strich(q, r * 0.22, col);
    shape(q, ell(0, 0, r * 0.2), INK, null);
  })));
}
const eck = (x, y, r, w0 = -Math.PI / 2, sx = 1) => u => { for (let k = 0; k < 5; k++) { const w = w0 + k / 5 * TAU; u.lineTo(x + Math.cos(w) * r * sx, y + Math.sin(w) * r); } u.closePath(); };
const goldball = () => layer("mas-goldball", -46, -46, 46, 46, q => {
  const f = ell(0, 0, 40); shape(q, f, GOLD, null);
  inside(q, f, () => {
    q.fillStyle = GOLDD; q.beginPath(); q.moveTo(-44, 20); q.quadraticCurveTo(16, 30, 40, -26); q.lineTo(44, 44); q.lineTo(-44, 44); q.fill();
    q.beginPath(); for (let k = 0; k < 5; k++) { const w = -Math.PI / 2 + k / 5 * TAU; q.moveTo(Math.cos(w) * 14, Math.sin(w) * 14); q.lineTo(Math.cos(w) * 32, Math.sin(w) * 32); } strich(q, 4.5, "#8f4a05");
    shape(q, eck(0, 0, 15), "#a85c08", null); for (let k = 0; k < 5; k++) { const w = -Math.PI / 2 + k / 5 * TAU; shape(q, eck(Math.cos(w) * 40, Math.sin(w) * 40, 13, w + Math.PI), "#a85c08", null); }
    shape(q, ell(-17, -21, 5, 10, 0.7), "#fffbe0", null);
  });
  shape(q, f, null, INK, L + 1);
});
/** Bullauge: zwei große Zahnräder, davor der Ball, der mitten im Bauch mit einem Funken zu Gold wird */
function bauch(c, s) {
  const t = s.t, q = clamp((t - BAUCH) / (LEGEN - 0.01 - BAUCH), 0, 1), g = t * 3 + zw(t, BAUCH, LEGEN) * 5, funke = bogen(q, 0.3, 0.95);
  inside(c, ell(...LUKE, 63), () => {
    zahnrad(c, -12, -101, 40, g, "#ffcf4d", "#c27a1c"); zahnrad(c, 52, -160, 30, -g * 1.33 + 0.3, TUERKIS, TUERKISD);
    if (q <= 0 || q >= 1) return;
    const x = mix(-74, 104, q), y = -126 - Math.abs(Math.sin(q * 8)) * 12;
    if (funke > 0.05) shape(c, star(x, y, 46 * funke, 82 * funke, 9, q * 2), "#fff6c2", null);
    if (q < 0.36) { shape(c, ell(x, y, 43), INK, null); drawBall(c, s.skin, x, y, 38, t * 14); } else at(c, x, y, t * 9, 1 + 0.12 * funke, () => blit(c, goldball()));
  });
  c.beginPath(); c.arc(...LUKE, 52, 3.5, 4.4); strich(c, 7, "rgba(255,255,255,.7)");
}
/** Hals: gerippter Schlauch vom Kragen zum Kopf */
function hals(c, h, m) {
  const a = [-84, -160], b = [h.kx + 6, h.ky + 14], mx = mix(a[0], b[0], 0.45) - 14, my = mix(a[1], b[1], 0.6), N = 14, li = [], re = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, r = 1 - q, x = r * r * a[0] + 2 * r * q * mx + q * q * b[0], y = r * r * a[1] + 2 * r * q * my + q * q * b[1];
    const dx = 2 * r * (mx - a[0]) + 2 * q * (b[0] - mx), dy = 2 * r * (my - a[1]) + 2 * q * (b[1] - my), d = Math.hypot(dx, dy) || 1;
    const w = mix(42, 35, q);
    li.push([x + dy / d * w, y - dx / d * w]); re.push([x - dy / d * w, y + dx / d * w]);
  }
  m(c, poly([...li, ...re.reverse()]), CREME, L + 1); re.reverse();
  if (m === weiss) return;
  c.beginPath(); for (let k = 2; k < N; k += 2) { const [x0, y0] = li[k], [x1, y1] = re[k], p = q => [mix(x0, x1, q), mix(y0, y1, q)]; c.moveTo(...p(0.08)); c.quadraticCurveTo(p(0.5)[0], p(0.5)[1] + 12, ...p(0.92)); }
  strich(c, 4, "#b79fd8");
}
/** Der verschluckte Ball: dicke Beule mit durchgedrücktem Ballmuster, rutscht vom Kinn über die Brust ins Bullauge */
function beule(c, h, t, m) {
  const q = (t - SCHLUCK - 0.025) / (BAUCH + 0.02 - SCHLUCK - 0.025); if (q <= 0 || q >= 1) return;
  const u = 1 - q, x = u * u * h.kx - 2 * u * q * 128 - q * q * 62, y = u * u * (h.ky + 40) - 2 * u * q * 150 - q * q * 124;
  at(c, x, y, 0, 1.12 + 0.12 * Math.sin(q * 9), () => {
    m(c, ell(0, 0, 38), CREME); if (m === weiss) return;
    c.beginPath(); for (let k = 0; k < 5; k++) { const w = k / 5 * TAU - Math.PI / 2 - q * 4; zug(c, [[Math.cos(w) * 12, Math.sin(w) * 12], [Math.cos(w) * 31, Math.sin(w) * 31]]); } strich(c, 5, "#b79fd8");
    shape(c, eck(0, 0, 16, -Math.PI / 2 - q * 4), "#7f6bb0", null);
  });
}
/** Kopf von vorn, beim Umdrehen: zwei große Brillenaugen, die dem Ei nachschielen */
function kopfvorn(c, h, m) {
  const um = m === weiss;
  at(c, h.kx, h.ky, h.kr, 1, () => {
    blit(c, layer("mas-kopfvorn" + um, -84, -104, 84, 96, q => {
      m(q, u => { for (const [x, y] of [[-24, -34], [-27, -66], [-12, -68], [-10, -84], [10, -84], [12, -68], [27, -66], [24, -34]]) u.lineTo(x, y); u.closePath(); }, ROT);
      if (!um) shape(q, box(-5, -78, 6, 28, 3), "#ff8a86", null);
      for (const f of [-1, 1]) m(q, ell(f * 13, 58, 12, 22, f * -0.15), ROT);
      m(q, ell(0, 0, 56, 50), CREME, L + 1);
      if (um) return;
      inside(q, ell(0, 0, 53, 47), () => { q.fillStyle = FALTE; q.beginPath(); q.moveTo(-60, 26); q.quadraticCurveTo(0, 46, 60, 14); q.lineTo(60, 60); q.lineTo(-60, 60); q.fill(); for (const f of [-1, 1]) shape(q, ell(f * 38, 22, 10, 8), "#ff9fb4", null); });
      for (const f of [-1, 1]) { shape(q, ell(f * 25, -8, 28), MESSING, INK, L); q.beginPath(); q.arc(f * 25, -8, 23.5, 3.4, 5.2); strich(q, 4, "#ffe9a3"); shape(q, ell(f * 25, -8, 19), "#fff", INK, 4); }
    }));
    m(c, u => { u.moveTo(-17, 20); u.lineTo(17, 20); u.quadraticCurveTo(12, 30 + h.auf * 22, 0, 32 + h.auf * 22); u.quadraticCurveTo(-12, 30 + h.auf * 22, -17, 20); u.closePath(); }, "#e8790f");
    m(c, u => { u.moveTo(0, 2); u.quadraticCurveTo(22, 12, 22, 24); u.quadraticCurveTo(0, 36, -22, 24); u.quadraticCurveTo(-22, 12, 0, 2); u.closePath(); }, ORANGE);
    if (um) return;
    for (const f of [-1, 1]) { shape(c, ell(f * 25 - h.blick * 14 + 5, -9, 8), INK, null); shape(c, ell(f * 25 - h.blick * 14 + 8, -13, 3), "#fff", null); }
  });
}
const MAUL = [-84, -30];                                              // Ball im Schnabel: vorn geklemmt, hinten im Schlund
/** Kopf mit Blick nach links (zum Tor); auge: rund, gier, press, schreck, stolz */
function huhnkopf(c, s, h, auge, m) {
  if (Math.abs(h.blick) < 0.6) return kopfvorn(c, h, m);
  const um = m === weiss;
  at(c, h.kx, h.ky, h.kr, Math.sign(h.blick) * mix(0.85, 1, (Math.abs(h.blick) - 0.6) / 0.4), () => {
    const oben = h.auf * 0.5, unten = -h.auf * 0.72, rein = (s.t - SCHLUCK) / 0.04, haelt = s.t >= PICK && rein < 1, q = Math.max(0, rein);
    at(c, -40, 14, unten, 1, () => m(c, u => { u.moveTo(6, -8); u.lineTo(-72, -5); u.quadraticCurveTo(-46, 24, 8, 20); u.closePath(); }, "#e8790f"));
    if (!um && h.auf > 0.25) shape(c, poly([[-30, -8], [-36 - 46 * Math.cos(oben), 4 - 46 * Math.sin(oben)], [-40 - 40 * Math.cos(unten), 12 - 40 * Math.sin(unten)], [-30, 22]]), "#8c1d35", null);
    // Der Ball liegt vor der unteren Hälfte im offenen Schnabel und rutscht dann hinter den Kopf in den Schlund, nie vors Auge
    if (haelt) { const x = mix(...MAUL, q), y = mix(17, 12, q); if (um) shape(c, ell(x, y, 31 + RAND), "#fff", null); else { shape(c, ell(x, y, 32), INK, null); drawBall(c, s.skin, x, y, 28, 0.5 + q * 3); } }
    blit(c, layer("mas-kopf" + um, -130, -104, 84, 96, q => {
      // Kamm: Zahnrad, das hinter dem Schädel steckt
      m(q, u => { for (let k = 0; k <= 5; k++) { const w = Math.PI * (1.06 + k * 0.176); for (const [o, d] of [[-0.2, 40], [-0.13, 58], [0.13, 58], [0.2, 40]]) u.lineTo(6 + Math.cos(w + o) * d, -28 + Math.sin(w + o) * d); } u.lineTo(44, 0); u.lineTo(-34, 0); u.closePath(); }, ROT);
      if (!um) { q.beginPath(); q.arc(6, -28, 36, 3.5, 5.9); strich(q, 6, "#ff8a86"); }
      m(q, u => { u.moveTo(-30, 26); u.bezierCurveTo(-60, 44, -44, 84, -26, 74); u.bezierCurveTo(-8, 66, -10, 38, -14, 26); u.closePath(); }, ROT);
      m(q, ell(0, 0, 54, 50), CREME, L + 1);
      if (!um) {
        inside(q, ell(0, 0, 51, 47), () => { q.fillStyle = FALTE; q.beginPath(); q.moveTo(-60, 40); q.quadraticCurveTo(20, 40, 52, -20); q.lineTo(70, 70); q.lineTo(-60, 70); q.fill(); shape(q, ell(26, 20, 13, 9), "#ff9fb4", null); });
        shape(q, ell(-10, -8, 32), MESSING, INK, L); q.beginPath(); q.arc(-10, -8, 27, 3.4, 5.2); strich(q, 4, "#ffe9a3");
      }
    }));
    at(c, -34, 4, oben, 1, () => blit(c, layer("mas-schnabel" + um, -96, -44, 22, 32, q => {
      m(q, u => { u.moveTo(0, -24); u.quadraticCurveTo(-44, -30, -78, 2); u.quadraticCurveTo(-42, 10, -2, 12); u.closePath(); }, ORANGE);
      if (!um) { q.beginPath(); q.moveTo(-14, -16); q.quadraticCurveTo(-38, -18, -54, -8); strich(q, 5, "#ffc977"); shape(q, ell(-32, -3, 4, 3), INK, null); }
    })));
    if (um) return;
    const klein = auge === "schreck", zu = auge === "press" || auge === "stolz";
    shape(c, ell(-10, -8, klein ? 27 : 22), zu ? CREME : "#fff", INK, 4);
    c.beginPath();
    if (auge === "press") { c.moveTo(-20, -18); c.lineTo(-2, -8); c.lineTo(-20, 2); strich(c, 6, INK); }
    else if (auge === "stolz") { c.arc(-10, -2, 12, 3.5, 5.9); strich(c, 7, INK); }
    else { const r = klein ? 6 : 12; shape(c, ell(klein ? -14 : -17, auge === "gier" ? -2 : -8, r), INK, null); shape(c, ell(klein ? -12 : -13, auge === "gier" ? -7 : -13, r * 0.35), "#fff", null); }
  }, 1);
}
/** Bodenschatten: verrät im Sprung, wie hoch das Huhn ist */
function schatten(c, h, luft) { const k = 1 + luft / 700; c.fillStyle = `rgba(8,16,40,${0.5 * k})`; c.beginPath(); c.ellipse(HX + h.x - 4, 4, 165 * k, 19 * k, 0, 0, TAU); c.fill(); }
const flughoehe = t => (t < LANDE ? -330 * (1 - (t / LANDE) ** 2) : 0);
function henne(c, s, h, m) {
  const t = s.t, um = m === weiss, R = um ? weissRohr : rohr, luft = flughoehe(t), zieh = 1 - zw(t, 0.07, LANDE), plumps = 0.16 * bogen(t, LANDE, LANDE + 0.12), sq = h.sq + plumps;
  at(c, HX + h.x, luft, 0, 1, () => {
    // Beine: im Sprung angezogen, beim Rennen wirbeln sie
    for (const [f, x] of [[1, 54], [0, -40]]) {   // fuss: beiseite gestellt, wenn dort ein Spieler steht
      const fuss = h.lauf ? x : mix(x, s.fuss[f], zw(t, 0.06, LANDE));
      const w = t * 44 + f * Math.PI, sx = h.lauf ? Math.sin(w) * 62 : zieh * (f ? 34 : -22), sy = h.lauf ? Math.max(0, Math.cos(w)) * 50 : zieh * 46;
      const knie = [(x + fuss) / 2 + 20 + sx * 0.4 + zieh * 16, -58 - sy * 0.6 + h.y * 0.5];
      R(c, q => { q.moveTo(x, -112 + h.y); q.lineTo(...knie); q.lineTo(fuss + sx, -10 - sy); }, 13, ORANGE);
      if (!um) shape(c, ell(...knie, 10), MESSING, INK, 4);
      at(c, fuss + sx, -sy, zieh * (f ? -0.7 : 0.5), 1, () => m(c, u => { u.moveTo(24, 0); u.lineTo(-40, 0); u.quadraticCurveTo(-36, -16, -6, -18); u.quadraticCurveTo(20, -16, 24, 0); u.closePath(); }, ORANGE));
    }
    at(c, 0, h.y - HEB, -0.12 * h.neig, 1 + sq * 0.8, () => {
      // Schwanz: drei Auspuffrohre, im Sprung und beim Plopp gespreizt
      const breit = 1 + 0.3 * zieh + 0.25 * bogen(t, LEGEN - 0.02, 0.7), rohrstueck = layer("mas-schwanz" + um, -36, -132, 36, 22, q => { m(q, box(-17, -100, 34, 110, 8), LILA); if (!um) { q.fillStyle = "#b9a3ff"; q.fillRect(-10, -90, 7, 82); } m(q, box(-23, -112, 46, 24, 7), MESSING); });
      for (const [w, l] of [[0.4, 0.92], [0, 1.06], [-0.42, 1]]) at(c, 128, -176, 0.84 + h.fl * 0.05 + w * breit, 1, () => blit(c, rohrstueck), l);
      if (um) m(c, RUMPF); else {
        blit(c, layer("mas-rumpf", -165, -240, 195, -30, q => {
          shape(q, RUMPF, CREME, null);
          inside(q, RUMPF, () => {
            q.fillStyle = FALTE; q.beginPath(); q.moveTo(-170, -128); q.quadraticCurveTo(-30, -24, 190, -128); q.lineTo(190, 0); q.lineTo(-170, 0); q.fill();
            q.fillStyle = "#fff"; q.beginPath(); q.ellipse(-40, -204, 74, 9, 0.18, 0, TAU); q.fill();
            q.beginPath(); for (const [x, y] of [[-132, -118], [-108, -96], [-116, -142]]) { q.moveTo(x - 12, y); q.quadraticCurveTo(x, y + 14, x + 12, y); } strich(q, 4, "#b79fd8");
            q.beginPath(); q.moveTo(118, -210); q.quadraticCurveTo(104, -120, 138, -60); strich(q, 4, "#b79fd8");
            for (const [x, y] of [[126, -184], [122, -142], [132, -100]]) shape(q, ell(x + 14, y, 4), MESSINGD, INK, 2.5);
          });
          shape(q, RUMPF, null, INK, L + 2);
          shape(q, ell(...LUKE, 82), MESSING, INK, L + 1); q.beginPath(); q.arc(...LUKE, 75, 3.3, 5); strich(q, 6, "#ffe9a3"); shape(q, ell(...LUKE, 66), "#27407c", INK, L);
          for (let i = 0; i < 8; i++) { const w = (i + 0.5) / 8 * TAU; shape(q, ell(LUKE[0] + Math.cos(w) * 74, LUKE[1] + Math.sin(w) * 74, 4.5), MESSINGD, INK, 3); }
        }));
        bauch(c, s);
      }
      hals(c, h, m);
      // Halstuch in Teamfarbe
      m(c, u => { u.moveTo(-136, -160); u.quadraticCurveTo(-96, -152, -40, -204); u.lineTo(-26, -184); u.quadraticCurveTo(-46, -160, -66, -148); u.lineTo(-84, -112); u.lineTo(-104, -134); u.quadraticCurveTo(-126, -132, -142, -138); u.closePath(); }, s.col);
      if (!um) { c.beginPath(); c.moveTo(-128, -149); c.quadraticCurveTo(-90, -144, -44, -186); strich(c, 5, "rgba(255,255,255,.5)"); }
      beule(c, h, t, m);
      // Flügel: genietete Blechfedern
      at(c, 98, -182, 0.55 - h.fl * 1.25, 1, () => blit(c, layer("mas-fluegel" + um, -40, -50, 156, 76, q => {
        for (const [w, l] of [[0.42, 104], [0.18, 126], [-0.06, 134]]) at(q, 0, 0, w, 1, () => { m(q, box(-6, -19, l, 38, 18), LILA); if (!um) { q.fillStyle = "#b9a3ff"; q.fillRect(34, -12, l - 62, 7); shape(q, ell(l - 24, 1, 5), MESSING, INK, 2.5); } });
        m(q, ell(0, 4, 27), MESSING); if (!um) shape(q, ell(0, 4, 10), MESSINGD, INK, 3);
      })));
      const auge = t < SCHLUCK ? "gier" : t > 0.49 && t < 0.57 ? "press" : t < HAU ? "rund" : t < 0.98 ? "schreck" : t < 1.22 ? "stolz" : "schreck";
      huhnkopf(c, s, h, auge, m);
    }, 1 - sq);
  });
}

// ---------- Ei und Hammer ----------
const EIFORM = u => { u.moveTo(0, -96); u.bezierCurveTo(50, -96, 74, -34, 74, 4); u.bezierCurveTo(74, 50, 42, 78, 0, 78); u.bezierCurveTo(-42, 78, -74, 50, -74, 4); u.bezierCurveTo(-74, -34, -50, -96, 0, -96); u.closePath(); };
const ZACK = [[-92, 6], [-62, -10], [-42, 12], [-18, -8], [6, 14], [30, -10], [54, 10], [92, -8]];
/** Goldene Schale mit Fußballmuster */
const schale = q => {
  shape(q, EIFORM, GOLD, null);
  inside(q, EIFORM, () => {
    q.fillStyle = GOLDD; q.beginPath(); q.moveTo(-90, 34); q.quadraticCurveTo(20, 66, 80, -50); q.lineTo(90, 90); q.lineTo(-90, 90); q.fill();
    q.beginPath(); for (const [a, b] of [[[0, -30], [0, -62]], [[25, -11], [52, -24]], [[15, 18], [34, 46]], [[-15, 18], [-34, 46]], [[-25, -11], [-52, -24]]]) { q.moveTo(...a); q.lineTo(...b); } strich(q, 6, "#a85c08");
    for (const p of [eck(0, -4, 27), eck(0, -84, 24, Math.PI / 2, 1.2), eck(72, -30, 26, 2.8, 0.8), eck(46, 64, 26, 0.6), eck(-46, 64, 26, 2.5), eck(-72, -30, 26, 0.3, 0.8)]) shape(q, p, "#b9690c", null);
    q.fillStyle = "#fffbe0"; q.beginPath(); q.ellipse(-36, -46, 9, 24, 0.5, 0, TAU); q.fill();
  });
  shape(q, EIFORM, null, INK, L + 2);
};
/** Untere Schalenhälfte */
const halb = q => {
  inside(q, poly([...ZACK, [92, 100], [-92, 100]]), () => schale(q));
  inside(q, EIFORM, () => { q.beginPath(); ZACK.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); strich(q, L + 4, INK); });
};
/** Schalenhut: flache, breite Kappe mit Ballmuster und heller, gezackter Bruchkante */
const KAPPE = [[-80, 2], [-64, 19], [-46, 6], [-26, 25], [-6, 9], [14, 27], [34, 9], [52, 22], [66, 4], [80, 4]];
const hut = () => layer("mas-hut", -92, -80, 92, 40, q => {
  const f = u => { u.moveTo(-80, 2); u.bezierCurveTo(-78, -42, -42, -68, 0, -68); u.bezierCurveTo(42, -68, 78, -42, 80, 4); for (const [x, y] of [...KAPPE].reverse()) u.lineTo(x, y); u.closePath(); };
  shape(q, f, GOLD, null);
  inside(q, f, () => {
    q.fillStyle = GOLDD; q.beginPath(); q.moveTo(-90, 0); q.quadraticCurveTo(30, 8, 62, -60); q.lineTo(90, -60); q.lineTo(90, 40); q.lineTo(-90, 40); q.fill();
    q.beginPath(); for (const [a, b] of [[[-20, -34], [-52, -26]], [[20, -34], [50, -28]], [[-12, -14], [-22, 12]], [[13, -14], [22, 12]], [[0, -50], [0, -70]]]) zug(q, [a, b]); strich(q, 5.5, "#a85c08");
    for (const p of [u => { for (const [x, y] of [[0, -52], [24, -37], [14, -13], [-14, -13], [-24, -37]]) u.lineTo(x, y); u.closePath(); }, eck(-70, -14, 23, 0.3, 0.8), eck(70, -14, 23, 2.8, 0.8)]) shape(q, p, "#b9690c", null);
    q.beginPath(); zug(q, KAPPE); strich(q, 15, "#fff3c4");
    shape(q, ell(-42, -44, 6, 14, 0.9), "#fffbe0", null);
  });
  shape(q, f, null, INK, L + 1);
});

/** Mitte des Eis im Flug: aus dem Heck, im Bogen über die Köpfe, aufs Band */
const eiflug = (s, q) => [mix(HX + 130, s.X, q), mix(-215, BAND - EM, q) - 4 * q * (1 - q) * 42];
/** Ei: springt aus dem Huhn, plumpst aufs Band, wird vom Hammer gestaucht und reißt */
function ei(c, s) {
  const t = s.t; if (t < LEGEN || t >= AUF) return;
  const q = clamp((t - LEGEN) / (FALL - LEGEN), 0, 1), k = t - HAU, n = t - FALL, [x, y] = eiflug(s, q);
  if (n < 0.06) {   // Schweif
    const li = [], re = [], a = clamp(q - 0.42, 0, 1), b = Math.max(a, q - 0.02);
    for (let i = 0; i <= 8; i++) { const u = mix(a, b, i / 8), [px, py] = eiflug(s, u), w = i * 8 * (1 - zw(n, 0, 0.06)); li.push([px, py - w]); re.push([px, py + w]); }
    shape(c, poly([...li, ...re.reverse()]), "rgba(255,240,150,.75)", null);
  }
  const st = (n > 0 ? 0.17 * Math.exp(-n * 20) * Math.cos(n * 42) : 0) + (k > 0 ? 0.15 * eo(k / 0.025) * (1 - 0.35 * zw(k, 0.07, 0.11)) : 0), zit = k > 0.06 ? Math.sin(t * 90) * 4 : 0;
  at(c, x + zit, q < 1 ? y + EM : BAND, 0, 1 + st, () => at(c, 0, -EM, (q - 1) * TAU, EG * mix(0.55, 1, eo(q / 0.28)), () => {
    c.translate(0, 9);
    shape(c, EIFORM, null, "#fff", L + 2 + 2 * RAND / EG); blit(c, layer("mas-ei", -84, -106, 84, 88, schale));
    const glanz = bogen(t, 0.7, HAU); if (glanz > 0.05) shape(c, star(-40, -58, 7 * glanz, 34 * glanz, 4), "#fff", INK, 3);
    if (k <= 0) return;
    // Risse: vom Einschlag aus, dann rundum
    const teil = (l, a) => zug(c, l.slice(0, Math.max(2, Math.ceil(l.length * clamp(a, 0, 1))))), r = eo(k / 0.07);
    inside(c, EIFORM, () => { for (const [w, col] of [[13, INK], [5, "#fffbe0"]]) { c.beginPath(); teil([[48, -66], [24, -44], [30, -24], [2, -8], [8, 12]], r); teil([[48, -66], [14, -72], [-2, -52], [-30, -60], [-42, -36]], r); teil([[48, -66], [58, -36], [46, -14], [66, 6]], r); if (k > 0.03) teil([...ZACK].reverse(), (k - 0.03) / 0.06); strich(c, w, col); } });
  }), 1 - st);
}
/** Hammer neben dem Ei: holt weit aus, bleibt im Treffer stehen und zerspringt selbst an der Schale; prallt zurück, kippt am Ende um und verpufft */
function hammer(c, s) {
  const t = s.t, da = HAMG * back((t - 0.14) / 0.16) * (1 - zw(t, WEG, WEG + 0.07)); if (da < 0.03) return;
  const hol = zw(t, 0.54, 0.73), hau = clamp((t - HAU + 0.05) / 0.05, 0, 1) ** 2, f = t - AUF, zurueck = eo(f / 0.16), nach = f > 0.1 ? 0.13 * Math.exp(-(f - 0.1) * 9) * Math.sin((f - 0.1) * 26) : 0;
  const um = clamp((t - KIPP) / 0.1, 0, 1) ** 2, kaputt = t >= KNACKS, prall = 0.07 * bogen(t, KNACKS, KNACKS + 0.05);
  const rot = mix(mix(mix(0.1, 0.72, hol), -0.62, hau) + prall, 0.6, zurueck) + nach + 0.76 * um - 0.12 * bogen(t, KIPP + 0.1, KIPP + 0.17);
  at(c, s.X + HAMX, 0, 0, da, () => {
    weiss(c, box(-42, -14, 84, 16, 6)); at(c, 0, -36, rot, 1, () => { weissRohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -170); }, 16); weiss(c, box(-85, -252, 170, 100, 9)); });
    shape(c, box(-42, -14, 84, 16, 6), "#5a6aa0", INK, L); rohr(c, q => { q.moveTo(0, -14); q.lineTo(0, -32); }, 18, STAHL);
    at(c, 0, -36, rot, 1, () => {
      rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -170); }, 16, "#e2a35a");
      blit(c, layer("mas-hammer" + kaputt, -104, -262, 96, -140, q => {
        const k = box(-66, -244, 132, 84, 13); shape(q, k, ROT, null); inside(q, k, () => { q.fillStyle = "#ff8580"; q.fillRect(-70, -240, 140, 15); q.fillStyle = ROTD; q.fillRect(-70, -184, 140, 26); }); shape(q, k, null, INK, L + 1);
        shape(q, box(60, -252, 25, 100, 9), MESSING, INK, L);
        if (!kaputt) shape(q, box(-85, -252, 25, 100, 9), MESSING, INK, L);
        else {   // Schlagfläche mit Scharte, darin ein goldener Splitter, dazu ein Riss bis zum Stern
          shape(q, poly([[-78, -252], [-62, -252], [-60, -152], [-80, -152], [-85, -178], [-70, -190], [-82, -202], [-68, -216], [-86, -230]]), MESSING, INK, L);
          shape(q, poly([[-64, -204], [-98, -226], [-92, -200], [-100, -184]]), GOLD, INK, 4); shape(q, poly([[-70, -204], [-90, -214], [-87, -203]]), "#fffbe0", null);
          q.beginPath(); zug(q, [[-60, -204], [-46, -214], [-42, -198], [-28, -206]]); strich(q, 5, INK);
        }
        shape(q, star(4, -202, 12, 27), "#fff", INK, 4);
      }));
      shape(c, ell(0, 0, 15), MESSING, INK, L);
    });
  });
}
/** Einschlag: Zackenstern hinter Hammer und Ei; aus dem Hammerkopf fliegen rote und goldene Brocken */
function einschlag(c, s) {
  const k = s.t - HAU, x = s.X + 44, g = (0.86 + 0.14 * eo((s.t - KNACKS) / 0.03)) * eo(k / 0.03) * (1 - zw(s.t, AUF - 0.01, AUF + 0.03)); if (k <= 0) return;
  if (g > 0.05) { shape(c, star(x, -196, 100 * g, 172 * g, 11, 0.2), GOLD, INK, L); shape(c, star(x, -196, 76 * g, 132 * g, 11, 0.2), "#fff", null); }
}
function brocken(c, s) {
  const k = s.t - KNACKS, weg = 1 - zw(k, 0.16, 0.26); if (k <= 0 || weg < 0.05) return;
  BROCKEN.forEach(([vx, vy, gr, col], i) => at(c, s.X + 40 + vx * k, -190 + vy * k + 2400 * k * k, k * (i % 2 ? 11 : -9), gr * weg, () => shape(c, poly(SCHERBEN[i % 3]), col, INK, 4)));
}
const BROCKEN = [[-620, -560, 1.2, ROT], [-260, -760, 1, MESSING], [300, -780, 1.25, ROT], [700, -480, 0.95, MESSING]];
/** Band: fährt aus dem Huhn aus und wird auf der Flucht eingezogen; helle Oberkante, ruhige Laufstreifen, drehende Rollen */
function foerderband(c, s, h) {
  const t = s.t, k = eo((t - 0.12) / 0.18) * (1 - zw(t, LOS - 0.01, LOS + 0.12)); if (k < 0.03) return;
  const x0 = HX + 60 + h.x, x1 = mix(x0, s.X + 104, k), lauf = eo((Math.min(t, FALL) - 0.3) / 0.4) * 300 - 900 * Math.max(0, t - LOS), koerper = box(x0, BAND, x1 - x0, 32, 14), rollen = [mix(x0, x1, 0.45), x1 - 18].filter(x => x > x0 + 30);
  shape(c, koerper, null, "#fff", L + 9); shape(c, koerper, "#4c62b3", INK, L);
  c.beginPath(); for (let x = x1 - 44 - (((lauf % 62) + 62) % 62); x > x0 + 12; x -= 62) { c.moveTo(x + 7, BAND + 13); c.lineTo(x - 5, BAND + 25); } strich(c, 10, "#7f96e0");
  c.beginPath(); c.moveTo(x0 + 12, BAND + 5); c.lineTo(Math.max(x0 + 12, x1 - 12), BAND + 5); strich(c, 6, "#d6e0ff");
  for (const x of rollen) { shape(c, ell(x, BAND + 19, 15), STAHL, INK, 4); const w = -lauf / 15; c.beginPath(); c.moveTo(x - Math.cos(w) * 8, BAND + 19 - Math.sin(w) * 8); c.lineTo(x + Math.cos(w) * 8, BAND + 19 + Math.sin(w) * 8); strich(c, 4, INK); }
}
// ---------- Küken ----------
function kuekenFluegel(q, m) {
  m(q, u => { u.moveTo(-20, -26); u.bezierCurveTo(30, -74, 92, -74, 138, -52); u.quadraticCurveTo(134, -30, 114, -27); u.quadraticCurveTo(116, -6, 90, -5); u.quadraticCurveTo(88, 16, 60, 14); u.quadraticCurveTo(30, 36, -20, 24); u.closePath(); }, FLAUM);
  if (m === farbig) { q.beginPath(); q.moveTo(104, -40); q.quadraticCurveTo(84, -32, 66, -32); q.moveTo(82, -15); q.quadraticCurveTo(62, -8, 46, -10); strich(q, 6, FLAUMD); q.beginPath(); q.moveTo(14, -40); q.quadraticCurveTo(50, -62, 84, -58); strich(q, 6, "#fff6b0"); }
}
const lachkopf = (q, ch) => drawHead(q, ch, 0, KY, KR, { dir: 1, mood: "happy", look: 0, t: 1 });
const kopffrei = ch => layer("mas-kopffrei" + ch, -190, KY - 190, 190, KY + 130, q => lachkopf(q, ch));
/** Der Kopf unter dem Hut: Haare über der Hutkante plattgedrückt (neu umrandet), auf der Stirn der Schatten der Schale */
const kopfplatt = ch => layer("mas-platt" + ch, -190, KY - 170, 190, KY + 130, q => {
  const kante = (u, d) => { u.moveTo(-180, KY + 30 + d); u.bezierCurveTo(-122, KY - 23 + d, -94, KY - 48 + d, -58, KY - 69 + d); u.lineTo(58, KY - 69 + d); u.bezierCurveTo(94, KY - 48 + d, 122, KY - 23 + d, 180, KY + 30 + d); };
  lachkopf(q, ch);
  q.globalCompositeOperation = "destination-out"; q.beginPath(); kante(q, 0); for (const [x, y] of [[200, 30], [200, -180], [-200, -180], [-200, 30]]) q.lineTo(x, KY + y); q.fill();
  q.globalCompositeOperation = "source-atop"; q.beginPath(); kante(q, 0); strich(q, 12, "#fff"); q.beginPath(); kante(q, 8); strich(q, 7, INK);
  inside(q, ell(0, KY, KR - 7), () => { q.fillStyle = "rgba(40,16,50,.34)"; q.beginPath(); KAPPE.forEach(([x, y], i) => (i ? q.lineTo : q.moveTo).call(q, x * 1.05 + 3, KY - KR * 0.7 + y + 12)); q.lineTo(90, KY - 90); q.lineTo(-90, KY - 90); q.fill(); });
});
function kueken(c, s) {
  const k = s.t - AUF; if (k < 0 || s.t > ABFLUG + 0.24) return;
  const flug = Math.max(0, s.t - ABFLUG) / 0.2, ducken = bogen(s.t, ABFLUG - 0.08, ABFLUG + 0.02) * 0.1, gr = (0.76 + 0.26 * back(k / 0.13)) * mix(1, 0.66, zw(flug, 0, 0.6)), st = ducken + 0.14 * Math.cos(k * 24) * Math.exp(-k * 9), w = k * 25, hop = zw(k, 0.18, 0.26) * Math.max(0, Math.sin(w)) * 8;
  const fl = -0.12 - 0.42 * Math.sin(w + 0.6), schwank = Math.sin(k * 12.5) * 0.045 * zw(k, 0.15, 0.3);
  const hq = clamp((s.t - AUF) / (HUT - AUF), 0, 1), klapp = s.t > HUT ? 0.2 * Math.exp(-(s.t - HUT) * 14) * Math.cos((s.t - HUT) * 34) : 0;
  // Abflug: erst flach zur Seite (kleiner werdend, Scheitel bleibt unter dem Band), steigen erst, wenn das Band weg ist
  at(c, s.X + 1240 * flug ** 1.5, BAND - hop - 26 * zw(s.t, LOS, ABFLUG) - 60 * zw(flug, 0, 0.5) - 260 * Math.max(0, flug - 0.55) ** 1.3, schwank + Math.min(0.42, flug * 1.3), gr * (1 - st), () => {
    for (const m of [weiss, farbig]) {
      for (const f of [-1, 1]) at(c, f * 54, -118, f * fl, f * 1.22, () => blit(c, layer("mas-kfl" + (m === weiss), -36, -90, 158, 50, q => kuekenFluegel(q, m))), 1.22);
      blit(c, layer("mas-flaum" + (m === weiss), -120, -180, 120, 28, q => {
        m(q, u => { for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, b = a - TAU / 28; if (i) u.quadraticCurveTo(Math.cos(b) * 116, -112 + Math.sin(b) * 60, Math.cos(a) * 88, -112 + Math.sin(a) * 42); else u.moveTo(88, -112); } u.closePath(); }, FLAUM);
        if (m === weiss) at(q, 0, -78 * EG, 0, EG, () => m(q, u => { u.moveTo(-74, 4); u.bezierCurveTo(-74, 50, -42, 78, 0, 78); u.bezierCurveTo(42, 78, 74, 50, 74, 4); u.closePath(); }));
      }));
    }
    blit(c, s.t < HUT ? kopffrei(s.ch) : kopfplatt(s.ch));
    // Flaumkragen vorm Kinn, Schale als Hose, Füße
    blit(c, layer("mas-hose", -112, -150, 112, 12, q => {
      shape(q, u => { u.moveTo(-88, -118); for (let i = 0; i < 6; i++) { const y = -119 - Math.abs(i - 2.5) * 3; u.quadraticCurveTo(-73 + i * 29.3, y - 32, -58.7 + i * 29.3, y); } u.lineTo(70, -84); u.lineTo(-70, -84); u.closePath(); }, FLAUM, INK, L);
      at(q, 0, -78 * EG, 0, EG, () => halb(q));
    }));
    for (const f of [-1, 1]) at(c, f * 34, -12, f * 0.25 + Math.sin(w + f) * 0.2 * (s.t > HUT ? 1 : 0), 1, () => shape(c, u => { u.moveTo(-9, 4); u.lineTo(-24, -20); u.quadraticCurveTo(-15, -28, -9, -17); u.quadraticCurveTo(0, -36, 9, -17); u.quadraticCurveTo(15, -28, 24, -20); u.lineTo(9, 4); u.closePath(); }, "#ff7f1f", INK, 4));
    // Schalenhut: fliegt flach zur Seite weg, dreht sich einmal und plumpst auf den Kopf
    at(c, 3 + Math.sin(hq * Math.PI) * 104, mix(-262, KY - KR * 0.7 - hop * 0.6, hq) - Math.sin(hq * Math.PI) * 26, hq * (TAU + 0.15) + klapp, 1.02 * (1 + klapp), () => blit(c, hut()), 0.92 * (1 - klapp));
    // Zwei Glanzsterne auf der Schale, sobald der Hut sitzt
    for (const [x, y, r, t0] of [[-46, -296, 34, HUT + 0.02], [52, -40, 26, HUT + 0.05]]) { const g = bogen(s.t, t0, t0 + 0.19); if (g > 0.05) shape(c, star(x, y, r * 0.24 * g, r * g, 4), "#fff", INK, 3.5); }
  }, gr * (1 + st));
}
/** Aufbruch: Knallstern und warme, nach außen auslaufende Strahlen hinter dem Küken */
const strahlen = () => layer("mas-strahlen", -350, -350, 350, 350, q => {
  const g = q.createRadialGradient(0, 0, 60, 0, 0, 345); for (const [o, a] of [[0, 0.95], [0.45, 0.6], [1, 0]]) g.addColorStop(o, `rgba(255,196,60,${a})`);
  q.fillStyle = g; q.beginPath(); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU, b = i % 2 ? 0.13 : 0.2; q.moveTo(0, 0); q.lineTo(Math.cos(w - b) * 350, Math.sin(w - b) * 350); q.lineTo(Math.cos(w + b) * 350, Math.sin(w + b) * 350); } q.fill();
}, 0.5);
function knall(c, s, a) {
  const k = s.t - AUF; if (k < 0) return;
  const weg = 1 - zw(s.t, 1.24, 1.34), g = eo(k / 0.1) * (1 - zw(k, 0.07, 0.19));
  if (a.hi && weg > 0) { c.save(); c.globalAlpha *= 0.85 * weg; at(c, s.X, -170, 0.16 + k * 0.4, eo(k / 0.16), () => blit(c, strahlen())); c.restore(); }
  if (g > 0.05) { shape(c, star(s.X, -170, 165 * g, 262 * g, 13, 0.1), COL.gold, INK, L + 1); shape(c, star(s.X, -170, 130 * g, 205 * g, 13, 0.1), "#fff", null); }
}

// ---------- Schalen, Federn, Dotter, Abgang ----------
const SCHERBEN = [[[-20, 8], [-6, -18], [14, -12], [22, 10], [2, 16]], [[-16, -10], [12, -16], [20, 8], [-4, 16]], [[-12, 12], [0, -18], [16, 12]]];
const LIEGT = [[126, 20, 1.5, 0.17], [-66, 30, 1.35, 0.2], [292, 22, 1.7, 0.23]];   // Schalenstücke: Ort neben dem Ei, Größe, Flugzeit
const feder = col => layer("mas-feder" + col, -14, -34, 14, 34, q => { shape(q, u => { u.moveTo(0, 30); u.bezierCurveTo(-18, 6, -10, -22, 2, -30); u.bezierCurveTo(14, -14, 12, 12, 0, 30); u.closePath(); }, col, INK, 3.5); q.beginPath(); q.moveTo(0, 28); q.quadraticCurveTo(-2, 4, 2, -16); strich(q, 2.5, INK); }, 2);
/** Aufbruch: Die Federn stieben nur im Knall und sind weg, bevor das Bild steht */
function federn(c, s, a) {
  const k = s.t - AUF, schub = 1 - Math.exp(-9 * k), welk = 1 - zw(k, 0.09, 0.17); if (k < 0 || welk < 0.05) return;
  for (let i = 0, n = a.n(6); i < n; i++) {
    const f = i % 2 ? -1 : 1, w = -0.75 + (i >> 1) * 0.5, v = 420 + (i % 3) * 50;
    at(c, s.X + f * Math.cos(w) * v * schub, -160 + Math.sin(w) * v * 0.6 * schub, f * (Math.PI / 2 + w + k * 5), 1.8 * welk, () => blit(c, feder(FLAUM)));
  }
}
/** Drei Schalenstücke fliegen im Bogen heraus und bleiben frei neben dem Ei liegen */
function schalen(c, s) {
  const k = s.t - AUF; if (k < 0) return;
  LIEGT.forEach(([x, y, gr, dauer], i) => {
    const q = clamp(k / dauer, 0, 1), n = k - dauer, g = gr * (1 - zw(s.t, 1.33 + i * 0.03, 1.42 + i * 0.03)); if (g < 0.05) return;
    const hoch = 4 * q * (1 - q) * 150 + 16 * bogen(n, 0, 0.09);
    if (q === 1) { c.fillStyle = "rgba(8,16,40,.35)"; c.beginPath(); c.ellipse(s.X + x, y + 9 * g, 24 * g, 6 * g, 0, 0, TAU); c.fill(); }
    at(c, s.X + x * q, mix(-150, y, q) - hoch, (1 - q) * 9 + i * 0.5 - 0.3, g, () => blit(c, layer("mas-scherbe" + i, -28, -24, 28, 24, u => { const f = poly(SCHERBEN[i]); shape(u, f, GOLD, "#fff", 9); inside(u, f, () => { u.fillStyle = GOLDD; u.fillRect(-30, 2, 60, 30); u.fillStyle = "#fffbe0"; u.fillRect(-12, -14, 10, 7); }); shape(u, f, null, INK, 4); }, 2)));
  });
}
/** Flucht: Staubballen in der Spur des Huhns, dazu drei Schwanzfedern, die hinter ihm zu Boden segeln */
function flucht(c, t) {
  for (let i = 0; i < 5; i++) { const t0 = LOS + 0.012 + i * 0.026; puff(c, HX + haltung(t0).x + 46, -22 - (i % 2) * 12, 34 + i * 5, (t - t0) / 0.22); }
  const k = t - LOS - 0.03; if (k <= 0 || k > 0.24) return;
  for (let i = 0; i < 3; i++) at(c, HX + 216 + i * 52 - 60 * eo(k / 0.2), -290 + i * 62 + 520 * k * (0.5 + i * 0.16), 0.5 + i * 0.8 + Math.sin(k * 16 + i * 2) * 0.5, 1.7 * eo(k / 0.03) * (1 - zw(k, 0.13, 0.24)), () => blit(c, feder(CREME)));
}
/** Spiegelei im hohen Bogen aus der Schale auf den Kopf des Gegners */
function dotterflug(c, s) {
  const q = (s.t - AUF - 0.01) / (KLATSCH - AUF - 0.01); if (q <= 0 || q >= 1) return;
  const ziel = ((s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir) / s.gr, seite = Math.sign(ziel - s.X);
  const ort = u => [mix(s.X + seite * 150, ziel, u) + seite * Math.sin(u * Math.PI) * 84, mix(-190, -118 / s.gr, u * u) - Math.sin(u * Math.PI) * 74], [x, y] = ort(q);
  for (const [d, r] of [[0.2, 11], [0.32, 7]]) if (q > d) { const [px, py] = ort(q - d); shape(c, ell(px - seite * 40, py - 34, r), KLAR, INK, 4); }
  at(c, x, y, seite * mix(-0.7, 0.1, q), 0.8 + 0.5 * eo(q / 0.4), () => blit(c, layer("mas-spiegelei", -80, -62, 80, 66, u => {
    eiweiss(u, p => { p.moveTo(-70, 2); p.bezierCurveTo(-76, -26, -48, -26, -40, -40); p.bezierCurveTo(-24, -62, 2, -40, 20, -48); p.bezierCurveTo(48, -60, 60, -34, 58, -22); p.bezierCurveTo(78, -14, 76, 12, 58, 12); p.bezierCurveTo(60, 34, 42, 38, 32, 34); p.bezierCurveTo(26, 60, 4, 58, 2, 40); p.bezierCurveTo(-16, 38, -30, 52, -42, 36); p.bezierCurveTo(-52, 22, -68, 24, -70, 2); p.closePath(); });
    dotter(u, 0, -6, 31, 27);
  })));
}
/** Eiweiß mit knusprig braunem Rand, damit es auf dem Kopf nicht wie Haar aussieht */
function eiweiss(c, f) { shape(c, f, KLAR, null); inside(c, f, () => { c.beginPath(); f(c); strich(c, 17, "#e9a94f"); strich(c, 11, "#ffe2a8"); }); shape(c, f, null, INK, L); }
function dotter(c, x, y, rx, ry) {
  shape(c, ell(x, y, rx, ry), DOTTER, null); inside(c, ell(x, y, rx, ry), () => { c.beginPath(); c.ellipse(x - 5, y - 6, rx, ry, 0, 0, TAU); c.fillStyle = "#ffc93a"; c.fill(); }); shape(c, ell(x, y, rx, ry), null, INK, 4.5);
  c.beginPath(); c.ellipse(x, y, rx * 0.62, ry * 0.62, 0, 3.4, 4.7); strich(c, 6, "#fff6cf");
}
/** Kleine Puffwolke: Bällchen stieben auseinander und schrumpfen weg */
function puff(c, x, y, gr, k) {
  if (k <= 0 || k >= 1) return;
  const p = [0, 1, 2, 3, 4, 5, 6].map(i => { const w = i / 6 * TAU + 0.4, d = i < 6 ? 1 : 0; return [x + d * Math.cos(w) * gr * (0.4 + 0.8 * eo(k)), y + d * Math.sin(w) * gr * (0.3 + 0.5 * eo(k)), gr * (0.5 + 0.12 * (i % 3)) * eo(k / 0.2) * (1 - zw(k, 0.25 + i * 0.04, 0.75 + i * 0.05))]; }).filter(b => b[2] > 2);
  for (const [d, col, v] of [[L, INK, 0], [0, "#e3d8f5", 0], [0, "#fff", 0.2]]) { c.fillStyle = col; c.beginPath(); for (const [px, py, q] of p) { const rr = q * (1 - v) + d; c.moveTo(px + rr, py - q * v); c.arc(px, py - q * v, rr, 0, TAU); } c.fill(); }
}
export default {
  dur: ENDE, still: 1.2, hoch: 386, ball: true, react: { opp: ["masSpiegelei", 0] },
  reaktionen: {
    // Spiegelei klatscht auf den Kopf und hängt schief über die Augen, die kneift er zu; zum Schluss schüttelt er es ab
    masSpiegelei(p, r, t) {
      const ruhig = reducedMotion(), k = ruhig ? 1 : t - KLATSCH; if (k < 0) return {};
      const lauf = eo(k / 0.35), fl = Math.exp(-k * 9) * Math.cos(k * 30), wab = Math.exp(-k * 5) * Math.sin(k * 26), ab = ruhig ? 0 : clamp((t - RUTSCH) / 0.12, 0, 1), m = r / 50 * (1 - 0.75 * ab ** 3);
      return { mood: "sad", dx: ab > 0 ? Math.sin(ab * 11) * 7 * (1 - ab) : 0, front: c => ab < 1 && at(c, p.x - p.dir * r * 1.5 * ab ** 1.4, p.y + r * 1.3 * ab * ab - r * 0.5 * bogen(ab, 0, 0.7), -p.dir * ab * 1.5, p.dir * m * (1 + 0.2 * fl), () => {
        c.lineJoin = c.lineCap = "round";
        eiweiss(c, u => {
          u.moveTo(-62, -34); u.bezierCurveTo(-60, -62, -34, -66, -20, -74); u.bezierCurveTo(4, -88, 26, -66, 44, -66); u.bezierCurveTo(66, -64, 62, -44, 72, -36); u.bezierCurveTo(88, -22, 76, -6, 62, -10);
          u.bezierCurveTo(60, 14 + 12 * lauf, 46, 16 + 12 * lauf, 42, 8); u.bezierCurveTo(36, 19, 16, 19, 10, 9); u.bezierCurveTo(6, 16, -8, 18, -14, 10);
          u.bezierCurveTo(-18, 7, -24, 7, -26, 10); u.bezierCurveTo(-26, 14 + 40 * lauf, -52, 14 + 40 * lauf, -48, 0); u.bezierCurveTo(-50, -10, -58, -8, -60, -14); u.bezierCurveTo(-74, -14, -74, -32, -62, -34); u.closePath();
        });
        if (!ab) { c.beginPath(); for (const f of [-1, 1]) { c.moveTo(9 + f * 23, -13); c.lineTo(9 + f * 8, -6); c.lineTo(9 + f * 23, 1); } strich(c, 5.5, INK); }
        at(c, 6 + wab * 7, -46, wab * 0.2, 1 + fl * 0.2, () => dotter(c, 0, 0, 34, 24), 1 - fl * 0.3);
      }, m * (1 - 0.25 * fl)) };
    },
  },
  // Platz fürs Ei: weg von beiden Spielern, aber so, dass der ausholende Hammer im Bild bleibt
  start(s) {
    // Füße des Huhns so weit wie möglich neben die Spieler stellen
    const orte = s.pos.map(p => (p - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.ende - HX), platz = x => Math.min(70, ...orte.map(o => Math.abs(o - x)));
    const steh = l => l.reduce((m, x) => (platz(x) > platz(m) ? x : m));
    s.fuss = [steh([-40, -58, -76, -92]), steh([54, 74, 94, 112])];
    s.X = frei(s, [690, 720, 750, 640, 600, 560, 790, 830, 870].filter(x => (x + 437) * s.ende < 1490), 160);
  },
  back(c, s, a) {
    const t = s.t, dampf = (n, kraft) => { for (let i = 0; i < a.n(n); i++) { const w = rand(0.4, 1.2); a.P({ type: "smoke", ...welt(s, HX + 128 + Math.sin(w) * 120, -176 - HEB - Math.cos(w) * 120), vx: s.dir * Math.sin(w) * kraft, vy: -Math.cos(w) * kraft, life: rand(0.25, 0.5), size: rand(9, 17), col: "rgba(255,255,255,.75)", drag: 3 }); } };
    einmal(s, "plumps", LANDE, () => { a.shake(20); staub(s, a, HX, 190, 16); });
    einmal(s, "dong", FALL, () => a.shake(8));
    einmal(s, "plopp", LEGEN, () => dampf(6, 420));
    einmal(s, "schlag", HAU, () => a.shake(14)); einmal(s, "rums", KIPP + 0.1, () => { a.shake(8); staub(s, a, s.X + HAMX + 170, 60, 6); });
    einmal(s, "bruch", AUF, () => { a.shake(24); });
    feld(c, s, () => {
      const h = haltung(t);
      schatten(c, h, flughoehe(t)); knall(c, s, a); federn(c, s, a); foerderband(c, s, h);
      if (t >= HAU) { einschlag(c, s); ei(c, s); hammer(c, s); brocken(c, s); } else { hammer(c, s); ei(c, s); }   // im Treffer liegt der Hammerkopf vor dem Ei
      for (const m of [weiss, farbig]) henne(c, s, h, m);
      if (t < PICK) drawBall(c, s.skin, mix(-50, -52, t / PICK), mix(s.y - G, -93, zw(t, 0.05, PICK)), 31, t * 5);
      schalen(c, s);
      if (t > LOS) flucht(c, t);
      puff(c, s.X + HAMX + 100, -46, 62, (t - WEG + 0.01) / 0.16); puff(c, s.X, BAND + 6, 46, (t - ABFLUG) / 0.17);
      kueken(c, s);
    });
  },
  front(c, s) { feld(c, s, () => dotterflug(c, s)); },
  ton({ osc, noise }) {
    osc("sine", 120, 45, 0.18, 0.6, LANDE); noise(0.1, 0.3, "lowpass", 700, 1, LANDE);                                   // plumps
    osc("square", 1300, 700, 0.05, 0.14, PICK); osc("sine", 420, 110, 0.14, 0.45, SCHLUCK);                              // schnapp, schluck
    for (let i = 0; i < 6; i++) osc("square", i % 2 ? 230 : 180, 150, 0.03, 0.09, BAUCH + i * 0.016);                    // Zahnräder
    osc("sawtooth", 180, 420, 0.1, 0.1, LEGEN - 0.1); osc("sine", 260, 1100, 0.09, 0.45, LEGEN); noise(0.12, 0.2, "highpass", 3000, 1, LEGEN); // pressen, plopp
    osc("sine", 190, 70, 0.12, 0.4, FALL); osc("triangle", 1400, 1400, 0.25, 0.1, FALL);                                  // dong, goldener Nachklang
    osc("square", 1900, 800, 0.05, 0.18, HAU); noise(0.05, 0.5, "bandpass", 1800, 1, HAU);                               // tock
    noise(0.09, 0.4, "bandpass", 900, 1.5, KNACKS, 2600); osc("sine", 150, 60, 0.12, 0.3, KIPP + 0.1); noise(0.06, 0.25, "lowpass", 600, 1, KIPP + 0.1); // Hammer birst, später fällt er um
    noise(0.22, 0.5, "highpass", 1800, 1, AUF, 5000); [1046, 1318, 1568].forEach((f, i) => osc("triangle", f, f, 0.3, 0.12, AUF + 0.01 + i * 0.03)); // Schale bricht, Glanz
    noise(0.09, 0.45, "lowpass", 900, 1, KLATSCH, 250); osc("sine", 330, 90, 0.12, 0.35, KLATSCH);                       // klatsch
    for (const t of [0.97, 1.13]) osc("square", 720, 640, 0.05, 0.1, t); osc("square", 760, 1280, 0.13, 0.12, LOS - 0.02);     // ga-gack-gaaack
    for (let i = 0; i < 4; i++) osc("sine", 2300, 3000, 0.04, 0.14, 1.14 + i * 0.07);                                    // Küken piept
    noise(0.16, 0.2, "bandpass", 700, 0.8, LOS, 1800); osc("square", 900, 1500, 0.1, 0.1, ABFLUG); noise(0.2, 0.25, "bandpass", 900, 0.8, ABFLUG, 2600); // Huhn rennt, Küken schwirrt ab
    osc("sine", 520, 160, 0.1, 0.2, RUTSCH);                                                                            // flutsch
  },
};
