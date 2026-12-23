// „Schlepptau“: Eine Rakete mit dem Torschützen im Bullauge schiebt sich aus dem Tor auf die Rampe, duckt sich, zündet und
// zischt übers Feld. Das Seil an ihrem Heck strafft sich und reißt den Gegner aus dem Rauch: Er fährt auf dem Ball Wasserski.
// Beim letzten Schub hebt es ihn waagerecht aus, der Ball springt allein zurück aufs Feld.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { ENDE, INK, TAU, COL, L, feld, welt, frei, at, mix, eo, einmal, smooth, back, shade, shape, ell, box, poly, star, rohr, strich, inside, layer, blit, clamp, rand, rng, drawHead, drawBall } from "../kit.js";

const ZUENDUNG = 0.38, RUCK = 0.66, SCHUB = 1.23, TAKT = 15.7;
const VIOLETT = "#7a4be0", HECK = 262, HAKEN = [-256, 146], SEIL = 326;
const flammen = s => [VIOLETT, ...(s.i ? ["#1c9dff", "#5fe4ff", "#f0feff"] : ["#ff5a1c", "#ffb01f", "#fff6c4"])];
/** abklingendes Wackeln ab der Zeit t0 */
const nach = (t, t0, tempo, zaeh) => (t < t0 ? 0 : Math.sin((t - t0) * tempo) * Math.exp(-(t - t0) * zaeh));

// ---------- Bewegung ----------
/** Höhe der Flugbahn: über den Köpfen von der Rampe, dann in einem flachen Schwung übers Feld */
const bahnY = x => -238 + 32 * smooth((x - 320) / 340) + 16 * Math.sin((x - 300) / 105) * smooth((x - 280) / 100) * (1 - smooth((x - 480) / 200));
/** Mitte, Neigung, Größe und Schub der Rakete; sie wächst auf den Zuschauer zu */
function flug(s, a) {
  const t = s.t, los = clamp((t - ZUENDUNG - 0.03) / 0.31, 0, 1), fahrt = Math.max(0, t - 0.78) / 0.46, ab = Math.max(0, t - SCHUB), lebt = a.calm ? 0 : 1;
  const wiegt = lebt * smooth((t - 0.86) / 0.1) * Math.sin((t - 0.9) * TAKT);   // Gezerre am Seil: Rakete und Gegner rucken gegeneinander
  const duck = smooth((t - 0.18) / 0.15) * (1 - smooth((t - ZUENDUNG) / 0.06));
  const x = mix(-330, 300, eo(t / 0.17)) - 74 * duck + 308 * los ** 1.35 - lebt * 46 * nach(t, RUCK, 15, 7) + 104 * smooth((t - 0.66) / 0.18) - 8 * fahrt + 66 * fahrt ** 2 + 20 * wiegt + 24000 * ab ** 1.7;
  const bebt = lebt * Math.sin(t * 83) * (5 * duck + 2 * smooth((t - ZUENDUNG) / 0.1));
  const steigt = lebt * smooth((t - 0.5) / 0.14) * (1 - smooth((t - RUCK) / 0.1));   // zieht hoch, bis das Seil sie zurückreißt
  const g = 0.68 + 0.27 * smooth((t - 0.42) / 0.42) + 0.05 * fahrt;
  const rot = -0.08 - 0.13 * duck - 0.07 * Math.sin(los * Math.PI) - 0.05 * clamp(fahrt, 0, 1.3) - lebt * 0.12 * nach(t, RUCK, 15, 7) - 0.05 * wiegt;
  return { x, y: bahnY(x) - 24 * steigt - 16 * fahrt + 14 * duck + 11 * wiegt + bebt, rot, g, duck, heck: x - HECK * g, schub: smooth((t - ZUENDUNG) / 0.05) };
}
/** Ort und Haltung des Gegners samt Ball: im Rauch versteckt, mit einem Ruck gestreckt heraus, dann kippelt er auf dem Ball.
    zug 1 = hängt lang gestreckt am Seil, 0 = balanciert; kippelt 1 = nach hinten gerissen, -1 = nach vorn gekippt */
