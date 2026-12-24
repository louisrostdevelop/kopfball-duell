// Kanone: Die Zirkuskanone schießt den Torschützen quer übers Feld in die Zielscheibe. Faust voran drückt er sie ein und
// kracht durch, fängt im Loch den nachfliegenden Ball und rollt mit der Scheibe davon. Der Gegner trägt Hütchen und Clownsnase.
import { COL, ENDE, GOAL_W, INK, TAU, W, back, bei, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, star, streu, strich } from "../../zeichnen.js";

// ---------- Zeitplan (Sekunden) ----------
const KNALL = 0.47, BALL_LOS = 0.7, PRALL = 0.76, DURCHBRUCH = 0.87, HUT_AN = 0.91, GEFANGEN = 1.02, STANDBILD = 1.1;
const BEINE_WEG = 1.13, SCHEIBE_ROLLT = 1.15, KANONE_WEG = 1.2, HUT_AB = 1.42;

// ---------- Maße (Feld-Koordinaten) und Farben ----------
const L = 5, ROT = "#e8303f", CREME = "#fff4dc", HOLZ = "#b8763a", HOLZ_HELL = "#dca060", BRUCH = "#ffe3b8", NACHT = "#141a45";
const SCHATTEN = "rgba(20,10,60,.26)", LICHT = "rgba(255,255,255,.6)", BODEN = "rgba(0,0,20,.26)";
// Kanone: Achse, Neigung, Größe, Mündung
const KX = 34, KY = -108, NEIGUNG = -0.46, KG = 0.88, MX = KX + Math.cos(NEIGUNG) * 250 * KG, MY = KY + Math.sin(NEIGUNG) * 250 * KG;
// Scheibe: Radius, Höhe der Mitte, Loch; Kopf darin; Ball in den Händen (über der Mitte)
const R = 150, ZY = -162, LOCH = 100, KOPF = 57, BALL_Y = -142, BALL_R = 42;
// Faust des Fliegers bei Kopfradius 50
const FAUST = [104, 34];

// ---------- Bewegung ----------
const abklingen = (e, tempo, dauer) => (e > 0 ? Math.sin(e * tempo) * Math.exp(-e * dauer) : 0);
/** Springt in auf Sekunden auf, vergeht ab halt in ab Sekunden */
const auftritt = (e, auf, halt, ab) => back(e / auf) * (1 - smooth((e - halt) / ab));
const vonMuendung = (x, y, hoch, k) => [mix(MX, x, k), mix(MY, y, k) - Math.sin(k * Math.PI) * hoch];
/** Weg der Faust, q 0..1 vom Knall bis zum Aufprall: beginnt vor der Mündung und wird zur Scheibe hin schneller */
const flugbahn = (s, q) => vonMuendung(s.X, ZY * s.klein, 12, mix(0.36, 1, Math.max(0, q) ** 1.4));
const ducken = t => Math.sin(clamp((t - 0.46) / 0.2, 0, 1) * Math.PI);

/** Platz der Scheibe neben beiden Spielern, möglichst bei 775; auf breiten Bildern (Handy) weiter hinaus und kleiner, damit
 *  der Ball neben dem Kopf im Band steht. Geprüft auch für die kleinere Zeichnung zu Beginn, solange die Kamera nah ist. */
function aufstellen(c, s) {
  const tor = s.dir > 0 ? GOAL_W : W - GOAL_W, breit = clamp(c.canvas.width / c.canvas.height - 1.78, 0, 0.4), wunsch = 775 + 780 * breit;
  s.spieler = s.pos.map(p => (p - tor) * s.dir); s.klein = 1 - 0.25 * breit;
  let bester = Infinity;
  for (let x = 655; x <= wunsch + 15; x += 15) {
    let n = Math.abs(x - wunsch) * 0.12;
    for (const g of [0.74, 1]) for (const p of s.spieler) n += Math.max(0, R + 98 - Math.abs(p / s.ende - x * g) / g);
    if (n < bester) { bester = n; s.X = x; }
  }
}

