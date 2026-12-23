// Einer zu viel: Licht aus, zwei Augenpaare. Dann ein drittes, viel zu groß und viel zu hoch. Der Schiri leuchtet hin: ein Nilpferd mit dem Stecker vom
// Flutlicht in der Hand, alle drei ertappt. Dann steckt es ihn verlegen wieder ein, das Licht geht an, und die Ränge sitzen voller Nilpferde.
import * as K from "../kit.js";
const { COL, G, GOAL_W, INK, TAU, W, at, back, box, clamp, drawBall, drawHead, drawWornShoe, einmal, ell, feld, glow, inside, lin, mix, poly, shape, smooth, strich } = K;
const L = 6, FL = "#b79be8", FLL = "#dccbff", FLD = "#8566c4", FLDD = "#6a4da8", BAUCH = "#d2bdf7", ROSA = "#ff9fc0", BUTTER = "#ffe58a", BUTTERL = "#fff6c2", BUTTERD = "#f2b94a", NACHT = "#10154a";
const form = (c, pfad, col, innen, lw = L) => { shape(c, pfad, col, null); if (innen) inside(c, pfad, innen); shape(c, pfad, null, INK, lw); };
const fleck = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const startX = (s, i) => (s.pos[i] - (s.dir > 0 ? GOAL_W : W - GOAL_W)) * s.dir / s.gr;
const CX = 640, AN = 1.0, EIN = 1.27, HELL = EIN + 0.09, SEITE = 284, HR = 56, TIEF = -38, RX = 606, RY = 366, MY = -230;

/** Ein Auge für alle: im Dunkeln und im Licht dasselbe. zu 0..1 Lid, px/py Blick, lid Lidfarbe */
function auge(c, x, y, r, o) {
  const { zu = 0, px = 0, py = 0, lid = NACHT, dunkel } = o, a = 1 - zu;
  if (dunkel) glow(c, x, y, r * 2.7, "255,226,130", 0.5 * a);
  if (a < 0.28) { if (dunkel) fleck(c, x, y, r * 1.08, r * 1.2, "#1b1d55"); else { shape(c, ell(x, y, r, r * 1.12), lid, INK, r * 0.17); } c.beginPath(); c.arc(x, y - r * 0.35, r * 0.95, 0.35, Math.PI - 0.35); strich(c, Math.max(4, r * 0.2), dunkel ? "#ffe9a0" : INK); return; }
  const p = ell(x, y, r, r * 1.12 * (dunkel ? a : 1)); shape(c, p, dunkel ? "#fff4c4" : "#fff", null);
  inside(c, p, () => {
    fleck(c, x + px * r * 0.42, y + py * r * 0.46, r * 0.42, r * 0.45, INK); fleck(c, x + px * r * 0.42 + r * 0.14, y + py * r * 0.46 - r * 0.17, r * 0.15, r * 0.15, "#fff");
    if (!dunkel && zu > 0) { c.fillStyle = lid; c.fillRect(x - r * 1.2, y - r * 1.3, r * 2.4, r * 2.4 * zu); }
  });
  shape(c, p, null, INK, Math.max(3.5, r * 0.17));
}
/** Zusammengebissenes Verlegenheitsgrinsen */
function grins(c, x, y, b, h) {
  const p = q => { q.moveTo(x - b, y - h * 0.6); q.quadraticCurveTo(x, y - h * 0.1, x + b, y - h * 0.6); q.quadraticCurveTo(x + b * 1.08, y + h * 0.7, x, y + h); q.quadraticCurveTo(x - b * 1.08, y + h * 0.7, x - b, y - h * 0.6); q.closePath(); };
  form(c, p, "#fff", () => { c.beginPath(); for (const k of [-0.5, 0, 0.5]) { c.moveTo(x + k * b, y - h); c.lineTo(x + k * b, y + h); } c.moveTo(x - b, y + h * 0.05); c.quadraticCurveTo(x, y + h * 0.45, x + b, y + h * 0.05); strich(c, 2.6, INK); }, 4.5);
}
const tropfen = (c, x, y, k) => k > 0.02 && at(c, x, y, 0, k, () => { shape(c, q => { q.moveTo(0, -17); q.quadraticCurveTo(15, 4, 9, 11); q.arc(0, 9, 9.4, 0.2, Math.PI - 0.2); q.quadraticCurveTo(-15, 4, 0, -17); q.closePath(); }, "#7fd8ff", INK, 4); fleck(c, -3, 9, 2.6, 4, "#fff"); });
/** Gesicht über dem Kopf: gleiche Augen wie das Nilpferd */
const EX = 17, EY = -HR - 3, ER = 15.5, SCHUH = 25;
function augenpaar(c, dir, o, m = 1) { for (const f of [-1, 1]) auge(c, dir * HR * 0.14 + f * EX * m, EY, ER * m, o); }
function spieler(c, ch, col, dir, o) {
  drawWornShoe(c, undefined, dir * 4, -SCHUH * 0.62, HR * 0.4, dir, col, 0, 1);
  at(c, 0, -SCHUH, 0, 1, () => { drawHead(c, ch, 0, -HR, HR, { dir, look: 0, mood: "sad", t: 1 }); augenpaar(c, dir, o, 1.06); grins(c, dir * HR * 0.14, -HR + 25, 23, 11); });
}
/** Kräftiger Umriss in Teamfarbe, innen der Kopf ganz abgedunkelt (Stirnband, Dutts bleiben zu ahnen), damit man im Dunkeln weiß, wer wer ist (einmal gezeichnet, dann gemerkt) */
const umrisse = new Map();
function umriss(c, ch, dir, col) {
  const k = ch + dir + col, S = 300, D = 2; let u = umrisse.get(k);
  if (!u) {
    const neu = () => { const e = document.createElement("canvas"); e.width = e.height = S * D; return [e, e.getContext("2d")]; }, [a, x] = neu(), [b, y] = neu(); u = b;
    x.scale(D, D); x.lineJoin = x.lineCap = "round"; drawHead(x, ch, S / 2, S / 2 + 20, HR, { dir, look: 0, mood: "", t: 1 }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, S * D, S * D);
    for (let i = 0; i < 32; i++) y.drawImage(a, Math.cos(i / 32 * TAU) * 9.5, Math.sin(i / 32 * TAU) * 9.5);
    x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, S * D, S * D); x.scale(D, D); drawHead(x, ch, S / 2, S / 2 + 20, HR, { dir, look: 0, mood: "", t: 1 }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(17,22,84,.72)"; x.fillRect(0, 0, S * D, S * D);
    y.drawImage(a, 0, 0); umrisse.set(k, u);
  }
  c.drawImage(u, -S / 2, -HR - S / 2 - 20, S, S);
}

