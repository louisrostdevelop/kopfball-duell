// Hungrige Truhe: klappt hinter ihm auf, verschluckt ihn, kaut am Schuh und spuckt ihn im hohen Bogen wieder aus.
// Maße in Kopfradien: Boden = 0, +x = Blickrichtung; die Truhe steht wie der Schuh etwas vor der Bodenlinie (FUSS)
import { INK, TAU, amBoden, aufkleber, back, bei, box, clamp, ell, figurKopf, fuellen, huegel, inside, linienLagen, mix, smooth, zeitkurve } from "../../zeichnen.js";

const SCHNAPP = 0.42, SPUCK = 1.12, LANDUNG = 1.88, FUSS = 0.4, B = 0.88, H = 0.74, AUGE = -0.76;   // B, H: halbe Breite und Höhe des Kastens
const LILA = "#8a4cf5", TIEF = "#6a2fd0", GOLD = "#ffc928", ROT = "#7a1546", ZAHN = "#fff6da";
const BUNT = ["#ffd23e", "#4fe3ff", "#ff5d8f", "#7be35c"];
const form = (c, pfad, farbe, lw = 0) => { c.beginPath(); pfad(c); fuellen(c, farbe, lw); };

const kasten = c => {
  c.moveTo(-B, -H); c.lineTo(B, -H); c.lineTo(B * 0.95, -0.12); c.quadraticCurveTo(B * 0.94, -0.03, B * 0.84, -0.03);
  c.lineTo(-B * 0.84, -0.03); c.quadraticCurveTo(-B * 0.94, -0.03, -B * 0.95, -0.12); c.closePath();
};
const deckel = c => {
  c.moveTo(-B * 1.03, 0); c.bezierCurveTo(-B * 1.05, -0.48, -B * 0.8, -0.56, -B * 0.45, -0.56);
  c.lineTo(B * 0.45, -0.56); c.bezierCurveTo(B * 0.8, -0.56, B * 1.05, -0.48, B * 1.03, 0); c.closePath();
};
const zahn = (x, y, h, b) => c => {
  c.moveTo(x - b, y); c.lineTo(x + b, y); c.quadraticCurveTo(x + b * 0.75, y + h, x, y + h); c.quadraticCurveTo(x - b * 0.75, y + h, x - b, y);
};
const leiste = y => c => c.roundRect(-B - 0.05, y, B * 2 + 0.1, 0.17, 0.07);
/** Schattenkante unten rechts und zwei Goldbänder auf einer Fläche der Höhe h */
function beschlag(c, pfad, h) {
  inside(c, pfad, () => {
    c.fillStyle = TIEF; c.beginPath(); c.rect(-2, -2, 4, 2.2); c.save(); c.translate(-0.05, -0.1); pfad(c); c.restore(); c.fill("evenodd");
    for (const x of [-B * 0.8, B * 0.8]) {
      form(c, box(x - 0.13, -h - 0.1, 0.26, h + 0.2, 0), GOLD, 0.055); form(c, ell(x - 0.05, -h * 0.55, 0.035, h * 0.16), "#fff0a8");
    }
  });
  linienLagen(c, pfad, [0.075, INK]);
}
/** Unterteil mit Füßen, Zähnen und Schloss als Nase */
function unterteil(c) {
  aufkleber(c, [[ell(-0.46, -0.02, 0.27, 0.15), "#ff9d2e"], [ell(0.46, -0.02, 0.27, 0.15), "#ff9d2e"], [kasten, LILA]], 0.075, 3.4); beschlag(c, kasten, H);
  aufkleber(c, [-0.3, 0.3].map(x => [zahn(x, -H + 0.02, -0.24, 0.21), ZAHN]), 0.055, 0);
  aufkleber(c, [[leiste(-H - 0.04), GOLD], [box(-0.2, -H + 0.08, 0.4, 0.4, 0.1), GOLD]], 0.065, 0);
  form(c, ell(0, -H + 0.24, 0.07), INK); form(c, box(-0.035, -H + 0.25, 0.07, 0.14, 0), INK);
}
/** Deckel mit Zähnen und Froschaugen; laune: "kneif" zugekniffen, "voll" aufgeblasene Backen; blick = Pupillen [x, y] */
function oberteil(c, laune, blick) {
  aufkleber(c, [[deckel, LILA]], 0.075, 3.4); beschlag(c, deckel, 0.56); form(c, ell(-0.3, -0.44, 0.14, 0.045), "#c7a3ff");
  aufkleber(c, [-0.58, 0, 0.58].map(x => [zahn(x, 0.02, 0.34, 0.25), ZAHN]), 0.055, 0); aufkleber(c, [[leiste(-0.1), GOLD]], 0.065, 0);
  if (laune === "voll") aufkleber(c, [-1, 1].map(v => [ell(v * 0.82, -0.2, 0.23, 0.2), "#ff8fbd"]), 0.055, 0);
  const zu = laune === "kneif"; aufkleber(c, [-1, 1].map(v => [ell(v * 0.32, AUGE, 0.29, 0.31), zu ? "#c7a3ff" : "#fff"]), 0.065, 3.4);
  for (const v of [-1, 1]) {
    const x = v * 0.32, y = AUGE, px = x + blick[0] * 0.1, py = y + blick[1] * 0.1;
    if (zu) linienLagen(c, q => { q.moveTo(x + v * 0.12, y - 0.12); q.lineTo(x - v * 0.1, y); q.lineTo(x + v * 0.12, y + 0.12); }, [0.085, INK]);
    else { form(c, ell(px, py, 0.14, 0.15), INK); form(c, ell(px - 0.05, py - 0.06, 0.05), "#fff"); }
  }
}
/** Offener Rachen zwischen Kasten und Deckel, mit Zunge */
function rachen(c, spalt) {
  const wand = box(-B * 0.93, -H - spalt - 0.1, B * 1.86, spalt + 0.2, 0.05);
  linienLagen(c, wand, [0.255, "#fff"], [0.075, INK]); form(c, wand, ROT); form(c, ell(0.05, -H + 0.02, 0.6, 0.16 + 0.1 * Math.min(1, spalt)), "#ff7fb0");
}
/** Drei kleine Wolken je Seite, die hinteren dunkler; u 0..1, weite = Abstand zur Mitte als Faktor */
function wolken(c, mitte, u, weite) {
  const g = u > 0 && u < 1 ? huegel(u ** 0.6) : 0; if (g < 0.3) return;
  for (const [dx, y, s, farbe] of [[0.72, -0.34, 0.2, "#c9bdf0"], [1.08, -0.05, 0.24, "#e2d9fb"], [0.7, 0.05, 0.28, "#fff"]]) for (const v of [-1, 1]) {
    bei(c, mitte + v * (dx + 0.25 * u) * weite, y - 0.15 * u, 0, 1, () => {
      const pfad = ell(0, 0, s * g); form(c, pfad, "#a596de");
      inside(c, pfad, () => form(c, ell(-0.05, -0.07, s * g), farbe)); linienLagen(c, pfad, [0.06, INK]);
    });
  }
}
/** Große Schnipsel schießen beim Ausspucken steil nach oben und fallen; s = Sekunden danach */
function schnipsel(c, s) {
  const u = s / 0.62, v = 1 - 0.55 * (1 - u) ** 5, g = smooth((1 - u) * 4) * (0.6 + 0.4 * v); if (u <= 0 || u >= 1) return;
  for (const [i, [x, y]] of [[-0.75, 0.75], [-0.7, 1.55], [-0.1, 2.05], [1.35, 2.0], [1.6, 1.25], [1.35, 0.45]].entries()) {
    bei(c, -0.4 + x * v, -0.65 - y * v + 0.6 * u * u, i + s * 6, g, () => aufkleber(c, [[box(-0.24, -0.15, 0.48, 0.3, 0.07), BUNT[i % 4]]], 0.065, 3),
      g * (0.8 + 0.2 * Math.cos(s * 12 + i)));
  }
}
/** Aufgerissene Augen über dem gezeichneten Kopf */
function schreck(c) {
  const augen = [-1, 1].map(v => 0.14 + v * 0.27);
  aufkleber(c, augen.map(x => [ell(x, -0.06, 0.25, 0.31), "#fff"]), 0.08, 0); for (const x of augen) form(c, ell(x, -0.1, 0.09), INK);
}

