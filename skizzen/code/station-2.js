// Raumstation „Hamsterpause“: Ein Hamster im Laufrad treibt die Schwerkraft an. Wird er müde, blinken die Lampen; macht er
// Pause, schwebt alles: Ball, Spieler, Socken, Zahnpasta, Tee und er selbst. Der Lichterring ums Fenster zeigt die Zeit.
import { W, W0, G } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star } from "/js/ui/render/layers.js";

const FT = 330, L = "#2c1a56";                       // hintere Feldkante, Kontur der Kulisse
const WY = 84, RF = 236, RW = 203, RI = 160;         // Laufrad: Mitte, Rahmen außen, Rad außen, Lauffläche
let M = W / 2;
const frisch = () => { M = W / 2; };
const wx = x => x * W / W0;
const rr = (c, x, y, w, h, r) => box(x, y, w, h, r)(c);
const mix = (a, b, k) => a + (b - a) * k;
const at = (x, y) => M + (x - M) * (1 - 0.18 * (G - y) / (G - FT));

// ---------- Mechanik ----------
export const SW = { warn: 2, auf: 0.5, ab: 0.6, blink: 1.25, ballY: 440, ballA: 300, ballD: 0.55, ballHoch: 700, kopfMin: 250, kopfY: 455, kopfA: 620, kopfD: 1.6, schub: 760 };
/** Zustand zur Spielzeit el: k = Schweben 0..1, warn 0..1, blink 0..1 (weich, 1,25-mal je Sekunde), ladung 0..1 (Lichterring) */
export function schwebAt(o, el) {
  if (!o) return { c: 0, k: 0, warn: 0, blink: 0, ladung: 1, weg: el, tempo: 1, ding: 0, wach: 0 };
  const per = o.ruh + o.on, t = Math.max(0, el - (o.t0 || 0)), n = Math.floor(t / per), c = t - n * per, a = c - o.ruh, u = clamp(a + SW.warn, 0, SW.warn);
  const k = a < 0 ? 0 : Math.min(smooth(a / SW.auf), smooth((o.on - a) / SW.ab)), warn = a < 0 ? u / SW.warn : 0;
  return { c, k, warn, blink: warn > 0 ? 0.5 - 0.5 * Math.cos(u * SW.blink * TAU) : 0, ladung: a < 0 ? 1 - c / o.ruh : a / o.on,
    weg: n * (o.ruh - 1) + Math.min(c, o.ruh - SW.warn) + u - u * u / (2 * SW.warn), tempo: a < 0 ? 1 - warn : 0,
    ding: a < 0 ? 0 : Math.min(smooth(a / 1.3), smooth((o.on - a) / 0.9)), wach: a > o.on - 0.75 ? 1 : 0 };
}
const lampeAt = (o, k, t) => [o.cx + o.sign * 70 * k, mix(o.cy, o.cy - 62, k) + Math.sin(t * 1.3 + o.sign) * 5 * k];
export const LAYOUTS = [
  { name: "Hamsterpause", items: [{ t: "schweb", ruh: 9, on: 3.6 }] },
  { name: "Lampenladen", items: [{ t: "schweb", ruh: 6.4, on: 2.4 }, { t: "lampe", dx: 335, y: 352, r: 38, k: 0.95 }] },
  { name: "Sofa im Weg", items: [{ t: "schweb", ruh: 10, on: 5 }, { t: "sofa", dx: 0, y: 574, w: 200 }] },
];
export function make(i = 0) {
  const sx = (W - 464) / (1520 - 464), out = [];
  for (const it of LAYOUTS[i].items) for (const s of it.dx ? [1, -1] : [1]) out.push({ ...it, cx: W / 2 + s * (it.dx || 0) * sx, cy: it.y ?? G, x: W / 2 + s * (it.dx || 0) * sx, y: it.y ?? G, w: it.w || 0, h: it.y ? G - it.y : 0, r: it.r || 0, sign: s, block: it.t === "sofa", vx: 0, vy: 0 });
  return out;
}
/** Regel je Rechenschritt (nach dem normalen Schritt): hebt die Schwerkraft auf und zieht sanft auf Spielhöhe */
export function kraft(st, dt, PGv, BGv, inp = [{}, {}]) {
  const o = st.obs.find(x => x.t === "schweb"), k = schwebAt(o, st.el).k; if (k <= 0) return;
  const b = st.b;
  if (!b.fx && !b.stick) { b.vy += (-BGv + clamp((SW.ballY - b.y) * 1.6, -SW.ballA, SW.ballA) + (b.y < 200 ? SW.ballHoch : 0)) * k * dt; b.vy *= 1 - SW.ballD * k * dt; }
  st.p.forEach((p, i) => {
    if (p.bomb) return;
    const g = p.onG ? PGv : PGv * (p.vy > 0 ? 1.15 : 1);
    if (p.onG) { p.y -= 1.5; p.onG = false; p.vy = Math.min(p.vy, -60); p.coy = 0; }
    p.vy += (-g + clamp((SW.kopfY - p.y) * 5, -SW.kopfA, SW.kopfA) - (inp[i].j ? SW.schub : 0)) * k * dt; p.vy *= 1 - SW.kopfD * k * dt; if (p.y < SW.kopfMin && p.vy < 0) p.vy *= 1 - 14 * k * dt;
  });
}
export const schritt = (st, dt) => kraft(st, dt, 2268, 969);

