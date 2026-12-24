// Umlaufbahn: Eine Rakete jagt den Saturn, hinter ihr bleiben ein paar dicke bunte Rauchwolken und zwei, drei Perlen
import {
  bei, circ, ell, INK, inside, mix, rahmenFuell, rahmenPfad, rahmenPunkt, rahmenRand, rahmenRaum, rahmenVerlauf, shape, smooth, star, strich, TAU,
} from "../../zeichnen.js";

const ROT = "#ff3d5e", GELB = "#ffe14d", INNEN = 0.92, AUSSEN = 1.33;
/** Abstand der Bahn zur Mitte: seitlich und oben weiter draußen, damit die Frisuren wenig verdecken */
const bahn = w => 1.3 + 0.21 * smooth(0.75 - 1.25 * Math.sin(w));

function ring(c) {
  rahmenPfad(c, 0, 0, INNEN, AUSSEN); rahmenFuell(c, rahmenVerlauf(c, -1, -1, 1, 1, "#6a4be8", "#3d2ba8", "#251a78"));
  circ(c, 0, 0, 1.17); strich(c, 0.045, "#7f6bff");
  c.beginPath(); c.arc(0, 0, 1.28, Math.PI * 0.95, Math.PI * 1.7); strich(c, 0.045, "#a998ff");
}
/** Großer Stern auf dem Ring, wippt und atmet */
function stern(c, l, w, s, z) {
  const form = star(0, 0, s * 0.52, s);
  bei(c, ...rahmenPunkt(w, 1.13), 0.25 * Math.sin(z * 2 + s * 40), 1 + 0.1 * Math.sin(z * 4 + s * 50), () => {
    rahmenRand(c, l, [form], 0, 2); shape(c, form, GELB, null); shape(c, ell(-s * 0.2, -s * 0.2, s * 0.17), "#fff", null);
  });
}

// ---------- Rauch: Ballen bleiben stehen, wo sie entstanden; an der Düse dicke Wolken, hinten einzelne Perlen ----------
const LANG = 1.95, ABSTAND = 0.2, GROESSE = [1, 0.74, 0.92, 0.68], VERSATZ = [-0.06, 0.1, 0.02, -0.12];
const FARBEN = [[255, 214, 64], [255, 146, 48], [255, 78, 136], [178, 92, 255], [92, 146, 255], [120, 235, 255]];
/** Farbe nach Alter u in Stufen mit weichem Übergang, so gehören benachbarte Ballen zu einer Wolke */
const farbe = u => {
  const q = Math.min(0.999, u) * (FARBEN.length - 1), i = Math.floor(q), k = smooth((q - i - 0.5) * 2 + 0.5);
  return `rgb(${FARBEN[i].map((v, n) => Math.round(mix(v, FARBEN[i + 1][n], k)))})`;
};
function rauch(w) {
  const los = w - 0.5, ballen = [];
  for (let k = Math.ceil((los - LANG) / ABSTAND); k * ABSTAND < los; k++) { // alt zuerst, neue liegen oben
    const nr = ((k % 4) + 4) % 4, wo = k * ABSTAND, alt = los - wo, u = alt / LANG;
    const wolke = GROESSE[nr] * (1 - smooth(u * 1.8)), perle = nr % 2 ? 0 : 0.6 * (1 - u) ** 0.8; // nur jeder zweite bleibt als Perle übrig
    const d = 0.32 * Math.min(1, 0.45 + alt * 1.8) * Math.max(wolke, perle);
    if (d > 0.04) ballen.push({ u, d, p: rahmenPunkt(wo, bahn(wo) - 0.08 + VERSATZ[nr] * (1 - u)) });
  }
  return ballen;
}
const kreis = ({ p, d }) => ell(...p, d);
function ballenMalen(c, l, ballen) {
  rahmenRand(c, l, ballen.map(kreis), 0, 2);
  for (const b of ballen) shape(c, kreis(b), farbe(b.u), null);
  for (const { u, d, p: [x, y] } of ballen) if (d > 0.13) {
    c.beginPath(); c.arc(x, y, d * 0.72, 3.5, 4.6); strich(c, d * 0.22, `rgba(255,255,255,${0.75 - u * 0.3})`);
  }
}

