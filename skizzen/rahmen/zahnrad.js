// Rahmen "Zahnrad": ein einziges großes Messingrad ist der Ring. Unten rechts treibt es ein türkises Ritzel mit Druckanzeige, oben sitzt die Dampfpfeife.
// Einheit = r, Mitte 0/0. Das große Rad ist um OBEN nach links oben versetzt (Achse um NEIG geneigt): es deckt die Haare, unten rechts bleibt Platz für das Ritzel.
import { INK, TAU, circ, shade } from "/js/ui/render/paint.js";

const PI = Math.PI, STILL = 2.82, TAKT = 4, MODUL = 0.0986, ZAHN = 0.056, N = 24, n = 6, R = N * MODUL / 2, RP = n * MODUL / 2, OBEN = 0.27, NEIG = 0.44, RITZEL = R - OBEN + RP;
const MESS = "#ffc933", KUPF = "#ff8a4a", TUERKIS = "#2fdcc8", DUNKEL = { [MESS]: "#e08a12", [KUPF]: "#b8442a", [TUERKIS]: "#128a88" };
const klemm = v => Math.min(1, Math.max(0, v)), weich = v => (v = klemm(v), v * v * (3 - 2 * v));
const fuell = (c, col) => { c.fillStyle = col; c.fill(); }, strich = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const metall = (c, y, r, col) => { const g = c.createLinearGradient(-r * 0.8, y - r * 0.8, r * 0.8, y + r * 0.8); g.addColorStop(0, shade(col, 0.5)); g.addColorStop(0.4, col); g.addColorStop(1, DUNKEL[col]); return g; };

/** Zahnkranz mit z Zähnen um 0/y, Drehung a (Mitte eines Zahns) */
function kranz(c, y, z, a) {
  const st = TAU / z, rt = z * MODUL / 2;
  for (let k = 0; k < z; k++) [[-ZAHN, -0.3], [ZAHN, -0.19], [ZAHN, 0.19], [-ZAHN, 0.3]].forEach(([q, d], i) => { const w = a + (k + d) * st, p = [Math.cos(w) * (rt + q), y + Math.sin(w) * (rt + q)]; k + i ? c.lineTo(...p) : c.moveTo(...p); });
  c.closePath();
}
const loch = c => { c.moveTo(0.83, 0); c.arc(0, 0, 0.83, 0, TAU, true); };

