// Verbeugung: Vorhang auf, Scheinwerfer, tiefe Verbeugung, Rosen fliegen, eine landet im Haar
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.07, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); };
const auf = u => { u = cl(u); const q = u - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** weich zwischen Stützpunkten [zeit, wert] */
const bahn = (k, ps) => {
  const i = ps.findIndex(q => k < q[0]); if (i < 0) return ps[ps.length - 1][1]; if (!i) return ps[0][1];
  const [a, x] = ps[i - 1], [b, y] = ps[i]; return x + (y - x) * glatt((k - a) / (b - a));
};
/** Buckel 0..1..0 zwischen a und b */
const puls = (k, a, b) => Math.sin(cl((k - a) / (b - a)) * Math.PI);
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW) {
  c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#fff"; c.lineWidth = lw * 3.2; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
/** Einheit r, Ursprung am Boden unter dem Kopf, y nach oben negativ */
const boden = (c, p, r, fn) => { c.save(); c.translate(p.x, p.y + r); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(c); c.restore(); };
/** front wird mit dx/dy verschoben: hier zurück auf den Boden */
const fest = (c, a, p, r, fn) => { c.save(); c.translate(-a.dx, -a.dy); boden(c, p, r, fn); c.restore(); };
/** Kopfmitte soll bei X / M über dem Boden liegen (Einheit r), auch gedreht und verkleinert */
const lage = (r, X, M, rot, s) => ({ dx: r * (X - s * Math.sin(rot)), dy: r * (-M + s * Math.cos(rot)), rot });
const ROT = "#e8283f", TIEF = "#a3122f", HELL = "#ff6a6f", GOLD = "#ffc93a", ROSE = ["#f2264b", "#ff6f86"], PINK = ["#ff6fae", "#ffb3d4"], GELB = ["#ffb81f", "#ffe066"];
/** Bühne klappt wie im Klappbuch aus dem Boden hoch, am Ende wieder hinein */
const buehne = (c, k) => { const s = Math.max(0.001, k < 1 ? auf(k / 0.3) : 1 - glatt((k - 1.98) / 0.2)); c.scale(0.75 + 0.25 * Math.min(1, s), s); c.globalAlpha = cl(s * 8); };
const rest = k => cl((2.18 - k) * 7);
const stern = (x, y, s) => q => { for (let i = 0; i < 10; i++) { const w = i * TAU / 10, h = i % 2 ? s * 0.5 : s; q[i ? "lineTo" : "moveTo"](x + Math.sin(w) * h, y - Math.cos(w) * h); } q.closePath(); };
/** Vorhangbahn auf Seite s von außen bis inn; raff = Kordel schnürt ein, sw = Schwung am Saum */
const YT = -2.12, YK = -0.86, YB = -0.1;
function tuch(c, s, inn, raff, sw) {
  const w = 1.46 - inn, X = (u, q) => s * (1.46 - w * u * (1 - raff * q)), F = 3;
  const ab = u => { const t = X(u, 0), m = X(u, 0.62), b = X(u, 0.05) + sw * u; c.lineTo(t, YT); c.bezierCurveTo(t, YT + 0.7, m, YK - 0.3, m, YK); c.bezierCurveTo(m, YK + 0.22, b, YK + 0.3, b, YB); };
  const hoch = u => { const t = X(u, 0), m = X(u, 0.62), b = X(u, 0.05) + sw * u; c.lineTo(b, YB); c.bezierCurveTo(b, YK + 0.3, m, YK + 0.22, m, YK); c.bezierCurveTo(m, YK - 0.3, t, YT + 0.7, t, YT); };
  const saum = () => { for (let i = 1; i <= F; i++) c.quadraticCurveTo(X((i - 0.5) / F, 0.05) + sw, YB + 0.1, X(i / F, 0.05) + sw * i / F, YB); };
  const form = () => { c.moveTo(X(0, 0), YT); ab(0); saum(); hoch(1); c.closePath(); };
  kleb(c, [[form, ROT]]); c.save(); c.beginPath(); form(); c.clip();
  for (let i = 0; i < F; i++) for (const [a, b, f] of [[0.62, 1, TIEF], [0.16, 0.36, HELL]]) { c.beginPath(); ab((i + a) / F); hoch((i + b) / F); c.closePath(); c.fillStyle = f; c.fill(); }
  c.strokeStyle = GOLD; c.lineWidth = 0.11; c.beginPath(); c.moveTo(s * 1.5, YB - 0.13); c.lineTo(X(1, 0) + sw, YB - 0.13); c.stroke();
  c.restore(); c.beginPath(); form(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
  if (raff < 0.3) return; // Kordel mit Quaste, hängt innen herunter
  const a = X(-0.05, 0.62), b = X(1.02, 0.62), pend = sw * 1.5;
  for (const [l, f] of [[0.17, INK], [0.09, GOLD]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(a, YK - 0.05); c.quadraticCurveTo((a + b) / 2, YK + 0.09, b, YK); c.stroke(); }
  kleb(c, [[q => { q.moveTo(b - 0.045, YK + 0.06); q.lineTo(b + 0.045, YK + 0.06); q.lineTo(b + 0.1 + pend, YK + 0.33); q.lineTo(b - 0.1 + pend, YK + 0.33); q.closePath(); }, GOLD], [q => q.arc(b, YK + 0.02, 0.075, 0, TAU), "#ffe48a"]], 0.045);
}
/** Geschwungener Giebel mit Bogenkante und Stern */
function giebel(c, k) {
  const N = 5, b = 3.1 / N, bogen = (q, y, t) => { for (let i = N; i > 0; i--) { const x = -1.55 + i * b; q.quadraticCurveTo(x - b / 2, y + t, x - b, y); } };
  const form = q => { q.moveTo(-1.55, -1.98); q.lineTo(-1.6, -2.2); q.bezierCurveTo(-1.0, -2.16, -0.72, -2.34, -0.52, -2.5); q.bezierCurveTo(-0.3, -2.7, 0.3, -2.7, 0.52, -2.5); q.bezierCurveTo(0.72, -2.34, 1.0, -2.16, 1.6, -2.2); q.lineTo(1.55, -1.98); bogen(q, -1.98, 0.36); q.closePath(); };
  kleb(c, [[form, ROT]]); c.save(); c.beginPath(); form(c); c.clip(); c.strokeStyle = GOLD; c.lineWidth = 0.17; c.beginPath(); c.moveTo(1.55, -1.98); bogen(c, -1.98, 0.36); c.stroke();
  c.strokeStyle = HELL; c.lineWidth = 0.06; c.beginPath(); c.moveTo(-1.5, -2.12); c.bezierCurveTo(-0.96, -2.08, -0.66, -2.27, -0.45, -2.45); c.stroke(); c.restore();
  c.beginPath(); form(c); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); kleb(c, [[stern(0, -2.4, 0.28 + 0.02 * Math.sin(k * 6)), GOLD]], 0.06); c.fillStyle = "#fff3bd"; circ(c, -0.05, -2.45, 0.055); c.fill();
}
function rueckwand(c, d, licht) {
  c.save(); kleb(c, [[q => q.rect(-1.42, -2.1, 2.84, 2.1), "#ffa869"]]); c.beginPath(); c.rect(-1.4, -2.1, 2.8, 2.1); c.clip();
  c.fillStyle = "#ffbd80"; for (let i = -2; i < 3; i++) c.fillRect(i * 0.56 - 0.14, -2.1, 0.28, 1.8); c.fillStyle = "#c9703a"; c.fillRect(-1.42, -0.36, 2.84, 0.4); c.fillStyle = INK; c.fillRect(-1.42, -0.39, 2.84, 0.055);
  if (licht > 0) { // Kegel mit sauberer Kante, heller Bodenfleck
    c.globalAlpha *= licht; const x = -0.08 * d; c.fillStyle = "#ffe766"; c.beginPath(); c.moveTo(-d * 0.75 - 0.16, -2.12); c.lineTo(-d * 0.75 + 0.16, -2.12); c.lineTo(x + 1.02, -0.24); c.lineTo(x - 1.02, -0.24); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(x, -0.24, 1.02, 0.12, 0, 0, TAU); c.fill(); c.fillStyle = "#fffbd2"; c.beginPath(); c.ellipse(x, -0.24, 0.8, 0.08, 0, 0, TAU); c.fill(); circ(c, x, -1.05, 0.98); c.globalAlpha *= 0.6; c.fill();
  } c.restore();
}
/** Bühnenkante mit goldenen Lampen, gehen von links nach rechts an */
function rampe(c, k) {
  kleb(c, [[q => q.roundRect(-1.54, -0.13, 3.08, 0.23, 0.08), "#8f2f6b"]]); const an = cl((k - 0.45) * 3) * 7;
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-1.28 + i * 0.512, -0.07, 0.13, Math.PI, 0); c.closePath(); c.fillStyle = an > i + 1 ? "#fff2a0" : "#c98a3a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.05; c.stroke(); }
}
/** Rose mit Stiel, Blüte im Ursprung: fünf Blätter außen, heller Kern mit Wirbel */
function rose(c, s, w, f, hell) {
  if (s < 0.02) return; c.save(); c.rotate(w); c.scale(s, s);
  for (const [l, g] of [[1.0, "#fff"], [0.7, INK], [0.34, "#35b54a"]]) { c.strokeStyle = g; c.lineWidth = l; c.beginPath(); c.moveTo(0, 0.5); c.quadraticCurveTo(0.5, 1.7, 0, 2.9); c.stroke(); }
  kleb(c, [[q => { q.moveTo(0.2, 2.15); q.quadraticCurveTo(0.45, 1.2, 1.45, 1.3); q.quadraticCurveTo(1.3, 2.3, 0.2, 2.15); }, "#4fd05e"]], 0.22);
  const blatt = q => { for (let i = 0; i < 5; i++) { const v = i / 5 * TAU - 0.3, x = Math.cos(v) * 0.56, y = Math.sin(v) * 0.56; q.moveTo(x + 0.58, y); q.arc(x, y, 0.58, 0, TAU); } };
  c.beginPath(); blatt(c); for (const [l, g] of [[0.9, "#fff"], [0.48, INK]]) { c.strokeStyle = g; c.lineWidth = l; c.stroke(); } c.fillStyle = f; c.fill();
  circ(c, 0, 0, 0.62); c.fillStyle = hell; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.17; c.beginPath(); c.arc(0, 0, 0.62, 0.5, 5.2); c.stroke(); c.beginPath(); c.arc(0.06, 0.02, 0.27, -2.2, 2.2); c.stroke(); c.restore();
}
/** Rose fliegt im hohen Bogen von x0/y0 nach x1/y1 (t0 bis t0 + 0.5), hüpft einmal und bleibt liegen */
function wurf(c, k, t0, x0, y0, x1, y1, h, w1, [f, hell], dreh) {
  const v = cl((k - t0) / 0.5); if (v <= 0) return;
  c.save(); c.translate(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - 4 * h * v * (1 - v) - 0.12 * puls(k, t0 + 0.5, t0 + 0.72)); rose(c, 0.215 * cl(v * 6) * rest(k), w1 - (1 - v) * dreh, f, hell); c.restore();
}
export const varianten = [{
  idee: "Vorhang auf, Scheinwerfer an, tiefe Verbeugung, Rosen",
  fx(c0, p, r, k) {
    const d = p.dir, offen = bahn(k, [[0.34, 0], [0.68, 1]]), vorn = k < 0.7, licht = cl((k - 0.5) * 5) * cl((2.02 - k) * 8), TR = 1.84;
    const s = bahn(k, [[0, 1], [0.24, 0.55], [0.6, 0.55], [0.82, 0.73], [2.0, 0.73], [2.19, 1]]), bow = bahn(k, [[0.88, 0], [0.99, -0.16], [1.2, 1], [1.42, 1], [1.6, -0.1], [1.72, 0]]), tief = Math.max(0, bow);
    const da = bahn(k, [[0.1, 0], [0.8, 1], [2.0, 1], [2.19, 0]]), hops = puls(k, 0.66, 0.86) * 0.12 + puls(k, 1.5, 1.74) * 0.2, sy = 1 - 0.2 * tief + 0.1 * puls(k, 1.46, 1.66) - 0.08 * puls(k, 1.72, 1.86);
    const a = {
      ...lage(r, d * (-0.12 * da + 0.36 * tief), s * sy + 0.42 * da - 0.04 * tief + hops, d * 1.02 * bow, s * sy), sc: s, sy, sx: 1 + (1 - sy) * 0.6, mood: tief > 0.3 ? "" : "happy", blink: tief > 0.3,
      back: c => boden(c, p, r, () => { buehne(c, k); rueckwand(c, d, licht); if (!vorn) vorhang(c); rampe(c, k); }),
      // im Haar gelandete Rose geht mit dem Kopf
      face: c => boden(c, p, r, () => { if (k >= TR) { c.translate(-d * 0.62, -1.84); rose(c, 0.28 * rest(k), d * 1.35, ...ROSE); } }),
      front: c => fest(c, a, p, r, () => {
        if (vorn) { c.save(); buehne(c, k); vorhang(c); c.restore(); }
        wurf(c, k, 1.0, 1.25 * d, -1.0, 1.16 * d, -0.16, 0.95, d * 1.25, PINK, -d * 8); wurf(c, k, 1.12, -1.25 * d, -1.0, -1.02 * d, -0.1, 0.95, -d * 1.3, GELB, d * 8);
        if (k < TR) wurf(c, k, TR - 0.5, 1.2 * d, -1.0, -0.57 * d, -1.65, 0.75, d * 1.35, ROSE, -d * 7);
      }),
    };
    /** liegt beim Öffnen vor dem Kopf, danach tritt er davor */
    function vorhang(c) { const sw = Math.sin(k * 9) * 0.04 * (1 - offen) + 0.16 * puls(k, 0.36, 0.72) - 0.07 * puls(k, 0.72, 0.95) + 0.015 * Math.sin(k * 5); for (const s of [-1, 1]) tuch(c, s, -0.03 + 0.93 * offen, glatt((k - 0.58) / 0.12), s * sw); giebel(c, k); }
    return a;
  },
}];
