// Liane: Ein Chamäleon klettert rechts außen an der gedrehten Liane hinauf, die neue Farbe wandert vom Kopf bis in den Ringelschwanz
import {
  bei, circ, farbRampe, INK, inside, mischeRgb, mix, rahmenFuell, rahmenPunkt, rahmenRand, rahmenRaum, schuhForm, shape, smooth, strich, TAU,
} from "../../zeichnen.js";

const PI = Math.PI, LIANE = 1.13, DICKE = 0.115, BLATTRAND = "#dcf56a", SCHATTEN = "rgba(10,40,60,.3)";
const HAUT = [[123, 224, 58], [255, 194, 31], [255, 106, 156], [47, 203, 230]], WEISS = [255, 255, 255];
// Das Chamäleon entsteht links in Bogen-Maßen und wird nach rechts gespiegelt: s entlang des Rings (0 = Nacken), h nach außen; der Kopf hebt sich von der Liane ab
const NACKEN = -2.8, RUECKEN_R = 1.19, ROLLE = -2.85, winkelBei = s => NACKEN + s / RUECKEN_R, amRing = (s, h) => rahmenPunkt(winkelBei(s), RUECKEN_R + h + 0.22 * smooth((s + 0.45) / 0.6));
const RUECKEN = [[-1.95, 0.13], [-1.6, 0.21], [-1.1, 0.27], [-0.6, 0.26], [-0.32, 0.22],
  [-0.2, 0.32], [-0.1, 0.46], [0.02, 0.5], [0.16, 0.41], [0.36, 0.31], [0.56, 0.25], [0.72, 0.15]];
const BAUCH = [[0.72, 0.04], [0.58, -0.06], [0.34, -0.1], [0.1, -0.07], [-0.12, 0.02], [-0.6, 0.03], [-1.1, 0.03], [-1.6, 0.02], [-1.95, 0.03]];
const linie = (c, breite, farbe, ...punkte) => { c.beginPath(); for (const p of punkte) c.lineTo(...p); strich(c, breite, farbe); };

// ---------- Liane, Blätter, Blüte ----------
/** Heller Stamm mit vier breiten Windungen auf dem freien Stück; unter dem Tier bleibt er schlicht, damit die Füße auffallen */
function liane(c, lw) {
  const ring = (R, breite, farbe) => { circ(c, 0, 0, R); strich(c, breite, farbe); };
  ring(LIANE, DICKE * 2 + lw * 1.9, INK); ring(LIANE, DICKE * 2, "#e09a50"); ring(LIANE - DICKE * 0.75, DICKE * 0.5, "#c47a3a");
  c.lineCap = "butt";
  for (const [breite, farbe] of [[0.17 + lw * 1.5, INK], [0.17, "#5fcb4a"]]) {
    c.beginPath();
    for (let k = 0; k < 4; k++) {
      const P = (w, h) => rahmenPunkt(k * 0.66 + 1.95 + w, LIANE + h);
      c.moveTo(...P(0, -DICKE)); c.bezierCurveTo(...P(0.03, 0), ...P(0.27, 0), ...P(0.3, DICKE));
    }
    strich(c, breite, farbe);
  }
  c.lineCap = "round";
}
/** Herzförmiges Blatt mit Stiel bei 0/0 und Spitze bei x = 1, je Seite eine Kerbe; die untere Hälfte ist dunkler */
const UNTEN = [[0.86, 0.1, 0.78, 0.32, 0.56, 0.42], [0.47, 0.27], [0.38, 0.47], [0.04, 0.54, -0.14, 0.26, 0.06, 0]], blattHaelfte = schuhForm([1.04, 0], ...UNTEN);
const blattForm = schuhForm([0.06, 0], [-0.14, -0.26, 0.04, -0.54, 0.38, -0.47], [0.47, -0.27], [0.56, -0.42], [0.78, -0.32, 0.86, -0.1, 1.04, 0], ...UNTEN);
/** Blätter auf der freien Seite als [Winkel, Abstand, Drehung, Länge] */
const BLAETTER = [[-1.72, 1.1, 0.1, 0.5], [-2.2, 1.1, 0, 0.6], [-2.72, 1.1, -0.05, 0.54], [3.1, 1.1, 0, 0.6], [2.4, 1.1, 0, 0.5]];
function blatt(c, [winkel, R, dreh, laenge], wind, lw) {
  bei(c, ...rahmenPunkt(winkel, R), winkel + dreh + wind, laenge, () => {
    rahmenRand(c, lw / laenge, [blattForm], 4, 1.9);
    shape(c, blattForm, BLATTRAND, null);
    bei(c, 0.09, 0, 0, 0.78, () => { shape(c, blattForm, "#22b568", null); shape(c, blattHaelfte, "#128a5a", null); });
    linie(c, 0.07, BLATTRAND, [0.1, 0], [0.78, 0]);
  });
}
function bluete(c, winkel, s, lw) {
  const [x, y] = rahmenPunkt(winkel, LIANE);
  const blaetter = [0, 1, 2, 3, 4].map(k => { const [dx, dy] = rahmenPunkt(k * TAU / 5 - 0.3, s * 0.62); return () => circ(c, x + dx, y + dy, s * 0.46); });
  rahmenRand(c, lw * 0.9, blaetter, 4, 1.9); for (const b of blaetter) { b(); rahmenFuell(c, "#ff5f9e"); }
  circ(c, x, y, s * 0.36); rahmenFuell(c, "#ffe266");
}

