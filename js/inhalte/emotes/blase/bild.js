// Schaumbad: steigt in der Seifenblase auf, schlägt einen Purzelbaum, sie platzt, er plumpst in den Schaum neben die Ente
import { INK, TAU, amBoden, aufkleber, back, bei, blit, circ, clamp, ell, figurKopf, fuellen, huegel, kegelVerlauf, layer, linienLagen, mix, smooth, zeitkurve } from "../../zeichnen.js";

const PLATZT = 1.34, LANDET = 1.58, RADIUS = 1.03, SCHILLER = ["#4fe3f5", "#7fa8ff", "#ff7fd2", "#ffd76a", "#6ff0c0", "#4fe3f5"];

/** Getöntes Inneres hinter dem Kopf */
const innen = () => layer("blase-innen", -1.2, -1.2, 1.2, 1.2, c => {
  const g = c.createRadialGradient(-0.25, -0.3, 0.1, 0, 0, RADIUS);
  for (const [u, f] of [[0, "236,250,255,.72"], [0.55, "176,232,255,.75"], [0.82, "190,190,255,.82"], [1, "255,150,220,.9"]]) g.addColorStop(u, `rgba(${f})`);
  circ(c, 0, 0, RADIUS); fuellen(c, g, 0);
}, 80);
/** Haut vor dem Kopf: zarter Rand, ungleich dicke Schillersichel und durchscheinende Schlieren (dreht sich langsam) */
const haut = () => layer("blase-haut", -1.2, -1.2, 1.2, 1.2, c => {
  linienLagen(c, q => q.arc(0, 0, RADIUS, 0, TAU), [0.15, "#fff"], [0.055, INK]);
  const bunt = kegelVerlauf(c, 0, RADIUS, SCHILLER);
  c.fillStyle = bunt; c.beginPath(); c.arc(0, 0, RADIUS - 0.03, 0, TAU); c.arc(0.05, -0.04, RADIUS - 0.12, 0, TAU, true); c.fill("evenodd");
  c.globalAlpha = 0.34; c.strokeStyle = bunt; c.lineWidth = 0.13;
  for (const [R, a, b] of [[0.76, 0.5, 1.9], [0.58, 3.2, 4.6], [0.78, 3.9, 5.2]]) { c.beginPath(); c.arc(0, 0, R, a, b); c.stroke(); }
}, 80);
/** Glanz steht fest: große Sichel oben links, Gegenlicht unten rechts */
const glanz = () => layer("blase-glanz", -1.2, -1.2, 1.2, 1.2, c => {
  c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, 0.88, 3.4, 4.45); c.quadraticCurveTo(-0.62, -0.62, -0.85, -0.225); c.fill();
  circ(c, -0.03, -0.83, 0.055); c.fill(); linienLagen(c, q => q.arc(0, 0, 0.83, 0.45, 1.05), [0.07, "rgba(255,255,255,.9)"]);
}, 80);
/** Schaumberg aus wenigen großen Ballen: eine gemeinsame Kontur, Schattenkante unten rechts */
function schaum(c, ballen, schatten) {
  const alle = (dx, dy, kleiner) => {
    c.beginPath(); for (const [x, y, R] of ballen) { c.moveTo(x + dx + R - kleiner, y + dy); c.arc(x + dx, y + dy, R - kleiner, 0, TAU); }
  };
  alle(0, 0, 0); for (const [breite, farbe] of [[0.24, "#fff"], [0.14, INK]]) { c.lineWidth = breite; c.strokeStyle = farbe; c.stroke(); }
  fuellen(c, "#8fc4f7", 0); alle(-schatten * 0.5, -schatten * 0.8, schatten * 0.5); fuellen(c, "#fff", 0);
}
const berge = (name, ballen) => layer("blase-" + name, -1.7, -1.3, 1.7, 0.2, c => schaum(c, ballen, 0.13), 80);
const hinten = () => berge("hinten", [[-0.85, -0.36, 0.34], [-0.1, -0.54, 0.46], [0.98, -0.46, 0.4]]);
const vorn = () => berge("vorn", [[-1.2, -0.13, 0.21], [-0.66, -0.29, 0.4], [-0.08, -0.14, 0.24], [0.52, -0.34, 0.45], [1.16, -0.17, 0.27],
  [1.43, -0.04, 0.1]]);
