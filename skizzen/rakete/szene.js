// „Schlepptau“: Eine Rakete mit dem Torschützen im Bullauge schiebt sich aus dem Tor auf die Rampe, duckt sich, zündet und
// zischt übers Feld. Das Seil an ihrem Heck strafft sich und reißt den Gegner aus dem Rauch: Er fährt auf dem Ball Wasserski.
// Beim letzten Schub hebt es ihn waagerecht aus, der Ball springt allein zurück aufs Feld.
import { reducedMotion } from "/js/ui/render/powerup-art.js";
import { ENDE, INK, TAU, COL, L, feld, welt, frei, at, mix, eo, einmal, smooth, back, shade, shape, ell, box, poly, star, rohr, strich, inside, layer, blit, clamp, rand, rng, drawHead, drawBall } from "../kit.js";

const ZUENDUNG = 0.38, RUCK = 0.72, SCHUB = 1.24;
const VIOLETT = "#7a4be0", HECK = 262, HAKEN = [-256, 146];
const flammen = s => [VIOLETT, ...(s.i ? ["#1c9dff", "#5fe4ff", "#f0feff"] : ["#ff5a1c", "#ffb01f", "#fff6c4"])];
/** abklingendes Wackeln ab der Zeit t0 */
const nach = (t, t0, tempo, zaeh) => (t < t0 ? 0 : Math.sin((t - t0) * tempo) * Math.exp(-(t - t0) * zaeh));

// ---------- Bewegung ----------
/** Höhe der Flugbahn: über den Köpfen von der Rampe, dann in einem flachen Schwung übers Feld */
const bahnY = x => -250 + 30 * smooth((x - 320) / 340) + 16 * Math.sin((x - 300) / 105) * smooth((x - 280) / 100) * (1 - smooth((x - 480) / 200));
/** Mitte, Neigung, Größe und Schub der Rakete; sie wächst auf den Zuschauer zu */
function flug(s, a) {
  const t = s.t, los = clamp((t - ZUENDUNG - 0.03) / 0.35, 0, 1), fahrt = Math.max(0, t - 0.78) / 0.46, ab = Math.max(0, t - SCHUB), lebt = a.calm ? 0 : 1;
  const duck = smooth((t - 0.18) / 0.15) * (1 - smooth((t - ZUENDUNG) / 0.06));
  const x = mix(-330, 300, eo(t / 0.17)) - 74 * duck + 308 * los ** 1.35 - lebt * 46 * nach(t, RUCK, 15, 7) + 96 * fahrt + 76 * fahrt ** 2 + 9500 * ab ** 1.7;
  const bebt = lebt * Math.sin(t * 83) * (5 * duck + 2 * smooth((t - ZUENDUNG) / 0.1));
  const steigt = lebt * smooth((t - 0.5) / 0.14) * (1 - smooth((t - RUCK) / 0.1));   // zieht hoch, bis das Seil sie zurückreißt
  const wiegt = lebt * smooth((t - 0.9) / 0.1) * Math.sin((t - 0.9) * 13);
  const g = 0.68 + 0.27 * smooth((t - 0.42) / 0.42) + 0.05 * fahrt;
  const rot = -0.08 - 0.13 * duck - 0.07 * Math.sin(los * Math.PI) - 0.05 * clamp(fahrt, 0, 1.3) - lebt * 0.12 * nach(t, RUCK, 15, 7) + 0.035 * wiegt;
  return { x, y: bahnY(x) - 24 * steigt - 16 * fahrt + 14 * duck + 7 * wiegt + bebt, rot, g, duck, heck: x - HECK * g, schub: smooth((t - ZUENDUNG) / 0.05) };
}
/** Ort und Haltung des Gegners samt Ball: im Rauch versteckt, mit einem Ruck gestreckt heraus, dann wackelt er auf dem Ball.
    zug 1 = hängt lang gestreckt am Seil, 0 = hockt auf dem Ball */