// ---------- Rauch, Knall, Konfetti ----------
function wolke(c, x, y, r, farbe = "#ffffff") {
  if (r < 14) return;
  bei(c, x, y, 0, r / 100, () => blit(c, layer("kanone-wolke" + farbe, -115, -100, 115, 95, q => {
    const ballen = [[0, 0, 62], [-55, 12, 42], [55, 10, 45], [-25, -42, 42], [30, -38, 46], [5, 40, 40]];
    for (const [dick, dx, dy, f] of [[7, 0, 0, INK], [0, 0, 0, shade(farbe, -0.16)], [-7, -4, -8, farbe]]) {
      shape(q, u => { for (const [a, b, e] of ballen) { u.moveTo(a + dx + e + dick, b + dy); u.arc(a + dx, b + dy, e + dick, 0, TAU); } }, f, null);
    }
  }, 0.7)));
}
/** Staub am Boden, e Sekunden nach dem Aufsetzen */
function puff(c, x, breite, e) {
  if (e <= 0) return;
  const g = auftritt(e, 0.08, 0.12, 0.1);
  if (g > 0.6) for (const [u, r] of [[-1, 30], [1, 30], [-0.52, 42], [0.52, 42], [0, 34]]) wolke(c, x + u * breite * (1 + e), -8 - r * 0.3, r * g);
}
/** Zackenstern aus Lagen [Anteil, Farbe, Kontur] */
const stern = (c, x, y, innen, aussen, zacken, dreh, lagen) => lagen.forEach(([k, f, l]) => shape(c, star(x, y, innen * k, aussen * k, zacken, dreh), f, l, 9));
function muendungsfeuer(c, x, y, e) {
  if (e < 0 || e > 0.25) return;
  const r = 215 * Math.min(1, 0.6 + e / 0.08) * (1 - clamp((e - 0.12) / 0.14, 0, 1) ** 2);
  stern(c, x, y, r * 0.55, r, 11, 0.1, [[1, "#ff7a1f", INK], [0.82, COL.gold, null], [0.58, "#fff", null]]);
}
/** Goldener Strahlenstern hinter der Scheibe */
function glanz(c, s) {
  const g = s.t > DURCHBRUCH ? auftritt(s.t - DURCHBRUCH, 0.12, BEINE_WEG - DURCHBRUCH, 0.1) : 0; if (g < 0.04) return;
  for (const [k, f, l] of [[g, COL.gold, INK], [g * 0.86, "#fff0a0", null]]) shape(c, star(s.X, ZY - 4, 166 * k, 258 * k, 14, 0.224, 0.78), f, l, 9);
}
const scherbe = c => blit(c, layer("kanone-scherbe", -40, -34, 40, 34, q => {
  const stueck = poly([[-31, -18], [-8, -25], [22, -20], [32, -10], [18, 4], [22, 18], [2, 13], [-14, 24], [-20, 8]]);
  bei(q, 3, 5, 0, 1, () => shape(q, stueck, "#a8652f", INK, 7));
  shape(q, stueck, ROT, null);
  inside(q, stueck, () => { q.beginPath(); q.moveTo(-40, 6); q.quadraticCurveTo(0, -10, 40, 4); strich(q, 19, INK); strich(q, 14, CREME); });
  shape(q, stueck, null, INK, 3.5);
}));
/** n Teile fliegen zu beiden Seiten aus dem Loch; über dem Ball und um die Spieler bleibt es frei. teil(x, y, Winkel, Größe, i) */
function schleudern(s, e, weite, n, teil) {
  const vor = eo(e / 0.17), g = smooth((0.46 - e) / 0.16);
  for (let i = 0; i < n; i++) {
    const seite = i % 2 ? 1 : -1, [z1, z2] = streu(i), w = mix(-0.8, 0.5, ((i >> 1) + 0.5) / (n >> 1)) + (z1 - 0.5) * 0.08;
    const d = mix(80, weite + 26 * (z2 - 0.5), vor) + 60 * e, x = s.X + seite * Math.cos(w) * d, y = Math.min(16, ZY + Math.sin(w) * d * 0.86 + 220 * e * e);
    const naechster = Math.min(...s.spieler.map(p => Math.hypot(mix(s.X, x, s.klein) - p / s.gr, (y + 78) * 0.8))), k = g * smooth((naechster - 88) / 50);
    if (k > 0.4) teil(x, y, seite > 0 ? w : Math.PI - w, k, i);
  }
}
const schnipsel = (c, farbe) => blit(c, layer("kanone-schnipsel" + farbe, -15, -11, 15, 11, q => shape(q, box(-11, -7, 22, 14, 0), farbe, INK, 4)));
const luftschlange = (c, farbe) => blit(c, layer("kanone-schlange" + farbe, -48, -22, 48, 22, q => {
  rohr(q, u => { for (let j = 0; j <= 12; j++) u.lineTo(j * 6 - 36, Math.sin(j * 0.95) * 10); }, 9, farbe);
}));
function konfetti(c, s, a, e) {
  if (e < 0.02 || e > 0.44) return;
  const farben = [COL.gold, "#fff", "#ff6fb5", "#35c9e8", s.col, "#7ee08a"];
  for (const [weite, n, dick] of [[325, 10, 1.4], [385, 10, 1.1], [440, 12, 0.8]]) schleudern(s, e, weite, a.n(n) & ~1, (x, y, w, k, i) => {
    bei(c, x, y, w + Math.sin(e * 9 + i) * 0.5, k * dick, () => schnipsel(c, farben[((i >> 1) * 5 + i % 2 + n) % 6]));
  });
  schleudern(s, e, 350, 6, (x, y, w, k, i) => bei(c, x, y, w + Math.sin(e * 9 + i) * 0.25, k, () => luftschlange(c, farben[2 + (i >> 1) % 2])));
  schleudern(s, e, 275, 8, (x, y, w, k, i) => bei(c, x, y, w + (i % 2 ? 1 : -1) * e * 5 + i, k * 1.15, () => scherbe(c)));
}

