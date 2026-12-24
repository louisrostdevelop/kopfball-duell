// Wollknäuel: das Knäuel rollt, das Kätzchen darin bleibt aufrecht; der lose Faden am Rand wird im Flug zur Spur aus runden Schlaufen
import { INK, SPUR_DAUER, TAU, ballPupille, bei, blinzeln, clamp, ell, gedreht, inside, linienLagen, mix, shape, smooth, stroke, trefferFeder } from "../../zeichnen.js";

const TUERKIS = "#12b5cf", MITTEL = "#35cbdc", TIEF = "#1197b8", GLANZ = "#c2f6fa", KONTUR = "#0a2f52", FELL = "#fff0d6", FLECK = "#ff9a2e";
const NOPPEN = 13, KOPF = 0.77;
/** Drehung der Schlaufen in der Spur, rad je Sekunde */
const KREISEN = 80;

/** Fadenbündel: gewölbte Fäden von Rand zu Rand; orte = Abstand von der Mitte */
function buendel(c, rot, orte, w, farbe, glanz) {
  gedreht(c, 0, 0, rot, () => {
    for (const o of orte) {
      const bogen = () => { c.moveTo(-1.15, o * 0.6); c.bezierCurveTo(-0.4, o * 1.14, 0.4, o * 1.14, 1.15, o * 0.6); };
      linienLagen(c, bogen, [w + 0.07, KONTUR], [w, farbe], [w * 0.24, glanz]);
    }
  });
}
/** Gewellter Umriss des Knäuels, dreht mit */
function umriss(c, a) {
  const punkt = (i, d) => [Math.cos(i / NOPPEN * TAU + a) * d, Math.sin(i / NOPPEN * TAU + a) * d];
  c.moveTo(...punkt(0, 0.985));
  for (let i = 0; i < NOPPEN; i++) c.quadraticCurveTo(...punkt(i + 0.5, 1.08), ...punkt(i + 1, 0.985)); c.closePath();
}
function knaeuel(c, a) {
  c.lineCap = "butt"; c.fillStyle = KONTUR; c.fillRect(-1.2, -1.2, 2.4, 2.4);
  gedreht(c, 0, 0, a, () => inside(c, ell(0, 0, 0.96), () => {
    buendel(c, 1.45, [-0.92, -0.69, -0.46, -0.23, 0, 0.23, 0.46, 0.69, 0.92], 0.19, TIEF, "#45bfd6");
    buendel(c, -0.55, [-0.72, -0.5, 0.5, 0.72], 0.18, MITTEL, "#9beef2");
    buendel(c, 0.5, [-0.8, -0.58, 0.36, 0.58, 0.8], 0.18, TUERKIS, "#74e2ec");
  }));
  c.beginPath(); umriss(c, a); stroke(c, 0.13);
}

/** Zeichenraum des Kätzchens: kippt nur leicht mit und hüpft beim Treffer */
const imKopf = (c, s, fn) => gedreht(c, 0, 0, 0.13 * Math.sin(s.a), () => bei(c, 0, -0.1 - Math.abs(trefferFeder(s, 28, 6)) * 0.08, 0, KOPF, fn));
/** Ohren zucken abwechselnd; zwei schnelle Schläge */
const zucken = (s, sg) => {
  const u = (s.t + (sg > 0 ? 2.1 : 0.5)) % 3.2 / 0.45; return u < 1 ? Math.sin(u * TAU) ** 2 * (1 - u) * 0.75 : 0;
};
/** Ohr als eigener Teil eines größeren Pfads; z verkleinert zum Innenohr */
const ohr = (c, s, sg, z = 1) => bei(c, sg * 0.47, -0.55, sg * (0.36 + zucken(s, sg)), z, () => {
  c.moveTo(-0.31, 0); c.quadraticCurveTo(-0.2, -0.45, 0, -0.65); c.quadraticCurveTo(0.2, -0.45, 0.31, 0); c.closePath();
});
function katze(c, s) {
  const froh = s.hit < 0.35, zu = froh || blinzeln(s.t + 1.5, 2.7, 0.24) < 0.5, kopf = ell(0, -0.17, 0.76, 0.62);
  for (const sg of [-1, 1]) {
    shape(c, () => ohr(c, s, sg), sg > 0 ? FLECK : FELL, INK, 0.12);
    shape(c, () => ohr(c, s, sg, 0.52), "#ff9ccb", null);
  }
  shape(c, kopf, FELL, INK, 0.12);
  inside(c, kopf, () => shape(c, ell(0.5, -0.42, 0.44, 0.46, 0.3), FLECK, null));
  for (const sg of [-1, 1]) {
    const x = sg * 0.35, y = -0.2;
    shape(c, ell(sg * 0.55, 0.1, 0.11, 0.07), "#ff9fb8", null);
    if (zu) { c.beginPath(); c.moveTo(x - 0.17, y + 0.08); c.quadraticCurveTo(x, y + (froh ? -0.24 : 0.2), x + 0.17, y + 0.08); stroke(c, 0.1); continue; }
    shape(c, ell(x, y, 0.2, 0.24), "#fff", INK, 0.06); ballPupille(c, x - sg * 0.03, y + 0.02, 0.15);
  }
  if (froh) shape(c, () => { c.arc(0, 0.17, 0.15, 0, Math.PI); c.closePath(); }, "#e8304f", INK, 0.06);
  else { c.beginPath(); c.moveTo(-0.15, 0.17); c.quadraticCurveTo(-0.07, 0.27, 0, 0.17); c.quadraticCurveTo(0.07, 0.27, 0.15, 0.17); stroke(c, 0.06); }
  shape(c, ell(0, 0.08, 0.085, 0.06), "#ff4d7d", INK, 0.045);
}