export default (_c, p, r, k, _e, t, schuh) => {
  const drin = k >= SCHNAPP && k < SPUCK, raus = k >= SPUCK, biss = drin ? Math.exp(-(k - SCHNAPP) * 9) : 0, rueck = huegel(k, SPUCK, SPUCK + 0.2);
  const kauen = k > 0.52 && k < 0.92 ? Math.sin((k - 0.52) * 15.7) : 0, hub = Math.abs(kauen);
  const luft = smooth((k - 0.92) / 0.14) * (1 - smooth((k - 1.07) / 0.05));
  // Truhe: Ort, Größe, Öffnung zwischen Kasten und Deckel, Stauchung
  const da = back((k - 0.02) / 0.16) * (1 - smooth((k - 1.62) / 0.14)), mitte = mix(-0.36, -0.5, smooth((k - SPUCK) / 0.12));
  const gross = zeitkurve(k, [[0.36, 1], [0.46, 1.17], [1.1, 1.17], [1.22, 1]]);   // satt gefüllt: beim Kauen fast so hoch wie ein Kopf
  const neig = kauen * 0.05 - luft * 0.12;
  const breit = 1 + biss * 0.16 + luft * 0.1 - hub * 0.03 + rueck * 0.1, hoch = 1 - biss * 0.26 + luft * 0.1 + hub * 0.05 - rueck * 0.22;
  const spalt = hub * 0.13 + zeitkurve(k, [[0.08, 0.1], [0.21, 1.42], [0.36, 1.42], [0.43, 0.2], [0.52, 0.3], [0.92, 0.3], [1.08, 0.2], [1.17, 0.95],
    [1.3, 0.75], [1.5, 0.16]]);
  const laune = drin && k < 0.92 ? "kneif" : luft > 0.3 ? "voll" : "", blick = raus ? [0.9, -0.5] : [Math.min(1, k * 4), 0.8];
  // Figur: hüpft erschrocken ins offene Maul (rein) und fliegt später mit einem Salto zurück an ihren Platz (u)
  const rein = smooth(k / 0.24), sturz = raus ? 0 : smooth((k - 0.33) / 0.1), u = clamp((k - SPUCK) / (LANDUNG - SPUCK), 0, 1), bogen = 4 * u * (1 - u);
  const s = raus ? mix(0.62, 1, smooth((u - 0.4) / 0.6)) : mix(1, 0.62, rein), landet = u === 1 ? Math.exp((LANDUNG - k) * 10) : 0;
  const x = raus ? mix(-0.4, 0, u) + 0.68 * bogen : -0.36 * rein, y = raus ? -1 - 0.95 * bogen + landet * 0.12 : -1 - 0.35 * huegel(k, 0, 0.24) + sturz * 0.6;
  const vorn = raus ? 0 : rein, sohle = mix(20, 16, raus ? 1 - u : rein) / 54;   // der Schuh ist im Spiel etwas größer: weich dorthin
  const treter = (c, sx, sy, dreh, g) => bei(c, sx, sy, dreh, p.dir * g / r, () => schuh(c, 0, 0, sohle * r, p.dir, 0), g / r);
  const figur = c => bei(c, x, y, raus ? TAU * smooth(u) : 0, s, () => {
    figurKopf(c, p, 0, 0, 1, 0, p.dir * (1 + landet * 0.08), (1 - landet * 0.12) * (1 - sturz * 0.35), { mood: raus ? "happy" : k > 0.1 ? "sad" : "", t });
    if (raus) treter(c, -0.13, 1.25, 0, 1); else if (k > 0.1) schreck(c);
  });
  // Vor dem Biss rutscht der Schuh nach vorn über den Rand, danach steckt er zwischen den Zähnen und wippt
  const schuhVorn = c => treter(c, mix(-0.13, 0.5, vorn), mix(0.25, FUSS - H * hoch * gross - 0.12, vorn),
    vorn * (-0.12 - hub * 0.35 + biss * 0.3) + neig, drin ? 1.15 : 1);
  const truhe = (c, fn) => { if (da > 0.03) bei(c, mitte, FUSS, neig, da * breit * gross, fn, da * hoch * gross); };
  const zeichne = c => {
    c.scale(p.dir, 1); form(c, ell(mitte, FUSS, Math.max(0, 1.15 * da), 0.1), "rgba(0,0,20,.28)");
    truhe(c, () => rachen(c, spalt)); if (k > 0.2 && k < SCHNAPP + 0.02) figur(c);
    truhe(c, () => unterteil(c)); if (drin) schuhVorn(c);
    truhe(c, () => bei(c, 0, -H - spalt, -0.05 - (raus ? 0.12 * smooth(1 - u * 2) : 0), 1, () => oberteil(c, laune, blick)));
    wolken(c, mitte, k / 0.34, 1); wolken(c, mitte, (k - 1.56) / 0.34, 0.75);
    schnipsel(c, k - SPUCK); if (raus || k <= 0.2) figur(c); if (k < SCHNAPP) schuhVorn(c);
  };
  return { weg: true, back: c => amBoden(c, p, r, zeichne) };
};
