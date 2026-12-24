import {
  INK, TAU, clamp, ell, gesichtFlaeche, gesichtForm, gesichtInnen, gesichtKoerper, gesichtLinie, gesichtPfad, gesichtRand, glow, huegel, mix, smooth, star,
} from "../../zeichnen.js";

const { cos, exp, max } = Math, L = 0.06, RAND = 0.21, GRUEN = "#4cc94a", LID = "#6fdc62", WANGE = "#ff8fa8", ZUNGE = "#ff6f8d", BODEN = 0.88;

// Nachfedern: 0 am Start, schießt über 1 hinaus und klingt langsam aus
const feder = (v, tempo, ruhe) => (v < 0 ? 0 : 1 - exp(-v * ruhe) * cos(v * TAU * tempo));
// 0 = zu, 1 = offen, darüber Schwung: erster Sprung, in der Mitte zucken die Augen blinzelnd zurück und springen noch einmal auf, am Ende schnappt alles zu
function schwung(u, tempo) {
  const zurueck = 1 - 0.6 * smooth((u - 0.44) / 0.05), zweiter = u > 0.51 ? mix(0.4, 1, feder((u - 0.51) * 2, tempo, 4)) : zurueck;
  return feder((u - 0.08) * 2, tempo, 4.5) * zweiter * (1 - smooth((u - 0.9) / 0.08));
}
// Kopf in einem Stück: zwei Augenhügel mit Mitte y, wird beim Staunen hoch und schmaler
const kopfPfad = (y, b) => gesichtPfad(p => {
  p.moveTo(-b, y + 0.34); p.bezierCurveTo(-b, y + 0.16, -0.52, y + 0.1, -0.5, y); p.bezierCurveTo(-0.47, y - 0.18, -0.12, y - 0.18, -0.1, y);
  p.quadraticCurveTo(0, y + 0.03, 0.1, y); p.bezierCurveTo(0.12, y - 0.18, 0.47, y - 0.18, 0.5, y); p.bezierCurveTo(0.52, y + 0.1, b, y + 0.16, b, y + 0.34);
  p.bezierCurveTo(b + 0.05, 0.7, b - 0.1, BODEN, b - 0.3, BODEN);
  p.lineTo(0.3 - b, BODEN); p.bezierCurveTo(0.1 - b, BODEN, -b - 0.05, 0.7, -b, y + 0.34); p.closePath();
});
// Feder zwischen Höhle und Auge: hinten der dunkle Schaft, davor schräge helle Windungen
function spirale(c, [x, y], [X, Y]) {
  const schaft = k => { k.moveTo(x, y); k.lineTo(X, Y); };
  gesichtLinie(c, schaft, 0.22); gesichtLinie(c, schaft, 0.12, "#b4560c");
  for (const u of [0.1, 0.42, 0.74]) {
    const mx = mix(x, X, u), my = mix(y, Y, u), windung = k => { k.moveTo(mx - 0.13, my + 0.01); k.quadraticCurveTo(mx, my + 0.05, mx + 0.13, my - 0.05); };
    gesichtLinie(c, windung, 0.155); gesichtLinie(c, windung, 0.075, "#ffc22e");
  }
}
function auge(c, x, y, s, lid) {
  const form = ell(x, y, s, s * 1.05);
  gesichtForm(c, form, "#fff", L, true);
  gesichtInnen(c, form, () => gesichtLinie(c, ell(x - s * 0.1, y - s * 0.12, s * 1.12, s * 1.16), s * 0.3, "#c3d2f0"));
  const q = s * 0.6; gesichtFlaeche(c, ell(x, y, q), INK);
  gesichtFlaeche(c, star(x - q * 0.2, y - q * 0.22, q * 0.28, q * 0.68, 4), "#fff"); gesichtFlaeche(c, ell(x + q * 0.45, y + q * 0.45, q * 0.18), "#fff");
  if (lid < 0.05) return;
  if (lid > 0.7) {
    gesichtFlaeche(c, form, LID);
    gesichtLinie(c, k => { k.moveTo(x - s * 0.7, y + s * 0.15); k.quadraticCurveTo(x, y + s * 0.6, x + s * 0.7, y + s * 0.15); }, L * 1.4);
    return;
  }
  gesichtInnen(c, form, () => gesichtForm(c, ell(x, y + s * (2.3 * lid - 3.1), s * 2.4, s * 2), LID, L));   // Lid fällt von oben zu
}

