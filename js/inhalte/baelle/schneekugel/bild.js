// Schneekugel: Schneemann zwischen Tannen unter Glas, beim Treffer erschrickt er und die Mütze hüpft; Rollen und Treffer wirbeln den Schnee auf, danach sinkt er wieder
import { INK, TAU, ballBand, ballPunkte, ballPupille, bei, blinzeln, box, clamp, ell, gedreht, hash, inside, lin, ovalPfad, poly, shape, strich, stroke, trefferFeder, trefferFlug, trefferStoss } from "../../zeichnen.js";

const GOLD = "#ffcf3f", BLAU = "#2f7fd8";
/** Kleine Flocken schweben überall, die großen (gross) nur hinter dem Schneemann */
const FLOCKEN = Array.from({ length: 44 }, (_, i) => ({
  gross: i % 3 === 0, x: hash(i * 5.7) * 1.7 - 0.85, y: hash(i * 2.3) * 1.8, fall: 0.2 + 0.2 * hash(i * 3.1), w: i * 2.4,
}));
/** Kristalle beim Treffer: [Winkel, Weite, Größe] */
const KRANZ = [[-2.9, 1.34, 0.2], [-2.2, 1.44, 0.3], [-1.45, 1.36, 0.17], [-0.8, 1.45, 0.25], [-0.15, 1.36, 0.15]];

/** Kugel und Sockel bleiben aufrecht und schaukeln mit der Drehung */
const pendel = s => 0.14 * Math.sin(s.a) + 0.13 * trefferFeder(s, 17, 5, 1);

/** Schneekristall mit blauem Rand, auf Hell und Dunkel lesbar */
function kristall(c, x, y, z, rot) {
  bei(c, x, y, rot, z, () => {
    c.beginPath(); c.lineCap = c.lineJoin = "round";
    for (let i = 0; i < 6; i++) { c.moveTo(0, 0); c.lineTo(1, 0); c.moveTo(0.88, 0.32); c.lineTo(0.55, 0); c.lineTo(0.88, -0.32); c.rotate(TAU / 6); }
    strich(c, 0.6, BLAU); strich(c, 0.26, "#fff");
  });
}
function tanne(c) {
  shape(c, poly([[0, -1], [0.3, -0.52], [0.18, -0.52], [0.42, 0], [-0.42, 0], [-0.18, -0.52], [-0.3, -0.52]]), "#1fb58a", "#0c5c58", 0.07);
}
/** Schneemann um 0/0 (Bauchmitte); beim Schreck fliegen Arme und Mütze hoch, die Augen werden groß */
function schneemann(c, s) {
  const angst = trefferStoss(s), lid = blinzeln(s.t, 3.3);
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(d * 0.36, 0); c.lineTo(d * 0.68, -0.08 - 0.42 * angst); strich(c, 0.17, INK); strich(c, 0.07, "#c9814a");
  }
  shape(c, ell(0, 0.08, 0.48, 0.42), "#fff", INK, 0.07); shape(c, ell(0, -0.54, 0.47, 0.44), "#fff", INK, 0.07);
  shape(c, box(-0.37, -0.23, 0.74, 0.17, 0.085), "#ff3f5e", INK, 0.06);
  for (const d of [-1, 1]) {
    const x = d * 0.21, y = -0.54;
    shape(c, ell(d * 0.31, -0.38, 0.08, 0.055), "#ff9fb8", null);
    if (angst > 0.2) { shape(c, ell(x, y, 0.17, 0.2), "#fff", INK, 0.055); ballPupille(c, x, y, 0.085); }
    else if (lid < 0.5) { c.beginPath(); c.moveTo(x - 0.1, y); c.lineTo(x + 0.1, y); stroke(c, 0.07); }
    else ballPupille(c, x, y, 0.13);
  }
  if (angst > 0.2) shape(c, ell(0, -0.24, 0.07, 0.08), INK, null);
  else { c.beginPath(); c.arc(0, -0.34, 0.12, 0.5, Math.PI - 0.5); stroke(c, 0.055); }
  shape(c, poly([[-0.06, -0.45], [0.22, -0.36], [-0.06, -0.32]]), "#ff8a1f", INK, 0.05);
  bei(c, 0, -0.85 - 0.13 * angst, 0.1 - 0.35 * angst, 1, () => {
    shape(c, () => { c.moveTo(-0.33, 0); c.bezierCurveTo(-0.3, -0.42, 0.3, -0.42, 0.33, 0); c.closePath(); }, GOLD, INK, 0.06);
    shape(c, box(-0.39, -0.09, 0.78, 0.17, 0.08), "#fff3c4", INK, 0.055);
  });
}
/** Flocken sinken stetig und kreisen mit der Drehung. Nach dem Treffer springen alle ein Stück hoch und sinken zurück;
 *  der Sprung bleibt kurz und klein, weil beim Dribbeln jeder Treffer neu bei 0 beginnt. */
