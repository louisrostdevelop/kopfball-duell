import { TAU, bei, ell, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, gesichtTeil, smooth } from "../../zeichnen.js";

const { sin, cos, PI } = Math, DAUER = 1.3, RAND = 0.19, GOLD = ["#fff6a8", "#ffce2e", "#f08a12"];
// Schweif: [Farbe, Querlage, Länge], drei Bänder mit gestuften Enden
const BAENDER = [["#5fe0ff", -0.23, 0.8], ["#fff6a0", 0, 0.92], ["#ff7ab8", 0.25, 0.9]];
// Beisternchen: [Farbe, x, y, Verzug]
const BEISTERNE = [["#5fe0ff", -0.78, -0.56, 0], ["#ff7ab8", 0.6, 0.8, 0.5]];

/** Stern mit runden Zacken aus Ecken [Winkel ab oben, Radius] */
const runderStern = (ecken, rund) => c => {
  const e = ecken.map(([a, R]) => [sin(a) * R, -cos(a) * R]), n = e.length,
    mitte = i => [0, 1].map(k => (e[i % n][k] + e[(i + 1) % n][k]) / 2);
  c.moveTo(...mitte(n - 1)); e.forEach((p, i) => c.arcTo(...p, ...mitte(i), i % 2 ? rund * 0.6 : rund)); c.closePath();
};
const zacken = (n, innen, rund) => gesichtPfad(runderStern(Array.from({ length: n * 2 }, (_, i) => [i * PI / n, i % 2 ? innen : 1]), rund));
const STERN = zacken(5, 0.5, 0.07), FUNKE = zacken(4, 0.3, 0.05);

/** Band des Schweifs: bogenförmig nach unten links, Wellen laufen nach hinten, vorn breit und am Ende zugespitzt */
const band = (quer, lang, w) => c => {
  const n = 14, punkt = (i, seite) => {
    const s = i / n * lang, ende = Math.max(0, i / n - 0.55) / 0.45;
    const v = (quer + seite * 0.125 * (1 - ende * ende)) * (1 - s * 0.12) + sin(s * 5 - w * 2) * 0.09 * s;
    return [0.2 - 1.02 * s + v * 0.72, -0.16 + 0.28 * s + 0.6 * s * s + v * 0.72];
  };
  for (let i = 0; i <= n; i++) c.lineTo(...punkt(i, -1));
  for (let i = n; i >= 0; i--) c.lineTo(...punkt(i, 1));
  c.closePath();
};

/** Sternauge: wird beim Aufblitzen größer, das Funkeln darin dreht sich */
function sternauge(c, x, blitz) {
  const gross = 0.34 + 0.035 * blitz;
  bei(c, x, -0.1, x * 0.4, gross, () => { gesichtForm(c, STERN, "#ff2f86", 0.04 / gross); gesichtFlaeche(c, ell(0.27, 0.24, 0.11), "#ffc2dc"); });
  bei(c, x - 0.055, -0.135, blitz * 0.8, gross * (0.42 + 0.2 * blitz), () => gesichtFlaeche(c, FUNKE, "#fff"));
}

const MUND = gesichtPfad("M-.42 .2Q0 .26 .42 .2C.38 .68-.38 .68-.42 .2Z");
function lachen(c, auf) {
  bei(c, 0, 0.2 * (1 - auf), 0, 1, () => {
    gesichtFlaeche(c, MUND, "#b3203f");
    gesichtInnen(c, MUND, () => { gesichtFlaeche(c, ell(0, 0.6, 0.23, 0.13), "#ff8fa6"); gesichtFlaeche(c, k => k.rect(-0.5, 0.1, 1, 0.3), "#fff"); });
    gesichtLinie(c, MUND, 0.055);
  }, auf);
}

/** Sternschnuppe: duckt sich, schießt gestreckt nach vorn, die Sternaugen blitzen auf */
export default (c, r, t = 0) => {
  const w = t / DAUER * TAU, schub = 0.5 + 0.5 * cos(w), blitz = smooth(cos(w - 0.35) * 2.2 - 1.2);
  c.save(); c.scale(r * 0.96, r * 0.96); c.lineJoin = c.lineCap = "round";
  for (const [farbe, x, y, verzug] of BEISTERNE) {
    const u = (t / DAUER + 0.35 + verzug) % 1, gross = 0.14 * smooth(u * 5) * smooth((0.85 - u) * 5);
    if (gross > 0.03) bei(c, x, y, u * 1.6 - 0.5, gross, () => { gesichtRand(c, [STERN], 0.18 / gross, 0.09 / gross); gesichtFlaeche(c, STERN, farbe); });
  }

  c.translate(-0.06 + 0.09 * schub, 0.05 - 0.08 * schub);
  const baender = BAENDER.map(([, quer, lang]) => band(quer, lang * (0.86 + 0.14 * schub), w));
  gesichtRand(c, baender, RAND, 0.08);
  baender.forEach((b, i) => gesichtFlaeche(c, b, BAENDER[i][0]));

  // Seitenzacken als Arme reißen beim Schub hoch, der Körper streckt sich und kippt nach vorn
  c.translate(0.12, -0.08); c.rotate(0.2 + 0.17 * sin(w + 0.9)); c.scale(0.94 - schub * 0.06, 0.84 + schub * 0.1);
  const arm = 1.4 - schub * 0.2, bein = 2.45 + schub * 0.08;
  const rechts = [[0.55, 0.55], [arm, 0.95], [1.95, 0.56], [bein, 0.86]], links = rechts.map(([a, R]) => [-a, R]).reverse();
  const koerper = runderStern([[0, 0.88], ...rechts, [PI, 0.58], ...links], 0.17);
  gesichtRand(c, [koerper], RAND, 0); gesichtTeil(c, koerper, GOLD);
  gesichtFlaeche(c, ell(-0.05, -0.57, 0.12, 0.055, -1.1), "#fff", 0.85);
  for (const x of [-0.35, 0.35]) sternauge(c, x, blitz);
  lachen(c, 0.85 + 0.25 * schub);
  c.restore();
};
