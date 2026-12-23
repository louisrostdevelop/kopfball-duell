// Hamster-Kraftwerk: Der Hamster rennt, bis die verschlafene Riesenbirne angeht. Sein Fell plustert auf, POFF, das Rad wird zum
// Hula-Hoop-Reifen, beide Spieler tanzen mit. Dann rollt er im Reifen davon, das Kabel reißt die Birne hinterher.
import {
  ENDE, INK, TAU, auge, aus, back, bei, blit, bogen, box, clamp, einmal, ell, eo, feder, feld, form, frei, gefuellt, glow, layer, linie, mix, rng, rohr, schatten,
  shade, shape, smooth, sonnenbrille, star, strich,
} from "../../zeichnen.js";

// Zeiten (auch in ton.js), dann Maße
const AN = 0.5; // Licht an
const PLUSTERN = 0.61; // das Fell füllt das Rad
const POFF = 0.72; // Fellkugel mit Hula-Hoop-Reifen
const AB = 1.15; // der Reifen klappt hoch, er rollt los
const RUCK = AB + 0.09; // das Kabel ist straff, die Birne muss mit
const BRILLE_WEG = 1.4; // die Sonnenbrille des Gegners hüpft davon
const RR = 130; // Halbmesser des Rads
const RY = -148; // Mitte von Rad und Fellkugel
const BAUCH = -90; // Höhe des Reifens beim Tanzen
const L = 5; // Kontur
const FELL = "#f79a2e", DUNKEL = "#c4661a", MITTE = "#ffbd62", HELL = "#fff1d6", ROSA = "#ff8fa6", ROT = "#ff5f86", WANGE = "rgba(255,90,110,.6)", MUND = "#7a1f35";
const GELB = "#ffe14d", METALL = "#dbe4f4", STAHL = "#7185b8", BRAUN = "#8a5a33";

/** Ebene um 0,0, b und h: halbe Breite und Höhe */
const ebene = (c, name, b, h, malen, k) => blit(c, layer("hamster-" + name, -b, -h, b, h, malen, k));
const licht = t => smooth((t - AN) / 0.05);
/** Drehung des Reifens und Takt für alle, die mittanzen */
const takt = t => Math.max(0, t - POFF) * 17;
/** Strecke nach dem Losrollen, k = Zeit seitdem */
const strecke = k => 10500 * Math.max(0, k) ** 2;
/** Ellipsen [Farbe, Kontur, x, y, rx, ry, Drehung] */
const ovale = (c, ...liste) => { for (const [farbe, lw, ...o] of liste) shape(c, ell(...o), farbe, lw ? INK : null, lw); };
/** Mehrere offene Linien in einem Pfad */
const linien = (...liste) => c => { for (const l of liste) linie(...l)(c); };
/** Ohr für ovale() */
const ohr = (x, y, gr, rot) => [[FELL, L, x, y, 27 * gr, 31 * gr, rot], [ROSA, 0, x, y - 2, 14 * gr, 17 * gr, rot]];
/** Pfote, die Zehen zeigen nach rot */
const pfote = (c, x, y, rot, r) => bei(c, x, y, rot, r / 12, () => { ovale(c, [ROSA, 4, 0, 0, 15, 11]); shape(c, linien([[7, -4], [14, -5]], [[7, 4], [14, 5]]), null, INK, 3); });

