// Auf der Erbse: Zwölf Matratzen schieben sich unter den Gegner, ganz unten liegt der Ball. Seine Beule wandert durch alle
// Schichten bis in den Rücken. Daneben schläft der Schütze selig wie ein Murmeltier, und der Kater hängt schlapp über einer Leitersprosse.
import * as K from "../kit.js";
const { COL, GOAL_W, INK, TAU, W, at, aus, box, clamp, drawBall, drawHead, drawWornShoe, ell, eo, feld, glow, inside, lin, mix, poly, rohr, shape, smooth, star, strich } = K;
const back = k => Math.max(0, K.back(k));
const L = 5, PFL = "#7b3f7d", PFLD = "#57285f", SENF = "#eeb23a", SALB = "#8fc09a", ROSA = "#ee9aa6", CREME = "#fff1d8", BLAU = "#5b78b8", HOLZ = "#b8743c", HOLZD = "#84491f";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ort = (s, i) => Math.abs(s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) / s.gr;
const team = i => [COL.p1, COL.p2][i];

const TX = 474, N = 12, H = 29, BR = 41, HUB = 76, SIG = 68;   // Turmmitte, Matratzen, Dicke, Ballradius, Höhe und Breite der Beule
const VERS = [0, 12, -10, 16, -4, -12, 14, 20, -8, 6, -14, 8], BREIT = [232, 220, 228, 212, 224, 222, 210, 206, 220, 212, 222, 216];
const ab = i => (i < 6 ? 0.13 + i * 0.082 : 0.7 + (i - 6) * 0.026);     // ab wann Matratze i hereinrutscht: erst im Takt, dann in einem Schwung
const da = (i, t) => eo((t - ab(i)) / 0.15);
const RUHE = [78, 60, 42, 26, 14, 6];                                   // der Ball drückt anfangs nur durch die untersten durch
const beule = (i, t) => { const r = (RUHE[i] || 0) * smooth((t - ab(i) - 0.04) / 0.07); return mix(r, HUB, back((t - 0.94 - i * 0.012) / 0.1)); };
const hoehe = t => { let h = 0; for (let i = 0; i < N; i++) h += H * smooth((t - ab(i) + 0.02) / 0.09); return h; };
const neig = (y, t) => 0.00016 * y * y + Math.sin(t * 13) * y * 0.03 * (1 - smooth((t - 0.9) / 0.15));  // schiefer, schwankender Turm

// ---------- Matratzen ----------
const wolb = (x, a) => -a * Math.exp(-(x * x) / (2 * SIG * SIG));
function matratze(c, i, a) {
  const b = BREIT[i], v = VERS[i], n = 34, o = [], u = [];
  for (let k = 0; k <= n; k++) { const x = mix(-b, b, k / n) + v; o.push([x, -H + wolb(x, a)]); u.push([x, wolb(x, a)]); }
  const pfad = q => { q.moveTo(...o[0]); o.forEach(p => q.lineTo(...p)); q.quadraticCurveTo(v + b + 15, -H / 2, ...u[n]); for (let k = n; k >= 0; k--) q.lineTo(...u[k]); q.quadraticCurveTo(v - b - 15, -H / 2, ...o[0]); q.closePath(); };
  const [grund, zier, dunkel] = [[PFL, "#c98bc4", PFLD], [SENF, "#fff0b8", "#c4801c"], [SALB, "#e6f6dd", "#5c9472"], [ROSA, "#fff", "#cc6579"], [CREME, PFL, "#dcbf98"], [BLAU, "#cfe0ff", "#3c5390"]][i % 6];
  const linie = f => { c.beginPath(); for (let k = 0; k <= 60; k++) { const x = v + mix(-b - 14, b + 14, k / 60); c[k ? "lineTo" : "moveTo"](x, -H * f + wolb(x, a)); } };
  form(c, pfad, grund, () => {
    const muster = i % 5;
    if (muster === 0) { c.beginPath(); for (let x = v - b; x < v + b; x += 26) { const y = wolb(x, a); c.moveTo(x, y + 3); c.lineTo(x, y - H - 3); } strich(c, 9, zier); }
    if (muster === 1) for (let k = 0, x = v - b + 4; x < v + b; x += 19, k++) fleck(c, x, wolb(x, a) - H * (k % 2 ? 0.68 : 0.34), 4.6, 4.6, zier);
    if (muster === 2) { c.beginPath(); let k = 0; for (let x = v - b - 12; x < v + b + 14; x += 13) c[k++ ? "lineTo" : "moveTo"](x, wolb(x, a) - H * (k % 2 ? 0.74 : 0.3)); strich(c, 5, zier); }
    if (muster === 3) { c.fillStyle = zier; c.beginPath(); for (let k = 0, x = v - b - 6; x < v + b; x += 15, k++) { const f = k % 2 ? 0.5 : 0, y = wolb(x, a), y2 = wolb(x + 15, a); c.moveTo(x, y - H * f); c.lineTo(x + 15, y2 - H * f); c.lineTo(x + 15, y2 - H * (f + 0.5)); c.lineTo(x, y - H * (f + 0.5)); } c.fill(); }
    if (muster === 4) for (let x = v - b + 14; x < v + b; x += 34) { c.beginPath(); star(x, wolb(x, a) - H * 0.52, 3.4, 8.5)(c); c.fillStyle = zier; c.fill(); }
    linie(0.06); strich(c, 9, dunkel); linie(0.93); c.globalAlpha *= 0.45; strich(c, 4, "#fff"); c.globalAlpha /= 0.45;
  }, L - 0.5);
}