// ---------- Chamäleon ----------
/** Hautfarbe an der Stelle ort (0 Kopf, 1 Schwanz), um licht aufgehellt: alle 3 s wandert die nächste Farbe nach hinten */
function haut(t, ort, licht = 0) {
  const u = t / 3, i = Math.floor(u), neu = smooth(((u - i - 0.35) / 0.6 * 1.45 - ort) / 0.45);
  return mischeRgb(farbRampe([HAUT[i % 4], HAUT[(i + 1) % 4]], neu), WEISS, licht);
}
function hautVerlauf(c, t) {
  if (!c.createConicGradient) return haut(t, 0.3);
  const g = c.createConicGradient(NACKEN - 3.4, 0, 0);
  for (let i = 0; i <= 10; i++) g.addColorStop(i / 10 * 4.1 / TAU, haut(t, 1 - i / 10));
  return g;
}
/** Weiche geschlossene Form: Die Punkte ziehen die Kurve an, sie läuft durch die Mitten dazwischen */
function weich(punkte) {
  const mitte = i => [0, 1].map(k => (punkte.at(i)[k] + punkte.at(i - 1)[k]) / 2);
  return schuhForm(mitte(0), ...punkte.map((p, i) => [...p, ...mitte(i + 1 - punkte.length)]));
}
/** Ringelschwanz: läuft der Liane nach und rollt sich ein, drall dreht die Spitze; die Mittellinie trägt [s, h, halbe Breite] */
function schwanz(drall) {
  const mitte = [], rolle = 0.225;
  for (let u = 0; u < 1; u += 1 / 9) mitte.push([mix(-1.7, ROLLE, u), 0.09 - 0.13 * smooth(u), 0.115 - 0.05 * u]);
  for (let i = 0; i <= 26; i++) {
    const u = i / 26, [x, y] = rahmenPunkt(-PI / 2 - u * (TAU * 1.12 + drall), rolle * (1 - u * 0.66));
    mitte.push([ROLLE + x, rolle - 0.04 + y, 0.065 - u * 0.025]);
  }
  const seite = k => mitte.map(([s, h, breit], i) => {
    const a = mitte[Math.max(0, i - 1)], b = mitte[i + 1] ?? mitte[i], x = b[0] - a[0], y = b[1] - a[1], d = k * breit / Math.hypot(x, y);
    return amRing(s - y * d, h + x * d);
  });
  return schuhForm(...seite(1), ...seite(-1).reverse());
}
/** Bein: Hüfte wiegt mit dem Körper (hin), der Zangenfuß bleibt fest um die Liane gelegt */
function bein(c, s, knie, hin, farbe, lw) {
  for (const [mehr, col] of [[lw * 1.9, INK], [0, farbe]]) {
    linie(c, 0.13 + mehr, col, amRing(s - knie + hin, 0.17), amRing(s + knie * 0.6 + hin * 0.4, 0.1), amRing(s, 0));
    c.beginPath();
    for (const d of [-1, 1]) { c.moveTo(...amRing(s, 0)); c.quadraticCurveTo(...amRing(s + d * 0.15, -0.02), ...amRing(s + d * 0.12, -0.155)); }
    strich(c, 0.095 + mehr, col);
  }
}
/** Kegelauge der Größe 1, das ruckweise umherschaut und blinzelt */
function auge(c, t, lw) {
  const kreis = (x, y, r, farbe, kontur) => shape(c, k => k.arc(x, y, r, 0, TAU), farbe, kontur ? INK : null, kontur);
  kreis(0, 0, 1, haut(t, 0.08, 0.35), lw);
  if (t % 4.3 > 4.14) { c.beginPath(); c.arc(0, -0.1, 0.5, 0.1 * PI, 0.9 * PI); strich(c, lw, INK); return; }
  const u = t * 0.9 + 1.3, i = Math.floor(u), ziel = j => Math.sin(j * 2.4 + 1.3) * 2.6;
  const [x, y] = rahmenPunkt(mix(ziel(i), ziel(i + 1), smooth((u - i) * 5)), 0.24);
  kreis(0, 0, 0.7, "#fff", lw * 0.6); kreis(x, y, 0.44, INK); kreis(x - 0.13, y - 0.15, 0.17, "#fff");
}
/** Pfade: Schwanz, Rückenzacken, Körper mit Kopf */
function formen(t) {
  const atem = Math.sin(t * 2) * 0.012;
  const leib = weich([...RUECKEN.map(([s, h], i) => amRing(s, h + (i > 0 && i < 5 ? atem : 0))), ...BAUCH.map(p => amRing(...p))]);
  const kamm = [0, 1, 2, 3, 4, 5].map(i => k => k.arc(...amRing(-1.62 + i * 0.23, 0.225 + Math.sin((i + 0.7) / 6.4 * PI) * 0.05 + atem), 0.08, 0, TAU));
  return { rolle: schwanz(Math.sin(t * 1.6) * 0.45), kamm, leib };
}
function chamaeleon(c, { rolle, kamm, leib }, t, lw, wiege) {
  const farbe = hautVerlauf(c, t);
  const bogen = (von, bis, h, breite, col) => { c.beginPath(); c.arc(0, 0, RUECKEN_R + h, winkelBei(von), winkelBei(bis)); strich(c, breite, col); };
  rahmenRand(c, lw, [rolle, ...kamm, leib], 0, 1.9);
  circ(c, ...amRing(ROLLE, 0.185), 0.2); rahmenFuell(c, "#14533f"); shape(c, rolle, farbe, INK, lw * 1.5); shape(c, rolle, farbe, null);
  for (const k of kamm) { shape(c, k, farbe, null); rahmenFuell(c, SCHATTEN); }
  shape(c, leib, farbe, null);
  inside(c, leib, () => { bogen(-2, -0.2, 0.26, 0.15, SCHATTEN); bogen(-1.9, 0.7, -0.02, 0.13, "rgba(255,255,220,.55)"); });
  c.beginPath(); c.moveTo(...amRing(0.68, 0.08)); c.bezierCurveTo(...amRing(0.56, 0), ...amRing(0.3, -0.06), ...amRing(0.08, 0.05)); strich(c, lw, INK);
  circ(c, ...amRing(0.61, 0.15), lw * 0.45); rahmenFuell(c, INK);
  bei(c, ...amRing(0.26, 0.17), 0, 0.21, () => auge(c, t, lw / 0.21));
  for (const [s, knie] of [[-0.3, 0.06], [-1.42, -0.06]]) bei(c, 0, 0, -wiege, 1, () => bein(c, s, knie, wiege * RUECKEN_R, haut(t, -s * 0.5, 0.14), lw));
}

export default (ctx, f, x, y, r, t, lwAussen, ebene) => {
  if (ebene !== "back") return; // alles hinter dem Kopf: Haare, Kronen und Hüte bleiben frei
  rahmenRaum(ctx, x, y, r, lwAussen, lw => {
    const z = t ?? 1.5, wiege = Math.sin(z * 1.15) * 0.035, tier = formen(z);
    circ(ctx, 0, 0, LIANE + DICKE); strich(ctx, lw * 4, "#fff"); rahmenFuell(ctx, "#14533f");
    BLAETTER.forEach((b, i) => blatt(ctx, b, Math.sin(z * 1.5 + i * 1.7) * 0.06, lw));
    const gespiegelt = malen => bei(ctx, 0, 0, -wiege, -1, malen, 1);
    gespiegelt(() => rahmenRand(ctx, lw, [tier.rolle, ...tier.kamm, tier.leib], 4, 0));
    liane(ctx, lw); bluete(ctx, 2.72, 0.2 + 0.02 * Math.sin(z * 2.1), lw);
    gespiegelt(() => chamaeleon(ctx, tier, z, lw, wiege));
  });
};
