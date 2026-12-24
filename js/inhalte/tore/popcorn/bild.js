// Popcorn-Ball: Ein Korn poppt, eins verzieht keine Miene. Der Ball hält kichernd die Luft an ... POPP, riesig und selig
import {
  ENDE, INK, TAU, auge, back, bei, blit, bogen, box, clamp, drawBall, einmal, ell, eo, feld, form, frei, gefuellt, inside, layer, lin, linie, mix, rng, rohr,
  schatten, shape, smooth, star, strich, welt, zungen,
} from "../../zeichnen.js";

const PLUMPS = 0.19;   // Pfanne landet
const PLOPP = 0.34, NIX = 0.46;   // Das eine Korn poppt, das andere bebt nur kurz
const STOESSE = [0.52, 0.58, 0.64];   // Der Ball bläst in drei Stößen die Backen auf ...
const QUILLT = 0.7, POPP = 0.82;   // ... quillt über den Rand und platzt
const FLUG = 0.33, SETZT = 0.27;   // Kerlchen ab dem Knall: beim Gegner, setzt sich (ton.js: 1.15)
const WURF = 1.02;   // Der Riese wirft die Kleinen hoch
const AB = 1.29, PUFF = 1.42;   // Er rutscht in die Pfanne zurück, Wolke
const VORHER = 1.2;   // Bis zum Knall ist alles so viel größer
const BODEN = -66, L = 5;   // Pfannenboden, Kontur
const CREME = "#ffe9b4", MUND = "#7a2036", GELB = "#ffd23f", MAIS = "#ffc21a", SCHALE = "#c97f22";

/** Wie feder(), beginnt aber bei 0 */
const wackeln = (k, ab, w) => (k > 0 ? Math.exp(-k * ab) * Math.sin(k * w) : 0);