// ---------- Leiter mit Kater ----------
const LX = 74, LW = 0.32, SPROSSE = 5, SL = 34 + SPROSSE * 36;          // Fuß, Neigung, die Sprosse unter dem Kater
const SX = LX + Math.sin(LW) * SL, SY = -Math.cos(LW) * SL;
function leiter(c) {
  at(c, LX, 0, LW, 1, () => {
    for (const x of [-33, 33]) rohr(c, q => { q.moveTo(x, -2); q.lineTo(x, -412); }, 11, x < 0 ? HOLZD : HOLZ);
    for (let i = 0; i < 11; i++) rohr(c, q => { q.moveTo(-33, -34 - i * 36); q.lineTo(33, -34 - i * 36); }, 8, "#d9995a");
  });
}
/** 0,0 = Sprosse: Der Kater liegt bäuchlings quer darüber wie ein nasses Handtuch, alle viere und der Schwanz baumeln */
function kater(c, t) {
  const F = "#f7993e", D = "#cf6a1f", atm = Math.sin(t * 6) * 2.5, w = Math.sin(t * 5) * 0.09;
  const bein = (x, y, l, dreh, col) => at(c, x, y, dreh + w, 1, () => { rohr(c, q => { q.moveTo(0, 0); q.lineTo(0, l); }, 17, col); form(c, ell(-1, l + 6, 13, 11), CREME, null, 4.5); });
  bein(-28, 0, 50, 0.16, D); bein(50, 0, 46, -0.14, D);
  rohr(c, q => { q.moveTo(66, -12); q.bezierCurveTo(98, -8, 92, 50, 84 + w * 80, 76); q.bezierCurveTo(80 + w * 90, 98, 98 + w * 90, 104, 106 + w * 90, 90); }, 14, F);
  form(c, q => { q.moveTo(-52, 6); q.bezierCurveTo(-64, -40 - atm, -20, -50 - atm, 10, -48 - atm); q.bezierCurveTo(56, -50 - atm, 88, -34, 80, 2); q.bezierCurveTo(74, 24, 44, 18, 16, 12); q.bezierCurveTo(-10, 16, -46, 26, -52, 6); q.closePath(); }, F, () => { fleck(c, 10, 18, 80, 14, D); c.beginPath(); for (const x of [-12, 12, 36, 58]) { c.moveTo(x, -56); c.quadraticCurveTo(x + 5, -38, x - 1, -24); } strich(c, 8, D); });
  bein(-44, 6, 54, 0.05, F); bein(66, 4, 52, 0.04, F);
  // schwerer Kopf hängt über die Kante, Kinn nach unten
  at(c, -70, -6 + atm * 0.6, 0.24, 1.28, () => {
    form(c, q => { q.moveTo(-28, -6); q.lineTo(-29, -36); q.lineTo(-10, -23); q.lineTo(9, -23); q.lineTo(28, -36); q.lineTo(28, -6); q.bezierCurveTo(34, 27, -34, 27, -28, -6); }, F, () => { fleck(c, 0, 14, 17, 11, CREME); c.beginPath(); for (const x of [-8, 0, 8]) { c.moveTo(x, -28); c.lineTo(x, -14); } strich(c, 4.5, D); fleck(c, -20, 9, 6, 4, "#ff8a6a"); fleck(c, 20, 9, 6, 4, "#ff8a6a"); });
    c.beginPath(); c.arc(-13, -3, 6.5, 0.25, 2.9); c.moveTo(19, -1); c.arc(13, -3, 6.5, 0.25, 2.9); c.moveTo(-6, 11); c.quadraticCurveTo(-3, 15, 0, 10); c.quadraticCurveTo(3, 15, 6, 11); strich(c, 3.6, INK); fleck(c, 0, 7, 4.5, 3.2, "#d8586a");
    c.beginPath(); for (const e of [-1, 1]) for (const y of [6, 13]) { c.moveTo(e * 22, y); c.lineTo(e * 40, y + (y - 9) * 0.8); } strich(c, 2.6, INK);
  });
}

