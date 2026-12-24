import {
  TAU, bei, ell, gesichtAuge, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtKoerper, gesichtLinie, gesichtPfad, gesichtRand, glow, huegel, zeitkurve,
} from "../../zeichnen.js";

const { sin, cos, min, PI } = Math, L = 0.06, RAND = 0.21, OBEN = "#ff69a8", UNTEN = "#e0418f", RILLE = "#b81c66", DUNKEL = "#5a0f35";
const B = 0.68, RIPPEN = 5;   // halbe Breite an den Scharnieren (±B, 0); Anzahl der Fächerrippen je Schale

// Fächerrand: Punkt f 0..1 von links nach rechts auf einem Bogen der Höhe h (negativ: nach unten), breiter als die Scharniere
const amRand = (f, h, weit = 1) => [-cos(PI * f) * 0.84 * weit, -sin(PI * f) * h * weit - Math.sign(h) * 0.1];
const schale = (h, lippe, welle) => gesichtPfad(p => {   // lippe: Höhe der Lippenmitte
  p.moveTo(-B, 0); p.lineTo(...amRand(0, h));
  for (let i = 0; i < RIPPEN; i++) p.quadraticCurveTo(...amRand((i + 0.5) / RIPPEN, h, welle), ...amRand((i + 1) / RIPPEN, h));
  p.lineTo(B, 0); p.quadraticCurveTo(0, lippe * 2, -B, 0); p.closePath();
});
// Rillen laufen vom Rand bis zur Lippe auf einen Punkt zu, dazwischen liegt auf jeder Rippe ein heller Grat
const faecher = (c, h, ziel, hell) => {
  const strahlen = (von, bis, ende) => p => {
    for (let i = von; i < bis; i++) { const [x, y] = amRand(i / RIPPEN, h); p.moveTo(x, y); p.lineTo(x * (1 - ende), y + (ziel - y) * ende); }
  };
  gesichtLinie(c, strahlen(0.5, RIPPEN, 0.9), 0.1, hell); gesichtLinie(c, strahlen(1, RIPPEN, 1), 0.085, RILLE);
};
const TROPFEN = gesichtPfad("M-2 0Q-0.95 -0.35 -0.45 -0.89A1 1 0 1 1 -0.45 0.89Q-0.95 0.35 -2 0Z");

// Lachtränen schießen im Bogen aus den Augenwinkeln: [Seite, Verzug]
const TRAENEN = [[-1, 0.1], [1, 0.6]];
function traene(c, [s, verzug], zeit, y, malen) {
  const v = (zeit + verzug) % 1, gr = 0.14 * min(1, v * 4, (0.9 - v) * 6); if (gr < 0.02) return;
  bei(c, s * (0.62 + 0.24 * v ** 0.6), y - 0.75 * v + 1.6 * v * v, 0, 1, () => {
    c.scale(s, 1); c.rotate(Math.atan2(3.2 * v - 0.75, 0.7)); c.scale(gr, gr); malen(gr);
  });
}
function augen(c, y, art) {   // "zu": zugekniffen, "schau": der Perle nach, sonst lachende Bögen
  for (const s of [-1, 1]) {
    if (art === "schau") gesichtAuge(c, s * 0.27, y, 0.22, -s * 0.15, -0.42, 0.56);
    else gesichtLinie(c, k => {
      if (art === "zu") { k.moveTo(s * 0.45, y - 0.17); k.lineTo(s * 0.15, y); k.lineTo(s * 0.45, y + 0.15); }
      else k.arc(s * 0.3, y + 0.1, 0.18, PI * 1.04, PI * 1.96);
    }, 0.15);
  }
}
function perle(c, x, y) {
  bei(c, x, y, 0, 0.2, () => {
    const schimmer = c.createRadialGradient(-0.4, -0.45, 0.1, 0, 0, 1.1);
    schimmer.addColorStop(0, "#fff"); schimmer.addColorStop(0.45, "#fff0fa"); schimmer.addColorStop(0.75, "#c9d6ff"); schimmer.addColorStop(1, "#8fa6f0");
    gesichtForm(c, ell(0, 0, 1), schimmer, 0.28, true);
    gesichtLinie(c, k => k.arc(0, 0, 0.68, 0.2, 1.5), 0.2, "#ffc4e6"); gesichtFlaeche(c, ell(-0.36, -0.4, 0.3), "#fff");
  });
}

