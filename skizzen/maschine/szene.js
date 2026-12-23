// Maschine „Die Legehenne“: Ein mechanisches Riesenhuhn plumpst vors Tor, schluckt den Ball und schickt ihn durch die Zahnräder im
// Bauch. Hinten rollt ein goldenes Ei mit Ballmuster heraus, der Hammer klopft es auf: Heraus platzt der Torschütze als Riesenküken
// mit Schalenhut, und der Dotter klatscht dem Gegner auf den Kopf.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { COL, ENDE, G, GOAL_W, INK, L, TAU, W, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rand, rng, rohr, shape, smooth, star, staub, strich, welt } from "../kit.js";

const CREME = "#fff5de", FALTE = "#d5c2ee", LILA = "#8d6bff", LILAD = "#5f41d2", MESSING = "#ffc233", MESSINGD = "#d98d1a", ROT = "#ee3b45", ROTD = "#b81f35", ORANGE = "#ff9a1f", DUNKEL = "#1d2547", STAHL = "#8fa0c4";
const GOLD = "#ffd02e", GOLDD = "#e8991a", FLAUM = "#fff08a", FLAUMD = "#f2c43a", KLAR = "#fffdf6", DOTTER = "#ffab14";
const LANDE = 0.11, PICK = 0.21, SCHLUCK = 0.31, BAUCH = 0.42, LEGEN = 0.56, STEHT = 0.74, HAU = 0.81, AUF = 0.89, KLATSCH = 1.08, HUT = 1.1, LOS = 1.38;
const HX = 200, BAND = -36;                                            // Huhn: Mitte; Förderband: Oberkante
const RAND = 9;                                                       // weißer Rand um Huhn und Küken
const EG = 1.18, KR = 82, KY = -198;                                  // Größe des Eis; Kopf des Kükens: Radius, Höhe

/** 0 vor a, 1 nach b, dazwischen weich */
const zw = (t, a, b) => smooth((t - a) / (b - a));
/** Ein Bogen 0 → 1 → 0 zwischen a und b */
const bogen = (t, a, b) => Math.sin(clamp((t - a) / (b - a), 0, 1) * Math.PI);

// ---------- Zwei Stifte: erst alles als weißer Umriss, dann farbig darüber ----------
const farbig = (c, path, fill, lw = L) => shape(c, path, fill, INK, lw);
const weiss = (c, path, _fill, lw = L) => shape(c, path, "#fff", "#fff", lw + 2 * RAND);
const farbigRohr = rohr;
const weissRohr = (c, path, w) => { c.beginPath(); path(c); strich(c, w + 8 + 2 * RAND, "#fff"); };

