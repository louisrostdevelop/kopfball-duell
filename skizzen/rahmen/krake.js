// Rahmen "Krake": freundliche Krake hinter dem Bild, Augen oben, Arme halten den Ring. Einheiten von r (Avatar = 1).
import { INK, TAU, circ } from "/js/ui/render/paint.js";

const { sin, cos, PI, max, min } = Math;
const raum = (c, x, y, r, lw, fn) => { c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = "round"; fn(min(0.085, lw / r), r < 26); c.restore(); };
const linie = (c, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const verlauf = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
function sticker(c, w, teile) {
  for (const [p] of teile) { p(); linie(c, w * 3.6, "#fff"); }
  for (const [p] of teile) { p(); linie(c, w * 1.9); }
  for (const [p, f] of teile) { p(); c.fillStyle = f; c.fill(); }
}
const pol = (R, a) => [cos(a) * R, sin(a) * R];
const ringP = (c, a, b) => { c.beginPath(); c.arc(0, 0, b, 0, TAU); c.arc(0, 0, a, TAU, 0, true); c.closePath(); };
/** Arm entlang p = [[x, y, halbeBreite], …]; unter: -1/1 = Seite mit Saugnäpfen; offen: ohne Kontur an den Enden */
function arm(c, p, w, col, unter, { rand = true, offen = false, klein = false, ab = 0 } = {}) {
  const n = p.length, N = p.map((_, i) => { const a = p[max(0, i - 1)], b = p[min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const q = (i, s) => [p[i][0] + N[i][0] * p[i][2] * s, p[i][1] + N[i][1] * p[i][2] * s];
  const kante = s => { c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...q(i, s)); };
  const form = () => { c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...q(i, 1)); const e = p[n - 1]; if (!offen) c.arc(e[0], e[1], e[2], Math.atan2(N[n - 1][1], N[n - 1][0]), Math.atan2(-N[n - 1][1], -N[n - 1][0]), true); for (let i = n - 1; i >= 0; i--) c.lineTo(...q(i, -1)); c.closePath(); };
  const um = (b, f) => { if (offen) { c.lineCap = "butt"; kante(1); linie(c, b, f); kante(-1); linie(c, b, f); c.lineCap = "round"; } else { form(); linie(c, b, f); } };
  if (rand) um(w * 3.6, "#fff"); um(w * 1.9, INK); form(); c.fillStyle = col; c.fill();
  c.save(); form(); c.clip(); c.lineCap = "butt"; c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...q(i, unter * 0.85)); c.lineWidth = p[0][2] * 0.75; c.strokeStyle = "rgba(255,226,214,.9)"; c.stroke(); c.lineCap = "round";
  if (!klein) { let weg = 0.05; for (let i = 1; i < n; i++) { weg += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (weg < p[i][2] * 1.45 + 0.02 || p[i][2] < 0.04) continue; weg = 0; const [x, y] = q(i, unter * 0.6); circ(c, x, y, p[i][2] * 0.36); c.fillStyle = ab || "#d8386b"; c.fill(); circ(c, x, y, p[i][2] * 0.17); c.fillStyle = "#fff"; c.fill(); }
    c.beginPath(); for (let i = 0; i < n; i++) c.lineTo(...q(i, -unter * 0.55)); linie(c, p[0][2] * 0.2, "rgba(255,255,255,.4)"); }
  c.restore();
}
function auge(c, x, y, s, w, bx, by, zu) {
  if (zu) { c.beginPath(); c.arc(x, y - s * 0.3, s * 0.8, 0.12 * PI, 0.88 * PI); linie(c, max(0.04, w)); return; }
  circ(c, x, y, s); c.fillStyle = "#fff"; c.fill(); linie(c, w * 0.85); circ(c, x + bx * s, y + by * s, s * 0.6); c.fillStyle = INK; c.fill(); circ(c, x + bx * s - s * 0.2, y + by * s - s * 0.25, s * 0.22); c.fillStyle = "#fff"; c.fill();
}
const blick = z => { const k = z % 6; return k < 2 ? [0, 0.32] : k < 3.6 ? [-0.34, 0.05] : k < 5.2 ? [0.34, 0.05] : [0, 0.32]; };
const zu = z => z % 3 > 2.82;
function blase(c, x, y, s, w) { if (s < 0.02) return; circ(c, x, y, s); c.fillStyle = "rgba(190,240,255,.75)"; c.fill(); linie(c, w * 0.7); circ(c, x - s * 0.3, y - s * 0.3, s * 0.25); c.fillStyle = "#fff"; c.fill(); }

const A = {
  idee: "Zwei Arme wickeln sich um ein Messing-Bullauge",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.4;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx, K = "#ff5f7e", KD = "#c92f63";
      const wick = s => { const p = []; for (let i = 0; i <= 110; i++) { const u = i / 110, th = 0.3 + u * 2.55, ph = u * PI * 6.4 + PI * 0.2 + 0.35 * sin(z * 1.5 + s) * u, e = max(0, u - 0.9) / 0.1, R = 1.11 + 0.2 * cos(ph) * (1 - e) + e * 0.12; p.push([s * sin(th) * R, -cos(th) * R, 0.135 - 0.08 * u, sin(ph)]); } return p; };
      const col = verlauf(c, -1, -1.4, 1, 1.4, "#ff8c94", K, KD);
      if (L === "back") {
        for (const s of [-1, 1]) arm(c, wick(s), w, col, s, { klein });
        const g = () => ringP(c, 1, 1.2); circ(c, 0, 0, 1.2 + w * 1.6); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, 1.2 + w * 0.7); c.fillStyle = INK; c.fill(); g(); c.fillStyle = verlauf(c, -1, -1, 1, 1, "#fff2a8", "#f5b92e", "#a86a10"); c.fill();
        c.beginPath(); c.arc(0, 0, 1.14, PI * 0.95, PI * 1.6); linie(c, 0.04, "rgba(255,255,255,.7)"); circ(c, 0, 0, 1); linie(c, w); 
        return;
      }
      // vordere Windungen
      for (const s of [-1, 1]) { const p = wick(s); let st = []; const aus = ende => { if (st.length > 3) arm(c, st, w, col, s, { rand: false, offen: !ende, klein }); st = []; }; p.forEach((q, i) => { if (q[3] > 0 || i > 104) st.push(q); else aus(false); }); aus(true); }
      // Kopf guckt oben drüber
      const [bx, by] = blick(z), h = 0.02 * sin(z * 1.8);
      c.save(); c.beginPath(); c.rect(-2, -2, 4, 1.02); c.translate(0, h); sticker(c, w, [[() => { c.beginPath(); c.moveTo(-0.5, -1.02); c.bezierCurveTo(-0.66, -1.62, 0.66, -1.62, 0.5, -1.02); c.quadraticCurveTo(0, -0.9, -0.5, -1.02); c.closePath(); }, col]]);
      c.beginPath(); c.ellipse(-0.25, -1.4, 0.12, 0.045, -0.5, 0, TAU); c.fillStyle = "rgba(255,255,255,.7)"; c.fill();
      for (const s of [-1, 1]) { auge(c, s * 0.19, -1.2, 0.165, w, bx, by, zu(z)); circ(c, s * 0.38, -1.06, 0.05); c.fillStyle = "rgba(200,30,90,.45)"; c.fill(); }
      if (!klein) { c.beginPath(); c.arc(0, -1.07, 0.06, 0.1 * PI, 0.9 * PI); linie(c, 0.036); } c.restore();
    });
  },
};

