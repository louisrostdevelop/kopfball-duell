// Schwimmflosse: Füßling mit Taucherbrille und Schnorchel, vorn ein langes Flossenblatt, das ab und zu hochpeitscht. Spur: Spritzer und nasse Abdrücke
import { INK, TAU, bei, box, ell, schuhBallen, schuhBogen, schuhFarben, schuhForm, schuhJeder, schuhRand, schuhStrich, shape } from "../../zeichnen.js";

const ROT = "#ff4f6d", WASSER = "#7fdcff";
// Vorn laufen zwei Zungen als Schienen auf das Blatt, so wächst es aus dem Fuß
const FUSS = schuhForm([-0.7, 0.85], [-1.04, 0.84, -1.02, 0.46], [-1, 0.16, -0.76, 0.1, -0.78, -0.3], [-0.84, -0.86], [0.04, -0.86],
  [0.1, -0.5, 0.3, -0.3, 0.6, -0.14], [0.8, -0.03, 1.16, -0.02], [0.84, 0.14, 0.78, 0.4], [0.82, 0.66, 1, 0.85]);
// Weißer Rand um alles außer Blatt und Schnorchel
const RAND = schuhForm([-0.7, 1.06], [-1.26, 1.06, -1.24, 0.46], [-1.22, 0.1, -1, 0], [-1.17, -0.6], [-1.17, -1.04], [-1.12, -1.46, -0.4, -1.46],
  [0.32, -1.46, 0.37, -1.04], [0.37, -0.66], [0.8, -0.62, 0.85, -0.26], [1.02, -0.22, 1.2, -0.23], [1.24, 0.6], [1.26, 1.06, 0.86, 1.06]);
const BUND = box(-0.96, -1.06, 1.12, 0.46, 0.17), OEFFNUNG = ell(-0.4, -1.06, 0.53, 0.19);
const BRILLE = box(-0.72, -0.47, 1.36, 0.98, 0.42), GLAS = box(-0.54, -0.3, 1, 0.64, 0.28);
const SCHNORCHEL = c => {
  c.moveTo(-0.76, 0.06); c.bezierCurveTo(-1.1, 0.12, -1.29, -0.06, -1.29, -0.4); c.lineTo(-1.29, -1.12); c.quadraticCurveTo(-1.28, -1.42, -1, -1.4);
};
const ABDRUCK = [[-0.8, 0, 0.34], [-0.3, 0, 0.42], [0.25, 0, 0.55], [0.8, -0.5, 0.42], [0.95, 0, 0.42], [0.8, 0.5, 0.42]];
// Zwei Rippen laufen auf die Kerben zwischen den drei Zacken zu
const RIPPEN = [[1.12, 0.22, 1.56, 0.12, 1.92, -0.08], [1.12, 0.52, 1.56, 0.5, 1.94, 0.41]];

// Das Blatt liegt flach und wippt leicht. Alle 1,3 s peitscht es hoch, die Spitze kommt später
const schlag = (t, u) => {
  if (t === undefined) return 0; const p = (t + 0.3) % 1.3 - u * 0.12;
  return 0.12 * Math.sin(t * 7 - u * 1.7) + (p > 0 ? 1.7 * Math.exp(-p * 3.6) * Math.sin(p * 9) : 0);
};
const biege = (x, y, t, tief) => {
  const u = Math.max(0, (x - 0.7) / 1.7), h = u ** 1.6 * 0.72 * schlag(t, u); return [x - Math.abs(h) * 0.2, Math.min(tief, y - h)];
};
const blattForm = t => schuhForm(...[[0.5, -0.06], [1.3, 0, 1.94, -0.46], [2.3, -0.7, 2.38, -0.48], [2.38, -0.28, 2.14, -0.1],
  [2.54, -0.02, 2.52, 0.16], [2.48, 0.32, 2.16, 0.36], [2.52, 0.46, 2.48, 0.68], [2.4, 0.87, 2.1, 0.86], [1.3, 0.86, 0.5, 0.84]]
  .map(([x, y, ...ende]) => [...biege(x, y, t, 0.87), ...(ende.length ? biege(...ende, t, 0.87) : [])]));
const tropfen = (x, y, g, w) => c => {
  const q = (a, b) => [x + g * (a * Math.cos(w) - b * Math.sin(w)), y + g * (a * Math.sin(w) + b * Math.cos(w))];
  c.moveTo(...q(0, -1.7)); c.bezierCurveTo(...q(0.5, -0.9), ...q(1, -0.5), ...q(1, 0.05)); c.arc(x, y, g, w, w + Math.PI);
  c.bezierCurveTo(...q(-1, -0.5), ...q(-0.5, -0.9), ...q(0, -1.7));
};