// ---------- Hamster ----------
/** Läufer von der Seite, Füße bei y = 62; w Schrittphase, eile 0..1: dann sind die Beine nur noch zwei Wirbel */
function laeufer(c, w, t, eile, col) {
  const beine = (x, phase) => bei(c, x, 40, 0, 1, () => {
    const p = w + phase; c.save(); c.globalAlpha *= eile; ovale(c, ["rgba(255,205,130,.62)", 0, 0, 0, 40, 34]);
    for (const d of [0, Math.PI]) { c.beginPath(); c.ellipse(0, 0, 33, 28, 0, p + d - 2.4, p + d - 0.4); strich(c, 6, d ? DUNKEL : "#fff"); }
    c.restore();
    for (const d of [Math.PI, 0]) if (!d || eile < 0.6) {
      const x2 = Math.cos(p + d) * 34, y2 = Math.max(-0.5, Math.sin(p + d)) * 25;
      rohr(c, linie([0, -14], [x2, y2]), 15, d ? DUNKEL : FELL); pfote(c, x2 + 5, y2 + 4, 0, 13);
    }
  });
  bei(c, eile * 10, Math.sin(w * 2) * 4 - eile * 14, 0.02 + eile * 0.1, 1, () => {
    for (const f of [0, 1]) rohr(c, linie([0, -48], [-24, -62 + f * 14, -46 - eile * 14, -58 + f * 20 + Math.sin(t * 30 + f * 2) * 7]), 9, col);   // Stirnband
    ebene(c, "lauf" + col, 112, 100, q => {
      ovale(q, [ROSA, 4, -84, 0, 12, 10], ...ohr(8, -64, 0.62, -0.5), ...ohr(42, -72, 0.62, -0.5));
      const leib = form(
        [-30, 48], [-86, 50, -94, -12, -62, -34], [-42, -48, -16, -46, 2, -54], [24, -78, 68, -72, 82, -40], [106, -34, 106, -6, 86, 4], [78, 34, 40, 46, 4, 48], [-30, 48],
      );
      gefuellt(q, leib, FELL, () => {
        ovale(q, [DUNKEL, 0, -58, -26, 52, 15, -0.5], [HELL, 0, -6, 50, 70, 22], [HELL, 0, 68, 10, 40, 27]);
        rohr(q, linie([-4, -46], [44, -64, 92, -42]), 13, col);
      }, L + 1);
      auge(q, 76, -25, 12, 0.35); auge(q, 47, -24, 17, 0.4); ovale(q, [WANGE, 0, 34, 4, 12, 8], [ROT, 4, 100, -20, 9, 8]);
      shape(q, form([56, 6], [74, 10, 88, 0], [88, 28, 70, 29], [56, 26, 56, 6]), MUND, INK, 4);
      shape(q, box(75, 5, 10, 11, 2), "#fff", INK, 3); ovale(q, [ROSA, 4, 58, 25, 16, 7, -0.3]);
    });
  });
  beine(-44, 0); beine(42, 2.2);
  for (let k = 0; k < 4; k++) { const q = (t * 2.6 + k / 4) % 1; ovale(c, ["#8fdcff", 3, -34 - q * 52, -88 + (k % 3) * 9, 13 - q * 6, 8 - q * 3, 0.35]); }   // Schweiß
}

