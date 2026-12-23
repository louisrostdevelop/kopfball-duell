// Greifautomat: Die Kralle erwischt statt des Balls den Gegner und lässt ihn vor dem Schacht los. Sein zappelnder Schuh hat den Ball längst hineingekickt.
import * as K from "../kit.js";
import { CHARS } from "/js/content/config.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, back, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, linX, mix, poly, rng, rohr, schatten, shade, shape, smooth, star, strich } = K;
const L = 5, PINK = "#ff5fae", PINKL = "#ffa6d6", PINKD = "#cf2f86", TUE = "#27d3cf", TUED = "#0e8f9f", BIRNE = "#fff0a8", SILB = "#d9e2f2", SILBD = "#8c9bbd", BAER = "#d79a5c", BAERD = "#a96a36", BAERI = "#f0c08a", FELLD = "#c9cff0", TAFEL = 8;
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const schuh = (c, x, y, r, col, dir = 1, rot = 0) => drawWornShoe(c, undefined, x - dir * r * 0.18, y - r * 0.16, r * 0.4, dir, col, rot, 0);
// Maße des Kastens (0 = Mitte unten): Glas von y -94 bis -356, Schacht links (torseitig)
const B = 214, U = -86, O = -404, SCH = -112, SX = -160;

/** Ball mit weißem Rand wie an den Köpfen */
const ballR = (c, s, x, y, r, rot) => { shape(c, ell(x, y, r + 9), "#fff", null); shape(c, ell(x, y, r + 2.5), INK, null); drawBall(c, s.skin, x, y, r, rot, 1, null, { t: 0 }); inside(c, ell(x, y, r - 2), () => glow(c, x - r * 0.25, y - r * 0.25, r * 1.5, "255,255,255", 0.55)); shape(c, ell(x, y, r + 1), null, INK, 5); };
/** Saal verdunkeln: Ränge und Anzeigetafel treten hinter die Pointe zurück */
const saal = (c, k) => { if (k < 0.02) return; c.save(); c.globalAlpha *= k; c.fillStyle = lin(c, K.FT - 60, K.FT + 60, [[0, "rgba(12,12,48,.5)"], [1, "rgba(12,12,48,0)"]]); c.fillRect(-900, -1200, W + 1800, 1200 + K.FT + 60); shape(c, box(K.M - 175, TAFEL - 26, 350, 200, 22), "rgba(12,12,48,.8)", null); c.restore(); };

/** Offener Handschuh: Handfläche, drei Finger, Daumen, Manschette */
function handschuh(c, x, y, rot, dreh) {
  at(c, x, y, rot, 1, () => { c.scale(1, dreh);
    for (const w of [-0.5, 0, 0.5]) rohr(c, q => { q.moveTo(4, 0); q.lineTo(4 + Math.cos(w) * 23, Math.sin(w) * 25); }, 8, "#fff"); form(c, ell(0, 0, 17, 16), "#fff", null);
    rohr(c, q => { q.moveTo(-2, -10); q.lineTo(4, -23); }, 8, "#fff"); shape(c, ell(0, 0, 13, 12), "#fff", null); shape(c, box(-23, -13, 11, 26, 5), COL.gold, INK, 3.5); });
}
/** Ablauf: 0 Kasten fällt, 0,3 Kralle zielt auf den Ball, 0,5 greift daneben, 0,82 Schuh kickt den Ball in den Schacht, 0,95 Ball rollt heraus, 1,05 Kralle lässt los, 1,3 Landung beim Teddy */
const LOS = 1.03, LAND = 1.29;
function lauf(s) {
  const t = s.t, fall = clamp(t / 0.17, 0, 1) ** 2;
  const hin = smooth((t - 0.26) / 0.12), ab = smooth((t - 0.38) / 0.12) * (1 - smooth((t - 0.55) / 0.17)), fahrt = smooth((t - 0.69) / 0.18), los = back((t - LOS + 0.03) / 0.07), hat = t > 0.53 && t < LOS;
  const kx = mix(mix(mix(104, -52, hin), 26, smooth((t - 0.4) / 0.08)), -64, fahrt), ky = mix(-352, -212, ab), f = clamp((t - LOS) / (LAND - LOS), 0, 1);
  return { t, fall, kx, ky, los: clamp(los, 0, 1.15), hat, f, kick: clamp((t - 0.82) / 0.13, 0, 1), X: ort(s, 1 - s.i) + 30, S: ort(s, s.i), voll: back((t - 0.13) / 0.2), gr: 1 + 0.45 * back((t - 0.94) / 0.2), vor: 128 * smooth((t - 0.94) / 0.2), weg: aus(s, 0.18), zu: smooth((t - 0.49) / 0.05) * (1 - clamp(los, 0, 1.1)) };
}

