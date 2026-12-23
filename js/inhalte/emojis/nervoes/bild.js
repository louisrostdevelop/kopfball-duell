import { INK, TAU, bei, box, clamp, ell, gesichtAuge, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtLinie, gesichtPfad, gesichtRand, gesichtTeil, smooth } from "../../zeichnen.js";

const { sin, cos } = Math, DAUER = 1.2, RAND = 0.19, FUSS = 0.56, HOEHE = 1.06;
const LILA = ["#f1dcff", "#cf9bff", "#8f4fe8"], KIRSCHE = ["#ff8a8a", "#f5273f", "#a80f31"];
const TROPFEN = gesichtPfad("M0-1.6C.3-.8 1-.4 1 .2A1 1 0 0 1-1 .2C-1-.4-.3-.8 0-1.6Z");
const LEIB = [[-0.42, -0.5], [-0.3, -0.62, 0.3, -0.62, 0.42, -0.5], [0.48, -0.2, 0.52, 0.1, 0.59, 0.47], [0.6, 0.64, 0.4, 0.58],
  [0.3, 0.7, 0.2, 0.6], [0.1, 0.7, 0, 0.6], [-0.1, 0.7, -0.2, 0.6], [-0.3, 0.7, -0.4, 0.58], [-0.6, 0.64, -0.59, 0.47], [-0.52, 0.1, -0.48, -0.2, -0.42, -0.5]];
const GUSS = [[-0.7, -0.8], [0.7, -0.8], [0.7, -0.34], [0.44, -0.2, 0.38, -0.36], [0.33, -0.44, 0.2, -0.42],
  [0, -0.33, -0.18, -0.42], [-0.32, -0.44, -0.37, -0.32], [-0.42, -0.14, -0.7, -0.3]];
// Schweiß: [Seite, Anfang in der Schleife, Höhe]
const SCHWEISS = [[1, 0.35, -0.24], [-1, 0.6, -0.18], [1, 0.85, -0.18], [-1, 0.1, -0.24]];

/** Umriss aus Kurvenstücken (2, 4 oder 6 Zahlen), biege(x, y) verschiebt jeden Punkt */
const verbogen = (biege, [start, ...stuecke]) => c => {
  c.moveTo(...biege(...start));
  for (const s of stuecke) {
    const p = []; for (let i = 0; i < s.length; i += 2) p.push(...biege(s[i], s[i + 1]));
    if (p.length === 2) c.lineTo(...p); else if (p.length === 4) c.quadraticCurveTo(...p); else c.bezierCurveTo(...p);
  }
  c.closePath();
};

/** Tropfen ploppt neben dem Kopf auf, spritzt hoch, fällt und schrumpft; u = 0 bis 1 */
function tropfen(c, seite, u, y, weg) {
  const gross = 0.15 * smooth(u * 6) * smooth((1 - u) * 3.5); if (gross < 0.02) return;
  bei(c, seite * (0.72 + 0.06 * u + weg), y - 0.42 * u + 0.72 * u * u, -seite * (0.9 - u * 0.9), gross, () => {
    gesichtRand(c, [TROPFEN], 0.19 / gross, 0.09 / gross); gesichtFlaeche(c, TROPFEN, "#35b9ff");
    gesichtFlaeche(c, ell(-0.35, 0.15, 0.22, 0.4, 0.2), "#fff", 0.9);
  });
}

/** Zusammengebissene Zähne, auf = Spalt */
function zaehne(c, y, breite, hoch, auf) {
  const maul = box(-breite, y - hoch, breite * 2, hoch * 2, hoch * 0.75);
  gesichtFlaeche(c, maul, "#fff");
  gesichtInnen(c, maul, () => {
    gesichtLinie(c, k => { for (const x of [-0.5, 0, 0.5]) { k.moveTo(x * breite, y - hoch); k.lineTo(x * breite, y + hoch); } }, 0.04);
    gesichtLinie(c, k => { k.moveTo(-breite, y); k.lineTo(breite, y); }, 0.045 + auf, "#5a1838");
  });
  gesichtLinie(c, maul, 0.07);
}

