// Springteufel: ein Kistenwesen verschluckt den Kopf, kurbelt mit dem Schwanz und niest ihn an der Zunge wieder aus
import { INK, TAU, circ } from "/js/ui/render/paint.js";
const LW = 0.075, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
const auf = u => { const q = cl(u) - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; };
/** Aufkleber: erst weißer Rand um alles, dann Flächen mit Kontur */
function kleb(c, teile, lw = LW, rand = true) {
  c.lineJoin = c.lineCap = "round";
  if (rand) { c.strokeStyle = "#fff"; c.lineWidth = lw * 3.4; for (const [p] of teile) { c.beginPath(); p(c); c.stroke(); } }
  c.strokeStyle = INK; c.lineWidth = lw; for (const [p, f] of teile) { c.beginPath(); p(c); c.fillStyle = f; c.fill(); c.stroke(); }
}
const oval = (x, y, a, b, w = 0) => q => { q.moveTo(x + a * Math.cos(w), y + a * Math.sin(w)); q.ellipse(x, y, a, b, w, 0, TAU); };
const fleck = (c, f, ...a) => { c.fillStyle = f; c.beginPath(); oval(...a)(c); c.fill(); };
const LILA = "#8a4cf5", TIEF = "#6a2fd0", HELL = "#c7a3ff", ROT = "#8c1c50", ZAHN = "#fff0c2", W = 0.96, H = 0.92;
const ZU = 0.42, HOL = 0.8, AUF = 1.14, ENDE = 1.94;
/** Ablauf: Kopf (dy, sx, sy, neig), Maul o 0..1, Kiste (kx, ky, kr), Schwanzkurbel, dick = Luft holen */
function ablauf(k) {
  const s = { dy: 0, sx: 1, sy: 1, neig: 0, o: 1, kx: 1, ky: 1, kr: 0, dreh: 0, dick: 0, zunge: 0, kau: 0 }, u = k - AUF;
  if (k < 0.18) s.dy = -1.15 * Math.sin(k / 0.18 * Math.PI / 2);
  else if (k < ZU) { const v = cl((k - 0.18) / 0.2), q = glatt(v); s.dy = mix(-1.15, 0, v * v); s.sx = mix(1, 0.66, q); s.sy = mix(1, 0.55, glatt((k - 0.28) / 0.13)); s.o = 1 - glatt((k - 0.33) / 0.08); s.ky = 1 - 0.1 * Math.sin(cl((k - 0.34) / 0.12) * Math.PI); }
  else if (u < 0) {
    s.o = 0; s.dick = glatt((k - HOL) / 0.24); const presse = glatt((k - AUF + 0.07) / 0.07); s.dreh = 15 * glatt((k - ZU) / 0.55); s.kau = Math.abs(Math.sin((k - ZU) * 17)) * (1 - s.dick);
    s.kr = Math.sin(k * 40) * 0.045 * (1 - s.dick * 0.6) - 0.15 * s.dick * (1 - presse * 2); s.kx = 1 + 0.12 * s.dick + 0.08 * presse; s.ky = 1 - 0.05 * s.kau + 0.13 * s.dick - 0.42 * presse;
  } else {
    const f = Math.exp(-6 * u), v = f * Math.sin(14 * u), z = cl((k - ENDE) / 0.16) ** 2, gr = mix(0.8, 1, z);
    s.dreh = 15 + 6 * (1 - Math.exp(-3 * u)); s.dy = -1.2 * (1 - f * Math.cos(14 * u)) * (1 - z); s.sx = gr * (1 - 0.16 * v); s.sy = gr * (1 + 0.24 * v); s.neig = Math.sin(u * 9.5) * 0.17 * cl(u * 5) * Math.exp(-u * 1.2) * (1 - z);
    s.zunge = 1 - z; s.kx = 1.02 + 0.1 * f; s.ky = 0.7 - 0.22 * f * Math.cos(16 * u);
  }
  return s;
}
/** Zunge als Spirale: hintere Halbbögen dunkel, vordere hell mit Glanzkante */
function zunge(c, y0, x1, y1, n = 2) {
  c.lineCap = c.lineJoin = "round"; const b = 0.38, punkt = a => { const u = a / (n * TAU); return [x1 * u * u + Math.cos(a) * b, mix(y0, y1, u) + Math.sin(a) * 0.08]; };
  const bogen = von => { c.beginPath(); for (let i = 0; i <= 8; i++) c[i ? "lineTo" : "moveTo"](...punkt(von + i / 8 * Math.PI)); };
  for (const [h, farben] of [[1, [[0.36, "#fff"], [0.28, INK], [0.16, "#d8457f"]]], [0, [[0.28, INK], [0.17, "#ff7fb0"]]]]) for (const [w, f] of farben) for (let i = 0; i < n; i++) { bogen((i * 2 + h) * Math.PI); c.strokeStyle = f; c.lineWidth = w; c.stroke(); }
  c.translate(-0.02, -0.035); c.strokeStyle = "#ffd3e4"; c.lineWidth = 0.045; for (let i = 0; i < n; i++) { bogen(i * TAU); c.stroke(); }
}
/** Schwanz als Kurbel: dicker Arm mit Quaste dreht um die Achse an der Seite */
function schwanz(c, d, a) {
  const x = d * (W + 0.32), kx = x + d * 0.16 * Math.cos(a), y = -0.42, ky = y - Math.sin(a) * 0.36;
  for (const [b, f] of [[0.42, "#fff"], [0.29, INK], [0.15, HELL]]) { c.lineCap = c.lineJoin = "round"; c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(d * W * 0.8, y); c.lineTo(x, y); c.lineTo(kx, ky); c.stroke(); }
  kleb(c, [[oval(kx + d * 0.05, ky, 0.18, 0.18), "#ffd23e"]], 0.065); fleck(c, "#fff6c9", kx + d * 0.05 - 0.05, ky - 0.06, 0.05, 0.04);
}
const huetchen = c => { kleb(c, [[q => { q.moveTo(-0.27, 0); q.lineTo(-0.33, -0.5); q.quadraticCurveTo(0, -0.58, 0.33, -0.5); q.lineTo(0.27, 0); q.closePath(); }, "#22c3b3"], [oval(0, 0, 0.5, 0.11), "#22c3b3"]]); c.fillStyle = "#ffd23e"; c.fillRect(-0.26, -0.23, 0.52, 0.13); fleck(c, "#a5f3e8", -0.18, -0.38, 0.045, 0.09); };
const haube = h => q => { q.moveTo(-W, 0); q.bezierCurveTo(-W * 1.04, -h * 0.95, -W * 0.72, -h, 0, -h); q.bezierCurveTo(W * 0.72, -h, W * 1.04, -h * 0.95, W, 0); q.closePath(); };
const zahn = (x, y, v) => q => { q.moveTo(x - 0.16, y); q.lineTo(x + 0.16, y); q.quadraticCurveTo(x + 0.13, y + v, x, y + v); q.quadraticCurveTo(x - 0.13, y + v, x - 0.16, y); };
const wanne = q => { q.moveTo(-W, -H); q.quadraticCurveTo(-W * 1.1, -0.5, -W * 0.96, -0.1); q.quadraticCurveTo(0, 0.02, W * 0.96, -0.1); q.quadraticCurveTo(W * 1.1, -0.5, W, -H); q.closePath(); };
function augen(c, s, d, zu) {
  c.lineCap = c.lineJoin = "round"; for (const v of [-1, 1]) { const x = v * 0.3, y = -0.47; c.strokeStyle = INK; c.lineWidth = 0.09;
    if (s.dick > 0.25) { c.beginPath(); c.moveTo(x + v * 0.17, y - 0.15); c.lineTo(x - v * 0.1, y); c.lineTo(x + v * 0.17, y + 0.15); c.stroke(); }
    else if (zu) { c.beginPath(); c.arc(x, y + 0.08, 0.19, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { c.lineWidth = 0.06; c.beginPath(); oval(x, y, 0.23, 0.26)(c); c.fillStyle = "#fff"; c.fill(); c.stroke(); const px = x + s.neig * d * 0.4; fleck(c, INK, px, y - 0.07, 0.13, 0.14); fleck(c, "#fff", px - 0.045, y - 0.12, 0.045, 0.045); } }
}
/** Wolke am Boden: versteckt Kommen und Gehen der Kiste */
const wolke = (c, u) => { if (u <= 0 || u >= 1) return; const g = Math.sin(Math.sqrt(u) * Math.PI) ** 0.6; if (g < 0.64) return; kleb(c, [[-0.95, -0.3, 0.36], [0.95, -0.32, 0.36], [-0.45, -0.62, 0.44], [0.45, -0.6, 0.46], [0, -0.32, 0.55], [0.5, -0.22, 0.4], [-0.5, -0.22, 0.4]].map(([x, y, R]) => [oval(x * (0.8 + 0.4 * u), y, R * g, R * g), "#f4ecff"])); for (const [x, y, R] of [[0, -0.32, 0.5], [0.5, -0.22, 0.36], [-0.5, -0.22, 0.36], [-0.45, -0.6, 0.38], [0.45, -0.58, 0.4]]) fleck(c, "#f4ecff", x * (0.8 + 0.4 * u), y, R * g, R * g); };
const BUNT = ["#ffd23e", "#4fe3ff", "#ff5d8f", "#7be35c"];
export const varianten = [{
  idee: "Kistenwesen verschluckt ihn, holt Luft und niest ihn an der Zunge wieder aus",
  fx(c0, p, r, k) {
    const d = p.dir, s = ablauf(k), u = k - AUF, da = k > 0.07 && k < ENDE + 0.1, weg = k >= ZU && k < AUF, dx = s.neig * 1.3 * d;
    const kiste = (c, fn) => { c.translate(p.x, p.y + r); c.scale(r, r); c.save(); c.rotate(s.kr * d); c.scale(s.kx, s.ky); if (da) fn(); c.restore(); };
    return {
      dx: dx * r, dy: s.dy * r, rot: s.neig * d, sx: s.sx, sy: s.sy, weg, mood: k > AUF ? "happy" : "",
      back: c => {
        kiste(c, () => { if (s.o < 0.03) return; c.translate(0, -H + 0.02); const h = mix(0.55, 0.92, s.o); kleb(c, [[haube(h), LILA]]); c.scale(0.8, 0.82); c.beginPath(); haube(h)(c); c.fillStyle = ROT; c.fill(); });
        if (s.zunge > 0.05 && da) zunge(c, -H * s.ky + 0.06, dx, s.dy - 0.02);
      },
      face: c => { c.translate(p.x, p.y); c.scale(r, r); // Schreck beim Verschlucken, Hut nach dem Niesen
        if (k > 0.2 && k < ZU) { for (const v of [-1, 1]) { const x = d * 0.14 + v * 0.27; kleb(c, [[oval(x, -0.06, 0.24, 0.29), "#fff"]], 0.055, false); fleck(c, INK, x, -0.03, 0.09, 0.1); } }
        if (u > 0) { c.translate(-d * 0.12, -0.98 - 0.4 * Math.exp(-u * 5) * Math.abs(Math.cos(u * 11))); c.rotate(-d * 0.16 + s.neig * d); const g = 1.15 * cl((2.2 - k) * 9); c.scale(g, g); huetchen(c); } },
      front: c => { c.translate(-dx * r, -s.dy * r);
        kiste(c, () => { schwanz(c, d, s.dreh); const y = -H - 0.05 - s.kau * 0.07, zu = s.o < 0.03;
          const teile = [[oval(-0.48, -0.03, 0.29, 0.12), "#ffb02e"], [oval(0.48, -0.03, 0.29, 0.12), "#ffb02e"], [wanne, LILA]]; if (zu) teile.unshift([q => { q.save(); q.translate(0, y); haube(0.58)(q); q.restore(); }, LILA]);
          kleb(c, teile); c.save(); c.beginPath(); wanne(c); c.clip(); c.fillStyle = TIEF; c.beginPath(); c.rect(-2, -2, 4, 2.2); c.save(); c.translate(-0.04, -0.13); wanne(c); c.restore(); c.fill("evenodd"); c.restore();
          if (s.dick < 0.1) for (const [x, yy, R] of [[-0.78, -0.24, 0.09], [0.8, -0.6, 0.08], [0.76, -0.27, 0.06], [-0.8, -0.62, 0.06]]) fleck(c, "#5dead0", x, yy, R, R);
          if (zu) { c.fillStyle = ROT; c.fillRect(-W * 0.93, y, W * 1.86, -H - y + 0.04); fleck(c, HELL, -0.5, y - 0.4, 0.2, 0.07, -0.35); kleb(c, [-0.6, -0.2, 0.2, 0.6].map(x => [zahn(x, y, 0.24), ZAHN]), 0.055, false); }
          else kleb(c, [[q => q.roundRect(-W - 0.03, -H - 0.08, W * 2 + 0.06, 0.19, 0.09), "#a56dff"], [zahn(-0.62, -H - 0.04, -0.24), ZAHN], [zahn(0.62, -H - 0.04, -0.24), ZAHN]], 0.06, false);
          if (zu) { c.save(); c.translate(-d * 0.22, y - 0.56 - 0.1 * s.dick); c.rotate(-d * 0.14); huetchen(c); c.restore(); }
          augen(c, s, d, zu); if (s.dick > 0.1) for (const v of [-1, 1]) kleb(c, [[oval(v * 0.8, -0.42, 0.25 * s.dick, 0.23 * s.dick), "#ff8fbd"]], 0.055, false); });
        if (u > 0 && u < 0.7) { const q = u / 0.7, v = 1 - (1 - q) ** 3, y0 = -H * s.ky; // Niesluft, dann große Schnipsel in weitem Bogen
          if (u < 0.3) for (const w of [-1, 1]) { const g = Math.sin(cl(u / 0.3) ** 0.6 * Math.PI) * 0.24; if (g > 0.1) kleb(c, [[0.95, 0.1, 1], [1.22, 0.3, 0.8], [1.02, 0.42, 0.65]].map(([x, y, R]) => [oval(w * (x + u * 0.7), y0 - y, R * g, R * g), "#fff"]), 0.05); }
          for (let j = 0; j < 8; j++) { const w = j % 2 ? 1 : -1, m = (j >> 1) / 3, x = w * mix(0.6, mix(1.5, 0.95, m), v), y = y0 - mix(0.15, mix(0.35, 1.35, m), v) + q * q * 0.7, g = cl((1 - q) * 6); c.save(); c.translate(x, y); c.rotate(j + u * 8); c.scale(g, g * (0.7 + 0.3 * Math.cos(u * 14 + j))); kleb(c, [[j % 3 ? h => h.roundRect(-0.13, -0.08, 0.26, 0.16, 0.03) : oval(0, 0, 0.11, 0.11), BUNT[(j + (j >> 2)) % 4]]], 0.045); c.restore(); } }
        wolke(c, k / 0.26); wolke(c, (k - ENDE + 0.05) / 0.25); },
    };
  },
}];
