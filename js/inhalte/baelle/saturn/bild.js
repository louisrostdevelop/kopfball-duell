// Ringplanet: Träumer mit breitem Schrägring; beim Treffer lacht er, der Ring schwingt wie ein Hula-Hoop und der Mond saust einmal herum
import { INK, TAU, ballBlick, ballForm, ballPupille, ballPunkte, ballSchattierung, circ, ell, fuellen, hash, mitDeckkraft, shape, smooth, star, stroke, trefferStoss } from "../../zeichnen.js";

const PI = Math.PI, KIPP = -0.34, KUGEL = 0.95;

// ---------- Ring: Kanten als [Halbachse quer, Halbachse hoch] ----------
const INNEN = [1.06, 0.33], MITTE = [1.15, 0.43], AUSSEN = [1.34, 0.58];
function imRing(c, r, s, fn) {
  const k = trefferStoss(s), w = s.hit * 24;
  c.save(); c.rotate(KIPP + Math.sin(s.t * 1.9) * 0.09 * (1 - k) + k * 0.34 * Math.sin(w)); c.translate(0, r * (0.17 + k * 0.12 * Math.cos(w * 0.7)));
  fn(); c.restore();
}
function band(c, r, [ax, ay], [bx, by], vorn, farbe) {
  const p = vorn ? 0 : PI;
  c.beginPath(); c.ellipse(0, 0, bx * r, by * r, 0, p, p + PI); c.ellipse(0, 0, ax * r, ay * r, 0, p + PI, p, true); c.closePath(); fuellen(c, farbe, 0);
}
function ringHaelfte(c, r, s, vorn) {
  band(c, r, INNEN, MITTE, vorn, vorn ? "#7a4ff0" : "#5a35c4"); band(c, r, MITTE, AUSSEN, vorn, vorn ? "#ffd02e" : "#eda41c");
  // Eisbrocken laufen mit und zeigen die Drehung
  for (let i = 0; i < 7; i++) {
    const w = s.a + i * TAU / 7, hoch = Math.sin(w);
    if (hoch >= 0 === vorn) shape(c, ell(Math.cos(w) * 1.24 * r, hoch * 0.5 * r, r * (0.045 + 0.05 * Math.abs(hoch)), r * 0.05), "#fff", null);
  }
  for (const [[x, y], breite] of [[INNEN, 0.06], [AUSSEN, 0.1]]) {
    c.beginPath(); c.ellipse(0, 0, x * r, y * r, 0, vorn ? 0 : PI, vorn ? PI : TAU); stroke(c, r * breite);
  }
}
// Schwebt in Ruhe links oben neben dem Planeten, hinter dem Ring läuft er durch
function mond(c, r, s) {
  const w = -2.4 + Math.sin(s.t * 1.3) * 0.16 + smooth(s.hit / 0.6) * TAU, x = Math.cos(w) * 1.27 * r, y = Math.sin(w) * 1.27 * r, z = r * 0.16;
  shape(c, ell(x, y, z + r * 0.13), "#fff", null); ballForm(c, ell(x, y, z), "#8df0e4", r * 0.05);
  shape(c, ell(x + z * 0.3, y + z * 0.3, z * 0.32), "#3fc4c0", null); shape(c, ell(x - z * 0.35, y - z * 0.4, z * 0.25), "#fff", null);
}

