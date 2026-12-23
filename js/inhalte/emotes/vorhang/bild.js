// Vorhang auf: Scheinwerfer an, tiefe Verbeugung mit Ausfallschritt, zwei Rosen fliegen auf die Bühne, Vorhang zu und Zugabe
import { INK, TAU, amBoden, aufkleber, back, bei, blit, box, circ, clamp, ell, figurKopf, fuellen, huegel, inside, layer, linienLagen, mix, smooth, star, zeitkurve } from "../../zeichnen.js";

const ROT = "#e8283f", TIEF = "#a3122f", HELL = "#ff6a6f", GOLD = "#ffc93a", PINK = ["#ff5fa6", "#ffb3d4"], GELB = ["#ffb81f", "#ffe98a"];
// Maße in Kopfradien über dem Rasen: Oberkante des Stoffs, Kordel, Saum, Bühnenboden; RAND = halbe Breite der Bühne
const OBEN = -2.06, KORDEL = -0.84, SAUM = -0.1, BODEN = -0.2, RAND = 1.44, FALTEN = 3;

/** Vorhangbahn auf Seite s, von außen bis innen: gerafft 0..1 schnürt sie in der Mitte ein, schwung schiebt den Saum */
function vorhangbahn(c, s, innen, gerafft, schwung) {
  const breite = RAND - innen, ort = (u, eng) => s * (RAND - breite * u * (1 - gerafft * eng));
  const stellen = u => [ort(u, 0), ort(u, 0.62), ort(u, 0.05) + schwung * u];
  const runter = u => {
    const [o, m, b] = stellen(u); c.lineTo(o, OBEN);
    c.bezierCurveTo(o, OBEN + 0.7, m, KORDEL - 0.3, m, KORDEL); c.bezierCurveTo(m, KORDEL + 0.22, b, KORDEL + 0.3, b, SAUM);
  };
  const hoch = u => {
    const [o, m, b] = stellen(u); c.lineTo(b, SAUM);
    c.bezierCurveTo(b, KORDEL + 0.3, m, KORDEL + 0.22, m, KORDEL); c.bezierCurveTo(m, KORDEL - 0.3, o, OBEN + 0.7, o, OBEN);
  };
  const stoff = () => {
    runter(0); for (let i = 1; i <= FALTEN; i++) c.quadraticCurveTo(stellen((i - 0.5) / FALTEN)[2], SAUM + 0.1, stellen(i / FALTEN)[2], SAUM);
    hoch(1); c.closePath();
  };
  aufkleber(c, [[stoff, ROT]], 0.07, 0);
  inside(c, stoff, () => {
    for (let i = 0; i < FALTEN; i++) for (const [a, b, farbe] of [[0.62, 1, TIEF], [0.16, 0.36, HELL]]) {
      c.beginPath(); runter((i + a) / FALTEN); hoch((i + b) / FALTEN); c.closePath(); fuellen(c, farbe, 0);
    }
    c.fillStyle = GOLD; c.fillRect(-1.6, SAUM - 0.19, 3.2, 0.11);
  });
  linienLagen(c, stoff, [0.07, INK]);
  if (gerafft < 0.4) return;
  const aussen = ort(0, 0.62), ende = ort(1, 0.62);
  linienLagen(c, q => { q.moveTo(aussen, KORDEL - 0.05); q.quadraticCurveTo((aussen + ende) / 2, KORDEL + 0.09, ende, KORDEL); }, [0.18, INK], [0.09, GOLD]);
}
/** Dunkle, ruhige Bühne mit Dielen; darin ein einziger Lichtkegel */
const raum = () => layer("vorhang-raum", -1.6, -2.3, 1.6, 0.2, c => {
  aufkleber(c, [[box(-1.42, -2.1, 2.84, 2.1, 0), "#2c1a5e"]], 0.07);
  c.fillStyle = "#6b3a34"; c.fillRect(-1.385, -0.5, 2.77, 0.5); c.fillStyle = INK; c.fillRect(-1.42, -0.53, 2.84, 0.06);
}, 80);
const licht = () => layer("vorhang-licht", -1.6, -2.3, 1.6, 0.2, c => {
  c.fillStyle = "#ffe88a"; c.beginPath(); c.moveTo(-0.34, -2.1); c.lineTo(0.34, -2.1); c.lineTo(1.02, -0.27); c.ellipse(0, -0.27, 1.02, 0.15, 0, 0, Math.PI);
  c.closePath(); c.fill();
  c.fillStyle = "#fff8d0"; c.beginPath(); ell(0, -0.27, 0.86, 0.1)(c); c.fill();
}, 80);
/** Giebel mit goldener Bogenkante und Stern */
const giebel = () => layer("vorhang-giebel", -1.7, -2.7, 1.7, -1.6, c => {
  const bogen = q => { for (let i = 5; i > 0; i--) q.quadraticCurveTo(-1.5 + (i - 0.5) * 0.6, -1.64, -1.5 + (i - 1) * 0.6, -1.98); };
  const form = q => {
    q.moveTo(-1.5, -1.98); q.lineTo(-1.52, -2.16); q.bezierCurveTo(-1, -2.12, -0.72, -2.24, -0.52, -2.36); q.bezierCurveTo(-0.3, -2.5, 0.3, -2.5, 0.52, -2.36);
    q.bezierCurveTo(0.72, -2.24, 1, -2.12, 1.52, -2.16); q.lineTo(1.5, -1.98); bogen(q); q.closePath();
  };
  aufkleber(c, [[form, ROT]], 0.07);
  inside(c, form, () => {
    linienLagen(c, q => { q.moveTo(1.5, -1.98); bogen(q); }, [0.19, GOLD]);
    linienLagen(c, q => { q.moveTo(-1.44, -2.08); q.bezierCurveTo(-0.96, -2.04, -0.66, -2.17, -0.45, -2.31); }, [0.06, HELL]);
  });
  linienLagen(c, form, [0.07, INK]); aufkleber(c, [[star(0, -2.24, 0.15, 0.29), GOLD]], 0.06); circ(c, -0.05, -2.29, 0.05); fuellen(c, "#fff6cc", 0);
}, 80);
/** Rampe mit sechs Lampen, sie gehen von links nach rechts an */
function rampe(c, an) {
  aufkleber(c, [[box(-1.5, -0.13, 3, 0.22, 0.08), "#8f2f6b"]], 0.07);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-1.25 + i * 0.5, -0.07, 0.12, Math.PI, 0); c.closePath(); fuellen(c, an > i ? "#fff2a0" : "#a8702f", 0.05); }
}
/** Rose mit Stiel und Blatt, Blüte im Ursprung */
function rose(c, [blatt, kern]) {
  linienLagen(c, q => { q.moveTo(0, 0.5); q.quadraticCurveTo(0.45, 1.6, 0, 2.7); }, [1, "#fff"], [0.7, INK], [0.34, "#35b54a"]);
  aufkleber(c, [[q => { q.moveTo(0.2, 2.05); q.quadraticCurveTo(0.45, 1.1, 1.45, 1.2); q.quadraticCurveTo(1.3, 2.2, 0.2, 2.05); }, "#4fd05e"]], 0.22);
  const blaetter = q => { for (let i = 0; i < 5; i++) { const x = Math.cos(i * TAU / 5) * 0.58, y = Math.sin(i * TAU / 5) * 0.58; q.moveTo(x + 0.6, y); q.arc(x, y, 0.6, 0, TAU); } };
  linienLagen(c, blaetter, [0.9, "#fff"], [0.48, INK]);
  fuellen(c, blatt, 0); aufkleber(c, [[ell(0, 0, 0.58), kern]], 0.17, 0); linienLagen(c, q => q.arc(0.05, 0.02, 0.24, -2.2, 2), [0.16, INK]);
}
/** Rose kommt groß von vorn, steigt außen am Vorhang hoch und bleibt auf der Rampe liegen; s = Seite */
function wurf(c, u, s, farben, da) {
  if (u <= 0 || da < 0.05) return;
  const v = clamp(u, 0, 1), gross = 0.22 * mix(1.6, 1, v) * clamp(v * 8, 0, 1) * da;
  bei(c, s * mix(1.36, 1.3, v), mix(0.1, -0.2, v) - 4 * 0.8 * v * (1 - v) - 0.12 * huegel(u, 1, 1.5), s * (1.35 + (1 - v) * 2.4), gross, () => rose(c, farben));
}

