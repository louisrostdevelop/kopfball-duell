// Discofieber: Sternbrille auf, im Takt von Leuchtplatte zu Leuchtplatte, Drehung, Siegerpose im Licht der Discokugel
import { INK, TAU, amBoden, aufkleber, back, bei, blit, box, clamp, ell, figurKopf, fuellen, huegel, inside, layer, linienLagen, mischeRgb, poly, smooth, star, zeitkurve } from "../../zeichnen.js";

const DREHT = 1.24, POSE = 1.58, KUGEL_Y = -2.24, KUGEL_R = 0.32;
// Boden: zwei Reihen mit drei Platten; Reihe z liegt zwischen ZEILEN[z] und ZEILEN[z + 1] und ist dort WEITEN breit (halb)
const ZEILEN = [-0.52, -0.22, 0.12], WEITEN = [1.12, 1.29, 1.46], FARBEN = [[255, 70, 180], [255, 214, 30], [30, 225, 215]];
const WEISS = [255, 255, 240], NACHT = [70, 30, 150];
const ecke = (i, z) => WEITEN[z] * (i * 2 / 3 - 1), farbeVon = (i, z) => FARBEN[(i + z * 2) % 3];
const platte = (i, z, m) => poly([[ecke(i, z) + m, ZEILEN[z] + m * 0.75], [ecke(i + 1, z) - m, ZEILEN[z] + m * 0.75],
  [ecke(i + 1, z + 1) - m, ZEILEN[z + 1] - m * 0.75], [ecke(i, z + 1) + m, ZEILEN[z + 1] - m * 0.75]]);