const B = {
  idee: "Krake klammert am Rettungsring und winkt",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.4;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx, K = "#9a5cf5", col = verlauf(c, -1, -1.4, 1, 1.4, "#c79bff", K, "#5f2fc4"), nk = "#6a35c9";
      if (L === "back") {
        circ(c, 0, 0, 1.28 + w * 1.6); c.fillStyle = "#fff"; c.fill(); circ(c, 0, 0, 1.28 + w * 0.6); c.fillStyle = INK; c.fill(); ringP(c, 1, 1.28); c.fillStyle = "#ff4a4a"; c.fill();
        for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; c.beginPath(); c.arc(0, 0, 1.28, a - 0.27, a + 0.27); c.arc(0, 0, 1, a + 0.27, a - 0.27, true); c.closePath(); c.fillStyle = "#fff"; c.fill(); linie(c, w * 0.7); }
        c.beginPath(); c.arc(0, 0, 1.05, 0.05 * PI, 0.75 * PI); linie(c, 0.09, "rgba(10,18,48,.18)"); c.beginPath(); c.arc(0, 0, 1.2, PI * 1.03, PI * 1.2); linie(c, 0.05, "rgba(255,255,255,.8)"); circ(c, 0, 0, 1); linie(c, w); return;
      }
      const M = -0.87, win = sin(z * 4.2), atm = 0.015 * sin(z * 1.7), bogen = (von, bis, w0, w1, wel, n = 44) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [...pol(1.2 + 0.05 * sin(u * 7 + wel) * u, von + (bis - von) * u), w0 + (w1 - w0) * u]; });
      // Arm um die rechte Seite, Spitze rollt sich nach außen
      const locke = (p, r0, h0, dreh, n = 18, d = 0.034) => { let h = h0; for (let i = 1; i <= n; i++) { const v = p[p.length - 1], u = i / n; h += dreh * (0.4 + u) / n; p.push([v[0] + cos(h) * d, v[1] + sin(h) * d, r0 * (1 - 0.6 * u)]); } return p; };
      arm(c, locke(bogen(M + 0.1, 0.42, 0.13, 0.095, 0, 30), 0.095, 0.42 + PI / 2 - 0.25, -3.9 - 0.5 * sin(z * 2)), w, col, 1, { klein, ab: nk });
      // Arm oben entlang, das Ende winkt hinauf
      arm(c, locke(bogen(M - 0.1, -2.42, 0.13, 0.095, 0, 30), 0.095, -2.42 - PI / 2 + 0.1 + win * 0.32, 3.6 + win * 1.2), w, col, -1, { klein, ab: nk });
      // vier kurze Arme fächern unter dem Kopf auf und greifen über den Ring
      for (const d of [-0.98, 0.98, -0.4, 0.4]) { const q = [], kl = 0.02 * sin(z * 3 + d * 9); for (let i = 0; i <= 16; i++) { const u = i / 16; q.push([...pol(1.16 - u * (0.27 + kl) + (Math.abs(d) > 0.5 ? 0.1 * u * u : -0.02), M + d * (0.25 + 0.95 * u - 0.25 * u * u)), 0.11 - 0.055 * u]); } arm(c, q, w, col, d > 0 ? 1 : -1, { klein, rand: false, ab: nk }); }
      // Kopf, leicht gekippt
      c.save(); c.translate(...pol(1.12, M)); c.rotate(PI / 2 + M + 0.06 * sin(z * 1.3)); c.scale(1.14 + atm, 1.04 - atm);
      sticker(c, w, [[() => { c.beginPath(); c.moveTo(-0.3, 0.12); c.bezierCurveTo(-0.44, -0.02, -0.47, -0.42, 0, -0.42); c.bezierCurveTo(0.47, -0.42, 0.44, -0.02, 0.3, 0.12); c.quadraticCurveTo(0, 0.24, -0.3, 0.12); c.closePath(); }, verlauf(c, -0.3, -0.4, 0.3, 0.2, "#d3b0ff", K, "#6f3ad6")]]);
      c.beginPath(); c.ellipse(-0.19, -0.29, 0.1, 0.045, -0.6, 0, TAU); c.fillStyle = "rgba(255,255,255,.75)"; c.fill(); if (!klein) for (const [a, b, s] of [[0.14, -0.33, 0.04], [0.25, -0.26, 0.03]]) { circ(c, a, b, s); c.fillStyle = nk; c.fill(); }
      const [bx, by] = blick(z + 1); for (const s of [-1, 1]) { auge(c, s * 0.155, -0.08, 0.14, w, bx - 0.1, by, zu(z)); circ(c, s * 0.29, 0.07, 0.05); c.fillStyle = "#ff8fc8"; c.fill(); }
      c.beginPath(); c.moveTo(-0.07, 0.07); c.quadraticCurveTo(0, 0.2, 0.07, 0.07); c.closePath(); c.fillStyle = "#ff5f7e"; c.fill(); linie(c, max(0.034, w * 0.6)); c.restore();
      if (!klein) for (let k = 0; k < 3; k++) { const u = (z * 0.35 + k / 3) % 1; blase(c, -1.2 + k * 0.09 + sin(z * 2 + k) * 0.03, 0.9 - u * 0.75, 0.075 * min(1, u * 5, (1 - u) * 6) * (1 - k * 0.15), w); }
    });
  },
};

