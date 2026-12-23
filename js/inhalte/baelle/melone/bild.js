// Wassermelone: der rote Schnitt ist ein lachender Mund; ein Treffer spritzt Saft, die Spur ist eine lange Melonenspalte
import { INK, ballBand, ballPunkte, bei, blinzeln, ell, fuellen, inside, shape, strich, stroke, trefferFeder, trefferFlug } from "../../zeichnen.js";

const HELL = "#c4f545", DUNKEL = "#0a5234", RAND = "#f0ffcf", ROT = "#ff3b52", SAFT = "#ff5468", KERN = "#2b1226";
/** Tropfen beim Treffer: [Winkel zur Mundmitte, Weite, Größe] */
const SPRITZER = [[-0.95, 1.34, 0.23], [-0.05, 1.4, 0.3], [0.85, 1.32, 0.2]];

/** Der Bauch ist schwer: die Melone rollt ganz herum, bleibt aber nahe der aufrechten Lage länger */
const neigung = s => s.a - 0.72 * Math.sin(s.a);

/** Kern oder Safttropfen vom Radius z, Spitze in Richtung rot (0 = oben) */
function tropfen(c, x, y, z, rot, farbe = KERN) {
  bei(c, x, y, rot, z, () => {
    const saft = farbe !== KERN;
    c.lineJoin = "round"; c.beginPath(); c.moveTo(0, -1.45); c.bezierCurveTo(0.4, -0.7, 0.85, -0.2, 0.78, 0.35);
    c.bezierCurveTo(0.6, 1.1, -0.6, 1.1, -0.78, 0.35); c.bezierCurveTo(-0.85, -0.2, -0.4, -0.7, 0, -1.45); c.closePath();
    if (saft) { strich(c, 0.95, "#fff"); stroke(c, 0.4); }
    fuellen(c, farbe, 0);
    shape(c, ell(-0.28, 0.05, 0.17, 0.36, 0.2), saft ? "#ffd3d9" : "rgba(255,255,255,.75)", null);
  });
}

/** Weich gewellter Streifen auf dem Längengrad m vom Stiel zum unteren Pol: in der Mitte breit, an den Polen spitz */
function streifen(c, m, w) {
  const n = 28, punkt = (i, sg) => {
    const hoehe = (i / n - 0.5) * Math.PI, dick = w * (1 + 0.3 * Math.cos(hoehe * 7)), welle = 0.05 * Math.sin(hoehe * 7);
    c.lineTo(Math.sin(m + welle + sg * dick) * Math.cos(hoehe) * 1.03, Math.sin(hoehe) * 1.03);
  };
  shape(c, () => { for (let i = 0; i <= n; i++) punkt(i, -1); for (let i = n; i >= 0; i--) punkt(i, 1); c.closePath(); }, DUNKEL, null);
}

const blatt = c => {
  c.moveTo(-0.02, 0); c.bezierCurveTo(-0.12, -0.34, -0.42, -0.36, -0.62, -0.2); c.bezierCurveTo(-0.5, 0.02, -0.24, 0.1, -0.02, 0); c.closePath();
};
const stamm = c => { c.beginPath(); c.moveTo(0, 0.05); c.quadraticCurveTo(0, -0.2, 0.14, -0.29); };
/** Stängel mit Blatt am oberen Pol; aufkleber = nur der weiße Rand dahinter */
function stiel(c, r, s, aufkleber) {
  bei(c, 0, 0, neigung(s), r, () => bei(c, 0, -0.95, trefferFeder(s, 34, 6, 0.5) * 0.2, 0.74, () => {
    if (aufkleber) { c.lineCap = "round"; shape(c, blatt, null, "#fff", 0.34); stamm(c); strich(c, 0.5, "#fff"); return; }
    shape(c, blatt, "#3fc63c", INK, 0.11);
    c.lineCap = "round"; shape(c, () => { c.moveTo(-0.14, -0.07); c.quadraticCurveTo(-0.3, -0.16, -0.46, -0.17); }, null, "#b5f58a", 0.055);
    c.lineCap = "butt"; stamm(c); stroke(c, 0.3); strich(c, 0.17, "#a9793f");
    shape(c, ell(0.14, -0.29, 0.07, 0.125, -0.55), "#ffe3a6", INK, 0.06);
  }));
}