// ---------- Plüsch ----------
const naht = (c, pfad, col = "rgba(255,255,255,.85)") => { c.save(); c.setLineDash([6, 6]); c.beginPath(); pfad(c); strich(c, 2.6, col); c.restore(); };
/** Stoffpuppe des Schützen: Knopfaugen, dicke Naht, Stoffkörper mit Flicken, Etikett. y = Unterkante */
function puppe(c, s, x, y, k, rot) {
  const col = s.col, haut = CHARS.find(q => q.id === s.ch)?.skin || "#f2c79b", r = 34;
  at(c, x, y, rot, k, () => {
    for (const f of [-1, 1]) form(c, ell(f * 17, -7, 15, 10, f * 0.2), "#fff6d8", () => fleck(c, f * 17, 0, 15, 5, "#e0c58c"), 4);
    for (const f of [-1, 1]) form(c, ell(f * 29, -31, 9, 16, -f * 0.7), col, () => fleck(c, f * 34, -22, 7, 7, haut), 4);
    form(c, q => { q.moveTo(-17, -46); q.bezierCurveTo(-32, -30, -32, -8, -16, -6); q.lineTo(16, -6); q.bezierCurveTo(32, -8, 32, -30, 17, -46); q.closePath(); }, col, () => { fleck(c, 0, -4, 34, 9, shade(col, -0.25)); }, 4);
    shape(c, box(-10, -30, 20, 18, 3), "#ffe14d", INK, 2.5); naht(c, box(-7, -27, 14, 12, 2), "rgba(60,20,50,.8)");
    drawHead(c, s.ch, 0, -68, r, { dir: 1, mood: "happy", t: 0 });
    // Knopfaugen über den gezeichneten Augen
    for (const f of [-1, 1]) { const ex = r * 0.14 + f * r * 0.29, ey = -68 + 1; shape(c, ell(ex, ey, 9), haut, null); shape(c, ell(ex, ey, 7.6), "#4a5fd0", INK, 3.2); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fleck(c, ex + a * 2.3, ey + b * 2.3, 1.35, 1.35, "#fff"); }
    // dicke Naht: läuft als Steppstich am Gesichtsrand entlang
    c.save(); c.setLineDash([10, 5]); c.lineCap = "butt"; for (const f of [-1, 1]) { c.beginPath(); c.arc(0, -68, 27, f > 0 ? -0.15 : Math.PI + 0.15, f > 0 ? 1.25 : Math.PI - 1.25, f < 0); strich(c, 3.4, "#b0522c"); } c.restore();
  });
}
/** Teddy, karamellbraun. hoch 0..1: Arme fangbereit nach oben, zu 0..1: Arme umschließen (werden dann gesondert vorn gezeichnet) */
function teddyArm(c, f, hoch) {
  const h = [f * mix(48, 60, hoch), mix(58, -30, hoch)]; rohr(c, q => { q.moveTo(f * 32, 40); q.quadraticCurveTo(f * 62, mix(46, 26, hoch), h[0], h[1]); }, 22, BAER); form(c, ell(h[0], h[1] - 2, 16, 15), BAER, () => fleck(c, h[0], h[1], 8, 7, BAERI), 4);
}
function teddy(c, x, y, k, rot, hoch, froh) {
  at(c, x, y, rot, k, () => {
    form(c, ell(0, 58, 42, 44), BAER, () => { fleck(c, 0, 96, 50, 22, BAERD); fleck(c, 0, 62, 24, 28, "#fffaf0"); });
    for (const f of [-1, 1]) form(c, ell(f * 27, 94, 21, 15), BAER, () => fleck(c, f * 27, 95, 10, 8, BAERI));
    if (hoch >= 0) for (const f of [-1, 1]) teddyArm(c, f, hoch);
    for (const f of [-1, 1]) form(c, ell(f * 34, -32, 18), BAER, () => fleck(c, f * 34, -28, 10, 10, BAERI));
    form(c, ell(0, 0, 47, 42), BAER, () => { fleck(c, 0, 38, 50, 16, BAERD); fleck(c, 26, 14, 9, 6, BAERI); fleck(c, -28, 14, 9, 6, BAERI); });
    shape(c, ell(0, 14, 20, 15), "#fffaf0", INK, 3.5); shape(c, ell(0, 5, 8, 6), "#7a3b52", INK, 2.5);
    c.beginPath(); for (const f of [-1, 1]) { if (froh) { c.moveTo(f * 20 - 8, -6); c.quadraticCurveTo(f * 20, -18, f * 20 + 8, -6); } } c.moveTo(-9, 17); c.quadraticCurveTo(0, 26, 9, 17); strich(c, 4.5, INK);
    if (!froh) for (const f of [-1, 1]) { shape(c, ell(f * 20, -9, 7, 8), INK, null); shape(c, ell(f * 20 - 2, -13, 3), "#fff", null); }
    shape(c, poly([[-2, 42], [-24, 32], [-24, 54]]), "#ff3d5e", INK, 3.5); shape(c, poly([[2, 42], [24, 32], [24, 54]]), "#ff3d5e", INK, 3.5); shape(c, ell(0, 43, 6), "#ff3d5e", INK, 3);
  });
}

