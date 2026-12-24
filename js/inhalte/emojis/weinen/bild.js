import {
  INK, TAU, bei, blit, ell, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtKoerper, gesichtLinie, gesichtPfad, gesichtRand, glow, layer, smooth,
} from "../../zeichnen.js";

const { sin, abs, min, PI } = Math, L = 0.06, RAND = 0.21;
const MITTE = -0.09, AUFPRALL = 0.69;   // Mitte des Tropfens; Abstand, in dem die Tränen ins Wasser fallen
const PFUETZE = gesichtPfad(`M-0.97 0.79C-0.97 0.68 -0.6 0.66 -0.4 0.67C0 0.63 0.42 0.65 0.6 0.68C0.86 0.7 0.86 0.86 0.6 0.89
  C0.36 0.95 -0.1 0.9 -0.32 0.93C-0.66 0.95 -0.97 0.91 -0.97 0.79Z`);
const ENTE = gesichtPfad(p => {
  p.moveTo(-0.24, -0.1); p.quadraticCurveTo(-0.14, -0.01, -0.05, -0.06); p.arc(0.05, -0.18, 0.13, PI * 0.76, PI * 2.25);
  p.bezierCurveTo(0.26, 0.02, 0.15, 0.15, 0, 0.15); p.bezierCurveTo(-0.17, 0.15, -0.26, 0.05, -0.24, -0.1); p.closePath();
});
// Schaum und Tropfen, wo eine Träne ins Wasser fällt
const SPRITZER = gesichtPfad(p => {
  for (const [x, y, q] of [[-0.14, 0, 0.08], [0, -0.03, 0.115], [0.14, 0, 0.08], [-0.2, -0.2, 0.045], [0.2, -0.22, 0.05]]) {
    p.moveTo(x + q, y); p.arc(x, y, q, 0, TAU);
  }
});
const SCHNABEL = gesichtPfad(ell(0.21, -0.15, 0.085, 0.05));

// Tränenbogen aus dem Augenwinkel (Seite s), unten breiter. Gezeichnet wird nur a bis b: So schießt er los und reißt wieder ab
const kurve = (P, u, v = 1 - u) => v ** 3 * P[0] + 3 * v * v * u * P[1] + 3 * v * u * u * P[2] + u ** 3 * P[3];
const bahn = (puls, u) => [kurve([0.33, 0.52, 0.72, AUFPRALL], u), kurve([0.05, -0.4 - puls, -0.36 - puls, 0.8], u)];
const strahl = (s, { a, b, puls, welle }, dick) => gesichtPfad(p => {
  const N = 12, links = [];
  for (let i = 0; i <= N; i++) {
    const u = a + (b - a) * i / N, [x, y] = bahn(puls, u), [x1, y1] = bahn(puls, u + 0.01), l = Math.hypot(x1 - x, y1 - y) || 1;
    const q = (0.06 + 0.055 * u + 0.012 * u * sin(u * 12 - welle)) * dick, nx = (y1 - y) / l * q, ny = (x1 - x) / l * q;
    p.lineTo(s * (x + nx), y - ny); links.unshift([s * (x - nx), y + ny]);
  }
  for (const q of links) p.lineTo(...q);
  p.closePath();
});
const leibPfad = n => gesichtPfad(p => {
  p.moveTo(n, -0.96); p.bezierCurveTo(0.05 + n * 0.5, -0.72, 0.57, -0.5, 0.57, 0.14); p.bezierCurveTo(0.57, 0.58, 0.33, 0.78, 0, 0.78);
  p.bezierCurveTo(-0.33, 0.78, -0.57, 0.58, -0.57, 0.14); p.bezierCurveTo(-0.57, -0.5, -0.16 + n * 0.4, -0.66, n, -0.96); p.closePath();
});
function mund(c, y, b, h, beben) {
  const m = gesichtPfad(p => {
    p.moveTo(-b * 0.6, y); p.quadraticCurveTo(0, y - h * 0.4, b * 0.6, y);
    p.bezierCurveTo(b * 1.25, y + h * 0.5, b * 1.05, y + h, b * 0.55, y + h * (0.95 + beben));
    p.quadraticCurveTo(0, y + h * (0.72 - beben), -b * 0.55, y + h * (0.95 - beben));
    p.bezierCurveTo(-b * 1.05, y + h, -b * 1.25, y + h * 0.5, -b * 0.6, y); p.closePath();
  });
  gesichtForm(c, m, "#4b1146", L * 0.9, true); gesichtInnen(c, m, () => gesichtFlaeche(c, ell(0, y + h * 0.88, b * 0.72, h * 0.42), "#ff6f93"));
}
function kullerauge(c, x, y, zittern) {
  gesichtForm(c, ell(x, y, 0.19, 0.21), "#fff", L * 0.9, true);
  gesichtInnen(c, ell(x, y, 0.19, 0.21), () => {
    gesichtFlaeche(c, ell(x, y + 0.02, 0.145, 0.165), INK); gesichtFlaeche(c, ell(x - 0.055, y - 0.06 + zittern, 0.06), "#fff");
    gesichtFlaeche(c, ell(x + 0.06, y + 0.05 - zittern, 0.03), "#fff"); gesichtFlaeche(c, ell(x, y + 0.23 + zittern, 0.24, 0.12), "#a4ecff");
  });
}

