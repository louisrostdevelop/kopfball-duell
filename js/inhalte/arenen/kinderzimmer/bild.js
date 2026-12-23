// Kinderzimmer bei Nacht, vorläufig in einfachen Formen: Wand mit Mondfenster, Tunnel, Schienen, Rinne und Zug an den richtigen
// Stellen. Alle Bewegungen kommen aus o.z (mechanik.js): Rinne a, dir, warn; Zug s, dir, warn.
import { FT, G, GOAL_W, INK, TAU, W, box, ell, glow, lin, poly, shape } from "../../zeichnen.js";

// Maße wie in mechanik.js (UMRISS: Kontur der Ladung über dem Boden, halbe Wagenlänge 52, Abstand 118, Kurvenradius 132)
const KURVE = 132, ABSTAND = 118, KL = Math.PI * KURVE, FARBE = { lok: "#e2483d", wuerfel: "#f2b134", dreieck: "#3fae6b", bogen: "#4a8fd9" };
const UMRISS = { lok: [[-52, 92], [52, 92]], wuerfel: [[-52, 104], [52, 104]], dreieck: [[-52, 52], [0, 114], [52, 52]], bogen: [[-52, 54], [-32, 80], [0, 88], [32, 80], [52, 54]] };
const mass = () => (W - 2 * GOAL_W - 240) / (1520 - 2 * GOAL_W - 240);
const bodenY = tiefe => G - tiefe * (G - FT - 26), gross = tiefe => 1 - 0.22 * tiefe;   // hinten höher im Bild und kleiner

/** Lage des Wagens i: x, tiefe (0 vorn, 1 hinten), r Blickrichtung quer (-1 bis 1), da: nicht im Tunnel */
function wagen(o, i) {
  const L = o.lauf * mass(), vorn = L + KL, s = o.z.s - i * ABSTAND, d = o.z.dir;
  if (s <= 0 || s >= 4 * L + 2 * KL) return null;
  let x, r = 1;
  if (s < L) { x = -s; r = -1; }
  else if (s < vorn) { const w = (s - L) / KURVE; x = -L - KURVE * Math.sin(w); r = -Math.cos(w); }
  else if (s < vorn + 2 * L) x = s - vorn - L;
  else if (s < 2 * vorn + L) { const w = (s - vorn - 2 * L) / KURVE; x = L + KURVE * Math.sin(w); r = Math.cos(w); }
  else { x = 2 * vorn + 2 * L - s; r = -1; }
  return { x: W / 2 + d * x, tiefe: (1 - r) / 2, r: r * d };
}