// ---------- Kralle ----------
function kralle(c, x, y, zu, t, ups = 0) {
  shape(c, box(x - 34, O + 6, 68, 24, 7), PINK, INK, L); for (const f of [-1, 1]) shape(c, ell(x + f * 19, O + 8, 7), SILB, INK, 3.5);
  rohr(c, q => { q.moveTo(x, O + 32); q.lineTo(x, y - 26); }, 8, SILB); c.beginPath(); for (let v = O + 40; v < y - 28; v += 10) { c.moveTo(x - 4, v + 3); c.lineTo(x + 4, v); } strich(c, 2.5, SILBD);
  at(c, x, y, ups * Math.sin(t * 26) * 0.07, 1.22, () => {
    const fin = (f, w, dk) => at(c, f * 15, -4, f * -mix(0.95, 0.06, zu) * w, 1, () => { const p = q => { q.moveTo(0, 0); q.quadraticCurveTo(f * 44, 14, f * 33, 48); q.lineTo(f * 14, 66); }; rohr(c, p, 11, dk ? SILBD : SILB); if (!dk) { c.save(); c.translate(-f * 2, -2); c.beginPath(); p(c); strich(c, 3, "#fff"); c.restore(); } });
    fin(-1, 1); fin(1, 1);
    form(c, q => { q.moveTo(-30, 6); q.quadraticCurveTo(-30, -30, 0, -32); q.quadraticCurveTo(30, -30, 30, 6); q.closePath(); }, SILB, () => { fleck(c, 22, 0, 14, 34, SILBD); c.fillStyle = "#fff"; c.fillRect(-20, -22, 7, 24); });
    shape(c, box(-33, 0, 66, 12, 6), PINK, INK, 4);
    // Gesicht: erst zielstrebig, dann ertappt
    for (const f of [-1, 1]) { shape(c, ell(f * 11, -12, 8.5, 9.5), "#fff", INK, 3); shape(c, ell(f * 11 + (ups ? -4 : 0), ups ? -9 : -9, 4), INK, null); }
    c.beginPath(); if (ups) { c.moveTo(-20, -27); c.lineTo(-7, -31); c.moveTo(20, -27); c.lineTo(7, -31); } else { c.moveTo(-20, -28); c.lineTo(-5, -23); c.moveTo(20, -28); c.lineTo(5, -23); } strich(c, 4, INK);
    if (ups) { c.beginPath(); c.moveTo(-9, 5.5); for (let i = 1; i <= 4; i++) c.lineTo(-9 + i * 4.5, i % 2 ? 9 : 4); strich(c, 3, INK); }
  });
}