/** Rand der Mulde, in der das Kätzchen sitzt */
const mulde = c => { c.moveTo(-0.95, -0.08); c.bezierCurveTo(-0.62, 0.4, 0.5, 0.52, 0.95, 0.14); };
/** Randfaden, der rechts vom Knäuel abspringt und lose auspendelt; im Flug übernimmt die Spur sein Ende */
function faden(c, s, aufkleber) {
  const lose = clamp(1.6 - Math.hypot(s.vx, s.vy) / 250, 0, 1), q = Math.sin(s.t * 3) * 0.03 + trefferFeder(s, 28, 6) * 0.1;
  const p = (x, y) => [mix(0.95, x, lose), mix(0.14, y, lose)];
  linienLagen(c, () => {
    if (aufkleber) c.moveTo(0.95, 0.14); else mulde(c);
    if (!lose) return;
    c.bezierCurveTo(...p(1.2, -0.06), ...p(1.42, 0.24), ...p(1.17 + q, 0.44));
    c.bezierCurveTo(...p(0.98 + q, 0.6), ...p(1 + q, 0.76), ...p(1.16 + q * 2, 0.7));
  }, ...(aufkleber ? [[0.45, "#fff"]] : [[0.23, KONTUR], [0.13, TUERKIS], [0.04, GLANZ]]));
}

/** Runde Schlaufen entlang der Flugbahn als [x, y, Stärke]; ihre Weite wächst mit dem Tempo (k), sonst knickt der Faden zwischen den Bögen */
const schlaufen = (pts, r, t) => pts.slice(1).flatMap((q, i) => {
  const p = pts[i], teile = clamp(Math.ceil((q.age - p.age) * 240), 1, 16);
  return Array.from({ length: teile }, (_, j) => {
    const m = j / teile, alter = mix(p.age, q.age, m), k = mix(p.k, q.k, m), u = alter / SPUR_DAUER;
    const w = (t - alter) * KREISEN, weit = r * (0.72 + 0.55 * k) * smooth(u * 9);
    return [mix(p.x, q.x, m) + Math.cos(w) * weit, mix(p.y, q.y, m) + Math.sin(w) * weit, clamp((1 - u) * 3, 0, 1) * k];
  });
});

export default {
  umfang: [-1.18, -1.18, 1.55, 1.18],
  shade: false,
  path(c, r, s) { bei(c, 0, 0, 0, r, () => { umriss(c, s.a); imKopf(c, s, () => { ohr(c, s, 1); ohr(c, s, -1); }); }); },
  under(c, r, s) { bei(c, 0, 0, 0, r, () => { c.lineCap = "round"; faden(c, s, true); }); },
  draw(c, r, s) {
    bei(c, 0, 0, 0, r, () => {
      knaeuel(c, s.a); c.lineJoin = c.lineCap = "round";
      inside(c, () => { mulde(c); c.lineTo(1.4, -1.6); c.lineTo(-1.4, -1.6); c.closePath(); }, () => imKopf(c, s, () => katze(c, s)));
    });
  },
  over(c, r, s) {
    bei(c, 0, 0, 0, r, () => {
      c.lineJoin = c.lineCap = "round"; faden(c, s, false);
      for (const sg of [-1, 1]) { // Pfoten halten sich am Randfaden fest
        shape(c, ell(sg * 0.4 + 0.01, 0.3 + sg * 0.035, 0.16, 0.13), sg > 0 ? FLECK : FELL, INK, 0.07);
      }
    });
  },
  trail(c, pts, r, t) {
    const P = schlaufen(pts, r, t), stueck = 8;
    const linie = (von, bis) => () => P.slice(Math.max(0, von), bis).forEach(([x, y]) => c.lineTo(x, y));
    c.lineJoin = c.lineCap = "round";
    // von hinten nach vorn in Stücken, damit sich der Faden an jeder Schlaufe sichtbar selbst überquert
    for (let i = Math.floor((P.length - 2) / stueck) * stueck; i >= 0; i -= stueck) {
      const dick = r * 0.3 * P[i][2]; if (dick < r * 0.03) continue;
      linienLagen(c, linie(i, i + stueck + 1), [dick * 1.5, KONTUR]);
      linienLagen(c, linie(i - 2, i + stueck + 3), [dick, "#35cbdc"], [dick * 0.35, "#d2fafc"]);
    }
  },
};