// ---------- Gegner im Bett: Kopf auf dem Kissen, Rücken auf der Beule ----------
function schlaflos(c, s, t, a) {
  const wach = smooth((t - 1.05) / 0.08), z = wach * Math.sin(t * 34) * 1.3, col = team(1 - s.i), KX = -146, KY = -84 - wach * 6;
  // dickes Kissen mit Zipfeln, dunkler als die Haube
  at(c, -168, -58, -0.2, 1, () => form(c, q => { q.moveTo(-74, -66); q.quadraticCurveTo(0, -44, 62, -70); q.quadraticCurveTo(56, 0, 70, 60); q.quadraticCurveTo(0, 46, -70, 58); q.quadraticCurveTo(-52, 0, -74, -66); q.closePath(); }, "#8f9fe0", () => { c.beginPath(); for (let x = -80; x < 90; x += 26) { c.moveTo(x, -80); c.lineTo(x, 80); } strich(c, 9, "#b9c5f5"); fleck(c, 0, 62, 90, 20, "rgba(40,40,120,.35)"); }, 6));
  // Schuh ragt am Fußende heraus und zappelt
  at(c, 172, -20 - wach * 10, -1.05 - wach * 0.2 + z * 0.06, 1, () => { rohr(c, q => { q.moveTo(-36, 4); q.lineTo(-4, 2); }, 15, "#fff"); drawWornShoe(c, undefined, 8, -4, 29, 1, col, 0, 0); });
  // Kopf mit Rüschenhaube
  at(c, KX, KY + z, -0.2, 1, () => {
    haube(c, true);
    drawHead(c, s.gegner, 0, 0, 56, { dir: 1, mood: wach > 0.3 ? "sad" : "", blink: wach < 0.3, look: 0, t });
    if (wach > 0.3) for (const e of [-1, 1]) { const x = 8 + e * 19.5; shape(c, ell(x, -4, 19, 22.5), "#ff8f98", INK, 4.5); fleck(c, x, -5, 15.5, 19, "#fff"); c.beginPath(); for (const w of [0.6, 2.6]) { c.moveTo(x + Math.cos(w) * 14, -5 + Math.sin(w) * 17); c.lineTo(x + Math.cos(w) * 8, -5 + Math.sin(w) * 10); } strich(c, 2.5, "#ff8088"); fleck(c, x + 1, -3, 7, 8, INK); fleck(c, x + 3.5, -6, 2.6, 2.6, "#fff"); }
    haube(c, false);
  });
  // Flickendecke: vom Kinn über die Beule bis zu den Füßen, ein Körper darunter
  const o = x => wolb(x, a) - 12 - 40 * smooth((x + 190) / 80) * smooth((186 - x) / 46), un = x => wolb(x, a) + 8 + (Math.round((x + 190) / 8) % 4 < 2 ? 5 : 0);
  const p = q => { q.moveTo(-190, un(-190)); q.quadraticCurveTo(-196, -26, -168, -30); q.quadraticCurveTo(-140, -20, -112, -40); q.quadraticCurveTo(-94, -56, -84, o(-84) - 8); for (let x = -76; x <= 184; x += 6) q.lineTo(x, o(x)); for (let x = 184; x >= -190; x -= 8) q.lineTo(x, un(x)); q.closePath(); };
  form(c, p, "#5fb7c9", () => {
    for (let k = 0, x = -198; x < 190; x += 36, k++) for (const j of [0, 1, 2]) { c.fillStyle = ["#ee9aa6", "#fff1d8", "#eeb23a", "#8fd0dc"][(k + j * 2) % 4]; const g = u => wolb(u, a) - 58 + j * 25; c.beginPath(); c.moveTo(x, g(x)); c.lineTo(x + 36, g(x + 36)); c.lineTo(x + 36, g(x + 36) + 25); c.lineTo(x, g(x) + 25); c.closePath(); c.fill(); strich(c, 2.5, "rgba(10,18,48,.4)"); }
  }, 5.5);
  // umgeschlagener Saum unter dem Kinn, beide Hände halten ihn fest
  const saum = q => { q.moveTo(-188, -20); q.quadraticCurveTo(-140, -8, -108, -32); q.quadraticCurveTo(-88, -48, -80, o(-80) + 2); };
  c.beginPath(); saum(c); strich(c, 33, INK); strich(c, 23, "#fff6e2"); c.save(); c.translate(3, 6); c.beginPath(); saum(c); strich(c, 4, "#e3c9a0"); c.restore();
  for (const [x, y] of [[-150, -20], [-96, -46]]) { shape(c, ell(x, y + z, 16, 15), "#fff", INK, 5); c.beginPath(); for (const d of [-5, 3]) { c.moveTo(x + d, y + 3 + z); c.lineTo(x + d, y + 11 + z); } strich(c, 3, INK); }
  // Drückstelle
  if (wach > 0.1) { c.beginPath(); for (const [x, y, dx, dy] of [[-44, -140, -12, -22], [6, -150, 0, -28], [56, -140, 12, -22]]) { c.moveTo(x, y + HUB - a); c.lineTo(x + dx * wach, y + dy * wach + HUB - a); } strich(c, 16, INK); strich(c, 8, COL.gold); }
}
function haube(c, hinten) {
  if (hinten) { form(c, ell(-2, -26, 66, 52), "#dcd3f4", null); return; }
  form(c, q => { q.moveTo(-56, -24); q.bezierCurveTo(-70, -96, 70, -98, 58, -24); q.quadraticCurveTo(0, -50, -56, -24); }, "#f6f0ff", () => { fleck(c, 30, -46, 34, 34, "#dcd3f4"); for (const [x, y] of [[-30, -56], [-6, -74], [20, -60], [44, -46], [-44, -36], [4, -50]]) fleck(c, x, y, 4.5, 4.5, ROSA); });
  c.beginPath(); for (let k = 0; k <= 8; k++) { const w = Math.PI * (1.09 + k * 0.1025), x = 1 + Math.cos(w) * 59, y = -10 + Math.sin(w) * 33; c.moveTo(x + 11, y); c.arc(x, y, 11, 0, TAU); } strich(c, 9, INK); c.fillStyle = "#fff"; c.fill();
  for (const e of [-1, 1]) form(c, q => { q.moveTo(0, -46); q.quadraticCurveTo(e * 16, -66, e * 27, -52); q.quadraticCurveTo(e * 29, -36, 0, -46); }, ROSA, null, 4);
  shape(c, ell(0, -46, 6), "#d8586a", INK, 3.5);
}