// ---------- Huhn ----------
/** Haltung zu festen Zeiten, dazwischen weich: y tiefer, sq Stauchen, kx/ky Kopf, kr Drehung (minus = Schnabel ab), auf Schnabel, fl Flügel hoch, blick 1 Tor, -1 Feld */
const HALTUNG = [
  [0.00, { y: 0, sq: -0.1, kx: -112, ky: -262, kr: 0.15, auf: 0.7, fl: 1.1, blick: 1 }],
  [LANDE, { y: 0, sq: 0, kx: -112, ky: -256, kr: 0.05, auf: 0.4, fl: 0.7, blick: 1 }],
  [PICK, { y: 6, sq: 0.03, kx: -150, ky: -128, kr: -0.12, auf: 0.75, fl: 0.5, blick: 1 }],
  [PICK + 0.03, { y: 6, sq: 0.03, kx: -148, ky: -130, kr: -0.1, auf: 0.42, fl: 0.4, blick: 1 }],
  [SCHLUCK - 0.02, { y: 0, sq: -0.03, kx: -138, ky: -266, kr: 0.85, auf: 0.85, fl: 0.15, blick: 1 }],
  [BAUCH - 0.02, { y: 0, sq: -0.04, kx: -138, ky: -272, kr: 0.3, auf: 0.04, fl: 0, blick: 1 }],
  [0.48, { y: 0, sq: 0.02, kx: -114, ky: -260, kr: 0, auf: 0.04, fl: 0.1, blick: 1 }],
  [LEGEN, { y: 14, sq: 0.13, kx: -122, ky: -226, kr: -0.2, auf: 0.02, fl: 0.45, blick: 1 }],       // presst
  [0.62, { y: -14, sq: -0.07, kx: -106, ky: -266, kr: 0.2, auf: 0.8, fl: 1.15, blick: 1 }],        // plopp
  [0.71, { y: 0, sq: 0.02, kx: -84, ky: -258, kr: -0.05, auf: 0.1, fl: 0, blick: -1 }],            // schaut sich um
  [HAU, { y: 0, sq: 0, kx: -80, ky: -260, kr: -0.05, auf: 0.12, fl: 0, blick: -1 }],
  [HAU + 0.04, { y: 0, sq: -0.05, kx: -100, ky: -266, kr: 0.12, auf: 0.75, fl: 0.9, blick: -1 }],  // schreckt zusammen
  [1.0, { y: 0, sq: 0, kx: -84, ky: -260, kr: 0.05, auf: 0.55, fl: 0.6, blick: -1 }],
  [1.3, { y: 0, sq: 0, kx: -84, ky: -260, kr: 0.05, auf: 0.55, fl: 0.6, blick: -1 }],
  [LOS, { y: 12, sq: 0.08, kx: -104, ky: -246, kr: 0, auf: 0.3, fl: 0.3, blick: 1 }],              // holt Schwung
  [ENDE, { y: -6, sq: -0.04, kx: -140, ky: -250, kr: 0.1, auf: 0.8, fl: 0.9, blick: 1 }],
];
function haltung(t) {
  const n = Math.max(1, HALTUNG.findIndex(([z]) => z >= t)), [t0, a] = HALTUNG[n - 1], [t1, b] = HALTUNG[n], q = smooth((t - t0) / (t1 - t0)), h = {};
  for (const k in a) h[k] = mix(a[k], b[k], q);
  // stolzes Gackern: Schnabel, Flügel und Kopf im selben Takt
  const g = zw(t, 0.96, 1.02) * (1 - zw(t, 1.3, 1.36)), schlag = Math.sin((t - 0.96) * 30);
  h.auf += g * schlag * 0.55; h.fl += g * schlag * 0.8; h.ky -= g * schlag * 7; h.kr += g * schlag * 0.1; h.y -= g * Math.max(0, schlag) * 10;
  h.x = -1050 * Math.max(0, (t - LOS) / 0.22) ** 1.6;
  h.lauf = t > LOS;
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
/** Bullauge: ruhige blaue Zahnräder, davor der Ball, der auf dem Weg nach hinten golden wird */
function bauch(c, s) {
  const t = s.t, q = clamp((t - BAUCH) / (LEGEN - 0.02 - BAUCH), 0, 1), g = t * 3 + zw(t, BAUCH, LEGEN) * 5;
  blit(c, layer("mas-luke", -76, -216, 104, -32, k => { shape(k, ell(...LUKE, 82), MESSING, INK, L + 1); k.beginPath(); k.arc(...LUKE, 75, 3.3, 5); strich(k, 6, "#ffe9a3"); shape(k, ell(...LUKE, 66), DUNKEL, INK, L); for (let i = 0; i < 8; i++) { const w = (i + 0.5) / 8 * TAU; shape(k, ell(LUKE[0] + Math.cos(w) * 74, LUKE[1] + Math.sin(w) * 74, 4.5), MESSINGD, INK, 3); } }));
  inside(c, ell(...LUKE, 63), () => {
    zahnrad(c, -20, -92, 34, g, "#5b6fae", "#36447a"); zahnrad(c, 52, -104, 28, -g * 1.2 + 0.2, "#4b7f9e", "#2b5270"); zahnrad(c, 12, -166, 30, -g * 1.1, "#6c62b4", "#433a80");
    if (q > 0 && q < 1) {
      const x = mix(-74, 104, q), y = -130 - Math.abs(Math.sin(q * 8)) * 16;
      shape(c, ell(x, y, 50), "rgba(255,236,150,.55)", null); shape(c, ell(x, y, 42), "#fff", null); drawBall(c, s.skin, x, y, 37, t * 14);
      shape(c, ell(x, y, 37), `rgba(255,186,0,${0.7 * zw(q, 0.45, 0.8)})`, null);
    }
  });
  c.beginPath(); c.arc(...LUKE, 52, 3.5, 4.4); strich(c, 7, "rgba(255,255,255,.7)");
}
/** Hals: gerippter Schlauch vom Kragen zum Kopf; beule 0..1 = Ort des Balls, sonst keiner */
function hals(c, h, beule, m) {
  const a = [-84, -160], b = [h.kx + 6, h.ky + 14], mx = mix(a[0], b[0], 0.45) - 14, my = mix(a[1], b[1], 0.6), N = 14, li = [], re = [];
  for (let k = 0; k <= N; k++) {
    const q = k / N, r = 1 - q, x = r * r * a[0] + 2 * r * q * mx + q * q * b[0], y = r * r * a[1] + 2 * r * q * my + q * q * b[1];
    const dx = 2 * r * (mx - a[0]) + 2 * q * (b[0] - mx), dy = 2 * r * (my - a[1]) + 2 * q * (b[1] - my), d = Math.hypot(dx, dy) || 1;
    const w = mix(42, 35, q) + (beule < 0 ? 0 : 46 * bogen(beule, -0.1, 1.05) * Math.exp(-(((0.95 - q - beule * 0.8) * 4.4) ** 2)));
    li.push([x + dy / d * w, y - dx / d * w]); re.push([x - dy / d * w, y + dx / d * w]);
  }
  m(c, poly([...li, ...re.reverse()]), CREME, L + 1); re.reverse();
  if (m === weiss) return;
  c.beginPath(); for (let k = 2; k < N; k += 2) { const [x0, y0] = li[k], [x1, y1] = re[k], p = q => [mix(x0, x1, q), mix(y0, y1, q)]; c.moveTo(...p(0.08)); c.quadraticCurveTo(p(0.5)[0], p(0.5)[1] + 12, ...p(0.92)); } strich(c, 4, "#b79fd8");
}
/** Kopf mit Blick nach links (zum Tor); auge: rund, gier, press, schreck, stolz */
function huhnkopf(c, h, auge, m) {
  const um = m === weiss;
  at(c, h.kx, h.ky, h.kr, Math.sign(h.blick) * Math.max(0.2, Math.abs(h.blick)), () => {
    at(c, -40, 14, -h.auf * 0.8, 1, () => m(c, u => { u.moveTo(6, -8); u.lineTo(-50, 0); u.quadraticCurveTo(-34, 22, 8, 20); u.closePath(); }, "#e8790f"));
    if (!um && h.auf > 0.25) shape(c, poly([[-38, -4], [-74, -14 + h.auf * 6], [-72, 8 + h.auf * 16], [-36, 22]]), "#8c1d35", null);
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
      m(q, u => { u.moveTo(-34, -20); u.quadraticCurveTo(-78, -26, -112, 6); u.quadraticCurveTo(-76, 14, -36, 16); u.closePath(); }, ORANGE);
      if (!um) { q.beginPath(); q.moveTo(-48, -12); q.quadraticCurveTo(-72, -14, -88, -4); strich(q, 5, "#ffc977"); shape(q, ell(-66, 1, 4, 3), INK, null); }
    }));
    if (um) return;
    const klein = auge === "schreck", zu = auge === "press" || auge === "stolz";
    shape(c, ell(-10, -8, klein ? 27 : 22), zu ? CREME : "#fff", INK, 4);
    c.beginPath();
    if (auge === "press") { c.moveTo(-20, -18); c.lineTo(-2, -8); c.lineTo(-20, 2); strich(c, 6, INK); }
    else if (auge === "stolz") { c.arc(-10, -2, 12, 3.5, 5.9); strich(c, 7, INK); }
    else { const r = klein ? 6 : 12; shape(c, ell(klein ? -14 : -17, auge === "gier" ? -2 : -8, r), INK, null); shape(c, ell(klein ? -12 : -13, auge === "gier" ? -7 : -13, r * 0.35), "#fff", null); }
  }, 1);
}
function henne(c, s, h, m) {
  const t = s.t, um = m === weiss, R = um ? weissRohr : farbigRohr, luft = t < LANDE ? -330 * (1 - (t / LANDE) ** 2) : 0, plumps = 0.16 * bogen(t, LANDE, LANDE + 0.12), sq = h.sq + plumps;
  at(c, HX + h.x, luft, 0, 1, () => {
    // Beine: Knie federn, beim Rennen wirbeln sie
    for (const [f, x] of [[1, 54], [0, -40]]) {
      const w = t * 44 + f * Math.PI, sx = h.lauf ? Math.sin(w) * 52 : 0, sy = h.lauf ? Math.max(0, Math.cos(w)) * 40 : luft ? -8 : 0;
      R(c, q => { q.moveTo(x, -66); q.lineTo(x + 10 + sx * 0.3, -34 - sy * 0.5); q.lineTo(x + sx, -10 - sy); }, 13, ORANGE);
      m(c, u => { u.moveTo(x + sx + 24, -sy); u.lineTo(x + sx - 40, -sy); u.quadraticCurveTo(x + sx - 36, -16 - sy, x + sx - 6, -18 - sy); u.quadraticCurveTo(x + sx + 20, -16 - sy, x + sx + 24, -sy); u.closePath(); }, ORANGE);
    }
    at(c, 0, h.y, 0, 1 + sq * 0.8, () => {
      // Schwanz: drei Auspuffrohre
      const puff = 1 + 0.18 * bogen(t, LEGEN - 0.02, 0.66);
      for (const [w, l] of [[1.22, 92], [0.84, 108], [0.42, 100]]) at(c, 128, -176, w + h.fl * 0.05, 1, () => {
        m(c, box(-17, -l, 34, l + 10, 8), LILA); if (!um) { c.fillStyle = "#b9a3ff"; c.fillRect(-10, -l + 8, 7, l - 16); }
        m(c, box(-23 * puff, -l - 10, 46 * puff, 24, 7), MESSING);
      });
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
        }));
        bauch(c, s);
      }
      hals(c, h, t > SCHLUCK && t < BAUCH + 0.02 ? (t - SCHLUCK) / (BAUCH + 0.02 - SCHLUCK) : -1, m);
      // Halstuch in Teamfarbe
      m(c, u => { u.moveTo(-136, -160); u.quadraticCurveTo(-96, -152, -40, -204); u.lineTo(-26, -184); u.quadraticCurveTo(-46, -160, -66, -148); u.lineTo(-84, -112); u.lineTo(-104, -134); u.quadraticCurveTo(-126, -132, -142, -138); u.closePath(); }, s.col);
      if (!um) { c.beginPath(); c.moveTo(-128, -149); c.quadraticCurveTo(-90, -144, -44, -186); strich(c, 5, "rgba(255,255,255,.5)"); }
      // Flügel: genietete Blechfedern
      at(c, 98, -182, 0.55 - h.fl * 1.25, 1, () => blit(c, layer("mas-fluegel" + um, -40, -50, 156, 76, q => {
        for (const [w, l] of [[0.42, 104], [0.18, 126], [-0.06, 134]]) at(q, 0, 0, w, 1, () => { m(q, box(-6, -19, l, 38, 18), LILA); if (!um) { q.fillStyle = "#b9a3ff"; q.fillRect(34, -12, l - 62, 7); shape(q, ell(l - 24, 1, 5), MESSING, INK, 2.5); } });
        m(q, ell(0, 4, 27), MESSING); if (!um) shape(q, ell(0, 4, 10), MESSINGD, INK, 3);
      })));
      const auge = t < SCHLUCK ? "gier" : t > 0.47 && t < 0.6 ? "press" : t < 0.71 ? "rund" : t < HAU ? "rund" : t < 0.97 ? "schreck" : t < 1.32 ? "stolz" : "schreck";
      huhnkopf(c, h, auge, m);
      if (!um && t >= PICK && t < SCHLUCK) { const q = zw(t, PICK, SCHLUCK); at(c, h.kx, h.ky, h.kr, 1, () => drawBall(c, s.skin, mix(-104, -52, q * q), 6, 32 * (1 - 0.15 * q), 0.5)); }
    }, 1 - sq);
  });
}

