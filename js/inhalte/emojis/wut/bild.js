import {
  INK, TAU, ell, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtKoerper, gesichtLinie, gesichtPfad, gesichtRand, glow, lin, poly, smooth,
} from "../../zeichnen.js";

const { sin, min, max } = Math, L = 0.06, RAND = 0.21, KRATER = -0.52;
const FELS = "#f04a35", KRUSTE = "#6d1830", LAVA = "#ff8a1e", GLUT = "#ffe04a";

const berg = druck => gesichtPfad(p => {   // der Druck bläht die Flanken auf, der Fuß bleibt gerade und breit
  const b = druck * 0.1;
  p.moveTo(-0.35, KRATER); p.bezierCurveTo(-0.46 - b * 1.3, -0.1 - b, -0.62 - b * 1.4, 0.3 - b, -0.8, 0.62); p.quadraticCurveTo(-0.9, 0.8, -0.74, 0.8);
  p.lineTo(0.74, 0.8); p.quadraticCurveTo(0.9, 0.8, 0.8, 0.62); p.bezierCurveTo(0.62 + b * 1.4, 0.3 - b, 0.46 + b * 1.3, -0.1 - b, 0.35, KRATER); p.closePath();
});
const nasen = s => gesichtPfad(p => {   // zwei runde Lavanasen am Kraterrand, s lässt sie wachsen
  const y = d => KRATER + d;
  p.moveTo(-0.38, KRATER); p.bezierCurveTo(-0.42, y(0.2 + s), -0.38, y(0.33 + s), -0.27, y(0.33 + s));
  p.bezierCurveTo(-0.15, y(0.33 + s), -0.18, y(0.14), -0.09, y(0.13)); p.bezierCurveTo(0.02, y(0.12), 0.05, y(0.11), 0.08, y(0.15));
  p.bezierCurveTo(0.11, y(0.22 - s), 0.15, y(0.25 - s), 0.22, y(0.25 - s)); p.bezierCurveTo(0.34, y(0.25 - s), 0.4, y(0.16), 0.38, KRATER); p.closePath();
});
// Risse laufen vom Krater die rechte Flanke hinab und verästeln sich; links gespiegelt
const ADERN = [[[0.36, -0.42], [0.4, -0.2], [0.5, 0], [0.52, 0.3], [0.6, 0.46], [0.58, 0.62], [0.68, 0.8]],
  [[0.6, 0.46], [0.74, 0.52]], [[0.58, 0.62], [0.48, 0.7], [0.5, 0.8]]];