/** Zackiger Fellrand */
const zotteln = (r, n, tief, seed) => c => {
  const z = rng(seed), p = (w, l) => [Math.cos(w) * l, Math.sin(w) * l]; c.moveTo(r, 0);
  for (let k = 0; k < n; k++) {
    const m = (k + 0.5) / n * TAU, l = r + tief * z(0.6, 1.25);
    c.quadraticCurveTo(...p(m - 0.03, r * 1.03), ...p(m, l)); c.quadraticCurveTo(...p(m + 0.03, r * 1.03), ...p((k + 1) / n * TAU, r));
  }
  c.closePath();
};
function gesicht(c) {
  shape(c, form([-32, 9], [0, 18, 32, 9], [30, 47, 0, 48], [-30, 47, -32, 9]), MUND, INK, 4);
  for (const x of [-15, 3]) shape(c, box(x, 13, 12, 15, 2), "#fff", INK, 3);   // Zahnlücke
  auge(c, -27, -23, 27, 0.1); auge(c, 27, -23, 22, -0.1); ovale(c, [ROSA, 0, 0, 40, 14, 6], [WANGE, 0, -52, 12, 13, 9], [WANGE, 0, 52, 12, 13, 9], [ROT, 4, 0, 4, 10, 7]);
}
/** Fellkugel um 0,0; schwung -1..1: die Fellschichten hinken dem Tanz nach. seite: dort steht die Birne und leuchtet aufs Fell */
function kugel(c, schwung, winken, seite, col) {
  for (const f of [-1, 1]) bei(c, f * 112, -6, f * (-0.35 + f * winken * 0.25), f, () => { rohr(c, linie([0, 0], [54, 0]), 26, FELL); pfote(c, 64, 0, 0, 19); }, 1);
  const saum = zotteln(118, 23, 26, 7), kante = (q, x, y, r, lw, farbe) => { q.beginPath(); q.arc(x, y, r, 0, TAU); strich(q, lw, farbe); };
  bei(c, 0, 0, schwung * 0.07, 1, () => ebene(c, "fell" + seite, 160, 160, q => {
    for (const f of [-1, 1]) ovale(q, ...ohr(f * 72, -108, 1, f * 0.5));
    gefuellt(q, saum, FELL, () => { kante(q, seite * 14, -20, 168, 54, DUNKEL); kante(q, -seite * 56, 10, 180, 62, "#fff08a"); }, L + 1);
  }));
  bei(c, -4, -6, -schwung * 0.1, 1, () => ebene(c, "bauch", 130, 130, q => {
    shape(q, zotteln(92, 21, 24, 12), MITTE, null); q.translate(4, 40); shape(q, zotteln(62, 19, 20, 5), HELL, null);
  }));
  bei(c, 0, -14, schwung * 0.04, 1, () => ebene(c, "gesicht" + col, 110, 100, q => {
    rohr(q, linie([-90, -50], [0, -116, 90, -50]), 17, col); q.scale(1.25, 1.25); gesicht(q);
  }));
}