// ---------- Planet ----------
const BAENDER = [[-0.56, "#fff0cc"], [-0.3, "#ff8db4"], [0.2, "#fff0cc"], [0.4, "#ff7fab"], [0.6, "#fff0cc"], [0.76, "#c9a2ff"]];
// Flecken nur nahe den Polen, weit weg vom Gesicht: [Höhe, Länge, Größe, Farbe]
const FLECKEN = [[-0.8, 0.4, 0.13, "#ffd0de"], [-0.78, 2.9, 0.1, "#ffd0de"], [0.7, 0, 0.12, "#ff9fc4"], [0.7, 2.1, 0.14, "#ff9fc4"], [0.7, 4.2, 0.12, "#ff9fc4"]];
function planet(c, r, a) {
  c.save(); c.rotate(KIPP); c.fillStyle = "#ff7fab"; c.fillRect(-r, -r, 2 * r, 2 * r);
  for (const [y, farbe] of BAENDER) {
    const w = Math.sqrt(1 - y * y) * r * 1.03;
    c.beginPath(); c.ellipse(0, y * r, w, w * 0.24, 0, PI, 0, true); c.lineTo(r, r); c.lineTo(-r, r); c.closePath(); fuellen(c, farbe, 0);
  }
  for (const [y, laenge, z, farbe] of FLECKEN) {
    const q = Math.sqrt(1 - y * y), tief = Math.cos(laenge + a); if (tief < 0.1) continue;
    shape(c, ell(Math.sin(laenge + a) * q * r, (y + tief * q * 0.24) * r, z * 1.5 * tief * r, z * 0.8 * r), farbe, null);
  }
  c.restore();
  ballSchattierung(c, r, "rgba(90,20,120,.2)"); shape(c, ell(-r * 0.5, -r * 0.7, r * 0.19, r * 0.085, -0.65), "#fff", null);
}
function gesicht(c, r, s) {
  const lacht = trefferStoss(s) > 0.15, [lx, ly] = ballBlick(s), z = r * 0.21;
  c.save(); c.translate(lx * r * 0.04, ly * r * 0.03 - r * 0.36); c.lineCap = c.lineJoin = "round";
  for (const d of [-1, 1]) {
    const x = d * r * 0.3; shape(c, ell(d * r * 0.56, r * 0.2, r * 0.12, r * 0.075), "#ff4f86", null);
    if (lacht) { c.beginPath(); c.moveTo(x - z * 0.8, z * 0.35); c.quadraticCurveTo(x, -z * 1.2, x + z * 0.8, z * 0.35); stroke(c, r * 0.095); continue; }
    shape(c, ell(x, 0, z), "#fff", INK, r * 0.06); ballPupille(c, x + lx * z * 0.28, ly * z * 0.28, z * 0.64);
  }
  c.beginPath();
  if (lacht) {
    c.moveTo(-r * 0.17, r * 0.14); c.quadraticCurveTo(0, r * 0.2, r * 0.17, r * 0.14); c.quadraticCurveTo(r * 0.14, r * 0.4, 0, r * 0.4);
    c.quadraticCurveTo(-r * 0.14, r * 0.4, -r * 0.17, r * 0.14); c.closePath(); fuellen(c, "#c2255c", r * 0.06);
  } else { c.arc(0, r * 0.16, r * 0.11, 0.3, PI - 0.3); stroke(c, r * 0.065); }
  c.restore();
}

export default {
  umfang: [-1.43, -1.1, 1.51, 1.1],
  shade: false,
  // Kugel und Ring als ein Umriss: ein weißer Rand, dunkle Lücke dazwischen
  path(c, r, s) {
    c.arc(0, 0, r * KUGEL, 0, TAU); c.closePath();
    imRing(c, r, s, () => { c.moveTo(AUSSEN[0] * r, 0); c.ellipse(0, 0, AUSSEN[0] * r, AUSSEN[1] * r, 0, 0, TAU); });
  },
  under: mond,
  draw(c, r, s) {
    const R = r * KUGEL;
    imRing(c, r, s, () => ringHaelfte(c, r, s, false));
    c.save(); circ(c, 0, 0, R); c.clip(); planet(c, R, s.a); gesicht(c, R, s);
    imRing(c, r, s, () => { c.translate(0, r * 0.06); band(c, r, INNEN, AUSSEN, true, "rgba(60,10,90,.18)"); }); c.restore();
    circ(c, 0, 0, R); stroke(c, r * 0.09);
    imRing(c, r, s, () => ringHaelfte(c, r, s, true));
  },
  // Sternenstaub: Sternchen mit Kontur, dazwischen Funken
  trail(c, pts, r, t) {
    ballPunkte(pts, 1, (p, u) => mitDeckkraft(c, p.k * Math.min(1, (1 - u) * 2.2), () => {
      const x = p.x + (hash(p.id) - 0.5) * r * 1.4, y = p.y + ((hash(p.id * 3) - 0.5) * 1.3 + u * u * 0.7) * r;
      const funke = r * (0.14 + 0.07 * Math.sin(t * 9 + p.id)), z = r * (0.34 - 0.16 * u);
      if (p.id % 3) shape(c, star(x, y, funke * 0.3, funke, 4), p.id % 2 ? "#fff" : "#fff0a8", null);
      else {
        shape(c, star(x, y, z * 0.52, z, 5, hash(p.id * 7) * 6 + t * 3), null, INK, r * 0.11); fuellen(c, ["#ffd02e", "#ff7fab", "#a98bff"][p.id / 3 % 3], 0);
      }
    }));
  },
};