// --- Popcorn ---
const kreise = l => q => { for (const [x, y, r] of l) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } };
/** Flocke aus Bollen [x, y, r]: eine Kontur außen, jeder Bollen mit warmer Schattensichel */
function flocke(q, l, lw) {
  q.beginPath(); kreise(l)(q); strich(q, lw * 2, INK);
  for (const [x, y, r] of l) inside(q, ell(x, y, r), () => {
    q.fillStyle = "#f0bd5e"; q.fillRect(x - r, y - r, 2 * r, 2 * r);
    shape(q, ell(x - r * 0.1, y - r * 0.13, r * 0.95), CREME, null); shape(q, ell(x - r * 0.17, y - r * 0.22, r * 0.78), "#fffaf0", null);
  });
}
/** Maiskorn, Spitze bei 0,0: oben breit mit Delle, unten heller Keim */
const kornform = form([0, -77], [22, -84, 42, -78, 42, -58], [42, -34, 25, -24, 20, -4], [18, 3, -18, 3, -20, -4], [-25, -24, -42, -34, -42, -58], [-42, -78, -22, -84, 0, -77]);
const kornfarben = q => {
  shape(q, ell(42, -36, 14, 44, 0.4), "#e88f12", null); shape(q, ell(0, 2, 30, 17), "#fff6d6", null); shape(q, ell(-24, -67, 10, 4.5, -0.4), "#fff", null);
};
/** Korn mit Gesicht: wach staunt es, sonst lässt es alles kalt (halbe Lider, gerader Mund) */
const korn = wach => layer("popcorn-korn" + wach, -50, -88, 50, 8, q => {
  gefuellt(q, kornform, MAIS, () => kornfarben(q), L);
  for (const f of [-1, 1]) {
    auge(q, f * 15, -46, 13, 0);
    if (!wach) gefuellt(q, u => { u.arc(f * 15, -46, 14.5, Math.PI, TAU); u.closePath(); }, "#f2a51a", () => {}, 4);
  }
  q.beginPath(); linie([-8, -22], [8, -22])(q); strich(q, 4.5, INK);
}, 1.4);
/** Gepopptes Kerlchen, Fuß bei 0,0; blick -1..1; froh: Arme hoch und Lachen, sonst staunt es */
const kerlchen = (blick, froh) => layer(`popcorn-kerlchen${blick}${froh}`, -58, -84, 58, 8, q => {
  rohr(q, u => { for (const f of [-1, 1]) linie([f * 24, -28], [f * 46, froh ? -60 : -14])(u); }, 6, CREME);
  flocke(q, [[-19, -18, 17], [18, -18, 18], [-21, -44, 18], [21, -45, 18], [0, -58, 18], [0, -32, 24]], 4);
  for (const f of [-1, 1]) auge(q, f * 13 + blick * 4, -42, 12, blick * 0.42);
  shape(q, u => { u.arc(blick * 5, -24, 8, 0, froh ? Math.PI : TAU); u.closePath(); }, MUND, INK, 3);
}, 1.4);
/** Loser Mais in der Pfanne */
const haufen = () => layer("popcorn-haufen", -160, -124, 160, -50, q => {
  const zufall = rng(11);
  for (let i = 0; i < 26; i++) {
    const x = (i % 13 - 6) * 22 + zufall(-5, 5), y = (i < 13 ? -80 : -66) + zufall(-5, 5);
    bei(q, x, y, zufall(-2.4, 2.4), 0.42, () => { q.translate(0, 38); gefuellt(q, kornform, MAIS, () => kornfarben(q), 9); });
  }
}, 1.4);
/** Körper des Riesen: Lappen mit Fußballflecken, dazwischen Reste der Kornschale */
const rumpf = () => layer("popcorn-rumpf", -204, -200, 204, 184, q => {
  const lappen = [[-62, 108, 52], [38, 122, 56], [112, 84, 44], [-134, 52, 47], [154, 12, 42],
    [-118, -52, 60], [98, -84, 56], [-28, -128, 58], [48, -154, 32], [-172, -8, 26], [0, 4, 112]];
  flocke(q, lappen, 6);
  inside(q, kreise(lappen), () => {
    q.fillStyle = lin(q, 10, 178, [[0, "rgba(226,140,30,0)"], [1, "rgba(226,140,30,.72)"]]); q.fillRect(-204, 10, 408, 174);
    for (const [x, y, w] of [[-78, -100, 0.9], [66, -122, -0.9], [138, -36, 1.1], [-140, 8, -0.2], [-104, 92, 1], [82, 112, -1.1]]) {
      shape(q, ell(x, y, 19, 9, w), SCHALE, "#8a4a12", 4);
    }
    for (const [x, y, r, w] of [[-20, -112, 36, 1.4], [-168, -70, 42, 0.5], [152, -92, 44, 2.6], [-170, 84, 42, -0.3], [178, 46, 38, 3.4]])
      shape(q, star(x, y, r * 0.81, r, 5, w), "#28304d", INK, 5);   // Fünfeck
  });
});
/** Arm samt offener Hand, Schulter bei 0,0; die Handfläche trägt bei 104,-84 */
const arm = col => layer("popcorn-arm" + col, -44, -120, 166, 48, q => {
  flocke(q, [[0, 0, 34], [44, 8, 29], [78, -12, 24], [98, -40, 19]], L);
  q.translate(104, -76); q.lineCap = "round";
  const finger = [[-6, 4, -24, -4, -29, -20], [6, -2, 32, -2, 44, -18], [6, 6, 34, 8, 49, -4], [2, 13, 28, 18, 42, 10]], ballen = ell(0, 6, 20, 17);
  const zug = (l, w, f) => { q.beginPath(); for (const [x, y, ...rest] of l) linie([x, y], rest)(q); strich(q, w, f); };
  shape(q, ballen, INK, INK, 9); zug(finger, 23, INK); shape(q, ballen, col, null);
  for (const f of finger) { zug([f], 17, INK); zug([f], 14, col); }
  shape(q, ell(0, 6, 16, 13), col, null); shape(q, box(-19, 17, 38, 14, 7), "#fff", INK, 4.5);
}, 1.2);
/** Bein: liegt auf dem Pfannenrand und baumelt davor */
const bein = col => layer("popcorn-bein" + col, -52, -42, 56, 62, q => {
  q.lineCap = "round"; rohr(q, linie([6, 4], [8, 28]), 25, "#f6cf80");
  shape(q, form([-12, 26], [20, 26], [50, 32, 48, 50], [-14, 50]), col, INK, L);
  shape(q, box(-17, 46, 69, 11, 5), "#fff", INK, 4);
  flocke(q, [[-26, -12, 19], [-8, -10, 22], [7, 0, 20]], 4.5);
}, 1.2);