// ---------- Kulisse, ruhend ----------
const rippe = (d, X, B) => y => M + d * (X + B * Math.cos((y - 60) / 520 * Math.PI / 2));   // gewölbte Spanten: das Zimmer ist eine Röhre
function spant(b, R, d, X, B, w, hell, dunkel) {
  const f = rippe(d, X, B), p = c => { for (let y = R.y0; y <= FT; y += 12) c.lineTo(f(y) - w / 2, y); c.lineTo(f(FT) - w / 2, FT + 2); for (let y = FT; y >= R.y0; y -= 12) c.lineTo(f(y) + w / 2, y); c.closePath(); };
  shape(b, p, linX(b, f(60) - w / 2 - 10, f(60) + w / 2 + 10, d > 0 ? [[0, hell], [1, dunkel]] : [[0, dunkel], [1, hell]]), L, 5);
  b.fillStyle = "rgba(44,26,86,.38)"; for (let y = Math.ceil(R.y0 / 74) * 74; y < FT; y += 74) { b.beginPath(); b.ellipse(f(y), y, 5, 5, 0, 0, TAU); b.fill(); }
}
function wand(b, R) {
  b.fillStyle = lin(b, R.y0, FT, [[0, "#3d2585"], [0.45, "#6340b4"], [1, "#8059cf"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, FT - R.y0);
  // Polsterung: gewölbte Reihen, je Feld oben Licht und unten Schatten
  const n = 13; for (let i = -n; i <= n; i++) for (let y = -280; y < FT; y += 76) {
    const x = M + i * 92 + ((y / 76 | 0) % 2) * 0, xx = x + (x - M) * 0.03 * Math.cos(y / 330);
    b.fillStyle = (i + Math.round(y / 76)) % 2 ? "rgba(255,255,255,.035)" : "rgba(30,10,80,.10)"; b.beginPath(); rr(b, xx - 44, y + 3, 88, 70, 16); b.fill();
    b.fillStyle = "rgba(24,8,70,.13)"; b.beginPath(); b.arc(xx + 46, y, 4.5, 0, TAU); b.fill();
  }
  // Decke: Kabel und Rohre im Schatten
  b.fillStyle = lin(b, R.y0, -110, [[0, "rgba(24,10,70,.75)"], [1, "rgba(24,10,70,0)"]]); b.fillRect(R.x0, R.y0, R.x1 - R.x0, -110 - R.y0);
  for (const [y, w, col, s] of [[-196, 26, "#4fae98", 30], [-164, 12, "#f0b93a", 44], [-228, 18, "#8a68d8", 22]]) { const p = () => { b.beginPath(); b.moveTo(R.x0, y + s); b.quadraticCurveTo(M, y - s * 1.4, R.x1, y + s); }; p(); b.lineWidth = w + 8; b.strokeStyle = L; b.stroke(); p(); b.lineWidth = w; b.strokeStyle = col; b.stroke(); b.save(); b.translate(0, -w * 0.22); p(); b.lineWidth = w * 0.22; b.strokeStyle = "rgba(255,255,255,.4)"; b.stroke(); b.restore(); }
  b.lineCap = "butt";
}
function brett(b, x0, x1, y) {
  b.fillStyle = "rgba(24,10,70,.35)"; b.fillRect(x0 + 8, y + 16, x1 - x0 - 16, 20);
  shape(b, box(x0, y, x1 - x0, 18, 6), "#f7cf5a", L, 5); b.fillStyle = "rgba(255,255,255,.5)"; b.fillRect(x0 + 8, y + 4, x1 - x0 - 16, 3);
}
function waschmaschine(b, x) {
  shape(b, box(x - 86, 172, 172, 156, 18), lin(b, 172, 328, [[0, "#e6fff2"], [1, "#9ddcc6"]]), L, 5);
  b.fillStyle = "rgba(44,26,86,.18)"; b.fillRect(x - 84, 204, 168, 4); shape(b, ell(x + 58, 189, 8), "#f7cf5a", L, 3.5); shape(b, box(x - 70, 182, 52, 13, 5), "#7d5fd0", L, 3.5);
  shape(b, ell(x, 266, 54), "#c9b6ff", L, 5); shape(b, ell(x, 266, 41), "#3f7fc9", L, 4);
}
function fensterchen(b, x, y, r) {
  shape(b, ell(x, y, r + 15), "#a9e8d2", L, 5); shape(b, ell(x, y, r), "#120c3c", L, 4);
  inside(b, ell(x, y, r - 2), () => { const q = rng(x | 0 || 5); b.fillStyle = "#fff"; for (let i = 0; i < 16; i++) { b.beginPath(); b.arc(x + q(-r, r), y + q(-r, r), q(0.9, 2.6), 0, TAU); b.fill(); } b.strokeStyle = "rgba(255,255,255,.22)"; b.lineWidth = 9; b.beginPath(); b.arc(x, y, r - 14, 3.5, 4.5); b.stroke(); });
}
function sessel(b, x) {
  const y = FT + 4;
  shape(b, c => { c.moveTo(x - 92, y); c.bezierCurveTo(x - 118, y - 70, x - 92, y - 100, x - 58, y - 104); c.bezierCurveTo(x - 50, y - 158, x + 50, y - 158, x + 58, y - 104); c.bezierCurveTo(x + 92, y - 100, x + 118, y - 70, x + 92, y); c.closePath(); }, lin(b, y - 150, y, [[0, "#ffd968"], [1, "#e49a2c"]]), L, 5);
  b.strokeStyle = "rgba(120,60,20,.35)"; b.lineWidth = 4; b.beginPath(); b.moveTo(x - 58, y - 100); b.quadraticCurveTo(x - 66, y - 50, x - 50, y - 6); b.moveTo(x + 58, y - 100); b.quadraticCurveTo(x + 66, y - 50, x + 50, y - 6); b.moveTo(x - 56, y - 56); b.quadraticCurveTo(x, y - 40, x + 56, y - 56); b.stroke();
}
function korb(b, x) {
  const y = FT + 2, p = c => { c.moveTo(x - 66, y - 82); c.lineTo(x + 66, y - 82); c.lineTo(x + 52, y); c.lineTo(x - 52, y); c.closePath(); };
  shape(b, ell(x - 30, y - 88, 30, 22), "#ff8f7a", L, 4); shape(b, ell(x + 26, y - 90, 34, 24), "#6fd9b6", L, 4); shape(b, ell(x, y - 96, 24, 20), "#fff3d0", L, 4);
  shape(b, p, "#d9a35c", L, 5); inside(b, p, () => { b.strokeStyle = "rgba(100,50,30,.45)"; b.lineWidth = 4; for (let k = -5; k < 8; k++) { b.beginPath(); b.moveTo(x + k * 22 - 40, y - 84); b.lineTo(x + k * 22 + 20, y); b.moveTo(x + k * 22 + 20, y - 84); b.lineTo(x + k * 22 - 40, y); b.stroke(); } });
  shape(b, box(x - 72, y - 92, 144, 16, 7), "#f0bd72", L, 4.5);
}
function boden(b, R, K) {
  b.fillStyle = "#79d6b5"; b.fillRect(R.x0, FT, R.x1 - R.x0, R.y1 - FT);
  b.save(); b.beginPath(); b.rect(R.x0, FT, R.x1 - R.x0, R.y1 - FT); b.clip();
  // Weiche Kacheln im Schachmuster, nach hinten schmaler
  const ys = [330, 352, 380, 416, 462, 520, 594, 690, 814];
  for (let i = 0; i < 8; i++) for (let k = -8; k < 24; k++) { const g = 1.5 + i * 0.45, u = k * W / 16, v = u + W / 16, a = ys[i] + g * 0.6, e = ys[i + 1] - g * 0.6; b.fillStyle = (i + k) & 1 ? "#a3efd0" : "#8be0c0"; b.beginPath(); b.moveTo(at(u, a) + g, a); b.lineTo(at(v, a) - g, a); b.lineTo(at(v, e) - g, e); b.lineTo(at(u, e) + g, e); b.closePath(); b.lineJoin = "round"; b.fill(); }
  // Runder Strickteppich genau im Mittelkreis
  for (const [k, col] of [[1.16, "#6a4bb8"], [1.1, "#ffd766"], [0.98, "#f6c648"], [0.78, "#ffdf85"], [0.56, "#f6c648"], [0.3, "#ffdf85"]]) { b.globalAlpha = 0.86; b.fillStyle = col; b.beginPath(); b.ellipse(M, 618, 134 * k, 86 * k, 0, 0, TAU); b.fill(); }
  b.globalAlpha = 1;
  b.fillStyle = lin(b, FT, FT + 120, [[0, "rgba(44,26,110,.42)"], [1, "rgba(44,26,110,0)"]]); b.fillRect(R.x0, FT, R.x1 - R.x0, 120);
  // Erdlicht aus dem Fenster und warme Lampenkreise
  glow(b, M, 400, 420, "190,236,255", 0.55, 0.3); for (const d of [-1, 1]) glow(b, M + d * 700, 520, 330, "255,236,140", 0.55, 0.3);
  b.restore();
  K.fieldLines(b, "rgba(255,255,255,.95)", R);
  shape(b, box(R.x0 - 20, FT - 13, R.x1 - R.x0 + 40, 17, 2), "#4a2f96", L, 4);
  K.front(b, R, "", "#1f3d63", "", true);
}
function fenster(b) {
  // Schein der Erde auf der Wand, Sockel, Rahmen
  glow(b, M, WY, 470, "150,215,255", 0.55);
  shape(b, c => { c.moveTo(M - 236, FT); c.lineTo(M - 196, 206); c.quadraticCurveTo(M, 330, M + 196, 206); c.lineTo(M + 236, FT); c.closePath(); }, lin(b, 200, FT, [[0, "#bff3de"], [1, "#5fb99c"]]), L, 6);
  shape(b, ell(M, WY, RF), linX(b, M - RF, M + RF, [[0, "#d8fff0"], [0.5, "#a6ead2"], [1, "#6cc5a9"]]), L, 7);
  shape(b, ell(M, WY, RF - 29), "#33206e", L, 5);
  for (const d of [-1, 1]) { b.strokeStyle = "rgba(255,255,255,.65)"; b.lineWidth = 5; b.beginPath(); b.arc(M, WY, RF - 7, d < 0 ? 3.5 : 5.2, d < 0 ? 4.3 : 5.5); b.stroke(); }
}

// ---------- Fensterblick ----------
function blick(c, t) {
  inside(c, ell(M, WY, RI + 4), () => {
    blit(c, layer("st2-all", -186, -186, 186, 186, b => {
      b.fillStyle = lin(b, -186, 186, [[0, "#0d0a34"], [0.6, "#1c2b78"], [1, "#2b62b8"]]); b.fillRect(-190, -190, 380, 380);
      const q = rng(41); for (let i = 0; i < 70; i++) { b.fillStyle = i % 7 ? "rgba(255,255,255,.8)" : "#ffe58a"; b.beginPath(); b.arc(q(-186, 186), q(-186, 40), q(0.8, 2.6), 0, TAU); b.fill(); }
      shape(b, ell(96, -92, 19), "#fff1c4", null); b.fillStyle = "rgba(190,160,120,.4)"; b.beginPath(); b.arc(90, -96, 5, 0, TAU); b.arc(102, -84, 3.5, 0, TAU); b.fill();
      glow(b, -20, 176, 268, "120,220,255", 1);
    }), M, WY);
    const ex = M - 20, ey = WY + 176, r = 214;
    inside(c, ell(ex, ey, r), () => {
      const l = layer("st2-erde", 0, -r, 900, 40, b => {
        b.fillStyle = "#2f93e6"; b.fillRect(-5, -r - 5, 910, r + 60);
        const land = [[120, -120, 74, 40], [190, -86, 60, 46], [70, -80, 40, 26], [430, -150, 90, 32], [500, -104, 66, 50], [390, -98, 34, 20], [720, -134, 64, 42], [780, -80, 44, 44], [650, -76, 34, 20]];
        for (const [grow, col] of [[7, "#8fe0f2"], [0, "#58c46c"]]) { b.fillStyle = col; for (const [x, y, w, h] of land) for (const o of [-900, 0, 900]) { b.beginPath(); b.ellipse(x + o, y, w + grow, h + grow, 0.25, 0, TAU); b.fill(); } }
        b.fillStyle = "#f3d27c"; for (const [x, y, w, h] of [[200, -84, 30, 20], [500, -92, 34, 18]]) { b.beginPath(); b.ellipse(x, y, w, h, 0.2, 0, TAU); b.fill(); }
        b.fillStyle = "rgba(255,255,255,.93)"; for (const [x, y, w] of [[40, -150, 60], [280, -112, 80], [320, -170, 60], [590, -162, 74], [600, -84, 58], [840, -128, 70]]) for (const [dx, dy, k] of [[0, 0, 1], [w * 0.5, -9, 0.6], [-w * 0.55, 7, 0.6]]) for (const o of [0, -900]) { b.beginPath(); b.ellipse(x + dx + o, y + dy, w * k, 10 * k + 3, 0, 0, TAU); b.fill(); }
      });
      const off = (t * 9) % 900; for (const o of [0, 900]) blit(c, l, ex - r - off + o, ey);
      blit(c, layer("st2-erdlicht", -220, -220, 220, 20, b => { const g = b.createRadialGradient(-50, -60, 60, 0, 0, 216); g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(0.72, "rgba(20,30,120,0)"); g.addColorStop(1, "rgba(18,20,100,.5)"); b.fillStyle = g; b.fillRect(-220, -220, 440, 240); b.strokeStyle = "rgba(190,246,255,.95)"; b.lineWidth = 7; b.beginPath(); b.arc(0, 0, 212, Math.PI, TAU); b.stroke(); }), ex, ey);
    });
  });
}

// ---------- Laufrad und Hamster ----------
const GELB = "#ffcf3f";
function rad(c, ang, wackel) {
  c.save(); c.translate(M, WY + wackel); c.rotate(ang);
  blit(c, layer("st2-rad", -RW - 6, -RW - 6, RW + 6, RW + 6, b => {
    b.beginPath(); b.arc(0, 0, (RW + RI) / 2, 0, TAU); b.lineWidth = RW - RI; b.strokeStyle = "#4a2f96"; b.stroke();
    b.lineWidth = 14; b.strokeStyle = L; b.beginPath(); for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; b.moveTo(Math.cos(a) * RI, Math.sin(a) * RI); b.lineTo(Math.cos(a) * RW, Math.sin(a) * RW); } b.stroke();
    b.lineWidth = 7; for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; b.strokeStyle = k % 7 ? "#fff0b0" : "#ff7d6b"; b.beginPath(); b.moveTo(Math.cos(a) * RI, Math.sin(a) * RI); b.lineTo(Math.cos(a) * RW, Math.sin(a) * RW); b.stroke(); }
    for (const [r, w] of [[RW - 4, 7], [RI + 2, 8]]) { b.beginPath(); b.arc(0, 0, r, 0, TAU); b.lineWidth = w + 8; b.strokeStyle = L; b.stroke(); b.lineWidth = w; b.strokeStyle = GELB; b.stroke(); }
  }));
  c.restore();
}
const F1 = "#f59a3c", F2 = "#fff4de", F3 = "#c96a22";
const hamsterBild = b => {
  shape(b, ell(-74, -44, 13, 10, -0.4), "#ffc79b", L, 4);
  for (const x of [14, 58]) { shape(b, ell(x, -112, 17, 18, x < 30 ? -0.35 : 0.35), F1, L, 5); shape(b, ell(x, -110, 9, 10), "#ffb3a8", null); }
  const p = c => { c.moveTo(-72, -46); c.bezierCurveTo(-74, -98, -30, -112, 0, -108); c.bezierCurveTo(20, -124, 58, -124, 74, -104); c.bezierCurveTo(94, -82, 92, -52, 74, -40); c.bezierCurveTo(56, -4, -56, 2, -72, -46); c.closePath(); };
  shape(b, p, F1, L, 6);
  inside(b, p, () => {
    b.fillStyle = F2; b.beginPath(); b.ellipse(8, -14, 62, 28, -0.1, 0, TAU); b.ellipse(50, -56, 40, 26, 0, 0, TAU); b.fill();
    b.fillStyle = F3; b.beginPath(); b.ellipse(-36, -96, 40, 13, -0.35, 0, TAU); b.fill();
    b.fillStyle = "rgba(255,255,255,.28)"; b.beginPath(); b.ellipse(-46, -66, 8, 18, 0.5, 0, TAU); b.fill();
    b.save(); b.translate(38, -106); b.rotate(0.04); b.fillStyle = L; b.fillRect(-60, -7, 130, 21); b.fillStyle = "#5fe0bb"; b.fillRect(-60, -3, 130, 13); b.restore();   // Schweißband
  });
  b.lineWidth = 6; b.strokeStyle = L; b.beginPath(); p(b); b.stroke();
  b.fillStyle = "rgba(255,120,120,.6)"; for (const x of [20, 82]) { b.beginPath(); b.ellipse(x, -57, 9, 7, 0, 0, TAU); b.fill(); }
};
const kern = (c, x, y, k, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); shape(c, q => { q.moveTo(0, -17); q.quadraticCurveTo(14, 2, 0, 15); q.quadraticCurveTo(-14, 2, 0, -17); q.closePath(); }, "#fff6dc", L, 4); c.fillStyle = "#4a3a78"; c.fillRect(-5.5, -4, 3, 12); c.fillRect(2.5, -4, 3, 12); c.restore(); };
/** pose: lauf 0..1 (Tempo), müde 0..1, schweb 0..1, jubel 0..1 */
function hamster(c, x, y, dir, rot, P, t, look, k = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(dir * k, k); c.translate(0, 50 * P.schweb);
  const ph = P.weg * 15, pfote = (px, py, a, col = "#ffc79b") => { c.save(); c.translate(px, py); c.rotate(a); shape(c, ell(4, 0, 17, 9.5), col, L, 4.5); c.restore(); };
  const sch = P.schweb, amp = (P.jubel ? 7 : 26) * (1 - sch) * (1 - 0.5 * P.muede), l = i => Math.sin(ph + i * Math.PI / 2 * 1.3) * amp, h = i => Math.max(0, Math.cos(ph + i * Math.PI / 2 * 1.3)) * amp * 0.5;
  pfote(-34 + l(1), -4 - h(1), sch * 0.9, "#e9a878"); pfote(36 + l(3), -4 - h(3), sch * -0.7, "#e9a878");
  c.save(); c.translate(0, sch ? 0 : -Math.abs(Math.sin(ph)) * 7 * (1 - P.muede) + P.muede * 8); c.scale(1 + P.muede * 0.04, 1 - P.muede * 0.07);
  blit(c, layer("st2-hamster", -96, -140, 100, 10, hamsterBild));
  if (!sch && P.muede < 0.4 && !P.jubel) { c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 5; c.lineCap = "round"; for (const [yy, i] of [[-84, 0], [-60, 1], [-34, 2]]) { const q = (P.weg * 2.2 + i * 0.37) % 1; c.beginPath(); c.moveTo(-92 - q * 16, yy); c.lineTo(-92 - q * 16 - 22 * (1 - q), yy); c.stroke(); } }
  // Gesicht
  const zu = P.schlaf, halb = P.muede > 0.25 && !zu, gaehn = P.muede > 0.45 && !zu ? Math.sin(clamp((P.muede - 0.45) / 0.55, 0, 1) * Math.PI) : 0;
  for (const ex of [36, 68]) {
    if (P.jubel) { c.beginPath(); c.arc(ex, -72, 9, Math.PI + 0.1, TAU - 0.1); c.lineWidth = 5.5; c.strokeStyle = L; c.stroke(); continue; }
    if (zu) { c.beginPath(); c.arc(ex, -78, 8, 0.15, Math.PI - 0.15); c.lineWidth = 5; c.strokeStyle = L; c.stroke(); continue; }
    shape(c, ell(ex, -78, 10.5, P.jubel || P.wach ? 13.5 : 12), "#1d1430", null); c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + 3 * look[0] * dir - 1, -82 + 3 * look[1], 4, 0, TAU); c.arc(ex + 3, -73, 1.8, 0, TAU); c.fill();
    if (halb) { c.fillStyle = F1; c.beginPath(); c.ellipse(ex, -86, 13, 5 + 7 * P.muede, 0, 0, TAU); c.fill(); c.strokeStyle = L; c.lineWidth = 4; c.beginPath(); c.moveTo(ex - 11, -81 + 3 * P.muede); c.lineTo(ex + 11, -81 + 3 * P.muede); c.stroke(); }
  }
  shape(c, ell(52, -65, 6, 4.5), "#ff7f8f", L, 3);
  if (P.jubel) { shape(c, q => { q.moveTo(36, -57); q.lineTo(68, -57); q.quadraticCurveTo(66, -32, 52, -32); q.quadraticCurveTo(38, -32, 36, -57); q.closePath(); }, "#8c2f4f", L, 4); c.fillStyle = "#ff8fa0"; c.beginPath(); c.ellipse(52, -39, 8, 5, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(46, -56, 12, 7); }
  else if (gaehn > 0.1 || P.wach) { const g = P.wach ? 0.5 : gaehn; shape(c, ell(52, -48, 8 + 5 * g, 4 + 12 * g), "#8c2f4f", L, 4); c.fillStyle = "#ff8fa0"; c.beginPath(); c.ellipse(52, -43 + 6 * g, 6, 4 * g, 0, 0, TAU); c.fill(); }
  else { c.lineWidth = 4; c.strokeStyle = L; c.beginPath(); c.moveTo(52, -60); c.quadraticCurveTo(50, -51, 42, -53); c.moveTo(52, -60); c.quadraticCurveTo(54, -51, 62, -53); c.stroke(); }
  c.restore();
  if (sch > 0.3 && !P.jubel) { kern(c, 52, -26, 1.25, 0.3); pfote(34, -26, -0.5); pfote(72, -26, 3.6); }
  else if (P.jubel) { pfote(24, -34, -2.2); pfote(84, -40, -1); }
  pfote(-46 + l(0), -2 - h(0), sch * 0.6); if (sch <= 0.3) pfote(28 + l(2), -2 - h(2), 0); else pfote(-16, -2, 0.5);
  if (P.muede > 0.1 && !zu) for (const i of [0, 1]) { const q = (t * 0.9 + i * 0.5) % 1; c.globalAlpha = 1 - q; shape(c, ell(-4 - q * 34 - i * 12, -124 - Math.sin(q * 3) * 22, 5.5, 7.5, 0.5), "#8fe6ff", L, 3); c.globalAlpha = 1; }
  c.restore();
}
const LEDS = 26;
function lichterring(c, S, t, g, i, calm) {
  const an = S.k > 0 ? "#c9a6ff" : S.warn > 0 ? "#ff9d2e" : "#ffe36b", rgb = S.k > 0 ? "190,140,255" : S.warn > 0 ? "255,150,40" : "255,220,90";
  const jub = g < 3.4 && !calm;
  for (let k = 0; k < LEDS; k++) {
    const a = (k + 0.5) / LEDS * TAU, von = Math.min(a, TAU - a) / Math.PI, x = M + Math.sin(a) * (RF - 16), y = WY - Math.cos(a) * (RF - 16);
    let on = von > 1 - S.ladung - 0.02, col = an;
    if (S.warn > 0) on = calm || S.blink > 0.5;      // alle zusammen, 1,25-mal je Sekunde
    if (jub) { on = (k + Math.floor(g * 5)) % 3 !== 0; col = i ? "#38dcf5" : "#ff7a2c"; }
    if (on) { c.fillStyle = jub ? (i ? "rgba(56,220,245,.35)" : "rgba(255,122,44,.35)") : `rgba(${rgb},.38)`; c.beginPath(); c.arc(x, y, jub ? 19 : 15, 0, TAU); c.fill(); }
    shape(c, ell(x, y, jub && on ? 10 : 8), on ? col : "#4c8f85", L, 3.5); if (on) { c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(x - 2, y - 2, 2.4, 0, TAU); c.fill(); }
  }
}
/** Warnlampe und Pfeilanzeige auf den Spanten: Pfeil nach unten = Schwerkraft an, nach oben = alles schwebt */
function anzeige(c, d, S, t, calm) {
  const x = rippe(d, 268, 44)(84), y = 104, warn = S.warn > 0, hell = warn ? (calm ? 1 : S.blink) : 0;
  if (hell > 0.02) glow(c, x, y - 84, 190, "255,150,40", 0.8 * hell);
  shape(c, box(x - 33, y - 66, 66, 16, 6), "#4a2f96", L, 4.5);
  shape(c, q => { q.moveTo(x - 24, y - 66); q.lineTo(x - 24, y - 86); q.arc(x, y - 86, 24, Math.PI, 0); q.lineTo(x + 24, y - 66); q.closePath(); }, warn ? `rgb(255,${Math.round(110 + 90 * hell)},${Math.round(30 + 50 * hell)})` : S.k > 0 ? "#b98cff" : "#c9793a", L, 5);
  c.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * hell})`; c.beginPath(); c.ellipse(x - 8, y - 92, 6, 11, 0.4, 0, TAU); c.fill();
  // Schirm
  const col = S.k > 0.02 ? "#d9b8ff" : warn ? "#ffc23d" : "#7dffcf"; shape(c, box(x - 41, y - 44, 82, 92, 14), "#fff3cf", L, 5); shape(c, box(x - 31, y - 34, 62, 72, 9), "#22154d", L, 4);
  const auf = S.k > 0.02 || warn, hub = calm ? 0 : S.k > 0.02 ? -(t * 26 % 14) + 7 : 0;
  c.save(); c.translate(x, y + 2 + hub); c.scale(1, auf ? -1 : 1); c.globalAlpha = warn && !calm ? 0.35 + 0.65 * S.blink : 1; c.fillStyle = col; c.beginPath(); c.moveTo(0, 26); c.lineTo(-22, 2); c.lineTo(-9, 2); c.lineTo(-9, -24); c.lineTo(9, -24); c.lineTo(9, 2); c.lineTo(22, 2); c.closePath(); c.fill(); c.restore();
}

// ---------- Loser Kram: liegt, bis der Hamster Pause macht ----------
const blattP = (l, w) => c => { c.moveTo(0, 0); c.quadraticCurveTo(l * 0.45, -w, l, 0); c.quadraticCurveTo(l * 0.45, w, 0, 0); c.closePath(); };
const blaetter = (b, list) => { for (const [x, y, a, l, w, col] of list) { b.save(); b.translate(x, y); b.rotate(a); shape(b, blattP(l, w), col, L, 4); b.strokeStyle = "rgba(230,255,220,.5)"; b.lineWidth = 3; b.beginPath(); b.moveTo(l * 0.12, 0); b.lineTo(l * 0.8, 0); b.stroke(); b.restore(); } };
const topf = (b, w, h, col) => { shape(b, poly([[-w / 2, -h], [w / 2, -h], [w * 0.36, 0], [-w * 0.36, 0]]), col, L, 5); shape(b, box(-w / 2 - 6, -h - 6, w + 12, 17, 6), shade(col, 0.25), L, 4.5); b.fillStyle = "#fff"; b.globalAlpha = 0.35; b.fillRect(-w * 0.34, -h + 16, 7, h - 24); b.globalAlpha = 1; };
// Bilder: Nullpunkt = Mitte der Standfläche
const BILD = {
  tube: [-44, -136, 44, 6, b => { // Zahnpasta steht auf dem Deckel
    shape(b, box(-19, -28, 38, 28, 6), "#8d68e6", L, 5); const p = c => { c.moveTo(-30, -28); c.lineTo(30, -28); c.lineTo(38, -118); c.lineTo(-38, -118); c.closePath(); };
    shape(b, p, "#fffaf0", L, 5); inside(b, p, () => { b.fillStyle = "#5fe0bb"; b.beginPath(); b.moveTo(-40, -92); b.quadraticCurveTo(-8, -110, 8, -78); b.quadraticCurveTo(20, -52, 44, -66); b.lineTo(44, -44); b.quadraticCurveTo(8, -34, -8, -64); b.quadraticCurveTo(-18, -84, -40, -70); b.fill(); }); shape(b, box(-41, -131, 82, 17, 4), "#5fe0bb", L, 5); shape(b, star(10, -46, 5, 12), "#ffcf3f", null); }],
  becher: [-38, -146, 60, 6, b => {
    for (const [x, a, col] of [[-6, -0.16, "#ff7d6b"], [10, 0.22, "#8d68e6"]]) { b.save(); b.translate(x, -40); b.rotate(a); shape(b, box(-5, -84, 10, 90, 5), col, L, 4); shape(b, box(-7, -100, 22, 28, 4), "#fffaf0", L, 4); b.strokeStyle = "#8fdcff"; b.lineWidth = 3; b.beginPath(); for (const y of [-93, -86, -79]) { b.moveTo(6, y); b.lineTo(13, y); } b.stroke(); b.restore(); }
    shape(b, box(-32, -60, 64, 60, 10), "#ffcf3f", L, 5); b.fillStyle = "#fff"; b.beginPath(); b.arc(0, -30, 10, 0, TAU); b.arc(-20, -44, 5, 0, TAU); b.arc(19, -16, 6, 0, TAU); b.fill(); }],
  ente: [-62, -100, 66, 6, b => {
    shape(b, c => { c.moveTo(-56, -52); c.quadraticCurveTo(-40, -40, -20, -46); c.quadraticCurveTo(20, -50, 46, -40); c.quadraticCurveTo(54, 0, 6, 0); c.quadraticCurveTo(-52, 2, -56, -52); c.closePath(); }, "#ffd63f", L, 5); shape(b, ell(22, -64, 29), "#ffe06a", L, 5); shape(b, ell(56, -58, 14, 8), "#ff8a3d", L, 4); shape(b, ell(30, -72, 6), "#1d1430", null); b.fillStyle = "#fff"; b.beginPath(); b.arc(32, -74, 2.2, 0, TAU); b.fill(); b.strokeStyle = "#d9952a"; b.lineWidth = 4; b.beginPath(); b.arc(-8, -28, 18, 0.2, 2.6); b.stroke(); }],
  rolle: [-46, -62, 46, 6, b => { // gerollte Handtücher
    for (const [x, y, col] of [[-22, -18, "#b79bff"], [22, -18, "#ff9a86"], [0, -45, "#8ff0cf"]]) { shape(b, ell(x, y, 19), col, L, 4.5); b.strokeStyle = "rgba(255,255,255,.85)"; b.lineWidth = 4; b.beginPath(); b.arc(x, y, 9, 0.4, 5.4); b.stroke(); } }],
  monstera: [-90, -150, 90, 6, b => { blaetter(b, [[0, -56, -2.75, 78, 26, "#2f9a6d"], [0, -56, -0.4, 80, 27, "#2f9a6d"], [0, -56, -2.2, 84, 28, "#43b87c"], [0, -56, -0.95, 86, 28, "#43b87c"], [0, -56, -1.55, 90, 28, "#5ccf8c"]]); topf(b, 66, 58, "#ff8f7a"); }],
  kanne: [-74, -92, 74, 6, b => { shape(b, ell(-36, -42, 26, 28), null, L, 15); shape(b, ell(-36, -42, 26, 28), null, "#6d4fc4", 6); shape(b, poly([[20, -20], [62, -72], [70, -64], [30, -4]]), "#9b7bf0", L, 5); shape(b, box(-34, -66, 66, 66, 12), "#9b7bf0", L, 5); shape(b, ell(66, -72, 13, 7, 0.8), "#ffcf3f", L, 4); b.fillStyle = "rgba(255,255,255,.45)"; b.beginPath(); rr(b, -24, -56, 8, 40, 4); b.fill(); }],
  tomate: [-60, -146, 60, 6, b => { b.strokeStyle = L; b.lineWidth = 10; b.beginPath(); b.moveTo(0, -46); b.quadraticCurveTo(-6, -90, 2, -132); b.stroke(); b.strokeStyle = "#3faa6e"; b.lineWidth = 5; b.stroke(); blaetter(b, [[0, -76, -2.7, 46, 15, "#43b87c"], [0, -84, -0.4, 46, 15, "#43b87c"], [0, -106, -2.4, 42, 14, "#5ccf8c"], [2, -118, -0.8, 40, 14, "#5ccf8c"]]); for (const [x, y] of [[-26, -66], [30, -72], [-20, -106]]) { shape(b, ell(x, y, 12), "#ff5a4a", L, 4); b.fillStyle = "#fff"; b.beginPath(); b.arc(x - 4, y - 4, 3, 0, TAU); b.fill(); } topf(b, 56, 46, "#5fd0b0"); }],
  glas: [-62, -140, 62, 6, b => { // Kerne: Futter für den Antrieb
    shape(b, box(-54, -116, 108, 116, 22), "rgba(214,246,255,.55)", L, 5); inside(b, box(-50, -112, 100, 108, 18), () => { b.fillStyle = "#e7bf7c"; b.fillRect(-54, -76, 108, 80); const q = rng(12); for (let i = 0; i < 26; i++) kern(b, q(-46, 46), q(-78, -6), 0.72, q(-1.5, 1.5)); }); b.fillStyle = "rgba(255,255,255,.75)"; b.beginPath(); rr(b, -42, -100, 9, 70, 5); b.fill(); shape(b, box(-50, -134, 100, 24, 8), "#8d68e6", L, 5); }],
  buecher: [-70, -78, 70, 6, b => { for (const [x, y, w, col] of [[0, -24, 120, "#6d4fc4"], [6, -46, 104, "#3fb594"], [-4, -68, 112, "#ff8f7a"]]) { shape(b, box(x - w / 2, y, w, 23, 5), col, L, 4.5); b.fillStyle = "#fff6dc"; b.fillRect(x + w / 2 - 22, y + 5, 20, 13); b.fillStyle = "rgba(255,255,255,.55)"; b.fillRect(x - w / 2 + 12, y + 7, 8, 9); } }],
  tasse: [-40, -58, 58, 6, b => { shape(b, ell(34, -26, 14, 15), null, L, 14); shape(b, ell(34, -26, 14, 15), null, "#ff7d6b", 5); shape(b, box(-32, -52, 64, 52, 12), "#ff7d6b", L, 5); b.fillStyle = "#fff3d0"; b.beginPath(); b.arc(-8, -26, 9, 0, TAU); b.arc(8, -26, 9, 0, TAU); b.fill(); b.beginPath(); b.moveTo(-17, -24); b.lineTo(17, -24); b.lineTo(0, -6); b.fill(); }],
  kissen: [-62, -84, 62, 6, b => { shape(b, c => { c.moveTo(-52, -74); c.quadraticCurveTo(0, -62, 52, -74); c.quadraticCurveTo(42, -38, 52, -2); c.quadraticCurveTo(0, -14, -52, -2); c.quadraticCurveTo(-42, -38, -52, -74); c.closePath(); }, "#5fd6b4", L, 5); shape(b, star(0, -38, 9, 21), "#fff6dc", null); }],
  schlappe: [-52, -44, 56, 6, b => { shape(b, box(-46, -13, 96, 13, 6), "#fff3d0", L, 4.5); shape(b, c => { c.moveTo(-2, -10); c.quadraticCurveTo(4, -40, 28, -36); c.quadraticCurveTo(52, -32, 49, -10); c.closePath(); }, "#ff8f7a", L, 5); for (const x of [18, 34]) shape(b, ell(x, -36, 5, 13, x < 25 ? -0.2 : 0.3), "#ffb8aa", L, 3.5); b.fillStyle = L; b.beginPath(); b.arc(38, -22, 3, 0, TAU); b.fill(); }],
};
// Name, Ort (Abstand zur Feldmitte), Standhöhe, Ziel im Schweben (dx, dy, Drehung)
const KRAM = [
  ["becher", -700, 136, 26, -70, -0.7], ["tube", -606, 136, 30, -96, 1.15], ["ente", -492, 136, -8, -104, -0.6], ["rolle", -386, 136, 24, -74, 0.9],
  ["monstera", 402, 136, -30, -70, 0.45], ["kanne", 536, 136, 6, -104, -0.8], ["tomate", 676, 136, 10, -62, -0.5],
  ["glas", 414, FT + 2, -14, -52, -0.4], ["buecher", 742, FT + 2, 18, -40, 0.35], ["tasse", 738, FT - 66, -26, -92, -1.1], ["kissen", 566, FT - 50, -8, -76, 0.8], ["schlappe", -312, FT + 2, -14, -92, 0.9],
];
function kram(c, S, t, g, calm, lite) {
  const hopp = i => (g < 1.5 && !calm ? Math.max(0, Math.sin((g * 7 - i * 0.35))) * 34 * Math.exp(-g * 1.8) : 0), k = S.ding;
  KRAM.forEach(([n, x, y, dx, dy, rot], i) => {
    const m = BILD[n], h = (m[1] + m[3]) / 2, bx = calm ? 0 : Math.sin(t * 0.9 + i * 2.1) * 12 * k, by = calm ? 0 : Math.sin(t * 1.25 + i * 1.3) * 14 * k;
    const zitter = S.warn > 0 && !calm ? Math.sin(t * 22 + i) * 1.6 * S.warn : 0;
    c.save(); c.translate(M + wx(x) + dx * k + bx + zitter, y + dy * k + by - hopp(i) + h); c.rotate(rot * k + (calm ? 0 : Math.sin(t * 0.7 + i) * 0.12 * k));
    if (n === "tube" && k > 0.05) paste(c, k, t, -h);
    c.translate(0, -h); if (n === "schlappe") c.scale(1.35, 1.35); blit(c, layer("st2-" + n, ...m)); c.restore();
  });
  if (g < 2.4 && !calm) for (let i = 0; i < 14; i++) { const e = g - i * 0.045; if (e < 0 || e > 1.7) continue; kern(c, M + wx(414) + (i % 7 - 3) * 62 * e, 196 - (560 + (i * 97) % 190) * e + 430 * e * e, 1.1, e * 5 + i); }
  // Tee wird zu Kugeln, Kerne entwischen
  if (k > 0.05) {
    const tx = M + wx(738), ty = FT - 150;
    for (let i = 0; i < 4; i++) { const r = [21, 13, 9, 6][i] * k, x = tx - 74 * k - i * 26 + Math.sin(t * 1.2 + i * 2) * 9, y = ty - 40 * k - i * 24 + Math.cos(t * 1.4 + i) * 9, w = Math.sin(t * 3 + i) * 0.1; shape(c, ell(x, y, r * (1 + w), r * (1 - w)), "#d9853a", L, 4); c.fillStyle = "rgba(255,240,200,.85)"; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.16, -0.6, 0, TAU); c.fill(); }
    if (!lite) for (let i = 0; i < 5; i++) kern(c, M + wx(414) - 40 + i * 26 + Math.sin(t + i * 2) * 12, 176 - k * (30 + (i * 53) % 80) + Math.cos(t * 1.1 + i) * 9, 0.85 * k, t * 0.5 + i);
  }
}
function paste(c, k, t, oy) { // Zahnpasta-Schlange aus der Tube
  const p = () => { c.beginPath(); for (let i = 0; i <= 22; i++) { const u = i / 22, y = oy + u * 132 * k, x = Math.sin(u * 9 - t * 1.6) * 24 * u; if (i) c.lineTo(x, y); else c.moveTo(x, y); } };
  c.lineCap = "round"; p(); c.lineWidth = 25; c.strokeStyle = L; c.stroke(); p(); c.lineWidth = 16; c.strokeStyle = "#fffaf0"; c.stroke(); p(); c.lineWidth = 5; c.strokeStyle = "#5fe0bb"; c.stroke();
}
const SOCKEN = [["#ff7d6b", "#fff3d0"], ["#5fe0bb", "#6d4fc4"], ["#ffcf3f", "#ff7d6b"], ["#fff3d0", "#5fe0bb"], ["#b79bff", "#ffcf3f"]];
function leine(c, S, t, g, calm) { // Socken hängen; ohne Schwerkraft stehen sie kopf
  const x0 = M - wx(762), x1 = M - wx(330), y0 = -98, k = S.ding, sag = mix(26, -10, k);
  c.lineWidth = 9; c.strokeStyle = L; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + sag * 2, x1, y0); c.stroke(); c.lineWidth = 4; c.strokeStyle = "#fff3d0"; c.stroke();
  SOCKEN.forEach(([a, b2], i) => {
    const u = (i + 0.75) / 5.5, x = mix(x0, x1, u), y = y0 + sag * 4 * u * (1 - u), z = calm ? 0 : 1;
    const w = z * (Math.sin(t * 1.3 + i) * 0.06 + (g < 2 ? Math.sin(g * 13 + i) * 0.5 * Math.exp(-g * 1.6) : 0)) + k * (2.75 + z * Math.sin(t * 1.5 + i * 0.9) * 0.3);
    c.save(); c.translate(x, y); c.rotate(w);
    blit(c, layer("st2-socke" + i, -34, -8, 58, 100, b => {
      const p = q => { q.moveTo(-19, 4); q.lineTo(19, 4); q.lineTo(19, 48); q.quadraticCurveTo(22, 54, 38, 58); q.quadraticCurveTo(54, 66, 46, 82); q.quadraticCurveTo(40, 92, 18, 90); q.quadraticCurveTo(-18, 88, -19, 58); q.closePath(); };
      shape(b, p, a, L, 5); inside(b, p, () => { b.fillStyle = b2; b.fillRect(-24, 0, 60, 16); b.fillRect(-24, 26, 44, 9); b.beginPath(); b.arc(48, 78, 19, 0, TAU); b.arc(-14, 86, 17, 0, TAU); b.fill(); }); b.lineWidth = 5; b.strokeStyle = L; b.beginPath(); p(b); b.stroke(); shape(b, box(-5, -7, 10, 22, 3), "#f0bd72", L, 3.5);
    })); c.restore();
  });
}
/** Hängelampe: Schirm hängt, in der Schwebe treibt sie hoch und das Kabel wird schlaff */
function lampe(c, x, y, k, t, ph, oben, sc = 1) {
  const lx = x + Math.sin(t * 0.8 + ph) * (4 + 22 * k), ly = y, r = Math.sin(t * 0.9 + ph) * (0.03 + 0.4 * k);
  const p = () => { c.beginPath(); c.moveTo(x, oben); c.bezierCurveTo(x + 60 * k * Math.sin(ph + 1), mix(oben, ly, 0.35), x - 90 * k * Math.sin(ph + 1), mix(oben, ly, 0.7), lx, ly - 40 * sc); };
  p(); c.lineWidth = 10; c.strokeStyle = L; c.stroke(); p(); c.lineWidth = 4; c.strokeStyle = "#5fe0bb"; c.stroke();
  c.save(); c.translate(lx, ly); c.rotate(r); c.scale(sc, sc);
  blit(c, layer("st2-lampe", -130, -96, 130, 156, b => { glow(b, 0, 30, 120, "255,226,120", 0.7); shape(b, ell(0, 24, 20), "#fff8d8", L, 4.5); shape(b, box(-13, -50, 26, 24, 6), "#8d68e6", L, 5); shape(b, c2 => { c2.moveTo(-66, 24); c2.quadraticCurveTo(-60, -34, 0, -34); c2.quadraticCurveTo(60, -34, 66, 24); c2.quadraticCurveTo(0, 36, -66, 24); c2.closePath(); }, lin(b, -34, 26, [[0, "#ffdf6a"], [1, "#f2ab2c"]]), L, 5.5); b.strokeStyle = "rgba(255,255,255,.75)"; b.lineWidth = 7; b.beginPath(); b.moveTo(-44, 6); b.quadraticCurveTo(-38, -16, -18, -21); b.stroke(); }));
  c.restore();
}
function ampel(c, x, S, t) { // Hängepflanze: Ranken heben sich
  const k = S.ding, y = -92 - 20 * k, sw = Math.sin(t * 0.8) * (3 + 10 * k);
  c.lineWidth = 4; c.strokeStyle = "#fff3d0"; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(x, -290); c.quadraticCurveTo(x + d * 40 * k, -140, x + sw + d * 36, y); } c.stroke();
  for (let i = 0; i < 6; i++) {
    const d = i % 2 ? 1 : -1, n = 3 + (i % 3), a0 = Math.PI / 2 - d * (0.22 + (i >> 1) * 0.12); let px = x + sw + d * (12 + (i >> 1) * 11), py = y + 14, a = a0; const pts = [[px, py]];
    for (let j = 1; j <= n; j++) { a = a0 - d * k * (0.5 + j * 0.36) + Math.sin(t * 1.4 + j * 0.8 + i) * (0.06 + 0.16 * k); px += Math.cos(a) * 19; py += Math.sin(a) * 19; pts.push([px, py, a]); }
    c.beginPath(); pts.forEach(([u, v], j) => (j ? c.lineTo(u, v) : c.moveTo(u, v))); c.lineWidth = 8; c.strokeStyle = L; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = "#5ccf8c"; c.stroke();
    for (let j = 1; j < pts.length; j++) { const [u, v, w] = pts[j]; for (const s of [-1, 1]) shape(c, ell(u + Math.cos(w + s * 1.2) * 11, v + Math.sin(w + s * 1.2) * 11, 11, 7, w + s * 0.8), j % 2 ? "#43b87c" : "#66d795", L, 3); }
  }
  c.save(); c.translate(x + sw, y + 34); blit(c, layer("st2-ampel", -56, -56, 56, 8, b => topf(b, 78, 42, "#ffcf3f"))); c.restore();
}
/** Lichtleiste an der hinteren Bodenkante: Der Strom läuft vom Laufrad nach außen, in der Pause bleibt er stehen */
function leiste(c, S, t, x0, x1, calm) {
  const warn = S.warn > 0, col = S.k > 0 ? "200,160,255" : warn ? "255,160,50" : "255,227,107", a = warn ? (calm ? 1 : 0.25 + 0.75 * S.blink) : 0.9;
  for (let k = 0; k < 17; k++) for (const d of [-1, 1]) { const x = M + d * (270 + k * 42); if (x < x0 || x > x1) continue; const puls = warn || S.k > 0 || calm ? a : 0.3 + 0.7 * Math.max(0, Math.cos((k * 0.9 - S.weg * 5))) ** 2; c.fillStyle = `rgba(${col},${puls})`; c.beginPath(); rr(c, x - 13, FT - 8, 26, 7, 3.5); c.fill(); }
}
function trommel(c, S, t, calm) { // Waschmaschine: Schaum dreht mit dem Rad
  const x = M - wx(650), y = 266; c.save(); c.translate(x, y); c.rotate(calm ? 0 : S.weg * 3.2);
  blit(c, layer("st2-trommel", -40, -40, 40, 40, b => inside(b, ell(0, 0, 38), () => { b.fillStyle = "#4f9be0"; b.fillRect(-40, -40, 80, 80); for (const [dx, dy, r, col] of [[-16, 14, 20, "#ff8f7a"], [18, 8, 18, "#ffcf3f"], [0, -18, 17, "#fff"], [-22, -14, 11, "#e6f6ff"], [22, -18, 9, "#fff"], [6, 24, 10, "#e6f6ff"]]) { b.fillStyle = col; b.beginPath(); b.arc(dx, dy, r, 0, TAU); b.fill(); } }))); c.restore();
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 5; c.beginPath(); c.arc(x, y, 30, 3.5, 4.6); c.stroke();
}

const leben = (c, s, lite) => {
  frisch();
  const { calm, goalT: g } = s, t = calm ? 2 : s.t, o = s.st && s.st.obs && s.st.obs.find(x => x.t === "schweb"), S = schwebAt(o, s.el);
  if (!o) S.weg = calm ? 0 : s.t * 0.8;
  if (!lite) blick(c, t);
  // Pause: das Zimmer dämmert, das Erdlicht bleibt
  if (S.k > 0) { c.fillStyle = `rgba(30,14,96,${0.42 * S.k})`; c.beginPath(); c.rect(s.x0, s.y0, s.x1 - s.x0, FT - 13 - s.y0); c.arc(M, WY, RF, 0, TAU, true); c.fill("evenodd");
    c.fillStyle = `rgba(60,60,190,${0.17 * S.k})`; c.fillRect(s.x0, FT, s.x1 - s.x0, 600);
    c.globalAlpha = S.k; blit(c, layer("st2-erdschein", M - 560, FT, M + 560, 640, b => { b.beginPath(); b.rect(M - 560, FT + 4, 1120, 400); b.clip(); glow(b, M, 440, 560, "190,240,255", 0.75, 0.34); }, 0.5)); c.globalAlpha = 1; }
  if (S.warn > 0) { c.fillStyle = `rgba(255,140,40,${0.17 * (calm ? 1 : S.blink)})`; c.beginPath(); c.rect(s.x0, s.y0, s.x1 - s.x0, FT - 13 - s.y0); c.arc(M, WY, RF, 0, TAU, true); c.fill("evenodd"); }
  trommel(c, S, t, calm);
  lichterring(c, S, t, g, s.goalI, calm);
  const b = (s.view && s.view.b) || { x: M, y: 400 }, look = [clamp((b.x - M) / 500, -1, 1), clamp((b.y - WY - 120) / 300, -1, 1)], dir = b.x < M ? -1 : 1, jubel = g < 3 && !calm ? 1 : 0;
  rad(c, -dir * S.weg * 1.5, S.warn > 0 && !calm ? Math.sin(t * 9) * 1.5 * S.warn : 0);
  const k = S.ding, hop = jubel && k < 0.1 ? Math.abs(Math.sin(g * 6.5)) * 74 * (1 - g / 3) : 0;
  const P = { weg: S.weg, muede: S.k > 0 ? 0 : S.warn, schweb: k, schlaf: S.k > 0.4 && !S.wach && !jubel, wach: S.wach, jubel };
  hamster(c, M + mix(0, Math.sin(t * 0.7) * 26, k), WY + mix(RI - 6, 52 + Math.sin(t * 1.1) * 10, k) - hop, dir, k * dir * (-0.5 + (calm ? 0 : Math.sin(t * 0.6) * 0.35)), P, t, look, 1.12);
  if (P.schlaf) for (let i = 0; i < 3; i++) { const q = ((calm ? 0.3 : t * 0.4) + i / 3) % 1, z = 11 + q * 13, x = M + dir * (74 + q * 50), y = WY - 28 - q * 66; c.globalAlpha = Math.sin(q * Math.PI); c.lineJoin = "round"; c.beginPath(); c.moveTo(x - z / 2, y - z / 2); c.lineTo(x + z / 2, y - z / 2); c.lineTo(x - z / 2, y + z / 2); c.lineTo(x + z / 2, y + z / 2); c.lineWidth = 12; c.strokeStyle = L; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = "#fff"; c.stroke(); c.globalAlpha = 1; }
  for (const d of [-1, 1]) anzeige(c, d, S, t, calm);
  leine(c, S, t, g, calm); ampel(c, M + wx(700), S, t); lampe(c, M - wx(820), -40 - 20 * k, k, t, 0.4, -290); lampe(c, M + wx(470), -72 - 24 * k, k, t, 2, -290, 0.9);
  leiste(c, S, t, s.x0, s.x1, calm); kram(c, S, t, g, calm, lite);
};

export const arena = K => ({
  bg(b, R) {
    frisch(); wand(b, R);
    for (const d of [-1, 1]) fensterchen(b, M + d * wx(842), 96, 56);
    fenster(b);
    for (const d of [-1, 1]) { spant(b, R, d, 730, 36, 36, "#bdf5e0", "#6cc0a8"); spant(b, R, d, 268, 44, 44, "#c9fae8", "#74c9b0"); }
    brett(b, M - wx(752), M - wx(326), 136); brett(b, M + wx(326), M + wx(752), 136);
    waschmaschine(b, M - wx(650)); korb(b, M - wx(462)); sessel(b, M + wx(566));
    boden(b, R, K);
    b.fillStyle = "rgba(40,20,100,.32)"; for (const [x, w] of [[-650, 100], [-462, 70], [566, 110], [0, 230], [414, 62], [742, 72]]) { b.beginPath(); b.ellipse(M + (x < 0 || x > 0 ? wx(x) : 0), FT + 9, w, 9, 0, 0, TAU); b.fill(); }
  },
  mid(c, s) { frisch(); if (s.still && !s.st) { blick(c, 2); return; } leben(c, s, false); },
  lite(c, s) { leben(c, s, true); },
  obs(c, o, q, t, el) {
    if (o.t === "schweb") return true;
    const S = schwebAt({ ...LAYOUTS[o.t === "sofa" ? 2 : 1].items[0] }, el);
    if (o.t === "lampe") { // Planetenlampe: Prellball am Kabel
      const [x, y] = lampeAt(o, S.k, t), r = o.r, e = clamp(1 - (t - (o.hitT ?? -9)) / 0.3, 0, 1), k = S.k;
      const p = () => { c.beginPath(); c.moveTo(o.cx, -300); c.bezierCurveTo(o.cx - o.sign * 40 * k, 0, o.cx + o.sign * 95 * k, 90, x, y - r); }; p(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); p(); c.lineWidth = 4.5; c.strokeStyle = "#fff3d0"; c.stroke();
      c.fillStyle = "rgba(20,40,70,.22)"; c.beginPath(); c.ellipse(x, G + 2, r * 0.9, 7, 0, 0, TAU); c.fill();
      c.save(); c.translate(x, y); c.rotate(o.sign * (0.22 + 0.5 * k)); c.scale(1 + e * 0.14, 1 + e * 0.14);
      blit(c, layer("st2-planet" + r, -96, -96, 96, 96, b => { const ring = (a0, a1) => { for (const [w, col] of [[17, INK], [9, "#8d68e6"]]) { b.lineCap = "butt"; b.lineWidth = w; b.strokeStyle = col; b.beginPath(); b.ellipse(0, 0, r * 1.62, r * 0.42, 0, a0, a1); b.stroke(); } }; glow(b, 0, 0, 92, "255,214,90", 0.6); ring(Math.PI, TAU); shape(b, ell(0, 0, r), lin(b, -r, r, [[0, "#ffe88a"], [1, "#ff9f43"]]), INK, 5); inside(b, ell(0, 0, r - 2), () => { b.fillStyle = "rgba(255,120,70,.45)"; b.fillRect(-r, -r * 0.45, r * 2, 8); b.fillRect(-r, r * 0.4, r * 2, 11); }); b.fillStyle = "rgba(255,255,255,.85)"; b.beginPath(); b.ellipse(-r * 0.4, -r * 0.5, 9, 5, -0.6, 0, TAU); b.fill(); ring(0, Math.PI); }));
      c.restore(); return true;
    }
    if (o.t !== "sofa") return false;
    const x = q.x, y = q.y, w = o.w; // Sofa: Sitzfläche = Oberkante, angeschraubt
    blit(c, layer("st2-sofa", -w / 2 - 14, y - 10, w / 2 + 14, G + 12, b => {
      b.fillStyle = "rgba(20,40,70,.3)"; b.beginPath(); b.ellipse(0, G + 3, w * 0.55, 8, 0, 0, TAU); b.fill();
      shape(b, box(-w / 2, y + 16, w, G - y - 14, 12), lin(b, y, G, [[0, "#8d68e6"], [1, "#5a3bb0"]]), INK, 4.5);
      for (const d of [-1, 1]) shape(b, box(d * w / 4 - w / 4 + 3, y, w / 2 - 6, 30, 13), lin(b, y, y + 30, [[0, "#c5abff"], [1, "#9b7bf0"]]), INK, 4.5);
      b.fillStyle = "rgba(255,255,255,.55)"; for (const d of [-1, 1]) { b.beginPath(); rr(b, d * w / 4 - w / 4 + 16, y + 6, w / 2 - 36, 5, 3); b.fill(); }
      for (const d of [-1, 1]) { shape(b, box(d * (w / 2 - 20) - 13, G - 7, 26, 10, 3), "#ffcf3f", INK, 4); b.fillStyle = "#ffcf3f"; } shape(b, star(0, y + 47, 5, 11), "#ffcf3f", null);
    }), x); return true;
  },
  air(c, s) { // Seifenblasen: in der Pause steigen viele auf, sonst ein paar aus der Waschmaschine
    frisch(); if (s.calm) return; const o = s.st.obs && s.st.obs.find(x => x.t === "schweb"), S = schwebAt(o, s.el), t = s.t;
    for (let i = 0; i < 16; i++) { const im = i < 5, a = im ? 0.8 : S.ding * 0.75; if (a < 0.03) continue; const q = (t * (0.07 + (i % 4) * 0.012) + i * 0.377) % 1, x = im ? M - wx(650) + Math.sin(i * 2 + q * 7) * 50 + q * 70 : ((i * 0.618) % 1) * W + Math.sin(t * 0.6 + i) * 30, y = mix(im ? 230 : 600, -190, q), r = 6 + (i * 5) % 11; c.globalAlpha = a * Math.sin(q * Math.PI); c.fillStyle = "rgba(200,240,255,.2)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.lineWidth = 2.5; c.strokeStyle = i % 2 ? "#e6d6ff" : "#d6fff2"; c.stroke(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.2, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
});
export const style = { plat: "#f7cf5a", edge: "#fff3d0", block: "#8d68e6", bump: "#ffcf3f" };

const flug = { a: { x: 610, y: 430, onG: false, vy: -40 }, b: { x: 1190, y: 395, dir: -1, onG: false, vy: -30 }, ball: { x: 890, y: 392, vx: 380, vy: -20 } };
export const szenen = {
  ruhe: { t: 3 }, ansage: { t: 8, folge: [2, 26] }, aktion: { t: 10.9, ...flug }, landung: { t: 12.0, ...flug, vor: 6 }, tor: { t: 5, tor: 0, vor: 22, ball: { x: 1690, y: 560 } },
  layout2: { t: 3, layout: 1 }, "layout2-aktion": { t: 7.4, layout: 1, ...flug }, layout3: { t: 3, layout: 2, ball: { x: 881, y: 440 } }, "layout3-aktion": { t: 12, layout: 2, ...flug },
  "klein-ruhe": { t: 3 }, "klein-ansage": { t: 8.1 }, "klein-aktion": { t: 10.9, ...flug }, schnell: { t: 3, grafik: "low" }, "schnell-aktion": { t: 10.9, grafik: "low", ...flug },
};
