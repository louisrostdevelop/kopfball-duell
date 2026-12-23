// Popcorn-Ball: Zwei Maiskörner poppen links und rechts vom Ball und starren ihn an. Er will auch, wird rot, schwillt an ... POPP: riesig und selig. Zum Schluss geht er in die Hocke und hüpft aus dem Bild
import { GOAL_W, INK, L, TAU, W, at, auge, aus, back, blit, box, clamp, drawBall, einmal, ell, eo, feld, frei, inside, layer, lin, mix, poly, rohr, shape, smooth, star, strich, welt } from "/skizzen/h.js";

const P = 0.82, PLOPP = 1.18, AB = 1.29, SPRUNG = 1.36;   // Knall, Korn über dem Gegnerkopf poppt, Hocke, Absprung
const BODEN = -66, HAND = [192, -236];     // Pfannenboden, erhobene Hände des Riesen
const BREIT = 228;                         // halbe Breite, die frei bleiben muss
const KERNE = [{ f: -1, t: 0.36 }, { f: 1, t: 0.47 }];
const CREME = "#ffe9b4", MUND = "#7a2036";

// ---------- Popcorn ----------
const kreise = l => q => { for (const [x, y, r] of l) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } };
const fuenfeck = (x, y, r, w) => poly(Array.from({ length: 5 }, (_, k) => [x + Math.cos(w + k * TAU / 5) * r, y + Math.sin(w + k * TAU / 5) * r]));
/** Flocke aus Bollen [x, y, r]: eine Kontur außen, jeder Bollen mit warmer Schattensichel */
function flocke(q, l, lw) {
  q.beginPath(); kreise(l)(q); strich(q, lw * 2, INK);
  for (const [x, y, r] of l) inside(q, ell(x, y, r), () => {
    q.fillStyle = "#f0bd5e"; q.fillRect(x - r, y - r, 2 * r, 2 * r);
    shape(q, ell(x - r * 0.1, y - r * 0.13, r * 0.95), CREME, null); shape(q, ell(x - r * 0.17, y - r * 0.22, r * 0.78), "#fffaf0", null);
  });
}
const KLEIN = [[[-9, 5, 12], [10, 6, 11], [-6, -9, 11], [8, -8, 12], [0, 0, 9]], [[-12, 0, 11], [11, 3, 12], [0, -11, 13], [-1, 9, 11]], [[-7, -8, 13], [10, -5, 10], [4, 9, 12], [-11, 7, 9], [2, 0, 8]]];
const klein = n => layer("pb-klein" + n % 3, -30, -30, 30, 30, q => { flocke(q, KLEIN[n % 3], 3.5); shape(q, ell(n % 3 * 3 - 2, 3, 4, 2.6, 0.5), "#c97f22", null); }, 1.8);
/** Körper mit Fußballflecken: ungleiche Lappen mit tiefen Einschnitten, in den Kerben schaut die Kornschale heraus */
const riese = () => layer("pb-riese", -204, -200, 204, 184, q => {
  const lappen = [[-62, 108, 52], [38, 122, 56], [112, 84, 44], [-134, 52, 47], [154, 12, 42], [-118, -52, 60], [98, -84, 56], [-28, -128, 58], [48, -154, 32], [-172, -8, 26], [0, 4, 112]];
  flocke(q, lappen, 6);
  inside(q, kreise(lappen), () => {
    q.fillStyle = lin(q, 10, 178, [[0, "rgba(226,140,30,0)"], [1, "rgba(226,140,30,.72)"]]); q.fillRect(-204, 10, 408, 174);
    for (const [x, y, w, h, d] of [[-78, -100, 21, 10, 0.9], [66, -122, 17, 9, -0.9], [138, -36, 19, 9, 1.1], [-140, 8, 17, 9, -0.2], [-104, 92, 20, 10, 1], [82, 112, 18, 9, -1.1]]) { shape(q, ell(x, y, w, h, d), "#c97f22", "#8a4a12", 4); shape(q, ell(x - 3, y - 3, w * 0.45, h * 0.35, d), "#f3b04a", null); }
    for (const [x, y, r, w] of [[-20, -112, 36, 1.4], [-168, -70, 42, 0.5], [152, -92, 44, 2.6], [-170, 84, 42, -0.3], [178, 46, 38, 3.4]]) shape(q, fuenfeck(x, y, r, w), "#28304d", INK, 5);
    shape(q, ell(-29, -124, 11, 5, -0.4), "rgba(255,255,255,.3)", null);
  });
});
/** Offene Hand von der Seite, trägt auf der Fläche: Finger nach außen, Daumen innen */
const hand = col => layer("pb-hand" + col, -44, -36, 62, 40, q => {
  const finger = [[[-6, 4], [-24, -4], [-29, -20]], [[6, -2], [32, -2], [44, -18]], [[6, 6], [34, 8], [49, -4]], [[2, 13], [28, 18], [42, 10]]];
  const zug = (l, w, f) => { q.beginPath(); for (const [a, b, e] of l) { q.moveTo(...a); q.quadraticCurveTo(...b, ...e); } strich(q, w, f); };
  shape(q, ell(0, 6, 20, 17), INK, INK, 9); zug(finger, 23, INK);
  shape(q, ell(0, 6, 20, 17), col, null); for (const f of finger) { zug([f], 17, INK); zug([f], 14, col); }
  shape(q, ell(0, 6, 16, 13), col, null); shape(q, box(-19, 17, 38, 14, 7), "#fff", INK, 4.5);
}, 1.3);
/** Comic-Knall hinter der Pointe, k = Zeit seit dem Knall, sy < 1 macht ihn flach */
const knall = (c, x, y, r, k, sy = 1) => { if (k < 0 || k > 0.22) return; const g = eo(k / 0.05) * smooth((0.22 - k) / 0.1), w = -Math.PI / 2; shape(c, star(x, y, r * 0.72 * g, r * 1.12 * g, 13, w, sy), "#ffd23f", INK, L); shape(c, star(x, y, r * 0.5 * g, r * 0.8 * g, 13, 0, sy), "#fff", null); };
/** Dampf- oder Staubwolke, wächst nach rechts oben (r < 0: nach links) */
function wolke(c, x, y, r, col = "#fff", dunkel = "#c9d6ea") {
  const g = Math.abs(r), l = [[-0.75, 0.2, 0.55], [0, -0.2, 0.8], [0.8, 0.05, 0.6], [0.1, 0.35, 0.6]].map(([u, v, q]) => [x + u * r, y + v * g, q * g]); if (g < 2) return;
  shape(c, kreise(l), INK, INK, 9); shape(c, kreise(l), dunkel, null);
  shape(c, kreise(l.map(([u, v, q]) => [u - q * 0.08, v - q * 0.2, q * 0.8])), col, null);
}