// --- Beiwerk ---
/** Comic-Knall, k = Zeit seit dem Knall */
function knall(c, x, y, r, k) {
  if (k < 0 || k > 0.22) return;
  const g = r * eo(k / 0.05) * smooth((0.22 - k) / 0.1);
  shape(c, star(x, y, 0.72 * g, 1.12 * g, 13, undefined, 0.9), GELB, INK, L); shape(c, star(x, y, 0.5 * g, 0.8 * g, 13, 0, 0.9), "#fff", null);
}
/** Wolke; r < 0: gespiegelt */
const dampfwolke = (c, x, y, r) => r && bei(c, x, y, 0, r / 40, () => blit(c, layer("popcorn-wolke", -62, -58, 66, 48, q => {
  const l = [[-30, 8, 22], [0, -8, 32], [32, 2, 24], [4, 14, 24]];
  shape(q, kreise(l), INK, INK, 9); shape(q, kreise(l), "#d5cfc4", null);
  shape(q, kreise(l.map(([x0, y0, r0]) => [x0 - r0 * 0.08, y0 - r0 * 0.2, r0 * 0.8])), "#fff", null);
}, 1.5)), Math.abs(r) / 40);
/** Staub rollt nach beiden Seiten, k = Zeit seit dem Stoß */
function rollstaub(c, k) {
  if (k > 0 && k < 0.42) for (const f of [-1, 1])
    dampfwolke(c, f * (124 + 40 * eo(k / 0.35)), -12 - k * 30, f * 21 * eo(k / 0.08) * smooth((0.42 - k) / 0.24));
}
/** Was in der Pfanne steckt, endet am Rand */
const ueberRand = (c, fn) => inside(c, q => q.rect(-400, -900, 800, 840), fn);
/** Pfanne, 0,0 = Mitte am Boden: Öffnung oder Wand vorn */
const pfanne = (c, vorn) => blit(c, layer("popcorn-pfanne" + vorn, -184, -116, 184, -8, q => {
  if (!vorn) { shape(q, ell(0, -84, 174, 26), "#aebbdc", INK, L + 1); shape(q, ell(0, -80, 157, 19), "#1d2338", null); return; }
  const kante = [[174, -84], [164, -50, -164, -50, -174, -84]];
  gefuellt(q, form(...kante, [-146, -30], [-138, -14, -112, -14], [112, -14], [138, -14, 146, -30]), "#56648f", () => {
    q.fillStyle = "#3a4568"; q.fillRect(-184, -30, 368, 24); shape(q, ell(-104, -40, 30, 6, 0.16), "#8896c2", null);
    q.beginPath(); linie(...kante)(q); strich(q, 17, "#aebbdc");
  });
}));
/** Stiel mit Aufhängeloch, Ansatz bei 0,0, zeigt nach rechts */
const stiel = col => layer("popcorn-stiel" + col, -14, -26, 186, 26, q => {
  shape(q, box(-8, -11, 52, 22, 5), "#aebbdc", INK, L);
  gefuellt(q, form([34, -12], [100, -15, 152, -20], [180, -20, 180, 0], [180, 20, 152, 20], [100, 15, 34, 12]), col, () => {
    q.fillStyle = "rgba(0,0,30,.22)"; q.fillRect(30, 5, 156, 20); shape(q, box(48, -10, 84, 5, 2), "rgba(255,255,255,.6)", null);
  }, L + 1);
  shape(q, ell(156, 0, 9, 7), "#1d2338", INK, 4);
}, 1.2);
/** Züngelnde Flammen vor dem Pfannenboden */
const flammen = (c, t, heiss) => zungen(c, [0, 1, 2, 3, 4].map(i => ({ x: (i - 2) * 51, w: 21, h: (i % 2 ? 36 : 47) + heiss * 16, p: i * 2.1 })),
  t * 1.4, ["#ff4a1c", GELB, "#fff3b0"]);