export default (c, r, t) => {
  const u = t === undefined ? 0.7 : t / 2 % 1, lid = huegel(u, 0.43, 0.55), schnalz = huegel(u, 0.52, 0.66);
  const [links, rechts] = [schwung(u, 1.9), schwung(u - 0.012, 2.4)];
  const auf = clamp(feder((u - 0.09) * 2, 1.2, 7), 0, 1.08) * (1 - smooth((u - 0.88) / 0.08));
  const offen = auf * (1 - 0.35 * lid + 0.1 * schnalz), y = mix(0.2, -0.1, offen), b = mix(0.64, 0.56, clamp(offen, 0, 1));
  const augen = [[-1, 0.37, 0.27, links], [1, 0.44, 0.25, rechts]].map(([s, hoch, gross, f]) => {
    const hx = s * 0.29, weit = f > 1 ? 1 + (f - 1) * 0.7 : f;   // oben ist wenig Platz, das Überschwingen wird gestaucht
    return { hoehle: [hx, y], x: hx + s * 0.06 * weit, y: y - 0.05 - hoch * weit, s: mix(0.17, gross, clamp(f, 0, 1)), f };
  });
  const kopf = kopfPfad(y, b);
  const mund = { x: mix(0.36, 0.27, clamp(offen, 0, 1)), y: max(0.012, 0.27 * offen) }, my = mix(0.58, 0.48, offen), loch = ell(0, my, mund.x, mund.y);
  c.save(); c.scale(r * 0.93, r * 0.93); c.translate(0, 0.04); c.lineJoin = c.lineCap = "round";
  glow(c, 0, 0.92, 0.95, "10,18,48", 0.5, 0.16);
  gesichtRand(c, [kopf, ...augen.map(a => ell(a.x, a.y, a.s, a.s * 1.05))], RAND, 0);
  for (const a of augen) gesichtLinie(c, k => { k.moveTo(...a.hoehle); k.lineTo(a.x, a.y); }, 0.25 + RAND * clamp(a.f, 0, 1), "#fff");

  gesichtKoerper(c, kopf, GRUEN, L, 0, 0.35, 0.72);
  gesichtInnen(c, kopf, () => gesichtFlaeche(c, ell(0, 0.86, 0.5, mix(0.3, 0.42, offen)), "#a5e65a"));   // helles Kinn
  for (const s of [-1, 1]) { gesichtFlaeche(c, ell(s * 0.06, y + 0.15, 0.024, 0.034), "#1d6b33"); gesichtFlaeche(c, ell(s * 0.43, y + 0.4, 0.075, 0.05), WANGE, 0.8); }
  gesichtForm(c, loch, "#3d1450", mix(0.03, L, clamp(offen, 0, 1)), true);
  if (offen > 0.3) {   // kurze Zunge hängt mittig über die Lippe und schnalzt beim zweiten Sprung
    const spitze = my + mund.y * 0.75 + 0.13 * offen + 0.07 * schnalz, zunge = gesichtPfad(p => {
      p.moveTo(-0.13, my + mund.y * 0.5); p.quadraticCurveTo(0, my + mund.y * 0.1, 0.13, my + mund.y * 0.5);
      p.lineTo(0.13, spitze - 0.1); p.bezierCurveTo(0.13, spitze + 0.035, -0.13, spitze + 0.035, -0.13, spitze - 0.1); p.closePath();
    });
    gesichtForm(c, zunge, ZUNGE, L * 0.85, true); gesichtLinie(c, k => { k.moveTo(0, my + mund.y * 0.55); k.lineTo(0, spitze - 0.1); }, 0.04, "#c93f6b");
  }
  for (const a of augen) {
    gesichtForm(c, ell(...a.hoehle, 0.17, 0.09), INK, 0.035); gesichtLinie(c, ell(...a.hoehle, 0.185, 0.1), 0.03, "#a5e65a");
    if (a.f > 0.2) spirale(c, a.hoehle, [a.x, a.y + a.s * 0.95]);
    auge(c, a.x, a.y, a.s, lid);
  }
  c.restore();
};