const C = {
  idee: "Die Krake ist der Ring: acht Locken rollen wie Wellen",
  draw(ctx, f, x, y, r, t, lw, L) {
    const z = t ?? 0.4;
    raum(ctx, x, y, r, lw, (w, klein) => {
      const c = ctx, K = "#19b8c4", col = verlauf(c, -1.2, -1.4, 1.2, 1.4, "#7af0e0", K, "#0b7391"), nk = "#0b7f96";
      if (L === "back") {
        for (const s of [-1, 1]) for (let k = 3; k >= 0; k--) {
          const a = -PI / 2 + s * (0.62 + k * 0.62), ro = 0.5 + 0.5 * sin(z * 2.2 - k * 1.1), S = [[-0.1, 0.98], [0.12, 1.12], [0.3, 1.34], [0.5, 1.45], [0.66 + ro * 0.03, 1.38], [0.68, 1.24 + ro * 0.05], [0.56 - ro * 0.03, 1.2 + ro * 0.06]], p = [];
          for (let i = 0; i <= 48; i++) { const u = i / 48 * (S.length - 1), j = min(S.length - 2, u | 0), v = u - j, g = q => { const A = S[max(0, j - 1)][q], B = S[j][q], C2 = S[j + 1][q], D = S[min(S.length - 1, j + 2)][q]; return 0.5 * (2 * B + (C2 - A) * v + (2 * A - 5 * B + 4 * C2 - D) * v * v + (3 * B - A - 3 * C2 + D) * v * v * v); }; p.push([...pol(g(1), a + s * g(0)), 0.13 - 0.085 * i / 48]); }
          arm(c, p, w, col, -s, { klein, ab: nk });
        }
        sticker(c, w, [[() => circ(c, 0, 0, 1.14), col]]);
        circ(c, 0, 0, 1.07); linie(c, 0.12, "#ffe2d6"); const n = klein ? 14 : 24; for (let k = 0; k < n; k++) { const q = pol(1.07, k * TAU / n), s = 0.043 * (1 + 0.18 * sin(z * 3 - k * TAU / n * 2)) * (klein ? 1.35 : 1); circ(c, ...q, s); c.fillStyle = nk; c.fill(); circ(c, ...q, s * 0.45); c.fillStyle = "#fff"; c.fill(); }
        circ(c, 0, 0, 1); linie(c, w); return;
      }
      const [bx, by] = blick(z), h = 0.025 * sin(z * 2); c.save(); c.translate(0, h);
      const kuppel = () => { c.beginPath(); c.moveTo(-0.6, -0.9); c.bezierCurveTo(-0.52, -1.0, -0.56, -1.08, -0.56, -1.2); c.bezierCurveTo(-0.54, -1.66, 0.54, -1.66, 0.56, -1.2); c.bezierCurveTo(0.56, -1.08, 0.52, -1.0, 0.6, -0.9); c.quadraticCurveTo(0.45, -0.88, 0.36, -0.97); c.quadraticCurveTo(0.18, -0.9, 0, -1.0); c.quadraticCurveTo(-0.18, -0.9, -0.36, -0.97); c.quadraticCurveTo(-0.45, -0.88, -0.6, -0.9); c.closePath(); };
      sticker(c, w, [[kuppel, verlauf(c, -0.5, -1.5, 0.5, -0.9, "#8ff5e4", "#2cc8cf", K)]]);
      c.beginPath(); c.ellipse(-0.32, -1.4, 0.11, 0.04, -0.6, 0, TAU); c.fillStyle = "rgba(255,255,255,.8)"; c.fill(); if (!klein) for (const [a, b, d] of [[0.3, -1.42, 0.04], [0.41, -1.34, 0.03], [0.2, -1.47, 0.026]]) { circ(c, a, b, d); c.fillStyle = nk; c.fill(); }
      for (const s of [-1, 1]) { auge(c, s * 0.19, -1.2, 0.155, w, bx, by, zu(z)); circ(c, s * 0.4, -1.08, 0.05); c.fillStyle = "#ff8f9f"; c.fill(); }
      c.beginPath(); c.arc(0, -1.1, 0.06, 0.1 * PI, 0.9 * PI); linie(c, max(0.036, w * 0.7)); c.restore();
      if (!klein) for (let k = 0; k < 2; k++) { const u = (z * 0.4 + k / 2) % 1; blase(c, (k ? 0.72 : -0.72) + sin(z * 2 + k) * 0.03, -1.0 - u * 0.3, 0.07 * min(1, u * 5, (1 - u) * 5), w); }
    });
  },
};

export const varianten = [A, B, C];
