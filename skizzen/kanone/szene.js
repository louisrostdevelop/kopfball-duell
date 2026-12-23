// Kanone „Ins Schwarze“: Die Zirkuskanone rollt aus dem Tor und schießt den Torschützen quer übers Feld mitten in die
// Zielscheibe. Der Ball kommt mit einem Hickser hinterher und plumpst ihm auf den Helm, dann rollt alles davon.
import { COL, ENDE, INK, L, TAU, at, aus, back, blit, box, clamp, drawBall, drawHead, einmal, ell, eo, feld, frei, inside, layer, mix, poly, rng, rohr, shade, shape, smooth, star, staub, strich } from "../kit.js";

const ROT = "#e8303f", CREME = "#fff4dc", HOLZ = "#b8763a", DUNKEL = "#1a1230";
// Zeiten: Knall, Hickser (Ball), Treffer, Ball auf dem Helm, Beine knicken, Scheibe rollt los
const KNALL = 0.47, HICKS = 0.69, TREFFER = 0.85, PLUMPS = 1.06, KNICK = 1.22, ROLLT = 1.29;
// Kanone: Achse, Neigung, Größe, Ort der Mündung; Scheibe: Radius, Höhe der Mitte; Kopf darin
const KX = 122, KY = -104, NEIGUNG = -0.43, KG = 0.88, MX = KX + Math.cos(NEIGUNG) * 250 * KG, MY = KY + Math.sin(NEIGUNG) * 250 * KG;
const R = 140, ZY = -170, KOPF = 62;