const RISSE = gesichtPfad(p => { for (const k of [-1, 1]) for (const ast of ADERN) ast.forEach(([x, y], i) => (i ? p.lineTo(k * x, y) : p.moveTo(k * x, y))); });
// Ballen [x, y, Größe] zu einer Form: ort setzt sie an ihren Platz, q ist ihr Maß, gegen die Drehrichtung (wie der Stiel, sonst entstehen Löcher)
const ballen = (p, liste, ort, q, gegen = false) => liste.forEach(([x, y, g]) => {
  const [X, Y] = ort(x, y); p.moveTo(X + g * q, Y); p.arc(X, Y, g * q, 0, TAU, gegen);
});
const KRONE = [[-0.27, 0.4, 0.16], [0.27, 0.36, 0.15], [-0.17, 0.6, 0.17], [0.18, 0.56, 0.17], [0, 0.46, 0.2], [0.01, 0.72, 0.17]];
const fontaene = (h, k, s) => gesichtPfad(p => {   // h: Höhe, k schrumpft sie für den hellen Kern, s lässt sie wabern
  const ort = (x, y) => [x * k * (0.7 + 0.35 * h) + s * y, KRATER - y * 0.72 * h * (0.35 + 0.65 * k) * (1 + s * Math.sign(x))];
  p.moveTo(...ort(-0.24, 0)); p.quadraticCurveTo(...ort(-0.12, 0.2), ...ort(-0.22, 0.42));
  p.lineTo(...ort(0.22, 0.42)); p.quadraticCurveTo(...ort(0.12, 0.2), ...ort(0.24, 0)); p.closePath();
  ballen(p, KRONE, ort, k * (0.45 + 0.55 * h));
});
// Brocken [Seite, Größe, Höhe, Start] fliegen in zwei Salven im Bogen aus dem Krater, der Glutschweif folgt ihrer Bahn
const BROCKEN = [[-1, 0.17, 0.62, 0.15], [1, 0.15, 0.4, 0.19], [1, 0.17, 0.62, 0.42], [-1, 0.15, 0.4, 0.46]];
const KANTIG = [[-0.6, -0.9], [0.45, -1.05], [1.1, -0.2], [0.75, 0.85], [-0.3, 1.05], [-1.15, 0.2]];
function flug([seite, groesse, hoch, start], u) {
  const q = (u - start) / 0.32, s = groesse * min(1, q * 7, (1 - q) * 5); if (s < 0.05) return null;
  const ort = v => [seite * (0.16 + 0.72 * v ** 0.75), KRATER - (2.7 * v - 2.9 * v * v) * hoch], ecke = ([a, b]) => [x + a * s, y + b * s];
  const [x, y] = ort(q), [x1, y1] = ort(max(0, q - 0.2)), [x2, y2] = ort(max(0, q - 0.45));
  const l = Math.hypot(x - x1, y - y1) || 1, nx = (y1 - y) / l * s * 0.8, ny = (x - x1) / l * s * 0.8;
  const schweif = gesichtPfad(p => {
    p.moveTo(x + nx, y + ny); p.quadraticCurveTo(x1 + nx * 0.8, y1 + ny * 0.8, x2, y2);
    p.quadraticCurveTo(x1 - nx * 0.8, y1 - ny * 0.8, x - nx, y - ny); p.closePath();
  });
  return { schweif, stein: gesichtPfad(poly(KANTIG.map(ecke))), licht: poly([KANTIG[5], KANTIG[0], KANTIG[1], [0, -0.1]].map(ecke)) };
}
function gesicht(c, zittern, druck) {
  for (const k of [-1, 1]) {   // Augen vom Lid schräg gedrückt, darüber dicke Brauen
    const s = 0.25, y = 0.17, ort = (a, b) => [k * (0.285 + a * s), y + b * s], auge = gesichtPfad(p => {
      p.moveTo(...ort(-0.95, -0.2)); p.lineTo(...ort(1, -0.75)); p.bezierCurveTo(...ort(1.2, 0.6), ...ort(0.5, 1), ...ort(0, 0.97));
      p.bezierCurveTo(...ort(-0.7, 0.97), ...ort(-1.05, 0.4), ...ort(-0.95, -0.2)); p.closePath();
    }), [px, py] = ort(-0.22, 0.2);
    gesichtForm(c, auge, "#fff", L * 0.85, true);
    gesichtInnen(c, auge, () => { gesichtFlaeche(c, ell(px, py, 0.11), INK); gesichtFlaeche(c, ell(px - 0.035, py - 0.035, 0.042), "#fff"); });
    gesichtLinie(c, p => { p.moveTo(...ort(-1, -0.3 + zittern * 5 + druck * 0.15)); p.lineTo(...ort(0.92, -0.98 - zittern * 5)); }, 0.17);
  }
  const y = 0.61, b = 0.34 + druck * 0.03, h = 0.125, mund = gesichtPfad(p => {
    p.moveTo(-b, y + h * 0.9); p.bezierCurveTo(-b * 1.15, y - h * 0.9, -b * 0.6, y - h, 0, y - h);
    p.bezierCurveTo(b * 0.6, y - h, b * 1.15, y - h * 0.9, b, y + h * 0.9); p.quadraticCurveTo(0, y + h * 0.45, -b, y + h * 0.9); p.closePath();
  });
  gesichtForm(c, mund, "#fff", L * 0.9, true);
  gesichtInnen(c, mund, () => gesichtLinie(c, p => {   // vier große Zähne
    for (const k of [-0.5, 0, 0.5]) { p.moveTo(k * b, y - h); p.lineTo(k * b, y + h); }
  }, 0.05));
}