export default (_c, p, r, k, e, t, schuh) => {
  const d = p.dir, steht = k < 1 ? back(k / 0.22) : 1 - smooth((k - 1.95) / 0.17);
  // Nach der Zugabe steht der Vorhang offen: So schrumpft die Bühne als Ganzes hinter dem Kopf weg
  const offen = zeitkurve(k, [[0.24, 0], [0.48, 1], [1.54, 1], [1.72, 0], [1.78, 0], [1.95, 1]]);
  const klein = zeitkurve(k, [[0.03, 0], [0.15, 1], [1.94, 1], [2.08, 0]]), tief = zeitkurve(k, [[0.48, 0], [0.66, 1], [1.02, 1], [1.24, 0]]),
    hops = huegel(k, 1.24, 1.5) + 0.6 * huegel(k, 1.82, 2.04);
  const sy = 1 + 0.07 * huegel(k, 0.4, 0.54) - 0.05 * tief + 0.08 * hops - 0.1 * huegel(k, 1.48, 1.6), s = 1 - 0.27 * klein,
    blume = [(k - 0.92) / 0.46, (k - 1.08) / 0.46];
  const hell = clamp((offen - 0.5) * 2.5, 0, 1),
    saum = Math.sin(k * 9) * 0.03 * (1 - offen) + 0.12 * (huegel(k, 0.26, 0.56) - huegel(k, 1.54, 1.78) + huegel(k, 1.78, 2));
  const vorn = offen < 1 && k > 0.02, rosen = 1 - smooth((k - 1.66) / 0.14);
  const buehne = (c, malen) => { if (steht <= 0.02) return; c.save(); c.scale(steht, steht); malen(); c.restore(); };
  const stoff = c => { for (const q of [-1, 1]) vorhangbahn(c, q, mix(-0.03, 1.04, offen), 0.8 * smooth((offen - 0.75) * 4), q * saum); blit(c, giebel()); };
  return {
    weg: true,
    back: c => amBoden(c, p, r, () => {
      buehne(c, () => { blit(c, raum()); c.save(); c.globalAlpha *= hell; blit(c, licht()); c.restore(); if (!vorn) stoff(c); rampe(c, (k - 0.4) * 24); });
      const sohle = BODEN * klein, kx = -0.22 * d * tief, ky = sohle - s * sy - klein * mix(0.16, 0.11, tief) - 0.1 * hops;
      bei(c, d * (mix(-0.1, 0.24, klein) + 0.4 * tief), mix(0.25, BODEN - 0.2, klein) - 0.1 * hops, -d * 0.35 * tief, mix(1, 0.8, klein) / r,
        () => schuh(c, 0, 0, r * 16 / 54, d, 0));
      figurKopf(c, p, kx, ky, s, d * (0.76 * tief - 0.08 * hops), 2 - sy, sy, { mood: "happy", blink: tief > 0.4, t });
    }),
    front: c => amBoden(c, p, r, () => buehne(c, () => { if (vorn) stoff(c); wurf(c, blume[0], d, PINK, rosen); wurf(c, blume[1], -d, GELB, rosen); })),
  };
};