/** Tanzboden ohne Licht: Platten mit Glanzkante oben links */
const boden = () => layer("tanz-boden", -1.65, -0.7, 1.65, 0.4, c => {
  const [h, , v] = WEITEN;
  aufkleber(c, [[poly([[-h, ZEILEN[0]], [h, ZEILEN[0]], [v, ZEILEN[2]], [v, ZEILEN[2] + 0.12], [-v, ZEILEN[2] + 0.12], [-v, ZEILEN[2]]]), "#5a45e0"]], 0.07);
  for (let z = 0; z < 2; z++) for (let i = 0; i < 3; i++) {
    const f = farbeVon(i, z);
    aufkleber(c, [[platte(i, z, 0), mischeRgb(f, NACHT, 0.1)]], 0.055, 0); c.beginPath(); platte(i, z, 0.09)(c); fuellen(c, mischeRgb(f, WEISS, 0.08), 0);
    const oben = ZEILEN[z] + 0.06;
    const kante = q => { q.moveTo(ecke(i, z + 1) + 0.09, ZEILEN[z + 1] - 0.07); q.lineTo(ecke(i, z) + 0.07, oben); q.lineTo(ecke(i + 1, z) - 0.08, oben); };
    linienLagen(c, kante, [0.04, "rgba(255,255,255,.85)"]);
  }
}, 80);
/** Platte i der vorderen und hinteren Reihe leuchtet mit Stärke a */
function leuchten(c, i, a) {
  if (a < 0.03) return;
  c.save(); c.globalAlpha *= a;
  for (const z of [0, 1]) for (const [rand, weiss] of [[0.03, 0.2], [0.1, 0.66]]) {
    c.beginPath(); platte(i, z, rand)(c); fuellen(c, mischeRgb(farbeVon(i, z), WEISS, weiss), 0);
  }
  c.restore();
}
/** Lichtkegel von der Kugel auf Platte i: oben satt, zum Boden hin ausgeblendet; öffnet sich mit a wie ein Fächer */
function kegel(c, i, a) {
  if (a < 0.03) return;
  const rgb = farbeVon(i, 1).join(), m = (ecke(i, 1) + ecke(i + 1, 1)) * 0.58, b = 0.4 * a, g = c.createLinearGradient(0, KUGEL_Y, 0, -0.15);
  [[0, 0.95], [0.6, 0.7], [1, 0]].forEach(([u, q]) => g.addColorStop(u, `rgba(${rgb},${q})`));
  c.beginPath(); c.moveTo(m * 0.15 - b / 3, KUGEL_Y); c.lineTo(m * 0.15 + b / 3, KUGEL_Y); c.lineTo(m + b, -0.25);
  c.ellipse(m, -0.25, b, 0.13 * a, 0, 0, Math.PI); c.closePath();
  c.save(); c.globalCompositeOperation = "screen"; fuellen(c, g, 0); c.restore();
}
/** Discokugel: gewölbte Spiegelplättchen wandern, Licht von oben links */
function kugel(c, dreh) {
  const R = KUGEL_R, H = Math.PI / 2, reihen = 5, spalten = 10;
  aufkleber(c, [[box(-0.1, -R - 0.07, 0.2, 0.14, 0.03), "#ffc93a"], [ell(0, 0, R), "#2b3a94"]], 0.07);
  inside(c, ell(0, 0, R - 0.03), () => {
    for (let z = 0; z < reihen; z++) for (let i = 0; i < spalten; i++) {
      const w = (i / spalten * TAU + dreh + z % 2 * 0.3) % TAU - Math.PI, w0 = Math.max(w, -H), w1 = Math.min(w + TAU / spalten, H);
      if (w1 - w0 < 0.12) continue;
      const b0 = -H + z / reihen * Math.PI, b1 = b0 + Math.PI / reihen, x = (a, b) => Math.sin(a) * Math.cos(b) * R, y = b => Math.sin(b) * R,
        n = (i + z * 2) % 10;
      const hell = clamp(0.62 - 0.5 * Math.sin((w0 + w1) / 2) - 0.5 * Math.sin((b0 + b1) / 2) + (n % 3 - 1) * 0.16, 0, 1);
      c.fillStyle = n === 0 ? "#ff6cc4" : n === 4 ? "#4ff0e0" : n === 7 ? "#ffe04a" : mischeRgb([84, 112, 224], [255, 255, 255], hell);
      c.beginPath(); poly([[x(w0, b0) + 0.014, y(b0) + 0.014], [x(w1, b0) - 0.014, y(b0) + 0.014], [x(w1, b1) - 0.014, y(b1) - 0.014],
        [x(w0, b1) + 0.014, y(b1) - 0.014]])(c); c.fill();
    }
  });
  c.fillStyle = "#fff"; c.beginPath(); ell(-R * 0.44, -R * 0.46, R * 0.22, R * 0.13, -0.7)(c); c.fill();
}
const brille = () => layer("tanz-brille", -1.1, -0.7, 1.1, 0.7, c => {
  linienLagen(c, q => { q.moveTo(-0.2, -0.02); q.lineTo(0.2, -0.02); }, [0.13, INK]);
  aufkleber(c, [-1, 1].map(s => [star(s * 0.42, 0.02, 0.29, 0.48), "#ff2f92"]), 0.07);
  for (const x of [-0.42, 0.42]) {
    c.beginPath(); star(x, 0.02, 0.17, 0.28)(c); fuellen(c, "#ffe14a", 0);
    linienLagen(c, q => { q.moveTo(x - 0.1, 0.06); q.lineTo(x + 0.03, -0.09); }, [0.075, "#fff"]);
  }
}, 80);
const note = () => layer("tanz-note", -0.9, -1.5, 1.5, 1.4, c => {
  const hals = q => { q.moveTo(0.36, 0.5); q.lineTo(0.36, -1); q.quadraticCurveTo(0.55, -0.55, 1, -0.45); }, bauch = ell(0, 0.55, 0.42, 0.32, -0.3);
  for (const [breite, farbe] of [[0.85, "#fff"], [0.55, INK], [0.2, "#ffd62e"]]) {
    linienLagen(c, hals, [breite, farbe]); linienLagen(c, bauch, [breite - 0.2, farbe]); fuellen(c, farbe, 0);
  }
}, 26);
const funkeln = (c, x, y, s, rot) => { if (s > 0.08) bei(c, x, y, rot, s, () => aufkleber(c, [[star(0, 0, 0.36, 1, 4), "#fff6b0"]], 0.2)); };