// ---------- Schütze auf dem Rasen ----------
function schlaefer(c, s, t, k) { // k 0 läuft .. 1 schläft
  K.schatten(c, 6 + 60 * k, mix(66, 150, k), 0.3, 3);
  const atm = Math.sin(t * 6), g = smooth((k - 0.45) / 0.55), sm = k > 0.5;
  if (sm) drawWornShoe(c, undefined, 192, -28, 27, 1, s.col, -1.15, 0);
  // helles Kissen mit Zipfeln, der Kopf sinkt hinein
  if (g > 0.02) at(c, -8, 2, 0, g, () => form(c, q => { q.moveTo(-88, -58); q.quadraticCurveTo(-60, -44, 0, -50); q.quadraticCurveTo(52, -48, 78, -62); q.quadraticCurveTo(72, -26, 86, 6); q.quadraticCurveTo(50, -2, 0, 2); q.quadraticCurveTo(-50, -2, -92, 8); q.quadraticCurveTo(-76, -26, -88, -58); q.closePath(); }, "#f4f1ff", () => { fleck(c, 0, 2, 100, 17, "#c3c3ec"); c.beginPath(); for (const e of [-1, 1]) { c.moveTo(e * 78, -48); c.quadraticCurveTo(e * 66, -40, e * 58, -38); c.moveTo(e * 80, -4); c.quadraticCurveTo(e * 68, -10, e * 60, -10); } strich(c, 4, "#9d9ed6"); }, L));
  at(c, 0, -58 - k * 8, k * -0.36, 1, () => { drawHead(c, s.ch, 0, 0, 62, { dir: 1, mood: sm ? "" : "happy", blink: sm, look: 0, t: 0 }); });
  if (!sm) drawWornShoe(c, undefined, 12, -10, 27, 1, s.col, 0, 0);
  if (g > 0.02) {
    // Wiesendecke: weicher Bauch, der sich hebt und senkt, runder Wellensaum, oben breit umgeschlagen
    at(c, 58, 4, 0, g, () => {
      const b = 74 + atm * 6, saum = q => { for (let i = 0; i < 6; i++) { const x = 156 - i * 27; q.quadraticCurveTo(x - 13.5, 15, x - 27, 0); } };
      form(c, q => { q.moveTo(-6, 0); q.quadraticCurveTo(-18, -34, 6, -54); q.bezierCurveTo(30, -b - 14, 88, -b - 8, 112, -46); q.quadraticCurveTo(132, -54, 144, -36); q.quadraticCurveTo(158, -16, 156, 0); saum(q); q.closePath(); }, "#a8e35c", () => {
        fleck(c, 60, -b + 4, 50, 16, "#d3f78f", 0); fleck(c, 80, 4, 110, 17, "#5cb653");
        c.beginPath(); c.moveTo(112, -44); c.quadraticCurveTo(100, -30, 102, -14); strich(c, 5, "#5cb653");
        for (const [x, y] of [[50, -40], [92, -28], [132, -24]]) { for (let i = 0; i < 6; i++) fleck(c, x + Math.cos(i * TAU / 6) * 8, y + Math.sin(i * TAU / 6) * 8, 5.5, 5.5, "#fff"); fleck(c, x, y, 5, 5, COL.gold); }
      }, 5.5);
      const um = q => { q.moveTo(-6, -5); q.quadraticCurveTo(-18, -34, 9, -58); }; c.beginPath(); um(c); strich(c, 33, INK); strich(c, 23, "#eefbd2"); c.save(); c.translate(6, 3); c.beginPath(); um(c); strich(c, 5, "#b9dc8c"); c.restore();
      shape(c, ell(22, -56, 15, 14), "#fff", INK, 5); c.beginPath(); for (const d of [-5, 3]) { c.moveTo(22 + d, -52); c.lineTo(22 + d, -45); } strich(c, 3, INK);
    });
    // große Schlafblase, hängt direkt an der Nase
    const r = (25 + atm * 6) * g, w = -0.75, nx = 40, ny = -62, bx = nx + Math.cos(w) * (r + 3), by = ny + Math.sin(w) * (r + 3);
    c.beginPath(); c.moveTo(nx, ny); c.lineTo(bx, by); strich(c, 12, INK); shape(c, ell(bx, by, r), "rgba(178,232,255,.94)", INK, 4.5); c.beginPath(); c.moveTo(nx + 1, ny - 1); c.lineTo(bx, by); strich(c, 5, "#b2e8ff"); fleck(c, bx - r * 0.35, by - r * 0.38, r * 0.3, r * 0.2, "#fff", -0.6); fleck(c, bx + r * 0.4, by + r * 0.42, r * 0.12, r * 0.12, "#fff");
  }
}
function nachttisch(c, t) {
  form(c, poly([[-46, 0], [-32, 0], [-28, -20], [28, -20], [32, 0], [46, 0], [42, -76], [-42, -76]]), HOLZ, () => { c.fillStyle = HOLZD; c.fillRect(-50, -22, 100, 30); });
  form(c, box(-30, -62, 60, 32, 5), "#d9995a", null, 4); shape(c, ell(0, -46, 5), COL.gold, INK, 3.5);
  form(c, box(-54, -90, 108, 17, 6), "#d9995a", () => fleck(c, 0, -90, 60, 6, "#f3c085"));
  form(c, ell(0, -94, 27, 8), COL.gold, null, 4.5);
  form(c, q => { q.moveTo(-11, -96); q.lineTo(-11, -142); q.quadraticCurveTo(0, -150, 11, -142); q.lineTo(11, -122); q.quadraticCurveTo(17, -112, 11, -104); q.lineTo(11, -96); q.closePath(); }, CREME, () => { c.fillStyle = "#e2c79c"; c.fillRect(3, -150, 20, 60); }, 4.5);
  const w = Math.sin(t * 9) * 3; form(c, q => { q.moveTo(0, -146); q.quadraticCurveTo(-19, -160, w, -191); q.quadraticCurveTo(19, -160, 0, -146); }, "#ff9a2a", () => fleck(c, 0, -156, 6, 11, "#fff3a0"), 4.5);
}