// ---------- Nilpferd, von vorn, Füße bei 0 ----------
function bein(c, f) {
  at(c, f * 82, 0, 0, 1, () => {
    form(c, q => { q.moveTo(-50, -76); q.lineTo(-54, -16); q.quadraticCurveTo(-56, 6, -34, 6); q.lineTo(36, 6); q.quadraticCurveTo(56, 6, 54, -16); q.lineTo(50, -76); q.closePath(); }, lin(c, -70, 6, [[0, FLD], [1, FL]]), () => fleck(c, f * 44, -20, 22, 46, FLD));
    for (const x of [-32, 0, 32]) shape(c, q => { q.arc(x, 6, 13, Math.PI, 0); q.closePath(); }, "#fff1dc", INK, 4);
  });
}
function rumpf(c, s, ball) {
  const p = q => { q.moveTo(0, -238); q.bezierCurveTo(92, -238, 128, -200, 150, -146); q.bezierCurveTo(184, -66, 122, -24, 0, -24); q.bezierCurveTo(-122, -24, -184, -66, -150, -146); q.bezierCurveTo(-128, -200, -92, -238, 0, -238); };
  form(c, p, FL, () => {
    fleck(c, 0, -14, 190, 46, FLD); fleck(c, 158, -100, 34, 96, FLD, -0.15); fleck(c, -140, -150, 16, 50, FLL, 0.4);
    fleck(c, 0, -98, 112, 74, BAUCH); fleck(c, 0, -34, 96, 22, "#b99fe6");
  }, L + 1);
  // Ball klemmt zwischen zwei Speckrollen
  const by = -127; if (ball) { fleck(c, 0, by + 4, 48, 40, FLDD); drawBall(c, s.skin, 0, by, 38, 0.5); } else fleck(c, 0, -107, 74, 15, FLDD);
  const rolle = q => { q.moveTo(-122, -112); q.bezierCurveTo(-90, -122, -56, -122, -34, -106); q.quadraticCurveTo(0, -88, 34, -106); q.bezierCurveTo(56, -122, 90, -122, 122, -112); };
  c.save(); c.beginPath(); rolle(c); c.lineTo(110, -60); c.lineTo(-110, -60); c.closePath(); c.clip(); fleck(c, 0, -98, 112, 74, BAUCH); c.restore();
  c.beginPath(); rolle(c); strich(c, L, INK);
  c.beginPath(); c.moveTo(-9, -62); c.quadraticCurveTo(0, -53, 9, -62); strich(c, 5, INK);
}
function hut(c, w) {
  at(c, 6, -352, 0.2 + w, 1, () => {
    c.beginPath(); c.moveTo(-20, 4); c.quadraticCurveTo(-4, 14, 20, 4); strich(c, 5, INK);
    form(c, q => { q.moveTo(-25, 6); q.lineTo(0, -58); q.lineTo(25, 6); q.quadraticCurveTo(0, 15, -25, 6); q.closePath(); }, "#ff5a7a", () => { c.beginPath(); for (const y of [-42, -18, 6]) { c.moveTo(-34, y + 6); c.lineTo(34, y - 10); } strich(c, 9, "#ffe27a"); }, 5);
    shape(c, ell(0, -61, 11), "#4fd6d0", INK, 4.5);
  });
}
const NA = [[-39, -316], [39, -316]], NR = 33;
function kopf(c, o, t, nick) {
  // Ohren
  for (const f of [-1, 1]) at(c, f * 68, -346, f * 0.55 + f * o.ohr, 1, () => { form(c, ell(0, -13, 20, 24), FL, null); fleck(c, 0, -11, 10, 14, ROSA); });
  form(c, q => { q.moveTo(0, -370); q.bezierCurveTo(62, -372, 92, -340, 90, -290); q.lineTo(80, -230); q.lineTo(-80, -230); q.lineTo(-90, -290); q.bezierCurveTo(-92, -340, -62, -372, 0, -370); }, lin(c, -370, -250, [[0, FLL], [0.3, FL], [1, FL]]), null, L + 1);
  // Unterkiefer
  form(c, q => { q.moveTo(-92, -232); q.bezierCurveTo(-86, -168, 86, -168, 92, -232); q.closePath(); }, FLD, () => fleck(c, 0, -222, 70, 18, "#7a2c55"));
  for (const f of [-1, 1]) shape(c, box(f * 34 - 13, -222, 26, 26, [5, 5, 10, 10]), "#fff8e6", INK, 4.5);
  // Schnauze: breit wie ein Sofa
  const p = q => { q.moveTo(0, -288); q.bezierCurveTo(40, -302, 132, -300, 134, -246); q.bezierCurveTo(134, -204, 60, -204, 0, -216); q.bezierCurveTo(-60, -204, -134, -204, -134, -246); q.bezierCurveTo(-132, -300, -40, -302, 0, -288); };
  form(c, p, lin(c, -298, -206, [[0, FLL], [0.35, FL], [1, FL]]), () => { fleck(c, 0, -200, 150, 17, FLD); fleck(c, -78, -285, 34, 7, "rgba(255,255,255,.65)", -0.1); for (const f of [-1, 1]) fleck(c, f * 100, -238, 22, 14, "rgba(255,120,170,.5)"); }, L + 1);
  for (const f of [-1, 1]) { fleck(c, f * 44, -265, 13, 9.5, INK, f * 0.35); for (const [x, y] of [[62, -240], [76, -226], [50, -225]]) fleck(c, f * x, y, 3.2, 3.2, FLDD); }
  // Augen und hochgerissene Brauen
  NA.forEach(([x, y]) => auge(c, x, y, NR, { ...o, lid: "#cbb5f3" }));
  for (const f of [-1, 1]) { c.beginPath(); c.moveTo(f * 62, -357); c.quadraticCurveTo(f * 44, -369, f * 27, -361); strich(c, 7, INK); }
  hut(c, nick);
}
/** Melonenscheibe, n = Zahl der Bisse (0 bis 2) */
function scheibe(c, n) {
  const p = q => { q.moveTo(-58, -50); q.bezierCurveTo(-54, 14, 54, 14, 58, -50); if (n > 0) { q.lineTo(44, -50); q.arc(32, -50, 13, 0, Math.PI, false); q.arc(6, -48, 14, 0, Math.PI, false); } if (n > 1) { q.lineTo(-14, -50); q.arc(-24, -50, 11, 0, Math.PI, false); } q.lineTo(-58, -50); q.closePath(); };
  form(c, p, "#3fae5a", () => { fleck(c, 0, -52, 51, 45, "#eaf7c0"); fleck(c, 0, -52, 45, 39, "#ff4f68"); fleck(c, -30, -45, 12, 5, "#ff94a4"); for (const [x, y] of [[-36, -31], [-14, -26], [10, -22], [32, -29], [-6, -38]]) fleck(c, x, y, 3, 4.6, INK); }, 5);
}
function melone(c, n) { // Teller mit angebissener Scheibe
  form(c, ell(0, 0, 66, 15), "#fff", () => fleck(c, 0, 9, 62, 8, "#c4cdec"), 5); fleck(c, 0, -3, 44, 7, "#dde3f8");
  at(c, 0, -4, -0.1, 1, () => scheibe(c, n));
}
const arm = (c, pfad) => { c.beginPath(); pfad(c); strich(c, 58, INK); strich(c, 46, FL); };
const ansatz = (c, x, y, rot) => fleck(c, x, y, 34, 21, FL, rot); // Schulter ohne Naht
function finger(c, x, y, rot, k = 1) { at(c, x, y, rot, k, () => { form(c, ell(0, 0, 31, 27), FL, () => fleck(c, -6, -13, 16, 6, FLL)); for (const u of [-17, 0, 17]) shape(c, ell(u, 21, 8, 7), "#fff1dc", INK, 3.5); }); }