// ---------- Ei und Hammer ----------
const EIFORM = u => { u.moveTo(0, -96); u.bezierCurveTo(50, -96, 74, -34, 74, 4); u.bezierCurveTo(74, 50, 42, 78, 0, 78); u.bezierCurveTo(-42, 78, -74, 50, -74, 4); u.bezierCurveTo(-74, -34, -50, -96, 0, -96); u.closePath(); };
const ZACK = [[-92, 6], [-62, -10], [-42, 12], [-18, -8], [6, 14], [30, -10], [54, 10], [92, -8]];
const eck = (x, y, r, w0 = -Math.PI / 2, sx = 1) => u => { for (let k = 0; k < 5; k++) { const w = w0 + k / 5 * TAU; u.lineTo(x + Math.cos(w) * r * sx, y + Math.sin(w) * r); } u.closePath(); };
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
const halb = oben => q => {
  inside(q, poly([...ZACK, ...(oben ? [[92, -120], [-92, -120]] : [[92, 100], [-92, 100]])]), () => schale(q));
  inside(q, EIFORM, () => { q.beginPath(); ZACK.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); strich(q, L + 4, INK); });
};
const unten = () => layer("mas-unten", -90, -30, 90, 90, halb(false));
const hut = () => layer("mas-oben", -90, -110, 90, 30, halb(true));

