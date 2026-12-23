// Kanone „Ins Schwarze“: Die Zirkuskanone rollt aus dem Tor und schießt den Torschützen quer übers Feld mitten in die
// Zielscheibe: Faust voran drückt er sie ein, sie reißt, er kracht durch. Der Ball kommt mit einem Hickser hinterher, er
// fängt ihn über dem Helm, dann kullert alles davon.
import { COL, ENDE, GOAL_W, INK, L, TAU, W, at, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, star, streu, strich } from "../kit.js";
import { reducedMotion } from "/js/ui/render/powerup-art.js";

const ROT = "#e8303f", CREME = "#fff4dc", HOLZ = "#b8763a", NACHT = "#141a45";
// Zeiten: Knall, Hickser (Ball), Aufprall (Scheibe dellt ein), Treffer (Durchbruch), Ball gefangen, Beine knicken, Scheibe rollt los; STILL: Standbild
const KNALL = 0.47, HICKS = 0.66, PRALL = 0.76, TREFFER = 0.87, PLUMPS = 1.02, KNICK = 1.13, ROLLT = 1.15, STILL = 1.1;
// Hütchen und Nase des Gegners: kommen, hüpfen davon
const HUT = 0.91, HUTAB = 1.42;
// Kanone: Achse, Neigung, Größe, Ort der Mündung; Scheibe: Radius, Höhe der Mitte; Kopf darin
const KX = 34, KY = -108, NEIGUNG = -0.46, KG = 0.88, MX = KX + Math.cos(NEIGUNG) * 250 * KG, MY = KY + Math.sin(NEIGUNG) * 250 * KG;
const R = 150, ZY = -162, LOCH = 100, KOPF = 49;
// Ball in den Händen: Höhe über der Scheibenmitte, Radius
const SITZ = 140, BALL = 42;

/** Kurve über das Feld: k 0..1 von der Mündung nach (x, y), in der Mitte um h angehoben */
const bogen = (x, y, h, k) => [mix(MX, x, k), mix(MY, y, k) - Math.sin(k * Math.PI) * h];
/** Flug des Schützen als Weg seiner Faust: raus wie der Blitz (gleich ein Stück vor der Mündung), oben schwebt er kurz, dann saust er
 *  in die Mitte der Scheibe */
const flug = (s, q) => { const k = mix(0.38, 1, q) + 0.04 * Math.sin(q * TAU), [x, y] = bogen(s.X, ZY * s.klein, 8, k); return [x, y + 26 * (1 - k)]; };
const abklingen = (e, tempo, dauer) => (e > 0 ? Math.sin(e * tempo) * Math.exp(-e * dauer) : 0);