/** Kurve über das Feld: k 0..1 von der Mündung nach (x, y), in der Mitte um h angehoben */
const bogen = (x, y, h, k) => [mix(MX, x, k), mix(MY, y, k) - Math.sin(k * Math.PI) * h];
/** Flug des Schützen: raus wie der Blitz, oben schwebt er kurz, dann saust er ins Ziel */
const flug = (s, q) => bogen(s.X, ZY, 42, q + 0.05 * Math.sin(q * TAU));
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
const hand = (c, x, y, r) => shape(c, ell(x, y, r), "#fff", INK, 4);
/** Fliegender Artist, Kopf im Ursprung, Flugrichtung +x; r = Kopfradius */
function flieger(c, s, r) {
  const t = s.t, w = q => Math.sin(q * 7 - t * 34) * 20 * q;
  c.save(); c.scale(r / 50, r / 50);
  // Umhang: Welle läuft nach hinten durch
  const oben = [], unten = []; for (let i = 0; i <= 8; i++) { const q = i / 8; oben.push([-14 - q * 176, -30 - Math.sin(q * 2.4) * 22 + w(q)]); unten.unshift([-14 - q * (160 + 14 * Math.sin(t * 30)), 12 + q * 6 + w(q + 0.12)]); }
  shape(c, poly([...oben, [-164, -14 + w(1)], ...unten]), s.col, INK, L);
  c.beginPath(); for (const [o, a] of [[-26, 0.2], [-12, 0.35]]) for (let i = 0; i <= 5; i++) { const q = mix(a, 0.92, i / 5); c[i ? "lineTo" : "moveTo"](-14 - q * 170, o + w(q)); } strich(c, 6, CREME);
  // Beine strampeln, Rumpf mit goldenem Gürtel
  const b = Math.sin(t * 36) * 7;
  rohr(c, q => { q.moveTo(-82, 16); q.lineTo(-138, 18 + b); q.moveTo(-82, 28); q.lineTo(-130, 44 - b); }, 18, "#fff");
  for (const [x, y] of [[-146, 15 + b], [-138, 46 - b]]) shape(c, ell(x, y, 18, 13, 0.2), COL.gold, INK, 4);
  shape(c, ell(-54, 18, 46, 28, 0.08), s.col, INK, L);
  c.beginPath(); c.moveTo(-78, -4); c.quadraticCurveTo(-86, 18, -80, 40); strich(c, 15, INK); strich(c, 8, COL.gold);
  rohr(c, q => { q.moveTo(-26, 36); q.lineTo(70, 40); }, 16, s.col); hand(c, 84, 40, 17);
  c.restore(); helmkopf(c, s, 0, 0, r);
}
/** Kanonenrohr liegend, Drehpunkt 0,0, Mündung bei x = 250: hinten die Öffnung, davor der Mantel */
function oeffnung(c) { shape(c, ell(250, 0, 25, 84), DUNKEL, INK, L + 1); shape(c, ell(246, 0, 15, 66), "#3a2350", null); }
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
/** Lunte über dem Rohr, k: 0 ganz, 1 abgebrannt; die Glut läuft zum Rohr */
function lunte(c, k, t) {
  if (k >= 1) return;
  const ort = q => [(1 - q) ** 2 * -84 + 2 * q * (1 - q) * -40 + q * q * 136, (1 - q) ** 2 * -84 + 2 * q * (1 - q) * -236 + q * q * -142], e = 1 - k, [x, y] = ort(e), g = 1 + 0.12 * Math.sin(t * 16);
  rohr(c, q => { q.moveTo(...ort(0)); for (let i = 1; i <= 8; i++) q.lineTo(...ort(e * i / 8)); }, 9, CREME);
  shape(c, star(x, y, 19 * g, 46 * g, 8, t * 5), COL.gold, INK, 5); shape(c, star(x, y, 10 * g, 25 * g, 8, t * 5), "#fff", null);
}
/** Gezeichneter Rauchballen, r = halbe Breite */
function wolke(c, x, y, r, farbe = "#ffffff") {
  if (r < 3) return;
  at(c, x, y, 0, r / 100, () => blit(c, layer("knz-wolke" + farbe, -115, -100, 115, 95, q => {
    const ballen = (d, dx, dy) => { q.beginPath(); for (const [a, b, e] of [[0, 0, 62], [-55, 12, 42], [55, 10, 45], [-25, -42, 42], [30, -38, 46], [5, 40, 40]]) { q.moveTo(a + dx + e + d, b + dy); q.arc(a + dx, b + dy, e + d, 0, TAU); } };
    for (const [d, dx, dy, f] of [[7, 0, 0, INK], [0, 0, 0, shade(farbe, -0.16)], [-7, -4, -8, farbe]]) { ballen(d, dx, dy); q.fillStyle = f; q.fill(); }
  }, 0.7)));
}
/** Knallstern: springt auf und verschwindet; e = Sekunden seit dem Knall */
function knall(c, x, y, r, e, dreh) {
  if (e < 0 || e > 0.26) return;
  const g = Math.min(1, 0.5 + e / 0.08) * (1 - clamp((e - 0.12) / 0.14, 0, 1) ** 2); if (g < 0.04) return;
  [[1, "#ff7a1f", INK], [0.72, COL.gold, null], [0.42, "#fff", null]].forEach(([q, f, l]) => shape(c, star(x, y, r * 0.55 * g * q, r * g * q, 11, dreh), f, l, 8));
}
/** Konfetti und Splitter der Scheibe auf festen Wurfbahnen, je Farbe ein Pfad */
function konfetti(c, s, a, e) {
  const g = clamp((0.7 - e) / 0.14, 0, 1); if (e <= 0 || g < 0.03) return;
  const r = rng(9), farben = [COL.gold, "#fff", s.col, "#ff6fb5", "#7ee08a", CREME, ROT], pfade = farben.map(() => []), rand = [], e2 = (1 - Math.exp(-e * 3)) / 3;
  for (let i = 0; i < a.n(72); i++) {
    const w = r(0, TAU), v = r(300, 1000), dreh = r(0, 6), holz = i % 8 === 0, k = g * r(0.9, 1.5), b = k * (holz ? 20 : 11), h = k * (holz ? 12 : 7 * (0.3 + 0.7 * Math.abs(Math.cos(dreh + e * 9))));
    const x = s.X + Math.cos(w) * (110 + v * e2 * 1.4), y = Math.min(-6, ZY + Math.sin(w) * (110 + v * e2) + 430 * e * e), cw = Math.cos(dreh + e * 7), sw = Math.sin(dreh + e * 7);
    const eck = holz ? [[-1, -1], [0.5, -0.6], [1, 0.3], [-0.3, 1]] : [[-1, -1], [1, -1], [1, 1], [-1, 1]], teil = d => poly(eck.map(([u, q]) => [x + u * (b + d) * cw - q * (h + d) * sw, y + u * (b + d) * sw + q * (h + d) * cw]));
    rand.push(teil(5 * g)); pfade[holz ? 5 + i / 8 % 2 : i % 5].push(teil(0));
  }
  // Rand als größere Fläche darunter: billiger als eine Kontur je Schnipsel
  const fuelle = (l, farbe) => { c.beginPath(); l.forEach(f => f(c)); c.fillStyle = farbe; c.fill(); };
  fuelle(rand, INK); pfade.forEach((l, i) => fuelle(l, farben[i]));
}