// ---------- Rakete (Nase nach +x) und Saturn ----------
const flosse = v => c => {
  c.moveTo(0.02, v * 0.16); c.quadraticCurveTo(-0.12, v * 0.34, -0.35, v * 0.31);
  c.quadraticCurveTo(-0.27, v * 0.2, -0.25, v * 0.08); c.closePath();
};
const rumpf = c => {
  c.moveTo(0.42, 0); c.bezierCurveTo(0.29, -0.21, 0, -0.25, -0.26, -0.15);
  c.lineTo(-0.26, 0.15); c.bezierCurveTo(0, 0.25, 0.29, 0.21, 0.42, 0); c.closePath();
};
const flamme = (lang, b) => c => {
  c.moveTo(-0.2, -b); c.quadraticCurveTo(-0.24 - lang * 0.6, -b * 1.3, -0.24 - lang, 0);
  c.quadraticCurveTo(-0.24 - lang * 0.6, b * 1.3, -0.2, b); c.closePath();
};
const FLOSSEN = [flosse(-1), flosse(1)];
function rakete(c, l, z) {
  const lang = 0.3 + 0.035 * Math.sin(z * 11) + 0.02 * Math.sin(z * 17), feuer = flamme(lang, 0.14);
  rahmenRand(c, l, [feuer], 0, 2); shape(c, feuer, "#ff5a1f", null);
  shape(c, flamme(lang * 0.75, 0.095), "#ffd02e", null); shape(c, flamme(lang * 0.45, 0.05), "#fffbe0", null);
  rahmenRand(c, l, [...FLOSSEN, rumpf], 4.4, 2); for (const form of FLOSSEN) shape(c, form, ROT, INK, l);
  shape(c, rumpf, "#fff", null);
  inside(c, rumpf, () => { c.fillStyle = "#c5d3f5"; c.fillRect(-0.3, 0.07, 0.7, 0.2); shape(c, ell(0.47, 0, 0.27), ROT, null); });
  shape(c, rumpf, null, INK, l); shape(c, ell(-0.01, 0, 0.105), "#3fe3ff", INK, l); shape(c, ell(-0.04, -0.035, 0.034), "#fff", null);
}
const KUGEL = 0.29, kugel = ell(0, 0, KUGEL);
function saturn(c, l, z) {
  const reif = (b, col, von = 0, bis = TAU) => { c.beginPath(); c.ellipse(0, 0, KUGEL * 1.6, KUGEL * 0.5, 0, von, bis); strich(c, b, col); };
  c.rotate(-0.38 + 0.1 * Math.sin(z * 1.6)); reif(0.1 + l * 4.8, "#fff"); rahmenRand(c, l, [kugel], 4.4, 2);
  reif(0.1 + l * 2.4, INK); reif(0.1, GELB);
  shape(c, kugel, "#ff8126", null);
  inside(c, kugel, () => {
    c.beginPath(); for (const y of [-0.17, 0.2]) { c.moveTo(-0.34, y); c.quadraticCurveTo(0, y + 0.08, 0.34, y); }
    strich(c, 0.08, "#d9481c");
  });
  shape(c, kugel, null, INK, l);
  c.lineCap = "butt"; reif(0.1 + l * 2.4, INK, 0.02, Math.PI - 0.02); reif(0.1, GELB, -0.06, Math.PI + 0.06); c.lineCap = "round";
  shape(c, ell(-0.1, -0.17, 0.05), "#fff", null);
}

export default (ctx, f, x, y, r, t, lw, ebene) => {
  if (ebene !== "back") return; // alles zieht hinter Kopf und Haaren vorbei
  rahmenRaum(ctx, x, y, r, lw, l => {
    // hinter der Frisur oben links am schnellsten, unten am langsamsten
    const z = t ?? 1.3, lauf = z * 0.95 + 0.97, w = lauf + 0.6 * Math.cos(lauf + 0.5), vor = w + 1.06 + 0.07 * Math.sin(z * 2.3);
    const ballen = rauch(w);
    rahmenRand(ctx, l, [ell(0, 0, AUSSEN), ...ballen.map(kreis)], 4.4, 2); ring(ctx);
    stern(ctx, l, w - 3.95, 0.2, z); stern(ctx, l, w - 4.5, 0.23, z); ballenMalen(ctx, l, ballen);
    bei(ctx, ...rahmenPunkt(vor, bahn(vor) + 0.02), 0, 0.82, () => saturn(ctx, l / 0.82, z));
    bei(ctx, ...rahmenPunkt(w, bahn(w)), w + Math.PI / 2 + 0.07 * Math.sin(z * 3.1), 1.5, () => rakete(ctx, l / 1.5, z));
  }, 0.055);
};