function schlepp(s, a, p) {
  const t = s.t, raus = eo((t - RUCK) / 0.15), faehrt = Math.max(0, t - RUCK - 0.18), lebt = a.calm ? 0 : smooth(faehrt / 0.08), ab = Math.max(0, t - SCHUB);
  const satz = a.calm ? 0 : 44 * Math.sin(clamp((t - RUCK) / 0.24, 0, 1) * Math.PI), weg = smooth(ab / 0.1);
  const zug = Math.max(1 - smooth((t - RUCK - 0.06) / 0.13), weg), kippelt = lebt * Math.sin(faehrt * 15 + 0.5);
  return {
    x: mix(110, p.heck - 290, raus) + lebt * 14 * Math.sin(faehrt * 9) - 330 * ab, y: mix(230, -30, raus) - satz - lebt * 13 * Math.abs(Math.sin(faehrt * 13)) - 46 * weg,
    rot: mix(-0.15 + 0.2 * kippelt, 0.85, zug), zug, kippelt, raus,
    griff: [mix(112, 84, zug), mix(-104, -168, zug)],
  };
}
const GROSS = 1.08;
/** Seilende an der Hand, im Feld */
const griff = ({ x, y, rot, griff: [u, v] }) => ({ x: x + GROSS * (u * Math.cos(rot) - v * Math.sin(rot)), y: y + GROSS * (-84 + u * Math.sin(rot) + v * Math.cos(rot)) });
/** Verschiebung der Rauchbank: rollt bei der Zündung aus dem Tor und wird am Ende von der Rakete mitgerissen */
const bank = t => -1880 * (1 - eo((t - ZUENDUNG) / 0.34)) + 2050 * smooth((t - SCHUB - 0.02) / 0.28);

