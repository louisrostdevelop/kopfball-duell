// Quietscheente als Schlupfschuh: hoher Schaft mit weichem Bund, der Kopf sitzt auf der Kappe und watschelt über der Sohle, der flache Schnabel wippt. Spur: Seifenblasen und Entenfüße
import { INK, TAU, bei, box, ell, gedreht, hash, schuhBallen, schuhBogen, schuhForm, schuhJeder, schuhLinien, schuhStrich, shape } from "../../zeichnen.js";

const GELB = "#ffd62e", HELL = "#fff07a", ORANGE = "#ff8a1f", GLANZ = "rgba(255,255,255,.9)";
// Körper und Schaft in einem: Bürzel hinten, hoher Schaft, Knick, runde Schuhkappe
const RUMPF = schuhForm([-1.46, -0.34], [-1.24, -0.32, -1.12, -0.5], [-1.1, -1.2], [0.1, -1.2], [0.1, -0.72, 0.5, -0.6], [1.6, -0.4, 1.5, 0.56], [-0.9, 0.56], [-1.4, 0.4, -1.46, -0.34]);
const BUND = box(-1.28, -1.54, 1.56, 0.46, 0.22), EINSTIEG = ell(-0.5, -1.5, 0.52, 0.12);
// Weißer Rand um Körper, Schaft, Kopf, Schopf und Schnabel, einer um die Sohle
const RAND = schuhForm([-1.1, 0.66], [-1.6, 0.4, -1.7, -0.36], [-1.62, -0.62, -1.34, -0.6], [-1.32, -0.96], [-1.52, -1.04, -1.52, -1.34],
  [-1.48, -1.84, -0.5, -1.84], [0.5, -1.84, 0.52, -1.34], [0.52, -1.2, 0.46, -1.14], [0.6, -1.42, 0.98, -1.34], [1.3, -1.36, 1.36, -0.98], [1.66, -0.8, 1.72, -0.58],
  [1.96, -0.42, 2.12, -0.44], [2.6, -0.46, 2.52, 0.04], [2.44, 0.52, 1.96, 0.5], [1.8, 0.5, 1.76, 0.66]);
const SOHLENRAND = box(-1.34, 0.3, 3.08, 0.8, 0.3);
const SOHLE = box(-1.12, 0.5, 2.64, 0.39, 0.18);
const BAUCHSCHATTEN = schuhForm([-1.36, 0.1], [-0.6, 0.36, 1.5, 0.1], [1.5, 0.56], [-0.9, 0.56], [-1.24, 0.48, -1.36, 0.1]);
const KOPF = ell(0.98, -0.22, 0.6), SCHOPF = schuhForm([-0.3, 0.02], [-0.52, -0.12, -0.58, -0.36], [-0.36, -0.36, -0.24, -0.24], [-0.2, -0.46, 0, -0.56], [0.18, -0.34, 0.16, -0.02]);
// Flacher, geschlossener Schnabel, Drehpunkt am Kopf bei 0/0
const MUND = [1.36, -0.08], SCHNABEL = schuhForm([-0.1, -0.28], [0.26, -0.36, 0.42, -0.18], [0.56, -0.06, 0.74, -0.14], [1, -0.2, 0.96, 0.1], [0.88, 0.34, 0.5, 0.34], [0.1, 0.34, -0.1, 0.26]);
const FLUEGEL = schuhForm([0.46, -0.12], [0.4, 0.4, -0.08, 0.37], [-0.45, 0.33, -0.66, -0.12], [-0.35, 0, -0.2, -0.14], [0.1, -0.36, 0.46, -0.12]);
const SCHAUM = [[-1.16, 0.7, 0.19], [-0.84, 0.77, 0.14], [-1.3, 0.42, 0.11]];

/** Anteil 0..1 eines Moments, der alle 2,8 s bei ab beginnt, sonst 0 */
const moment = (t, ab, dauer) => { const u = (t % 2.8 - ab) / dauer; return u > 0 && u < 1 ? u : 0; };