export default {
  umfang: [-1.79, -2.15, 2.82, 1.07],
  outline: () => [],   // der ganze Schuh staucht sich, deshalb malt draw den weißen Rand selbst
  draw(s, t, lw) {
    const c = s.c, z = (t ?? 0) % 2.6, prust = z > 1 && z < 1.8 ? (z - 1) / 0.8 : 0, blatt = blattForm(t), druck = schlag(t, 0.1);
    const schnorchel = (farbe, w) => schuhStrich(c, farbe, w, SCHNORCHEL);
    // Beim Schlag staucht sich der ganze Schuh auf den Boden und streckt sich wieder
    bei(c, 0, 0.85, 0, 1 + 0.04 * druck, () => {
      c.translate(0, -0.85); schuhRand(c, lw, blatt); shape(c, RAND, "#fff", null); schnorchel("#fff", 0.23 + lw * 2.6);
      schnorchel(INK, 0.23 + lw * 1.5); schnorchel(ROT, 0.23); schuhStrich(c, "#fff", 0.23, [[-1.29, -0.98], [-1.29, -0.82]]);
      shape(c, blatt, schuhFarben(c, -0.5, 0.85, "#fff06a", "#ffb01c"), INK, lw);
      for (const [x, y, a, b, d, e] of RIPPEN) schuhBogen(c, "#f07a0c", 0.15, ...biege(x, y, t, 0.7), ...biege(a, b, t, 0.7), ...biege(d, e, t, 0.7));
      shape(c, FUSS, schuhFarben(c, -0.9, 0.85, "#56f0de", "#0fa5b3"), INK, lw);
      shape(c, BUND, "#fff", INK, lw); shape(c, OEFFNUNG, "#fff", INK, lw * 0.6); shape(c, ell(-0.4, -1.05, 0.39, 0.1), "#0b5c74", null);
      shape(c, BRILLE, ROT, INK, lw * 0.8); shape(c, GLAS, "#dcf7ff", INK, lw * 0.4);
      const zu = prust > 0.05 && prust < 0.8 || z > 2.45 && z < 2.55, blick = 0.02 - 0.03 * druck;
      for (const x of [-0.27, 0.25]) {
        if (zu) { schuhStrich(c, INK, 0.12, () => c.arc(x, 0.1, 0.17, Math.PI + 0.3, TAU - 0.3)); continue; }
        shape(c, ell(x + 0.02, blick, 0.18, 0.24), INK, null); shape(c, ell(x - 0.04, blick - 0.09, 0.085), "#fff", null);
      }
    }, 1 - 0.07 * druck);
    // Prusten: drei Tropfen springen nacheinander aus dem Schnorchel; ohne weißen Rand, sonst beult der Aufkleber aus
    [[0.55, 0.14], [1.4, 0.17], [1, 0.15]].forEach(([weit, g], i) => {
      const u = (prust - i * 0.16) / 0.6; if (u <= 0 || u >= 1) return;
      shape(c, tropfen(-0.82 + weit * u, -1.42 - 1.6 * u * (0.9 - u), g * Math.min(1, u * 8, (1 - u) * 4), weit * (u - 0.45)), WASSER, INK, lw * 0.35);
    });
  },
  spur(c, pts, r) {
    schuhJeder(c, pts, 11, 0, (a, g, p) => { // Abdrücke liegen flach auf dem Boden, abwechselnd links und rechts
      c.translate(0, (p.id % 22 ? -0.06 : 0.12) * r); c.scale(p.dir * r * 0.72, r * 0.34); c.globalAlpha *= g;
      schuhBallen(ABDRUCK, 0.13)(c); c.fillStyle = "#2a78c4"; c.fill(); schuhBallen(ABDRUCK, -0.04)(c); c.fillStyle = "#a5eaff"; c.fill();
    });
    schuhJeder(c, pts, 4, 0, (a, g, p) => {
      const n = p.id / 4, art = n * 7 % 5, weg = -p.dir * (0.4 + art * 0.24), hoch = 0.6 + (n * 3 % 4) * 0.2, d = r * (0.15 + art * 0.03) * g;
      const x = weg * a * r, y = -r * (0.14 + 4 * hoch * a * (1 - a));
      shape(c, tropfen(x, y, d, weg * (a - 0.5) * 0.9), "#5fd4ff", INK, r * 0.085); shape(c, ell(x - d * 0.3, y, d * 0.32), "#fff", null);
    });
  },
};
