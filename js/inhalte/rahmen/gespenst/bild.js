// Gespenst: Es steht hinter dem Avatar, hält den Goldrahmen fest und spielt Guckguck, indem es sich wegduckt. Eine kleine Fledermaus lacht mit
import {
  bei, circ, clamp, ell, INK, inside, mix, rahmenFuell, rahmenPunkt, rahmenRaum, rahmenTeile, rahmenVerlauf, shape, smooth, strich, TAU,
} from "../../zeichnen.js";

const PI = Math.PI, TAKT = 4.4, INNEN = 0.98, AUSSEN = 1.17, LILA = "#a9a0f0", FALTE = "#8f84e0";
/** Punkt am Ring: Winkel in Grad ab oben, im Uhrzeigersinn */
const oben = (grad, R) => rahmenPunkt((grad - 90) * PI / 180, R);
/** Gesicht der Größe s: blick -1..1, lach: Augen zu, Mund offen */
function gesicht(c, s, blick, lach) {
  const oval = (x, y, a, b, farbe) => shape(c, ell(x * s, y * s, a * s, b * s), farbe, null);
  for (const d of [-1, 1]) {
    const x = d * 0.42 + blick * 0.1;
    oval(d * 0.75, 0.27, 0.17, 0.11, "rgba(255,90,145,.6)");
    if (lach) { c.beginPath(); c.arc(x * s, 0.08 * s, s * 0.2, PI, 0); strich(c, s * 0.14, INK); continue; }
    oval(x, 0, 0.25, 0.33, INK); oval(x + blick * 0.05 - 0.06, -0.12, 0.11, 0.13, "#fff");
  }
  c.beginPath(); c.arc(blick * 0.1 * s, 0.26 * s, (lach ? 0.25 : 0.18) * s, 0, PI); c.closePath(); rahmenFuell(c, "#8a2a62");
}
/** Tuch des großen Gespensts: oben der Kopf mit Mitte bei hoch, unten fünf runde Wellen, die im Wind wehen */
function tuch(c, t, hoch, lw) {
  const wehen = i => Math.sin(t * TAU / 2.2 - i * 0.9) * 2.5;
  const welle = i => 104 + i * 30.4 + wehen(i - 0.5); // Täler des Saums
  const form = k => {
    k.ellipse(0, hoch, 0.86, 0.72, 0, PI, TAU); k.bezierCurveTo(0.9, hoch + 0.45, 1.62, -0.6, ...oben(112, 1.53));
    for (let i = 0; i < 5; i++) { // außen gehen die Seiten senkrecht in den Saum über
      const links = i < 4 ? oben(welle(i + 1) - 1, 1.56) : oben(248, 1.53);
      k.bezierCurveTo(...(i ? oben(welle(i) + 1, 1.56) : oben(112, 1.53)), ...links, ...oben(welle(i + 1), i < 4 ? 1.22 : 1.4));
    }
    k.bezierCurveTo(-1.62, -0.6, -0.9, hoch + 0.45, -0.86, hoch); k.closePath();
  };
  rahmenTeile(c, lw, [[form, rahmenVerlauf(c, 0, -1.4, 0, 1.4, "#fff", "#fff", "#e4e0ff")]], 4);
  inside(c, form, () => { // Schatten an der Kante, oben weiß auslaufend, rechts unten am breitesten, dazu Falten zu den Tälern des Saums
    bei(c, -0.05, -0.06, 0, 1, () => shape(c, form, null, rahmenVerlauf(c, 0, -1.25, 0, 0.1, "#fff", "#d3cdff"), 0.34));
    bei(c, 0.045, 0.05, 0, 1, () => shape(c, form, null, rahmenVerlauf(c, -0.3, -1.2, 0.1, 0.2, "#fff", LILA), 0.18));
    c.beginPath();
    for (const i of [0, 1, 2, 3]) { const w = 134.25 + i * 30.5; c.moveTo(...oben(w, 1.05)); c.lineTo(...oben(w + wehen(i + 0.5), 1.25)); }
    strich(c, 0.055, FALTE);
  });
}
function goldring(c, lw) {
  const mitte = (INNEN + AUSSEN) / 2, breit = AUSSEN - INNEN, zug = (breite, farbe) => { circ(c, 0, 0, mitte); strich(c, breite, farbe); };
  zug(breit + lw * 1.9, INK); zug(breit, rahmenVerlauf(c, -1, -1, 1, 1, "#fff3a0", "#ffd137", "#f2a51d", "#c97608")); zug(breit * 0.34, "#b8640a");
  c.beginPath(); for (let k = 0; k < 16; k++) { const [x, y] = oben(k * 22.5, mitte); c.moveTo(x + 0.036, y); c.arc(x, y, 0.036, 0, TAU); }
  rahmenFuell(c, "#ffe98a");
}
/** Fäustling, die Finger zeigen nach unten und werden mit dreh gewendet */
const faust = c => {
  c.moveTo(-0.18, 0.08); c.bezierCurveTo(-0.23, -0.21, 0.23, -0.21, 0.18, 0.08);
  for (const o of [0.12, 0, -0.12]) c.arc(o, 0.09, 0.06, 0, PI);
  c.closePath();
};
function hand(c, x, y, dreh, lw) {
  bei(c, x, y, dreh, 1, () => {
    shape(c, faust, null, INK, lw * 1.9); shape(c, faust, rahmenVerlauf(c, 0, -0.1, 0, 0.2, "#fff", "#d5d0ff"), null);
    c.beginPath(); for (const o of [-0.06, 0.06]) { c.moveTo(o, 0.1); c.lineTo(o, 0.02); } strich(c, lw * 0.6, INK);
  });
}
/** Fledermaus: Flügel mit drei Bögen schlagen, zwei Reißzähne im Lächeln */
function fledermaus(c, x, y, lach, t, lwAussen) {
  const gr = 0.84, lw = lwAussen / gr, schlag = Math.sin(t * TAU / 0.8);
  const fluegel = d => k => {
    const p = (px, py) => [d * px, py - (px - 0.2) * 0.35 * schlag];
    k.moveTo(...p(0.16, -0.08)); k.quadraticCurveTo(...p(0.34, -0.34), ...p(0.62, -0.4)); k.quadraticCurveTo(...p(0.82, -0.2), ...p(0.8, 0.14));
    k.quadraticCurveTo(...p(0.66, 0.02), ...p(0.56, 0.18)); k.quadraticCurveTo(...p(0.43, 0.06), ...p(0.32, 0.22)); k.lineTo(...p(0.1, 0.16)); k.closePath();
  };
  const ohr = d => k => { k.moveTo(d * 0.06, -0.24); k.lineTo(d * 0.24, -0.5); k.lineTo(d * 0.29, -0.08); k.closePath(); };
  bei(c, x, y + schlag * 0.03, 0.08 * Math.sin(t * TAU / 2.2), gr, () => {
    rahmenTeile(c, lw, [[fluegel(-1), "#7a45e6"], [fluegel(1), "#7a45e6"], [ohr(-1), "#ff8fc6"], [ohr(1), "#ff8fc6"],
      [ell(0, 0, 0.31, 0.3), rahmenVerlauf(c, -0.2, -0.3, 0.2, 0.3, "#b88bff", "#8a4ff0")]], 4);
    bei(c, 0, -0.05, 0, 1, () => gesicht(c, 0.37, -0.4, lach));
    c.beginPath(); for (const d of [-0.055, 0.02]) { c.moveTo(d - 0.025, 0.05); c.lineTo(d + 0.025, 0.05); c.lineTo(d, 0.1); c.closePath(); } rahmenFuell(c, "#fff");
  });
}

