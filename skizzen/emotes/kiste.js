// Springteufel: eine Schatztruhe mit Augen verschluckt ihn samt Schuh, die Kurbel dreht, sie niest ihn an der Zunge wieder aus
import { INK, TAU } from "/js/ui/render/paint.js";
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
const LILA = "#8a4cf5", TIEF = "#6a2fd0", HELL = "#c7a3ff", GOLD = "#ffc928", ROT = "#7a1546", ZAHN = "#fff6da", W = 0.86, H = 0.8, MITTE = -0.32;
const ZU = 0.42, HOL = 0.8, AUF = 1.14, ENDE = 1.94;
/** Ablauf: Kopf (dy, sx, sy, sc, neig), Maul o 0..1, Kiste (kx, ky, kr), Kurbel dreh, dick = Luft holen, spalt = Kauen */
function ablauf(k) {
  const s = { dy: 0, sx: 1, sy: 1, sc: 1, neig: 0, o: 1, kx: 1, ky: 1, kr: 0, dreh: 0, dick: 0, zunge: 0, spalt: 0 }, u = k - AUF;
  if (k < 0.18) s.dy = -1.15 * Math.sin(k / 0.18 * Math.PI / 2);
  else if (k < ZU) { const v = cl((k - 0.18) / 0.2), q = glatt(v); s.dy = mix(-1.15, 0, v * v); s.sx = mix(1, 0.62, q); s.sy = mix(1, 0.45, glatt((k - 0.28) / 0.13)); s.o = 1 - glatt((k - 0.33) / 0.08); s.ky = 1 - 0.1 * Math.sin(cl((k - 0.34) / 0.12) * Math.PI); }
  else if (u < 0) { // Kopf ist weg, nur der Schuh steckt noch zwischen den Zähnen
    s.o = 0; s.sc = 0.02; s.dick = glatt((k - HOL) / 0.24); const presse = glatt((k - AUF + 0.07) / 0.07), kau = Math.abs(Math.sin((k - ZU) * 13)) * (1 - s.dick); s.dreh = 15 * glatt((k - ZU) / 0.6);
    s.spalt = 0.38 + 0.12 * kau + 0.08 * s.dick - 0.12 * presse; s.kr = Math.sin(k * 40) * 0.03 * (1 - s.dick * 0.6) - 0.1 * s.dick * (1 - presse * 2); s.kx = 1 + 0.07 * s.dick + 0.08 * presse; s.ky = 1 - 0.05 * kau + 0.06 * s.dick - 0.34 * presse;
    s.dy = mix(-0.2, -H * s.ky, glatt((k - ZU) / 0.1)) - 0.04 * kau;
  } else {
    const f = Math.exp(-6 * u), v = f * Math.sin(14 * u), z = cl((k - ENDE) / 0.16) ** 2, gr = mix(0.9, 1, z);
    s.dreh = 15 + 6 * (1 - Math.exp(-3 * u)); s.dy = mix(-1.2 * (1 - 0.2 * f * Math.cos(14 * u)), 0, z); s.sx = gr * (1 - 0.16 * v); s.sy = gr * (1.15 - 0.15 * z + 0.24 * v); s.neig = Math.sin(u * 9.5) * 0.13 * cl(u * 5) * Math.exp(-u * 1.2) * (1 - z);
    s.zunge = 1 - z; s.kx = 1.02 + 0.1 * f; s.ky = 0.9 - 0.25 * f * Math.cos(16 * u);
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
/** Kurbel an der Seite: Achse, Arm und Griff mit Knauf, dreht sich um die Achse */
function kurbel(c, a) {
  const x = W + 0.19, y = -0.38, ky = y - Math.sin(a) * 0.3;
  for (const [b, f] of [[0.38, "#fff"], [0.26, INK], [0.12, "#dfe8f5"]]) { c.lineCap = c.lineJoin = "round"; c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(W * 0.8, y); c.lineTo(x, y); c.lineTo(x, ky); c.lineTo(x + 0.14, ky); c.stroke(); }
  kleb(c, [[q => q.roundRect(x + 0.08, ky - 0.13, 0.27, 0.26, 0.12), "#ff5d8f"]], 0.065); fleck(c, "#ffd0de", x + 0.18, ky - 0.05, 0.05, 0.03);
}
const kasten = q => { q.moveTo(-W, -H); q.lineTo(W, -H); q.lineTo(W * 0.95, -0.12); q.quadraticCurveTo(W * 0.94, -0.03, W * 0.84, -0.03); q.lineTo(-W * 0.84, -0.03); q.quadraticCurveTo(-W * 0.94, -0.03, -W * 0.95, -0.12); q.closePath(); };
const deckel = h => q => { q.moveTo(-W * 1.03, 0); q.bezierCurveTo(-W * 1.05, -h * 0.85, -W * 0.8, -h, -W * 0.45, -h); q.lineTo(W * 0.45, -h); q.bezierCurveTo(W * 0.8, -h, W * 1.05, -h * 0.85, W * 1.03, 0); q.closePath(); };
const zahn = (x, y, v, b = 0.17) => q => { q.moveTo(x - b, y); q.lineTo(x + b, y); q.quadraticCurveTo(x + b * 0.75, y + v, x, y + v); q.quadraticCurveTo(x - b * 0.75, y + v, x - b, y); };
/** Fläche mit Schattenkante unten rechts und zwei Goldbändern */
function beschlag(c, form, h) {
  c.save(); c.beginPath(); form(c); c.clip(); c.fillStyle = TIEF; c.beginPath(); c.rect(-2, -2, 4, 2.2); c.save(); c.translate(-0.05, -0.1); form(c); c.restore(); c.fill("evenodd");
  c.lineWidth = 0.055; c.strokeStyle = INK; for (const v of [-1, 1]) { c.fillStyle = GOLD; c.beginPath(); c.rect(v * W * 0.8 - 0.13, -h - 0.1, 0.26, h + 0.2); c.fill(); c.stroke(); fleck(c, "#fff0a8", v * W * 0.8 - 0.05, -h * 0.55, 0.035, h * 0.16); }
  c.restore(); c.lineWidth = LW; c.beginPath(); form(c); c.stroke();
}
/** Froschaugen oben auf dem Deckel */
function augen(c, x0, y, s, blick) {
  kleb(c, [-1, 1].map(v => [oval(v * x0, y, 0.25, 0.27), s.dick > 0.25 ? HELL : "#fff"]), 0.065);
  for (const v of [-1, 1]) { const x = v * x0; if (s.dick > 0.25) { c.lineWidth = 0.085; c.beginPath(); c.moveTo(x + v * 0.12, y - 0.11); c.lineTo(x - v * 0.1, y); c.lineTo(x + v * 0.12, y + 0.11); c.stroke(); } else { const px = x + blick[0] * 0.09, py = y + blick[1] * 0.09; fleck(c, INK, px, py, 0.14, 0.15); fleck(c, "#fff", px - 0.05, py - 0.06, 0.05, 0.05); } }
}
/** Schloss mit Schlüsselloch, die Nase der Truhe */
const schloss = (c, y) => { kleb(c, [[q => q.roundRect(-0.2, y, 0.4, 0.4, 0.1), GOLD]], 0.065, false); fleck(c, INK, 0, y + 0.16, 0.07, 0.07); c.fillStyle = INK; c.fillRect(-0.035, y + 0.17, 0.07, 0.14); };
/** Wolke am Boden: versteckt Kommen und Gehen der Kiste */
const wolke = (c, u) => { if (u <= 0 || u >= 1) return; const g = Math.sin(Math.sqrt(u) * Math.PI) ** 0.6; if (g < 0.64) return; kleb(c, [[-0.95, -0.3, 0.36], [0.95, -0.32, 0.36], [-0.45, -0.62, 0.44], [0.45, -0.6, 0.46], [0, -0.32, 0.55], [0.5, -0.22, 0.4], [-0.5, -0.22, 0.4]].map(([x, y, R]) => [oval(x * (0.8 + 0.4 * u), y, R * g, R * g), "#f4ecff"])); for (const [x, y, R] of [[0, -0.32, 0.5], [0.5, -0.22, 0.36], [-0.5, -0.22, 0.36], [-0.45, -0.6, 0.38], [0.45, -0.58, 0.4]]) fleck(c, "#f4ecff", x * (0.8 + 0.4 * u), y, R * g, R * g); };
const BUNT = ["#ffd23e", "#4fe3ff", "#ff5d8f", "#7be35c"];
export const varianten = [{
  idee: "Truhe mit Augen verschluckt ihn, kaut am Schuh und niest ihn an der Zunge wieder aus",
  fx(c0, p, r, k) {
    const d = p.dir, s = ablauf(k), u = k - AUF, da = k > 0.07 && k < ENDE + 0.1, zu = s.o < 0.03, neig = s.neig * d, dx = neig * 0.9;
    // Truhe in Blickrichtung gespiegelt: Kurbel hinten, Schuhspitze schaut vorn heraus
    const kiste = (c, fn) => { c.translate(p.x + MITTE * d * r, p.y + r); c.scale(r * d, r); c.save(); c.rotate(s.kr); c.scale(s.kx, s.ky); if (da) fn(); c.restore(); };
    return {
      dx: dx * r, dy: s.dy * r, rot: neig, sc: s.sc, sx: s.sx, sy: s.sy, feet: true, mood: u > 0 ? "happy" : "",
      back: c => {
        c.save(); kiste(c, () => { c.translate(0, -H);
          if (zu) { c.fillStyle = ROT; c.strokeStyle = "#fff"; c.lineWidth = LW * 3.4; c.beginPath(); c.rect(-W * 0.93, -s.spalt - 0.1, W * 1.86, s.spalt + 0.2); c.stroke(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke(); c.fill(); fleck(c, "#ff7fb0", -0.1, 0.02, 0.6, 0.16); return; }
          const h = mix(0.6, 0.86, s.o); kleb(c, [[deckel(h), LILA]]); c.beginPath(); c.save(); c.scale(0.84, 0.84); deckel(h)(c); c.restore(); c.fillStyle = ROT; c.fill(); augen(c, 0.78, -h * 0.72, s, [u > 0 ? s.neig * 5 : 0.4, -0.8]); }); c.restore();
        if (s.zunge > 0.05 && da) { c.translate(p.x, p.y + r); c.scale(r, r); zunge(c, -H * s.ky + 0.04, dx + d * 0.24, s.dy - 0.04); }
      },
      face: c => { if (k <= 0.2 || k >= ZU) return; c.translate(p.x, p.y); c.scale(r, r); // Schreck beim Verschlucken
        for (const v of [-1, 1]) { const x = d * 0.14 + v * 0.27; kleb(c, [[oval(x, -0.06, 0.24, 0.29), "#fff"]], 0.055, false); fleck(c, INK, x, -0.03, 0.09, 0.1); } },
      front: c => { c.translate(-dx * r, -s.dy * r);
        c.save(); kiste(c, () => {
          c.save(); c.scale(-1, 1); kurbel(c, s.dreh); c.restore();
          kleb(c, [[oval(-0.45, -0.02, 0.27, 0.15), "#ff9d2e"], [oval(0.45, -0.02, 0.27, 0.15), "#ff9d2e"], [kasten, LILA]]); beschlag(c, kasten, H);
          kleb(c, (zu ? [-0.4, 0.05] : [-0.5, -0.1, 0.3]).map(x => [zahn(x, -H + 0.02, -0.21, 0.15), ZAHN]), 0.055, false);
          kleb(c, [[q => q.roundRect(-W - 0.05, -H - 0.04, W * 2 + 0.1, 0.17, 0.07), GOLD]], 0.065, false); schloss(c, -H + 0.08);
          if (zu) { c.translate(0, -H - s.spalt); c.rotate(-0.05); const D = deckel(0.62); kleb(c, [[D, LILA]]); beschlag(c, D, 0.62); fleck(c, HELL, -0.3, -0.5, 0.14, 0.045);
            kleb(c, [-0.66, -0.24, 0.18, 0.6].map(x => [zahn(x, 0.02, 0.27, 0.19), ZAHN]), 0.055, false); kleb(c, [[q => q.roundRect(-W - 0.05, -0.1, W * 2 + 0.1, 0.17, 0.07), GOLD]], 0.065, false);
            augen(c, 0.3, -0.6, s, [Math.sin((k - ZU) * 9), 0.2]); if (s.dick > 0.1) for (const v of [-1, 1]) kleb(c, [[oval(v * 0.8, -0.24, 0.2 * s.dick, 0.18 * s.dick), "#ff8fbd"]], 0.055, false); } }); c.restore();
        c.translate(p.x, p.y + r); c.scale(r, r);
        if (u > 0 && u < 0.7) { const q = u / 0.7, v = 1 - (1 - q) ** 3, y0 = -H * s.ky; // Schnipsel in weitem Bogen
          for (let j = 0; j < 8; j++) { const w = j % 2 ? 1 : -1, m = (j >> 1) / 3, x = w * mix(0.6, mix(1.5, 1.05, m), v), y = y0 - mix(0.15, mix(0.35, 1.35, m), v) + q * q * 0.7, g = 1.25 * cl((1 - q) * 6); c.save(); c.translate(x, y); c.rotate(j + u * 8); c.scale(g, g * (0.7 + 0.3 * Math.cos(u * 14 + j))); kleb(c, [[j % 3 ? h => h.roundRect(-0.13, -0.08, 0.26, 0.16, 0.03) : oval(0, 0, 0.11, 0.11), BUNT[(j + (j >> 2)) % 4]]], 0.045); c.restore(); } }
        wolke(c, k / 0.26); wolke(c, (k - ENDE + 0.05) / 0.25); },
    };
  },
}];