/** Maiskorn (auf = false) oder gepopptes Kerlchen; Fuß bei 0,0, blick -1..1, froh 0..1 hebt die Arme */
function kern(c, auf, blick, froh) {
  if (auf) {
    rohr(c, q => { for (const f of [-1, 1]) { q.moveTo(f * 24, -28); q.lineTo(f * 46, mix(-14, -60, froh)); } }, 6, CREME);
    blit(c, layer("pb-kerl", -48, -84, 48, 8, q => flocke(q, [[-19, -18, 17], [18, -18, 18], [-21, -44, 18], [21, -45, 18], [0, -58, 18], [0, -32, 24]], 4), 1.3));
  } else blit(c, layer("pb-korn", -36, -78, 36, 8, q => {
    const form = u => { u.moveTo(0, -72); u.bezierCurveTo(24, -66, 34, -30, 27, -10); u.quadraticCurveTo(0, 8, -27, -10); u.bezierCurveTo(-34, -30, -24, -66, 0, -72); u.closePath(); };
    shape(q, form, "#ffc21a", null);
    inside(q, form, () => { shape(q, ell(4, -2, 34, 14), "#e88f12", null); shape(q, ell(0, -70, 16, 11), "#fff0b8", null); shape(q, ell(-19, -44, 4, 13, 0.2), "rgba(255,255,255,.7)", null); });
    shape(q, form, null, INK, L);
  }, 1.3));
  for (const f of [-1, 1]) auge(c, f * 13 + blick * 4, -42, 12, blick * 0.42);
  if (auf) shape(c, q => { q.arc(blick * 5, -24, 8, 0, froh > 0.5 ? Math.PI : TAU); q.closePath(); }, MUND, INK, 3);
  else { c.beginPath(); c.moveTo(blick * 5 - 6, -22); c.lineTo(blick * 5 + 6, -22); strich(c, 4, INK); }
}