function schlepp(s, a, p) {
  const t = s.t, raus = eo((t - RUCK) / 0.13), lebt = a.calm ? 0 : smooth((t - RUCK - 0.14) / 0.24), weg = smooth((t - SCHUB) / 0.08);
  const satz = a.calm ? 0 : 40 * Math.sin(clamp((t - RUCK) / 0.22, 0, 1) * Math.PI);
  const zug = Math.max(1 - smooth((t - RUCK - 0.05) / 0.12), weg), kippelt = lebt * Math.sin((t - 0.86) * TAKT);
  return {
    x: mix(110, p.heck - 300, raus) - 20 * kippelt - 300 * Math.max(0, t - SCHUB), y: mix(230, -26, raus) - satz - 14 * lebt * Math.abs(Math.sin((t - 0.86) * TAKT)) - 46 * weg,
    rot: mix(-0.13 - 0.23 * kippelt, 0.85, zug), zug, kippelt, raus, rollt: 24 * kippelt * (1 - zug),
    griff: [mix(114, 84, zug), mix(-104, -168, zug)],
  };
}
const GROSS = 1.12;
/** Seilende an der Hand, im Feld */
const griff = ({ x, y, rot, griff: [u, v] }) => ({ x: x + GROSS * (u * Math.cos(rot) - v * Math.sin(rot)), y: y + GROSS * (-84 + u * Math.sin(rot) + v * Math.cos(rot)) });
/** Verschiebung der Rauchbank: rollt bei der Zündung aus dem Tor, zieht unter der Fahrt vorbei und wird am Ende von der Rakete mitgerissen */
const bank = t => -1880 * (1 - eo((t - ZUENDUNG) / 0.34)) - 420 * clamp(t - 0.72, 0, 0.6) + 2300 * smooth((t - 1.32) / 0.22);

// ---------- Rauch und Feuer ----------
/** Comic-Rauch: l = [[x, y, r], …] als eine Form mit gemeinsamer Kontur; Licht oben, darunter zusammenhängende Schattenformen */
function rauch(c, l, [schatten, mitte, licht]) {
  const pfad = (dx, dy) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + dx * r + r, y + dy * r); c.arc(x + dx * r, y + dy * r, r, 0, TAU); } };
  c.save(); pfad(0, 0); strich(c, 12, INK); c.fillStyle = licht; c.fill(); c.clip();
  pfad(0.1, 0.26); c.fillStyle = mitte; c.fill();
  pfad(0.24, 0.86); c.fillStyle = schatten; c.fill(); c.restore();
}
const WEISS = ["#b5aae6", "#e6e1fa", "#ffffff"], FLIEDER = ["#9a87e2", "#bcadf4", "#ddd3ff"];
/** Rauchspur: quillt aus der Düse, sinkt hinter dem Gegner unter Kopfhöhe und läuft spitz aus */
function spur(c, s, p) {
  if (s.t < ZUENDUNG) return;
  const l = [], ende = mix(-560, 1750, clamp((s.t - SCHUB) / 0.18, 0, 1) ** 1.4), sinkt = smooth((s.t - 0.56) / 0.16);
  for (let i = 0; i < 28; i++) {
    const x = -130 + i * 66, weit = p.heck - 30 - x; if (weit < 0) break;
    const r = (22 + (30 + 13 * Math.sin(i * 2.4)) * smooth(weit / 240)) * smooth((x - ende) / 430);
    if (r > 9) l.push([x, bahnY(x + HECK * 0.9) + 14 + 17 * Math.sin(i * 1.9) * r / 50 + 112 * sinkt * smooth((weit + 20) / 330), r]);
  }
  if (l.length) rauch(c, l, FLIEDER);
}
/** Vorfreude: Wölkchen quellen aus der Düse und sinken über die Rampe, bis es knallt */
function vorrauch(c, s, p) {
  const l = [];
  for (let i = 0; i < 7; i++) {
    const u = (s.t - 0.13 - i * 0.04) / 0.34; if (u <= 0 || u >= 1) continue;
    const r = (30 + 7 * Math.sin(i * 1.7)) * Math.sin(Math.PI * u ** 0.7) * (1 - smooth((s.t - 0.42) / 0.1));
    if (r > 8) l.push([p.heck - 24 - 96 * eo(u) + 26 * Math.sin(i * 2.2), p.y + 44 + 92 * u + 14 * Math.sin(i * 3.1), r]);
  }
  if (l.length) rauch(c, l, WEISS);
}
/** Triebwerksflamme nach -x, Wurzel bei 0,0 */
function flamme(c, len, b, t, farben) {
  const zug = (kl, kb) => {
    const e = -len * kl, w = b * kb, u = b * 0.3 * Math.sin(t * 25) * kl;
    c.beginPath(); c.moveTo(0, -w); c.bezierCurveTo(e * 0.3, -w * 1.6, e * 0.5, -w, e * 0.86, -w * 0.95 + u); c.quadraticCurveTo(e * 0.7, -w * 0.45, e, u);
    c.quadraticCurveTo(e * 0.7, w * 0.45, e * 0.86, w * 0.95 + u); c.bezierCurveTo(e * 0.5, w, e * 0.3, w * 1.6, 0, w); c.closePath();
  };
  zug(1, 1); strich(c, 12, INK);
  [[1, 1], [0.86, 0.78], [0.64, 0.54], [0.4, 0.28]].forEach(([l, w], k) => { zug(l, w); c.fillStyle = farben[k]; c.fill(); });
}
/** Zündung: Zackenkranz in Violett hinter der Flamme, die der hellste Punkt bleibt */
function blitz(c, s, p) {
  const k = (s.t - ZUENDUNG) / 0.2; if (k <= 0 || k >= 1) return;
  const g = back(k * 3) * (1 - smooth((k - 0.55) / 0.45));
  at(c, p.heck - 34, p.y + 10, 0.2, g, () => { shape(c, star(0, 0, 112, 190, 8), VIOLETT, INK, 8); shape(c, star(0, 0, 84, 138, 8, 0.1), "#b79bff", null); });
}
/** Fahrtwind: lange Streifen entlang der Flugbahn, über und unter dem Rumpf */
function fahrtwind(c, t, p, a) {
  const k = smooth((t - 0.5) / 0.12) * (1 - smooth((t - SCHUB - 0.1) / 0.1)); if (k <= 0) return;
  c.beginPath();
  [[-186, 330, 15], [-140, 230, 11], [128, 360, 17], [166, 260, 12]].forEach(([y, l, d], i) => {
    const x = 420 - ((i * 263 + (a.calm ? 40 : t * 2100)) % 760), e = x - l * k;
    c.moveTo(x, y); c.quadraticCurveTo(x - 30, y - d, e, y); c.quadraticCurveTo(x - 30, y + d, x, y);
  });
  c.fillStyle = "#f1ecff"; c.fill();
}