// ---------- Kasten ----------
function rueckwand(c) {
  c.fillStyle = lin(c, O, U, [[0, "#0d6f8a"], [0.5, TUED], [1, TUE]]); c.fillRect(-B, O, 2 * B, U - O);
  c.save(); c.globalAlpha *= 0.22; c.fillStyle = "#c9fff6"; for (let i = 0; i < 12; i++) { const w = i / 12 * TAU; c.beginPath(); c.moveTo(20, -180); c.lineTo(20 + Math.cos(w) * 400, -180 + Math.sin(w) * 400); c.lineTo(20 + Math.cos(w + 0.24) * 400, -180 + Math.sin(w + 0.24) * 400); c.fill(); } c.restore();
  glow(c, 20, O + 10, 190, "255,244,190", 0.6, 0.6);
  shape(c, box(-B, O + 14, 2 * B, 10, 3), SILBD, INK, 4);
}
function gehaeuse(c, s, t, klappe, a) {
  // Säulen
  for (const f of [-1, 1]) form(c, box(f * (B - 2) - 13, O - 6, 26, U - O + 14, 6), PINK, () => { c.fillStyle = PINKL; c.fillRect(f * (B - 2) - 11, O, 7, 340); c.fillStyle = PINKD; c.fillRect(f * (B - 2) + 6, O, 9, 340); });
  // Sockel
  for (const f of [-1, 1]) shape(c, box(f * (B - 40) - 26, -12, 52, 14, 4), "#3a2a56", INK, L);
  form(c, box(-B - 16, U - 4, 2 * B + 32, 84, 16), PINK, () => { c.fillStyle = PINKL; c.fillRect(-B - 16, U - 4, 2 * B + 32, 13); c.fillStyle = PINKD; c.fillRect(-B - 16, -30, 2 * B + 32, 30); }, L + 1);
  // Ausgabe: Öffnung und oben angeschlagene Klappe, die weit nach vorn aufschwingt
  form(c, box(SX - 46, -72, 92, 64, 10), "#2a0c2c", () => { if (klappe > 0.05) { c.save(); c.globalAlpha *= clamp(klappe, 0, 1); c.fillStyle = lin(c, -72, -8, [[0, "#2a0c2c"], [0.55, "#7d3a2c"], [1, "#ffcf5a"]]); c.fillRect(SX - 46, -72, 92, 64); c.restore(); } }, L);
  { const u = clamp(klappe, 0, 1.1), y1 = mix(-14, -60, u), b = mix(40, 56, u), q = z => { z.moveTo(SX - 42, -72 - 6 * u); z.lineTo(SX + 42, -72 - 6 * u); z.lineTo(SX + b, y1); z.lineTo(SX - b, y1); z.closePath(); };
    form(c, q, u > 0.5 ? "#8ff5ec" : TUE, () => { c.fillStyle = u > 0.5 ? TUE : "#8ff5ec"; if (u > 0.5) c.fillRect(SX - 60, y1 - 6, 120, 6); else c.fillRect(SX - 60, -72, 120, 9); if (u < 0.3) shape(c, poly([[SX - 15, -52], [SX + 15, -52], [SX, -28]]), "#fff", INK, 4); }, L); }
  // Schild: drei Sterne und ein Ball statt Schrift
  form(c, box(-66, -72, 252, 46, 12), "#fff6d8", () => { c.fillStyle = "#ffd98a"; c.fillRect(-66, -40, 252, 20); }, 4);
  for (const [i, x] of [-34, 60, 154].entries()) shape(c, star(x, -48, 7, 17), [PINK, COL.gold, TUE][i], INK, 3.5); shape(c, ell(13, -49, 13), "#fff", INK, 4); shape(c, star(13, -49, 4, 7), INK, null); shape(c, q => { q.moveTo(107, -36); q.bezierCurveTo(78, -56, 98, -72, 107, -56); q.bezierCurveTo(116, -72, 136, -56, 107, -36); }, "#ff3d5e", INK, 3.5);
  // Dach mit Glühbirnen
  const dach = q => { q.moveTo(-B - 20, O + 4); q.lineTo(-B - 20, O - 22); q.quadraticCurveTo(-B - 10, O - 42, -B + 40, O - 42); q.quadraticCurveTo(0, O - 74, B - 40, O - 42); q.quadraticCurveTo(B + 10, O - 42, B + 20, O - 22); q.lineTo(B + 20, O + 4); q.closePath(); };
  form(c, dach, PINK, () => { c.beginPath(); c.moveTo(-B, O - 36); c.quadraticCurveTo(0, O - 74, B, O - 36); strich(c, 16, PINKL); c.fillStyle = PINKD; c.fillRect(-B - 20, O - 6, 2 * B + 40, 12); }, L + 1);
  const n = a.calm ? 0 : Math.floor(t * 5); for (let i = 0; i < 13; i++) { const x = -B + 6 + i * (2 * B - 12) / 12, y = O - 20 - 14 * (1 - (x / B) ** 2), an = (i + n) % 2 === 0; if (an) glow(c, x, y, 26, "255,232,130", 0.85); shape(c, ell(x, y, 9), an ? BIRNE : "#ffb84a", INK, 3.5); }
  for (const f of [-1, 1]) for (let i = 0; i < 7; i++) { const y = O + 28 + i * 42, an = (i + n + 1) % 2 === 0; if (an) glow(c, f * (B - 2), y, 20, "255,232,130", 0.8); shape(c, ell(f * (B - 2), y, 7), an ? BIRNE : "#ffb84a", INK, 3); }
}
function glas(c) {
  c.save(); c.beginPath(); c.rect(-B + 12, O + 4, 2 * B - 24, U - O - 6); c.clip();
  c.fillStyle = "rgba(255,255,255,.3)"; for (const [x, b] of [[118, 44], [48, 17]]) { c.beginPath(); c.moveTo(x, O); c.lineTo(x + b, O); c.lineTo(x + b - 120, U); c.lineTo(x - 120, U); c.fill(); }
  c.beginPath(); c.moveTo(-B + 22, U - 14); c.lineTo(-B + 22, O + 44); strich(c, 4, "rgba(255,255,255,.55)"); c.restore();
}