// ---------- Köpfe ----------
export const react = {
  // Gegner: ein Nachzügler titscht auf den Kopf, poppt darüber in der Luft und landet als Mütze. Dicht am Tor springt er zum Feld hin, frei vom Netz
  popkorn: (p, r, k, e) => {
    const q = clamp(k / 0.14, 0, 1), flug = clamp((k - 0.17) / 0.25, 0, 1), auf = k - 0.26, plopp = auf > 0, da = k - 0.42, links = p.x < W / 2;
    const nah = clamp((330 - (links ? p.x - GOAL_W : W - GOAL_W - p.x)) / 180, 0, 1) * (links ? 1 : -1);
    const stoss = da > 0 ? da : k > 0.14 && k < 0.24 ? k - 0.14 : 9, sq = Math.exp(-stoss * 9) * Math.sin(stoss * 32) * 0.14;
    const x = p.x + nah * r * mix(0.7, 1.05, Math.sin(flug * Math.PI)), y = p.y - r * (0.9 - 0.14 * flug) - (1 - q * q) * 170 - Math.sin(flug * Math.PI) * r * 1.5;
    return {
      mood: plopp ? "happy" : "sad", rot: sq * 0.3, dy: Math.max(0, sq) * 40 - (da > 0 ? Math.abs(Math.sin(da * 13)) * 7 * e : 0),
      back: c => knall(c, x, y - r * 0.8, r * (2.4 - Math.abs(nah) * 0.7), auf),
      front: c => at(c, x, y, (q - 1) * 2 + nah * 0.12 * flug, 1, () => {
        const g = r / 40 * (plopp ? mix(1.1, 1.5, back(auf / 0.12)) : 1.1 * smooth(k / 0.05));
        c.globalAlpha = plopp ? Math.min(1, e * 4) : 1; at(c, 0, 0, 0, Math.max(0.1, g * (1 + sq)), () => kern(c, plopp, 0, plopp ? 1 : 0), Math.max(0.1, g * (1 - sq)));
      }),
    };
  },
  // Schütze: hüpft vor Freude
  popfreude: (p, r, k, e) => ({ mood: "happy", dy: -Math.abs(Math.sin(k * 12.5)) * 22 * e, rot: Math.sin(k * 12.5) * 0.1 * e }),
};