// ---------- Der Artist ----------
/** Große Augen; blick -1 hinten, 0 oben, 1 vorn */
function staunen(c, x, y, r, dir, blick) {
  for (const f of [-1, 1]) {
    const ax = x + r * (dir * 0.14 + f * 0.27);
    shape(c, ell(ax, y - r * 0.02, r * 0.23, r * 0.27), "#fff", INK, r * 0.055);
    shape(c, ell(ax + blick * r * 0.11, y - r * (0.15 - 0.05 * Math.abs(blick)), r * 0.1), INK, null);
  }
}
/** Kopf mit Artistenhelm */
function helmkopf(c, s, x, y, r, { rot = 0, mood = "happy", staunt = false, sx = 1, sy = 1 } = {}) {
  bei(c, x, y, rot, sx * r / 100, () => {
    // Haare nur seitlich unter dem Helm
    const sichtbar = q => { q.rect(-200, -98, 400, 260); for (const u of [-200, 86]) q.rect(u, -160, 114, 62); };
    blit(c, layer("kanone-kopf" + [s.ch, mood, s.col], -170, -175, 170, 140, q => {
      inside(q, sichtbar, () => drawHead(q, s.ch, 0, 0, 100, { dir: 1, mood, look: 0, t: 0 })); helm(q, s.col);
    }, 0.8));
    if (staunt) staunen(c, 0, 0, 100, 1, 0);
  }, sy * r / 100);
}
function helm(c, farbe) {
  const schale = q => {
    q.moveTo(-104, -48); q.bezierCurveTo(-116, -128, -62, -162, 0, -162); q.bezierCurveTo(62, -162, 116, -128, 104, -48);
    q.quadraticCurveTo(0, -84, -104, -48); q.closePath();
  };
  shape(c, schale, "#fff", null);
  inside(c, schale, () => {
    shape(c, box(-30, -190, 60, 170, 0), farbe, INK, 6);
    shape(c, q => { q.moveTo(48, -170); q.quadraticCurveTo(92, -110, 70, -30); q.lineTo(130, -30); q.lineTo(130, -170); }, SCHATTEN, null);
    c.beginPath(); c.moveTo(-84, -84); c.quadraticCurveTo(-80, -124, -50, -138); strich(c, 11, "#d9f3ff");
  });
  shape(c, schale, null, INK, 9);
  shape(c, star(0, -116, 12, 27), COL.gold, INK, 6);
  c.beginPath(); c.moveTo(-108, -48); c.quadraticCurveTo(0, -86, 108, -48); strich(c, 24, INK); strich(c, 13, COL.gold);
}
const daumen = (c, seite) => shape(c, ell(seite * 15, 1, 7, 12, seite * 0.7), "#fff", INK, 4);
/** Handschuh, Finger nach oben (-y); seite: wo der Daumen sitzt */
function hand(c, x, y, rot, seite, faust = false) {
  bei(c, x, y, rot, 1.2, () => {
    shape(c, box(-14, 12, 28, 13, 5), COL.gold, INK, 4);
    daumen(c, seite);
    shape(c, box(-16, -17, 32, 33, 14), "#fff", INK, 4);
    c.beginPath(); for (const u of [-5, 5]) { c.moveTo(u, faust ? -8 : -15); c.lineTo(u, faust ? 3 : -5); } strich(c, 3.5, INK);
  });
}
/** Rundes Glied, das sich verjüngt: von a mit Radius ra nach b mit Radius rb */
const glied = ([ax, ay], [bx, by], ra, rb) => q => {
  const w = Math.atan2(by - ay, bx - ax), v = Math.PI / 2;
  q.moveTo(ax + Math.cos(w + v) * ra, ay + Math.sin(w + v) * ra); q.arc(ax, ay, ra, w + v, w + 3 * v); q.arc(bx, by, rb, w - v, w + v); q.closePath();
};
/** Formen als eine Silhouette: gemeinsame Kontur, innen keine Linien */
function silhouette(c, formen, farbe) {
  const alle = q => formen.forEach(f => f(q));
  shape(c, alle, null, INK, L * 2); shape(c, alle, farbe, null);
}
/** Umhang: Die Welle läuft nach hinten durch */
function umhang(c, t) {
  const bahn = (y, bogen, von, bis) => Array.from({ length: 9 }, (_, i) => {
    const q = mix(von, bis, i / 8); return [-6 - q * 194, y - Math.sin(q * 2.4) * bogen + Math.sin(q * 7 - t * 34) * 20 * q];
  });
  shape(c, poly([...bahn(-22, 34, 0, 1), ...bahn(34, 24, 1, 0)]), ROT, INK, L);
  for (const [y, von] of [[-24, 0.22], [-4, 0.3]]) { c.beginPath(); for (const p of bahn(y, 16, von, 0.88)) c.lineTo(...p); strich(c, 6, CREME); }
}
/** Fliegender Artist in Heldenpose, Kopf im Ursprung, Flugrichtung +x */
function flieger(c, s, mood) {
  const strampeln = Math.sin(s.t * 36) * 6;
  umhang(c, s.t);
  for (const [x0, y0, x, y] of [[-128, 42, -196, 16 + strampeln], [-124, 58, -192, 54 - strampeln]]) {
    rohr(c, q => { q.moveTo(x0, y0); q.lineTo(x, y); }, 22, "#fff");
    bei(c, x, y, Math.atan2(y - y0, x - x0), 1, () => shape(c, q => {
      q.moveTo(-4, -15); q.lineTo(24, -15); q.quadraticCurveTo(38, -14, 38, 2); q.lineTo(38, 25); q.quadraticCurveTo(20, 29, 18, 14); q.lineTo(-4, 14); q.closePath();
    }, COL.gold, INK, L), -1);
  }
  const rumpf = q => {
    q.moveTo(30, 30); q.bezierCurveTo(46, 78, -10, 98, -62, 84); q.bezierCurveTo(-96, 74, -122, 72, -138, 70);
    q.lineTo(-136, 32); q.bezierCurveTo(-98, 20, -48, 4, 0, 4); q.closePath();
  };
  shape(c, rumpf, s.col, null);
  inside(c, rumpf, () => {
    shape(c, q => { q.moveTo(50, 74); q.quadraticCurveTo(-40, 86, -140, 56); q.lineTo(-140, 110); q.lineTo(50, 110); }, SCHATTEN, null);
    c.beginPath(); c.moveTo(-110, 10); c.quadraticCurveTo(-118, 50, -108, 90); strich(c, 22, INK); strich(c, 13, COL.gold);
    c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(-66, 50, -52, 100); strich(c, 15, CREME);
  });
  shape(c, rumpf, null, INK, L);
  helmkopf(c, s, 0, -8, 50, { mood });
  silhouette(c, [glied([-8, 57], [40, 57], 21, 17), glied([40, 57], [86, 41], 17, 12)], s.col);
  c.beginPath(); c.moveTo(-4, 47); c.quadraticCurveTo(40, 52, 76, 38); strich(c, 5, LICHT);
  hand(c, ...FAUST, Math.PI / 2 - 0.3, -1, true);
}
const jacke = q => { q.moveTo(-44, 92); q.lineTo(-68, 70); q.quadraticCurveTo(-60, 46, 0, 46); q.quadraticCurveTo(60, 46, 68, 70); q.lineTo(44, 92); q.closePath(); };
/** Große Zacken der aufgerissenen Scheibe vor dem Bauch: Er steckt fest */
const zackenrand = q => {
  [[-0.62, 74], [-0.42, 92], [-0.2, 70], [0.04, 91], [0.26, 73], [0.45, 92], [0.64, 76]].forEach(([w, d]) => q.lineTo(Math.sin(w) * d, Math.cos(w) * d));
  q.arc(0, 0, LOCH + 9, 0.72, Math.PI - 0.72); q.closePath();
};
/** Arm der Seite f: Hand gespreizt an der Scheibe (hoch 0), dann oben, bereit für den Ball (hoch 1) */
function arm(f, hoch) {
  const x = f * mix(122, BALL_R + 13, hoch), y = mix(4, BALL_Y + 7, hoch), rot = f * mix(0.9, -0.2, hoch);
  // Weicher Knick im Ellbogen: Kurve von der Schulter über bug zum Handgelenk
  const bug = [f * mix(120, 142, hoch), mix(80, 2, hoch)], ende = [x - Math.sin(rot) * 24, y + Math.cos(rot) * 24];
  const ort = q => [0, 1].map(k => mix(mix([f * 48, 70][k], bug[k], q), mix(bug[k], ende[k], q), q));
  return { f, x, y, rot, ort, teile: Array.from({ length: 6 }, (_, i) => glied(ort(i / 6), ort((i + 1) / 6), 21 - i * 1.7, 19.3 - i * 1.7)) };
}
/** Jacke und Arme im Loch, davor die Zacken */
function oberkoerper(c, arme, farbe) {
  const formen = arme.flatMap(a => a.teile);
  // Weißer Saum nur außen herum, wie bei den Köpfen
  shape(c, q => formen.forEach(f => f(q)), null, "#fff", 20);
  for (const a of arme) shape(c, ell(a.x, a.y, 27), "#fff", null);
  silhouette(c, [jacke, ...formen], farbe);
  for (const { f, ort } of arme) for (const [versatz, breite, ton] of [[-9, 7, SCHATTEN], [7, 5, LICHT]]) {
    c.beginPath(); for (let q = 0.1; q < 0.95; q += 0.1) { const [x, y] = ort(q); c.lineTo(x + f * versatz * (1.1 - q * 0.6), y + versatz * (q - 0.5) * -0.8); } strich(c, breite, ton);
  }
  inside(c, ell(0, 0, LOCH), () => bei(c, 0, -9, 0, 1, () => shape(c, zackenrand, SCHATTEN, null)));
  shape(c, zackenrand, BRUCH, INK, L);
  for (const a of arme) hand(c, a.x, a.y, a.rot, -a.f);
}
/** Der Schütze im Loch: erst verdutzt an die Scheibe geklatscht, dann reißt er die Arme hoch und fängt den Ball; e seit dem Durchbruch */
function imLoch(c, s, e) {
  const seit = s.t - GEFANGEN, jubel = smooth((e - 0.05) / 0.07), staunt = seit < -0.03;
  const platt = Math.exp(-e * 11) * Math.cos(e * 22), stups = Math.max(0, abklingen(seit, 13, 6)), arme = [-1, 1].map(f => arm(f, jubel));
  // Oben stehen die Arme still: vorgezeichnet
  if (jubel < 1) oberkoerper(c, arme, s.col); else blit(c, layer("kanone-arme" + s.col, -145, -190, 145, 115, q => oberkoerper(q, arme, s.col)));
  helmkopf(c, s, 0, 6 + stups * 8, KOPF, { rot: Math.sin(s.t * 9) * 0.05 * jubel, mood: staunt ? "sad" : "happy", staunt, sx: 1 + 0.2 * platt, sy: 1 - 0.18 * platt });
  if (seit < 0) return;
  shape(c, ell(0, BALL_Y + stups * 12, BALL_R + 7), "#fff", null); drawBall(c, s.skin, 0, BALL_Y + stups * 12, BALL_R, s.t * 2);
  for (const a of arme) bei(c, a.x, a.y, a.rot, 1.2, () => daumen(c, -a.f));
}