// ---------- Teile ----------
/** Kopf mit Artistenhelm, Haare schauen seitlich heraus; tief: Helm rutscht ins Gesicht (Anteil des Radius) */
function helmkopf(c, s, x, y, r, { rot = 0, mood = "happy", sx = 1, sy = 1, tief = 0 } = {}) {
  at(c, x, y, rot, sx, () => {
    c.scale(r / 100, r / 100);
    const sichtbar = q => { q.rect(-200, -98, 400, 260); for (const x of [-200, 86]) q.rect(x, -160, 114, 62); };
    blit(c, layer("knz-kopf" + s.ch + mood, -200, -160, 200, 160, q => inside(q, sichtbar, () => drawHead(q, s.ch, 0, 0, 100, { dir: 1, mood, look: 0, t: 0 }))));
    c.translate(0, tief * 100);
    blit(c, layer("knz-helm" + s.col, -125, -175, 125, 0, q => {
      const schale = u => { u.moveTo(-104, -48); u.bezierCurveTo(-116, -128, -62, -162, 0, -162); u.bezierCurveTo(62, -162, 116, -128, 104, -48); u.quadraticCurveTo(0, -84, -104, -48); u.closePath(); };
      shape(q, schale, "#fff", null);
      inside(q, schale, () => {
        q.fillStyle = s.col; q.fillRect(-30, -170, 60, 130);
        q.fillStyle = "rgba(20,30,80,.22)"; q.beginPath(); q.moveTo(48, -170); q.quadraticCurveTo(92, -110, 70, -30); q.lineTo(130, -30); q.lineTo(130, -170); q.fill();
        q.beginPath(); q.moveTo(-84, -84); q.quadraticCurveTo(-80, -124, -50, -138); strich(q, 11, "#d9f3ff");
        q.beginPath(); q.moveTo(-30, -170); q.lineTo(-30, -50); q.moveTo(30, -170); q.lineTo(30, -50); strich(q, 6, INK);
      });
      shape(q, schale, null, INK, 9);
      shape(q, star(0, -116, 12, 27), COL.gold, INK, 6);
      q.beginPath(); q.moveTo(-108, -48); q.quadraticCurveTo(0, -86, 108, -48); strich(q, 24, INK); strich(q, 13, COL.gold);
    }, 1.4));
  }, sy);
}
/** Daumen des Handschuhs; liegt beim Halten vor dem Ball */
const daumen = (c, f) => shape(c, ell(f * 15, 1, 7, 12, f * 0.7), "#fff", INK, 4);
/** Handschuh mit Bündchen und Daumen, Finger zeigen nach oben (-y); f: Seite des Daumens, faust: Finger eingerollt */
function hand(c, x, y, rot, f, k = 1, faust = false) {
  at(c, x, y, rot, k, () => {
    shape(c, box(-14, 12, 28, 13, 5), COL.gold, INK, 4);
    daumen(c, f);
    shape(c, box(-16, -17, 32, 33, 14), "#fff", INK, 4);
    c.beginPath(); for (const u of [-5, 5]) { c.moveTo(u, faust ? -8 : -15); c.lineTo(u, faust ? 3 : -5); } strich(c, 3.5, INK);
  });
}
/** Fliegender Artist in Heldenpose, Kopf im Ursprung, Flugrichtung +x; r = Kopfradius; FAUST: ihr Ort bei r = 50 */
const FAUST = [104, 34];
function flieger(c, s, r, mood) {
  const t = s.t, w = q => Math.sin(q * 7 - t * 34) * 20 * q, b = Math.sin(t * 36) * 6;
  c.save(); c.scale(r / 50, r / 50);
  // Umhang: Welle läuft nach hinten durch, außen cremefarben gestreift
  const oben = [], unten = []; for (let i = 0; i <= 8; i++) { const q = i / 8; oben.push([-6 - q * 196, -22 - Math.sin(q * 2.4) * 34 + w(q)]); unten.unshift([-6 - q * (178 + 14 * Math.sin(t * 30)), 34 - q * 18 + w(q + 0.12)]); }
  shape(c, poly([...oben, [-180, -20 + w(1)], ...unten]), ROT, INK, L);
  c.beginPath(); for (const [o, a] of [[-24, 0.22], [-4, 0.3]]) for (let i = 0; i <= 5; i++) { const q = mix(a, 0.9, i / 5); c[i ? "lineTo" : "moveTo"](-6 - q * 188, o - Math.sin(q * 2.4) * 16 + w(q)); } strich(c, 6, CREME);
  // Beine strampeln, goldene Stiefel mit Stulpe
  for (const [x0, y0, x, y] of [[-128, 42, -196, 16 + b], [-124, 58, -192, 54 - b]]) {
    rohr(c, q => { q.moveTo(x0, y0); q.lineTo(x, y); }, 22, "#fff");
    at(c, x, y, Math.atan2(y - y0, x - x0), 1, () => { shape(c, q => { q.moveTo(-4, -15); q.lineTo(24, -15); q.quadraticCurveTo(38, -14, 38, 2); q.lineTo(38, 25); q.quadraticCurveTo(20, 29, 18, 14); q.lineTo(-4, 14); q.closePath(); }, COL.gold, INK, L); }, -1);
  }
  // Rumpf: breite Brust, schmale Hüfte, Schatten unten, Gürtel und Knopfleiste
  const rumpf = q => { q.moveTo(30, 30); q.bezierCurveTo(46, 78, -10, 98, -62, 84); q.bezierCurveTo(-96, 74, -122, 72, -138, 70); q.lineTo(-136, 32); q.bezierCurveTo(-98, 20, -48, 4, 0, 4); q.closePath(); };
  shape(c, rumpf, s.col, null);
  inside(c, rumpf, () => {
    c.fillStyle = "rgba(20,10,60,.24)"; c.beginPath(); c.moveTo(50, 74); c.quadraticCurveTo(-40, 86, -140, 56); c.lineTo(-140, 110); c.lineTo(50, 110); c.fill();
    c.beginPath(); c.moveTo(-110, 10); c.quadraticCurveTo(-118, 50, -108, 90); strich(c, 22, INK); strich(c, 13, COL.gold);
    c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(-66, 50, -52, 100); strich(c, 15, CREME);
  });
  shape(c, rumpf, null, INK, L);
  helmkopf(c, s, 0, -8, 50, { mood });
  // Vorderer Arm vor dem Kinn: Schulterkugel, Ärmel, geballte Faust
  rohr(c, q => { q.moveTo(-6, 58); q.quadraticCurveTo(40, 60, 84, 42); }, 24, s.col);
  c.beginPath(); c.arc(-8, 56, 23, 0.9, 4.7); c.lineTo(8, 46); c.lineTo(8, 70); c.closePath(); c.fillStyle = s.col; c.fill();
  c.beginPath(); c.arc(-8, 56, 23, 1.2, 4.6); strich(c, L, INK);
  c.beginPath(); c.moveTo(-4, 48); c.quadraticCurveTo(36, 50, 74, 38); strich(c, 5, "rgba(255,255,255,.5)");
  hand(c, ...FAUST, Math.PI / 2 - 0.3, -1, 1.2, true);
  c.restore();
}
/** Kanonenrohr liegend, Drehpunkt 0,0, Mündung bei x = 250: hinten die Öffnung, davor der Mantel */
function oeffnung(c) { shape(c, ell(250, 0, 25, 84), NACHT, INK, L + 1); shape(c, ell(246, 0, 15, 66), "#33306e", null); }
function mantel(c, s) {
  blit(c, layer("knz-rohr" + s.col, -190, -110, 290, 110, q => {
    shape(q, ell(-150, 0, 22), COL.gold, INK, L);
    const leib = u => { u.moveTo(-86, -80); u.bezierCurveTo(-154, -76, -154, 76, -86, 80); u.lineTo(170, 62); u.quadraticCurveTo(210, 64, 246, 86); u.bezierCurveTo(222, 60, 222, -60, 246, -86); u.quadraticCurveTo(210, -64, 170, -62); u.closePath(); };
    shape(q, leib, s.col, null);
    inside(q, leib, () => {
      q.fillStyle = CREME; for (const x of [-34, 74]) q.fillRect(x, -100, 54, 200);
      q.fillStyle = "rgba(20,10,60,.3)"; q.beginPath(); q.moveTo(-160, 34); q.lineTo(260, 24); q.lineTo(260, 110); q.lineTo(-160, 110); q.fill();
      q.beginPath(); q.moveTo(-108, -48); q.lineTo(206, -40); strich(q, 13, "rgba(255,255,255,.6)");
    });
    shape(q, leib, null, INK, L + 2);
    for (const [x, h] of [[-86, 84], [168, 68]]) { shape(q, box(x - 12, -h, 24, h * 2, 9), COL.gold, INK, L); q.fillStyle = "#d9971c"; q.fillRect(x - 9, h * 0.4, 18, h * 0.5); }
    q.beginPath(); q.moveTo(246, -86); q.bezierCurveTo(222, -60, 222, 60, 246, 86); strich(q, 25, INK); strich(q, 14, COL.gold);
    shape(q, star(48, 0, 17, 38), COL.gold, INK, L);
  }));
}
function rad(c, x, y, w) {
  at(c, x, y, w, 1, () => blit(c, layer("knz-rad", -90, -90, 90, 90, q => {
    rohr(q, u => { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI, dx = Math.cos(a) * 64, dy = Math.sin(a) * 64; u.moveTo(dx, dy); u.lineTo(-dx, -dy); } }, 11, CREME);
    q.beginPath(); q.arc(0, 0, 68, 0, TAU); strich(q, 28, INK); strich(q, 17, ROT); q.beginPath(); q.arc(0, 0, 72, 3.4, 5.2); strich(q, 5, "#ff9aa0");
    shape(q, ell(0, 0, 21), COL.gold, INK, L); shape(q, ell(0, 0, 7), INK, null);
  })));
}
/** Lunte im hohen Bogen über dem Rohr, k: 0 ganz, 1 abgebrannt; die Glut läuft zum Rohr und zieht dunklen Qualm nach */
function lunte(c, k, t) {
  if (k >= 1) return;
  const ort = q => [mix(mix(-56, 20, q), mix(20, 176, q), q), mix(mix(-84, -262, q), mix(-262, -150, q), q)], e = 1 - k, [x, y] = ort(e), g = 1 + 0.12 * Math.sin(t * 16);
  for (let i = 3; i >= 1; i--) wolke(c, x + 14 + i * 24, y - 6 - i * 15 + Math.sin(t * 14 + i * 2) * 6, (42 - i * 6) * smooth((t - 0.03 * i) / 0.1) * (1 - smooth((k - 0.8) / 0.2)), "#6a6f9c");
  rohr(c, q => { q.moveTo(...ort(0)); for (let i = 1; i <= 8; i++) q.lineTo(...ort(e * i / 8)); }, 11, CREME);
  // Weißer Funke vor dunklem Qualm: hebt sich von der gelb-orangen Torexplosion ab
  wolke(c, x + 8, y - 4, 96 * smooth(t / 0.06) * (1 - smooth((k - 0.85) / 0.15)), "#454a7a");
  [[66, "#fff", INK], [38, "#ffe45c", null], [20, "#fff", null]].forEach(([q, f, l]) => shape(c, star(x, y, q * 0.48 * g, q * g, 8, t * 5), f, l, 9));
}
/** Gezeichneter Rauchballen, r = halbe Breite */
function wolke(c, x, y, r, farbe = "#ffffff") {
  if (r < 14) return;
  at(c, x, y, 0, r / 100, () => blit(c, layer("knz-wolke" + farbe, -115, -100, 115, 95, q => {
    const ballen = (d, dx, dy) => { q.beginPath(); for (const [a, b, e] of [[0, 0, 62], [-55, 12, 42], [55, 10, 45], [-25, -42, 42], [30, -38, 46], [5, 40, 40]]) { q.moveTo(a + dx + e + d, b + dy); q.arc(a + dx, b + dy, e + d, 0, TAU); } };
    for (const [d, dx, dy, f] of [[7, 0, 0, INK], [0, 0, 0, shade(farbe, -0.16)], [-7, -4, -8, farbe]]) { ballen(d, dx, dy); q.fillStyle = f; q.fill(); }
  }, 0.7)));
}
/** Staub am Boden: eine breite Wolke, läuft auseinander und ist schnell weg; e = Sekunden seit dem Aufprall */
function puff(c, x, breite, e) {
  if (e <= 0 || e > 0.22) return;
  const g = back(e / 0.08) * (1 - smooth((e - 0.12) / 0.1)); if (g < 0.75) return;
  for (const [u, r] of [[-1, 30], [1, 30], [-0.52, 42], [0.52, 42], [0, 34]]) wolke(c, x + u * breite * (1 + e), -8 - r * 0.3, r * g);
}
/** Knallstern: springt auf und verschwindet; e = Sekunden seit dem Knall */
function knall(c, x, y, r, e, dreh) {
  if (e < 0 || e > 0.26) return;
  const g = Math.min(1, 0.6 + e / 0.08) * (1 - clamp((e - 0.12) / 0.14, 0, 1) ** 2); if (g < 0.04) return;
  [[1, "#ff7a1f", INK], [0.82, COL.gold, null], [0.58, "#fff", null]].forEach(([q, f, l]) => shape(c, star(x, y, r * 0.55 * g * q, r * g * q, 11, dreh), f, l, 9));
}
/** Goldener Strahlenstern hinter der Scheibe: springt beim Treffer auf und trägt die Pointe, bis die Scheibe rollt */
function glanz(c, s) {
  const e = s.t - TREFFER; if (e <= 0) return;
  const g = back(e / 0.12) * (1 - smooth((s.t - KNICK) / 0.1)); if (g < 0.04) return;
  at(c, s.X, ZY - 4, 0, g, () => blit(c, layer("knz-glanz", -272, -222, 272, 222, q => {
    [[1, COL.gold, INK], [0.86, "#fff0a0", null]].forEach(([k, f, l]) => shape(q, star(0, 0, 166 * k, 258 * k, 14, 0.224, 0.78), f, l, 9));
  })));
}
/** 0 am Spieler, 1 weit weg: um Gesicht und Schuhe bleibt es frei, damit Hütchen und Nase wirken */
const abstand = (s, x, y) => s.pos.reduce((n, p) => Math.min(n, smooth((Math.hypot(mix(s.X, x, s.klein) - (p - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr, (y + 78) * 0.8) - 88) / 50)), 1);
/** Stück der Zielscheibe: Bogen mit rotem und cremefarbenem Ring, Bruchkanten aus Holz */
const scherbe = c => blit(c, layer("knz-scherbe", -40, -34, 40, 34, q => {
  const stueck = poly([[-31, -18], [-8, -25], [22, -20], [32, -10], [18, 4], [22, 18], [2, 13], [-14, 24], [-20, 8]]);
  q.save(); q.translate(3, 5); shape(q, stueck, "#a8652f", INK, 7); q.restore();
  shape(q, stueck, ROT, null);
  inside(q, stueck, () => { q.beginPath(); q.moveTo(-40, 6); q.quadraticCurveTo(0, -10, 40, 4); strich(q, 19, INK); strich(q, 14, CREME); });
  shape(q, stueck, null, INK, 3.5);
}));
/** Alles fliegt ringförmig aus dem Loch: innen Stücke der Scheibe, dann Luftschlangen und Konfetti, nach außen immer kleiner.
 *  Nur zu den Seiten, über dem Ball bleibt es frei. fn(x, y, Winkel, Größe, Nummer) */
function ring(s, e, weite, n, g, fn) {
  const vor = eo(e / 0.26);
  for (let i = 0; i < n; i++) {
    const f = i % 2 ? 1 : -1, w = mix(-0.98, 0.5, ((i >> 1) + 0.5) / (n >> 1)) + (streu(i)[0] - 0.5) * 0.08, d = mix(80, weite + 26 * (streu(i)[1] - 0.5), vor) + 60 * e;
    const x = s.X + f * Math.cos(w) * d, y = Math.min(16, ZY + Math.sin(w) * d * 0.86 + 220 * e * e), k = g * abstand(s, x, y);
    if (k > 0.2) fn(x, y, f > 0 ? w : Math.PI - w, k, i);
  }
}
function konfetti(c, s, a, e) {
  const g = smooth((0.46 - e) / 0.16); if (e <= 0 || g < 0.05) return;
  const farben = [COL.gold, "#fff", "#ff6fb5", "#35c9e8", s.col, "#7ee08a"], pfade = farben.map(() => []), rand = [];
  for (const [weite, n, dick] of [[322, 14, 1.35], [372, 18, 1], [420, 22, 0.7]]) ring(s, e, weite, a.n(n) & ~1, g, (x, y, w, k, i) => {
    const m = k * dick, farbe = ((i >> 1) * 5 + i % 2 + n) % 6, kante = 1.5 + 2.2 * m, kreis = i % 6 > 3, dreh = w + Math.sin(e * 9 + i) * 0.5, cw = Math.cos(dreh), sw = Math.sin(dreh);
    const teil = d => { if (kreis) return q => { q.moveTo(x + 6 * m + d, y); q.arc(x, y, 6 * m + d, 0, TAU); }; const b = 11 * m + d, h = 6.5 * m + d; return poly([[-b, -h], [b, -h], [b, h], [-b, h]].map(([u, v]) => [x + u * cw - v * sw, y + u * sw + v * cw])); };
    rand.push(teil(kante)); pfade[farbe].push(teil(0));
  });
  // Rand als größere Fläche darunter: billiger als eine Kontur je Schnipsel
  const fuelle = (l, farbe) => { c.beginPath(); l.forEach(f => f(c)); c.fillStyle = farbe; c.fill(); };
  fuelle(rand, INK); pfade.forEach((l, i) => fuelle(l, farben[i]));
  ring(s, e, 346, 6, g, (x, y, w, k, i) => at(c, x, y, w + Math.sin(e * 9 + i) * 0.25, k, () => rohr(c, q => { for (let j = 0; j <= 12; j++) q[j ? "lineTo" : "moveTo"](j * 6 - 36, Math.sin(j * 0.95 + e * 16) * 10); }, 9, farben[2 + (i >> 1) % 2])));
  ring(s, e, 268, 8, g, (x, y, w, k, i) => at(c, x, y, w + (i % 2 ? 1 : -1) * e * 5 + i, k * 1.15, () => scherbe(c)));
}

// ---------- Zielscheibe mit dem Schützen ----------
/** Lage der Scheibe: Mitte, Kippen um den Fuß, Drehung beim Rollen */
function lage(s) {
  const t = s.t, ab = smooth((t - KNICK) / 0.07), weg = 960 * clamp((t - ROLLT) / (ENDE - ROLLT), 0, 1) ** 2.6;
  const kipp = 0.17 * smooth((t - PRALL) / 0.05) * (1 - smooth((t - TREFFER) / 0.1)) + 0.22 * abklingen(t - TREFFER, 17, 6) + 0.07 * abklingen(t - PLUMPS, 24, 8), y = mix(ZY, -R - 8, ab);
  return { x: s.X + weg, y, kipp, rollt: weg / R, oben: [s.X + weg - Math.sin(kipp) * y, y * Math.cos(kipp)] };
}
/** Ort im Kreis: Winkel, Abstand */
const ort = (w, d) => [Math.cos(w) * d, Math.sin(w) * d];
const birnen = (c, fn) => { for (let i = 0; i < 16; i++) fn(...ort((i + 0.5) / 16 * TAU, R * 0.92), i); };
/** Scheibe; tiefe 0..1: wie ein Trichter eingedrückt, die inneren Ringe rücken nach hinten */
function ringe(c, tiefe) {
  shape(c, ell(8, 6, R + 5), "#8a4f24", INK, L + 2);
  [[1, ROT], [0.84, CREME], [0.67, ROT], [0.45, CREME], [0.22, COL.gold]].forEach(([k, f]) => shape(c, ell(34 * tiefe * (1 - k), 0, R * k * (1 - 0.12 * tiefe * (1 - k)), R * k), f, INK, L));
  c.beginPath(); c.arc(0, 0, R * 0.755, 0.2, 1.7); c.moveTo(...ort(0.2, R * 0.56)); c.arc(0, 0, R * 0.56, 0.2, 1.7); strich(c, 11, "rgba(60,0,40,.16)");
  birnen(c, (x, y, i) => shape(c, ell(x, y, 7.5), i % 2 ? "#fff" : COL.gold, INK, 4));
}
const zielscheibe = (c, tiefe) => (tiefe > 0 ? ringe(c, tiefe) : blit(c, layer("knz-ziel", -R - 16, -R - 16, R + 22, R + 20, q => ringe(q, 0))));
/** Aufprall: Risse schießen zum Rand, darüber ein heller Stern um die Faust; k 0..1 */
function einschlag(c, k) {
  if (k <= 0) return;
  const r = rng(3);
  c.beginPath();
  for (let i = 0; i < 11; i++) {
    let w = i / 11 * TAU + r(-0.12, 0.12); c.moveTo(...ort(w, 50));
    for (let j = 1; j <= 4; j++) { w += (j % 2 ? 1 : -1) * r(0.06, 0.14); c.lineTo(...ort(w, mix(50, R * (i % 2 ? 0.8 : 0.97), k * j / 4))); }
  }
  strich(c, 7, INK);
  at(c, 24, 0, 0.1, mix(0.45, 1, back(k)), () => [[1, "#fff", INK], [0.68, "#ffe45c", null], [0.48, "#fff", null]].forEach(([q, f, l]) => shape(c, star(0, 0, 58 * q, 104 * q, 11), f, l, 9)));
}
/** Aufgerissenes Loch: nachtblau mit gezackter Bruchkante aus Holz, Risse bis zum Rand, die Birnen leuchten */
function loch(c) {
  blit(c, layer("knz-loch", -R - 5, -R - 5, R + 5, R + 5, q => {
    const r = rng(5), n = 15, zacken = Array.from({ length: n * 2 }, (_, i) => [(i + r(-0.25, 0.25)) / n / 2 * TAU, LOCH + (i % 2 ? r(2, 7) : r(-9, -4))]);
    q.beginPath();
    for (let i = 0; i < 8; i++) {
      let w = i / 8 * TAU + r(0, 0.3); q.moveTo(...ort(w, LOCH));
      for (let k = 1; k <= 3; k++) { w += r(-0.1, 0.1); q.lineTo(...ort(w, mix(LOCH, R * (i % 2 ? 0.86 : 0.98), k / 3))); }
    }
    strich(q, 6, INK);
    shape(q, poly(zacken.map(([w, d]) => ort(w, d + 5))), "#e3b98a", INK, L * 2); shape(q, poly(zacken.map(([w, d]) => ort(w, d + 5))), "#e3b98a", null);
    shape(q, poly(zacken.map(([w, d]) => ort(w, d - 3))), NACHT, INK, 4);
    birnen(q, (x, y) => { shape(q, ell(x, y, 10), "#ffd93b", INK, 4); shape(q, ell(x, y, 5), "#fff", null); });
  }));
}
/** Brust im Loch: unten schaut die Bruchkante davor, er steckt fest */
function brust(c, s) {
  blit(c, layer("knz-brust" + s.col, -100, 40, 100, 106, q => {
    inside(q, ell(0, 0, LOCH - 2), () => {
      shape(q, u => { u.moveTo(-70, 110); u.bezierCurveTo(-88, 52, -54, 46, 0, 46); u.bezierCurveTo(54, 46, 88, 52, 70, 110); u.closePath(); }, s.col, INK, L);
      shape(q, poly([[-14, 50], [14, 50], [11, 100], [-11, 100]]), CREME, INK, 4); shape(q, ell(0, 77, 5), COL.gold, INK, 3);
    });
    for (const w of [-0.36, 0.05, 0.4]) shape(q, poly([ort(Math.PI / 2 - w - 0.13, LOCH + 4), ort(Math.PI / 2 - w + 0.02, LOCH - 12), ort(Math.PI / 2 - w + 0.13, LOCH + 4)]), "#e3b98a", INK, 4);
  }));
}
/** Weicher Ärmel als Kurve durch vier Punkte: runde Schulter, zum Handgelenk schmaler. linie(o): Weg mit Versatz o (Anteil der halben Breite) */
function aermel(p) {
  const N = 14, l = Array.from({ length: N + 1 }, (_, i) => {
    const q = i / N, u = 1 - q, b = [u * u * u, 3 * u * u * q, 3 * u * q * q, q * q * q], d = [-u * u, u * u - 2 * u * q, 2 * u * q - q * q, q * q];
    const summe = (g, k) => g.reduce((n, v, j) => n + v * p[j][k], 0), dx = summe(d, 0), dy = summe(d, 1), h = Math.hypot(dx, dy) || 1;
    return { x: summe(b, 0), y: summe(b, 1), nx: -dy / h, ny: dx / h, w: mix(17, 10, q) };
  });
  const punkt = (e, o) => [e.x + e.nx * e.w * o, e.y + e.ny * e.w * o];
  return {
    form: q => { q.moveTo(...punkt(l[0], 1)); l.forEach(e => q.lineTo(...punkt(e, 1))); l.toReversed().forEach(e => q.lineTo(...punkt(e, -1))); const { x, y, nx, ny, w } = l[0], a = Math.atan2(-ny, -nx); q.arc(x, y, w, a, a + Math.PI, p[1][0] < p[0][0]); q.closePath(); },
    linie: o => q => l.slice(2, -2).forEach((e, i) => q[i ? "lineTo" : "moveTo"](...punkt(e, o))),
  };
}
/** Der Schütze steckt: erst platt an die Scheibe geklatscht, dann reißt er die Arme hoch und fängt den Ball mit beiden Händen von
 *  der Seite. Arme, Hände und Ball tragen wie die Köpfe einen weißen Saum und heben sich so von Scheibe und Strahlen ab. */
function treffer(c, s, e) {
  const g = mix(0.6, 1, back(e / 0.12)), t = s.t, jubel = smooth((e - 0.06) / 0.07), halt = smooth((t - PLUMPS + 0.05) / 0.06), platt = Math.exp(-e * 11) * Math.cos(e * 22), stups = Math.max(0, abklingen(t - PLUMPS, 13, 6));
  const gefangen = t >= PLUMPS, ball = -SITZ + stups * 12, arme = [-1, 1].map(f => {
    // Hand: gespreizt an der Scheibe, dann hoch, dann seitlich am Ball
    const x = f * mix(mix(120, 84, jubel), BALL + 13, halt) * g, y = mix(mix(8, -132, jubel), ball + 7, halt) * g, rot = f * mix(mix(1, 0.2, jubel), -0.16, halt);
    const weg = aermel([[f * 57, 70], [f * 112, mix(88, 64, jubel)], [f * mix(114, 108, jubel), mix(50, -30, jubel)], [x - Math.sin(rot) * 22, y + Math.cos(rot) * 22]]);
    return { x, y, rot, f, ...weg };
  });
  brust(c, s);
  c.beginPath(); arme.forEach(a => a.form(c)); strich(c, 16, "#fff");
  for (const a of arme) {
    shape(c, a.form, s.col, INK, L * 2); shape(c, a.form, s.col, null);
    c.beginPath(); a.linie(a.f * -0.5)(c); strich(c, 7, "rgba(20,10,60,.24)");
    c.beginPath(); a.linie(a.f * 0.45)(c); strich(c, 4.5, "rgba(255,255,255,.65)");
  }
  helmkopf(c, s, 0, 3 + stups * 8, KOPF, { rot: Math.sin(t * 9) * 0.05 * jubel, mood: jubel < 0.4 ? "angry" : "happy", sx: 1 + 0.3 * platt + 0.12 * stups, sy: 1 - 0.24 * platt - 0.12 * stups, tief: 0.2 * stups });
  c.beginPath(); for (const a of arme) { c.moveTo(a.x, a.y); c.arc(a.x, a.y, 27, 0, TAU); } if (gefangen) { c.moveTo(0, ball); c.arc(0, ball, BALL + 7, 0, TAU); } c.fillStyle = "#fff"; c.fill();
  arme.forEach(a => hand(c, a.x, a.y, a.rot, -a.f, 1.2));
  if (!gefangen) return;
  const d = 0.2 * Math.exp(-(t - PLUMPS) * 20); at(c, 0, ball, 0, 1 + d, () => drawBall(c, s.skin, 0, 0, BALL, t * 2), 1 - d);
  arme.forEach(a => at(c, a.x, a.y, a.rot, 1.2, () => daumen(c, -a.f)));
}
/** Die Holzbeine: knicken im Knie ein, dann ploppen sie zur Seite weg */
function beine(c, s) {
  const e = s.t - KNICK, knick = smooth(e / 0.06), weg = clamp((e - 0.05) / 0.16, 0, 1), g = 1 - smooth((weg - 0.3) / 0.55); if (g < 0.03) return;
  for (const f of [-1, 1]) at(c, f * (74 + 96 * weg), -64 - 60 * Math.sin(weg * 2.4), f * weg * 5, g, () => {
    const fuss = [f * 34, 60 + 4 * knick], knie = [f * (4 + 46 * knick), 4 + 14 * knick], h = [-f * 62, mix(-86, -20, knick)];
    rohr(c, q => { q.moveTo(...h); q.lineTo(...knie); q.lineTo(...fuss); }, 17, HOLZ);
    c.beginPath(); c.moveTo(h[0], h[1] - 3); c.lineTo(knie[0], knie[1] - 4); strich(c, 4, "#dca060");
  });
}

// ---------- Mitspieler ----------
/** Blick folgt dem Flug: große Augen, vom Rohr hinüber zur Scheibe (zu = Flugrichtung im Bild) */
function staunen(c, p, r, k) {
  const zu = p.i ? -1 : 1, q = mix(-1, 1, smooth((k - 0.1) / 0.36)) * zu;
  for (const f of [-1, 1]) {
    const x = p.x + p.dir * r * 0.14 + f * r * 0.27; shape(c, ell(x, p.y - r * 0.02, r * 0.23, r * 0.27), "#fff", INK, 3);
    shape(c, ell(x + q * r * 0.11, p.y - r * (0.15 - 0.05 * Math.abs(q)), r * 0.1), INK, null);
  }
}
const ducken = t => Math.sin(clamp((t - 0.46) / 0.2, 0, 1) * Math.PI);
/** Rote Nase und Hütchen, vom Konfetti angeweht; kurz vor Schluss hüpft beides davon und verpufft. zu: Sekunden seit dem Absprung */
function clown(c, p, r, k, zu) {
  if (k <= 0) return;
  const g = back(k / 0.16), ab = clamp(zu / 0.13, 0, 1), rest = 1 - smooth((ab - 0.6) / 0.4), hoch = r * 1.1 * eo(ab), nase = [p.x + p.dir * r * (0.14 + 1.1 * ab), p.y + r * (0.2 - 2.2 * ab * (1 - ab))], hx = p.x - p.dir * r * 0.7 * ab, hy = p.y - r * 0.84 - hoch;
  c.lineJoin = "round";
  if (zu > 0) { const q = back(zu / 0.06) * (1 - smooth((zu - 0.08) / 0.09)); wolke(c, p.x, p.y - r * 1.25, r * 0.6 * q); wolke(c, hx, hy - r * 0.6, r * 0.95 * back((zu - 0.07) / 0.05) * (1 - smooth((zu - 0.13) / 0.05))); }
  if (rest < 0.05) return;
  at(c, ...nase, 0, g * rest, () => { shape(c, ell(0, 0, r * 0.23), ROT, INK, 4); shape(c, ell(-r * 0.08, -r * 0.09, r * 0.06), "#fff", null); });
  at(c, hx, hy - 70 * (1 - eo(k / 0.16)), p.dir * (0.2 - 1.3 * ab) + 0.25 * abklingen(k - 0.14, 20, 6), 1.2 * rest, () => {
    const hut = poly([[-r * 0.46, 0], [0, -r * 1.02], [r * 0.46, 0]]); shape(c, hut, "#7b4be0", null);
    inside(c, hut, () => { c.beginPath(); for (const y of [0.2, 0.62]) { c.moveTo(-r * 0.6, -r * (y - 0.12)); c.lineTo(r * 0.6, -r * (y + 0.14)); } strich(c, r * 0.17, COL.gold); });
    shape(c, hut, null, INK, 4); shape(c, ell(0, -r * 1.02, r * 0.18), "#fff", INK, 4);
  });
}

// ---------- Kanone, Flug, Ball ----------
/** Ort der Kanone: rollt heran, springt beim Knall zurück und fährt am Ende wieder heim */
function standort(t) {
  const e = t - KNALL, sprung = Math.sin(clamp(e / 0.24, 0, 1) * Math.PI);
  return { x: mix(-330, KX, eo(t / 0.24)) - (e > 0 ? 64 * smooth(e / 0.12) * (1 - smooth((e - 0.4) / 0.3)) : 0) - 520 * clamp((t - 1.23) / 0.3, 0, 1) ** 1.8, y: -38 * sprung, sprung };
}
/** Holt Luft, streckt sich beim Knall und hickst beim Ball */
function kanone(c, s) {
  const t = s.t, e = t - KNALL, h = t - HICKS, luft = e < 0 ? smooth((t - 0.27) / 0.16) : 0, hick = h > 0 ? Math.exp(-h * 12) : 0, { x, y, sprung } = standort(t);
  c.fillStyle = "rgba(0,0,20,.28)"; c.beginPath(); c.ellipse(x - 10, 2, 140 - 30 * sprung, 11, 0, 0, TAU); c.fill();
  at(c, x + Math.sin(t * 90) * 3 * luft, y, -0.1 * sprung, KG, () => {
    shape(c, q => { q.moveTo(-190, -6); q.lineTo(-174, -40); q.lineTo(10, -140); q.lineTo(46, -78); q.lineTo(-150, -6); q.closePath(); }, HOLZ, INK, L + 1);
    c.beginPath(); c.moveTo(-164, -30); c.lineTo(0, -120); strich(c, 7, "#dca060");
    // Beim Luftholen kurz und dick, beim Knall lang und dünn
    const lang = 1 - 0.24 * luft + (e > 0 ? 0.22 * Math.exp(-e * 11) : 0) + 0.12 * hick;
    at(c, 0, KY / KG, NEIGUNG - 0.06 * luft, lang, () => {
      oeffnung(c);
      if (e < 0) at(c, 206 + 82 * back((t - 0.1) / 0.18) - luft * 74, 0, 0.5, 1 / lang, () => helmkopf(c, s, 0, 0, 62, { mood: luft > 0.5 ? "angry" : "happy" }), 1 / (2 - lang));
      mantel(c, s); lunte(c, clamp((t - 0.08) / (KNALL - 0.1), 0, 1), t);
    }, 2 - lang);
    rad(c, 0, -80, (x - KX) / 70);
  });
}
/** Rauch an der Mündung, Spur unter dem Flug, letztes Wölkchen aus der Mündung beim Heimfahren */
function rauch(c, s) {
  const e = s.t - KNALL, h = s.t - HICKS, z = s.t - 1.27; if (e <= 0) return;
  for (let i = 8; i >= 1; i--) {
    const q = i / 11, d = e - q * (PRALL - KNALL); if (d < 0) continue;
    const [x, y] = flug(s, q), r = 34 * Math.min(1, 0.4 + d / 0.09) * (1 - smooth((d - 0.12) / 0.42)); wolke(c, x - 150, y - 14 - d * 26 + (i % 2) * 14, r, i % 3 ? "#ffffff" : shade(s.col, 0.45));
  }
  // Mündungsqualm erst nach dem Blitz, damit der Rand des Rohrs zu sehen bleibt
  const g = back((e - 0.07) / 0.13) * (e > 0.07 ? 1 - smooth((e - 0.28) / 0.28) : 0);
  for (const [dx, dy, r] of [[-46, 40, 58], [34, 44, 64], [-16, -30, 58], [58, -14, 48]]) wolke(c, MX - 20 + dx * (1 + e), MY + 10 + dy * (1 + e) - e * 40, r * g);
  if (h > 0) wolke(c, MX + 12 + h * 60, MY - 10 - h * 70, 40 * back(h / 0.1) * (1 - smooth((h - 0.12) / 0.2)));
  if (z > 0) wolke(c, MX + standort(s.t).x - KX + 18 + z * 60, MY - 12 - z * 60, 50 * back(z / 0.08) * (1 - smooth((z - 0.12) / 0.14)));
}
/** Flug nah an der Kamera vorbei; beim Aufprall steckt die Faust in der Mitte der Scheibe, die Beine schlagen hoch */
function schuetze(c, s) {
  if (s.t <= KNALL || s.t >= TREFFER) return;
  const q = Math.min(1, (s.t - KNALL) / (PRALL - KNALL)), druck = smooth((s.t - PRALL) / 0.05), [x0, y0] = flug(s, q), [x2, y2] = flug(s, q + 0.02), r = 56 + 6 * Math.sin(q * Math.PI), p = lage(s).oben;
  const x = x0 + (p[0] - s.X) * s.klein + 12 * druck, y = y0 + (p[1] - ZY) * s.klein;
  c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(x - 160, 0, 110, 10, 0, 0, TAU); c.fill();
  at(c, x, y, mix(Math.atan2(y2 - y0, x2 - x0) * 0.8, 0.2, druck), 1 - 0.1 * druck, () => { c.translate(-FAUST[0] * r / 50, -FAUST[1] * r / 50); flieger(c, s, r, druck > 0.3 ? "angry" : "happy"); }, 1 + 0.05 * druck);
}
/** Der Ball hickst hinterher, bis er in den Händen landet (dort zeichnet ihn treffer) */
function ballflug(c, s) {
  const q = (s.t - HICKS) / (PLUMPS - HICKS); if (q <= 0 || q >= 1) return;
  const weg = k => bogen(s.X, (ZY - SITZ) * s.klein, 48, Math.max(0, k)), [x, y] = weg(q), r = BALL * mix(1, s.klein, q);
  // Schweif: vom Ball aus spitz zulaufend
  const pt = [0, 1, 2, 3, 4].map(i => [...weg(q - 0.075 * i), 26 - i * 6.4]);
  shape(c, poly([...pt.map(([u, v, w]) => [u, v - w]), ...pt.reverse().map(([u, v, w]) => [u, v + w])]), "#fff", INK, L);
  shape(c, ell(x, y, r + 7), "#fff", null); drawBall(c, s.skin, x, y, r, s.t * 12);
}

// ---------- Szene ----------
/** Platz der Scheibe neben beiden Spielern, möglichst bei 775; auf breiten Bildern (Handy) weiter hinaus, damit der Ball neben dem Kopf
 *  im Band steht und nicht dahinter. Geprüft
 *  wird auch mit der kleineren Zeichnung zu Beginn, solange die Kamera noch nah ist. */
function platz(s, seiten) {
  const tor = s.dir > 0 ? GOAL_W : W - GOAL_W, breit = clamp(seiten - 1.78, 0, 0.4), wunsch = 775 + 780 * breit, weit = wunsch + 15; let X = wunsch, best = Infinity;
  for (let x = 655; x <= weit; x += 15) {
    let n = Math.abs(x - wunsch) * 0.12;
    for (const g of [0.74, 1]) for (const p of s.pos) n += Math.max(0, R + 98 - Math.abs((p - tor) * s.dir / s.ende - x * g) / g);
    if (n < best) { best = n; X = x; }
  }
  return X;
}
/** Uhr der Reaktionen = Uhr der Szene; bei „Weniger Bewegung“ steht sie auf dem Standbild */
const uhr = k => (reducedMotion() ? STILL : k);
const schaut = t => t > 0.48 && t < 0.88;

export default {
  dur: ENDE, still: STILL, hoch: 374, ball: true, react: { opp: "kanGegner", me: "kanSchuetze" },
  reaktionen: {
    kanGegner: (p, r, k, e) => {
      const t = uhr(k), d = ducken(t), sicht = reducedMotion() ? Math.min(e, clamp((ENDE - k) / 0.25, 0, 1)) : 1;
      return {
        mood: t > KNALL ? "sad" : undefined, sc: 1 - 0.2 * d, rot: -p.dir * 0.22 * d,
        face: schaut(t) ? c => staunen(c, p, r, t - 0.4) : null, front: c => { c.globalAlpha *= sicht; clown(c, p, r, t - HUT, t - HUTAB); },
      };
    },
    kanSchuetze: (p, r, k) => { const t = uhr(k); return { mood: "happy", feet: true, sc: 1 - 0.2 * ducken(t), dy: -26 * Math.abs(Math.sin(clamp((t - 0.86) / 0.6, 0, 1) * TAU)), face: schaut(t) ? c => staunen(c, { ...p, i: 1 - p.i }, r, t - 0.4) : null }; },
  },
  start(s, a) { a.shake(8); },

  back(c, s, a) {
    if (!s.X) { const seiten = c.canvas.width / c.canvas.height; s.X = platz(s, seiten); s.klein = 1 - 0.25 * clamp(seiten - 1.78, 0, 0.4); }
    const t = s.t, e = t - TREFFER, da = clamp((t - 0.04) / 0.2, 0, 1), auf = back(da), m = standort(t);
    for (const [name, zeit, k] of [["bumm", KNALL, 30], ["lande", KNALL + 0.24, 8], ["prall", PRALL, 12], ["treff", TREFFER, 26], ["knick", KNICK + 0.05, 8]]) einmal(s, name, zeit, () => a.shake(k));
    const p = lage(s), beule = e < 0 ? smooth((t - PRALL) / 0.05) : 0, druck = 1 + 0.14 * abklingen(t - 0.24, 26, 11), tief = e > 0 ? 0.16 * Math.exp(-e * 9) * Math.cos(e * 22) : 0, hops = -44 * Math.sin(da * Math.PI);
    feld(c, s, () => {
      // Der Blitz liegt hinter dem Rohr: der goldene Mündungsrand bleibt frei
      knall(c, MX + m.x - KX + 46, MY + m.y - 14, 215, t - KNALL, 0.1); kanone(c, s); rauch(c, s);
      puff(c, KX, 130, t - 0.16); puff(c, KX - 50, 150, t - KNALL - 0.2); if (auf < 0.03) return;
      // Scheibe samt Figur: auf breiten Bildern (Handy) kleiner, damit Luft zum Band bleibt
      c.translate(s.X * (1 - s.klein), 0); c.scale(s.klein, s.klein);
      glanz(c, s); konfetti(c, s, a, e);
      at(c, s.X, hops, p.kipp, auf * druck, () => beine(c, s), auf * (2 - druck));
      const sx = auf * druck * (1 - tief) * (1 - 0.16 * beule), sy = auf * (2 - druck) * (1 + tief * 0.3) * (1 + 0.04 * beule), y = p.oben[1] * auf + hops;
      at(c, p.oben[0], y, p.kipp + p.rollt, sx, () => { zielscheibe(c, beule); einschlag(c, beule); if (e >= 0) at(c, 0, 0, 0, mix(0.6, 1, back(e / 0.13)), () => loch(c)); }, sy);
      // Er kippt mit der rollenden Scheibe, aber nur so weit, dass der Ball nicht am Boden schleift
      if (e >= 0) at(c, p.oben[0], y, p.kipp + 1.15 * (1 - Math.exp(-p.rollt * 0.9)), sx, () => treffer(c, s, e), sy);
      puff(c, s.X, 130, t - 0.2); puff(c, s.X, 150, e - 0.02); puff(c, s.X, 130, t - KNICK - 0.03);
    });
  },

  front(c, s) {
    feld(c, s, () => { schuetze(c, s); ballflug(c, s); });
  },

  ton({ osc, noise }) {
    // Lunte zischt, Rohr knarzt, Knall, Pfeifen im Bogen
    noise(0.36, 0.16, "highpass", 4200, 1, 0.08, 7000); osc("sawtooth", 90, 210, 0.18, 0.1, 0.27);
    osc("sine", 120, 32, 0.45, 0.9, KNALL); noise(0.35, 0.7, "lowpass", 1600, 0.8, KNALL, 180);
    osc("sine", 900, 1500, 0.18, 0.13, KNALL + 0.03); osc("sine", 1500, 620, 0.17, 0.13, KNALL + 0.18);
    // Hickser, Aufprall und knackende Risse, Durchbruch mit Splittern, Tusch
    osc("sine", 260, 620, 0.08, 0.3, HICKS); noise(0.05, 0.25, "bandpass", 900, 1, HICKS, 1600);
    osc("triangle", 150, 90, 0.08, 0.4, PRALL); for (let i = 0; i < 3; i++) noise(0.025, 0.35, "highpass", 1800 + i * 500, 1, PRALL + 0.02 + i * 0.025);
    osc("triangle", 210, 60, 0.22, 0.6, TREFFER); noise(0.16, 0.55, "bandpass", 1700, 0.7, TREFFER, 450); for (const [i, f] of [2100, 2600, 1800].entries()) osc("triangle", f, f * 0.7, 0.04, 0.09, TREFFER + 0.04 + i * 0.04);
    [523, 659, 784].forEach((f, i) => osc("square", f, f, 0.16, 0.05, TREFFER + 0.07 + i * 0.045));
    // Ball gefangen, dann kullert die Scheibe davon
    osc("sine", 760, 300, 0.12, 0.4, PLUMPS); osc("triangle", 1250, 1180, 0.16, 0.12, PLUMPS); noise(0.06, 0.3, "lowpass", 700, 1, KNICK + 0.04, 200);
    for (let i = 0; i < 5; i++) osc("sine", 170 - i * 12, 80, 0.05, 0.28 - i * 0.04, ROLLT + i * 0.055);
  },
};