export default {
  name: "Greifautomat", satz: "Die Kralle will den Ball und erwischt den Gegner. Kurz vor der Klappe lässt sie los.",
  momente: [0.46, 0.72, 1.17],
  szene: {
    dur: K.ENDE, still: 1.17, hoch: 530, ball: true, react: { opp: "gaWeg", me: "gaWeg" }, reaktionen: { gaWeg: () => ({ dy: -9000, feet: true }) },
    start(s, a) { a.shake(6); },
    back(c, s, a) { saal(c, smooth((s.t - 0.9) / 0.2) * aus(s, 0.18)); },
    front(c, s, a) {
      const p = lauf(s), t = p.t, col2 = [COL.p1, COL.p2][1 - s.i];
      K.einmal(s, "rums", 0.17, () => { a.shake(18); K.staub(s, a, p.X, 230, 18, "rgba(255,200,230,.75)"); });
      K.einmal(s, "plumps", LAND, () => { a.shake(12); });
      K.einmal(s, "raus", 0.95, () => { for (let i = 0; i < a.n(30); i++) { const q = K.welt(s, p.X + SX * 1.2, -50), w = K.rand(-2.9, -0.8); a.P({ type: i % 3 ? "conf" : "star", ...q, vx: Math.cos(w) * -s.dir * K.rand(100, 520) * -1, vy: Math.sin(w) * K.rand(300, 720), life: K.rand(0.4, 0.8), size: K.rand(6, 11), col: [PINKL, COL.gold, "#fff", TUE][i % 4], g: 900, vr: K.rand(-9, 9), drag: 1.4 }); } });
      feld(c, s, () => {
        c.translate(p.X + p.vor, 0); c.scale(p.gr * p.weg, p.gr * p.weg);
        const y0 = -760 * (1 - p.fall), q = t > 0.17 && t < 0.34 ? 1 - 0.07 * Math.sin((t - 0.17) / 0.17 * Math.PI) : 1, zit = Math.sin(clamp((t - LAND) / 0.2, 0, 1) * Math.PI * 4) * 4 * (t > LAND && t < LAND + 0.2 ? 1 : 0);
        const SP = -396, vx = p.S - p.X;     // Platz des Schützen
        schatten(c, 0, 250 * p.fall, 0.35, 3);
        if (p.fall < 1) { drawHead(c, s.gegner, -22, -54, 54, { dir: -1, mood: "sad", look: -1.4, t }); schuh(c, -22, 0, 54, col2, -1); if (t < 0.03) drawBall(c, s.skin, -p.X - 50, -120, 25, 0); }
        at(c, 0, y0 + zit, 0, 2 - q, () => {
          inside(c, z => z.rect(-B, O, 2 * B, U - O + 6), () => {
            rueckwand(c);
            const v = p.voll, py = 150 * (1 - v), beb = t > LAND ? Math.sin(Math.min(1, (t - LAND) / 0.2) * Math.PI) : 0;
            const trag = p.hat || p.f > 0, luft = p.f > 0 && p.f < 1, GX = -30, g0 = p.ky + 100;
            const pend = p.hat ? Math.sin((t - 0.7) * 15) * 0.2 * smooth((t - 0.68) / 0.1) - 0.5 * Math.sin(clamp((t - 0.76) / 0.16, 0, 1) * Math.PI) : 0;
            const gx = p.hat ? p.kx - pend * 40 : p.f > 0 ? mix(-64, GX, p.f) : 26, gy = p.hat ? g0 : p.f > 0 ? mix(g0, -146, p.f ** 2.7) : -132 + 90 * (1 - v);
            const kopf = () => { const sq = t > LAND ? 1 - 0.18 * Math.sin(clamp((t - LAND) / 0.16, 0, 1) * Math.PI) : 1 + (luft ? 0.05 : 0), fr = 46;
              at(c, gx, gy, pend + (p.f > 0 ? -0.42 * Math.sin(Math.min(1, p.f * 1.4) * Math.PI / 2) * (1 - smooth((p.f - 0.85) / 0.15)) : 0), 2 - sq, () => {
                drawHead(c, s.gegner, 0, 0, fr, { dir: -1, mood: t > LAND + 0.06 ? "happy" : luft ? "" : "sad", look: luft ? 1.5 : 1.2, t });
                if (luft || (p.hat && t > LOS - 0.03)) { shape(c, ell(-7, 25, 9.5, 12), "#7a1f33", INK, 3.5); c.beginPath(); for (const f of [-1, 1]) { c.moveTo(-7 + f * 8, -30); c.lineTo(-7 + f * 24, -34); } strich(c, 5, INK); }
                if (t > LAND + 0.04) { // neuer Hauptpreis: Knopfaugen wie die Puppen
                  const haut = CHARS.find(q => q.id === s.gegner)?.skin || "#8a5a3a"; for (const f of [-1, 1]) { const ex = -fr * 0.14 + f * fr * 0.29; shape(c, ell(ex, 1, 11.5, 12.5), haut, null); shape(c, ell(ex, 1, 9.5), COL.gold, INK, 3.5); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fleck(c, ex + a * 2.8, 1 + b * 2.8, 1.6, 1.6, INK); } }
                if (t < LAND) schuh(c, 0, fr + (trag ? 13 : 0), fr, col2, -1, trag ? 0.2 : 0);
                // Preisschild mit Schleife
                if (trag) at(c, 48, 22, 0.2 + pend * 2, 0.92, () => { c.beginPath(); c.moveTo(-6, -8); c.quadraticCurveTo(8, 4, 12, 16); strich(c, 3.5, INK); form(c, poly([[-4, 26], [12, 12], [28, 26], [28, 62], [-4, 62]]), "#fff6d8", null, 4); shape(c, star(12, 43, 5, 12), "#ff3d5e", null); for (const f of [-1, 1]) shape(c, z => { z.moveTo(-6, -8); z.quadraticCurveTo(-6 + f * 18, -26, -6 + f * 22, -8); z.quadraticCurveTo(-6 + f * 18, 4, -6, -8); }, "#ff3d5e", INK, 3.5); shape(c, ell(-6, -8, 5), "#ff3d5e", INK, 3); }); }, sq); };
            const ups = t > LOS - 0.02 ? 1 : 0;
            // hintere Bälle, Teddy eilt herbei und reißt die Arme hoch
            const tz = back((t - 0.78) / 0.2), th = smooth((t - 0.93) / 0.1), tx = -30, ty = mix(30, mix(-126, -214, back((t - LAND) / 0.1)), tz) - beb * 8 + py, tw = mix(0.12, 0, tz) + 0.05 * Math.sin(t * 20) * th * (p.f < 1 ? 1 : 0);
            if (p.fall >= 1) { teddy(c, tx + 8 * smooth((t - LAND) / 0.1), ty, mix(0.7, 0.8, smooth((t - LAND) / 0.1)), tw, p.f >= 1 ? -1 : th, p.f >= 1 || t < 0.5); }
            if (!p.hat) kralle(c, p.kx, p.ky, p.zu, t, ups);
            // Fallspur: kräftige Striche von der offenen Kralle bis zum Kopf
if (luft && p.f > 0.1) { c.save(); c.globalAlpha *= smooth((p.f - 0.1) / 0.15) * (1 - smooth((p.f - 0.8) / 0.2)); c.beginPath(); for (const [x, o, l] of [[-64, 6, 56], [64, 0, 56], [-84, 26, 30], [82, 22, 30]]) { const y1 = gy + o, y0 = Math.max(p.ky + 56, y1 - l); c.moveTo(gx + x * 1.06, y0); c.lineTo(gx + x, y1); } strich(c, 14, INK); strich(c, 7, "#fff"); c.restore(); }
            // die ertappte Kralle wackelt: Bögen neben den Greifern
            if (ups && p.f < 1) { c.beginPath(); for (const f of [-1, 1]) { c.moveTo(p.kx + f * 116, p.ky - 2); c.quadraticCurveTo(p.kx + f * 130, p.ky + 22, p.kx + f * 122, p.ky + 48); } strich(c, 11, INK); strich(c, 5, "#fff"); }
            if (p.fall >= 1) kopf();
            if (p.hat) kralle(c, p.kx, p.ky, p.zu, t, ups);
            // Umarmung nach der Landung
            if (p.f >= 1) { const u = back((t - LAND) / 0.1); for (const f of [-1, 1]) { const hx = GX + mix(74, 34, u) * f, hy = -112 - beb * 8; rohr(c, z => { z.moveTo(GX + f * 46, -166); z.quadraticCurveTo(GX + f * 66, -130, hx, hy); }, 19, BAER); form(c, ell(hx, hy, 15, 14), BAER, () => fleck(c, hx, hy + 1, 7, 6, BAERI), 4); } }
            // zwei ganze Stoffpuppen
            if (p.fall >= 1) at(c, 0, py, 0, 1, () => { puppe(c, s, 146, -88 - beb * 12, 1.18, 0.05); });
            // der echte Ball: liegt am Schacht, der baumelnde Schuh kickt ihn hinein
            if (t > 0.17 && p.kick < 1) drawBall(c, s.skin, mix(-70, SX, p.kick), mix(-120 + 230 * (1 - v), -66, p.kick ** 2) - Math.sin(p.kick * Math.PI) * 110, 33, 0.4 - p.kick * 8, 1);
            // Schachtwand aus Acryl
            if (p.fall >= 1) { shape(c, box(-B, U - 78, SCH + B, 90, 0), "rgba(210,255,250,.2)", null); shape(c, box(SCH - 5, U - 84, 10, 100, 4), "#c8fff8", INK, 4); }
            // Plumpswölkchen
            const w = clamp((t - LAND) / 0.18, 0, 1); if (w > 0 && w < 1) { c.save(); c.globalAlpha *= 1 - w; for (const f of [-1, 1]) for (const e of [0, 1]) shape(c, ell(GX + f * (58 + w * 34 + e * 18), -150 - e * 26 - w * 12, 15 - e * 4), "#fff", INK, 3.5); c.restore(); }
          });
          glas(c);
          gehaeuse(c, s, t, back((t - 0.92) / 0.09), a);
          // Pult mit Knüppel an der Torseite
          const kn = t < 0.95 ? Math.sin(t * 17) * 0.4 * (t > 0.24 ? 1 : 0) : 0.12;
          shape(c, poly([[-B - 12, -84], [-B - 60, -104], [-B - 60, -84], [-B - 12, -40]]), PINKD, INK, L); form(c, box(-B - 82, -126, 74, 26, 8), TUE, () => { c.fillStyle = "#8ff5ec"; c.fillRect(-B - 82, -126, 74, 9); });
          at(c, -B - 48, -126, kn, 1, () => { rohr(c, z => { z.moveTo(0, 0); z.lineTo(0, -44); }, 9, SILB); form(c, ell(0, -58, 21), "#ff3d5e", () => { fleck(c, 4, -44, 22, 9, "#c21f42"); fleck(c, -7, -66, 7, 5, "#fff", -0.5); }); });
        }, q);
        // Schütze: hüpft ans Pult, zielt mit Zunge im Mundwinkel, jubelt
        const geh = smooth((t - 0.04) / 0.18), jub = clamp((t - 0.95) / 0.5, 0, 1), sx = mix(vx, SP, geh) - 14 * smooth((t - 0.95) / 0.1), sy = -Math.sin(clamp((t - 0.04) / 0.18, 0, 1) * Math.PI) * 60 - Math.sin(jub * Math.PI) * 46, jubelt = t > 0.95, ju = back((t - 0.94) / 0.14);
        schatten(c, sx, 50, 0.3, 3);
        const arm = (S, E, H, rot, dreh) => { rohr(c, z => { z.moveTo(S[0], S[1]); z.quadraticCurveTo(E[0], E[1], H[0], H[1]); }, 18, s.col); c.beginPath(); c.moveTo(S[0], S[1] - 3); c.quadraticCurveTo(E[0], E[1] - 3, H[0], H[1]); strich(c, 6, shade(s.col, 0.35)); handschuh(c, H[0], H[1], rot, dreh); };
        if (jubelt) for (const f of [-1, 1]) arm([sx + f * 44, sy - 40], [sx + f * 92, sy - 44], [sx + f * mix(66, f < 0 ? 78 : 74, ju), sy - mix(60, 138, ju)], -Math.PI / 2 + f * 0.25, f);
        at(c, sx, sy, jubelt ? -0.08 : t > 0.24 ? Math.sin(t * 17) * 0.05 : 0, 1, () => {
          drawHead(c, s.ch, 0, -54, 54, { dir: 1, mood: jubelt ? "happy" : "", look: -0.5, t });
          if (!jubelt && t > 0.24) shape(c, ell(26, -26, 7, 11, -0.7), "#ff6b8f", INK, 3.5);
          schuh(c, 0, jubelt ? 16 : 6, 54, s.col, 1, jubelt ? 0.12 : 0);
        });
        if (!jubelt && t > 0.24) { const kx = -B - 48 + Math.sin(t * 17) * 24; arm([sx + 38, sy - 40], [sx + 80, sy - 66], [kx - 18, -168], -0.4, 1); }
        // Der Ball hüpft als Gewinn aus der Klappe auf den Rasen
        const r = clamp((t - 0.95) / 0.36, 0, 1); if (t > 0.95) {
          const bahn = u => [mix(SX, -328, u), mix(-34, 4, u) - Math.sin(u ** 0.8 * Math.PI) * 78], gr = mix(24, 42, smooth(r * 2.6)), [bx, by] = bahn(r);
          schatten(c, bx, 40, 0.38, 38);
          // Schweif: läuft aus der Klappe bis zum Ball und wird breiter
          const v0 = Math.max(0, r - 0.62), P = [], n = 12; for (let k = 0; k <= n; k++) { const u = mix(v0, r, k / n), [x, y] = bahn(u), [x2, y2] = bahn(u + 0.01), d = Math.hypot(x2 - x, y2 - y) || 1, b = gr * 0.8 * (0.3 + 0.7 * k / n); P.push([x, y, (y2 - y) / d * b, -(x2 - x) / d * b]); }
          const schweif = m => q => { P.forEach(([x, y, a, b], k) => k ? q.lineTo(x + a * m, y + b * m) : q.moveTo(x, y)); for (let k = n; k >= 0; k--) q.lineTo(P[k][0] - P[k][2] * m, P[k][1] - P[k][3] * m); q.closePath(); };
          if (r > 0.08) { c.save(); c.globalAlpha *= 1 - smooth((t - 1.26) / 0.1); const [x0] = bahn(v0), g0 = linX(c, x0, bx, [[0, "rgba(255,255,255,0)"], [0.3, "rgba(255,226,120,.75)"], [1, "rgba(255,255,255,.95)"]]); shape(c, schweif(1), g0, null); for (const m of [-0.5, 0, 0.5]) { c.beginPath(); P.slice(2, 9).forEach(([x, y, a, b], k) => k ? c.lineTo(x + a * m, y + b * m) : c.moveTo(x + a * m, y + b * m)); strich(c, 4, "#fff"); } c.restore(); }
          glow(c, bx, by, 90, "255,232,130", 0.7); ballR(c, s, bx, by, gr, -r * 6);
          const g = Math.sin(clamp((t - 1.02) / 0.35, 0, 1) * Math.PI); if (g > 0.5) shape(c, star(bx + 40, by - 56, 6 * g, 22 * g, 4), COL.gold, INK, 3.5);
        }
      });
    },
  },
};