/** Ei: rollt aus dem Huhn übers Band, bekommt den Schlag ab, reißt auf */
function ei(c, s) {
  const t = s.t; if (t < LEGEN || t >= AUF) return;
  const q = 1 - (1 - (t - LEGEN) / (STEHT - LEGEN)) ** 2, rollt = t < STEHT, rot = rollt ? (q - 1) * TAU : 0.1 * Math.sin((t - STEHT) * 40) * (1 - zw(t, STEHT, HAU)), h = Math.hypot(76 * Math.sin(rot), 87 * Math.cos(rot)) * EG;
  const k = t - HAU, st = k > 0 ? 0.12 * Math.exp(-k * 22) : 0, zit = k > 0.03 ? Math.sin(t * 90) * 3.5 : 0;
  at(c, mix(HX + 80, s.X, rollt ? q : 1) + zit, BAND, 0, 1 + st, () => at(c, 0, -h, rot, EG, () => {
    c.translate(0, 9);
    shape(c, EIFORM, null, "#fff", L + 2 + 2 * RAND / EG); blit(c, layer("mas-ei", -84, -106, 84, 88, schale));
    if (k <= 0) return;
    // Risse: vom Einschlag aus, dann rundum
    const r = eo(k / 0.07), riss = (l, n) => { l.slice(0, Math.max(2, Math.ceil(l.length * n))).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
    inside(c, EIFORM, () => { for (const [w, col] of [[14, INK], [6, "#fffbe0"]]) { c.beginPath(); riss([[48, -66], [28, -46], [34, -28], [10, -14], [16, 6]], r); riss([[48, -66], [18, -70], [4, -54], [-22, -62], [-34, -40]], r); riss([[48, -66], [58, -36], [50, -14], [66, 6]], r); if (k > 0.03) riss([...ZACK].reverse(), (k - 0.03) / 0.03); strich(c, w, col); } });
  }), 1 - st);
}
/** Hammer neben dem Ei: holt weit aus, trifft, wird vom Aufbruch umgeworfen */
function hammer(c, s) {
  const t = s.t, da = back((t - 0.14) / 0.16); if (da < 0.03 || t > 1.47) return;
  const hol = zw(t, 0.56, 0.74), hau = clamp((t - 0.765) / (HAU - 0.765), 0, 1) ** 2, um = clamp((t - AUF) / 0.2, 0, 1) ** 2, prall = 0.16 * bogen(t, AUF + 0.2, AUF + 0.34);
  const rot = mix(mix(mix(0.12, 1.12, hol), -0.42, hau), 1.42, um) - prall;
  at(c, s.X + 176, 0, 0, da, () => {
    shape(c, box(-34, -14, 68, 16, 6), "#3b466f", INK, L); rohr(c, q => { q.moveTo(0, -14); q.lineTo(0, -32); }, 16, STAHL);
    at(c, 0, -36, rot, 1, () => {
      rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, -160); }, 14, "#e2a35a");
      blit(c, layer("mas-hammer" + s.col, -84, -214, 84, -112, q => {
        const f = box(-58, -200, 116, 74, 12); shape(q, f, ROT, null); inside(q, f, () => { q.fillStyle = "#ff8580"; q.fillRect(-60, -196, 120, 14); q.fillStyle = ROTD; q.fillRect(-60, -146, 120, 22); }); shape(q, f, null, INK, L + 1);
        for (const d of [-1, 1]) shape(q, box(d * 64 - 11, -206, 22, 86, 8), MESSING, INK, L); shape(q, star(0, -163, 10, 23), "#fff", INK, 3.5);
      }));
      shape(c, ell(0, 0, 14), MESSING, INK, L);
    });
  });
}
function foerderband(c, s) {
  const t = s.t, k = eo((t - 0.12) / 0.18); if (k < 0.03 || t > 1.47) return;
  const x0 = HX + 60, x1 = mix(x0, s.X + 104, k), lauf = eo((Math.min(t, STEHT) - 0.3) / 0.44) * 420;
  for (const x of [mix(x0, x1, 0.42), x1 - 34]) shape(c, box(x - 9, BAND + 16, 18, -BAND - 16, 3), STAHL, INK, 4);
  shape(c, box(x0, BAND, x1 - x0, 26, 13), "#2c3660", INK, L); c.beginPath(); c.moveTo(x0 + 10, BAND + 5); c.lineTo(x1 - 10, BAND + 5); strich(c, 4, "#5a6aa0");
  c.beginPath(); for (let x = x1 - 14; x > x0; x -= 58) { const w = lauf / 9; c.moveTo(x - Math.cos(w) * 6, BAND + 15 - Math.sin(w) * 6); c.lineTo(x + Math.cos(w) * 6, BAND + 15 + Math.sin(w) * 6); } strich(c, 4, STAHL);
}