function schienen(c, o) {
  const L = o.lauf * mass(), M = W / 2, y0 = bodenY(0) - 3, y1 = bodenY(1), h = (y0 - y1) / 2;
  c.strokeStyle = "rgba(233,190,130,.75)"; c.lineWidth = 5; c.beginPath();
  c.moveTo(M - L, y0); c.lineTo(M + L, y0); c.ellipse(M + L, y0 - h, KURVE, h, 0, Math.PI / 2, -Math.PI / 2, true); c.lineTo(M - L, y1); c.ellipse(M - L, y0 - h, KURVE, h, 0, -Math.PI / 2, -Math.PI * 1.5, true); c.stroke();
}
function zugBild(c, o) {
  schienen(c, o);
  const teile = o.ladung.map((k, i) => ({ k, ...wagen(o, i) })).filter(q => q.x !== undefined).sort((a, b) => b.tiefe - a.tiefe);
  for (const q of teile) {
    const g = gross(q.tiefe); c.save(); c.translate(q.x, bodenY(q.tiefe)); c.scale(g * (0.45 + 0.55 * Math.abs(q.r)), g);
    const P = UMRISS[q.k]; shape(c, poly([[-52, -16], ...P.map(([x, y]) => [x, -y]), [52, -16]]), FARBE[q.k], INK, 5);
    shape(c, box(-52, -26, 104, 16, 4), "#b9793f", INK, 4); for (const x of [-30, 30]) shape(c, ell(x, -11, 11, 11), "#ffe9b8", INK, 4);
    if (q.k === "lok") { const v = q.r < 0 ? -1 : 1; shape(c, box(v * 30 - 9, -118, 18, 28, 4), "#4b3b6b", INK, 4); shape(c, ell(v * 30, -62, 10, 12), "#fff", INK, 3); shape(c, ell(v * 33, -60, 4, 5), INK, null); }
    c.restore();
  }
  // Tunnel hinten in der Mitte: hier kommt der Zug heraus und verschwindet wieder; leuchtet, wenn der Zug gleich vorn ist
  shape(c, b => { b.moveTo(W / 2 - 84, bodenY(1) + 6); b.lineTo(W / 2 - 84, bodenY(1) - 50); b.arc(W / 2, bodenY(1) - 50, 84, Math.PI, 0); b.lineTo(W / 2 + 84, bodenY(1) + 6); b.closePath(); }, "#6f86d6", INK, 5);
  shape(c, b => { b.moveTo(W / 2 - 58, bodenY(1) + 6); b.lineTo(W / 2 - 58, bodenY(1) - 46); b.arc(W / 2, bodenY(1) - 46, 58, Math.PI, 0); b.lineTo(W / 2 + 58, bodenY(1) + 6); b.closePath(); }, "#241a4a", INK, 4);
  if (o.z.warn > 0) { const x = W / 2 - o.z.dir * (o.lauf * mass() + 60); shape(c, poly([[x - o.z.dir * 16, G - 66], [x + o.z.dir * 22, G - 44], [x - o.z.dir * 16, G - 22]]), "#ff5a3c", INK, 4); }
}
function rinneBild(c, o, q) {
  const z = o.z, h = o.w / 2; c.translate(q.x, q.y); c.rotate(z.a); c.globalAlpha = z.dir ? 1 : 0.55;   // offen (Anstoß): blass, der Ball fällt durch
  shape(c, box(-h, 0, o.w, 18, 6), "#e8a33d", z.dir ? "#fff" : INK, 5);
  if (z.warn > 0) { const n = z.dir ? -z.dir : z.sg; for (let k = -1; k <= 1; k++) if (z.warn * 3 > k * n + 1) shape(c, poly([[k * 50 - n * 9, 2], [k * 50 + n * 11, 9], [k * 50 - n * 9, 16]]), "#e2352c", null); }
  c.globalAlpha = 1;
}

export default kit => ({
  bg(b, R) {
    b.fillStyle = lin(b, R.y0, kit.FT, [[0, "#121b50"], [0.6, "#263c82"], [1, "#4a549c"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, kit.FT - R.y0);
    glow(b, W * 0.8, 160, 420, "255,170,90", 0.5); glow(b, W * 0.16, 90, 220, "160,205,255", 0.5);
    shape(b, ell(W * 0.16, 90, 78, 78), "#2f57a8", "#7a5cb0", 12); shape(b, ell(W * 0.16 + 16, 76, 26, 26), "#ffd977", null);
    b.strokeStyle = "#7a5cb0"; b.lineWidth = 8; b.beginPath(); b.moveTo(W * 0.16, 12); b.lineTo(W * 0.16, 168); b.moveTo(W * 0.16 - 78, 90); b.lineTo(W * 0.16 + 78, 90); b.stroke();
    kit.pitch(b, R, "#7d4b8e", "#744584", null); kit.fieldLines(b, "rgba(255,255,255,.6)", R); kit.front(b, R, "", "#3b1f52", "", true);
  },
  obs(c, o, q) {
    if (o.t === "kinderzimmer-rinne") { rinneBild(c, o, q); return true; }
    if (o.t === "kinderzimmer-zug") { zugBild(c, o); return true; }
    if (o.t !== "plat") return false;
    shape(c, box(q.x - o.w / 2, q.y, o.w, o.h, 8), "#d9574a", "#fff", 5); shape(c, b => b.arc(q.x, q.y + o.h / 2, 15, 0, TAU), "#ffe9b8", null);
    return true;
  },
});