export default (ctx, f, x, y, r, t, lwAussen, ebene) => rahmenRaum(ctx, x, y, r, lwAussen, lw => {
  // Takt 4,4 s: umschauen, hinter den Avatar ducken, Guckguck mit Lachen und Hüpfern
  const z = t ?? 1, u = z % TAKT, weg = smooth((u - 2.1) / 0.3) * (1 - smooth((u - 2.85) / 0.18)), lach = u > 2.5 && u < 4;
  const hops = u > 3.05 && u < 4 ? Math.abs(Math.sin((u - 3.05) / 0.95 * TAU)) : 0, hoch = mix(-1.36, -0.66, weg) - hops * 0.05;
  if (ebene === "back") {
    tuch(ctx, z, hoch, lw); bei(ctx, 0, hoch - 0.28, 0, 1, () => gesicht(ctx, 0.66, Math.sin(clamp(u / 2.1, 0, 1) * TAU), lach));
    circ(ctx, 0, 0, 1); rahmenFuell(ctx, "#6a5bc4"); goldring(ctx, lw); return;
  }
  for (const d of [-1, 1]) hand(ctx, ...oben(d * 104, 1.2), d * 1.75, lw);
  fledermaus(ctx, 1.1, 1.18 - hops * 0.09, lach, z, lw);
});