export default (c, r, t) => {
  // Eine Blase lang (2,2 s): kurz anschwellen, zwei Stöße lang ausbrechen, am Ende raucht der glühende Krater
  const u = t === undefined ? 0.27 : t / 2.2 % 1, w = u * TAU, druck = smooth(u / 0.1) * (1 - smooth((u - 0.13) / 0.04)), ende = 1 - smooth((u - 0.95) / 0.05);
  const h = smooth((u - 0.13) / 0.06) * (1 - smooth((u - 0.68) / 0.1)) * (0.92 + 0.09 * sin(u * TAU / 0.27 - 2.4)), beben = sin(w * 18) * 0.018 * druck;
  const rauch = smooth((u - 0.7) / 0.1) * ende, glueht = max(druck, smooth((u - 0.66) / 0.1) * ende), streck = 0.05 * h - 0.09 * druck;
  const hub = KRATER - 0.04 - druck * 0.24, flanken = berg(druck), lava = nasen(sin(w * 2) * 0.03 + druck * 0.03), rand = ell(0, KRATER, 0.38, 0.11);
  const saeule = h > 0.12 && fontaene(h, 1, sin(w * 6) * 0.06), qualm = rauch > 0.1 && fontaene(rauch, 0.92, sin(w * 3) * 0.1);
  const fliegend = BROCKEN.map(q => flug(q, u)).filter(Boolean);
  const blase = p => { p.moveTo(-0.26, KRATER); p.bezierCurveTo(-0.25, hub, 0.25, hub, 0.26, KRATER); p.quadraticCurveTo(0, KRATER + 0.1, -0.26, KRATER); };
  c.save(); c.scale(r * 0.88, r * 0.88); c.translate(0, 0.17); c.lineJoin = c.lineCap = "round";
  glow(c, 0, 0.88, 0.95, "10,18,48", 0.5, 0.16);
  c.translate(0, 0.8); c.transform(1 - streck, 0, beben * 2 + sin(w * 3) * 0.03 * (1 - druck), 1 + streck, 0, 0); c.translate(0, -0.8);   // Fuß steht gerade
  gesichtRand(c, [flanken, lava, saeule || blase, rand, ...(qualm ? [qualm] : []), ...fliegend.flatMap(f => [f.schweif, f.stein])], RAND, 0);

  gesichtKoerper(c, flanken, FELS, L, 0, 0.3, 0.92);
  gesichtInnen(c, flanken, () => {
    if (glueht > 0.01) glow(c, 0, 0.35, 1.3, "255,196,50", glueht * 0.8);
    const glut = lin(c, -0.3, 0.8, [[0, "#fff0a0"], [0.35 + glueht * 0.4, "#ffc22e"], [1, "#ff5a1e"]]);
    gesichtLinie(c, RISSE, 0.12, KRUSTE); gesichtLinie(c, RISSE, 0.06, glut);
  });
  gesichtForm(c, lava, LAVA, L, true); gesichtInnen(c, lava, () => { c.translate(-0.03, -0.05); gesichtFlaeche(c, lava, "#ffb42e"); });
  gesichtForm(c, rand, "#ff7f5c", L, true); gesichtForm(c, ell(0, KRATER, 0.27, 0.06), KRUSTE, L * 0.5, true);
  if (qualm) { gesichtForm(c, qualm, "#8d97b5", L, true); gesichtFlaeche(c, fontaene(rauch, 0.62, sin(w * 3 + 1) * 0.1), "#c3cbe0"); }
  if (saeule) { gesichtForm(c, saeule, LAVA, L, true); gesichtFlaeche(c, fontaene(h, 0.62, sin(w * 6 + 1) * 0.06), GLUT); }
  else gesichtForm(c, blase, GLUT, L * 0.8, true);
  gesicht(c, sin(w * 14) * 0.008, druck);
  for (const f of fliegend) { gesichtForm(c, f.schweif, "#ffb42e", L, true); gesichtForm(c, f.stein, "#8f3046", L, true); gesichtFlaeche(c, f.licht, "#c95a62"); }
  c.restore();
};