/** Wackelpudding: schlackert auf dem Teller, die Kirsche hinkt hinterher, er beißt die Zähne zusammen und schwitzt */
export default (c, r, t = 0) => {
  const w = t / DAUER * TAU, schwung = w * 2 + 0.9, zittern = sin(w * 9) * 0.01, klappern = Math.max(0, sin(w * 4 + 0.6)), stauch = 0.075 * sin(w * 2 + 0.4);
  // h = Höhe im Pudding: Bauch und Deckel schwingen gegenläufig, der Fuß klebt am Teller; gestaucht wird er breit
  const bug = h => 0.085 * sin(schwung) * sin(h * 4.3) + 0.035 * h * sin(w) + zittern * h, lageY = h => FUSS - HOEHE * h * (1 + stauch);
  const biege = (x, y) => { const h = (FUSS - y) / HOEHE, k = clamp(h, 0, 1); return [x * (1 - stauch * 1.3 * sin(k * 2.6)) + bug(k), lageY(h)]; };
  c.save(); c.scale(r * 0.93, r * 0.93); c.lineJoin = c.lineCap = "round"; c.translate(0, 0.02);

  const leib = verbogen(biege, LEIB), teller = ell(0, 0.63, 0.82, 0.19), [kx, ky] = biege(0, -0.62);
  // Die Kirsche folgt dem Deckel verspätet und weiter ausgeschlagen, beim Strecken hebt sie ab
  const hops = 0.12 * Math.max(0, sin(w * 2 - 0.9)), x = kx + 0.13 * sin(schwung - 1.5), y = ky - 0.1 - hops, kirsche = ell(x, y, 0.155, 0.155 + hops * 0.15);
  for (const [seite, start, hoch] of SCHWEISS) tropfen(c, seite, ((t / DAUER + start) % 1) * 2, hoch, Math.max(0, seite * bug(0.7)));
  gesichtRand(c, [teller, leib, kirsche], RAND, 0);
  gesichtTeil(c, teller, ["#dcecff", "#dcecff", "#6f9df0"], null, 0, 0.06);
  gesichtFlaeche(c, ell(0, 0.62, 0.68, 0.11), "#9dbdf5");
  gesichtTeil(c, kirsche, KIRSCHE, null, 0.03, 0.04); gesichtFlaeche(c, ell(x - 0.05, y - 0.06, 0.045, 0.032, -0.6), "#fff");

  gesichtTeil(c, leib, LILA, () => {
    gesichtLinie(c, k => {
      for (const q of [-0.4, -0.2, 0, 0.2, 0.4]) { k.moveTo(...biege(q * 0.8, -0.4)); k.quadraticCurveTo(...biege(q * 0.88, 0.1), ...biege(q, 0.62)); }
    }, 0.065, "#8f4fe8");
    gesichtForm(c, verbogen(biege, GUSS), "#ff5a9e", 0.055);
    gesichtLinie(c, k => { k.moveTo(...biege(-0.33, -0.46)); k.quadraticCurveTo(...biege(-0.22, -0.515), ...biege(-0.06, -0.51)); }, 0.07, "#fff");
  });

  bei(c, bug(0.42), lageY(0.46) - 0.072, (bug(0.65) - bug(0.25)) * 0.8, 1, () => {
    const blick = 0.36 * (smooth(sin(w) * 2 + 0.9) * 2 - 1) + sin(w * 7) * 0.13;   // Seitenblick springt, Pupillen zittern
    for (const d of [-1, 1]) {
      gesichtAuge(c, d * 0.2, 0.05, 0.19, blick, 0.06 + cos(w * 7) * 0.08, 0.44);
      gesichtLinie(c, k => { k.moveTo(d * 0.38, -0.13); k.quadraticCurveTo(d * 0.29, -0.19, d * 0.14, -0.25); }, 0.08, INK);
    }
    zaehne(c, 0.365, 0.33, 0.115 + 0.025 * klappern, 0.07 * klappern);
  });
  c.restore();
};