// ---------- Rakete ----------
const GLAS = "#ecf7ff";
/** Kopf hinter Glas: vorgezeichnet und in den hellen Grund multipliziert, so verschwindet der weiße Aufkleberrand */
function kopf(c, ch, mood, r) {
  const l = layer(`rakete-kopf${ch}${mood}`, -r * 2, -r * 2.1, r * 2, r * 1.5, k => drawHead(k, ch, 0, 0, r, { dir: 1, mood, look: 0, t: 0 }), 1.5);
  c.save(); if (!l.draw) c.globalCompositeOperation = "multiply"; blit(c, l); c.restore();
}
/** Spiegelung im Glas: ein langer und ein kurzer Bogen am vorderen Rand, frei vom Gesicht */
const glanz = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r * 0.95, -0.95, -0.1); c.moveTo(x + r * 0.94, y + r * 0.12); c.arc(x, y, r * 0.95, 0.13, 0.3); strich(c, r * 0.1, "#fff"); };
/** Seitenansicht, Nase nach +x, Mitte 0,0, Länge 580 */
function rakete(c, s, rot, hopst) {
  const col = s.col, dk = shade(col, -0.32), hell = shade(col, 0.32);
  blit(c, layer("rakete-seite" + col, -320, -190, 320, 190, k => {
    const rumpf = q => { q.moveTo(-226, -52); q.bezierCurveTo(-140, -114, 60, -114, 160, -66); q.quadraticCurveTo(262, -26, 296, 0); q.quadraticCurveTo(262, 26, 160, 66); q.bezierCurveTo(60, 114, -140, 114, -226, 52); q.closePath(); };
    const ring = (x, b, unten) => q => { q.moveTo(x, -120); q.quadraticCurveTo(x + 26, 0, x, 120); q.lineTo(x + b, 120); q.quadraticCurveTo(x + b + 26, 0, x + b, -120); if (unten) q.closePath(); };
    // Düse
    shape(k, poly([[-220, -44], [-262, -62], [-262, 62], [-220, 44]]), "#56658a", INK, L + 1);
    k.fillStyle = "#8fa0c4"; k.fillRect(-256, -50, 30, 24); k.fillStyle = "#2f3b5c"; k.fillRect(-257, -56, 9, 112);
    // Leitwerk
    for (const f of [-1, 1]) {
      shape(k, q => { q.moveTo(-70, f * 78); q.quadraticCurveTo(-150, f * 162, -292, f * 172); q.quadraticCurveTo(-240, f * 100, -224, f * 44); q.closePath(); }, f < 0 ? col : dk, INK, L + 2);
      if (f < 0) { k.beginPath(); k.moveTo(-122, -114); k.quadraticCurveTo(-182, -149, -250, -157); strich(k, 9, hell); shape(k, star(-196, -112, 10, 23), COL.gold, INK, 4); }
    }
    // Rumpf mit Schatten, Nase und Ringen
    shape(k, rumpf, "#f7f8ff", null);
    inside(k, rumpf, () => {
      k.fillStyle = "#c5c4ea"; k.beginPath(); k.moveTo(-320, 180); k.lineTo(-320, 22); k.quadraticCurveTo(40, 78, 320, 6); k.lineTo(320, 180); k.fill();
      k.fillStyle = "#9d9bd2"; k.beginPath(); k.moveTo(-320, 180); k.lineTo(-320, 58); k.quadraticCurveTo(40, 112, 320, 30); k.lineTo(320, 180); k.fill();
      shape(k, q => { q.moveTo(152, -120); q.quadraticCurveTo(186, 0, 152, 120); q.lineTo(320, 120); q.lineTo(320, -120); q.closePath(); }, col, INK, L);
      k.beginPath(); k.moveTo(170, 120); k.lineTo(180, 26); k.quadraticCurveTo(240, 18, 320, -4); k.lineTo(320, 120); k.fillStyle = dk; k.fill();
      k.beginPath(); k.moveTo(186, -44); k.quadraticCurveTo(222, -34, 250, -18); strich(k, 10, hell);
      for (const [x, b] of [[-196, 34], [-140, 16]]) { shape(k, ring(x, b, true), col, INK, 4); inside(k, ring(x, b, true), () => { k.fillStyle = dk; k.fillRect(-320, 40, 640, 90); }); }
      k.beginPath(); k.moveTo(-92, -80); k.quadraticCurveTo(-52, -88, -30, -88); strich(k, 10, "#fff");
    });
    shape(k, rumpf, null, INK, L + 3);
    shape(k, q => { q.moveTo(-250, -10); q.lineTo(-90, -10); q.quadraticCurveTo(-64, 0, -90, 12); q.lineTo(-250, 12); q.closePath(); }, dk, INK, L);
    k.beginPath(); k.moveTo(-240, -4); k.lineTo(-96, -4); strich(k, 5, col);
    for (const [x, y] of [[-56, -48], [-56, 50], [134, -44], [134, 44]]) shape(k, ell(x, y, 6), "#8fa0c4", INK, 3);
    // Öse für das Seil
    shape(k, ell(...HAKEN, 18), COL.gold, INK, L); shape(k, ell(...HAKEN, 7), "#56658a", INK, 3);
    // Bullauge
    shape(k, ell(40, 0, 88), COL.gold, INK, L + 2); k.beginPath(); k.arc(40, 0, 78, 0.4, 2.4); strich(k, 7, "#e39b12"); k.beginPath(); k.arc(40, 0, 78, 3.5, 5); strich(k, 7, "#fff8c8");
    shape(k, ell(40, 0, 70), "#b5d3f2", INK, L); inside(k, ell(40, 0, 67), () => shape(k, ell(47, 7, 66), GLAS, null));
  }, 1.4));
  inside(c, ell(40, 0, 67), () => at(c, 37, 15 + hopst, -rot, 1, () => kopf(c, s.ch, "happy", 51)));
  glanz(c, 40, 0, 64);
}
/** Startrampe vor dem Tor, höher als die Spieler; versinkt nach der Zündung hinter dem Rauch */
function rampe(c, t) {
  const auf = back(t / 0.16), ab = smooth((t - 0.48) / 0.16); if (ab >= 1) return;
  at(c, 98, 260 * ab, 0, 1, () => blit(c, layer("rakete-rampe", -150, -220, 250, 14, k => {
    const balken = poly([[-140, -146], [214, -196], [220, -164], [-140, -112]]);
    const holme = q => { q.moveTo(-70, 0); q.lineTo(-62, -140); q.moveTo(66, 0); q.lineTo(58, -150); q.moveTo(-66, -68); q.lineTo(62, -68); };
    // Helle Außenkontur, damit sie vor Netz und Knall frei steht
    k.beginPath(); holme(k); strich(k, 34, "#fff"); k.beginPath(); balken(k); strich(k, 20, "#fff");
    // Gitterturm: zwei Holme, Streben, Fußplatte
    rohr(k, q => { for (const [y, h] of [[-6, 62], [-68, 60]]) { q.moveTo(-66, y); q.lineTo(62, y - h); q.moveTo(62, y); q.lineTo(-66, y - h); } }, 8, "#7485b0");
    rohr(k, holme, 13, "#a9b7d8");
    for (const x of [-70, 66]) shape(k, box(x - 26, -8, 52, 16, 6), "#56658a", INK, L);
    shape(k, balken, COL.gold, null);
    inside(k, balken, () => { k.fillStyle = INK; k.beginPath(); for (let x = -190; x < 250; x += 58) { k.moveTo(x, -90); k.lineTo(x + 28, -90); k.lineTo(x + 108, -220); k.lineTo(x + 80, -220); } k.fill(); });
    shape(k, balken, null, INK, L + 1);
  })), auf);
}