// Eine Blase lang (2,2 s): zwei Lacher mit fast zugeklappter Schale, dann schleudert der dritte die Perle hoch, Schnapp, weiterlachen
const DAUER = 2.2, WURF = 0.43, FANG = 0.75;
const KLAPPE = [[0, 0.75], [0.05, 1], [0.13, 0.06], [0.22, 1], [0.31, 0.06], [0.42, 1],
  [0.52, 0.35], [0.64, 0.35], [0.72, 1], [0.79, 0], [0.86, 0.12], [0.94, 0.8], [1, 0.75]];

export default (c, r, t) => {
  const u = t === undefined ? 0.05 : t / DAUER % 1, auf = zeitkurve(u, KLAPPE), flug = u > WURF && u < FANG, zeit = t === undefined ? 0.2 : t / 0.8;
  const hoch = 0.66 + 0.16 * auf, tief = -0.36 - 0.24 * auf, lippeOben = 0.17 - 0.2 * auf, lippeUnten = 0.19 + 0.29 * auf, senkt = 0.1 * auf;
  const oben = schale(hoch, lippeOben, 1.27), unten = schale(tief, lippeUnten, 1.16), yAuge = -0.32 - 0.1 * auf, breit = 1.05 - 0.07 * auf;
  const ruhend = lippeUnten + senkt - 0.21, yPerle = ruhend - huegel(u, WURF, FANG) * 1.2;
  const maul = gesichtPfad(p => {   // zwischen den Lippen; an den Seiten spannt sich das Scharnierband
    p.moveTo(-B, -0.06); p.quadraticCurveTo(0, lippeOben * 2 - 0.1, B, -0.06); p.lineTo(B, senkt + 0.03);
    p.quadraticCurveTo(0, (lippeUnten + senkt) * 2, -B, senkt + 0.03); p.closePath();
  });
  const scharniere = [-1, 1].map(s => gesichtPfad(k => k.roundRect(s * (B + 0.02) - 0.11, -0.11, 0.22, 0.22 + senkt, 0.11)));
  const unterschale = malen => bei(c, 0, senkt, 0, 1, malen), alleTraenen = malen => TRAENEN.forEach(q => traene(c, q, zeit, yAuge, malen));
  c.save(); c.scale(r * 0.92, r * 0.92); c.lineJoin = c.lineCap = "round";
  glow(c, 0, 0.9, 0.8, "10,18,48", 0.5, 0.16);
  c.translate(0, 0.86); c.rotate(sin(u * TAU * 2) * 0.05); c.scale(breit, 1.98 - breit); c.translate(0, -0.6 - 0.27 * auf + 0.05);
  gesichtRand(c, [oben, maul, ...scharniere, ...(flug ? [ell(0.02, yPerle, 0.24)] : [])], RAND, 0); unterschale(() => gesichtRand(c, [unten], RAND, 0));
  alleTraenen(gr => gesichtRand(c, [TROPFEN], 0.19 / gr, 0));

  gesichtForm(c, maul, DUNKEL, L, true);
  gesichtInnen(c, maul, () => { gesichtForm(c, ell(0, ruhend + 0.2, 0.52, 0.27), "#ff7d6b", L); if (!flug && auf > 0.2) perle(c, 0.02, ruhend); });
  unterschale(() => { gesichtKoerper(c, unten, UNTEN, L, 0, 0.2, 0.85); gesichtInnen(c, unten, () => faecher(c, tief, -0.7, "#f7689f")); });
  gesichtKoerper(c, oben, OBEN, L, 0, -0.24, 0.85);
  gesichtInnen(c, oben, () => faecher(c, hoch, 0.5, "#ff9cc6"));
  augen(c, yAuge, flug ? "schau" : u > 0.33 && u < 0.83 || t === undefined ? "zu" : "");
  for (const s of scharniere) gesichtForm(c, s, "#ffb3d2", L, true);
  alleTraenen(gr => { gesichtForm(c, TROPFEN, "#4cc6ff", 0.05 / gr, true); gesichtFlaeche(c, ell(-0.2, -0.3, 0.45, 0.28), "#e2faff"); });
  if (flug) perle(c, 0.02, yPerle);
  c.restore();
};