// ---------- Zielscheibe mit dem Schützen ----------
/** Lage der Scheibe: Mitte, Kippen um den Fuß, Drehung beim Rollen */
function lage(s) {
  const t = s.t, ab = smooth((t - KNICK) / 0.07), weg = 700 * clamp((t - ROLLT) / (ENDE - ROLLT), 0, 1) ** 1.55;
  const kipp = 0.27 * abklingen(t - TREFFER, 17, 5.5) + 0.07 * abklingen(t - PLUMPS, 24, 8), y = mix(ZY, -R - 8, ab);
  return { x: s.X + weg, y, kipp, rollt: weg / R, ab, oben: [s.X + weg - Math.sin(kipp) * y, y * Math.cos(kipp)] };
}
function zielscheibe(c) {
  blit(c, layer("knz-ziel", -R - 16, -R - 16, R + 22, R + 20, q => {
    shape(q, ell(8, 6, R + 5), "#8a4f24", INK, L + 2);
    [[1, ROT], [0.77, CREME], [0.57, ROT], [0.37, CREME], [0.18, COL.gold]].forEach(([k, f]) => shape(q, ell(0, 0, R * k), f, INK, L));
    q.beginPath(); q.arc(0, 0, R * 0.67, 0.2, 1.7); q.moveTo(R * 0.47 * Math.cos(0.2), R * 0.47 * Math.sin(0.2)); q.arc(0, 0, R * 0.47, 0.2, 1.7); strich(q, 11, "rgba(60,0,40,.16)");
    for (let i = 0; i < 16; i++) { const w = (i + 0.5) / 16 * TAU; shape(q, ell(Math.cos(w) * R * 0.885, Math.sin(w) * R * 0.885, 7.5), i % 2 ? "#fff" : COL.gold, INK, 4); }
  }));
}
/** Aufgerissenes Loch mit Rissen bis zum Rand, darin die Schultern des Schützen */
function loch(c, s) {
  blit(c, layer("knz-loch" + s.col, -R - 5, -R - 5, R + 5, R + 5, q => {
    const r = rng(5);
    q.beginPath();
    for (let i = 0; i < 11; i++) {
      let w = i / 11 * TAU + r(0, 0.4); q.moveTo(0, 0);
      for (let k = 1; k <= 4; k++) { w += r(-0.16, 0.16); const d = mix(60, R * (i % 3 ? 0.8 : 0.98), k / 4); q.lineTo(Math.cos(w) * d, Math.sin(w) * d); }
    }
    strich(q, 8, INK);
    shape(q, poly(Array.from({ length: 26 }, (_, i) => { const w = i / 26 * TAU, d = i % 2 ? 64 : r(80, 98); return [Math.cos(w) * d, Math.sin(w) * d]; })), "#fff", INK, L + 1);
    shape(q, ell(0, 0, 67), DUNKEL, null); inside(q, ell(0, 0, 67), () => shape(q, ell(0, 72, 58, 40), s.col, INK, L)); shape(q, ell(0, 0, 67), null, INK, 4);
  }));
}
/** Der Schütze steckt: erst platt an die Scheibe geklatscht, dann jubelt er, bis ihm der Ball auf den Helm plumpst */
function treffer(c, s, e) {
  const g = mix(0.6, 1, back(e / 0.13)), t = s.t, jubel = smooth((e - 0.06) / 0.08), platt = Math.exp(-e * 13) * Math.cos(e * 24), stups = Math.max(0, abklingen(t - PLUMPS, 13, 5));
  at(c, 0, 0, 0, g, () => loch(c, s));
  for (const f of [-1, 1]) {
    const wink = Math.sin(t * 17 + f) * 7 * jubel, x = f * mix(116, 98, jubel) * g, y = mix(30, -86 + wink, jubel) * g;
    rohr(c, q => { q.moveTo(f * 50, 48); q.quadraticCurveTo(f * 100, 40, x, y); }, 21, s.col); hand(c, x, y, 20 + 5 * (1 - jubel));
  }
  helmkopf(c, s, 0, 6 + stups * 14, KOPF, { rot: Math.sin(t * 9) * 0.07 * jubel, mood: jubel < 0.4 ? "angry" : "happy", sx: 1 + 0.42 * platt + 0.2 * stups, sy: 1 - 0.34 * platt - 0.2 * stups, tief: 0.3 * stups });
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
const ducken = k => Math.sin(clamp((k - 0.06) / 0.2, 0, 1) * Math.PI);
/** Rote Nase und Hütchen, vom Konfetti angeweht */
function clown(c, p, r, k) {
  const g = back(k / 0.16); if (k <= 0) return;
  c.lineJoin = "round";
  at(c, p.x + p.dir * r * 0.14, p.y + r * 0.2, 0, g, () => { shape(c, ell(0, 0, r * 0.23), ROT, INK, 4); shape(c, ell(-r * 0.08, -r * 0.09, r * 0.06), "#fff", null); });
  at(c, p.x, p.y - r * 0.84 - 70 * (1 - eo(k / 0.16)), p.dir * 0.2 + 0.25 * abklingen(k - 0.14, 20, 6), 1, () => {
    const hut = poly([[-r * 0.46, 0], [0, -r * 1.02], [r * 0.46, 0]]); shape(c, hut, "#7b4be0", null);
    inside(c, hut, () => { c.beginPath(); for (const y of [0.2, 0.62]) { c.moveTo(-r * 0.6, -r * (y - 0.12)); c.lineTo(r * 0.6, -r * (y + 0.14)); } strich(c, r * 0.17, COL.gold); });
    shape(c, hut, null, INK, 4); shape(c, ell(0, -r * 1.02, r * 0.18), "#fff", INK, 4);
  });
}

// ---------- Kanone, Flug, Ball ----------
/** Rollt heran, holt Luft, springt beim Knall zurück, hickst beim Ball und fährt wieder heim */
function kanone(c, s) {
  const t = s.t, e = t - KNALL, h = t - HICKS, luft = e < 0 ? smooth((t - 0.27) / 0.16) : 0, sprung = Math.sin(clamp(e / 0.24, 0, 1) * Math.PI), hick = h > 0 ? Math.exp(-h * 12) : 0;
  const x = mix(-330, KX, eo(t / 0.24)) - (e > 0 ? 64 * smooth(e / 0.12) * (1 - smooth((e - 0.4) / 0.3)) : 0) - 520 * clamp((t - 1.3) / 0.28, 0, 1) ** 1.8, y = -38 * sprung;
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
/** Rauch an der Mündung, Spur unter dem Flug, letztes Wölkchen beim Heimfahren */
function rauch(c, s) {
  const e = s.t - KNALL, h = s.t - HICKS, z = s.t - 1.27; if (e <= 0) return;
  for (let i = 8; i >= 1; i--) {
    const q = i / 11, d = e - q * (TREFFER - KNALL); if (d < 0) continue;
    const [x, y] = flug(s, q), r = 34 * Math.min(1, 0.4 + d / 0.09) * (1 - smooth((d - 0.12) / 0.42)); wolke(c, x - 50, y + 16 - d * 26 + (i % 2) * 14, r, i % 3 ? "#ffffff" : shade(s.col, 0.45));
  }
  const g = back(e / 0.13) * (1 - smooth((e - 0.26) / 0.3));
  for (const [dx, dy, r] of [[-46, 40, 58], [34, 44, 64], [-16, -30, 58], [58, -14, 48]]) wolke(c, MX - 20 + dx * (1 + e), MY + 10 + dy * (1 + e) - e * 40, r * g);
  knall(c, MX - 6, MY + 12, 150, e, 0.1);
  if (h > 0) wolke(c, MX + 12 + h * 60, MY - 10 - h * 70, 40 * back(h / 0.1) * (1 - smooth((h - 0.12) / 0.2)));
  if (z > 0) wolke(c, MX - 20 + z * 40, MY - 20 - z * 190, 44 * back(z / 0.1) * (1 - smooth((z - 0.1) / 0.18)));
}
function schuetze(c, s) {
  const q = (s.t - KNALL) / (TREFFER - KNALL); if (q <= 0 || q >= 1) return;
  const [x, y] = flug(s, q), [x2, y2] = flug(s, q + 0.02), w = Math.atan2(y2 - y, x2 - x), nah = Math.sin(q * Math.PI);
  c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(x - 50, 0, 110, 10, 0, 0, TAU); c.fill();
  at(c, x, y, w, 1, () => {
    // Tempolinien: vorn dick, hinten spitz
    if (q > 0.2) shape(c, u => { for (const [i, v] of [-30, 58, 84].entries()) { const x0 = -130 - i % 2 * 60, l = 170 + 40 * Math.sin(i * 2 + s.t * 40); u.moveTo(x0, v - 5); u.lineTo(x0 - l, v); u.lineTo(x0, v + 5); u.closePath(); } }, "#fff", null);
    flieger(c, s, 50 + 10 * q + 6 * nah);
  });
}
/** Der Ball hickst hinterher, plumpst auf den Helm und balanciert auf der rollenden Scheibe */
function ballflug(c, s) {
  const t = s.t, q = (t - HICKS) / (PLUMPS - HICKS), n = t - PLUMPS; if (q <= 0) return;
  const p = lage(s), sitz = 124; let x, y;
  if (q < 1) [x, y] = bogen(s.X, ZY - sitz, 40, q);
  else { const h = p.y - mix(sitz, R + 34, smooth((t - KNICK) / 0.12)); x = p.x - Math.sin(p.kipp) * h; y = h - 20 * Math.abs(Math.sin(n * 17)) * Math.exp(-n * 13); }
  const platt = n > 0 ? 0.3 * Math.exp(-n * 22) : 0;
  if (q < 1) {
    // Schweif: vom Ball aus spitz zulaufend
    const pt = [0, 1, 2, 3, 4].map(i => [...bogen(s.X, ZY - sitz, 40, Math.max(0, q - 0.075 * i)), 22 - i * 5.5]);
    shape(c, poly([...pt.map(([u, v, w]) => [u, v - w]), ...pt.reverse().map(([u, v, w]) => [u, v + w])]), COL.gold, INK, L);
  }
  const g = aus(s, 0.1);
  at(c, x, y, 0, g * (1 + platt), () => drawBall(c, s.skin, 0, 0, 34, t * (q < 1 ? 12 : 2) - p.rollt * 2), g * (1 - platt));
}

// ---------- Szene ----------
export default {
  dur: ENDE, still: 1.14, hoch: 366, ball: true, react: { opp: ["kanGegner", 0.4], me: ["kanSchuetze", 0.4] },
  // Uhr der Reaktionen beginnt 0,07 s vor dem Knall; Treffer bei 0,45
  reaktionen: {
    kanGegner: (p, r, k) => ({ mood: "sad", sc: 1 - 0.2 * ducken(k), rot: -p.dir * 0.22 * ducken(k), face: k > 0.08 && k < 0.5 ? c => staunen(c, p, r, k) : null, front: c => clown(c, p, r, k - 0.5) }),
    kanSchuetze: (p, r, k) => ({ mood: "happy", feet: true, sc: 1 - 0.2 * ducken(k), dy: -26 * Math.abs(Math.sin(clamp((k - 0.5) / 0.6, 0, 1) * TAU)), face: k > 0.08 && k < 0.46 ? c => staunen(c, { ...p, i: 1 - p.i }, r, k) : null }),
  },
  start(s, a) { s.X = frei(s, [775, 730, 820], 120); a.shake(8); staub(s, a, 40, 130, 10); },

  back(c, s, a) {
    const t = s.t, e = t - TREFFER, da = clamp((t - 0.04) / 0.2, 0, 1), auf = back(da) * aus(s, 0.1);
    einmal(s, "bumm", KNALL, () => { a.shake(30); staub(s, a, 110, 150, 14); });
    einmal(s, "lande", KNALL + 0.24, () => { a.shake(8); staub(s, a, 60, 130, 8); });
    einmal(s, "treff", TREFFER, () => { a.shake(24); staub(s, a, s.X, 130, 10); });
    einmal(s, "knick", KNICK + 0.05, () => { a.shake(8); staub(s, a, s.X, 150, 10); });
    const p = lage(s), druck = 1 + 0.14 * abklingen(t - 0.24, 26, 11), tief = e > 0 ? 0.16 * Math.exp(-e * 9) * Math.cos(e * 22) : 0;
    feld(c, s, () => {
      kanone(c, s); rauch(c, s); if (auf < 0.03) return;
      knall(c, s.X, ZY, 225, e, 0.3); konfetti(c, s, a, e);
      // Beine: knicken nach dem Plumps zur Seite weg
      at(c, s.X, -44 * Math.sin(da * Math.PI), p.kipp, auf * druck, () => {
        const w = 108 + 70 * p.ab, h = mix(-150, -22, p.ab);
        rohr(c, q => { for (const f of [-1, 1]) { q.moveTo(f * (12 + 60 * p.ab), h); q.lineTo(f * w, -4); } }, 17, HOLZ);
      }, auf * (2 - druck));
      at(c, p.oben[0], p.oben[1] * auf - 44 * Math.sin(da * Math.PI), p.kipp + p.rollt, auf * druck * (1 - tief), () => { zielscheibe(c); if (e >= 0) treffer(c, s, e); }, auf * (2 - druck) * (1 + tief * 0.3));
    });
  },

  front(c, s) {
    feld(c, s, () => { schuetze(c, s); ballflug(c, s); });
  },

  ton({ osc, noise }) {
    // Lunte zischt, Rohr knarzt, Knall, Pfeifen im Bogen
    noise(0.36, 0.16, "highpass", 4200, 1, 0.08, 7000); osc("sawtooth", 90, 210, 0.18, 0.1, 0.27);
    osc("sine", 120, 32, 0.45, 0.9, KNALL); noise(0.35, 0.7, "lowpass", 1600, 0.8, KNALL, 180);
    osc("sine", 900, 1500, 0.18, 0.13, KNALL + 0.03); osc("sine", 1500, 620, 0.17, 0.13, KNALL + 0.21);
    // Hickser, Einschlag mit Splittern, Tusch
    osc("sine", 260, 620, 0.08, 0.3, HICKS); noise(0.05, 0.25, "bandpass", 900, 1, HICKS, 1600);
    osc("triangle", 210, 60, 0.22, 0.6, TREFFER); noise(0.16, 0.55, "bandpass", 1700, 0.7, TREFFER, 450); for (const [i, f] of [2100, 2600, 1800].entries()) osc("triangle", f, f * 0.7, 0.04, 0.09, TREFFER + 0.04 + i * 0.04);
    [523, 659, 784].forEach((f, i) => osc("square", f, f, 0.16, 0.05, TREFFER + 0.07 + i * 0.045));
    // Plumps auf den Helm, dann kullert die Scheibe davon
    osc("sine", 760, 300, 0.12, 0.4, PLUMPS); osc("triangle", 1250, 1180, 0.16, 0.12, PLUMPS); noise(0.06, 0.3, "lowpass", 700, 1, KNICK + 0.04, 200);
    for (let i = 0; i < 5; i++) osc("sine", 170 - i * 12, 80, 0.05, 0.28 - i * 0.04, ROLLT + i * 0.055);
  },
};