// ---------- Kanone ----------
/** Rohr liegend, Drehpunkt 0,0, Mündung bei x = 250 */
function mantel(c, s) {
  blit(c, layer("kanone-rohr" + s.col, -190, -110, 290, 110, q => {
    shape(q, ell(-150, 0, 22), COL.gold, INK, L);
    const leib = u => {
      u.moveTo(-86, -80); u.bezierCurveTo(-154, -76, -154, 76, -86, 80); u.lineTo(170, 62); u.quadraticCurveTo(210, 64, 246, 86);
      u.bezierCurveTo(222, 60, 222, -60, 246, -86); u.quadraticCurveTo(210, -64, 170, -62); u.closePath();
    };
    shape(q, leib, s.col, null);
    inside(q, leib, () => {
      q.fillStyle = CREME; for (const x of [-34, 74]) q.fillRect(x, -100, 54, 200);
      shape(q, poly([[-160, 34], [260, 24], [260, 110], [-160, 110]]), SCHATTEN, null);
      q.beginPath(); q.moveTo(-108, -48); q.lineTo(206, -40); strich(q, 13, LICHT);
    });
    shape(q, leib, null, INK, L + 2);
    for (const [x, h] of [[-86, 84], [168, 68]]) { shape(q, box(x - 12, -h, 24, h * 2, 9), COL.gold, INK, L); shape(q, box(x - 9, h * 0.4, 18, h * 0.5), "#d9971c", null); }
    q.beginPath(); q.moveTo(246, -86); q.bezierCurveTo(222, -60, 222, 60, 246, 86); strich(q, 25, INK); strich(q, 14, COL.gold);
    shape(q, star(48, 0, 17, 38), COL.gold, INK, L);
  }));
}
function rad(c, x, y, w) {
  bei(c, x, y, w, 1, () => blit(c, layer("kanone-rad", -90, -90, 90, 90, q => {
    rohr(q, u => { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI, dx = Math.cos(a) * 64, dy = Math.sin(a) * 64; u.moveTo(dx, dy); u.lineTo(-dx, -dy); } }, 11, CREME);
    q.beginPath(); q.arc(0, 0, 68, 0, TAU); strich(q, 28, INK); strich(q, 17, ROT);
    shape(q, ell(0, 0, 21), COL.gold, INK, L); shape(q, ell(0, 0, 7), INK, null);
  })));
}
/** Lunte hinten auf dem Rohr, brennt bis zum Knall herunter */
function lunte(c, t) {
  const rest = 1 - clamp((t - 0.06) / (KNALL - 0.08), 0, 1); if (rest <= 0) return;
  const ort = q => [-52 + 34 * q * q, -84 - 62 * q], [x, y] = ort(rest), r = 38 + 5 * Math.sin(t * 16);
  rohr(c, q => { for (let i = 0; i <= 5; i++) q.lineTo(...ort(rest * i / 5)); }, 10, CREME);
  stern(c, x, y, r * 0.5, r, 8, t * 5, [[1, "#fff", INK], [0.7, "#ff9a2e", null], [0.4, "#fff3b0", null]]);
}
/** Rollt heran, springt beim Knall zurück, fährt am Ende mit einem Satz rückwärts aus dem Bild */
function standort(t) {
  const e = t - KNALL, sprung = Math.sin(clamp(e / 0.24, 0, 1) * Math.PI), ab = clamp((t - KANONE_WEG) / 0.26, 0, 1);
  const stoss = 64 * smooth(e / 0.12) * (1 - smooth((e - 0.4) / 0.3));
  return { x: mix(-330, KX, eo(t / 0.24)) - stoss - 640 * ab ** 1.7, y: -38 * sprung - 26 * Math.sin(ab * Math.PI), kipp: -0.1 * sprung - 0.12 * smooth(ab * 3) };
}
/** Holt vor dem Knall Luft (kurz und dick) und streckt sich dann */
function kanone(c, s) {
  const t = s.t, e = t - KNALL, luft = e < 0 ? smooth((t - 0.27) / 0.16) : 0, { x, y, kipp } = standort(t);
  const lang = 1 - 0.24 * luft + (e > 0 ? 0.22 * Math.exp(-e * 11) : 0);
  shape(c, ell(x - 10, 2, 140 + y * 0.8, 11), BODEN, null);
  bei(c, x + Math.sin(t * 90) * 3 * luft, y, kipp, KG, () => {
    shape(c, poly([[-190, -6], [-174, -40], [10, -140], [46, -78], [-150, -6]]), HOLZ, INK, L + 1);
    c.beginPath(); c.moveTo(-164, -30); c.lineTo(0, -120); strich(c, 7, HOLZ_HELL);
    bei(c, 0, KY / KG, NEIGUNG - 0.06 * luft, lang, () => {
      shape(c, ell(250, 0, 25, 84), NACHT, INK, L + 1); shape(c, ell(246, 0, 15, 66), "#33306e", null);
      if (e < 0) helmkopf(c, s, 206 + 82 * back((t - 0.1) / 0.18) - luft * 74, 0, 62, { rot: 0.5, mood: luft > 0.5 ? "angry" : "happy", sx: 1 / lang, sy: 1 / (2 - lang) });
      mantel(c, s); lunte(c, t);
    }, 2 - lang);
    rad(c, 0, -80, (x - KX) / 70);
  });
}
/** Spur unter dem Flug, Qualm an der Mündung (erst nach dem Feuer) */
function rauch(c, s) {
  const e = s.t - KNALL; if (e <= 0) return;
  for (let i = 8; i >= 1; i--) {
    const q = i / 11, d = e - q * (PRALL - KNALL), [x, y] = flugbahn(s, q);
    if (d > 0) wolke(c, x - 150, y - 14 - d * 26 + (i % 2) * 14, 34 * Math.min(1, 0.4 + d / 0.09) * (1 - smooth((d - 0.12) / 0.42)), i % 3 ? "#ffffff" : shade(s.col, 0.45));
  }
  const g = e > 0.07 ? auftritt(e - 0.07, 0.13, 0.21, 0.28) : 0;
  for (const [dx, dy, r] of [[-46, 40, 58], [34, 44, 64], [-16, -30, 58], [58, -14, 48]]) wolke(c, MX - 20 + dx * (1 + e), MY + 10 + dy * (1 + e) - e * 40, r * g);
}

