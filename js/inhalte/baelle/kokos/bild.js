// Kokosnuss: oben aufgeschnitten, dickes weißes Fruchtfleisch, Halm und Schirmchen; beim Treffer schwappt die Milch über den Rand
import { INK, TAU, ballBand, ballBlick, ballPunkte, ballPupille, bei, clamp, ell, fuellen, hash, inside, linienLagen, mitDeckkraft, mix, poly, shape, smooth, strich, stroke, trefferFlug } from "../../zeichnen.js";

const PI = Math.PI, PINK = "#ff3f7f", MILCH = "#e3f2fb", MILCH_SCHATTEN = "#a3cdea";
// Milch schwillt weich aus dem Rand an und sinkt weich zurück
const schwapp = s => smooth(s.hit / 0.11) * smooth((0.5 - s.hit) / 0.3);
// Zeichenraum in Ballradien. Gesicht, Öffnung und Beiwerk schaukeln nur leicht, die Schale rollt um den Winkel in fn ganz herum
const schaukel = (c, r, s, fn) => { const w = Math.sin(s.a) * 0.1; bei(c, 0, 0, w, r, () => fn(s.a - w)); };

// Schale: rund mit fünf kurzen Faserbüscheln, die sich nahe der Öffnung anlegen; Schnittkante bei Winkel -RAND und PI + RAND
const RAND = 0.58, OBEN = -0.54, BREIT = 0.84, TIEF = 0.41, SCHRITT = TAU / 5;
const schale = a => c => {
  let von = -RAND;
  for (let w = a - Math.ceil((a + RAND) / SCHRITT - 1) * SCHRITT; w < PI + RAND; w += SCHRITT) {
    const hoch = 0.98 + 0.1 * clamp(Math.min(w + RAND, PI + RAND - w) * 4 - 0.6, 0, 1);
    c.arc(0, 0, 0.98, von, Math.max(von, w - 0.14));
    for (const [v, z] of [[0, hoch], [0.03, 0.98], [0.17, hoch]]) c.lineTo(Math.cos(w + v) * z, Math.sin(w + v) * z);
    von = Math.min(PI + RAND, w + 0.17);
  }
  c.arc(0, 0, 0.98, von, PI + RAND); c.ellipse(0, OBEN, BREIT, TIEF, 0, PI, TAU); c.closePath();
};

// Beiwerk steckt in der Milch und wippt gegeneinander um den Fußpunkt; beim Treffer schlägt beides nach außen. Klein, also im Spiel, ist es größer
function beiwerk(c, r, s, halmFn, schirmFn) {
  const wippen = Math.sin(s.t * 2.2), k = schwapp(s) * (0.26 + 0.14 * Math.cos(s.hit * 22)), z = r < 30 ? 1.12 : 1;
  bei(c, -0.36, -0.44, -0.08 + wippen * 0.07 - k, z, halmFn); bei(c, 0.24, -0.42, 0.46 - wippen * 0.13 + k, z, schirmFn);
}
const halm = poly([[-0.15, 0], [-0.15, -0.5], [-0.42, -0.6], [-0.33, -0.88], [0.02, -0.75], [0.15, -0.6], [0.15, 0]]);
const streifen = c => { c.moveTo(-0.25, -0.2); c.lineTo(0.25, -0.32); c.moveTo(-0.2, -0.46); c.lineTo(0.06, -0.86); };
const malHalm = c => { shape(c, halm, PINK, null); inside(c, halm, () => shape(c, streifen, null, "#fff", 0.18)); shape(c, halm, null, INK, 0.08); };
// Schirm: halbe Breite, Saum über dem Fußpunkt, Wölbung; unten drei Bögen, die Farben links, rechts und in der Mitte
const HALB = 0.64, SAUM = -0.42, WOELBUNG = 0.52;
const dach = c => {
  c.ellipse(0, SAUM, HALB, WOELBUNG, 0, PI, TAU);
  for (const x of [HALB, HALB / 3, -HALB / 3]) c.quadraticCurveTo(x - HALB / 3, SAUM - 0.12, x - HALB * 2 / 3, SAUM);
  c.closePath();
};
function malSchirm(c) {
  linienLagen(c, p => { p.moveTo(0, 0); p.lineTo(0, SAUM - 0.1); }, [0.21, INK], [0.1, "#ffdf9a"]);
  shape(c, dach, "#ffd02e", null);
  inside(c, dach, () => { c.fillStyle = "#18c9ba"; c.fillRect(0, -1, HALB, 1); shape(c, ell(0, SAUM, HALB * 0.36, WOELBUNG), PINK, null); });
  shape(c, dach, null, INK, 0.085);
}