// --- Ball und Riese ---
/** Der Ball vor dem Knall: d = Luft in den Backen 0..1, blick zu den Nachbarn */
function ball(c, s, d, blick) {
  drawBall(c, s.skin, 0, -52, 52, 0.3);
  if (d < 0.15) {
    for (const f of [-1, 1]) auge(c, f * 19 + blick * 6, -62, 19, blick * 0.42);
    shape(c, ell(blick * 8, -32, 6, 7), MUND, INK, 3); return;
  }
  // Rosa über das Ballmuster, Lachaugen, pralle Backen, zugekniffener Mund, Lachtränen
  c.save(); c.globalAlpha *= d * 0.85; c.globalCompositeOperation = "multiply"; shape(c, ell(0, -52, 50), "#ff8d9c", null); c.restore();
  c.beginPath(); for (const f of [-1, 1]) linie([f * 23 - 13, -62], [f * 23, -86, f * 23 + 13, -62])(c); strich(c, 14, "#fff"); strich(c, 6.5, INK);
  for (const f of [-1, 1]) {
    const x = f * (25 + 13 * d), backe = ell(x, -33, 10 + 13 * d, 9 + 11 * d);
    shape(c, backe, "#ff9aa2", INK, 3.5); shape(c, ell(x - 6, -41, 6, 3.5, -0.4), "#fff", null);
    const q = (s.t * 4 + (f > 0 ? 0.5 : 0)) % 1;
    bei(c, f * (46 + q * 32), -72 - bogen(q) * 18 + q * 12, -f * (0.9 - q * 1.6), bogen(q) * d, () => shape(c, form([0, -13], [13, 7, 0, 8], [-13, 7, 0, -13]), "#6fdcff", INK, 3));
  }
  c.beginPath(); linie([-9, -31], [-4, -22, 0, -28], [4, -22, 9, -31])(c); strich(c, 5, INK);
}
/** Der Riese, 0,0 = Pfannenboden; hoch 0..1: Arme schnellen heraus, wurf = Höhe von Kerlchen und Korn über den Händen */
function riese(c, s, { hoch, wurf, wipp, staunt, lach }) {
  for (const f of [-1, 1]) bei(c, f * 104, -98, f * ((hoch - 1) * 0.6 + wurf * 0.002) + wipp * 0.1, f * hoch, () => {
    bei(c, 110, -80 - wurf, wurf * 0.012, 0.92, () => blit(c, f < 0 ? kerlchen(0, true) : korn(false))); blit(c, arm(s.col));
  }, hoch);
  bei(c, 0, -120, 0, 0.86, () => blit(c, rumpf()));
  if (staunt) for (const f of [-1, 1]) auge(c, f * 42, -142, 26, 0);
  else { c.beginPath(); for (const f of [-1, 1]) linie([f * 48 - 27, -132], [f * 48, -174, f * 48 + 27, -132])(c); strich(c, 11, INK); }
  for (const f of [-1, 1]) shape(c, ell(f * 84, -104, 21, 14), "rgba(255,110,100,.6)", null);
  const y = lach - 110;
  gefuellt(c, form([-46, -110], [0, -98, 46, -110], [42, y, 0, y], [-42, y, -46, -110]), MUND, () => shape(c, ell(0, y, 30, 20), "#ff7d8c", null), L + 1);
}