/** Mondsichel, schläft auch schon: Zipfelmütze, zugefallenes Auge */
function mond(c) {
  form(c, q => { q.moveTo(26, -58); q.bezierCurveTo(-34, -78, -72, -32, -64, 14); q.bezierCurveTo(-56, 60, -4, 76, 36, 54); q.bezierCurveTo(8, 48, -4, 32, -2, 20); q.quadraticCurveTo(14, 14, 16, 4); q.quadraticCurveTo(10, -4, -2, -6); q.bezierCurveTo(-4, -30, 6, -50, 26, -58); q.closePath(); }, "#ffe9a6", () => { fleck(c, -58, 20, 18, 60, "#f0bf62", -0.1); fleck(c, -20, 24, 9, 6, "#ffb48a"); }, 5.5);
  c.beginPath(); c.arc(-22, -4, 9, 0.2, 2.9); c.moveTo(-10, 34); c.quadraticCurveTo(-2, 40, 4, 34); strich(c, 4.5, INK);
  form(c, q => { q.moveTo(-60, -26); q.bezierCurveTo(-58, -78, -10, -104, 40, -84); q.quadraticCurveTo(66, -74, 64, -44); q.quadraticCurveTo(46, -66, 24, -56); q.quadraticCurveTo(-20, -56, -60, -26); q.closePath(); }, "#7f8fe0", () => { c.beginPath(); for (const x of [-40, -8, 24]) { c.moveTo(x, -110); c.lineTo(x + 6, -30); } strich(c, 9, "#b9c5f5"); }, 5.5);
  c.beginPath(); c.moveTo(-60, -26); c.quadraticCurveTo(-20, -56, 24, -56); strich(c, 19, INK); strich(c, 10, "#fff"); shape(c, ell(64, -40, 11), "#fff", INK, 4.5);
}