// ---------- Strom: Dose am Pfosten, Stecker in der Hand, Kabel ums Bein ----------
const DOSE = [-446, -292], MAST = 470, KAB = "#ff7a3a";
const boegen = (c, pfade) => { for (const [w, f] of [[21, INK], [12, KAB]]) for (const p of pfade) { c.beginPath(); p(c); strich(c, w, f); } for (const p of pfade) at(c, 0, -3, 0, 1, () => { c.beginPath(); p(c); strich(c, 2.6, "#ffb98c"); }); };
function kabelHinten(c, hx, hy) { // vom Stecker hinter dem Bauch hinab zum Bein, dann über den Boden ins Dunkel
  boegen(c, [q => { q.moveTo(hx + 20, hy); q.bezierCurveTo(hx + 72, hy + 6, -150, -190, -186, -120); q.bezierCurveTo(-206, -70, -176, -44, -128, -50); },
    q => { q.moveTo(-34, -24); q.bezierCurveTo(10, 10, 60, 30, 150, 36); q.bezierCurveTo(250, 42, 330, 48, 392, 34); q.bezierCurveTo(430, 26, 432, -30, MAST - 12, -44); }]);
}
const wickel = c => boegen(c, [-52, -30].map(y => q => { q.moveTo(-136, y); q.quadraticCurveTo(-84, y + 25, -31, y + 3); }));
function dose(c, an) {
  const [x, y] = DOSE;
  form(c, box(x - 15, y, 30, -y + 6, 5), linX3(c, x), null, 5); fleck(c, x, 8, 34, 8, INK); form(c, box(x - 32, -4, 64, 16, 7), "#7d88b8", null, 5);
  form(c, box(x - 50, y - 50, 100, 100, 19), "#f8f9ff", () => { c.fillStyle = "#c3cbe8"; c.fillRect(x - 50, y + 36, 100, 20); }, L);
  shape(c, ell(x, y - 4, 34, 33), "#cfd6ee", INK, 5); for (const f of [-1, 1]) fleck(c, x + f * 13, y - 4, 7, 7.5, INK);
  if (an > 0) glow(c, x, y, 110, "255,240,150", an);
}
/** Flutlichtmast am anderen Kabelende: an 0 = erloschen, 1 = hell */
function mast(c, an) {
  const y = -452, kopf = box(-88, y - 56, 176, 112, 16), rand = "#7f90e6";
  at(c, MAST, 0, 0, 1, () => {
    if (an > 0) glow(c, 0, y, 210, "255,240,160", an * 0.9);
    fleck(c, 0, 8, 46, 9, INK); shape(c, box(-14, y, 28, -y, 4), null, rand, 14); shape(c, kopf, null, rand, 15);
    form(c, box(-14, y, 28, -y, 4), linX3(c, 0), null, 5); form(c, box(-34, -72, 68, 80, 9), "#7d88b8", () => { c.fillStyle = "#a9b4e0"; c.fillRect(-40, -76, 80, 16); }, 5);
    form(c, kopf, "#46518f", () => { c.fillStyle = "#5f6cb4"; c.fillRect(-90, y - 60, 180, 16); }, L);
    for (const u of [-54, 0, 54]) for (const v of [-24, 26]) {
      form(c, ell(u, y + v, 21, 20), an > 0.5 ? "#fffbd6" : "#1d2456", an > 0.5 ? null : () => { fleck(c, u, y + v + 13, 20, 9, "#2c3575"); fleck(c, u - 7, y + v - 9, 6, 3.5, "#7683c9", -0.5); }, 4.5);
    }
  });
}
/** Taschenlampe in der Hand des Schiris: Linse bei 0,0, leuchtet nach +x */
function lampe(c) {
  c.beginPath(); c.moveTo(-104, 10); c.quadraticCurveTo(-150, -10, -260, -8); strich(c, 78, INK); strich(c, 66, "#252b45");
  form(c, box(-168, -34, 26, 84, 8), "#ffe14d", null, 5);
  form(c, box(-150, -21, 104, 42, 9), "#ff5a7a", () => { c.fillStyle = "#ff9aac"; c.fillRect(-160, -17, 130, 9); c.fillStyle = "#c23257"; c.fillRect(-160, 11, 130, 14); }, L);
  form(c, q => { q.moveTo(-54, -23); q.lineTo(-10, -45); q.lineTo(-10, 45); q.lineTo(-54, 23); q.closePath(); }, "#ff5a7a", () => fleck(c, -30, 38, 34, 16, "#c23257"), L);
  form(c, ell(-6, 0, 15, 46), "#fffbe0", null, L);
  form(c, ell(-104, 14, 36, 29), "#fff", () => fleck(c, -104, 38, 40, 14, "#c8d0ee"), L); for (const x of [-126, -106, -86]) shape(c, box(x - 10, -30, 20, 38, 10), "#fff", INK, 4.5);
}
/** Nilpferd auf dem Rang, Kinn bei 0 */
const FARBEN = [["#b79be8", "#dccbff"], ["#f5a3c4", "#ffd0e2"], ["#7fc9ee", "#c3ebff"], ["#8fd9b0", "#cdf6dc"]], HUETE = ["#ffe14d", "#ff5a7a", "#4fd6d0", "#ff7a3a"];
function fan(c, i) {
  const [f, h] = FARBEN[i % 4];
  form(c, box(-66, -30, 132, 100, 40), f, null, 5);
  for (const u of [-1, 1]) form(c, ell(u * 40, -112, 14, 16), f, () => fleck(c, u * 40, -110, 7, 9, ROSA), 5);
  form(c, box(-52, -122, 104, 90, 42), f, null, 5); form(c, ell(0, -40, 70, 31), h, () => { for (const u of [-1, 1]) fleck(c, u * 20, -52, 6, 5, INK); }, 5);
  c.beginPath(); c.moveTo(-34, -34); c.quadraticCurveTo(0, -14, 34, -34); strich(c, 5, INK);
  for (const u of [-1, 1]) { shape(c, ell(u * 20, -86, 16, 18), "#fff", INK, 4.5); fleck(c, u * 20, -82, 7, 8, INK); }
  form(c, poly([[-19, -116], [0, -168], [19, -116]]), HUETE[(i * 3 + 1) % 4], null, 5); shape(c, ell(0, -170, 8), "#fff", INK, 4);
}
const linX3 = (c, x) => K.linX(c, x - 15, x + 15, [[0, "#6f7bb0"], [0.45, "#b9c3ea"], [1, "#8791c2"]]);
function stecker(c, x, y, rein) { // rein 0..1: Stifte verschwinden in der Dose
  at(c, x, y, 0, 1.12, () => {
    for (const u of [-11, 11]) form(c, box(-72 + 30 * rein, u - 5, 32 - 30 * rein, 10, 3 - 2 * rein), "#e6ecf8", null, 4.5);
    form(c, q => { q.moveTo(20, -10); q.lineTo(-2, -22); q.lineTo(-34, -25); q.quadraticCurveTo(-45, -25, -45, -14); q.lineTo(-45, 14); q.quadraticCurveTo(-45, 25, -34, 25); q.lineTo(-2, 22); q.lineTo(20, 10); q.closePath(); }, KAB, () => { fleck(c, -14, -18, 26, 6, "#ffb27a"); fleck(c, -14, 24, 34, 9, "#c24d1c"); }, 5);
  });
}