// ---------- Küken ----------
function kuekenFluegel(q, m) {
  m(q, u => { u.moveTo(-20, -26); u.bezierCurveTo(30, -74, 92, -74, 138, -52); u.quadraticCurveTo(134, -30, 114, -27); u.quadraticCurveTo(116, -6, 90, -5); u.quadraticCurveTo(88, 16, 60, 14); u.quadraticCurveTo(30, 36, -20, 24); u.closePath(); }, FLAUM);
  if (m === farbig) { q.beginPath(); q.moveTo(104, -40); q.quadraticCurveTo(84, -32, 66, -32); q.moveTo(82, -15); q.quadraticCurveTo(62, -8, 46, -10); strich(q, 6, FLAUMD); q.beginPath(); q.moveTo(14, -40); q.quadraticCurveTo(50, -62, 84, -58); strich(q, 6, "#fff6b0"); }
}
function kueken(c, s) {
  const k = s.t - AUF; if (k < 0) return;
  const gr = 0.78 + 0.22 * back(k / 0.16) + 0.12 * bogen(k, 0.05, 0.2), st = 0.14 * Math.cos(k * 24) * Math.exp(-k * 9), w = k * 25, flug = Math.max(0, s.t - LOS) / 0.2, hop = zw(k, 0.18, 0.26) * Math.max(0, Math.sin(w)) * 8;
  const fl = -0.12 - 0.42 * Math.sin(w + 0.6), schwank = Math.sin(k * 12.5) * 0.045 * zw(k, 0.15, 0.3);
  const hq = clamp((s.t - AUF) / (HUT - AUF), 0, 1), klapp = s.t > HUT ? 0.2 * Math.exp(-(s.t - HUT) * 14) * Math.cos((s.t - HUT) * 34) : 0;
  at(c, s.X + 130 * flug ** 2, BAND - hop - 800 * flug ** 1.7, schwank + flug * 0.12, gr * (1 - st), () => {
    for (const m of [weiss, farbig]) {
      for (const f of [-1, 1]) at(c, f * 52, -118, f * fl, f, () => blit(c, layer("mas-kfl" + (m === weiss), -36, -90, 158, 50, q => kuekenFluegel(q, m))), 1);
      m(c, u => { for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, b = a - TAU / 28; if (i) u.quadraticCurveTo(Math.cos(b) * 116, -112 + Math.sin(b) * 60, Math.cos(a) * 88, -112 + Math.sin(a) * 42); else u.moveTo(88, -112); } u.closePath(); }, FLAUM);
      if (m === weiss) at(c, 0, -78 * EG, 0, EG, () => m(c, u => { u.moveTo(-74, 4); u.bezierCurveTo(-74, 50, -42, 78, 0, 78); u.bezierCurveTo(42, 78, 74, 50, 74, 4); u.closePath(); }));
    }
    drawHead(c, s.ch, 0, KY, KR, { dir: 1, mood: "happy", look: 0, t: s.t });
    // Flaumkragen vorm Kinn, Schale als Hose, Füße
    shape(c, u => { u.moveTo(-88, -118); for (let i = 0; i < 6; i++) { const y = -119 - Math.abs(i - 2.5) * 3; u.quadraticCurveTo(-73 + i * 29.3, y - 32, -58.7 + i * 29.3, y); } u.lineTo(70, -84); u.lineTo(-70, -84); u.closePath(); }, FLAUM, INK, L);
    at(c, 0, -78 * EG, 0, EG, () => blit(c, unten()));
    for (const f of [-1, 1]) at(c, f * 34, -12, f * 0.25 + Math.sin(w + f) * 0.2 * (s.t > HUT ? 1 : 0), 1, () => shape(c, u => { u.moveTo(-9, 4); u.lineTo(-24, -20); u.quadraticCurveTo(-15, -28, -9, -17); u.quadraticCurveTo(0, -36, 9, -17); u.quadraticCurveTo(15, -28, 24, -20); u.lineTo(9, 4); u.closePath(); }, "#ff7f1f", INK, 4));
    // Schalenhut: fliegt hoch, dreht sich einmal und plumpst auf den Kopf
    at(c, 5, mix(-280, KY - KR * 0.64 - hop * 0.6, hq) - Math.sin(hq * Math.PI) * 90, hq < 1 ? hq * TAU : 0.1 + klapp, 0.74 * (1 + klapp), () => blit(c, hut()), 0.74 * (1 - klapp));
  }, gr * (1 + st));
}
/** Aufbruch: Knallstern und Strahlen hinter dem Küken */
function knall(c, s, a) {
  const k = s.t - AUF; if (k < 0) return;
  const weg = 1 - zw(s.t, 1.34, 1.42), g = eo(k / 0.1) * (1 - zw(k, 0.16, 0.3));
  if (a.hi && weg > 0) { c.save(); c.globalAlpha *= 0.5 * weg; c.fillStyle = "#fff3a8"; c.beginPath(); const r = 340 * eo(k / 0.16); for (let i = 0; i < 11; i++) { const w = i / 11 * TAU + k * 0.5; c.moveTo(s.X, -170); c.lineTo(s.X + Math.cos(w) * r, -170 + Math.sin(w) * r); c.lineTo(s.X + Math.cos(w + 0.28) * r, -170 + Math.sin(w + 0.28) * r); } c.fill(); c.restore(); }
  if (g > 0.05) { shape(c, star(s.X, -170, 165 * g, 262 * g, 13, 0.1), COL.gold, INK, L + 1); shape(c, star(s.X, -170, 130 * g, 205 * g, 13, 0.1), "#fff", null); }
}