// ---------- Rauch und Feuer ----------
/** Comic-Rauch: l = [[x, y, r], …] als eine Form mit gemeinsamer Kontur; Licht oben, darunter zusammenhängende Schattenformen */
function rauch(c, l, [schatten, mitte, licht]) {
  const pfad = (dx, dy) => { c.beginPath(); for (const [x, y, r] of l) { c.moveTo(x + dx * r + r, y + dy * r); c.arc(x + dx * r, y + dy * r, r, 0, TAU); } };
  c.save(); pfad(0, 0); strich(c, 12, INK); c.fillStyle = licht; c.fill(); c.clip();
  pfad(0.1, 0.26); c.fillStyle = mitte; c.fill();
  pfad(0.24, 0.86); c.fillStyle = schatten; c.fill(); c.restore();
}
const WEISS = ["#b5aae6", "#e6e1fa", "#ffffff"], FLIEDER = ["#5b48ab", "#7d6bca", "#a394e6"];
/** Rauchspur entlang der Flugbahn: ein Schweif, der am Ende spitz ausläuft und der Rakete nacheilt */
function spur(c, s, p) {
  if (s.t < ZUENDUNG) return;
  const l = [], ende = mix(-560, 1750, clamp((s.t - SCHUB) / 0.27, 0, 1) ** 1.4);
  for (let i = 0; i < 40; i++) {
    const x = -130 + i * 46, weit = p.heck - 30 - x; if (weit < 0) break;
    const r = (22 + (34 + 15 * Math.sin(i * 2.4)) * smooth(weit / 240)) * smooth((x - ende) / 430);
    if (r > 9) l.push([x, bahnY(x + HECK * 0.9) + 14 + 17 * Math.sin(i * 1.9) * r / 50, r]);
  }
  if (l.length) rauch(c, l, FLIEDER);
}
/** Vorfreude: Wölkchen quellen aus der Düse und sinken über die Rampe, bis es knallt */
function vorrauch(c, s, p) {
  const l = [];
  for (let i = 0; i < 7; i++) { const u = (s.t - 0.13 - i * 0.04) / 0.34; if (u > 0 && u < 1) l.push([p.heck - 24 - 96 * eo(u) + 26 * Math.sin(i * 2.2), p.y + 44 + 92 * u + 14 * Math.sin(i * 3.1), (30 + 7 * Math.sin(i * 1.7)) * Math.sin(Math.PI * u ** 0.7) * (1 - smooth((s.t - 0.42) / 0.1))]); }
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
/** Zündung: gezackter Blitz am Heck, springt auf und fällt gleich wieder zusammen */
function blitz(c, s, p) {
  const k = (s.t - ZUENDUNG) / 0.2; if (k <= 0 || k >= 1) return;
  const f = flammen(s), g = back(k * 3) * (1 - smooth((k - 0.55) / 0.45));
  at(c, p.heck - 20, p.y + 10, 0.2, g, () => [[250, f[0]], [204, f[2]], [138, "#fff"]].forEach(([r, col], i) => shape(c, star(0, 0, r * 0.58, r, 11, i * 0.2), col, i ? null : INK, 8)));
}

// ---------- Rakete ----------
/** Spiegelung im Glas: eine ruhige Sichel am vorderen Rand */
const glanz = (c, x, y, r, a) => { c.beginPath(); c.arc(x, y, r, -0.75, 1); c.arc(x - r * 0.3, y - r * 0.02, r * 0.98, 0.79, -0.58, true); c.closePath(); c.fillStyle = `rgba(255,255,255,${a})`; c.fill(); };
/** Seitenansicht, Nase nach +x, Mitte 0,0, Länge 580 */
function rakete(c, s, rot) {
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
    shape(k, ell(40, 0, 68), "#3a2a86", INK, L); for (const [x, y, r] of [[-4, -36, 9], [88, -30, 7], [86, 34, 6]]) shape(k, star(x, y, r * 0.35, r, 4), "#d9c8ff", null);
  }, 1.4));
  inside(c, ell(40, 0, 66), () => at(c, 40, 14, -rot, 1, () => drawHead(c, s.ch, 0, 0, 55, { dir: 1, mood: "happy", look: 0, t: s.t })));
  glanz(c, 40, 0, 64, 0.34);
}
/** Startrampe vor dem Tor, höher als die Spieler; versinkt nach der Zündung hinter dem Rauch */
function rampe(c, t) {
  const auf = back(t / 0.16), ab = smooth((t - 0.48) / 0.16); if (ab >= 1) return;
  at(c, 0, 260 * ab, 0, 1, () => blit(c, layer("rakete-rampe", -150, -220, 250, 14, k => {
    // Gitterturm: zwei Holme, Streben, Fußplatte
    rohr(k, q => { for (const [y, h] of [[-6, 62], [-68, 60]]) { q.moveTo(-66, y); q.lineTo(62, y - h); q.moveTo(62, y); q.lineTo(-66, y - h); } }, 8, "#7485b0");
    rohr(k, q => { q.moveTo(-70, 0); q.lineTo(-62, -140); q.moveTo(66, 0); q.lineTo(58, -150); q.moveTo(-66, -68); q.lineTo(62, -68); }, 13, "#a9b7d8");
    for (const x of [-70, 66]) shape(k, box(x - 26, -8, 52, 16, 6), "#56658a", INK, L);
    const balken = poly([[-140, -146], [214, -196], [220, -164], [-140, -112]]);
    shape(k, balken, COL.gold, null);
    inside(k, balken, () => { k.fillStyle = INK; k.beginPath(); for (let x = -190; x < 250; x += 58) { k.moveTo(x, -90); k.lineTo(x + 28, -90); k.lineTo(x + 108, -220); k.lineTo(x + 80, -220); } k.fill(); });
    shape(k, balken, null, INK, L + 1);
  })), auf);
}