function grossrad(c, a, lw) {
  const pfad = () => { c.beginPath(); kranz(c, -OBEN, N, a); loch(c); };
  pfad(); strich(c, INK, lw * 1.9); pfad(); c.fillStyle = metall(c, -OBEN, R, MESS); c.fill("evenodd");
  // Löcher im Kranz wandern mit und zeigen die Drehung
  c.save(); c.beginPath(); c.rect(-2, -2, 4, 4); loch(c); c.clip("evenodd");
  for (let k = 0; k < 10; k++) { const w = a + k * TAU / 10; circ(c, Math.cos(w) * 0.99, Math.sin(w) * 0.99 - OBEN, 0.068); fuell(c, "#8a4210"); strich(c, INK, lw * 0.7); }
  c.restore();
  c.beginPath(); c.arc(0, -OBEN, 1.095, PI * 1.08, PI * 1.4); strich(c, "rgba(255,255,255,.85)", 0.035);
  // Kupferring, oben breit und unten schmal, damit die Zähne am Ritzel frei bleiben
  c.beginPath(); c.arc(0, -0.09, 0.965, 0, TAU); loch(c); strich(c, INK, lw * 1.8); c.fillStyle = metall(c, 0, 1, KUPF); c.fill("evenodd");
  c.beginPath(); c.arc(0, -0.06, 0.93, PI * 1.03, PI * 1.38); strich(c, "#ffe6cf", 0.045);
}
/** Ritzel mit Druckanzeige als Nabe; p = Druck 0..1 */
function ritzel(c, a, p, t, lw) {
  const y = RITZEL, kreis = (q, col) => { circ(c, 0, y, q); fuell(c, col); }, w = v => PI * (0.85 + v * 1.3) + NEIG;
  c.beginPath(); kranz(c, y, n, a); strich(c, INK, lw * 1.9); fuell(c, metall(c, y, RP, TUERKIS));
  kreis(0.205, "#fffaf0"); strich(c, INK, lw); c.lineCap = "butt"; c.beginPath(); c.arc(0, y, 0.145, w(0.62), w(1.05)); strich(c, "#ff4056", 0.08); c.lineCap = "round";
  const z = w(p + (p > 0.8 ? Math.sin(t * 26) * 0.03 : 0)), x = Math.cos(z), q = Math.sin(z); c.beginPath(); c.moveTo(-x * 0.04, y - q * 0.04); c.lineTo(x * 0.13, y + q * 0.13); strich(c, INK, 0.055); kreis(0.05, INK);
}
/** Dampfpfeife: Becher, Spalt mit Stange, Glocke mit hellem Band und Knauf; auf = 0..1 hebt die Glocke */
function pfeife(c, auf, lw) {
  const h = -0.03 - auf * 0.1, teile = [
    [MESS, () => c.roundRect(-0.045, -1.2 + h, 0.09, 0.25 - h, 0.02)],
    [KUPF, () => { c.moveTo(-0.2, -1.07); c.lineTo(0.2, -1.07); c.lineTo(0.15, -0.95); c.lineTo(0.08, -0.93); c.lineTo(0.08, -0.85); c.lineTo(-0.08, -0.85); c.lineTo(-0.08, -0.93); c.lineTo(-0.15, -0.95); }],
    [MESS, () => c.arc(0, -1.44 + h, 0.06, 0, TAU)],
    [TUERKIS, () => c.roundRect(-0.165, -1.4 + h, 0.33, 0.3, [0.1, 0.1, 0.02, 0.02])],
    [MESS, () => c.roundRect(-0.195, -1.18 + h, 0.39, 0.09, 0.03)]];
  const pfad = f => { c.beginPath(); f(); c.closePath(); };
  teile.forEach(([, f]) => { pfad(f); strich(c, "#fff", lw * 4); }); teile.forEach(([col, f]) => { pfad(f); strich(c, INK, lw * 1.9); fuell(c, metall(c, -1.2, 0.3, col)); });
  c.beginPath(); c.moveTo(-0.09, -1.24 + h); c.lineTo(-0.09, -1.31 + h); strich(c, "rgba(255,255,255,.9)", 0.045);
}
/** Dampfstoß aus dem Spalt: zwei schmale Strahlen steigen auf und quellen zu Wolken; k 0..1, hinten reißt der Strahl ab */
const WOLKE = [[-0.12, 0.01, 0.12], [0.09, 0.06, 0.12], [-0.03, -0.08, 0.14], [0.11, -0.05, 0.11]];
function dampf(c, k, lw) {
  if (k <= 0 || k >= 1) return; const vorn = 1 - (1 - klemm(k / 0.2)) ** 3, hinten = weich((k - 0.45) / 0.3), rest = 1 - weich((k - 0.6) / 0.4), b = [];
  const ort = (s, q) => [s * (0.15 + 0.44 * q), -1.09 - 0.25 * q ** 1.6];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) { const q = hinten + (vorn - hinten) * i / 8; b.push([...ort(s, q), (0.025 + 0.06 * q) * (0.3 + rest * 0.7)]); }
    const [x, y] = ort(s, vorn); WOLKE.forEach(([dx, dy, m], i) => b.push([x + s * dx * vorn * rest, y + dy * vorn * rest - (1 - rest) * 0.05, m * vorn * rest * (1 + Math.sin(k * 26 + i * 1.7) * 0.12)]));
  }
  [["#fff", lw * 2], [INK, lw * 0.95], ["#eef6ff", 0]].forEach(([col, d]) => { c.beginPath(); b.forEach(([x, y, m]) => { const q = m + d * klemm(m * 20); c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); }); fuell(c, col); });
}
/** Druck 0..1: steigt langsam, fällt mit dem Dampfstoß */
const druckBei = u => (u < 0.62 ? 0.05 + weich(u / 0.62) * 0.93 : 0.98 - weich((u - 0.64) / 0.2) * 0.93);

const maschine = {
  idee: "Ein großes Zahnrad dreht sich um den Kopf und treibt ein Ritzel, bis die Dampfpfeife hüpft und Dampf ablässt",
  draw(ctx, f, x, y, r, t, lw0, layer) {
    if (layer === "back") return;
    const c = ctx, tt = t ?? STILL, u = (tt % TAKT) / TAKT, k = (u - 0.64) / 0.32, lw = lw0 / r, a = tt * 0.45, b = -PI / 2 + PI / n - (a - PI / 2) * N / n;
    const auf = k > 0 ? weich(k / 0.07) * (1 - weich((k - 0.55) / 0.2)) * (0.85 + Math.sin(k * 40) * 0.15) : 0;
    c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round";
    // weißer Rand nur aussen, das Gesicht bleibt frei; als glatte Scheibe deckt er Haarspitzen in den Zahnlücken
    c.save(); c.rotate(-NEIG); c.save(); c.beginPath(); c.rect(-2, -2, 4, 4); loch(c); c.clip("evenodd"); circ(c, 0, -OBEN, 1.32); fuell(c, "#fff"); c.beginPath(); kranz(c, RITZEL, n, b); strich(c, "#fff", lw * 4); c.restore();
    grossrad(c, a, lw); ritzel(c, b, druckBei(u), tt, lw); c.restore(); dampf(c, k, lw); pfeife(c, auf, lw);
    c.restore();
  },
};

export const varianten = [maschine];
