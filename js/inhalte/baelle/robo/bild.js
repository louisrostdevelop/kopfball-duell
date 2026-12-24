// Roboterkugel: aufrechtes Gesicht mit Bildschirmauge und Leuchtmund, darum rollt der Plattenring; beim Treffer Sternauge und Gold
import { INK, TAU, ballBand, ballBlick, ballPunkte, ballPupille, bei, blinzeln, box, circ, clamp, ell, fuellen, inside, shape, star, strich, trefferFeder, trefferFlug, trefferStoss } from "../../zeichnen.js";

const TUERKIS = "#10d3cc", LEUCHT = "#a4fff4", GELB = "#ffd93b", ROT = "#ff4f38", PLATTEN = 4, TEIL = TAU / PLATTEN;
// Alles in Ballradien: Radius und Höhe des Auges
const AUGE = 0.49, AY = -0.19;

/** Platte k ist nach dem Treffer kurz golden; sie schalten nacheinander hart um, ohne Mischfarben */
const golden = (s, k) => s.hit >= k * 0.04 && s.hit < 0.32 + k * 0.04;
/** Ohren zucken alle 2,4 s kurz */
const zucken = t => { const u = ((t + 1.6) % 2.4) / 0.4; return u < 1 ? Math.sin(u * TAU) * (1 - u) : 0; };

// Beiwerk: Ohren und Antenne wackeln, Maße für Umriss und Zeichnung dieselben
const amOhr = (c, s, d, fn) => bei(c, d * 0.05 * trefferStoss(s), 0, s.hit < 0.5 ? 0 : d * zucken(s.t) * 0.16, 1, fn);
const ohr = d => box(d > 0 ? 0.86 : -1.22, -0.37, 0.36, 0.74, 0.13);
const amStab = (c, s, fn) => bei(c, 0, -0.85, 0.3 * trefferFeder(s, 30, 6, 0.5) + Math.sin(s.t * 2.2) * 0.06 - clamp(s.vx / 2500, -0.25, 0.25), 1, fn);
const STAB = box(-0.05, -0.22, 0.1, 0.25, 0.03), LAMPE = ell(0, -0.29, 0.16);