// ---------- Zielscheibe ----------
/** Mitte, Kippen um den Fuß und Drehung beim Rollen */
function lage(s) {
  const t = s.t, weg = 960 * clamp((t - SCHEIBE_ROLLT) / (ENDE - SCHEIBE_ROLLT), 0, 1) ** 2.6, y = mix(ZY, -R - 8, smooth((t - BEINE_WEG) / 0.07));
  const kipp = 0.17 * smooth((t - PRALL) / 0.05) * (1 - smooth((t - DURCHBRUCH) / 0.1)) + 0.22 * abklingen(t - DURCHBRUCH, 17, 6);
  return { x: s.X + weg - Math.sin(kipp) * y, y: y * Math.cos(kipp), kipp, rollt: weg / R };
}
const imKreis = (w, d) => [Math.cos(w) * d, Math.sin(w) * d];
const birnen = (c, r, farbe, kontur = INK) => { for (let i = 0; i < 16; i++) shape(c, ell(...imKreis((i + 0.5) / 16 * TAU, R * 0.92), r), farbe(i), kontur); };
/** tiefe 0..1: wie ein Trichter eingedrückt, die inneren Ringe rücken nach hinten */
function ringe(c, tiefe) {
  shape(c, ell(8, 6, R + 5), "#8a4f24", INK, L + 2);
  for (const [k, f] of [[1, ROT], [0.84, CREME], [0.67, ROT], [0.45, CREME], [0.22, COL.gold]]) shape(c, ell(34 * tiefe * (1 - k), 0, R * k * (1 - 0.12 * tiefe * (1 - k)), R * k), f, INK, L);
  for (const k of [0.755, 0.56]) { c.beginPath(); c.arc(0, 0, R * k, 0.2, 1.7); strich(c, 11, "rgba(60,0,40,.16)"); }
  birnen(c, 7.5, i => (i % 2 ? "#fff" : COL.gold));
}
/** Gezackte Risse von innen nach außen, k 0..1 */
function risse(c, n, innen, breite, k, zufall) {
  c.beginPath();
  for (let i = 0; i < n; i++) {
    let w = i / n * TAU + zufall(-0.12, 0.12); c.moveTo(...imKreis(w, innen));
    for (let j = 1; j <= 4; j++) { w += (j % 2 ? 1 : -1) * zufall(0.06, 0.14); c.lineTo(...imKreis(w, mix(innen, R * (i % 2 ? 0.8 : 0.97), k * j / 4))); }
  }
  strich(c, breite, INK);
}
function einschlag(c, k) {
  risse(c, 11, 50, 7, k, rng(3));
  bei(c, 24, 0, 0.1, mix(0.45, 1, back(k)), () => stern(c, 0, 0, 58, 104, 11, -Math.PI / 2, [[1, "#fff", INK], [0.68, "#ffe45c", null], [0.48, "#fff", null]]));
}
/** Aufgerissenes Loch mit Bruchkante, die Birnen leuchten */
function loch(c) {
  const zufall = rng(5), kante = Array.from({ length: 30 }, (_, i) => [(i + zufall(-0.25, 0.25)) / 30 * TAU, LOCH + (i % 2 ? zufall(2, 7) : zufall(-9, -4))]);
  const zacken = d => poly(kante.map(([w, r]) => imKreis(w, r + d)));
  risse(c, 8, LOCH, 6, 1, zufall);
  shape(c, zacken(5), BRUCH, INK, L * 2); shape(c, zacken(5), BRUCH, null); shape(c, zacken(-3), NACHT, INK, 4);
  birnen(c, 10, () => "#ffd93b"); birnen(c, 5, () => "#fff", null);
}
/** e: Sekunden seit dem Durchbruch, in denen das Loch aufspringt; beule 0..1 davor */
function zielscheibe(c, e, beule) {
  if (beule > 0) { ringe(c, beule); einschlag(c, beule); return; }
  const ebene = (name, malen) => blit(c, layer("kanone-scheibe-" + name, -R - 16, -R - 16, R + 22, R + 20, malen));
  ebene("ganz", q => ringe(q, 0));
  if (e >= 0) bei(c, 0, 0, 0, mix(0.6, 1, back(e / 0.13)), () => ebene("loch", loch));
}
/** Holzbeine: knicken ein und fliegen nach beiden Seiten weg */
function beine(c, s) {
  const e = s.t - BEINE_WEG, knick = smooth(e / 0.06), weg = clamp((e - 0.03) / 0.26, 0, 1), g = 1 - smooth((weg - 0.55) / 0.45); if (g < 0.3) return;
  for (const f of [-1, 1]) bei(c, f * (74 + 190 * eo(weg)), -64 - 80 * Math.sin(weg * 2.6), f * weg * 5, g, () => {
    const huefte = [-f * 62, mix(-86, -20, knick)], knie = [f * (4 + 46 * knick), 4 + 14 * knick], fuss = [f * 34, 60 + 4 * knick];
    rohr(c, q => { q.moveTo(...huefte); q.lineTo(...knie); q.lineTo(...fuss); }, 17, HOLZ);
    c.beginPath(); c.moveTo(huefte[0], huefte[1] - 3); c.lineTo(knie[0], knie[1] - 4); strich(c, 4, HOLZ_HELL);
  });
}
function scheibe(c, s, a) {
  const t = s.t, da = clamp((t - 0.04) / 0.2, 0, 1), auf = back(da); if (auf < 0.03) return;
  const e = t - DURCHBRUCH, p = lage(s), hops = -44 * Math.sin(da * Math.PI), druck = 1 + 0.14 * abklingen(t - 0.24, 26, 11);
  const beule = e < 0 ? smooth((t - PRALL + 0.01) / 0.05) : 0;
  const sx = auf * druck * (1 - 0.16 * beule), sy = auf * (2 - druck) * (1 + 0.04 * beule), y = p.y * auf + hops;
  c.translate(s.X * (1 - s.klein), 0); c.scale(s.klein, s.klein);
  glanz(c, s); konfetti(c, s, a, e);
  bei(c, s.X, hops, p.kipp, auf * druck, () => beine(c, s), auf * (2 - druck));
  bei(c, p.x, y, p.kipp + p.rollt, sx, () => zielscheibe(c, e, beule), sy);
  // Er kippt beim Rollen nur so weit mit, dass der Ball nicht am Boden schleift
  if (e >= 0) bei(c, p.x, y, p.kipp + 1.15 * (1 - Math.exp(-p.rollt * 0.9)), sx, () => imLoch(c, s, e), sy);
  puff(c, s.X, 130, t - 0.2); puff(c, s.X, 150, e - 0.02); puff(c, s.X, 130, t - BEINE_WEG - 0.03);
}

