// Hamsterkugel: durchsichtige Laufkugel, darin rennt ein Hamster mit seinem Kern; Treffer: er überschlägt sich und verliert Kerne
import { TAU, ballForm, ballPunkte, ballPupille, bei, blinzeln, circ, ell, gedreht, hash, mitDeckkraft, ovalPfad, smooth, strich, stroke, trefferFlug } from "../../zeichnen.js";

const FELL = "#ff9320", CREME = "#fff3d9", ROSA = "#ffb0a0", TREFFER = 0.5;
const purzelt = s => s.hit >= 0 && s.hit < TREFFER;
const seite = s => (s.vx < -20 ? -1 : 1);

/** Sonnenblumenkern der Größe z, Spitze nach oben; rand: Breite des weißen Aufkleber-Rands */
const kern = (c, x, y, z, rot, rand = 0) => bei(c, x, y, rot, z, () => {
  c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(0, -1);
  c.bezierCurveTo(0.45, -0.45, 0.74, 0.05, 0.56, 0.5); c.bezierCurveTo(0.4, 0.94, -0.4, 0.94, -0.56, 0.5);
  c.bezierCurveTo(-0.74, 0.05, -0.45, -0.45, 0, -1); c.closePath();
  if (rand) strich(c, rand, "#fff"); stroke(c, 0.3); c.fillStyle = "#fff0c4"; c.fill();
  c.beginPath(); for (const q of [-1, 1]) { c.moveTo(q * 0.08, -0.45); c.quadraticCurveTo(q * 0.3, 0, q * 0.22, 0.5); } strich(c, 0.17, "#5a4632");
});
function auge(c, x, s) {
  const wild = purzelt(s), z = wild ? 0.24 : 0.215;
  c.save(); ballForm(c, ell(x, -0.2, z, z * 1.12 * (wild ? 1 : Math.max(0.12, blinzeln(s.t, 2.9)))), "#fff", 0.05); c.clip();
  ballPupille(c, x + 0.03, -0.19, z * (wild ? 0.6 : 0.84)); c.restore();
}
/** Kopf halb von vorn, um (0, 0); wippe: Backen und Ohren schwingen dem Schritt nach */
function kopf(c, s, wippe) {
  for (const [x, rot] of [[-0.42, -0.5], [0.42, 0.5]]) {
    gedreht(c, x, -0.5, rot + 0.22 * wippe, () => { ballForm(c, ell(0, -0.1, 0.21, 0.22), FELL); ballForm(c, ell(0, -0.08, 0.11, 0.12), ROSA, 0); });
  }
  const b = 0.05 * wippe;   // Backen hängen durch: beide sinken und heben sich gemeinsam
  ballForm(c, () => {
    c.moveTo(0, -0.62); c.bezierCurveTo(0.36, -0.62, 0.54, -0.42, 0.55, -0.15);
    c.bezierCurveTo(0.86, -0.1 + b, 0.84, 0.42 + b, 0.44, 0.42 + b); c.quadraticCurveTo(0, 0.52, -0.44, 0.42 + b);
    c.bezierCurveTo(-0.84, 0.42 + b, -0.86, -0.1 + b, -0.55, -0.15); c.bezierCurveTo(-0.54, -0.42, -0.36, -0.62, 0, -0.62); c.closePath();
  }, FELL);
  c.save(); c.clip(); ballForm(c, ell(0.03, 0.27, 0.36, 0.24), CREME, 0); c.restore();
  ballForm(c, () => { for (const x of [-0.53, 0.57]) ovalPfad(c, x, 0.16 + b, 0.11, 0.085); }, "#ff6f5e", 0);
  auge(c, -0.25, s); auge(c, 0.29, s);
  if (purzelt(s)) ballForm(c, ell(0.03, 0.28, 0.12, 0.13), "#c8354a", 0.05);
  else { c.beginPath(); c.arc(-0.06, 0.18, 0.09, 0.1, Math.PI - 0.3); c.moveTo(0.21, 0.21); c.arc(0.12, 0.18, 0.09, 0.3, Math.PI - 0.1); stroke(c, 0.06); }
  ballForm(c, ell(0.03, 0.1, 0.09, 0.065), "#ff5f86", 0.04);
}
/** Läuft nach +x: großer Kopf vorn, darunter der Bauch mit Kern in den Pfoten; die Füße schwingen gegeneinander */
function hamster(c, s) {
  const wild = purzelt(s), lauf = wild ? 0.6 : s.t * 11 + s.a * seite(s);
  const huepf = wild ? 0 : 0.04 * Math.abs(Math.sin(lauf)), wippe = wild ? 0.6 : Math.sin(lauf * 2 - 1.2);
  ballForm(c, ell(-0.04, 0.42, 0.62, 0.42), FELL);
  for (const [x, phase] of [[-0.36, lauf], [0.36, lauf + Math.PI]]) {
    const schritt = Math.sin(phase), hoch = Math.max(0, Math.cos(phase));
    ballForm(c, ell(x + 0.13 * schritt, 0.76 - 0.14 * hoch, 0.17, 0.1, 0.4 * schritt - 0.5 * hoch), ROSA);
  }
  gedreht(c, 0.02, -0.03 - huepf, 0.06 + 0.05 * wippe, () => kopf(c, s, wippe));
  if (!wild) kern(c, 0.03, 0.62 - huepf, 0.21, 0.1 * wippe);
  for (const d of [-1, 1]) ballForm(c, ell(0.03 + d * (wild ? 0.62 : 0.16), 0.61 - huepf, 0.09, 0.075, d * 0.5), FELL, 0.045);
}

export default {
  glass: true, shade: false,
  draw(c, r, s) {
    c.save(); c.scale(r, r); c.lineJoin = c.lineCap = "round"; c.fillStyle = "#e9fbff"; c.fillRect(-1, -1, 2, 2);
    circ(c, 0, 0, 0.94); stroke(c, 0.2); strich(c, 0.13, "#08bfd6");
    c.save(); c.scale(seite(s), 1); if (purzelt(s)) c.rotate(TAU * smooth(s.hit / TREFFER)); hamster(c, s); c.restore();
    // Glanz auf dem Glas: Bogen oben links, kurzer Widerschein unten rechts
    c.beginPath(); c.arc(0, 0, 0.77, Math.PI * 1.08, Math.PI * 1.36); strich(c, 0.09, "rgba(255,255,255,.85)");
    c.beginPath(); c.arc(0, 0, 0.77, Math.PI * 0.12, Math.PI * 0.24); strich(c, 0.07, "rgba(255,255,255,.75)"); c.restore();
  },
  over(c, r, s) {
    trefferFlug(s, (u, weg, gr) => { for (const [w, z, weit] of [[-1.9, 0.3, 0.45], [-0.55, 0.23, 0.6], [2.75, 0.2, 0.5]]) {
      const d = r * (1.12 + weit * weg); kern(c, Math.cos(w) * d, Math.sin(w) * d + r * 0.25 * u * u, r * z * gr, w + u * 7, 0.62);
    } }, TREFFER);
  },
  trail(c, pts, r) {
    ballPunkte(pts, 4, (p, u) => {
      const n = p.id / 4, h = hash(n * 3.3), y = p.y + (h - 0.5) * r * 1.4 + u * u * r * 0.7;
      mitDeckkraft(c, p.k * (1 - u) * 4, () => kern(c, p.x, y, r * (0.42 + 0.14 * h) * (1 - 0.3 * u), n * 2.3 + u * 7, 0.62));
    });
  },
};
