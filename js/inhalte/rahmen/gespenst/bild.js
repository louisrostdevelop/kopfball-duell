// Gespenst: Es hält den Goldrahmen vor dem Bauch, legt das Kinn darauf und spielt Guckguck, ein kleines rosa Gespenst lacht mit
import {
  bei, circ, clamp, ell, INK, inside, mix, rahmenAussen, rahmenFuell, rahmenPunkt, rahmenRaum, rahmenTeile, rahmenVerlauf, shape, smooth, strich, TAU,
} from "../../zeichnen.js";

const PI = Math.PI, TAKT = 4.4, INNEN = 0.92, AUSSEN = 1.07, LILA = "#a9a0f0", FALTE = "#8f84e0";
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
/** Tuch des großen Gespensts: oben Kuppel, unten fünf runde Wellen, die im Wind wehen */
function tuch(c, t, lw) {
  const wehen = i => Math.sin(t * TAU / 2.2 - i * 0.9) * 2.5;
  const welle = i => 104 + i * 30.4 + wehen(i - 0.5); // Täler des Saums
  const form = k => {
    k.ellipse(0, 0, 1.43, 1.47, 0, PI * 0.98, PI * 2.02);
    for (let i = 0; i < 5; i++) { // außen gehen die Seiten senkrecht in den Saum über
      const links = i < 4 ? oben(welle(i + 1) - 1, 1.56) : oben(248, 1.53);
      k.bezierCurveTo(...(i ? oben(welle(i) + 1, 1.56) : oben(112, 1.53)), ...links, ...oben(welle(i + 1), i < 4 ? 1.22 : 1.4));
    }
    k.closePath();
  };
  rahmenTeile(c, lw, [[form, rahmenVerlauf(c, 0, -1.4, 0, 1.4, "#fff", "#fff", "#e4e0ff")]], 4);
  inside(c, form, () => { // Schatten an der Kante, oben weiß auslaufend, rechts unten am breitesten, dazu Falten vom Ring zu den Tälern des Saums
    bei(c, -0.05, -0.06, 0, 1, () => shape(c, form, null, rahmenVerlauf(c, 0, -1.25, 0, 0.1, "#fff", "#d3cdff"), 0.34));
    bei(c, 0.045, 0.05, 0, 1, () => shape(c, form, null, rahmenVerlauf(c, -0.3, -1.2, 0.1, 0.2, "#fff", LILA), 0.18));
    c.beginPath();
    for (const i of [0, 1, 2, 3]) { const w = 134.25 + i * 30.5; c.moveTo(...oben(w, 1.05)); c.lineTo(...oben(w + wehen(i + 0.5), 1.22)); }
    for (const d of [-1, 1]) { c.moveTo(...oben(d * 82, 1.05)); c.quadraticCurveTo(...oben(d * 92, 1.2), ...oben(d * 108, 1.24)); }
    strich(c, 0.055, FALTE);
  });
}
function goldring(c, lw) {
  const mitte = (INNEN + AUSSEN) / 2, breit = AUSSEN - INNEN, zug = (breite, farbe) => { circ(c, 0, 0, mitte); strich(c, breite, farbe); };
  zug(breit + lw * 1.9, INK); zug(breit, rahmenVerlauf(c, -1, -1, 1, 1, "#fff3a0", "#ffd137", "#f2a51d", "#c97608")); zug(breit * 0.34, "#b8640a");
  c.beginPath(); for (let k = 0; k < 16; k++) { const [x, y] = oben(k * 22.5, mitte); c.moveTo(x + 0.036, y); c.arc(x, y, 0.036, 0, TAU); }
  rahmenFuell(c, "#ffe98a");
}
/** Kinn vor dem Ring: Die Kante liegt auf der Leiste und läuft in das Tuch aus */
function kinn(c, lw) {
  c.beginPath(); c.moveTo(-0.67, -1.06); c.bezierCurveTo(-0.5, -0.68, 0.5, -0.68, 0.67, -1.06); strich(c, lw * 1.9, INK);
  c.bezierCurveTo(0.5, -1.36, -0.5, -1.36, -0.67, -1.06); rahmenFuell(c, rahmenVerlauf(c, 0, -0.95, 0, -0.77, "#fff", "#d5d0ff"));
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
function kleines(c, x, y, dreh, lach, t, lwAussen) {
  const weht = Math.sin(t * TAU / 1.1) * 0.03, gr = 1.18, lw = lwAussen / gr;
  const form = k => {
    k.ellipse(0, -0.02, 0.3, 0.31, 0, PI, TAU); k.lineTo(0.31, 0.22);
    for (const ende of [0.11 + weht, -0.1 + weht, -0.31]) k.quadraticCurveTo(ende + 0.12 + weht, 0.42, ende, 0.22);
    k.closePath();
  };
  bei(c, x, y, dreh, gr, () => {
    rahmenTeile(c, lw, [[form, rahmenVerlauf(c, -0.2, -0.3, 0.2, 0.3, "#ffb9e2", "#ff6fbd")]], 4);
    c.beginPath(); c.arc(-0.02, -0.04, 0.23, PI * 1.08, PI * 1.35); strich(c, 0.045, "rgba(255,255,255,.85)");
    inside(c, form, () => { c.translate(-0.02, -0.04); gesicht(c, 0.36, -0.5, lach); });
  });
}

export default (ctx, f, x, y, r, t, lwAussen, ebene) => rahmenRaum(ctx, x, y, r, lwAussen, lw => {
  if (ebene === "back") { circ(ctx, 0, 0, 0.98); rahmenFuell(ctx, "#6a5bc4"); return; }
  // Takt 4,4 s: umschauen, Hände vor die Augen, Guckguck mit Lachen, Hände zurück an den Rahmen
  const z = t ?? 1, u = z % TAKT, zu = smooth((u - 2.2) / 0.3) * (1 - smooth((u - 3.05) / 0.22)), lach = u > 2.6 && u < 4;
  const blick = Math.sin(clamp(u / 2.2, 0, 1) * TAU), hops = u > 3.1 && u < 4 ? Math.abs(Math.sin((u - 3.1) / 0.9 * TAU)) : 0;
  rahmenAussen(ctx, ell(0, 0, 1), () => tuch(ctx, z, lw));
  goldring(ctx, lw); kinn(ctx, lw); bei(ctx, 0, -1.17 - hops * 0.03, 0, 1, () => gesicht(ctx, 0.62, blick, lach));
  for (const d of [-1, 1]) {
    const [hx, hy] = oben(d * 64, 1.08);
    hand(ctx, mix(hx, d * 0.27, zu), mix(hy, -1.13, zu) - Math.sin(zu * PI) * 0.06, mix(d * 1.1, PI + d * 0.3, zu), lw);
  }
  kleines(ctx, 0.83, 0.86 - hops * 0.09, 0.12 + Math.sin(z * TAU / 2.2) * 0.07, lach, z, lw);
});