const haube = () => layer("blase-haube", -0.8, -0.9, 0.8, 0.4,
  c => schaum(c, [[0.02, -0.12, 0.34], [-0.38, 0.05, 0.22], [0.4, 0.04, 0.23], [0.12, -0.5, 0.2]], 0.1), 80);
const ente = () => layer("blase-ente", -0.6, -0.7, 0.7, 0.4, c => {
  const rumpf = q => {
    q.moveTo(-0.38, -0.22); q.quadraticCurveTo(-0.32, 0.2, 0, 0.2); q.quadraticCurveTo(0.33, 0.2, 0.28, -0.1); q.quadraticCurveTo(0, 0.02, -0.38, -0.22);
  };
  aufkleber(c, [[rumpf, "#ffd62e"], [ell(0.39, -0.24, 0.13, 0.075, 0.1), "#ff8a1f"], [ell(0.16, -0.27, 0.22), "#ffd62e"]], 0.055);
  c.beginPath(); ell(0.12, -0.05, 0.13, 0.08)(c); fuellen(c, "#ffd62e", 0); linienLagen(c, q => q.arc(-0.06, 0, 0.11, 0.2, 2.4), [0.05, "#e09a12"]);
  circ(c, 0.22, -0.31, 0.06); fuellen(c, INK, 0); circ(c, 0.2, -0.335, 0.025); fuellen(c, "#fff", 0);
}, 120);
const perle = () => layer("blase-perle", -1.4, -1.4, 1.4, 1.4, c => {
  aufkleber(c, [[ell(0, 0, 1), "#a8ecff"]], 0.28);
  c.beginPath(); ell(0.25, 0.38, 0.45, 0.25, -0.7)(c); fuellen(c, "#ffc3ec", 0); circ(c, -0.32, -0.35, 0.3); fuellen(c, "#fff", 0);
}, 20);
const tropfen = c => {
  c.moveTo(1.5, 0); c.quadraticCurveTo(0.3, 0.95, -0.4, 0.75); c.arc(-0.4, 0, 0.75, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(0.3, -0.95, 1.5, 0);
};
const fetzen = c => c.arc(-0.7, 0, 0.7, -0.35, 0.35);
/** Platzen: Tropfen und Fetzen der Haut spritzen als Fächer nach oben und zur Seite */
function platzen(c, u) {
  if (u <= 0 || u >= 1) return;
  const weit = 1 - (1 - u) ** 3, gross = 0.21 * clamp(u * 9, 0, 1) * (1 - smooth((u - 0.4) / 0.6));
  for (let i = 0; i < 10; i++) {
    const w = Math.PI * (0.86 + i / 9 * 1.28), R = 0.85 + (i % 2 ? 0.3 : 0.55) * weit, x = Math.cos(w) * R, y = Math.sin(w) * R * 0.8 + u * u * 0.7;
    if (i % 2) bei(c, x, y, w + u * 2, gross * 4, () => linienLagen(c, fetzen, [0.24, "#fff"], [0.15, INK], [0.075, SCHILLER[i >> 1]]));
    else bei(c, x, y, w + u * Math.cos(w) * 0.8, gross, () => aufkleber(c, [[tropfen, i % 4 ? "#ff9fe0" : "#6fdcff"]], 0.26));
  }
}
const PERLEN = [[-1.3, 0.1, 0.15], [1.36, 0.34, 0.13], [-1.38, 0.58, 0.1], [1.3, 0.72, 0.17]];

export default (_c, p, r, k, e, t, schuh) => {
  const d = p.dir, u = k - LANDET, da = back(k / 0.3) * clamp((2.16 - k) * 8, 0, 1), feder = u > 0 ? Math.exp(-u * 7) * Math.cos(u * 21) : 0;
  const drin = zeitkurve(k, [[0, 0], [0.4, 1]]), fall = clamp((k - PLATZT - 0.04) / 0.2, 0, 1) ** 2,
    bad = zeitkurve(k, [[PLATZT, 0], [LANDET, 1], [2, 1], [2.18, 0]]);
  const s = zeitkurve(k, [[0, 1], [0.24, 0.63], [PLATZT, 0.63], [LANDET, 0.72], [2, 0.72], [2.18, 1]]), sy = u > 0 ? 1 - 0.17 * feder : 1 + 0.08 * fall;
  // Blase schwebt an ihrem Platz, danach fällt der Kopf in den Schaum
  const mitte = -1.48 + 0.03 * Math.sin(k * 5), bx = d * (0.12 + 0.05 * Math.sin(k * 3.4)) * drin,
    unten = -s * sy - 0.45 * bad - 0.14 * huegel(k, LANDET + 0.14, LANDET + 0.38);
  const x = k < PLATZT ? bx : bx + (d * 0.2 * bad - bx) * bad, y = k < PLATZT ? -s + (mitte + s) * drin : mitte + (unten - mitte) * fall;
  const rolle = k < PLATZT ? zeitkurve(k, [[0.12, 0], [0.4, -0.3], [0.56, -0.35], [1.22, TAU]]) : 0, rot = d * rolle + (u > 0 ? d * 0.12 * Math.sin(u * 9) * Math.exp(-u * 4) : 0);
  const flach = 1 - 0.35 * zeitkurve(k, [[0.1, 0], [0.4, 1], [PLATZT + 0.06, 1], [LANDET, 0]]) - 0.22 * feder, wabbel = 0.03 * Math.sin(k * 7),
    tiefer = 0.15 * drin * (1 - fall);
  const wachsen = (c, ebene) => bei(c, 0, 0, 0, d * (0.6 + 0.4 * da) * (1 + 0.08 * feder), () => blit(c, ebene), Math.max(0.01, da * flach));
  /** Die Blase bläht sich aus dem Schaum auf: erst hinter dem Kopf, sobald sie ihn umschließt auch davor */
  const weit = back((k - 0.1) / 0.36), umschliesst = k > 0.235;
  const kugel = (c, malen) => {
    if (weit > 0.03 && k < PLATZT) bei(c, x, mix(-0.35, y, Math.min(1, weit)), 0, weit * (1 + wabbel), malen, weit * (1 - wabbel));
  };
  const huelle = c => { bei(c, 0, 0, k * 1.1, 1, () => blit(c, haut())); blit(c, glanz()); };
  return {
    weg: true,
    back: c => amBoden(c, p, r, () => {
      if (da > 0.08) wachsen(c, hinten());
      kugel(c, () => { blit(c, innen()); if (!umschliesst) huelle(c); });
      const versteckt = zeitkurve(k, [[0, 0], [0.18, 1], [2.02, 1], [2.17, 0]]);   // der Schuh taucht im Schaum unter
      if (versteckt < 1) bei(c, -d * 0.1, 0.25 - 0.5 * versteckt, 0, 1 / r, () => schuh(c, 0, 0, r * 16 / 54, d, 0));
      figurKopf(c, p, x - Math.sin(rot) * tiefer, y + Math.cos(rot) * tiefer, s, rot, 2 - sy, sy, { mood: "happy", blink: u > -0.06 && u < 0.08, t });
      const hut = u > 0 ? back(u / 0.2) * clamp((2.07 - k) * 9, 0, 1) : 0;
      if (hut > 0.02) bei(c, x - d * 0.06, y - s * sy * 0.98, d * 0.2 * feder, d * hut * 0.8, () => blit(c, haube()), hut * 0.8 * (1 + 0.3 * feder));
    }),
    front: c => amBoden(c, p, r, () => {
      if (umschliesst) kugel(c, () => huelle(c));
      if (da > 0.08) wachsen(c, vorn());
      for (const [px, start, gross] of PERLEN) {
        const v = (k - 0.2 - start) / 1.05, g = gross * clamp(v * 5, 0, 1) * clamp((1 - v) * 10, 0, 1);
        if (g > 0.02) bei(c, d * px + Math.sin(k * 4 + start * 9) * 0.05, -0.6 - v * 1.7, 0, g, () => blit(c, perle()));
      }
      // Die Ente schaukelt, macht bei der Landung einen Salto und schwimmt weiter
      const salto = clamp(u / 0.42, 0, 1), ey = (-0.34 * flach + 0.025 * Math.sin(k * 6)) * da - 0.8 * huegel(salto);
      if (da > 0.08) bei(c, -d * 1.08, ey, d * (Math.sin(k * 6) * 0.09 - salto * TAU), d * da * 1.12, () => blit(c, ente()), da * 1.12);
      if (k > PLATZT) bei(c, bx, mitte, 0, 1, () => platzen(c, (k - PLATZT) / 0.42));
    }),
  };
};