// ---------- Gegner am Seil ----------
/** Kopf im Glashelm, einmal gezeichnet: aufgerissene Augen, offener Mund */
const helm = s => layer("rakete-helm" + s.gegner + s.i, -90, -100, 90, 84, k => {
  shape(k, ell(0, 0, 73), "#4c3aa8", INK, L + 2);
  inside(k, ell(0, 0, 70), () => {
    k.fillStyle = "#6f5bd0"; k.beginPath(); k.arc(-16, -20, 62, 0, TAU); k.fill();
    drawHead(k, s.gegner, -4, 11, 49, { dir: 1, mood: "sad", look: 0, t: 0 });
    for (const f of [-1, 1]) { shape(k, ell(4 + f * 16, 6, 13.5, 17), "#fff", INK, 3.5); shape(k, ell(8 + f * 15, 7, 4.5), INK, null); }
    shape(k, ell(5, 39, 13, 14), "#7a1f2b", INK, 4); shape(k, ell(5, 47, 8, 5), "#ff7a8a", null);
  });
  glanz(k, 0, 0, 69, 0.4);
}, 1.5);
/** 0,0 = tiefster Punkt des Balls; Fahrtrichtung +x. Ein Fuß tänzelt auf dem Ball, das andere Bein und der hintere Arm rudern */
function wasserski(c, s, a, g) {
  const t = a.calm ? 0.3 : s.t, col = s.i ? COL.p1 : COL.p2, dk = shade(col, -0.3), hell = "#f9f9ff", fern = "#b9b3e4", z = g.zug, k = g.kippelt;
  const schuh = (x, y, rot, farbe) => at(c, x, y, rot, 1, () => { shape(c, q => { q.moveTo(-17, 7); q.quadraticCurveTo(-18, -17, 3, -14); q.quadraticCurveTo(31, -11, 30, 7); q.closePath(); }, farbe, INK, L); c.beginPath(); c.moveTo(-13, 3); c.lineTo(26, 3); strich(c, 4, "#fff"); });
  if (s.t < SCHUB) drawBall(c, s.skin, 0, -46, 46, t * 15);
  at(c, 0, -84, g.rot, 1, () => {
    // Hinterer Arm rudert nach hinten, offene Hand
    const hx = mix(-124, -96, z), hy = mix(-138 - 34 * k, -30, z);
    for (const f of [-0.7, 0, 0.7]) rohr(c, q => { const w = Math.atan2(hy + 92, hx + 84) + f; q.moveTo(hx, hy); q.lineTo(hx + 18 * Math.cos(w), hy + 18 * Math.sin(w)); }, 8, dk);
    rohr(c, q => { q.moveTo(-40, -86); q.quadraticCurveTo(-90, -78, hx, hy); }, 17, fern);
    shape(c, ell(hx, hy, 14), dk, INK, L);
    // Schal knattert im Fahrtwind
    const w = u => Math.sin(t * 21 - u * 4.2) * 27 * u;
    shape(c, q => { q.moveTo(-20, -100); q.bezierCurveTo(-70, -96 + w(0.35), -104, -66 + w(0.7), -172, -72 + w(1)); q.lineTo(-156, -55 + w(1)); q.lineTo(-176, -36 + w(1)); q.bezierCurveTo(-104, -34 + w(0.7), -70, -64 + w(0.35), -20, -74); q.closePath(); }, col, INK, L);
    c.beginPath(); c.moveTo(-140, -48 + w(0.9)); c.quadraticCurveTo(-96, -48 + w(0.65), -60, -68 + w(0.3)); strich(c, 7, dk);
    // Freies Bein strampelt nach vorn, Standbein tief in der Hocke
    const fx = mix(66, -14, z), fy = mix(-12 - 16 * k, 8, z);
    rohr(c, q => { q.moveTo(-24, -40); q.lineTo(mix(38, -20, z), mix(-52 - 8 * k, -14, z)); q.lineTo(fx, fy); }, 20, fern);
    schuh(fx + 4, fy - 1, mix(-0.45 - 0.2 * k, 1.1, z), dk);
    rohr(c, q => { q.moveTo(-28, -38); q.lineTo(mix(24, -34, z), mix(-37, -10, z)); q.lineTo(mix(-4, -46, z), mix(-8, 14, z)); }, 22, hell);
    schuh(mix(0, -44, z), mix(-3, 14, z), mix(0, 1.2, z), col);
    // Rucksack, Rumpf mit Gurt
    shape(c, box(-76, -104, 34, 56, 11), "#8f86cf", INK, L); shape(c, box(-70, -92, 14, 8, 3), COL.gold, null);
    const rumpf = q => { q.moveTo(-52, -106); q.quadraticCurveTo(-62, -62, -52, -36); q.quadraticCurveTo(-34, -14, -10, -28); q.quadraticCurveTo(10, -62, 2, -106); q.closePath(); };
    shape(c, rumpf, hell, null);
    inside(c, rumpf, () => { c.fillStyle = "#c9c5ec"; c.beginPath(); c.moveTo(-70, -96); c.quadraticCurveTo(-40, -40, 20, -50); c.lineTo(20, 0); c.lineTo(-70, 0); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-70, -62); c.lineTo(20, -66); c.lineTo(20, -51); c.lineTo(-70, -46); c.fill(); });
    shape(c, rumpf, null, INK, L + 1);
    at(c, mix(-24, -14, z), -160, 0.1 - g.rot * 0.45, 0.88, () => blit(c, helm(s)));
    // Vorderer Arm am Griff
    const [gx, gy] = g.griff;
    rohr(c, q => { q.moveTo(gx, gy - 27); q.lineTo(gx, gy + 27); }, 11, COL.gold);
    rohr(c, q => { q.moveTo(-14, -84); q.quadraticCurveTo(mix(34, 48, z), mix(-78, -96, z), gx - 12, gy + 2); }, 19, hell);
    shape(c, ell(gx - 1, gy, 16), col, INK, L); c.beginPath(); c.moveTo(gx - 3, gy - 5); c.lineTo(gx + 9, gy - 5); c.moveTo(gx - 3, gy + 5); c.lineTo(gx + 9, gy + 5); strich(c, 4, dk);
  });
}
/** Gischt: Der Ball pflügt den Rauch und wirft hinter sich eine kleine Heckwelle auf */
function gischt(c, a, t, g) {
  const k = smooth((g.raus - 0.9) / 0.1) * (1 - smooth((t - SCHUB) / 0.08)); if (k <= 0) return;
  const w = i => (a.calm ? 0 : Math.sin(t * 19 - i * 1.3));
  rauch(c, [[4, 14, 24], [-34, -2, 31], [-76, -22, 28], [-112, -46, 20], [-136, -70, 11], [40, 22, 17]].map(([x, y, r], i) => [g.x + x, -8 + (y + 7 * w(i)) * k, r * k * (1 + 0.12 * w(i + 2))]), WEISS);
}
/** Der verlorene Ball hüpft nach dem letzten Schub allein weiter und rollt aus */
function ballAllein(c, s, a) {
  const u = s.t - SCHUB; if (u < 0) return;
  if (!s.absprung) { const g = schlepp({ ...s, t: SCHUB }, a, flug({ ...s, t: SCHUB }, a)); s.absprung = { ...g, weite: frei(s, [260, 180, 340, 100, 420].map(d => g.x + d), 50) - g.x }; }   // rollt in eine Lücke zwischen den Spielern
  const g = s.absprung;
  const h = -g.y * Math.max(0, 1 - (u / 0.1) ** 2) + (u > 0.1 ? 90 * Math.abs(Math.sin((u - 0.1) * 15)) * Math.exp(-(u - 0.1) * 5) : 0);
  at(c, g.x + g.weite * eo(u / 0.5), -h, 0, GROSS, () => drawBall(c, s.skin, 0, -46, 46, SCHUB * 15 + 9 * eo(u / 0.5)));
}
/** Seil vom Haken zum Griff: hängt erst durch, strafft sich und schwingt nach dem Ruck */
function seil(c, a, t, von, bis) {
  const lose = 1 - smooth((t - 0.6) / (RUCK - 0.6)), mx = (von.x + bis.x) / 2, my = (von.y + bis.y) / 2 + 90 * lose + 10 + (a.calm ? 0 : 26 * nach(t, RUCK - 0.06, 70, 9));
  const linie = q => { q.moveTo(von.x, von.y); q.quadraticCurveTo(mx, my, bis.x, bis.y); };
  rohr(c, linie, 11, "#ffd98a"); c.save(); c.lineCap = "butt"; c.setLineDash([7, 15]); c.beginPath(); linie(c); strich(c, 11, "#c98a3c"); c.restore();
}