// ---------- Schalen, Federn, Dotter, Abgang ----------
const SCHERBEN = [[[-20, 8], [-6, -18], [14, -12], [22, 10], [2, 16]], [[-16, -10], [12, -16], [20, 8], [-4, 16]], [[-12, 12], [0, -18], [16, 12]]];
function truemmer(c, s, a) {
  const k = s.t - AUF; if (k < 0) return;
  const r = rng(23), weg = aus(s, 0.12), feder = i => layer("mas-feder" + i, -14, -34, 14, 34, q => { shape(q, u => { u.moveTo(0, 30); u.bezierCurveTo(-18, 6, -10, -22, 2, -30); u.bezierCurveTo(14, -14, 12, 12, 0, 30); u.closePath(); }, i ? "#fff" : FLAUM, INK, 3.5); q.beginPath(); q.moveTo(0, 28); q.quadraticCurveTo(-2, 4, 2, -16); strich(q, 2.5, INK); });
  const schub = 1 - Math.exp(-9 * k);
  for (let i = 0, n = a.n(22); i < n; i++) {
    const w = r(0, TAU), v = r(190, 620), p = r(0, 6), gr = r(1, 1.6), y = -160 + Math.sin(w) * v * 0.38 * schub + r(170, 380) * k * k;
    at(c, s.X + Math.cos(w) * v * schub + Math.sin(k * 8 + p) * 12, Math.min(y, r(0, 44)), p + Math.sin(k * 7 + p) * 0.7, gr * weg, () => blit(c, feder(i % 3 ? 0 : 1)));
  }
  for (let i = 0, n = a.n(20); i < n; i++) {
    const v = r(150, 660) * (i % 2 ? 1 : -1), vy = r(-1350, -500), boden = r(0, 50), gr = r(0.8, 1.6), dreh = r(-9, 9), T = (-vy + Math.sqrt(vy * vy + 8000 * (150 + boden))) / 4000, e = Math.min(k, T);
    at(c, s.X + v * (1 - Math.exp(-9 * e)), -150 + vy * e + 2000 * e * e, 0, weg, () => at(c, 0, 0, dreh * e + i, gr, () => blit(c, layer("mas-scherbe" + i % 3, -28, -24, 28, 24, q => { const f = poly(SCHERBEN[i % 3]); shape(q, f, GOLD, null); inside(q, f, () => { q.fillStyle = GOLDD; q.fillRect(-30, 2, 60, 30); q.fillStyle = "#fffbe0"; q.fillRect(-12, -14, 10, 7); }); shape(q, f, null, INK, 4); }))), k < T ? weg : weg * 0.55);
  }
}
/** Rohes Ei im Bogen aus der Schale auf den Kopf des Gegners */
function dotterflug(c, s) {
  const q = (s.t - AUF - 0.01) / (KLATSCH - AUF - 0.01); if (q <= 0 || q >= 1) return;
  const ziel = ((s.pos[1 - s.i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir) / s.gr, seite = Math.sign(ziel - s.X), ort = u => [mix(s.X + seite * 110, ziel, u), mix(-170, -112 / s.gr, u) - Math.sin(u * Math.PI) * 130], [x, y] = ort(q), [x2, y2] = ort(q + 0.02);
  at(c, x, y, Math.atan2(y2 - y, x2 - x), 1.15, () => {
    shape(c, u => { u.moveTo(38, 0); u.bezierCurveTo(40, 34, 2, 36, -16, 24); u.quadraticCurveTo(-44, 30, -72, 12); u.quadraticCurveTo(-48, 10, -46, 0); u.quadraticCurveTo(-74, -6, -92, -18); u.quadraticCurveTo(-44, -26, -16, -26); u.bezierCurveTo(6, -38, 40, -32, 38, 0); u.closePath(); }, KLAR, INK, L);
    shape(c, ell(8, 0, 21), DOTTER, INK, 4); c.beginPath(); c.arc(8, 0, 13, 3.4, 4.8); strich(c, 5, "#fff0b0");
  });
}
/** Federwolke, in der Band und Hammer verschwinden */
function wolke(c, s) {
  const k = clamp((s.t - 1.4) / 0.2, 0, 1); if (k <= 0) return;
  const r = rng(4), p = []; for (let x = HX + 90, i = 0; x < s.X + 330; x += 50, i++) { const ab = r(0.35, 0.65), g = back(k / 0.3) * (1 - zw(k, ab, ab + 0.35)); if (g > 0.3) p.push([x + r(-8, 8), -34 - k * r(20, 90) - (i % 2) * 26, r(40, 56) * g]); }
  for (const [d, col] of [[L, INK], [0, "#e3d8f5"]]) { c.fillStyle = col; c.beginPath(); for (const [x, y, q] of p) { c.moveTo(x + q + d, y); c.arc(x, y, q + d, 0, TAU); } c.fill(); }
  c.fillStyle = "#fff"; c.beginPath(); for (const [x, y, q] of p) { c.moveTo(x + q * 0.7, y - q * 0.2); c.arc(x - q * 0.1, y - q * 0.2, q * 0.78, 0, TAU); } c.fill();
}

export default {
  dur: ENDE, still: 1.16, hoch: 386, ball: true, react: { opp: ["masSpiegelei", 0] },
  reaktionen: {
    // Spiegelei klatscht auf den Kopf: Eiweiß läuft über die Augen, die kneift er zu; der Dotter wackelt nach
    masSpiegelei(p, r, t) {
      const k = reducedMotion() ? 1 : t - KLATSCH; if (k < 0) return {};
      const lauf = eo(k / 0.4), fl = Math.exp(-k * 9) * Math.cos(k * 30), wab = Math.exp(-k * 5) * Math.sin(k * 26);
      return { mood: "sad", front: c => at(c, p.x, p.y, 0, p.dir * r / 50 * (1 + 0.2 * fl), () => {
        c.lineJoin = c.lineCap = "round";
        shape(c, u => {
          u.moveTo(-60, -20); u.bezierCurveTo(-66, -56, -34, -76, 2, -74); u.bezierCurveTo(40, -76, 68, -52, 61, -16);
          u.bezierCurveTo(60, 4 + 34 * lauf, 40, 6 + 34 * lauf, 40, 2 + 10 * lauf); u.bezierCurveTo(34, 18, 12, 20, 8, 4); u.quadraticCurveTo(4, -2, 0, 6);
          u.bezierCurveTo(-6, 20, -26, 20, -30, 4 + 8 * lauf); u.bezierCurveTo(-32, 10 + 40 * lauf, -52, 10 + 40 * lauf, -52, 2); u.quadraticCurveTo(-60, -4, -60, -20); u.closePath();
        }, KLAR, INK, 4.5);
        c.beginPath(); c.moveTo(-50, -30); c.quadraticCurveTo(-46, -54, -26, -62); strich(c, 5, "#d9e2f2");
        c.beginPath(); for (const f of [-1, 1]) { c.moveTo(7 + f * 22, -11); c.lineTo(7 + f * 7, -3); c.lineTo(7 + f * 22, 5); } strich(c, 5.5, INK);
        at(c, 4 + wab * 7, -60, wab * 0.25, 1 + fl * 0.2, () => { shape(c, u => { u.moveTo(-29, 0); u.bezierCurveTo(-30, -40, 30, -40, 29, 0); u.quadraticCurveTo(0, 13, -29, 0); u.closePath(); }, DOTTER, INK, 4.5); c.beginPath(); c.arc(-2, -4, 18, 3.5, 4.6); strich(c, 6, "#fff0b0"); }, 1 - fl * 0.3);
      }, r / 50 * (1 - 0.25 * fl)) };
    },
  },
  start(s) { s.X = frei(s, [690, 640, 600, 740, 780], 90); },
  back(c, s, a) {
    const t = s.t, dampf = (n, kraft) => { for (let i = 0; i < a.n(n); i++) { const w = rand(0.4, 1.2); a.P({ type: "smoke", ...welt(s, HX + 128 + Math.sin(w) * 120, -176 - Math.cos(w) * 120), vx: s.dir * Math.sin(w) * kraft, vy: -Math.cos(w) * kraft, life: rand(0.25, 0.5), size: rand(9, 17), col: "rgba(255,255,255,.75)", drag: 3 }); } };
    einmal(s, "plumps", LANDE, () => { a.shake(20); staub(s, a, HX, 190, 16); });
    einmal(s, "plopp", LEGEN, () => dampf(12, 420));
    einmal(s, "schlag", HAU, () => a.shake(14));
    einmal(s, "bruch", AUF, () => { a.shake(24); dampf(6, 300); });
    einmal(s, "flucht", LOS + 0.02, () => staub(s, a, HX, 120, 12));
    feld(c, s, () => {
      const h = haltung(t);
      knall(c, s, a); truemmer(c, s, a); foerderband(c, s); hammer(c, s); ei(c, s);
      for (const m of [weiss, farbig]) henne(c, s, h, m);
      if (t < PICK) drawBall(c, s.skin, mix(-50, -56, t / PICK), mix(s.y - G, -118, zw(t, 0.05, PICK)), 32, t * 5);
      const e = (t - HAU) / 0.07; if (e > 0 && e < 1) { const g = eo(e * 3) * (1 - zw(e, 0.6, 1)); shape(c, star(s.X + 60, -226, 26 * g, 54 * g, 9), "#fff", INK, L); }
      wolke(c, s); kueken(c, s);
    });
  },
  front(c, s) { feld(c, s, () => dotterflug(c, s)); },
  ton({ osc, noise }) {
    osc("sine", 120, 45, 0.18, 0.6, LANDE); noise(0.1, 0.3, "lowpass", 700, 1, LANDE);                                   // plumps
    osc("square", 1300, 700, 0.05, 0.14, PICK); osc("sine", 420, 110, 0.14, 0.45, SCHLUCK);                              // schnapp, schluck
    for (let i = 0; i < 6; i++) osc("square", i % 2 ? 230 : 180, 150, 0.03, 0.09, BAUCH + i * 0.026);                    // Zahnräder
    osc("sawtooth", 180, 420, 0.1, 0.1, LEGEN - 0.1); osc("sine", 260, 1100, 0.09, 0.45, LEGEN); noise(0.12, 0.2, "highpass", 3000, 1, LEGEN); // pressen, plopp
    osc("square", 1900, 800, 0.05, 0.18, HAU); noise(0.05, 0.5, "bandpass", 1800, 1, HAU);                               // tock
    noise(0.22, 0.5, "highpass", 1800, 1, AUF, 5000); [1046, 1318, 1568].forEach((f, i) => osc("triangle", f, f, 0.3, 0.12, AUF + 0.01 + i * 0.03)); // Schale bricht, Glanz
    noise(0.09, 0.45, "lowpass", 900, 1, KLATSCH, 250); osc("sine", 330, 90, 0.12, 0.35, KLATSCH);                       // klatsch
    for (const t of [0.97, 1.17]) osc("square", 720, 640, 0.05, 0.1, t); osc("square", 760, 1280, 0.13, 0.12, 1.24);     // ga-gack-gaaack
    for (let i = 0; i < 4; i++) osc("sine", 2300, 3000, 0.04, 0.14, 1.12 + i * 0.07);                                    // Küken piept
    osc("square", 900, 1500, 0.1, 0.1, LOS); noise(0.2, 0.25, "bandpass", 900, 0.8, LOS, 2600);                          // Flucht
  },
};