// ---------- Rad, Reifen, Kabel, Birne ----------
function rad(c, rot, col, eile) {
  ovale(c, ["rgba(222,238,255,.5)", 0, 0, 0, RR, RR]); c.beginPath(); c.fillStyle = "rgba(255,255,255,.5)";
  for (let k = 0; k < 6; k++) { const w = rot + k * TAU / 6; c.moveTo(0, 0); c.arc(0, 0, RR - 14, w - 0.55 * eile, w); } c.fill();   // Schweif der Speichen
  bei(c, 0, 0, rot, 1, () => ebene(c, "rad" + col, 150, 150, q => {
    shape(q, linien([[RR, 0], [-RR, 0]], [[65, 113], [-65, -113]], [[65, -113], [-65, 113]]), null, STAHL, 8);
    for (const vorn of [0, 1]) reifen(q, RR, RR, 0, col, vorn);
  }));
}
/** Das Rad als Reifen, je flacher, desto dunkler innen; vorn = 0 hintere, 1 vordere Hälfte */
function reifen(c, rx, ry, dreh, col, vorn) {
  c.lineCap = "butt"; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, vorn ? 0 : Math.PI - 0.01, vorn ? Math.PI : TAU + 0.01);
  strich(c, 30, INK); strich(c, 20, vorn ? col : shade(col, (ry / rx - 1) * 0.35)); c.beginPath();
  for (let k = 0; k < 20; k++) {
    const w = (k / 20 * TAU + dreh) % TAU, x = Math.cos(w), y = Math.sin(w), dx = x * 9 * ry / rx, dy = mix(9, y * 9, ry / rx);
    if (w < Math.PI === !!vorn) { c.moveTo(x * rx - dx, y * ry - dy); c.lineTo(x * rx + dx, y * ry + dy); }
  }
  strich(c, 6, "#fff"); c.lineCap = "round";
}
/** Ständer; fall 0..1: ohne Rad rutschen die Beine auseinander */
const staender = (c, x, fall) => bei(c, x, 0, 0, 1 + fall, () => rohr(c, linie([-100, -6], [0, RY], [100, -6]), 13, "#8fa0c4"), 1 - fall);
/** Kabel vom Rad (a) zur Birne (b, um hoch angehoben), läuft vor den Schuhen der Spieler vorbei. Das Licht wandert als Beulen hindurch */
function kabel(c, t, a, b, hoch) {
  const ort = q => [mix(a, b, q), -16 - hoch * q ** 3 + 54 * Math.min(1, bogen(q) * 2.2)];
  rohr(c, q => { for (let i = 0; i <= 24; i++) q.lineTo(...ort(i / 24)); }, 15, "#8296ea");
  for (let k = 0; k < 3; k++) {
    const q = (0.6 * t + 1.7 * t * t + k / 3) % 1, dick = Math.min(1, bogen(q) * 3);
    if (dick > 0.4) ovale(c, [GELB, L, ...ort(q), 21 * dick, 17 * dick]);
  }
  shape(c, box(a - 19, -36, 38, 36, 7), METALL, INK, L);
}
const glas = form([-34, -26], [-36, -66, -86, -74, -86, -128], [-86, -240, 86, -240, 86, -128], [86, -74, 36, -66, 34, -26]);
/** Fertige Birne, Fassung bei 0,0; draht: Farbe des Glühdrahts */
const glaskolben = (c, name, glasfarbe, mitte, draht) => ebene(c, "birne" + name, 96, 224, q => {
  shape(q, glas, glasfarbe, null); ovale(q, [mitte, 0, -8, -136, 62]);
  rohr(q, linie([-16, -26], [-30, -96], [-15, -122], [0, -98], [15, -122], [30, -96], [16, -26]), 6, draht);
  q.beginPath(); q.arc(0, -128, 72, 3.5, 4.1); strich(q, 10, "rgba(255,255,255,.9)"); shape(q, glas, null, INK, L + 1);
  shape(q, box(-38, -32, 76, 40, 8), METALL, INK, L); shape(q, linien([[-35, -18], [35, -14]], [[-35, -5], [35, -1]]), null, STAHL, 5);
});
/** Birne mit Augen: schläft, bis das Licht angeht; schreck 0..1 macht sie groß. blick: zum Hamster */
function birne(c, drahtGlut, an, schreck, blick) {
  if (an < 1) glaskolben(c, "aus", "#a9c3dc", "#cfe2f2", BRAUN);
  c.save(); c.globalAlpha *= Math.max(drahtGlut * 0.5, an); glaskolben(c, "an", "#ffe24a", "#fffbd0", "#ff8a1c"); c.restore();
  if (an < 0.5) shape(c, linien([[-46, -160], [-31, -146, -16, -160]], [[16, -160], [31, -146, 46, -160]]), null, INK, 6);
  else for (const f of [-1, 1]) auge(c, f * 28, -160 - schreck * 6, 19 + schreck * 7, blick);
}
function strahlen(c, x, t, an) {
  c.save(); c.globalAlpha *= an; c.translate(x, -140);
  bei(c, 0, 0, t * 0.5, eo((t - AN) / 0.16), () => ebene(c, "strahlen", 430, 430, q => {
    glow(q, 0, 0, 300, "255,226,90", 0.95); q.beginPath(); for (let w = 0; w < 6; w += TAU / 11) { q.moveTo(0, 0); q.arc(0, 0, 430, w, w + 0.27); }
    q.clip(); glow(q, 0, 0, 430, "255,240,130");
  }, 0.35));
  ebene(c, "striche", 165, 165, q => {
    rohr(q, linien(...Array.from({ length: 11 }, (_, i) => [112, 142].map(l => [Math.sin(i * 0.43 - 2.15) * l, -Math.cos(i * 0.43 - 2.15) * l]))), 10, GELB);
  });
  c.restore();
}
const puff = (c, x, y, gr) => bei(c, x, y, 0, gr, () => ebene(c, "puff", 72, 56, q => {
  const ballen = [[-38, 10, 24], [-12, -14, 32], [24, -8, 27], [44, 14, 19], [4, 16, 24]];
  for (const [d, dr, farbe] of [[0, 5, INK], [0, 0, "#cfdcf2"], [4, -6, "#fff"]]) ovale(q, ...ballen.map(([bx, by, r]) => [farbe, 0, bx - d, by - d, r + dr]));
}));
/** Wölkchen fliegen von x,y nach beiden Seiten weg, k = Zeit seit dem Stoß */
const puffs = (c, k, x, y, weit) => {
  const q = k / 0.26, raus = weit * eo(q); if (q <= 0 || q >= 1) return;
  for (const f of [-1, 1]) for (const [u, v, gr] of [[1, 0.06, 1], [0.8, -0.36, 0.7]]) puff(c, x + f * u * raus, y + v * raus, gr * bogen(q + 0.2));
};