// --- Köpfe ---
/** Gegner: erschrickt; ein Kerlchen landet auf seinem Kopf und steckt ihn mit dem Lachen an */
function mitlachen(p, r, k, e, s) {
  if (s.t < POPP) return null;
  const da = s.t - POPP - FLUG, q = clamp(1 + da / SETZT, 0, 1), schreck = bogen((s.t - POPP) / 0.2) * 34;
  const start = welt(s, s.X / s.gr, -200), seite = Math.sign(p.x - start.x) * 235 * s.gr, g = r / 40 * mix(0.6, 1.05, q);
  const hops = da > 0.2 ? Math.abs(Math.sin((da - 0.2) * 13)) * 7 : 0;
  const x = mix(start.x + seite, p.x, q), y = mix(start.y, p.y - r * 0.9, q) - bogen(q) * 130 + schreck;   // front geht mit dy mit
  return {
    mood: da > 0 ? "happy" : "sad", dy: -hops - schreck, feet: true,
    front(c) {
      c.save(); c.globalAlpha *= s.deck;
      bei(c, x, y, (1 - q) * 5 + (s.t > AB ? 0.2 * Math.sin((s.t - AB) * 45) : 0), g, () => blit(c, kerlchen(0, true))); c.restore();
    },
  };
}
/** Schütze hüpft ab dem Knall; bei s.t = still steht er gerade am Boden */
function freude(p, r, k, e, s) {
  const h = Math.sin((s.t - POPP) * TAU / 0.46);
  return s.t < POPP ? null : { mood: "happy", dy: -Math.abs(h) * 22, feet: true, rot: h * 0.1 };
}

// --- Ablauf ---
/** Bis zum Knall: Ein Korn poppt, der Ball schwillt an und quillt zuletzt (platt) über den Rand */
function vorher(c, s, druck, platt, zitter) {
  const t = s.t, e = t - PLOPP, g = 1.2 + druck * 0.75, hops = druck ? 0 : Math.abs(Math.sin(t * 13)) * 9;
  ueberRand(c, () => blit(c, haufen()));
  bei(c, zitter * 6 * druck, BODEN - hops, 0, g * (1 + platt * 0.14), () => ball(c, s, druck, e < 0 ? 0 : t < NIX - 0.06 ? -1 : 1), g);
  ueberRand(c, () => {
    const aussen = 112 + druck * 8, neigung = druck * 0.12 + platt * 0.1;
    knall(c, -112, BODEN - 60, 84, e);
    if (e < 0) bei(c, -aussen, BODEN, 0, 1.5, () => blit(c, korn(true)));
    else bei(c, -aussen, BODEN - bogen(e / 0.17) * 58, -neigung, Math.max(0.4, back(e / 0.13)) * 1.35, () => blit(c, kerlchen(e > 0.1 ? 1 : 0, false)));
    bei(c, aussen + zitter * 6 * bogen((t - NIX + 0.08) / 0.12), BODEN, neigung, 1.5, () => blit(c, korn(false)));
  });
}
/** Nach dem Knall: Er wippt, wirft die Kleinen hoch und rutscht am Ende bis zu den Augen in die Pfanne */
function nachher(c, s, k, lebt) {
  const t = s.t, rutsch = smooth((t - AB) / 0.09), wipp = lebt * Math.sin(k * 14), g = eo(k / 0.05);
  const wurf = lebt * bogen((t - WURF) / 0.22), sq = wackeln(k, 8, 34) * 0.1 - wurf * 0.05, rot = 0.04 + wipp * 0.07;
  ueberRand(c, () => {
    knall(c, 0, -180, 205, k);
    bei(c, 0, BODEN + 88 * rutsch, rot, 0.95 * g * (1 + sq) * (1 - 0.2 * rutsch), () => riese(c, s, {
      hoch: back((k - 0.02) / 0.14), wurf: wurf * 44, wipp, staunt: wurf > 0.1 || rutsch > 0.5, lach: 64 - wurf * 22 + lebt * 8 * Math.sin(t * 24),
    }), 0.95 * g * (1 - sq));
  });
}
/** Abgang: kleine Wolke, aus der Popcorn herausspritzt; übrig bleibt das eine Korn. q = Zeit seit dem Puff */
function verpuffen(c, q) {
  if (q <= 0) return;
  const weit = eo(q / 0.11), klein = smooth((0.14 - q) / 0.03), puff = eo(q / 0.045) * smooth((0.12 - q) / 0.05);
  if (q > 0.05) { schatten(c, 0, 44, 8); bei(c, 0, -Math.abs(wackeln(q - 0.05, 14, 40)) * 50, 0, 1.6, () => blit(c, korn(false))); }
  for (const [x, y, gr] of [[-190, -110, 0.7], [15, -250, 0.8], [170, -120, 0.7]])
    bei(c, x * weit, y * weit - 30, x * q * 0.06, gr * klein, () => blit(c, kerlchen(0, true)));
  for (const [x, y, r] of [[-84, -40, 60], [84, -40, -60], [0, -72, 72]]) dampfwolke(c, x * (0.7 + puff * 0.3), y - q * 200, r * puff);
}