export default {
  name: "Einer zu viel", satz: "Im Dunkeln leuchten die Augen von Schütze und Gegner. Und noch ein Paar.",
  momente: [0.5, 0.94, 1.2],
  szene: {
    dur: K.ENDE, still: 1.2, hoch: 400, ball: true, react: { opp: "ezWeg", me: "ezWeg" }, reaktionen: { ezWeg: () => ({ dy: -9000, feet: true }) },
    back(c, s) {
      const n = smooth(s.t / 0.08) * (1 - smooth((s.t - HELL) / 0.05));
      // Licht an: Auf den Rängen sitzen lauter Nilpferde mit Partyhut
      if (s.t > HELL) for (const [y, n, gr, vers] of [[70, 11, 0.8, 0.5], [296, 10, 1.05, 0]]) {
        c.save(); c.lineJoin = c.lineCap = "round"; c.beginPath(); c.rect(-400, y - 400, W + 800, 400); c.clip();
        for (let i = -1; i <= n; i++) { const j = i + 20 + (vers ? 2 : 0), h = back((s.t - HELL - (j * 7 % 5) * 0.012) / 0.1) * (1 - smooth((s.t - 1.55) / 0.05)); at(c, (i + 0.5 + vers) * W / n, y - 8 + 200 * gr * (1 - h), 0, gr, () => fan(c, j)); }
        c.restore();
      }
      feld(c, s, () => { c.globalAlpha *= n * 0.95; c.fillStyle = lin(c, -900, 120, [[0, "#0a0d35"], [0.6, NACHT], [1, "#0c1140"]]); c.fillRect(-2500, -1600, 6000, 2600); });
    },
    front(c, s, a) {
      const t = s.t, k = t - AN, licht = k >= 0, auf = licht ? back(k / 0.15) : 0, steck = smooth((t - EIN) / 0.09), tag = smooth((t - HELL) / 0.05);
      einmal(s, "klack", 0.02, () => a.shake(10)); einmal(s, "licht", AN, () => a.shake(16)); einmal(s, "strom", HELL, () => a.shake(12));
      feld(c, s, () => {
        // Tore versinken auch im Dunkeln
        const n = smooth(t / 0.08) * (1 - tag); c.save(); c.globalAlpha *= n * 0.8; c.fillStyle = NACHT; const ww = (W - GOAL_W * 2) / s.gr; for (const x of [-GOAL_W / s.gr - 60, ww - 40]) c.fillRect(x, -300 / s.gr, GOAL_W / s.gr + 100, 310 / s.gr);
        c.globalAlpha /= 0.8; for (const i of [0, 1]) fleck(c, startX(s, i), 4, 72 / s.gr, 20 / s.gr, NACHT); c.restore();
        const plopp = 1 - smooth((t - 1.54) / 0.055); if (plopp < 0.03) return;   // zum Schluss duckt sich alles weg
        const gr = 1 + 0.14 * auf, zuck = licht ? Math.sin(clamp(k / 0.14, 0, 1) * Math.PI) : 0;
        // Scheinwerfer: breites Oval, damit alle drei und die Dose Luft haben
        const rx = RX * auf, ry = RY * auf, kreis = q => q.ellipse(CX, MY, rx, ry, 0, 0, TAU);
        const LX = (236 - GOAL_W) / s.gr, LY = (-140 - G) / s.gr;   // Linse der Taschenlampe, Ecke auf der Torseite
        if (licht && rx > 1 && tag < 1) {
          c.save(); c.globalAlpha *= 1 - tag;
          // Lichtkegel: Tangenten von der Taschenlampe an das Oval
          const ux = (LX - CX) / rx, uy = (LY - MY) / ry, d = Math.hypot(ux, uy), w0 = Math.atan2(uy, ux), dw = Math.acos(Math.min(1, 1 / d)), n0 = Math.atan2(MY - LY, CX - LX) + Math.PI / 2;
          c.fillStyle = "rgba(255,214,110,.42)"; c.beginPath(); c.moveTo(LX - Math.cos(n0) * 40, LY - Math.sin(n0) * 40); c.lineTo(LX + Math.cos(n0) * 40, LY + Math.sin(n0) * 40); c.lineTo(CX + Math.cos(w0 - dw) * rx, MY + Math.sin(w0 - dw) * ry); c.lineTo(CX + Math.cos(w0 + dw) * rx, MY + Math.sin(w0 + dw) * ry); c.closePath(); c.fill();
          glow(c, CX, MY, rx * 1.35, "255,220,120", 0.5, 0.75);
          inside(c, kreis, () => {
            c.fillStyle = lin(c, MY - RY, -60, [[0, BUTTER], [1, BUTTERL]]); c.fillRect(CX - 700, -800, 1400, 1000);
            c.fillStyle = lin(c, -70, 150, [[0, "#ffd368"], [1, BUTTERD]]); c.fillRect(CX - 700, -104, 1400, 440);
            fleck(c, CX, -24, 230, 30, "rgba(150,80,40,.35)"); for (const f of [-1, 1]) fleck(c, CX + f * SEITE * gr, -32, 62, 13, "rgba(150,80,40,.35)");
            [[-330, 40, "#ff5a7a"], [-190, 40, "#4fd6d0"], [190, 44, "#ff5a7a"], [372, 30, "#8566c4"], [-20, 56, "#8566c4"], [-410, 4, "#4fd6d0"]].forEach(([x, y, f], i) => at(c, CX + x, y, i * 1.3, 1, () => shape(c, box(-9, -5, 18, 10, 2), f, null)));
          });
          c.beginPath(); kreis(c); strich(c, 10, "#fffbe0"); c.restore();
        }
        // Blick: erst einander, dann hoch zum dritten Paar, dann alle zu uns, am Ende verlegen zum Stecker
        const hoch = smooth((t - 0.6) / 0.14), blz = (m, d = 0.045) => Math.max(0, 1 - Math.abs(t - m) / d), alle = clamp(blz(0.99, 0.04) * 1.6, 0, 1), vor = t > 0.985;
        const schieb = smooth((t - 0.48) / 0.3), lehn = 0.09 * smooth((t - 0.6) / 0.3);
        const leute = [[s.i, -1], [1 - s.i, 1]].map(([i, f]) => ({ i, f, dir: -f, x: mix(startX(s, i), CX + f * SEITE * (licht ? gr : 1), schieb), zu: Math.max(clamp(blz(f < 0 ? 0.2 : 0.27) * 1.5, 0, 1), alle) }));
        if (!licht) {
          const da = smooth((t - 0.04) / 0.1);
          for (const p of leute) at(c, p.x, TIEF * schieb, 0, 1.4, () => {
            c.save(); c.globalAlpha *= da; umriss(c, p.i === s.i ? s.ch : s.gegner, p.dir, ["#ff9a4d", "#5fe6ff"][p.i]); c.restore();
            augenpaar(c, p.dir, { dunkel: true, zu: p.zu, px: vor ? 0 : -p.f * mix(0.75, 0.7, hoch), py: vor ? 0.02 : -0.95 * hoch }, 1.68);
          });
          // Drittes Paar: beugt sich neugierig herab, darum riesig; beim Zwinkern zuckt es zurück
          if (t > 0.52) {
            const o3 = back((t - 0.52) / 0.15), rueck = smooth((t - 0.97) / 0.05), g3 = mix(2.25, 1.2, rueck), y3 = mix(-290, -400, rueck), sieht = vor ? 0 : Math.sin(clamp((t - 0.66) / 0.3, 0, 1) * TAU);
            at(c, CX, y3, 0, g3, () => {
              for (const f of [-1, 1]) auge(c, f * 39, 0, NR, { dunkel: true, zu: Math.max(1 - clamp(o3, 0, 1), alle), px: -sieht * 0.9, py: vor ? 0.02 : 0.75 });
            });
            // Schmatz: neben ihm schrumpft eine Melonenscheibe Biss für Biss
            const b = t < 0.72 ? 0 : t < 0.86 ? 1 : 2, tb = [0.56, 0.72, 0.86][b], pop = Math.sin(clamp((t - tb) / 0.1, 0, 1) * Math.PI), mx = CX + 262, my = -306;
            glow(c, mx, my - 30, 150, "255,90,110", 0.5 * smooth((t - 0.56) / 0.1));
            at(c, mx, my, -0.1 + pop * 0.12, 1.35 * back((t - 0.56) / 0.13) * (1 + 0.12 * pop), () => { scheibe(c, b); });
            if (b) for (let i = 0; i < 5; i++) { const q = (t - tb) / 0.16; if (q < 1) fleck(c, mx + 20 + (i - 2) * 34 * q, my - 74 - 46 * q + 80 * q * q + i % 2 * 10, 6 * (1 - q), 6 * (1 - q), "#ff6f84"); }
          }
        } else {
          c.save(); if (k < 0.12) { c.beginPath(); kreis(c); c.clip(); }
          c.translate(CX, TIEF); c.translate(0, 40 * (1 - plopp)); c.scale(gr * (1 + 0.03 * zuck) * plopp, gr * (1 - 0.05 * zuck) * plopp);
          const seh = smooth((t - EIN + 0.03) / 0.06) * (1 - tag), o = { zu: 0, px: -0.95 * seh, py: 0.02, ohr: Math.sin(k * 40) * 0.25 * Math.exp(-k * 9) };
          const hx = mix(-250, DOSE[0] + 48, steck), hy = DOSE[1] + Math.sin(k * 34) * 6 * Math.exp(-k * 8);
          mast(c, tag); dose(c, tag * 0.9 * (1 - smooth((t - HELL - 0.06) / 0.1))); kabelHinten(c, hx, hy);
          bein(c, 1); bein(c, -1); wickel(c); c.translate(0, -16); rumpf(c, s, t < HELL); c.translate(0, 16);
          // Arm mit dem gezogenen Stecker, hinter dem Kopf
          arm(c, q => { q.moveTo(-122, -178); q.bezierCurveTo(-190, -160, hx + 12, -190, hx + 2, hy + 26); }); ansatz(c, -110, -176, 0.1);
          stecker(c, hx, hy, smooth((steck - 0.45) / 0.5));
          at(c, hx + 6, hy + 2, 0, 1, () => { form(c, ell(2, 4, 27, 30), FL, () => fleck(c, 8, -12, 12, 9, FLL)); for (const y of [-13, 3, 19]) shape(c, ell(-21, y, 9, 8), "#fff1dc", INK, 3.5); });
          if (steck < 0.05) { c.beginPath(); for (const u of [-1, 0, 1]) { c.moveTo(-350 + Math.abs(u) * 3, hy + u * 17 - 0); c.lineTo(-368 + Math.abs(u) * 3, hy + u * 25); } strich(c, 5, INK); }
          c.translate(0, -16); kopf(c, o, t, Math.sin(k * 30) * 0.15 * Math.exp(-k * 7)); c.translate(0, 16);
          for (const p of leute) at(c, p.f * SEITE, 2, -p.f * lehn, 1, () => spieler(c, p.i === s.i ? s.ch : s.gegner, [COL.p1, COL.p2][p.i], p.dir, { ...o, lid: "#e8b48e" }));
          c.translate(0, -16); 
          arm(c, q => { q.moveTo(118, -164); q.quadraticCurveTo(200, -140, 226, -190); }); ansatz(c, 108, -164, 0.3); at(c, 232, -232 + Math.sin(k * 26) * 5 * Math.exp(-k * 6), 0.05, 1, () => melone(c, 2)); finger(c, 228, -207, Math.PI); c.translate(0, 16);
          if (t >= HELL) { const q = clamp((t - HELL) / 0.17, 0, 1), y = q < 0.55 ? mix(-143, -30, (q / 0.55) ** 2) - Math.sin(q / 0.55 * Math.PI) * 16 : -30 - Math.sin((q - 0.55) / 0.45 * Math.PI) * 34; drawBall(c, s.skin, 26 * q, y, 38, 0.5 + q * 2); }  // Ball ploppt aus der Falte
          tropfen(c, 112, -376, back((k - 0.05) / 0.12)); tropfen(c, SEITE + 84, -112, back((k - 0.08) / 0.12));
          c.restore();
          const da = back((k + 0.02) / 0.1) * (1 - tag); if (da > 0.02) at(c, LX, LY, Math.atan2(MY - LY, CX - LX) - 0.12, 0.95, () => { c.translate(-240 * (1 - da), 0); lampe(c); });
        }
      });
    },
  },
};