// ---------- Flug vor den Spielern ----------
/** Beim Abschuss lang gestreckt; beim Aufprall steckt die Faust in der Mitte der Scheibe, die Beine schlagen hoch */
function flugDesSchuetzen(c, s) {
  if (s.t <= KNALL || s.t >= DURCHBRUCH) return;
  const q = Math.min(1, (s.t - KNALL) / (PRALL - KNALL)), druck = smooth((s.t - PRALL) / 0.05), schub = 1 - smooth(q / 0.7), p = lage(s), [x0, y0] = flugbahn(s, q);
  const x = x0 + (p.x - s.X) * s.klein + 12 * druck, y = y0 + (p.y - ZY) * s.klein, g = (56 + 6 * Math.sin(q * Math.PI)) / 50 * s.klein ** 2;
  shape(c, ell(x - 160, 0, 110, 10), BODEN, null);
  bei(c, x, y, mix(mix(-0.2, 0.08, q), 0.2, druck), g * (1 + 0.16 * schub - 0.1 * druck), () => {
    c.translate(-FAUST[0], -FAUST[1]);
    if (schub > 0.3) for (const [u, v] of [[-150, -84], [-236, 4], [-226, 92]]) rohr(c, k => { k.moveTo(u, v); k.lineTo(u - 110 * schub, v); }, 7, "#fff");
    flieger(c, s, druck > 0.3 ? "angry" : "happy");
  }, g * (1 - 0.1 * schub + 0.05 * druck));
}
/** Der Ball fliegt hinterher, bis er in den Händen landet (dort zeichnet ihn imLoch) */
function flugDesBalls(c, s) {
  const q = (s.t - BALL_LOS) / (GEFANGEN - BALL_LOS); if (q <= 0 || q >= 1) return;
  const weg = k => vonMuendung(s.X, (ZY + BALL_Y) * s.klein, 48, Math.max(0, k)), [x, y] = weg(q), r = BALL_R * mix(1, s.klein, q);
  const schweif = [0, 1, 2, 3, 4].map(i => [...weg(q - 0.075 * i), 26 - i * 6.4]);
  shape(c, poly([...schweif.map(([u, v, w]) => [u, v - w]), ...schweif.reverse().map(([u, v, w]) => [u, v + w])]), "#fff", INK, L);
  shape(c, ell(x, y, r + 7), "#fff", null); drawBall(c, s.skin, x, y, r, s.t * 12);
}