function schnee(c, s, gross) {
  const hub = s.hit < 0.7 ? 0.3 * Math.min(1, s.hit / 0.08) * (1 - s.hit / 0.7) ** 2 : 0;
  shape(c, () => FLOCKEN.forEach(f => {
    if (f.gross !== gross) return;
    const bahn = (f.y + s.t * f.fall) % 1.8, w = f.w + s.a;
    const x = f.x + Math.cos(w) * 0.2 + Math.sin(s.t * 1.7 + f.w) * 0.05, y = bahn * (1 - hub) - 1 + Math.sin(w) * 0.2;
    const rand = clamp(Math.min(bahn, 1.8 - bahn) * 5, 0, 1), glanzFrei = clamp((Math.hypot(x + 0.52, y + 0.62) - 0.36) * 6, 0, 1);
    ovalPfad(c, x, y, (gross ? 0.055 : 0.03) * rand * glanzFrei); // am Rand der Bahn und beim Glanz schrumpfen statt springen
  }), "#fff", null);
}
const sockel = c => {
  c.moveTo(-0.7, 0.6); c.quadraticCurveTo(0, 0.8, 0.7, 0.6); c.lineTo(0.82, 1.04); c.lineTo(-0.82, 1.04); c.closePath();
};
/** Schneehaube auf der Sockelkante */
const haube = c => {
  c.moveTo(-0.77, 0.63); c.quadraticCurveTo(-0.73, 0.5, -0.58, 0.55); c.quadraticCurveTo(0, 0.7, 0.58, 0.55); c.quadraticCurveTo(0.73, 0.5, 0.77, 0.63);
  c.quadraticCurveTo(0.6, 0.92, 0.3, 0.77); c.quadraticCurveTo(0.05, 0.88, -0.15, 0.78); c.quadraticCurveTo(-0.5, 0.98, -0.77, 0.63); c.closePath();
};

export default {
  shade: false,
  path(c, r, s) { bei(c, 0, 0, pendel(s), r, () => { ovalPfad(c, 0, 0, 1); c.closePath(); sockel(c); }); },
  under(c, r, s) {
    trefferFlug(s, (u, weg, gr) => KRANZ.forEach(([w, weit, z], i) => {
      const q = w + weg * 0.25, d = r * (0.8 + (weit - 0.8) * weg); kristall(c, Math.cos(q) * d, Math.sin(q) * d, r * z * gr, u * 3 + i);
    }));
  },
  draw(c, r, s) {
    const w = pendel(s);
    bei(c, 0, 0, w, r, () => {
      inside(c, ell(0, 0, 1), () => {
        c.fillStyle = lin(c, -1, 0.6, [[0, "#4b2fc9"], [1, "#7a55ec"]]); c.fillRect(-1, -1, 2, 2);
        schnee(c, s, true);
        bei(c, 0.68, 0.5, 0, 1, () => tanne(c)); bei(c, -0.7, 0.54, 0, 0.78, () => tanne(c));
        shape(c, ell(0, 1.02, 1.3, 0.5), "#fff", null); bei(c, 0, 0.4, 0, 1.08, () => schneemann(c, s));
        schnee(c, s, false);
      });
      c.lineCap = "round"; shape(c, ell(0, 0, 0.915), null, "#a9e6ff", 0.07); shape(c, ell(0, 0, 1), null, INK, 0.12);
      gedreht(c, 0, 0, -w, () => { // Glanz am Glasrand: schmaler Bogen und ein Punkt
        c.beginPath(); c.arc(0, 0, 0.76, -2.9, -2.3); strich(c, 0.085, "rgba(255,255,255,.85)");
        shape(c, ell(Math.cos(-2.04) * 0.76, Math.sin(-2.04) * 0.76, 0.045), "rgba(255,255,255,.85)", null);
      });
      shape(c, sockel, "#e8304f", INK, 0.12);
      shape(c, box(-0.75, 0.9, 1.5, 0.09, 0.03), GOLD, null);
      shape(c, haube, "#fff", INK, 0.05);
    });
  },
  trail(c, pts, r) {
    // Hellblau doppelt: sonst scheint an den Fugen zwischen den Vierecken der dunkle Saum durch
    for (const [breit, farbe] of [[0.95, BLAU], [0.78, "#8fdcff"], [0.78, "#8fdcff"]]) {
      ballBand(c, pts, (u, p) => r * breit * (1 - u) * p.k, () => farbe);
    }
    for (const [farbe, saum] of [[BLAU, 0.06], ["#fff", 0]]) {
      shape(c, () => ballPunkte(pts, 1, ({ x, y, id, k }, u) => {
        const seite = (id % 2 ? 1 : -1) * (0.1 + 0.35 * hash(id * 3.3)) * (0.6 + u) * k;
        ovalPfad(c, x, y + r * (seite + 0.3 * u * u), r * (0.13 + 0.16 * hash(id) + saum) * Math.min(1, (1 - u) * 1.6) * k);
      }), farbe, null);
    }
    ballPunkte(pts, 5, ({ x, y, id, k }, u) => {
      kristall(c, x, y + (id % 2 ? 1 : -1) * r * (0.4 + 0.4 * u) * k, r * (0.34 + 0.14 * hash(id)) * Math.min(1, (1 - u) * 2) * k, id + u * 4);
    });
  },
};