export default (_c, p, r, k, e, t, schuh) => {
  // ort: -1 hintere, 1 vordere Platte; jeder Sprung federt nach, am Platz wippt der Kopf im Takt weiter
  const d = p.dir, ort = zeitkurve(k, [[0.16, 0], [0.36, -1], [0.7, -1], [0.92, 1], [DREHT, 1], [POSE, 0]]),
    klein = zeitkurve(k, [[0, 0], [0.18, 1], [2.02, 1], [2.17, 0]]);
  const da = back(k / 0.24) * clamp((2.18 - k) * 9, 0, 1), dreh = huegel(k, DREHT, POSE),
    pose = zeitkurve(k, [[POSE, 0], [POSE + 0.12, 1], [2.02, 1], [2.12, 0]]), platz = back((k - POSE) / 0.2) * klein;
  const sprung = huegel(k, 0.16, 0.36) + huegel(k, 0.7, 0.92) + 1.5 * dreh, wippt = huegel(k, 0.48, 0.66) + huegel(k, 1.02, 1.2),
    landung = [0.34, 0.64, 0.9, 1.56].reduce((q, a) => q + huegel(k, a, a + 0.16), 0);
  const s = 1 - 0.26 * klein + 0.08 * platz, sy = 1 - 0.09 * landung + 0.09 * (sprung - 1.5 * dreh + wippt), x = d * 0.58 * ort * klein,
    umlauf = Math.cos(smooth((k - DREHT) / (POSE - DREHT)) * TAU), blick = umlauf < 0 ? -d : d;
  const rot = d * klein * ((0.12 + 0.24 * wippt) * ort * (1 - dreh) - 0.1 * pose),
    an = i => Math.max(clamp(1.2 - Math.abs(d * ort - (i - 1)) * 2.2, 0, 1) * klein * (1 - pose), pose);
  return {
    weg: true,
    back: c => amBoden(c, p, r, () => {
      if (da > 0.02) bei(c, 0, 0, 0, da, () => {
        blit(c, boden()); for (const i of [0, 2, 1]) { leuchten(c, i, an(i)); kegel(c, i, an(i)); }
        bei(c, 0, KUGEL_Y, 0.07 * Math.sin(k * TAU), 1, () => kugel(c, k * 1.6));
      });
      const takt = 0.45 * Math.max(0, Math.sin(k * 18)) * (1 - Math.min(1, sprung)) * (1 - pose), g = 1 - 0.12 * klein;
      bei(c, x + d * (0.5 * klein + 0.24 * pose - 0.1), 0.25 - 0.39 * klein - 0.16 * sprung, -d * takt * klein, g / r, () => schuh(c, 0, 0, r * 16 / 54, blick, 0));
      bei(c, x, -s * sy - klein * (0.14 - 0.25 * pose + 0.2 * sprung + 0.08 * wippt), rot, 1, () => {
        figurKopf(c, p, 0, 0, s, 0, 2 - sy, sy, { dir: blick, mood: "happy", t });
        const auf = back((k - 0.06) / 0.2) * clamp((2.12 - k) * 8, 0, 1);
        if (auf > 0.03) bei(c, blick * 0.13 * s * Math.abs(umlauf), (-0.09 - Math.max(0, 1 - auf) * 0.9) * s, 0, 0.94 * s, () => blit(c, brille()));
        for (const a of dreh > 0.1 ? [0.15, Math.PI + 0.15] : []) {
          linienLagen(c, q => q.ellipse(0, 0.14, 1.06, 0.5, 0, a, a + 0.95 * dreh), [0.24, "#fff"], [0.16, INK], [0.085, "#ffe14a"]);
        }
      });
    }),
    front: c => amBoden(c, p, r, () => {
      for (const [nx, start] of [[1.15, 0.26], [-1.15, 0.84]]) {
        const u = (k - start) / 0.5, gross = 0.27 * back(u * 4) * clamp((1 - u) * 6, 0, 1);
        if (u > 0.05 && u < 0.97) bei(c, d * nx + Math.sin(u * 7) * 0.06, -1.05 - u * 0.7, Math.sin(k * TAU) * 0.25, gross, () => blit(c, note()));
      }
      funkeln(c, -d * 1.12, -1.75, 0.3 * pose, k); funkeln(c, d * 1.12, -1.5, 0.26 * pose, -k);
    }),
  };
};