// ---------- Mitspieler ----------
/** Große Augen, die dem Flug von der Kanone zur Scheibe folgen; schuss: Richtung im Bild */
const nachschauen = (p, r, t, schuss) => (t > 0.48 && t < 0.88 ? c => staunen(c, p.x, p.y, r, p.dir, mix(-1, 1, smooth((t - 0.5) / 0.36)) * schuss) : null);
/** Rote Nase und Hütchen, vom Konfetti angeweht; kurz vor Schluss hüpft beides davon und verpufft */
function clown(c, p, r, t) {
  const e = t - HUT_AN, zu = t - HUT_AB; if (e <= 0) return;
  const ab = clamp(zu / 0.13, 0, 1), g = 1 - smooth((ab - 0.6) / 0.4), hx = p.x - p.dir * r * 0.7 * ab, hy = p.y - r * (0.84 + 1.1 * eo(ab));
  c.lineJoin = "round";
  if (zu > 0) wolke(c, hx, hy - r * 0.6, r * 0.95 * auftritt(zu - 0.07, 0.05, 0.06, 0.05));
  if (g < 0.05) return;
  bei(c, p.x + p.dir * r * (0.14 + 1.1 * ab), p.y + r * (0.15 - 2.2 * ab * (1 - ab)), 0, r / 60 * back(e / 0.16) * g, () => {
    shape(c, ell(0, 0, 11.5), ROT, INK, 4); shape(c, ell(-4, -4, 3), "#fff", null);
  });
  bei(c, hx, hy - 70 * (1 - eo(e / 0.16)), p.dir * (0.2 - 1.3 * ab) + 0.25 * abklingen(e - 0.14, 20, 6), r / 50 * g, () => blit(c, layer("kanone-hut", -32, -78, 32, 4, q => {
    const hut = poly([[-28, 0], [0, -61], [28, 0]]); shape(q, hut, "#7b4be0", null);
    inside(q, hut, () => { for (const y of [12, 37]) { q.beginPath(); q.moveTo(-36, 7 - y); q.lineTo(36, -8 - y); strich(q, 10, COL.gold); } });
    shape(q, hut, null, INK, 4); shape(q, ell(0, -61, 11), "#fff", INK, 4);
  })));
}
function gegner(p, r, k, e, s) {
  const d = ducken(s.t);
  return { mood: s.t > KNALL ? "sad" : undefined, sc: 1 - 0.2 * d, rot: -p.dir * 0.22 * d, face: nachschauen(p, r, s.t, s.dir), front: c => { c.globalAlpha *= s.deck; clown(c, p, r, s.t); } };
}
function torschuetze(p, r, k, e, s) {
  return { mood: "happy", feet: true, sc: 1 - 0.2 * ducken(s.t), dy: -26 * Math.abs(Math.sin(clamp((s.t - 0.86) / 0.6, 0, 1) * TAU)), face: nachschauen(p, r, s.t, s.dir) };
}

export default {
  vorschau: [0, 1320],
  dur: ENDE, still: STANDBILD, hoch: 374, ball: true, react: { opp: gegner, me: torschuetze },
  start(s, a) { a.shake(8); },
  back(c, s, a) {
    if (!s.X) aufstellen(c, s);
    for (const [zeit, k] of [[KNALL, 30], [KNALL + 0.24, 8], [PRALL, 12], [DURCHBRUCH, 26], [BEINE_WEG + 0.05, 8]]) einmal(s, "ruck" + zeit, zeit, () => a.shake(k));
    const t = s.t, m = standort(t);
    feld(c, s, () => {
      muendungsfeuer(c, MX + m.x - KX + 46, MY + m.y - 14, t - KNALL); kanone(c, s); rauch(c, s);
      puff(c, KX, 130, t - 0.16); puff(c, KX - 50, 150, t - KNALL - 0.2); puff(c, KX + 60, 110, t - KANONE_WEG);
      scheibe(c, s, a);
    });
  },
  front(c, s) { feld(c, s, () => { flugDesSchuetzen(c, s); flugDesBalls(c, s); }); },
};