// ---------- Szene ----------
/** Popcornfontäne: wenige große Stücke im Bogen über die Schultern des Riesen, sie bleiben als Häufchen neben der Pfanne liegen. t0 = Zeit des Wurfs */
const STUECKE = [[-196, 1.7, 0], [198, 1.45, 0.03], [-240, 1.05, 0.06], [232, 0.9, 0.09]];
function fontaene(c, t, t0, weg) {
  STUECKE.forEach(([x, gr, spaet], i) => {
    const e = t - t0 - spaet, z = clamp(e / 0.42, 0, 1), h = clamp((e - 0.42) / 0.16, 0, 1), hops = Math.sin(clamp((t - SPRUNG) / 0.16, 0, 1) * Math.PI) * 34; if (e <= 0) return;
    at(c, x * (z * 0.92 + h * 0.08), mix(-170, 4 - gr * 16, z) - 1000 * z * (1 - z) - 90 * h * (1 - h) - hops, i + (z + h * 0.2) * Math.sign(x) * 6, gr * weg, () => blit(c, klein(i)));
  });
}
/** Beim Absprung reißt der Riese Popcorn aus der Pfanne mit, k = Zeit seit dem Absprung */
function schweif(c, k) {
  if (k > 0) for (const [i, [x, h, gr]] of [[-120, 250, 1.3], [-52, 390, 1.6], [36, 300, 1.1], [104, 360, 1.5]].entries()) { const z = k / 0.24; if (z < 1) at(c, x * (0.6 + z * 0.9), -70 - 4 * h * z * (1 - z), i + z * 5, gr, () => blit(c, klein(i))); }
}
/** Pfanne: teil 0 Rand hinten, 1 Wand vorn; 0,0 = Mitte am Boden, beule 0..3 drückt die Wand nach außen */
const pfanne = (c, teil, beule) => blit(c, layer("pb-pfanne" + teil + beule, -212, -112, 212, -4, q => {
  if (!teil) {
    for (const f of [-1, 1]) rohr(q, u => { u.moveTo(f * 146, -76); u.bezierCurveTo(f * 188, -88, f * 188, -36, f * 138, -46); }, 12, "#ffd23f");
    shape(q, ell(0, -84, 158, 20), "#ffa25c", INK, L + 1); shape(q, ell(0, -80, 141, 13), "#8a2f1c", null); return;
  }
  const b = beule * 17, wand = u => { u.moveTo(-158, -84); u.bezierCurveTo(-143, -57, 143, -57, 158, -84); u.bezierCurveTo(158 + b, -48, 146 + b, -18, 118, -16); u.quadraticCurveTo(0, -16 + b * 0.35, -118, -16); u.bezierCurveTo(-146 - b, -18, -158 - b, -48, -158, -84); u.closePath(); };
  shape(q, wand, "#ff7a1f", null);
  inside(q, wand, () => {
    shape(q, box(-200, -28, 400, 24, 0), "#d9540f", null);
    for (const [x, y] of [[-122, -48], [-75, -40], [-25, -45], [25, -40], [75, -45], [122, -45]]) shape(q, ell(x * (1 + beule * 0.03), y, 8 + beule), "#fff", null);
    q.beginPath(); q.moveTo(-158, -82); q.bezierCurveTo(-143, -55, 143, -55, 158, -82); strich(q, 15, "#ffa25c");
  });
  shape(q, wand, null, INK, L + 1);
}));
/** Züngelnde Flammen vor dem Pfannenboden: rot außen, gelb innen, die Spitzen schwingen */
function flammen(c, t, heiss) {
  const zunge = (x, b, h, w) => q => { q.moveTo(x - b, 0); q.bezierCurveTo(x - b * 1.35, -h * 0.45, x + w * 0.2 - b * 0.1, -h * 0.5, x + w, -h); q.bezierCurveTo(x + w * 0.4 + b * 0.75, -h * 0.62, x + b * 1.4, -h * 0.4, x + b, 0); q.quadraticCurveTo(x, 9, x - b, 0); q.closePath(); };
  for (const i of [0, 4, 1, 3, 2]) {
    const x = (i - 2) * 51, h = (i % 2 ? 34 : 44) + 7 * Math.sin(t * 19 + i * 2.1) + heiss * 16, w = 9 * Math.sin(t * 13 + i * 1.7);
    shape(c, zunge(x, 21, h, w), "#ff4a1c", INK, 4.5); shape(c, zunge(x, 11, h * 0.58, w * 0.5), "#ffd23f", null);
  }
}
/** Staub rollt nach links und rechts unter der Pfanne hervor, k = Zeit seit dem Stoß */
function rollstaub(c, k) {
  if (k <= 0 || k > 0.42) return;
  for (const f of [-1, 1]) for (const [weit, r, y] of [[22, 19, -22], [44, 14, -12], [-8, 23, -10]]) wolke(c, f * (128 + weit * eo(k / 0.35)), y - k * 30, f * r * eo(k / 0.08) * smooth((0.42 - k) / 0.24), "#fff6dc", "#dcc08a");
}
/** Der Ball vor dem Knall: d = Druck 0..1, blick zu den Nachbarn */
function ballgesicht(c, s, d, blick, lebt) {
  drawBall(c, s.skin, 0, -52, 52, 0.3);
  c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha *= d; shape(c, ell(0, -52, 50), "#ff2a1c", null); c.globalCompositeOperation = "source-over"; c.globalAlpha *= 0.4; c.fill(); c.restore();   // multiply: die Ballflecken bleiben sichtbar
  if (d < 0.15) {
    for (const f of [-1, 1]) auge(c, f * 18 + blick * 6, -62, 16, blick * 0.42);
    shape(c, ell(blick * 8, -32, 6, 7), MUND, INK, 3); return;
  }
  // zusammengekniffene Augen, pralle Backen, Wellenmund
  c.beginPath(); for (const f of [-1, 1]) { c.moveTo(f * 33, -78); c.lineTo(f * 11, -66); c.lineTo(f * 33, -56); } strich(c, 14, "#fff"); strich(c, 6, INK);
  for (const f of [-1, 1]) shape(c, ell(f * 32, -34, 13 + 6 * d, 11 + 5 * d), "#ff9a86", INK, 3.5);
  c.beginPath(); c.moveTo(-13, -34); c.quadraticCurveTo(-6, -41, 0, -34); c.quadraticCurveTo(6, -27, 13, -34); strich(c, 5, INK);
  // Dampf pfeift aus den Ohren
  for (const f of [-1, 1]) for (const o of [0, 0.5]) { const q = (s.t * 4.5 * lebt + o + 0.3) % 1; wolke(c, f * (58 + q * 34), -76 - q * 22, f * (6 + 13 * Math.sin(q * Math.PI)) * d); }
}
/** Der Riese sitzt auf dem Pfannenrand, 0,0 = Pfannenboden; arm 0..1 reißt die Arme hoch, blick ungleich 0: staunt dorthin */
function held(c, s, { arm, lach, blick, wink, freunde }) {
  for (const f of [-1, 1]) {
    const x = f * mix(130, HAND[0], arm), y = mix(-60, HAND[1] - BODEN, arm) - wink(f), kette = [[0, 34], [0.36, 28], [0.7, 23], [0.98, 19]];
    // Arm aus Popcorn-Bollen, die Schulter steckt im Körper
    flocke(c, kette.map(([k, r]) => [mix(f * 112, x, k) + f * Math.sin(k * Math.PI) * 22, mix(-108, y + 26, k) + Math.sin(k * Math.PI) * 16, r]), 5);
    if (freunde) at(c, x + f * 6, y - 4 - wink(f) * 0.6, f * 0.1, 0.92, () => kern(c, true, 0, 1));
    at(c, x, y, 0, f, () => blit(c, hand(s.col)), 1);
  }
  at(c, 0, -120, 0, 0.86, () => blit(c, riese())); c.translate(0, 18);
  if (blick) for (const f of [-1, 1]) auge(c, f * 40, -160, 25, blick * 0.42);
  else { c.beginPath(); for (const f of [-1, 1]) { c.moveTo(f * 48 - 27, -150); c.quadraticCurveTo(f * 48, -192, f * 48 + 27, -150); } strich(c, 11, INK); }
  for (const f of [-1, 1]) shape(c, ell(f * 84, -122, 21, 14), "rgba(255,110,100,.6)", null);
  const mund = q => { q.moveTo(-46, -128); q.quadraticCurveTo(0, -116, 46, -128); q.quadraticCurveTo(42, -128 + lach, 0, -128 + lach); q.quadraticCurveTo(-42, -128 + lach, -46, -128); q.closePath(); };
  shape(c, mund, MUND, null); inside(c, mund, () => shape(c, ell(0, -128 + lach, 30, 20), "#ff7d8c", null)); shape(c, mund, null, INK, L + 1);
}
/** Beine: Oberschenkel liegt auf dem Rand, der Unterschenkel baumelt davor; hoch 0..1 streckt sie im Sprung */
function beine(c, s, takt, hoch) {
  for (const f of [-1, 1]) at(c, f * 62, -22 + hoch * 34, 0, f, () => {
    shape(c, ell(-4, 0, 40, 25), "rgba(176,96,16,.4)", null);
    at(c, 4, 6, 0.2 * Math.sin(takt + f) - hoch * 0.35, 1, () => {
      rohr(c, q => { q.moveTo(0, 0); q.lineTo(2, 24 + hoch * 14); }, 25, "#f6cf80"); c.translate(0, 16 + hoch * 14);
      shape(c, q => { q.moveTo(-18, 10); q.lineTo(14, 10); q.quadraticCurveTo(44, 18, 42, 36); q.lineTo(-20, 36); q.closePath(); }, s.col, INK, L); shape(c, box(-23, 33, 69, 11, 5), "#fff", INK, 4);
    });
    flocke(c, [[0, -3, 23], [-15, -8, 17]], 4.5);
  }, 1);
}