/** Schnitt als Mund: e = Größe, y = Höhe der Schnittkante, tief = wie weit offen */
const mund = (e, y, tief) => c => {
  c.moveTo(-0.74 * e, y); c.quadraticCurveTo(0, y + 0.16, 0.74 * e, y);
  c.bezierCurveTo(0.64 * e, y + tief * e, -0.64 * e, y + tief * e, -0.74 * e, y); c.closePath();
};
/** gross = Mund vergrößert: im Spiel trägt das Rot die Fernwirkung */
function gesicht(c, s, gross) {
  const tief = 0.86 + (s.hit < 0.6 ? 0.12 * Math.exp(-s.hit * 5) : 0), zu = s.hit < 0.32 || blinzeln(s.t, 3.4) < 0.5;
  bei(c, 0, gross ? -0.06 : 0, 0, gross ? 1.2 : 1, () => {
    shape(c, mund(1, 0.08, tief), RAND, INK, 0.08);
    inside(c, mund(0.82, 0.155, tief), () => { c.fillStyle = ROT; c.fillRect(-1, 0, 2, 1); shape(c, ell(0, 0.8, 0.42, 0.2), "#ff8391", null); });
    for (const [x, y, w] of [[-0.33, 0.35, 0.3], [0, 0.45, 0], [0.33, 0.35, -0.3]]) tropfen(c, x, y, 0.105, w);
  });
  for (const sg of [-1, 1]) {
    const x = sg * 0.32, y = gross ? -0.34 : -0.29;
    if (zu) { c.beginPath(); c.moveTo(x - 0.2, y + 0.1); c.quadraticCurveTo(x, y - 0.28, x + 0.2, y + 0.1); stroke(c, 0.13); continue; }
    shape(c, ell(x, y, 0.265, 0.31), "#fff", INK, 0.08);
    shape(c, ell(x - sg * 0.035, y + 0.05, 0.155, 0.195), INK, null); shape(c, ell(x - sg * 0.035 - 0.045, y - 0.035, 0.08), "#fff", null);
  }
}

export default {
  shade: 0.2,
  under(c, r, s) { stiel(c, r, s, true); },
  draw(c, r, s) {
    bei(c, 0, 0, neigung(s), r, () => {
      c.lineCap = "round"; c.fillStyle = HELL; c.fillRect(-1.1, -1.1, 2.2, 2.2);
      for (const [m, w] of [[-1.22, 0.1], [-0.62, 0.095], [0, 0.085], [0.62, 0.095], [1.22, 0.1]]) streifen(c, m, w);
      gesicht(c, s, r < 30);
    });
    c.beginPath(); c.arc(0, 0, r * 0.89, -2.62, -2.2); c.lineCap = "round"; strich(c, r * 0.09, "rgba(255,255,255,.9)");
  },
  over(c, r, s) {
    stiel(c, r, s, false);
    trefferFlug(s, (u, weg, gr) => bei(c, 0, 0, neigung(s) + Math.PI / 2, r, () => SPRITZER.forEach(([w, weit, z]) => {
      const d = 0.95 + (weit - 0.95) * weg; tropfen(c, Math.cos(w) * d, Math.sin(w) * d, z * gr, w - Math.PI / 2, SAFT);
    })));
  },
  trail(c, pts, r) {
    // Rot doppelt: sonst scheint an den Fugen zwischen den Vierecken der helle Rand durch
    for (const [breit, farbe] of [[1.72, INK], [1.56, "#2fa53c"], [1.26, RAND], [1.06, ROT], [1.06, ROT]]) {
      ballBand(c, pts, (u, p) => r * breit * (1 - u) ** 0.8 * p.k, () => farbe);
    }
    ballPunkte(pts, 4, (p, u) => {
      if (u < 0.8) tropfen(c, p.x, p.y + (p.id % 8 ? 1 : -1) * r * 0.2 * (1 - u) * p.k, r * 0.23 * (1 - u * 0.8) * p.k, 1.9);
    });
    // Saft tropft unter der Spalte ab
    ballPunkte(pts, 9, (p, u) => { if (u > 0.12 && u < 0.95) tropfen(c, p.x, p.y + r * (0.75 + 0.7 * u * u), r * 0.32 * (1 - u * 0.6) * p.k, 0, SAFT); });
  },
};