export default {
  vorschau: [340, 1320],
  dur: ENDE, still: 1.27, hoch: 440, ball: true, react: { opp: mitlachen, me: freude },
  // X ist ein Welt-Abstand zum Tor: Die Pfanne bleibt stehen, auch wenn sich s.gr noch ändert. 34 = Luft bis zum Kopf daneben
  start(s) {
    const orte = [14, 13, 15, 12, 16, 11, 17, 18, 9.5, 19, 20, 8, 21, 6.5, 22, 23, 24, 25, 26];
    s.X = s.ende * frei(s, orte.map(x => x * 40 / s.ende), 200 * s.ende + 34);
  },
  back(c, s, a) {
    const t = s.t, k = t - POPP, lebt = a.calm ? 0 : 1, fall = Math.min(1, t / PLUMPS) ** 2, weg = smooth((PUFF + 0.055 - t) / 0.045);
    einmal(s, "plumps", PLUMPS, () => a.shake(10)); einmal(s, "popp", POPP, () => a.shake(28));
    const druck = clamp(STOESSE.reduce((n, x) => n + back((t - x) / 0.08) / 3, 0), 0, 1), platt = back((t - QUILLT) / 0.06), zitter = lebt * Math.sin(t * 58);
    const da = eo(k / 0.05), stoss = (wackeln(t - PLUMPS, 11, 32) + wackeln(k, 11, 32)) * 0.2;
    feld(c, s, () => {
      c.translate(s.X / s.gr, 0);
      if (weg) bei(c, 0, 0, 0, weg * mix(VORHER, 1, da), () => {
        schatten(c, 0, 170);
        const w = stoss + (k < 0 ? druck * (0.04 + zitter * 0.02) : 0);
        c.translate(-300 * (1 - fall), -560 * (1 - fall)); c.scale(1 + w + (k < 0 ? platt * 0.06 : 0), 1 - w);
        // Der Stiel ragt zum Tor hin hoch, so ist er gleich im Bild
        bei(c, -160, -66, mix(1, 0.66, da) + stoss * 2, -0.86, () => blit(c, stiel(s.col)), 0.86);
        pfanne(c, false); if (k <= 0) vorher(c, s, druck, platt, zitter); else nachher(c, s, k, lebt);
        pfanne(c, true); if (fall === 1) flammen(c, t * lebt, k > 0 ? -1 : druck);
        if (k > 0) for (const f of [-1, 1]) bei(c, f * 62, -58, f * lebt * 0.16 * Math.sin(k * 22 + f), f * da, () => blit(c, bein(s.col)), da);
      });
      if (lebt) for (const x of [PLUMPS, POPP]) rollstaub(c, t - x);
      verpuffen(c, t - PUFF);
    });
  },
};