export default {
  dur: 1.6, still: 1.28, hoch: 440, ball: true, react: { opp: ["popkorn", PLOPP - 0.26], me: ["popfreude", 0.9] },
  // X ist ein Welt-Abstand zum Tor: So bleibt die Pfanne stehen, auch wenn sich s.gr mit dem Band noch ändert
  start(s) { s.X = s.ende * frei(s, [560, 530, 590, 500, 620, 470, 650, 680, 440, 710, 740, 380, 770, 800, 320, 830, 860, 260, 890, 920, 950, 980, 1010, 1040, 1070].map(x => x / s.ende), BREIT * s.ende + 24); },
  back(c, s, a) {
    const t = s.t, k = t - P, X = s.X / s.gr, lebt = a.calm ? 0 : 1, fall = Math.min(1, t / 0.19) ** 2, weg = aus(s, 0.07), sprung = t - SPRUNG;
    // Druck in drei Schüben, zuletzt quillt der Ball platt über den Rand und drückt die Pfanne auseinander
    const druck = [0.54, 0.62, 0.7].reduce((n, x) => n + (t > x ? back((t - x) / 0.08) / 3 : 0), 0), platt = back((t - 0.74) / 0.06) * (t > 0.74);
    einmal(s, "plumps", 0.19, () => { a.shake(10); });
    einmal(s, "popp", P, () => { a.shake(28); });
    feld(c, s, () => {
      c.translate(X, 0); if (k > 0) fontaene(c, t, lebt ? P + 0.03 : 0, weg);
      c.fillStyle = "rgba(0,0,20,.25)"; c.beginPath(); c.ellipse(0, 3, 166 * weg, 12, 0, 0, TAU); c.fill();
      const feder = (t0, g) => (t > t0 ? Math.sin((t - t0) * 32) * Math.exp(-(t - t0) * 11) * g : 0);
      const wackel = feder(0.19, 0.2) + feder(P, 0.2) + feder(SPRUNG, 0.34) + (k < 0 ? druck * (0.04 + lebt * Math.sin(t * 58) * 0.02) : 0), beule = k < 0 ? Math.round(clamp(druck, 0, 1) + platt * 2) : 0;
      c.translate(0, -560 * (1 - fall)); c.scale(weg * (1 + wackel), weg * (1 - wackel)); if (weg < 0.1) return;
      pfanne(c, 0, beule); inside(c, q => q.rect(-300, -600, 600, 534), () => knall(c, 0, -190, 218, k, 0.86));
      if (k <= 0) {
        const g = 1 + druck * 0.9;
        at(c, lebt * Math.sin(t * 58) * (2 + 5 * druck) * Math.min(1, druck * 2), BODEN - lebt * (druck ? 0 : Math.abs(Math.sin(t * 13)) * 9), 0, g * (1 + platt * 0.32), () => ballgesicht(c, s, clamp(druck, 0, 1), t < KERNE[0].t ? 0 : t < KERNE[1].t ? -1 : 1, lebt), g * (1 - platt * 0.16));
      }
      // Staunt zum Gegner hinüber, bis dessen Korn poppt; dann ein Freudenhüpfer, Hocke und Absprung
      const j = (t - PLOPP) / 0.09, freude = lebt && j > 0 && j < 1 ? Math.abs(Math.sin(j * Math.PI)) : 0, blick = t > 0.99 && t < PLOPP ? Math.sign(Math.abs(s.pos[1 - s.i] - welt(s, 0, 0).x) - s.X) : 0;
      const takt = lebt * Math.max(0, k) * 22, wink = f => lebt * smooth((k - 0.24) / 0.1) * (0.5 + 0.5 * f * Math.sin(takt)) * 16, hocke = smooth((t - AB) / 0.05) * (1 - smooth(sprung / 0.03)), streck = smooth((sprung + 0.01) / 0.04), hoehe = sprung > 0 ? (1800 + 11000 * sprung) * sprung / weg : 0;
      const g = eo(k / 0.05), sq = Math.exp(-k * 8) * Math.sin(k * 34) * 0.1 + (j > 0 && j < 1 ? 0.07 - freude * 0.13 : 0) * lebt + hocke * 0.2 - streck * 0.12;
      const riesig = fn => at(c, 0, BODEN - freude * 24 - hoehe, 0.06 + blick * 0.07 + lebt * Math.sin(takt / 2) * 0.03, g * (1 + sq), fn, g * (1 - sq));
      const flug = (k - 0.1) / 0.17;
      if (flug > 0 && flug < 1) for (const f of [-1, 1]) at(c, f * (mix(90, HAND[0] + 6, flug) + Math.sin(flug * Math.PI) * 62), mix(-150, HAND[1] - 4, back(flug)), f * (1 - eo(flug)) * -3, 0.92, () => kern(c, true, 0, 1));
      schweif(c, sprung);
      if (k > 0) inside(c, q => q.rect(-400, -1800, 800, 1740), () => riesig(() => held(c, s, { arm: back((k - 0.05) / 0.18) - hocke * 0.55, lach: blick ? 36 : 64 + 10 * Math.sin(t * 24) * lebt, blick, wink, freunde: flug >= 1 })));
      if (k <= 0) inside(c, q => q.rect(-400, -900, 800, 850), () => { for (const { f, t: tp } of KERNE) {
        const e = t - tp, auf = e > 0, zit = auf ? 0 : smooth((e + 0.14) / 0.14), hop = auf ? Math.sin(clamp(e / 0.17, 0, 1) * Math.PI) * 58 : 0, g = auf ? Math.max(0.4, back(e / 0.13)) * 1.25 : 1.3;
        if (auf) knall(c, f * 112, BODEN - 60, 84, e);
        // Der platte Ball quetscht sie an den Rand
        at(c, f * (104 + druck * 20 + platt * 22) + lebt * Math.sin(t * 60) * 4 * zit, BODEN - hop + 18 * platt, f * (druck * 0.2 + platt * 0.35), g * (1 + zit * 0.12), () => kern(c, auf, e > 0.1 ? -f : 0, 0), g * (1 - zit * 0.1));
      } });
      pfanne(c, 1, beule);
      if (fall === 1) flammen(c, t * lebt, k > 0 ? -1 : druck);
      if (k > 0) riesig(() => beine(c, s, takt, streck));
      if (lebt) for (const x of [0.19, P, SPRUNG]) rollstaub(c, t - x);
    });
  },
};

export const ton = ({ osc, noise }) => {
  osc("triangle", 210, 90, 0.14, 0.4, 0.19); noise(0.6, 0.12, "highpass", 4200, 0.6, 0.2);
  for (const [t, f] of [[0.36, 520], [0.47, 660]]) { osc("sine", f, f * 2, 0.07, 0.35, t); noise(0.04, 0.25, "highpass", 2600, 1, t); }
  [0.54, 0.62, 0.7].forEach((t, i) => osc("sawtooth", 150 + i * 70, 210 + i * 90, 0.08, 0.13, t));
  osc("sine", 170, 48, 0.4, 0.8, P); noise(0.22, 0.6, "bandpass", 1300, 0.7, P, 350); osc("sine", 420, 1500, 0.1, 0.35, P);
  osc("sine", 600, 1250, 0.07, 0.3, PLOPP); osc("sine", 420, 260, 0.07, 0.25, AB); osc("sine", 300, 1500, 0.17, 0.4, SPRUNG);
};