/** Umriss der ganzen Figur */
const umriss = (c, r, s) => bei(c, 0, 0, 0, r, () => {
  c.moveTo(1, 0); c.arc(0, 0, 1, 0, TAU); c.closePath();
  for (const d of [-1, 1]) amOhr(c, s, d, () => ohr(d)(c));
  amStab(c, s, () => { STAB(c); c.moveTo(0.16, -0.29); LAMPE(c); });
});
function ring(c, s) {
  bei(c, 0, 0, s.a, 1, () => {
    for (let k = 0; k < PLATTEN; k++) {
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1.02, k * TEIL, (k + 1) * TEIL); c.closePath(); fuellen(c, golden(s, k) ? GELB : TUERKIS, 0.12);
    }
  });
  const licht = c.createLinearGradient(-0.7, -0.7, 0.7, 0.7);
  licht.addColorStop(0, "rgba(255,255,255,.35)"); licht.addColorStop(0.45, "rgba(255,255,255,0)"); licht.addColorStop(1, "rgba(0,60,130,.22)");
  shape(c, ell(0, 0, 1), licht, INK, 0.12);
}
/** Weiße Gesichtsplatte mit breitem Leuchtmund aus drei Feldern; beim Treffer lacht er größer */
function gesicht(c, s) {
  const w = 0.6 + 0.08 * trefferStoss(s), bogen = (a, b) => { c.beginPath(); c.arc(0, AY, 0.69, TAU / 4 + a, TAU / 4 + b); };
  shape(c, ell(0, 0, 0.77), "#fff", INK, 0.07);
  bogen(-w, w); strich(c, 0.27, INK); strich(c, 0.16, golden(s, 0) ? GELB : TUERKIS);
  c.lineCap = "butt"; for (const a of [-w / 3, w / 3]) { bogen(a - 0.035, a + 0.035); strich(c, 0.17, INK); }
  c.lineCap = "round";
}
/** Bildschirmauge: Pupille, beim Treffer ein Stern; zum Blinzeln schaltet der Bildschirm auf einen leuchtenden Strich */
function auge(c, s) {
  const q = trefferStoss(s), wach = q > 0 ? 1 : blinzeln(s.t + 1.1, 3.1, 0.3), [bx, by] = ballBlick(s).map(v => clamp(v * 2, -1, 1) * 0.17 * (1 - q));
  bei(c, 0, AY, 0, 1, () => {
    shape(c, ell(0, 0, AUGE), "#0d1f4a", INK, 0.12);
    inside(c, ell(0, 0, AUGE), () => {
      const h = AUGE * Math.max(0.17, wach);
      c.beginPath(); c.rect(-AUGE, -h, 2 * AUGE, 2 * h); fuellen(c, q > 0.5 ? "#0b8f9c" : LEUCHT, 0);
      if (wach < 0.4) return;
      c.clip();
      if (q <= 0.5) { ballPupille(c, bx, by, 0.29 * (1 - q), true); return; }
      bei(c, 0, 0.02, Math.sin(s.hit * 9) * 0.25, 1.9 * q - 0.7, () => {
        shape(c, star(0, 0, 0.18, 0.34), null, INK, 0.17); shape(c, star(0, 0, 0.18, 0.34), GELB, GELB, 0.06);
      });
    });
  });
}
function beiwerk(c, s) {
  for (const d of [-1, 1]) amOhr(c, s, d, () => {
    shape(c, ohr(d), ROT, INK, 0.1);
    c.beginPath(); c.moveTo(d * 1.04 - 0.05, -0.2); c.lineTo(d * 1.04 - 0.05, 0.02); strich(c, 0.08, "rgba(255,255,255,.8)");
  });
  amStab(c, s, () => {
    shape(c, STAB, INK, INK, 0.1);
    shape(c, LAMPE, golden(s, 0) ? GELB : Math.sin(s.t * TAU / 1.2) > -0.5 ? ROT : "#b32a30", INK, 0.1);
    shape(c, ell(-0.045, -0.335, 0.045), "#fff", null);
  });
}
/** Goldene Mutter im Umkreis 1 mit weißem Rand */
function mutter(c) {
  c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6), Math.sin(i * TAU / 6));
  c.closePath(); strich(c, 1.3, "#fff"); strich(c, 0.6, INK); fuellen(c, GELB, 0); circ(c, 0, 0, 0.42); fuellen(c, INK, 0);
}

export default {
  umfang: [-1.46, -1.53, 1.46, 1.23],
  shade: false,
  path: umriss,
  // breiter weißer Rand: hält den Ball in Spielgröße vor Tribüne und Rasen zusammen
  under(c, r, s) { c.lineJoin = "round"; c.beginPath(); umriss(c, r, s); strich(c, 0.38 * r, "#fff"); },
  draw(c, r, s) { c.scale(r, r); c.lineJoin = c.lineCap = "round"; ring(c, s); gesicht(c, s); auge(c, s); beiwerk(c, s); },
  over(c, r, s) { // drei Muttern springen heraus und fallen: Richtung, Weite, Größe
    c.lineJoin = "round";
    trefferFlug(s, (u, weg, gr) => [[-0.75, 0.8, 0.2], [2.5, 0.75, 0.18], [-2.5, 0.6, 0.15]].forEach(([w, weit, z], i) => {
      const l = r * (0.95 + weit * weg);
      bei(c, Math.cos(w) * l, Math.sin(w) * l + r * 0.45 * u * u, w + (i % 2 ? -8 : 7) * weg, r * z * gr, () => mutter(c));
    }));
  },
  trail(c, pts, r) { // deckender Lichtstreifen aus dem Bildschirm, der in große Pixel zerfällt
    // Weiß doppelt: sonst scheint an den Fugen zwischen den Vierecken das Blau durch
    for (const [breit, farbe] of [[1.05, "#00c4f0"], [0.6, "#f0ffff"], [0.6, "#f0ffff"]]) ballBand(c, pts, (u, p) => r * breit * p.k * (1 - u), () => farbe);
    ballPunkte(pts, 3, (p, u) => {
      const i = p.id / 3, z = r * 0.62 * p.k * Math.min(1, (1 - u) * 2.2);
      bei(c, p.x, p.y + (i % 2 ? 0.42 : -0.38) * r * (0.8 + 0.5 * u), 0, z, () => shape(c, box(-0.5, -0.5, 1, 1, 0), i % 4 < 2 ? GELB : ROT, INK, 0.17));
    });
  },
};