// ---------- Ablauf ----------
/** Fellkugel samt Reifen: plustert sich im Rad auf, POFF, tanzt Hula und rollt am Ende im Reifen davon */
function fellkugel(c, s, X, x, seite) {
  const t = s.t, k = t - POFF, roll = clamp((t - AB) / 0.1, 0, 1), kipp = smooth(k / 0.12) * (1 - smooth(roll));
  const hula = takt(t), wiegen = -Math.cos(hula) * 26 * kipp, rollt = (x - X) / RR, hops = -55 * bogen(roll);
  const ring = vorn => bei(c, x - wiegen, mix(RY, BAUCH, kipp) + hops, Math.sin(hula) * 0.19 * kipp, 1, () => {
    if (vorn && kipp === 1) { c.beginPath(); c.ellipse(0, 14, 108, 34, 0, 0.1, Math.PI - 0.1); strich(c, 24, "rgba(110,40,0,.4)"); }   // Schatten auf dem Fell
    reifen(c, mix(RR, 146, kipp), mix(RR, 32, kipp), hula + rollt, s.col, vorn);
  });
  const federn = 0.16 * feder(k - 0.02, 8, 34) + Math.sin(hula * 2) * 0.06 * kipp;
  // Erst so groß wie der Läufer, dann füllt er das Rad, nach dem POFF ganz groß
  const gr = k < 0 ? mix(0.7, 0.84, back((t - PLUSTERN) / 0.09)) : mix(mix(0.84, 1, back(k / 0.14)), 0.84, roll);
  schatten(c, x, 135 * gr); if (k < 0.14) staender(c, X, eo(k / 0.14));
  ring(0);
  const fell = () => kugel(c, Math.sin(hula - 0.9) * kipp, Math.sin(hula), seite, s.col);
  bei(c, x + wiegen, RY + hops, rollt, gr * (1 - federn), fell, gr * (1 + federn));
  if (kipp > 0.5) for (const f of [-1, 1]) pfote(c, X + f * 52, -14 + hops - Math.max(0, f * Math.sin(hula)) * 16, Math.PI / 2 - f * 0.5, 21);
  ring(1);
  for (const [dx, dy, p] of [[-205, -262, 0], [212, -248, 2]]) {
    const funkeln = kipp * (0.65 + 0.35 * Math.sin(t * 12 + p)); if (funkeln > 0.05) bei(c, X + dx, dy, 0, funkeln, () => shape(c, star(0, 0, 13, 42, 4, 0.2), GELB, INK, L));
  }
}

/** Beide Spieler tanzen mit; nur aus s.t und s.deck, damit es bei „Weniger Bewegung“ ruht */
const tanz = (p, r, { t, deck }) => {
  const k = deck * smooth((t - POFF) / 0.12) * (1 - smooth((t - AB - 0.15) / 0.2));
  return { dx: -Math.cos(takt(t)) * r * 0.2 * k, rot: Math.sin(takt(t)) * 0.17 * k, mood: t > POFF ? "happy" : undefined };
};

// Plätze in Weltmaßen ab der Torlinie
const plaetze = Array.from({ length: 52 }, (_, k) => 270 + k * 15);
const HAMSTER = { bis: 960, breit: 205 }, BIRNE = { bis: 1035, breit: 110 }, ABSTAND = 390;   // letzter Platz, halbe Breite; Mindestabstand der beiden Mitten