// Was feststeht, liegt vorgezeichnet bereit; das Standbild malt direkt
const HINTEN = c => { glow(c, 0, 0.88, 1, "10,18,48", 0.5, 0.16); gesichtRand(c, [PFUETZE], RAND, 0); };
const BECKEN = c => {
  gesichtForm(c, PFUETZE, "#0b7f9c", L, true);
  gesichtInnen(c, PFUETZE, () => {
    bei(c, 0, 0.06, 0, 1, () => gesichtLinie(c, PFUETZE, 0.09, "#35cfd0"));
  });
};
const BADEENTE = c => {
  gesichtRand(c, [ENTE, SCHNABEL], RAND, 0); gesichtForm(c, SCHNABEL, "#ff7a1a", L * 0.8, true); gesichtForm(c, ENTE, "#ffd52e", L * 0.8, true);
  gesichtFlaeche(c, ell(0.09, -0.21, 0.035), INK); gesichtLinie(c, k => k.arc(-0.04, 0.01, 0.08, 0.2, PI * 0.95), 0.045, "#f09a10");
};

export default (c, r, t) => {
  // Bis 0.66 heult er in drei Schluchzern, dann reißen die Bögen ab, Kulleraugen (dort beginnt die Runde), ab 0.9 schießt es wieder los
  const u = t === undefined ? 0.06 : (t / 2 + 0.775) % 1, w = u * TAU, holt = smooth((u - 0.68) / 0.06) * (1 - smooth((u - 0.88) / 0.04));
  const schluchzer = abs(sin(w * 2.5 + 0.7)) * (1 - holt), stauch = 0.1 * schluchzer - 0.03 * holt, neigung = sin(w) * 0.12, los = u >= 0.89;
  const bogen = { a: los ? 0 : smooth((u - 0.64) / 0.14), b: los ? min(1, (u - 0.89) / 0.09) : 1, puls: 0.12 * schluchzer - 0.05, welle: w * 6 };
  const nass = bogen.a < 0.8 && bogen.b > 0, platsch = los ? smooth((u - 0.96) / 0.04) : 1 - smooth((u - 0.72) / 0.1), dick = 0.8 + 0.4 * schluchzer;
  const boegen = nass ? [-1, 1].map(s => strahl(s, bogen, dick)) : [], leib = leibPfad(neigung * 1.5);
  const koerper = malen => bei(c, 0, 0.78, 0, 1 + stauch, () => { c.translate(0, -0.78); malen(); }, 1 - stauch);
  const spritzer = malen => {   // nur links, rechts sitzt die Ente davor
    if (platsch > 0.05) bei(c, -AUFPRALL, 0.82, 0, platsch * 0.95, malen, platsch * (0.8 + 0.4 * schluchzer));
  };
  const fest = (name, x, y, x1, y1, malen) => (t === undefined ? malen(c) : blit(c, layer(`weinen-${name}${Math.round(r)}`, x, y, x1, y1, malen, r * 1.6)));
  c.save(); c.scale(r * 0.92, r * 0.92); c.lineJoin = c.lineCap = "round";
  fest("hinten", -1.15, 0.4, 1.15, 1.1, HINTEN);
  bei(c, MITTE, 0, 0, 1, () => { gesichtRand(c, boegen, RAND, 0); koerper(() => gesichtRand(c, [leib], RAND, 0)); spritzer(() => gesichtRand(c, [SPRITZER], 0.19, 0)); });
  fest("becken", -1.15, 0.4, 1.15, 1.1, BECKEN);
  c.translate(MITTE, 0);
  for (const o of [0, 0.5]) {   // Ringe um den Einschlag, klein genug für die Pfütze
    const v = (u * 3 + o) % 1; gesichtLinie(c, ell(0.04 - AUFPRALL, 0.8, 0.1 + v * 0.12, 0.03 + v * 0.05), 0.045, `rgba(190,250,250,${1 - v})`);
  }
  koerper(() => {
    gesichtKoerper(c, leib, "#2b98f5", L, 0, -0.05, 0.82); gesichtFlaeche(c, ell(-0.17 + neigung * 0.5, -0.47, 0.045, 0.12, 0.5), "#fff", 0.9);
    mund(c, 0.3 + holt * 0.1, 0.29 - 0.11 * holt, 0.16 + schluchzer * 0.2 - holt * 0.03, sin(w * 8) * 0.07);
    for (const s of [-1, 1]) {
      const hoch = holt * 0.09 + schluchzer * 0.03;
      gesichtLinie(c, k => { k.moveTo(s * 0.12, -0.46 - hoch); k.quadraticCurveTo(s * 0.21, -0.41 - hoch, s * 0.34, -0.32 - hoch); }, L * 1.8);
      if (holt > 0.5) kullerauge(c, s * 0.23, 0, sin(w * 8) * 0.012);
    }
  });
  boegen.forEach((p, i) => {   // klares Blau mit weißem Glanzstreifen
    gesichtForm(c, p, "#5fd4ff", 0.045, true); gesichtFlaeche(c, strahl(i * 2 - 1, bogen, dick * 0.36), "#fff");
  });
  if (holt <= 0.5) koerper(() => {   // geschlossene Lider über dem Ansatz: Die Tränen quellen darunter hervor
    for (const s of [-1, 1]) gesichtLinie(c, k => { k.moveTo(s * 0.1, 0); k.quadraticCurveTo(s * 0.24, 0.2, s * 0.4, 0.02); }, L * 2.2);
  });
  spritzer(() => gesichtForm(c, SPRITZER, "#e6fbff", 0.045, true));
  bei(c, 0.74 + sin(w) * 0.015, 0.74 + sin(w * 2) * 0.025, sin(w * 2 + 1) * 0.13, 1.02, () => fest("ente", -0.42, -0.5, 0.45, 0.34, BADEENTE));
  c.restore();
};