// ---------- Gegner am Seil ----------
/** Weißer Raumhelm mit Streifen und Ohrkappen in der Gegnerfarbe; im hellen Visier aufgerissene Augen und offener Mund */
const helm = (s, col, dk) => layer("rakete-helm" + s.gegner + s.i, -100, -104, 100, 92, k => {
  shape(k, box(-91, -16, 30, 44, 12), dk, INK, L);
  const schale = ell(0, 0, 82, 80);
  shape(k, schale, "#fff", null);
  inside(k, schale, () => {
    k.fillStyle = "#c9c5ec"; k.beginPath(); k.rect(-90, -90, 180, 180); k.arc(12, -14, 84, 0, TAU, true); k.fill("evenodd");
    k.beginPath(); k.moveTo(-26, -90); k.quadraticCurveTo(-16, -70, -14, -56); k.lineTo(14, -56); k.quadraticCurveTo(12, -70, 2, -90); k.fillStyle = col; k.fill(); strich(k, 4, INK);
  });
  shape(k, schale, null, INK, L + 2);
  const visier = ell(8, 5, 66, 63);
  shape(k, visier, GLAS, INK, L);
  inside(k, visier, () => {
    at(k, 4, 17, 0, 1, () => kopf(k, s.gegner, "sad", 46));
    for (const f of [-1, 1]) { shape(k, ell(11 + f * 16, 12, 14.5, 18), "#fff", INK, 3.5); shape(k, ell(15 + f * 15, 13, 4.8), INK, null); }
    shape(k, ell(12, 45, 13, 14), "#7a1f2b", INK, 4); shape(k, ell(12, 53, 8, 5), "#ff7a8a", null);
  });
  glanz(k, 8, 5, 60);
}, 1.5);
/** Ball unter den Füßen: rollt sichtbar vor und zurück, Schwungbögen zeigen die Drehung */
function ball(c, s, g, t) {
  drawBall(c, s.skin, g.rollt, -46, 46, t * 24);
  c.beginPath(); for (const w of [2.5, 3.3]) { c.moveTo(g.rollt + 62 * Math.cos(w), -46 + 62 * Math.sin(w)); c.arc(g.rollt, -46, 62, w, w + 0.5); } strich(c, 13, INK); strich(c, 6, "#fff");
}
/** 0,0 = tiefster Punkt des Balls; Fahrtrichtung +x. Ein Fuß tänzelt auf dem Ball, das andere Bein und der hintere Arm rudern */
function wasserski(c, s, a, g) {
  const t = a.calm ? 0.3 : s.t, col = s.i ? COL.p1 : COL.p2, dk = shade(col, -0.3), hell = "#f9f9ff", fern = "#a79ee0", z = g.zug, k = g.kippelt;
  const schuh = (x, y, rot, farbe) => at(c, x, y, rot, 1, () => { shape(c, q => { q.moveTo(-17, 7); q.quadraticCurveTo(-18, -17, 3, -14); q.quadraticCurveTo(31, -11, 30, 7); q.closePath(); }, farbe, INK, L); c.beginPath(); c.moveTo(-13, 3); c.lineTo(26, 3); strich(c, 4, "#fff"); });
  if (s.t < SCHUB) ball(c, s, g, t);
  at(c, g.rollt * 0.3, -84, g.rot, 1, () => {
    // Hinterer Arm rudert nach hinten, offene Hand
    const hx = mix(-152 + 14 * Math.abs(k), -96, z), hy = mix(-112 - 64 * k, -30, z);
    for (const f of [-0.7, 0, 0.7]) rohr(c, q => { const w = Math.atan2(hy + 92, hx + 84) + f; q.moveTo(hx, hy); q.lineTo(hx + 18 * Math.cos(w), hy + 18 * Math.sin(w)); }, 8, dk);
    rohr(c, q => { q.moveTo(-40, -86); q.quadraticCurveTo(-90, -78, hx, hy); }, 17, fern);
    shape(c, ell(hx, hy, 14), dk, INK, L);
    // Schal knattert im Fahrtwind
    const w = u => Math.sin(t * 21 - u * 4.2) * 34 * u;
    shape(c, q => { q.moveTo(-20, -100); q.bezierCurveTo(-70, -96 + w(0.35), -104, -66 + w(0.7), -172, -72 + w(1)); q.lineTo(-156, -55 + w(1)); q.lineTo(-176, -36 + w(1)); q.bezierCurveTo(-104, -34 + w(0.7), -70, -64 + w(0.35), -20, -74); q.closePath(); }, col, INK, L);
    c.beginPath(); c.moveTo(-140, -48 + w(0.9)); c.quadraticCurveTo(-96, -48 + w(0.65), -60, -68 + w(0.3)); strich(c, 7, dk);
    // Freies Bein strampelt nach vorn, Standbein tief in der Hocke
    const fx = mix(80 + 8 * k, -14, z), fy = mix(-20 - 34 * k, 8, z);
    rohr(c, q => { q.moveTo(-24, -40); q.lineTo(mix(34, -20, z), mix(-58 - 12 * k, -14, z)); q.lineTo(fx, fy); }, 20, fern);
    schuh(fx + 4, fy - 1, mix(-0.5 - 0.35 * k, 1.1, z), dk);
    rohr(c, q => { q.moveTo(-28, -38); q.lineTo(mix(24, -34, z), mix(-37, -10, z)); q.lineTo(mix(-4, -46, z), mix(-8, 14, z)); }, 22, hell);
    schuh(mix(0, -44, z), mix(-3, 14, z), mix(0, 1.2, z), col);
    // Rucksack, Rumpf mit Gurt
    shape(c, box(-76, -104, 34, 56, 11), dk, INK, L); shape(c, box(-70, -92, 14, 8, 3), COL.gold, null);
    const rumpf = q => { q.moveTo(-52, -106); q.quadraticCurveTo(-62, -62, -52, -36); q.quadraticCurveTo(-34, -14, -10, -28); q.quadraticCurveTo(10, -62, 2, -106); q.closePath(); };
    shape(c, rumpf, hell, null);
    inside(c, rumpf, () => { c.fillStyle = "#c9c5ec"; c.beginPath(); c.moveTo(-70, -96); c.quadraticCurveTo(-40, -40, 20, -50); c.lineTo(20, 0); c.lineTo(-70, 0); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-70, -62); c.lineTo(20, -66); c.lineTo(20, -51); c.lineTo(-70, -46); c.fill(); });
    shape(c, rumpf, null, INK, L + 1);
    at(c, mix(-24, -14, z), -160, 0.1 - g.rot * 0.45, 0.92, () => blit(c, helm(s, col, dk)));
    // Vorderer Arm am Griff
    const [gx, gy] = g.griff;
    rohr(c, q => { q.moveTo(gx, gy - 27); q.lineTo(gx, gy + 27); }, 11, COL.gold);
    rohr(c, q => { q.moveTo(-14, -84); q.quadraticCurveTo(mix(34, 48, z), mix(-78, -96, z), gx - 12, gy + 2); }, 19, hell);
    shape(c, ell(gx - 1, gy, 16), col, INK, L); c.beginPath(); c.moveTo(gx - 3, gy - 5); c.lineTo(gx + 9, gy - 5); c.moveTo(gx - 3, gy + 5); c.lineTo(gx + 9, gy + 5); strich(c, 4, dk);
  });
}
/** Gischt: Der Ball pflügt durch die Wolken, eine flache Heckwelle bleibt zurück, Flocken spritzen hoch */
function gischt(c, a, t, g) {
  const k = smooth((g.raus - 0.9) / 0.1) * (1 - smooth((t - SCHUB) / 0.08)); if (k <= 0) return;
  const w = i => (a.calm ? 0 : Math.sin(t * 19 - i * 1.3)), x = g.x + g.rollt;
  rauch(c, [[70, -2, 20], [36, 8, 26], [-10, 14, 28], [-62, 0, 30], [-104, -8, 23], [-138, -8, 15]].map(([u, y, r], i) => [x + u, y + 5 * w(i), r * k * (1 + 0.12 * w(i + 2))]), WEISS);
  for (const [i, [weit, hoch, r]] of [[118, 84, 15], [160, 62, 19], [190, 108, 12]].entries()) {
    const u = a.calm ? 0.5 : (t * 3.4 + i * 0.24) % 1;
    shape(c, ell(x - 40 - weit * u, 4 - hoch * 4 * u * (1 - u), r * k * (1 - 0.4 * u)), "#fff", INK, L);
  }
}
/** Der verlorene Ball hüpft nach dem letzten Schub allein weiter und rollt aus */
function ballAllein(c, s, a) {
  const u = s.t - SCHUB; if (u < 0) return;
  if (!s.absprung) { const g = schlepp({ ...s, t: SCHUB }, a, flug({ ...s, t: SCHUB }, a)); s.absprung = { ...g, weite: frei(s, [260, 180, 340, 100, 420, 0, 520].map(d => g.x + d), 85) - g.x }; }   // rollt in eine Lücke zwischen den Spielern
  const g = s.absprung;
  const h = -g.y * Math.max(0, 1 - (u / 0.1) ** 2) + (u > 0.1 ? 90 * Math.abs(Math.sin((u - 0.1) * 15)) * Math.exp(-(u - 0.1) * 5) : 0);
  at(c, g.x + g.weite * eo(u / 0.5), -h, 0, GROSS, () => drawBall(c, s.skin, 0, -46, 46, SCHUB * 24 + 9 * eo(u / 0.5)));
}
/** Seil vom Haken zum Griff: hat feste Länge, hängt also durch, sobald sich beide näher kommen, und schwingt nach dem Ruck */
function seil(c, a, t, von, bis) {
  const d = Math.hypot(von.x - bis.x, von.y - bis.y), lose = 1 - smooth((t - 0.55) / (RUCK - 0.55));
  const bauch = 90 * lose + 2 * Math.sqrt(0.375 * d * Math.max(0, SEIL - d)) + (a.calm ? 0 : 26 * nach(t, RUCK - 0.06, 70, 9));
  const linie = q => { q.moveTo(von.x, von.y); q.quadraticCurveTo((von.x + bis.x) / 2 + bauch * 0.25, (von.y + bis.y) / 2 + bauch, bis.x, bis.y); };
  rohr(c, linie, 11, "#ffd98a"); c.save(); c.lineCap = "butt"; c.setLineDash([7, 15]); c.beginPath(); linie(c); strich(c, 11, "#c98a3c"); c.restore();
}