export default {
  dur: ENDE, still: 1.0, hoch: 412, ball: true, react: { opp: "rauchweg", me: "rauchweg" },
  // Die echten Köpfe verschwinden in der Rauchbank und ploppen wieder auf, wenn die Rakete den Rauch mitnimmt
  // („Weniger Bewegung“: gleich weg, wieder da beim Ausblenden)
  reaktionen: { rauchweg: (p, r, k) => ({ sc: Math.max(0.01, reducedMotion() ? +(k > 1.45) : 1 - smooth((k - 0.46) / 0.09) + back((k - 1.33) / 0.12)) }) },
  start(s, a) { a.shake(12); },
  back(c, s, a) {
    const t = s.t, p = flug(s, a), f = flammen(s), puls = a.calm ? 0 : Math.sin(t * 17);
    einmal(s, "zuend", ZUENDUNG, () => { a.shake(22); for (let i = 0; i < a.n(16); i++) a.P({ type: "star", ...welt(s, p.heck - rand(40, 160), p.y + rand(-70, 70)), vx: s.dir * rand(-200, 900), vy: rand(-520, 160), g: 700, life: rand(0.4, 0.8), size: rand(8, 15), col: i % 2 ? "#b79bff" : COL.gold, vr: rand(-8, 8), drag: 1.6 }); });
    einmal(s, "schub", SCHUB, () => { a.shake(20); s.knallX = p.heck; });
    feld(c, s, () => {
      rampe(c, t);
      // Fahrtwind: fliederfarbene Streifen dicht unter dem Rumpf
      const tempo = smooth((t - 0.52) / 0.12) * (1 - smooth((t - 1.4) / 0.1));
      if (tempo > 0) at(c, p.x, p.y, p.rot, p.g, () => { c.fillStyle = "#d9ccff"; c.beginPath(); for (const [i, y] of [114, 138].entries()) { const x = 210 - ((i * 170 + (a.calm ? 0 : t * 1500)) % 380), l = (130 + (i % 3) * 50) * tempo; c.moveTo(x, y); c.quadraticCurveTo(x - l * 0.2, y - 9, x - l, y); c.quadraticCurveTo(x - l * 0.2, y + 9, x, y); } c.fill(); });
      spur(c, s, p); vorrauch(c, s, p);
      blitz(c, s, p); ballAllein(c, s, a);
      at(c, p.x, p.y, p.rot, p.g * (1 - 0.13 * p.duck), () => {
        // Beim Ducken züngelt schon ein Flämmchen
        const feuer = Math.max(p.schub, 0.42 * p.duck);
        if (feuer > 0.05) at(c, -HECK + 2, 0, 0, feuer, () => flamme(c, 138 + 34 * puls + 90 * smooth((t - SCHUB) / 0.06), 50 + 7 * puls, a.calm ? 0 : t, f));
        rakete(c, s, p.rot);
        if (feuer > 0.05) { shape(c, ell(-HECK + 3, 0, 9, 54), f[2], INK, 4); shape(c, ell(-HECK + 2, 0, 5, 30), f[3], null); }
      }, p.g * (1 + 0.1 * p.duck));
    });
  },
  front(c, s, a) {
    const t = s.t, p = flug(s, a), g = schlepp(s, a, p), v = bank(t);
    feld(c, s, () => {
      if (t > ZUENDUNG + 0.06) {
        const w = Math.cos(p.rot) * p.g, q = Math.sin(p.rot) * p.g;
        const h = griff(g), hand = smooth(g.raus * 2.5), zerrt = a.calm ? 0 : smooth((t - 0.6) / 0.1) * 9 * Math.sin(t * 60);   // vor dem Ruck steckt das Seilende im Rauch und zerrt
        seil(c, a, t, { x: p.x + HAKEN[0] * w - HAKEN[1] * q, y: p.y + HAKEN[0] * q + HAKEN[1] * w }, { x: mix(150 + zerrt, h.x, hand), y: mix(6, h.y, hand) });
      }
      if (g.raus > 0) { at(c, g.x, g.y, 0, GROSS, () => wasserski(c, s, a, g)); gischt(c, a, t, g); }
      // Der Rauch beult sich aus, wo das Seil zerrt, und spritzt beim Ruck auseinander
      const beule = smooth((t - 0.6) / 0.12), u = clamp((t - RUCK) / 0.22, 0, 1);
      if (beule > 0 && u < 1) rauch(c, [[-150, 20, 30], [-104, 74, 40], [-54, 60, 46], [4, 40, 54], [66, 74, 44], [116, 84, 36], [158, 34, 26]].map(([x, h, r]) => [140 + x * (0.55 + 0.7 * eo(u)), 60 - 46 * beule * (1 - u) - (h + 60) * Math.sin(u * Math.PI) * 1.2, r * beule]), WEISS);
      // Rauchbank vor den Spielern: verschieden große Bäusche, beide Enden laufen klein aus
      if (v > -1870 && v < 2000) blit(c, layer("rakete-bank", -480, -90, 1770, 170, k => {
        const l = [], z = rng(29), rand = x => clamp((x + 470) / 330, 0.3, 1) * clamp((1750 - x) / 330, 0.3, 1);
        for (let x = -440, gross = 0; x < 1720; gross ^= 1) { const e = rand(x), r = (gross ? z(56, 88) : z(34, 52)) * e; l.push([x, (gross ? z(44, 60) : 52) + 16 * (1 - e), r]); x += r * (gross ? 0.92 : 1.05); }
        for (let x = -300; x < 1590; x += 58) l.push([x, z(122, 146), z(66, 84)]);
        rauch(k, l, WEISS);
      }), v + (a.calm ? 0 : 50 * (t - 0.7)));
    });
  },
  ton({ osc, noise }) {
    // Rampe klappt heraus, zwei Warntöne
    noise(0.2, 0.3, "lowpass", 300, 1, 0, 900); for (const t of [0.1, 0.24]) osc("square", 620, 620, 0.07, 0.1, t);
    // Zündung und Flug
    osc("sine", 120, 34, 0.4, 0.8, ZUENDUNG); noise(0.95, 0.55, "lowpass", 220, 1, ZUENDUNG, 1700); osc("sawtooth", 48, 190, 0.8, 0.2, ZUENDUNG);
    // Seil strafft sich, Ruck, Gegner juchzt erschrocken und hüpft
    osc("triangle", 160, 760, 0.14, 0.24, RUCK - 0.13); osc("triangle", 420, 180, 0.12, 0.4, RUCK); osc("sine", 520, 1250, 0.16, 0.24, RUCK + 0.02); osc("sine", 1250, 700, 0.28, 0.2, RUCK + 0.18);
    for (const t of [1.0, 1.2]) osc("sine", 210, 420, 0.09, 0.28, t);
    // letzter Schub
    osc("sine", 150, 40, 0.3, 0.6, SCHUB); noise(0.34, 0.5, "bandpass", 700, 1, SCHUB, 4200);
  },
};