// Schwall bei vollem Ausschlag, ab der Mitte der Öffnung im Uhrzeigersinn; die Kurve läuft rund an den Punkten vorbei. Spitzen links und rechts oben, vorn zwei Nasen
const SCHWALL = [[0.93, 0.02], [0.78, 0.3], [0.66, 0.62], [0.46, 0.56], [0.36, 0.36], [-0.32, 0.38], [-0.44, 0.68], [-0.7, 0.72], [-0.82, 0.3], [-0.96, 0],
  [-1.45, -0.52], [-1.25, -0.78], [-0.72, -0.3], [0.7, -0.28], [1.18, -0.66], [1.4, -0.42]];
const schwall = k => c => {
  const P = i => { const [x, y] = SCHWALL[i % SCHWALL.length]; return [x * mix(0.55, 1, k), OBEN + y * mix(0.25, 1, k)]; }, mitte = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  c.moveTo(...mitte(P(0), P(1)));
  for (let i = 1; i <= SCHWALL.length; i++) c.quadraticCurveTo(...P(i), ...mitte(P(i), P(i + 1)));
  c.closePath();
};
function oeffnung(c, s) {
  const k = schwapp(s), welle = Math.sin(s.t * 2.2) * 0.2, mulde = ell(0, -0.55, 0.5, 0.17), milch = schwall(k);
  shape(c, ell(0, OBEN, BREIT, TIEF), "#7a3d17", INK, 0.085); shape(c, ell(0, OBEN, BREIT - 0.09, TIEF - 0.08), "#fff", null);
  // In der Mulde kippt der Milchspiegel
  shape(c, mulde, "#7db6dd", null); inside(c, mulde, () => shape(c, ell(-welle * 0.4, -0.46, 0.63, 0.19, welle), MILCH, null));
  if (k < 0.02) return;
  shape(c, milch, MILCH_SCHATTEN, null); inside(c, milch, () => { c.translate(-0.05, -0.09); shape(c, milch, MILCH, null); });
  shape(c, milch, null, INK, 0.095 * Math.min(1, k * 3));
}
// Tropfen mit runder Nase in Flugrichtung w, Spitze hinten
function tropfen(c, x, y, w, q) {
  bei(c, x, y, w, q, () => {
    c.beginPath(); c.arc(0, 0, 1, -1.9, 1.9); c.quadraticCurveTo(-1.1, 0.75, -1.9, 0); c.quadraticCurveTo(-1.1, -0.75, -0.32, -0.95); c.closePath();
    c.lineJoin = "round"; strich(c, 1.5, "#fff"); stroke(c, 0.75); fuellen(c, MILCH, 0);
  });
}
// Beim Treffer, je Seite ein großer hoch und ein kleiner flach: [x, y, quer, hoch, Größe]
const SPRITZER = [[-1, -1, -0.35, 1.7, 0.15], [-1.15, -0.4, -0.6, 0.5, 0.08], [1.02, -0.9, 0.3, 1.4, 0.12], [1.15, -0.3, 0.65, 0.4, 0.065]];