function auge(c, x, y, r, t, lw) {
  const zu = Math.sin(moment(t, 1.9, 0.3) * Math.PI);
  if (zu > 0.6) { schuhStrich(c, INK, lw * 1.3, () => c.arc(x, y + r * 0.45, r * 0.8, 1.15 * Math.PI, 1.85 * Math.PI)); return; }
  bei(c, x, y, 0, 1, () => {
    shape(c, ell(0, 0, r), "#fff", INK, lw); shape(c, ell(r * 0.28, r * 0.06, r * 0.56), INK, null); shape(c, ell(r * 0.1, -r * 0.2, r * 0.22), "#fff", null);
  }, 1 - zu * 0.7);
}
/** Seifenblase mit Radius r um 0/0; u = Lebenszeit 0..1, platzt am Ende mit kurzen Strahlen */
function blase(c, r, u) {
  if (u > 0.8) {
    const k = (u - 0.8) / 0.2, strahlen = Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + 0.4) * r, Math.sin(i * TAU / 6 + 0.4) * r])
      .map(([x, y]) => [x * (0.7 + k * 0.3), y * (0.7 + k * 0.3), x * (1 + k * 0.5), y * (1 + k * 0.5)]);
    c.globalAlpha *= 1 - k; schuhLinien(c, "#12509e", 4, strahlen); schuhLinien(c, "#fff", 1.8, strahlen); return;
  }
  shape(c, ell(0, 0, r), "rgba(150,225,255,.7)", "#12509e", 2.2);
  schuhStrich(c, "#ff7fd4", Math.max(1.2, r * 0.26), () => c.arc(0, 0, r * 0.64, 0.1, 1.4)); shape(c, ell(-r * 0.34, -r * 0.36, r * 0.3), "#fff", null);
}
/** Entenfuß von oben, Spitze bei +x */
const ABDRUCK = schuhForm([-0.9, 0], [-0.4, -0.5, 0.5, -1], [0.85, -1, 0.7, -0.5], [1.2, -0.3, 1.2, 0], [1.2, 0.3, 0.7, 0.5], [0.85, 1, 0.5, 1], [-0.4, 0.5, -0.9, 0]);

export default {
  umfang: [-1.83, -1.96, 2.54, 1.17],
  outline: () => [],   // draw füllt den weißen Rand als eigene Form: viel schneller als breite Striche
  draw(s, zeit, lw) {
    const t = zeit ?? 0, c = s.c, quak = Math.abs(Math.sin(moment(t, 0.45, 0.75) * TAU)), takt = Math.sin(t * 7);
    const oberteil = fn => gedreht(c, 0, 0.6, 0.05 * takt, () => { c.translate(0, -0.6); fn(); });   // watschelt über der Sohle
    shape(c, SOHLENRAND, "#fff", null); shape(c, schuhBallen(SCHAUM, lw * 1.5), "#fff", null);
    oberteil(() => shape(c, RAND, "#fff", null));
    shape(c, SOHLE, "#f47c1c", INK, lw);
    oberteil(() => {
      shape(c, RUMPF, GELB, null); shape(c, BAUCHSCHATTEN, "#ffb01c", null); shape(c, RUMPF, null, INK, lw);
      shape(c, BUND, HELL, INK, lw); shape(c, EINSTIEG, "#3a1f4d", INK, lw * 0.5);
      gedreht(c, -0.42, -0.14, 0.1 + quak * 0.45 + 0.08 * takt, () => shape(c, FLUEGEL, "#ffea6b", INK, lw * 0.8));
    });
    oberteil(() => {
      gedreht(c, 0.96, -0.7, 0.06 * takt + quak * 0.14, () => shape(c, SCHOPF, GELB, INK, lw * 0.9));
      shape(c, KOPF, "#ffe04a", INK, lw);
      gedreht(c, ...MUND, -quak * 0.16, () => {
        shape(c, SCHNABEL, ORANGE, INK, lw * 0.95); schuhBogen(c, INK, lw * 0.5, 0.18, 0.1, 0.56, 0.19, 0.88, 0.07); schuhBogen(c, GLANZ, 0.08, 0.2, -0.17, 0.32, -0.18, 0.42, -0.04);
      });
      auge(c, 1.06, -0.38, 0.27, t, lw * 0.7);
    });
    const schaum = SCHAUM.map(([x, y, r], i) => [x, y - 0.03 * Math.sin(t * 3 + i * 2), r]), glanz = schaum.map(([x, y, r]) => [x - r * 0.25, y - r * 0.3, r * 0.4]);
    shape(c, schuhBallen(schaum, lw * 0.5), INK, null); shape(c, schuhBallen(schaum), "#a8e2ff", null);
    shape(c, schuhBallen(glanz), "#fff", null);
  },
  spur(c, pts, r) {
    schuhJeder(c, pts, 9, 0, (a, g, p) => {
      c.globalAlpha *= Math.min(1, (1 - a) * 1.6); c.translate(0, 1); c.scale(p.dir * r * 0.5 * g, r * 0.34 * g); shape(c, ABDRUCK, ORANGE, INK, 0.32);
    });
    schuhJeder(c, pts, 5, 1, (a, g, p) => {
      const z = hash(p.id), radius = r * (0.18 + 0.28 * z) * p.k * Math.min(1, 0.4 + a * 3);
      c.translate(Math.sin(a * 5 + z * 6) * 3, -radius - a * r * (0.4 + z * 0.75)); blase(c, radius, a);
    });
  },
};