export default {
  name: "Auf der Erbse", satz: "Unter zwölf Matratzen liegt der Ball, und der Gegner kann nicht schlafen.",
  momente: [0.3, 0.7, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 372, ball: true, react: { opp: "erbseWeg", me: "erbseWeg" }, reaktionen: { erbseWeg: () => ({ feet: true, dy: 5000 }) },
    back(c, s) { // Es wird Nacht
      const k = smooth((s.t - 0.12) / 0.4) * aus(s, 0.24); if (k < 0.01) return;
      const a = c.globalAlpha; c.globalAlpha = a * k; c.fillStyle = lin(c, -400, 720, [[0, "rgba(22,14,66,.86)"], [0.6, "rgba(30,20,84,.72)"], [1, "rgba(20,16,70,.42)"]]); c.fillRect(-900, -900, W + 1800, 2100);
      feld(c, s, () => {
        for (let i = 0; i < 26; i++) { const [u, v] = K.streu(i + 3), x = u * 1400 - 60, y = -330 - v * 260; fleck(c, x, y, 2.6 + (i % 3), 2.6 + (i % 3), "rgba(255,240,200,.8)"); }
        glow(c, 1030, -370, 230, "255,236,170", 0.55); at(c, 1030, -366, 0.12 + Math.sin(s.t * 5) * 0.04, 1.12, () => mond(c));
        glow(c, 1105, -120, 400, "255,176,80", 0.62, 0.8);
      });
      c.globalAlpha = a;
    },
    front(c, s, a) {
      const t = s.t, S = ort(s, s.i), O = ort(s, 1 - s.i), weg = aus(s, 0.2), hT = hoehe(t), oben = beule(N - 1, t), hopp = i => Math.sin(clamp((t - 1.27 - i * 0.004) / 0.15, 0, 1) * Math.PI) * (14 + i * 2.2);   // zum Schluss hüpft der Ball einmal, und alles hebt ab
      for (let i = 0; i < N; i += 3) K.einmal(s, "m" + i, ab(i) + 0.12, () => { a.shake(5); if (!i) K.staub(s, a, TX, 220, 10, "rgba(255,240,215,.6)"); });
      feld(c, s, () => {
        c.globalAlpha *= weg; const z = 1 + 0.14 * smooth((t - 0.9) / 0.2); c.translate(600, 0); c.scale(z, z); c.translate(-600, 0);
        const l = eo((t - 0.78) / 0.18); if (l > 0) at(c, -420 * (1 - l), 0, 0, 1, () => leiter(c));
        K.schatten(c, TX, 262 * smooth((t - 0.1) / 0.15), 0.34, 4); glow(c, TX, -30, 300 * smooth((t - 0.2) / 0.2), "255,190,80", 0.5, 0.45);
        // Ball rollt an seinen Platz, der Spalt unter der ersten Matratze bleibt offen
        const rollt = eo(t / 0.22), druck = smooth((t - ab(0) - 0.05) / 0.08);
        c.save(); c.translate(0, 0);
        const by = -BR - hopp(0) * 0.7, hell = smooth((druck - 0.4) / 0.6);
        if (druck > 0.5) {
          const b0 = beule(0, t); c.beginPath(); c.moveTo(TX - 205, 0); for (let x = -205; x <= 205; x += 9) c.lineTo(TX + x, wolb(x, b0) - 3 - hopp(0)); c.lineTo(TX + 205, 0); c.closePath();
          const g = c.createRadialGradient(TX, -34, 20, TX, -34, 190); for (const [f, col] of [[0, "#fff6bd"], [0.32, "#ffd257"], [0.62, "#e07a2c"], [1, "#5a2349"]]) g.addColorStop(f, col); c.fillStyle = g; c.fill();
        }
        at(c, mix(0, TX, rollt), 0, 0, 1, () => { drawBall(c, s.skin, 0, by, BR, rollt * 12); });
        c.restore();
        // Turm
        for (let i = 0; i < N; i++) {
          const k = da(i, t); if (k <= 0) continue;
          const y = -i * H, von = i % 2 ? 1 : -1, am = beule(i, t), gestaucht = Math.sin(clamp((t - ab(i) - 0.1) / 0.12, 0, 1) * Math.PI) * 0.22;
          at(c, TX + neig(-y, t) + von * (1 - k) * 880, y - 3 - Math.sin(k * Math.PI) * 22 - hopp(i), von * (1 - k) * 0.2, 1, () => matratze(c, i, am), 1 - gestaucht);
        }
        // Kater plumpst über die Sprosse
        const kt = back((t - 0.9) / 0.14); if (kt > 0) at(c, SX - 4, SY - 70 * (1 - Math.min(1, kt)) - 6 - hopp(7) * 0.9, 0, Math.min(1, kt * 1.2) * 0.94, () => kater(c, t));
        // Gegner hüpft hinauf und fährt mit hoch
        const auf = smooth((t - 0.06) / 0.2), liegt = smooth((t - 0.86) / 0.08), hx = TX + neig(hT, t), hop = Math.abs(Math.sin((t - ab(0)) / 0.082 * Math.PI)) * 12 * (1 - liegt) * auf;
        if (liegt < 0.5) at(c, mix(O, hx - 40 * liegt, auf), -hT * auf - Math.sin(auf * Math.PI) * 60 - hop - 3, Math.sin(t * 22) * 0.13 * auf, 1, () => {
          for (const e of [-1, 1]) { const w = Math.sin(t * 30) * 12; rohr(c, q => { q.moveTo(e * 46, -62); q.quadraticCurveTo(e * 78, -66, e * 92, -96 + e * w); }, 13, team(1 - s.i)); shape(c, ell(e * 92, -98 + e * w, 15), "#fff", INK, 4.5); }
          drawHead(c, s.gegner, 0, -58, 56, { dir: 1, mood: "sad", look: 1.4, t }); drawWornShoe(c, undefined, 9, -8, 22, 1, team(1 - s.i), 0, 0);
        });
        else at(c, hx, -hT - 2 - hopp(N) * 1.25, 0, back((t - 0.9) / 0.12) * 0.15 + 0.85, () => schlaflos(c, s, t, oben));
        // Schütze schlendert zu seinem Schlafplatz
        const g = smooth(t / 0.3), n = back((t - 0.7) / 0.2); if (n > 0) at(c, 1142, 0, 0, n * 0.96, () => nachttisch(c, t));
        at(c, mix(S, 876, g), -Math.sin(g * Math.PI) * 185, 0, mix(1, 0.95, g), () => schlaefer(c, s, t, smooth((t - 0.36) / 0.2)));
      });
    },
  },
};