// Staunendes Gesicht; beim Treffer kneift es die Augen zu und quietscht
function gesicht(c, s) {
  const k = schwapp(s), [lx, ly] = ballBlick(s), a = 0.14 + 0.1 * k, b = 0.11 + 0.09 * k, mund = ell(0, 0.69, a, b);
  c.save(); c.translate(lx * 0.03, ly * 0.02);
  for (const d of [-1, 1]) {
    shape(c, ell(d * 0.64, 0.58, 0.13, 0.085), "#ff5a4f", null);
    if (k > 0.35) linienLagen(c, p => { p.moveTo(d * 0.55, 0.08); p.lineTo(d * 0.19, 0.25); p.lineTo(d * 0.55, 0.41); }, [0.25, "#ffe9c4"], [0.13, INK]);
    else { shape(c, ell(d * 0.33, 0.22, 0.265), "#fff", INK, 0.065); ballPupille(c, d * 0.33 + lx * 0.06, 0.22 + ly * 0.06, 0.165, true); }
  }
  shape(c, mund, INK, "#ffd9a0", 0.05); inside(c, mund, () => shape(c, ell(0, 0.69 + b * 0.85, a * 0.8, b * 0.75), "#ff5f6d", null));
  c.restore();
}
function bluete(c, farbe) {
  for (const [z, f] of [[0.9, INK], [0.66, farbe]]) for (let i = 0; i < 5; i++) shape(c, ell(Math.cos(i * SCHRITT), Math.sin(i * SCHRITT), z), f, null);
  shape(c, ell(0, 0, 0.6), "#ffc22e", null);
}

export default {
  umfang: [-1.24, -1.65, 1.23, 1.24],
  shade: false,
  path(c, r, s) {
    schaukel(c, r, s, a => {
      schale(a)(c); if (schwapp(s) > 0.02) schwall(schwapp(s))(c);
      beiwerk(c, r, s, () => halm(c), () => { dach(c); c.rect(-0.105, SAUM - 0.1, 0.21, -SAUM); });
    });
  },
  under(c, r, s) {
    // Weiße Unterlage schließt den Schlitz zwischen Schirm, Halm und Schalenrand
    schaukel(c, r, s, () => shape(c, ell(0.05, -0.95, 0.42, 0.2), "#fff", null));
    trefferFlug(s, (u, weg, gr) => {
      for (const [x, y, quer, hoch, z] of SPRITZER) tropfen(c, (x + quer * weg) * r, (y - hoch * u + 1.9 * u * u) * r, Math.atan2(3.8 * u - hoch, quer), z * r * gr);
    });
  },
  draw(c, r, s) {
    c.lineCap = c.lineJoin = "round";
    schaukel(c, r, s, a => {
      const g = c.createRadialGradient(-0.2, -0.1, 0.3, 0, 0, 1), umriss = schale(a);
      g.addColorStop(0, "#eba35c"); g.addColorStop(0.65, "#d0803c"); g.addColorStop(1, "#a3561f");
      shape(c, umriss, g, null); shape(c, umriss, null, INK, 0.09); gesicht(c, s); oeffnung(c, s); beiwerk(c, r, s, () => malHalm(c), () => malSchirm(c));
    });
  },
  // Milchspur, die zum Ende ausläuft, darauf große Blüten und einzelne Tropfen
  trail(c, pts, r, t) {
    for (const [breit, farbe] of [[1.05, INK], [0.88, MILCH_SCHATTEN], [0.68, "#fff"]]) ballBand(c, pts, (u, p) => r * breit * (1 - u) * p.k, () => farbe);
    ballPunkte(pts, 3, (p, u) => mitDeckkraft(c, p.k * Math.min(1, (1 - u) * 2.5), () => {
      const y = p.y + ((hash(p.id * 3) - 0.5) * 0.9 + u * u * 0.7) * r;
      if (p.id % 6) tropfen(c, p.x, y, TAU / 4, r * (0.18 - 0.07 * u));
      else bei(c, p.x, y, p.id + t * 3, r * (0.29 - 0.06 * u), () => bluete(c, p.id % 12 ? "#ff8fb8" : "#fff"));
    }));
  },
};