export default {
  dur: ENDE, still: 1.0, hoch: 412, ball: true, react: { opp: "rauchweg", me: "rauchweg" },
  // Die echten Köpfe verschwinden in der Rauchbank und ploppen wieder auf, wenn die Rakete den Rauch mitnimmt
  // („Weniger Bewegung“: gleich weg, wieder da beim Ausblenden)
  reaktionen: { rauchweg: (p, r, k) => ({ sc: Math.max(0.01, reducedMotion() ? +(k > 1.45) : 1 - smooth((k - 0.46) / 0.09) + back((k - 1.41) / 0.12)) }) },
  start(s, a) { a.shake(12); },
  back(c, s, a) {
    const t = s.t, p = flug(s, a), f = flammen(s), puls = a.calm ? 0 : Math.sin(t * 17);
    einmal(s, "zuend", ZUENDUNG, () => { a.shake(22); for (let i = 0; i < a.n(10); i++) a.P({ type: "star", ...welt(s, p.heck - rand(40, 160), p.y + rand(-70, 70)), vx: s.dir * rand(-200, 900), vy: rand(-520, 160), g: 700, life: rand(0.4, 0.8), size: rand(8, 15), col: i % 2 ? "#b79bff" : COL.gold, vr: rand(-8, 8), drag: 1.6 }); });
    einmal(s, "schub", SCHUB, () => a.shake(20));
    feld(c, s, () => {
      rampe(c, t);
      at(c, p.x, p.y, p.rot, p.g, () => fahrtwind(c, t, p, a));
      spur(c, s, p); vorrauch(c, s, p);
      blitz(c, s, p); ballAllein(c, s, a);
      at(c, p.x, p.y, p.rot, p.g * (1 - 0.13 * p.duck), () => {
        // Beim Ducken züngelt schon ein Flämmchen
        const feuer = Math.max(p.schub, 0.42 * p.duck);
        if (feuer > 0.05) at(c, -HECK + 2, 0, 0, feuer, () => flamme(c, 138 + 34 * puls + 90 * smooth((t - SCHUB) / 0.06), 50 + 7 * puls, a.calm ? 0 : t, f));
        rakete(c, s, p.rot, a.calm ? 0 : 5 * Math.sin(t * 19));
        if (feuer > 0.05) { shape(c, ell(-HECK + 3, 0, 9, 54), f[2], INK, 4); shape(c, ell(-HECK + 2, 0, 5, 30), f[3], null); }
      }, p.g * (1 + 0.1 * p.duck));
    });
  },
  front(c, s, a) {
    const t = s.t, p = flug(s, a), g = schlepp(s, a, p), v = bank(t);
    feld(c, s, () => {
      if (t > ZUENDUNG + 0.06) {
        const w = Math.cos(p.rot) * p.g, q = Math.sin(p.rot) * p.g;
        const h = griff(g), hand = smooth(g.raus * 2.5), zerrt = a.calm ? 0 : smooth((t - 0.55) / 0.1) * 9 * Math.sin(t * 60);   // vor dem Ruck steckt das Seilende im Rauch und zerrt
        seil(c, a, t, { x: p.x + HAKEN[0] * w - HAKEN[1] * q, y: p.y + HAKEN[0] * q + HAKEN[1] * w }, { x: mix(150 + zerrt, h.x, hand), y: mix(6, h.y, hand) });
      }
      if (g.raus > 0) { at(c, g.x, g.y, 0, GROSS, () => wasserski(c, s, a, g)); gischt(c, a, t, g); }
      // Der Rauch beult sich aus, wo das Seil zerrt, und spritzt beim Ruck auseinander
      const beule = smooth((t - 0.55) / 0.11), u = clamp((t - RUCK) / 0.12, 0, 1);
      if (beule > 0 && u < 1) rauch(c, [[-150, 20, 30], [-104, 74, 40], [-54, 60, 46], [4, 40, 54], [66, 74, 44], [116, 84, 36], [158, 34, 26]].map(([x, h, r]) => [140 + x * (0.55 + 1.1 * eo(u)), 60 - 46 * beule * (1 - u) - (h + 60) * Math.sin(u * Math.PI) * 1.2, r * beule * (1 - 0.6 * u ** 2)]), WEISS);
      // Rauchbank vor den Spielern: verschieden große Bäusche, beide Enden laufen klein aus
      if (v > -1870 && v < 2300) blit(c, layer("rakete-bank", -480, -90, 2050, 170, k => {
        const l = [], z = rng(29), rand = x => clamp((x + 470) / 330, 0.3, 1) * clamp((2030 - x) / 330, 0.3, 1);
        for (let x = -440, gross = 0; x < 2000; gross ^= 1) { const e = rand(x), r = (gross ? z(56, 88) : z(34, 52)) * e; l.push([x, (gross ? z(42, 56) : 42) + 16 * (1 - e), r]); x += r * (gross ? 0.92 : 1.05); }
        for (let x = -300; x < 1870; x += 58) l.push([x, z(122, 146), z(66, 84)]);
        rauch(k, l, WEISS);
      }), v);
    });
  },
  ton({ osc, noise }) {
    // Rampe klappt heraus, zwei Warntöne
    noise(0.2, 0.3, "lowpass", 300, 1, 0, 900); for (const t of [0.1, 0.24]) osc("square", 620, 620, 0.07, 0.1, t);
    noise(0.24, 0.22, "bandpass", 500, 2, 0.16, 1300);   // Düse gluckst vor
    // Zündung und Flug
    osc("sine", 120, 34, 0.4, 0.8, ZUENDUNG); noise(0.95, 0.55, "lowpass", 220, 1, ZUENDUNG, 1700); osc("sawtooth", 48, 190, 0.8, 0.2, ZUENDUNG);
    // Seil strafft sich, Ruck, Gegner juchzt erschrocken und hüpft
    osc("triangle", 160, 760, 0.14, 0.24, RUCK - 0.13); osc("triangle", 420, 180, 0.12, 0.4, RUCK); osc("sine", 520, 1250, 0.16, 0.24, RUCK + 0.02); osc("sine", 1250, 700, 0.28, 0.2, RUCK + 0.18);
    for (const t of [0.96, 1.16]) osc("sine", 210, 420, 0.09, 0.28, t);
    // letzter Schub
    osc("sine", 150, 40, 0.3, 0.6, SCHUB); noise(0.34, 0.5, "bandpass", 700, 1, SCHUB, 4200);
    for (const [t, v] of [[SCHUB + 0.1, 0.3], [SCHUB + 0.3, 0.18]]) osc("sine", 240, 90, 0.08, v, t);   // der Ball hüpft allein weiter
  },
};