export default {
  vorschau: [350, 1330],
  dur: ENDE, still: 1.02, hoch: 362,
  react: {
    // So hell, dass dem Gegner eine Sonnenbrille auf die Nase fällt
    opp(p, r, _, e, s) {
      const k = s.t - AN, an = clamp(k / 0.13, 0, 1), weg = clamp((s.t - BRILLE_WEG) / 0.15, 0, 1);
      return {
        ...tanz(p, r, s),
        front: c => {
          if (!an) return;
          c.globalAlpha *= Math.min(1, an * 3) * (1 - weg) * s.deck;
          sonnenbrille(c, p.x - p.dir * r * 0.08, p.y - r * ((1 - an * an) * 1.6 + weg * 1.2), r * 1.9, p.dir);
          if (an === 1) shape(c, star(p.x + r * 0.6, p.y - r * 0.2, r * 0.1, r * 0.42 * (1 - weg), 4, k * 3), "#fff", null);
        },
      };
    },
    me: (p, r, k, e, s) => tanz(p, r, s),
  },
  start(s) {
    // Erst der Hamster auf den freiesten Platz, dann die Birne weit genug weg
    const suche = ({ bis, breit }, passt) => frei(s, plaetze.filter(x => x <= bis && passt(x)).map(x => x / s.ende), breit) * s.ende;
    const X = suche(HAMSTER, () => true); s.orte = [X, suche(BIRNE, x => Math.abs(x - X) >= ABSTAND)];
  },
  back(c, s, a) {
    // Durch s.gr geteilt bleiben die Plätze bei der Kamerafahrt stehen
    const t = s.t, [X, B] = s.orte.map(x => x / s.gr), seite = Math.sign(B - X), an = licht(t), g = back(t / 0.32); if (g < 0.03) return;
    for (const [t0, stark] of [[AN, 10], [POFF, 20], [RUCK, 9]]) einmal(s, "ruck" + t0, t0, () => a.shake(stark));
    // Er rollt von der Birne weg und holt vorher kurz Schwung
    const x = X - seite * (strecke(t - AB - 0.05) - 30 * bogen((t - AB) / 0.1));
    // Die Birne schleift am Kabel hinterher, hüpfend und zurückgelehnt
    const b = B - seite * strecke(t - RUCK), zieht = smooth((t - RUCK) / 0.06), huepf = Math.abs(Math.sin((t - RUCK) * 19)) * 46 * zieht;
    feld(c, s, () => {
      if (an > 0.02) strahlen(c, b, t, an * aus(s, 0.3));
      schatten(c, b, 62 * g, 9); c.save(); c.globalAlpha *= smooth(t / 0.2);
      kabel(c, t, x + seite * 100, b - seite * 34, huepf); c.restore();
      const hops = 0.22 * feder(t - AN, 9, 20) * an;
      bei(c, b, -6 - huepf, seite * 0.42 * zieht, 1.04 * g * (1 - hops), () => birne(c, smooth((t - 0.25) / 0.2), an, zieht, -seite * 0.35), 1.04 * g * (1 + hops));

      if (t >= PLUSTERN) {
        fellkugel(c, s, X, x, seite); puffs(c, t - POFF, X, -110, 250); puffs(c, t - AB - 0.06, X, -30, 130); return;
      }
      const eile = smooth((t - 0.16) / 0.34); schatten(c, X, 125 * g);
      bei(c, X, 0, Math.sin(t * 41) * 0.03 * eile, g, () => {
        staender(c, 0, 0); c.translate(0, RY); c.scale(seite, 1); rad(c, 5 * t + 15 * t * t, s.col, eile);
        bei(c, 0, 46, 0, 1.12, () => laeufer(c, 34 * t + 16 * t * t, t, eile, s.col));
      });
    });
  },
};
