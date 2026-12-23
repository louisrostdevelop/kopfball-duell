// Skizze „Narwal voraus“: Der Sturm zieht ab. Gegenüber liegt das Schiff der Tierpiraten, gebaut wie ein Narwal: Horn als
// Bugspriet, Schwanzflosse als Heck. In seiner Schatztruhe endet der Regenbogen. Auf der Reling rollt ein Fass mit Krebs hin
// und her: Es ist die Wasserwaage des Decks und zeigt, wohin der Ball rollt. Der Horizont steht immer still.
import { G, GOAL_W, W, W0 } from "/js/content/config.js";
import { INK, TAU, shade } from "/js/ui/render/paint.js";
import { back, blit, box, clamp, ell, glow, inside, layer, lin, linX, poly, rng, shape, smooth, star, tile } from "/js/ui/render/layers.js";

const FT = 330, SEE = 214, RL = 288, L = "#2c1a3a", JUBEL = 3.4;   // Feldkante hinten, Horizont, Oberkante Reling, Kontur
let M = W / 2;
const frisch = () => { M = W / 2; };
const kAt = y => 1 - 0.18 * (G - y) / (G - FT), at = (x, y) => M + (x - M) * kAt(y);
const BOGEN = ["#ff7466", "#ffab5e", "#ffe27a", "#8fe39a", "#5fcfd6", "#a596e8"], TEAM = ["#ff6b1a", "#22d3ee"];
const mitte = (a, b) => (a + b) / 2;

// ---------- Mechanik ----------
// Deck: { t: "deck", per, acc, dir }: je Takt erst eben, dann sanft zu einer Seite. dir wird je Spiel ausgelost.
// Nuss: { t: "nuss", x, per, ph }: Einschlag alle per Sekunden; 2 s vorher Zielring und Lunte, 0,9 s Flug.
const EBEN = 2.4, KIPP = 1.4, FLUG = 0.9, WARN = 2;
/** Neigung zur Zeit t: a = -1..1 (> 0: rechts tiefer), warn = 0..1 vor dem Kippen, dir = nächste oder jetzige Seite */
export function neigung(o, t) {
  const n = Math.floor(t / o.per), p = t - n * o.per, dir = (n % 2 ? -1 : 1) * (o.dir || 1);
  const a = dir * smooth((p - EBEN) / KIPP) * smooth((o.per - p) / KIPP);
  const roll = smooth((p - EBEN) / 2.6), vor = n ? -dir : 0;         // Fass bleibt liegen, bis das Deck zur anderen Seite kippt
  return { a, dir, warn: p < EBEN ? clamp((p - EBEN + 1.2) / 0.3, 0, 1) : 0, fass: vor + (dir - vor) * roll, rollt: p > EBEN && p < EBEN + 2.6 ? 1 : 0 };
}
/** Schuss zur Zeit t: seit = Sekunden seit Einschlag, bis = Sekunden bis zum nächsten */
export function schuss(o, t) { const p = (((t + o.ph) % o.per) + o.per) % o.per; return { seit: t + o.ph < o.per ? 99 : p, bis: o.per - p }; }
const rahX = (o, t) => o.cx + neigung(o.deck, t).a * o.schwing;
export function make(i) {
  const sx = (W - 2 * GOAL_W - 240) / 1056, C = W / 2, d = (per, acc) => ({ t: "deck", x: C, y: G, cx: C, cy: G, w: 0, h: 0, per, acc, dir: 1 });
  const n = (dx, per, ph = 0, ziel = false) => ({ t: "nuss", x: C + dx * sx, y: G, cx: C + dx * sx, cy: G, w: 0, h: 0, r: 26, per, ph, ziel });
  const D = d(12, 200);
  if (i === 1) return [D, ...[1, -1].map(s => ({ t: "rah", deck: D, x: C + s * 290 * sx, y: 252, cx: C + s * 290 * sx, cy: 252, w: 170, h: 20, schwing: 50 * sx })), n(150, 11, 0), n(-150, 11, 0)];
  if (i === 2) { const lk = { t: "luke", x: C, y: G - 50, cx: C, cy: G - 50, h: 50, top: 170, L: 95, R: 95, w: 360 }, z = n(-265, 9, 0, true); z.luke = lk; return [d(8, 230), lk, z]; }
  return [d(12, 300), n(0, 10, 0)];
}
/** Regel für „lauf“-Szenen und die Messung: Neigung schiebt nur den rollenden Ball, Einschlag wirft ihn hoch */
export function schritt(st, dt) {
  const b = st.b, t = st.el, D = st.obs.find(o => o.t === "deck");
  if (D && !b.fx && !b.stick && b.y + b.r > G - 3) b.vx += neigung(D, t).a * D.acc * dt;
  for (const o of st.obs) if (o.t === "nuss") {
    const z = schuss(o, t);
    if (o.ziel && z.bis > WARN) o.x = clamp(b.x, W / 2 - 400, W / 2 + 400);
    if (z.seit < dt * 1.01) { const e = b.x - o.x; if (Math.abs(e) < 120 && b.y > G - 170 && !b.fx) { b.vy = -760; b.vx = b.vx * 0.5 + e * 2.2; } }
  }
}

// ---------- Kulisse ----------
export const arena = ({ pitch, fieldLines, front }) => ({
  bg(b, R) {
    frisch();
    himmel(b, R); regenbogen(b); meerHinten(b, R); deck(b, R, { pitch, fieldLines, front });
  },
  mid(c, s) {
    frisch();
    const { x0, x1, st } = s, t = s.calm ? 2 : s.t, el = s.el, g = s.goalT, leben = !s.still || !!st, w = welt(s);
    const wo = i => s.calm ? 0 : Math.sin(t * 0.9 + i) * 3;            // Wellen und Narwal heben sich nur sacht, nichts kippt
    tile(c, layer("n-welle1", 0, 214, 260, 262, b => welle(b, 260, 232, 262, 8, "#1fae8c", "#63e2b4")), t * 10, x0, x1, wo(0) * 0.5);
    const auf = s.calm ? 0 : Math.sin(t * 0.8) * 4;
    c.save(); c.translate(M, auf);
    if (leben) fontaene(c, t, g, s.goalI, s.calm);
    blit(c, layer("n-hinten", -650, -330, 560, 200, narwalHinten));
    if (leben) { segel(c, t, s.calm); truhe(c, t, g, s.calm); mannschaft(c, s, w, t); }
    blit(c, layer("n-vorn", -500, -70, 660, 300, narwalVorn));
    if (leben) { auge(c, s, t); kanone(c, s, w, t); }
    c.restore();
    tile(c, layer("n-welle2", 0, 230, 320, 300, b => welle(b, 320, 256, 300, 11, "#12947b", "#4fd6a8")), -t * 16, x0, x1, wo(1.6));
    tile(c, layer("n-welle3", 0, 250, 380, FT + 6, b => welle(b, 380, 280, FT + 6, 12, "#0b7568", "#2fbf95", true)), t * 24, x0, x1, wo(3));
    reling(c, x0, x1);
    if (leben) bewegt(c, s, w, t);
  },
  lite(c, s) {
    frisch(); const w = welt(s), t = s.calm ? 2 : s.t;
    c.save(); c.translate(M, 0); if (s.goalT < JUBEL) fontaene(c, t, s.goalT, s.goalI, s.calm); truhe(c, t, s.goalT, true); segel(c, 2, true); mannschaft(c, s, w, 2);
    blit(c, layer("n-vorn", -500, -70, 660, 300, narwalVorn)); auge(c, s, t); kanone(c, s, w, t); c.restore();
    c.save(); c.beginPath(); c.rect(s.x0, 246, s.x1 - s.x0, 90); c.clip(); tile(c, layer("n-welle2", 0, 230, 320, 300, b => welle(b, 320, 256, 300, 11, "#12947b", "#4fd6a8")), -32, s.x0, s.x1); tile(c, layer("n-welle3", 0, 250, 380, FT + 6, b => welle(b, 380, 280, FT + 6, 12, "#0b7568", "#2fbf95", true)), 48, s.x0, s.x1); c.restore();
    reling(c, s.x0, s.x1); bewegt(c, s, w, t);
  },
  obs(c, o, q, t, el, s) {
    if (o.t === "deck") return true;
    if (o.t === "rah") { rah(c, o, el); return true; }
    if (o.t === "luke") { luke(c, o, t); return true; }
    if (o.t === "nuss") { nuss(c, o, el, s); return true; }
    return false;
  },
  air(c, s) { // letzte goldene Tropfen
    const t = s.calm ? 2 : s.t; c.lineCap = "round"; c.lineWidth = 3; c.strokeStyle = "rgba(255,246,214,.6)"; c.beginPath();
    for (let i = 0; i < 16; i++) { const u = (i * 0.618) % 1, p = (i * 0.377 + t * 0.42) % 1, x = s.x0 + u * (s.x1 - s.x0) + p * 70, y = -160 + p * 470; c.moveTo(x, y); c.lineTo(x + 3, y + 17); }
    c.stroke();
    for (let i = 0; i < 9; i++) { const a = Math.sin(t * 1.3 + i * 2.1) ** 6; c.fillStyle = `rgba(255,255,236,${a})`; c.beginPath(); star(at(M + (((i * 0.618) % 1) - 0.5) * W * 1.05, 372 + (i * 53) % 250), 366 + (i * 53) % 250, 2.5, 11, 4)(c); c.fill(); }
  },
});
function welt(s) {
  const obs = s.st && s.st.obs || [], D = obs.find(o => o.t === "deck"), n = D ? neigung(D, s.el) : { a: 0, warn: 0, fass: 0, dir: 1, rollt: 0 };
  let bis = 99, seit = 99; for (const o of obs) if (o.t === "nuss") { const z = schuss(o, s.el); bis = Math.min(bis, z.bis); seit = Math.min(seit, z.seit); }
  return { ...n, bis, seit, lunte: bis < WARN && bis > FLUG ? 1 - (bis - FLUG) / (WARN - FLUG) : 0, knall: bis < FLUG ? FLUG - bis : seit < 2 ? FLUG + seit : 99 };
}

function himmel(b, R) {
  const w = R.x1 - R.x0;
  b.fillStyle = lin(b, -270, SEE, [[0, "#1f9aa2"], [0.24, "#7fd6bd"], [0.48, "#ffeeb8"], [0.76, "#ffc490"], [1, "#ff8a76"]]); b.fillRect(R.x0, R.y0, w, SEE - R.y0);
  // Sturm zieht nach rechts ab: rechts tiefes Indigo
  b.fillStyle = linX(b, M - 250, M + 640, [[0, "rgba(45,62,110,0)"], [0.5, "rgba(42,56,104,.88)"], [1, "#232c58"]]); b.fillRect(R.x0, R.y0, w, SEE - R.y0);
  b.save(); b.beginPath(); b.rect(R.x0, R.y0, w, SEE - R.y0); b.clip();
  // Regenschleier: weiche schräge Bahnen
  for (const [x, ww, a] of [[M + 560, 150, 0.5], [M + 760, 180, 0.6], [M + 380, 110, 0.3]]) { b.save(); b.transform(1, 0, -0.32, 1, 0, 0); b.fillStyle = linX(b, x, x + ww, [[0, "rgba(128,176,200,0)"], [0.5, `rgba(128,176,200,${a * 0.6})`], [1, "rgba(128,176,200,0)"]]); b.fillRect(x, -80, ww, 320); b.restore(); }
  // Sonne bricht links durch: breite, klare Strahlen
  const sx = M - 640, sy = -20; glow(b, sx, sy, 640, "255,240,150", 1);
  for (let i = 0; i < 12; i++) { const a = -0.62 + i * 0.27, q = 0.1 + (i % 3) * 0.03; b.fillStyle = b.createRadialGradient(sx, sy, 40, sx, sy, 1150); b.fillStyle.addColorStop(0, "rgba(255,250,214,.62)"); b.fillStyle.addColorStop(1, "rgba(255,250,214,0)"); b.beginPath(); b.moveTo(sx, sy); b.lineTo(sx + Math.cos(a) * 1300, sy + Math.sin(a) * 1300); b.lineTo(sx + Math.cos(a + q) * 1300, sy + Math.sin(a + q) * 1300); b.fill(); }
  shape(b, ell(sx, sy, 50), "#fff9cf", null);
  b.restore();
  // Wolkenberge: goldene Kante zur Sonne, unten Koralle
  for (const [x, y, k, col, li, rand] of [[M + 900, -160, 2.5, "#3a4680", "#75588a", "#8f98c8"], [M + 480, -262, 2.3, "#35427a", "#8a5f86", "#b8a0b8"], [M + 60, -290, 2.0, "#3f6590", "#d98a88", "#ffd9a8"], [M + 745, -36, 1.1, "#4a5a96", "#b86f88", "#a9b6da"], [M - 330, -290, 1.8, "#3f8f9c", "#ffb48f", "#fff0c0"], [M - 900, -176, 1.45, "#54aca6", "#ffc59a", "#fff3c8"]]) sturm(b, x, y, k, col, li, rand);
  for (const [x, y, k] of [[M - 830, 92, 0.75], [M - 470, 158, 0.4]]) sturm(b, x, y, k, "#ffe9c6", "#ff9f86", "#fffdf0");
}
function sturm(b, x, y, k, col, li, rand) {
  const p = (c, ox = 0, oy = 0) => { for (const [dx, dy, r] of [[-104, 10, 30], [-62, -14, 44], [-4, -30, 58], [58, -10, 46], [104, 12, 28]]) { c.moveTo(x + (dx + r) * k + ox, y + dy * k + oy); c.arc(x + dx * k + ox, y + dy * k + oy, r * k, 0, TAU); } c.rect(x - 104 * k + ox, y + oy, 208 * k, 40 * k); };
  b.fillStyle = rand; b.beginPath(); p(b); b.fill();
  inside(b, p, () => { b.fillStyle = col; b.beginPath(); p(b, 7 + k * 2, 6 + k * 2); b.fill(); b.fillStyle = li; b.beginPath(); b.moveTo(x - 150 * k, y + 60 * k); b.lineTo(x - 150 * k, y + 24 * k); for (let i = 0; i < 6; i++) b.quadraticCurveTo(x + (-125 + i * 50) * k, y + (i % 2 ? 6 : 14) * k, x + (-100 + i * 50) * k, y + 25 * k); b.lineTo(x + 200 * k, y + 60 * k); b.fill(); });
}
/** Regenbogen vor der dunklen Wand; sein linker Fuß steht in der Schatztruhe des Narwals */
function regenbogen(b) {
  b.save(); b.beginPath(); b.rect(M - 90, -900, 132, 886); b.rect(M + 40, -900, 4000, 900 + SEE); b.clip(); b.translate(M + 270, SEE + 6);
  b.globalAlpha = 0.95; BOGEN.forEach((col, i) => { b.strokeStyle = col; b.lineWidth = 20; b.beginPath(); b.ellipse(0, 0, 630 - i * 19, 362 - i * 19, 0, Math.PI, TAU); b.stroke(); });
  b.globalAlpha = 0.5; b.strokeStyle = "#fff6dc"; b.lineWidth = 5; b.beginPath(); b.ellipse(0, 0, 641, 373, 0, Math.PI, TAU); b.stroke(); b.restore();
  // Der Fuß kommt hinter dem Segel hervor und fließt in die Truhe
  b.save(); b.lineCap = "butt"; BOGEN.forEach((col, i) => { const x = M - 384 + i * 13; b.strokeStyle = col; b.lineWidth = 14; b.beginPath(); b.moveTo(x, 90); b.bezierCurveTo(x, -70, x + 60, -150, x + 190, -215); b.stroke(); }); b.restore();
}
function meerHinten(b, R) {
  b.fillStyle = lin(b, SEE, FT, [[0, "#5fdcb4"], [0.3, "#27b893"], [1, "#0b7a6a"]]); b.fillRect(R.x0, SEE, R.x1 - R.x0, FT - SEE);
  b.fillStyle = linX(b, M, M + 900, [[0, "rgba(16,50,80,0)"], [1, "rgba(16,50,80,.5)"]]); b.fillRect(R.x0, SEE, R.x1 - R.x0, FT - SEE);
  b.fillStyle = "#fff0c2"; const r = rng(4); for (let i = 0; i < 26; i++) { const y = SEE + 3 + r(0, 34), ww = r(14, 70); b.beginPath(); box(M - 660 + r(-170, 170) - ww / 2, y, ww, 3.4, 1.7)(b); b.fill(); }
  b.fillStyle = "rgba(255,246,216,.85)"; b.fillRect(R.x0, SEE - 2, R.x1 - R.x0, 3);
}
/** Wellenkamm: Bögen mit Spitzen, helle Schulter, Schaumrand */
function welle(b, p, y, y1, h, col, hell, tropfen) {
  const n = 4, d = p / n, kamm = c => { c.moveTo(-d, y); for (let i = -1; i <= n; i++) c.bezierCurveTo((i + 0.3) * d, y + h, (i + 0.72) * d, y + h, (i + 1) * d, y - h * (i % 2 ? 1 : 0.6)); };
  b.beginPath(); kamm(b); b.lineTo(p + d, y1); b.lineTo(-d, y1); b.closePath(); b.fillStyle = col; b.fill();
  b.save(); b.clip(); b.lineWidth = 15; b.strokeStyle = hell; b.beginPath(); kamm(b); b.stroke(); b.restore();
  b.lineWidth = 3.4; b.strokeStyle = "#fff6dc"; b.beginPath(); kamm(b); b.stroke();
  if (tropfen) { b.fillStyle = hell; for (let i = 0; i < 4; i++) { b.beginPath(); box(i * d + 26, y + 24 + (i % 2) * 9, 38, 4, 2)(b); b.fill(); } }
}
/** Nasses Deck: Palisanderplanken, Pfützen spiegeln Himmel und Regenbogen */
function deck(b, R, F) {
  const w = R.x1 - R.x0;
  b.fillStyle = "#96505a"; b.fillRect(R.x0, FT, w, R.y1 - FT); F.pitch(b, R, "#b05a5a", "#a04f56", null);
  const e = M; b.save(); b.beginPath(); b.rect(R.x0, FT, w, R.y1 - FT); b.clip();
  b.strokeStyle = "rgba(52,20,48,.5)"; b.lineWidth = 3; const r = rng(12), k1 = kAt(R.y1);
  for (let i = -30; i <= 62; i++) { const x = i * W / 32; b.beginPath(); b.moveTo(at(x, FT), FT); b.lineTo(e + (x - e) * k1, R.y1); b.stroke(); }
  for (let i = -30; i < 62; i++) { const xa = i * W / 32, xb = xa + W / 32; if (i % 3 === 0) { b.fillStyle = "rgba(255,206,170,.09)"; b.beginPath(); b.moveTo(at(xa, FT), FT); b.lineTo(at(xb, FT), FT); b.lineTo(at(xb, R.y1), R.y1); b.lineTo(at(xa, R.y1), R.y1); b.fill(); }
    const y = r(FT + 20, G + 60), k = kAt(y); b.strokeStyle = "rgba(52,20,48,.55)"; b.beginPath(); b.moveTo(at(xa, y), y); b.lineTo(at(xb, y), y); b.stroke(); b.fillStyle = "rgba(255,226,190,.5)"; for (const u of [0.25, 0.75]) for (const d of [-9, 9]) { b.beginPath(); b.ellipse(at(xa + W / 32 * u, y + d * k), y + d * k, 2.6 * k, 1.7 * k, 0, 0, TAU); b.fill(); } }
  // Abendsonne von links: breite Lichtbahn, darin der Schatten der Wanten; rechts und unter der Reling kühl
  b.fillStyle = linX(b, M - 900, M + 900, [[0, "rgba(255,200,120,.2)"], [0.5, "rgba(255,200,120,0)"], [1, "rgba(38,24,84,.4)"]]); b.fillRect(R.x0, FT, w, R.y1 - FT);
  for (const [a, z, v] of [[-1150, -560, 0.3], [-430, -120, 0.24], [30, 170, 0.14]]) { const q = 1.5; b.fillStyle = `rgba(255,214,140,${v})`; b.beginPath(); b.moveTo(M + a * 0.82, FT); b.lineTo(M + z * 0.82, FT); b.lineTo(M + z * 0.82 + 400 * q, R.y1); b.lineTo(M + a * 0.82 + 400 * q, R.y1); b.fill(); }
  b.fillStyle = lin(b, FT, FT + 84, [[0, "rgba(40,14,60,.6)"], [1, "rgba(40,14,60,0)"]]); b.fillRect(R.x0, FT, w, 90);
  // Pfützen spiegeln den hellen Himmel und einen Streifen Regenbogen
  for (const [dx, y, rx] of [[-500, 398, 118], [420, 410, 150], [-690, 540, 130], [640, 566, 150]]) {
    const x = at(M + dx, y), p = c => { c.ellipse(x, y, rx, rx * 0.13, 0, 0, TAU); c.moveTo(x + rx * 1.24, y + rx * 0.1); c.ellipse(x + rx * 0.62, y + rx * 0.1, rx * 0.62, rx * 0.085, 0, 0, TAU); c.moveTo(x - rx * 0.3, y - rx * 0.11); c.ellipse(x - rx * 0.62, y - rx * 0.09, rx * 0.4, rx * 0.06, 0, 0, TAU); };
    b.fillStyle = "rgba(48,14,52,.6)"; b.save(); b.translate(0, -3); b.beginPath(); p(b); b.fill(); b.restore();
    b.fillStyle = linX(b, x - rx, x + rx * 1.2, [[0, "#ffe9bf"], [0.5, "#8fe0c4"], [1, "#3f94a0"]]); b.beginPath(); p(b); b.fill();
    inside(b, p, () => { b.globalAlpha = 0.85; BOGEN.forEach((col, k) => { const u = x - rx * 0.2 + k * 8; b.fillStyle = col; b.beginPath(); b.moveTo(u + 22, y - 40); b.lineTo(u + 31, y - 40); b.lineTo(u - 13, y + 40); b.lineTo(u - 22, y + 40); b.fill(); }); b.globalAlpha = 1; b.fillStyle = "#fffdf0"; b.beginPath(); box(x + rx * 0.45, y + rx * 0.05, rx * 0.42, 3.4, 1.7)(b); box(x - rx * 0.75, y - 2, rx * 0.3, 3.4, 1.7)(b); b.fill(); });
  }
  b.restore();
  F.fieldLines(b, "rgba(255,243,214,.86)", R); F.front(b, R, "", "#2a1236", "", true);
}

// ---------- Narwal-Schiff (Nullpunkt: Feldmitte) ----------
const rumpf = c => { c.moveTo(-436, 84); c.quadraticCurveTo(-330, 104, -230, 112); c.quadraticCurveTo(20, 132, 250, 104); c.quadraticCurveTo(316, 94, 350, 66); c.bezierCurveTo(410, 34, 512, 66, 520, 150); c.bezierCurveTo(528, 220, 470, 268, 390, 290); c.lineTo(-370, 290); c.bezierCurveTo(-440, 240, -470, 160, -436, 84); c.closePath(); };
function narwalHinten(b) {
  // Schwanzflosse als Heck
  shape(b, c => { c.moveTo(-392, 118); c.bezierCurveTo(-470, 130, -520, 90, -530, 26); c.lineTo(-486, 14); c.bezierCurveTo(-470, 60, -440, 78, -392, 70); c.closePath(); }, "#ef6a5a", L, 6);
  const fl = c => { c.moveTo(-506, 34); c.bezierCurveTo(-560, 36, -612, 4, -626, -58); c.bezierCurveTo(-584, -44, -536, -44, -512, -6); c.bezierCurveTo(-500, -52, -458, -74, -408, -76); c.bezierCurveTo(-410, -14, -450, 30, -506, 34); c.closePath(); };
  shape(b, fl, "#ff8169", L, 6); inside(b, fl, () => { b.fillStyle = "#ffb08c"; b.beginPath(); b.ellipse(-590, -46, 60, 16, 0.5, 0, TAU); b.ellipse(-446, -72, 60, 16, -0.4, 0, TAU); b.fill(); }); b.strokeStyle = "#a83c50"; b.lineWidth = 4; b.beginPath(); b.moveTo(-508, 28); b.quadraticCurveTo(-516, 8, -512, -4); b.stroke();
  // Wanten, Masten, Mastkorb
  b.strokeStyle = "#4a2c4c"; b.lineWidth = 3; b.beginPath(); for (const [mx, a, z] of [[-150, -300, -20], [170, 60, 292]]) for (const e of [a, mitte(a, mx), mitte(z, mx), z]) { b.moveTo(mx, -262); b.lineTo(e, 112); } b.moveTo(170, -250); b.lineTo(396, 60); b.moveTo(-150, -250); b.lineTo(-420, 84); b.stroke();
  for (const mx of [-150, 170]) { shape(b, box(mx - 9, -300, 18, 430, 5), linX(b, mx - 9, mx + 9, [[0, "#e0a06a"], [1, "#8f5048"]]), L, 5); shape(b, poly([[mx - 34, -292], [mx + 34, -292], [mx + 25, -258], [mx - 25, -258]]), "#c9785a", L, 5); }
}
function segel(c, t, calm) {
  const bl = calm ? 0 : Math.sin(t * 1.3);
  for (const [i, x, y, w, h, z] of [[0, -150, -246, 180, 92, 0], [1, 170, -246, 172, 92, 0], [2, -150, -136, 252, 132, 1], [3, 170, -136, 236, 132, 2]]) {
    c.save(); c.translate(x, y); c.scale(1 + 0.012 * Math.sin(t * 1.1 + i), 1);
    blit(c, layer("n-segel" + i, -w / 2 - 34, -14, w / 2 + 34, h + 30, b => {
      const p = q => { q.moveTo(-w / 2, 0); q.lineTo(w / 2, 0); q.bezierCurveTo(w / 2 + 28, h * 0.35, w / 2 + 24, h * 0.75, w / 2 + 6, h); q.quadraticCurveTo(0, h - 26, -w / 2 - 6, h); q.bezierCurveTo(-w / 2 - 24, h * 0.75, -w / 2 - 28, h * 0.35, -w / 2, 0); q.closePath(); };
      shape(b, p, "#fff1d4", L, 6);
      inside(b, p, () => { const n = 5, k = (w + 60) / (n * 2 + 1); b.fillStyle = "#ff8169"; for (let j = 0; j < n; j++) b.fillRect(-w / 2 - 30 + (j * 2 + 1) * k, -4, k, h + 20); b.fillStyle = linX(b, -w / 2 - 20, w / 2 + 20, [[0, "rgba(255,248,210,.4)"], [0.45, "rgba(255,248,210,0)"], [1, "rgba(80,30,90,.34)"]]); b.fillRect(-w, -4, w * 2, h + 20); b.fillStyle = "rgba(80,30,90,.2)"; b.beginPath(); b.ellipse(0, h + 6, w * 0.6, 24, 0, 0, TAU); b.fill(); });
      b.lineWidth = 6; b.strokeStyle = L; b.beginPath(); p(b); b.stroke();
      if (z) { shape(b, ell(0, h * 0.42, 45), "#0f8f7c", L, 5); if (z === 1) pfote(b, 0, h * 0.42 + 6, 1, "#fff1d4"); else ballwappen(b, 0, h * 0.42); }
      shape(b, box(-w / 2 - 20, -9, w + 40, 15, 7), "#b9695a", L, 5);
    })); c.restore();
  }
  for (const [x, i] of [[-150, 0], [170, 1]]) { const f = q => { q.moveTo(x, -330); for (let k = 0; k <= 6; k++) q.lineTo(x + k * 13, -330 + Math.sin(t * 5 - k * 0.8 + i) * k * 0.9 * (bl || calm ? 1 : 1)); q.lineTo(x + 62, -314); for (let k = 6; k >= 0; k--) q.lineTo(x + k * 13, -298 + Math.sin(t * 5 - k * 0.8 + i) * k * 0.9); q.closePath(); }; shape(c, f, "#0f8f7c", L, 4); }
}
function pfote(b, x, y, k, col) { b.fillStyle = col; b.beginPath(); b.ellipse(x, y + 5 * k, 15 * k, 12 * k, 0, 0, TAU); for (const [dx, dy] of [[-20, -8], [-8, -20], [8, -20], [20, -8]]) { b.moveTo(x + dx * k + 6, y + dy * k); b.ellipse(x + dx * k, y + dy * k, 6 * k, 8 * k, dx * 0.012, 0, TAU); } b.fill(); }
function ballwappen(b, x, y) { shape(b, ell(x, y, 25), "#fff1d4", L, 4); b.fillStyle = L; b.beginPath(); star(x, y, 9, 11, 5)(b); b.fill(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; b.beginPath(); b.arc(x + Math.cos(a) * 23, y + Math.sin(a) * 23, 5, 0, TAU); b.fill(); } }
function narwalVorn(b) {
  // Horn: Bugspriet, gedreht
  const horn = c => { c.moveTo(424, 62); c.lineTo(462, 84); c.lineTo(636, -46); c.closePath(); };
  shape(b, horn, "#fff1d4", L, 6); inside(b, horn, () => { b.strokeStyle = "#e6a878"; b.lineWidth = 7; for (let k = 0; k < 9; k++) { const u = k / 9, x = 440 + u * 196, y = 76 - u * 122; b.beginPath(); b.moveTo(x - 20, y - 14); b.lineTo(x + 12, y + 20); b.stroke(); } }); b.lineWidth = 6; b.strokeStyle = L; b.beginPath(); horn(b); b.stroke();
  shape(b, rumpf, lin(b, 60, 270, [[0, "#ff8169"], [0.55, "#ee5f55"], [1, "#b83a50"]]), L, 6);
  inside(b, rumpf, () => {
    // Bauch in Creme mit Kehlfurchen
    b.fillStyle = "#ffedcf"; b.beginPath(); b.moveTo(530, 176); b.bezierCurveTo(470, 214, 400, 196, 330, 212); b.bezierCurveTo(140, 244, -200, 246, -480, 196); b.lineTo(-480, 300); b.lineTo(540, 300); b.closePath(); b.fill();
    b.strokeStyle = "rgba(196,120,100,.6)"; b.lineWidth = 4; for (const dy of [22, 42]) { b.beginPath(); b.moveTo(500, 190 + dy); b.bezierCurveTo(440, 212 + dy, 400, 200 + dy, 330, 212 + dy); b.bezierCurveTo(140, 244 + dy, -200, 246 + dy, -480, 196 + dy); b.stroke(); }
    // Planken, Nägel
    b.strokeStyle = "rgba(130,30,66,.5)"; b.lineWidth = 4; for (const dy of [36, 68]) { b.beginPath(); b.moveTo(-470, 92 + dy); b.quadraticCurveTo(-60, 142 + dy, 330, 100 + dy); b.stroke(); }
    b.fillStyle = "rgba(130,30,66,.5)"; for (let k = 0; k < 13; k++) for (const dy of [0, 32]) b.fillRect(-420 + k * 58 + (dy ? 28 : 0), 128 + dy + Math.sin((k + 2) / 14 * Math.PI) * 18, 4, 27);
    b.fillStyle = linX(b, -460, 520, [[0, "rgba(255,240,180,.4)"], [0.3, "rgba(255,240,180,0)"], [0.7, "rgba(50,20,80,0)"], [1, "rgba(50,20,80,.3)"]]); b.fillRect(-500, 20, 1100, 300);
    b.fillStyle = "rgba(255,255,255,.3)"; b.beginPath(); b.ellipse(424, 66, 58, 10, -0.05, 0, TAU); b.fill();
  });
  // Flosse mit Planken
  const fin = c => { c.moveTo(270, 196); c.bezierCurveTo(248, 236, 196, 262, 140, 264); c.bezierCurveTo(150, 226, 180, 190, 226, 180); c.closePath(); }; shape(b, fin, "#d94c52", L, 5);
  // Bullaugen
  for (const x of [-350, -262, -174, 110, 190]) { const y = 156 + Math.sin((x + 460) / 820 * Math.PI) * 14; shape(b, ell(x, y, 19), "#ffd98a", L, 5); shape(b, ell(x, y, 11), "#17625f", L, 3); b.fillStyle = "#bff5dc"; b.beginPath(); b.arc(x - 4, y - 4, 3.6, 0, TAU); b.fill(); }
  // Schanzkleid: Cremeleiste, lächelnder Mund, Wangen
  const lei = c => { c.moveTo(-440, 84); c.quadraticCurveTo(-330, 104, -230, 112); c.quadraticCurveTo(20, 132, 250, 104); c.quadraticCurveTo(316, 94, 348, 68); }; b.beginPath(); lei(b); b.lineWidth = 21; b.strokeStyle = L; b.stroke(); b.beginPath(); lei(b); b.lineWidth = 11; b.strokeStyle = "#ffe3b0"; b.stroke();
  b.lineWidth = 6; b.strokeStyle = L; b.beginPath(); b.moveTo(521, 172); b.bezierCurveTo(484, 204, 420, 204, 386, 172); b.moveTo(396, 168); b.quadraticCurveTo(384, 168, 378, 180); b.stroke();
  b.fillStyle = "rgba(255,190,150,.85)"; b.beginPath(); b.ellipse(366, 154, 20, 11, 0, 0, TAU); b.fill();
}
/** Auge des Narwals folgt dem Ball, zwinkert, kneift beim Tor fröhlich zu */
function auge(c, s, t) {
  const x = 434, y = 122, bl = s.view && s.view.b, dx = bl ? clamp((bl.x - M - x) / 700, -1, 1) : -0.5, dy = bl ? clamp((bl.y - y) / 500, 0, 1) : 0.4;
  if (s.goalT < JUBEL || (!s.calm && Math.sin(t * 0.7) > 0.994)) { c.lineWidth = 8; c.strokeStyle = L; c.beginPath(); c.moveTo(x - 26, y + 8); c.quadraticCurveTo(x, y - 24, x + 26, y + 8); c.stroke(); return; }
  shape(c, ell(x, y, 28, 30), "#fffbea", L, 6); shape(c, ell(x + dx * 11, y + dy * 11, 15, 17), L, null); shape(c, ell(x + dx * 11 - 5, y + dy * 11 - 6, 5.5), "#fff", null);
}
/** Atemloch: Fontäne in Regenbogen- und Teamfarbe beim Tor, sonst kleiner Hauch */
function fontaene(c, t, g, gi, calm) {
  const on = g < JUBEL ? Math.min(1, g / 0.25) * clamp((JUBEL - g) / 0.6, 0, 1) : 0; if (!on || calm && !on) return;
  const x = 404, y = 60; for (let k = 0; k < 6; k++) { const d = (k - 2.5) * 34 * on, h = (190 - Math.abs(k - 2.5) * 22) * on; c.strokeStyle = k % 2 ? "#fff1d4" : BOGEN[k]; c.lineWidth = 15; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + d * 0.2, y - h * 1.2, x + d * 1.1, y - h * 1.25, x + d * 1.9, y - h * 0.35); c.stroke(); }
  for (let k = 0; k < 16; k++) { const p = (t * 0.9 + k * 0.618) % 1, d = ((k * 0.377) % 1 - 0.5) * 300; c.fillStyle = k % 3 ? "#fff6dc" : TEAM[gi || 0]; c.beginPath(); c.arc(x + d * p, y - on * 220 * 4 * p * (1 - p) * 0.9, 7 - p * 3, 0, TAU); c.fill(); }
}
/** Schatztruhe: hier landet der Regenbogen. Beim Tor springt Gold heraus */
function truhe(c, t, g, calm) {
  const x = -345, y = 96; glow(c, x, y - 46, 92, "255,238,150", 0.8 + (calm ? 0 : 0.12 * Math.sin(t * 2)));
  if (g < JUBEL && !calm) for (let k = 0; k < 14; k++) { const p = (g * 0.8 + k * 0.618) % 1, d = ((k * 0.377) % 1 - 0.5) * 220; shape(c, ell(x + d * p, y - 44 - 150 * 4 * p * (1 - p) * 0.8, 9 * Math.abs(Math.cos(t * 6 + k)) + 2, 10), "#ffd94f", L, 3); }
  blit(c, layer("n-truhe", x - 70, y - 90, x + 70, y + 20, b => {
    shape(b, poly([[x - 50, y - 44], [x - 58, y - 78], [x + 40, y - 84], [x + 50, y - 44]]), "#8d4056", L, 5); b.fillStyle = "#ffd98a"; b.fillRect(x - 12, y - 78, 12, 32);
    for (const [dx, dy, r] of [[-32, -42, 13], [-10, -50, 14], [14, -46, 13], [33, -40, 11], [2, -38, 12]]) { shape(b, ell(x + dx, y + dy, r), "#ffd94f", L, 4); b.fillStyle = "#fff6c0"; b.beginPath(); b.arc(x + dx - 3, y + dy - 4, 3.6, 0, TAU); b.fill(); }
    shape(b, box(x - 52, y - 40, 104, 50, 6), "#b0546a", L, 5); b.fillStyle = "#ffd98a"; b.fillRect(x - 49, y - 37, 98, 8); shape(b, box(x - 11, y - 38, 22, 24, 5), "#ffd98a", L, 4);
  }));
}

// ---------- Tierpiraten ----------
// Köpfe als Ebenen (Mitte 0,0; Radius rund 34), Augen und Pfoten leben
const TIERE = {
  walross: b => {
    shape(b, ell(0, 0, 40, 38), "#b98a86", L, 5); shape(b, c => { c.ellipse(-15, 16, 20, 15, 0, 0, TAU); }, "#e8c4b4", L, 4); shape(b, ell(15, 16, 20, 15), "#e8c4b4", L, 4); shape(b, ell(0, 5, 9, 6), L, null);
    for (const d of [-1, 1]) shape(b, poly([[d * 8, 25], [d * 20, 25], [d * 15, 47]]), "#fffaf0", L, 3.5);
    shape(b, c => { c.moveTo(-56, -16); c.quadraticCurveTo(-46, -46, -22, -44); c.quadraticCurveTo(0, -70, 22, -44); c.quadraticCurveTo(46, -46, 56, -16); c.quadraticCurveTo(0, -38, -56, -16); c.closePath(); }, "#176e6c", L, 5); b.lineWidth = 5; b.strokeStyle = "#ffe3b0"; b.beginPath(); b.moveTo(-48, -21); b.quadraticCurveTo(0, -42, 48, -21); b.stroke(); pfote(b, 0, -45, 0.42, "#ffe3b0");
  },
  fuchs: b => {
    for (const d of [-1, 1]) { shape(b, poly([[d * 34, -8], [d * 36, -52], [d * 8, -30]]), "#ff9a4d", L, 5); }
    shape(b, c => { c.moveTo(-38, -10); c.quadraticCurveTo(0, -46, 38, -10); c.quadraticCurveTo(36, 18, 0, 38); c.quadraticCurveTo(-36, 18, -38, -10); c.closePath(); }, "#ff9a4d", L, 5); shape(b, c => { c.moveTo(-34, 6); c.quadraticCurveTo(-8, 4, 0, 14); c.quadraticCurveTo(8, 4, 34, 6); c.quadraticCurveTo(24, 26, 0, 35); c.quadraticCurveTo(-24, 26, -34, 6); }, "#fff4df", null); shape(b, ell(0, 28, 7, 5.5), L, null);
    shape(b, c => { c.moveTo(-38, -12); c.quadraticCurveTo(0, -46, 38, -12); c.quadraticCurveTo(0, -28, -38, -12); c.closePath(); }, "#10a088", L, 4.5); shape(b, poly([[-36, -14], [-60, -22], [-52, -4]]), "#10a088", L, 4);
  },
  baer: b => {
    for (const d of [-1, 1]) { shape(b, ell(d * 29, -28, 14), "#8c5a4a", L, 5); shape(b, ell(d * 29, -27, 6), "#e8b594", null); }
    shape(b, ell(0, 0, 40, 38), "#a06a54", L, 5); shape(b, ell(0, 15, 20, 15), "#ecc7a4", null); shape(b, ell(0, 8, 8, 6), L, null); b.lineWidth = 4; b.strokeStyle = L; b.beginPath(); b.moveTo(-8, 20); b.quadraticCurveTo(0, 28, 8, 20); b.stroke();
    b.fillStyle = "#fff1d4"; b.beginPath(); inside(b, ell(0, 0, 38, 36), () => { b.fillRect(-40, -40, 80, 20); b.fillStyle = "#ff6f5f"; b.fillRect(-40, -34, 80, 7); }); b.lineWidth = 4; b.strokeStyle = L; b.beginPath(); b.moveTo(-33, -20); b.lineTo(33, -20); b.stroke();
  },
  hase: b => {
    for (const [d, a] of [[-1, -0.14], [1, 0.3]]) { b.save(); b.translate(d * 15, -26); b.rotate(a); shape(b, ell(0, -24, 11, 32), "#fff1e6", L, 5); shape(b, ell(0, -22, 5, 21), "#ffa698", null); b.restore(); }
    shape(b, ell(0, 0, 35, 34), "#fff1e6", L, 5); shape(b, ell(0, 9, 6, 4.5), "#ff7466", null); shape(b, box(-7, 16, 14, 12, 2), "#fff", L, 3); b.fillStyle = "rgba(255,140,120,.5)"; for (const d of [-1, 1]) { b.beginPath(); b.ellipse(d * 23, 11, 7, 5, 0, 0, TAU); b.fill(); }
    b.lineWidth = 5; b.strokeStyle = L; b.beginPath(); b.moveTo(-33, -14); b.lineTo(33, -20); b.stroke();
  },
  frosch: b => {
    for (const d of [-1, 1]) shape(b, ell(d * 20, -22, 16), "#7fd35f", L, 5); shape(b, ell(0, 4, 40, 29), "#7fd35f", L, 5); shape(b, ell(0, 20, 26, 11), "#d9f5a4", null); b.lineWidth = 4.5; b.strokeStyle = L; b.beginPath(); b.moveTo(-24, 8); b.quadraticCurveTo(0, 25, 24, 8); b.stroke();
    shape(b, c => { c.moveTo(-26, 31); c.lineTo(26, 31); c.lineTo(0, 48); c.closePath(); }, "#ff7466", L, 4);
  },
};
// Ort, Augen (Abstand, Höhe, Größe), Fell der Pfoten
const CREW = [["walross", -222, 82, 14, -9, 7, "#b98a86"], ["fuchs", -112, 92, 15, -3, 7, "#ff9a4d"], ["baer", 102, 88, 14, -5, 6.5, "#a06a54"], ["hase", 192, 84, 13, -3, 7, "#fff1e6"], ["frosch", 280, 76, 20, -23, 9, "#7fd35f"]];
function mannschaft(c, s, w, t) {
  const jub = s.goalT < JUBEL, ball = s.view && s.view.b, duck = w.lunte > 0 ? smooth(w.lunte * 3) : w.knall < 0.5 ? 1 - w.knall * 2 : 0;
  CREW.forEach(([n, x, y0, ad, ay, ar, col], i) => {
    const hop = s.calm ? (jub ? 10 : 0) : jub ? Math.abs(Math.sin(t * 5.2 + i * 0.8)) * 34 * clamp((JUBEL - s.goalT) / 0.5, 0, 1) : Math.sin(t * 1.7 + i * 1.4) * 2.4, y = y0 - hop + duck * 9;
    // Ausschau: Kopf folgt dem Ball
    const lx = ball ? clamp((ball.x - M - x) / 500, -1, 1) : 0, ly = ball ? clamp((ball.y - y) / 400, -0.3, 1) : 0.4;
    c.save(); c.translate(x, y); shape(c, box(-24, 26, 48, 60, 10), i % 2 ? "#fff1d4" : "#17807a", L, 5);
    if (jub) for (const d of [-1, 1]) { c.lineCap = "round"; for (const [lw, cc] of [[20, L], [11, col]]) { c.lineWidth = lw; c.strokeStyle = cc; c.beginPath(); c.moveTo(d * 24, 40); c.lineTo(d * 50, -14); c.stroke(); } }
    c.rotate(lx * 0.09); blit(c, layer("n-t-" + n, -66, -92, 66, 56, TIERE[n]));
    for (const d of [-1, 1]) {
      if (duck > 0.4 || (n !== "frosch" && jub)) { c.lineWidth = 4.5; c.strokeStyle = L; c.beginPath(); if (jub) { c.arc(d * ad, ay + 3, ar, Math.PI, TAU); } else { c.moveTo(d * (ad + ar), ay - ar * 0.6); c.lineTo(d * (ad - ar * 0.6), ay); c.lineTo(d * (ad + ar), ay + ar * 0.6); } c.stroke(); continue; }
      if (n === "hase" && d > 0) { shape(c, ell(d * ad, ay, 10), L, null); continue; }
      shape(c, ell(d * ad, ay, ar, ar * 1.15), "#fffdf4", L, 3); shape(c, ell(d * ad + lx * ar * 0.4, ay + ly * ar * 0.4, ar * 0.55, ar * 0.65), L, null);
    }
    if (duck > 0.05 && !jub) for (const d of [-1, 1]) shape(c, ell(d * 38, -4 + (1 - duck) * 50, 13, 14), col, L, 4.5);
    c.restore();
  });
}
/** Drehkanone mittschiffs: zielt zu uns; Lunte brennt, Rohr bläht sich, Rauchring; beim Tor Konfetti */
const RohrY = 62;
function kanone(c, s, w, t) {
  const jub = s.goalT < JUBEL, g = jub ? s.goalT : 99, kn = Math.min(w.knall, g), ruck = kn < 0.5 ? 1 - kn * 2 : 0, voll = w.lunte, k = 1 + voll * 0.12 + (voll && !s.calm ? Math.sin(t * 16) * 0.012 : 0) - ruck * 0.12;
  c.save(); c.translate(0, RohrY + ruck * 14);
  blit(c, layer("n-lafette", -60, 0, 60, 76, b => { shape(b, poly([[-30, 14], [30, 14], [46, 70], [-46, 70]]), "#8d4056", L, 5); shape(b, ell(0, 40, 12), "#ffd98a", L, 4); }));
  c.scale(k, k);
  if (voll) glow(c, 0, 0, 92, "255,190,90", 0.4 + 0.5 * voll);
  blit(c, layer("n-rohr", -62, -62, 62, 62, b => { shape(b, ell(0, 0, 52), linX(b, -52, 52, [[0, "#ffe9ad"], [0.4, "#f3b94c"], [1, "#b3663f"]]), L, 6); shape(b, ell(0, 0, 41), "#e08a45", L, 4); shape(b, ell(0, 0, 32), "#291634", L, 4); b.lineWidth = 6; b.strokeStyle = "rgba(255,255,240,.9)"; b.beginPath(); b.arc(0, 0, 47, 3.5, 4.6); b.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4; b.fillStyle = L; b.beginPath(); b.arc(Math.cos(a) * 47, Math.sin(a) * 47, 3, 0, TAU); b.fill(); } }));
  if (voll) { const kk = smooth(voll * 1.6); kokos(c, 0, 6 - 0, 26 * kk, 0); }
  // Lunte oben: brennt sichtbar herunter
  if (voll) { const e = 1 - voll; c.lineWidth = 6; c.strokeStyle = L; c.beginPath(); c.moveTo(24, -46); c.quadraticCurveTo(30, -70, 30 + 34 * e, -72 - 6 * e); c.stroke(); shape(c, star(30 + 34 * e, -74 - 6 * e, 9, 20 + (s.calm ? 0 : Math.sin(t * 13) * 3), 7, t * 2), "#ffd94f", "#ff6f4a", 4); }
  c.restore();
  // Rauch: ein weicher Ring, kein Blitz
  if (kn < 1) { const a = (1 - kn) ** 1.4, r = 40 + eoo(kn) * 74; for (let i = 0; i < 9; i++) { const q = i * TAU / 9; c.fillStyle = `rgba(255,246,226,${0.92 * a})`; c.beginPath(); c.arc(Math.cos(q) * r, RohrY + Math.sin(q) * r * 0.72 - kn * 26, 25 * (0.5 + 0.7 * Math.min(1, kn * 3)), 0, TAU); c.fill(); } }
  if (jub && !s.calm) konfetti(c, g, s.goalI);
}
const eoo = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
function konfetti(c, g, gi) {
  const a = clamp((JUBEL - g) / 0.7, 0, 1); c.globalAlpha = a;
  for (let i = 0; i < 110; i++) { const u = (i * 0.618034) % 1, v = (i * 0.7320508) % 1, k = eoo(g * (0.9 + v * 0.5)), x = (u - 0.5) * 1500 * k + Math.sin(g * 3 + i) * 14, y = RohrY - (60 + v * 330) * k + g * g * (26 + v * 30); c.save(); c.translate(x, y); c.rotate(i + g * (2 + v * 3)); c.fillStyle = i % 3 ? BOGEN[i % 6] : TEAM[gi || 0]; const q = 10 + v * 7; c.fillRect(-q, -q * 0.45 * Math.cos(g * 5 + i), q * 2, q * 0.9 * Math.cos(g * 5 + i)); c.restore(); }
  c.globalAlpha = 1;
}
/** Kokosnuss: drei Keimlöcher sind ihr verdutztes Gesicht */
function kokos(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / 30, r / 30);
  blit(c, layer("n-kokos", -40, -46, 40, 36, b => { shape(b, poly([[-9, -26], [-15, -42], [-2, -34], [6, -43], [9, -27]]), "#c98a4f", L, 4); shape(b, ell(0, 0, 30), "#8a4f33", "#fff1d4", 9); shape(b, ell(0, 0, 30), "#8a4f33", L, 5); inside(b, ell(0, 0, 28), () => { b.strokeStyle = "#c58a56"; b.lineWidth = 3.5; for (let i = 0; i < 9; i++) { b.beginPath(); b.moveTo(-26 + i * 7, -20 + (i % 3) * 5); b.lineTo(-22 + i * 6, -4 + (i % 2) * 7); b.stroke(); } b.fillStyle = "rgba(255,220,170,.35)"; b.beginPath(); b.ellipse(-10, -14, 11, 7, -0.6, 0, TAU); b.fill(); }); for (const [dx, dy, q] of [[-10, 0, 6], [10, 0, 6], [0, 13, 5]]) shape(b, ell(dx, dy, q), "#2a1320", null); b.fillStyle = "#fff"; for (const d of [-12, 8]) { b.beginPath(); b.arc(d, -2, 2, 0, TAU); b.fill(); } }));
  c.restore();
}

// ---------- unser Deck: alles, was die Neigung zeigt ----------
const LX = () => 655 * W / W0, BAHN = () => 560 * W / W0;
function reling(c, x0, x1) {
  tile(c, layer("n-reling", 0, RL - 4, 88, FT + 12, b => {
    shape(b, c2 => { c2.moveTo(34, RL + 8); c2.lineTo(54, RL + 8); c2.quadraticCurveTo(48, RL + 18, 57, RL + 27); c2.quadraticCurveTo(48, RL + 36, 54, FT + 4); c2.lineTo(34, FT + 4); c2.quadraticCurveTo(40, RL + 36, 31, RL + 27); c2.quadraticCurveTo(40, RL + 18, 34, RL + 8); c2.closePath(); }, "#ffe3b0", L, 4.5);
    b.fillStyle = L; b.fillRect(-4, RL - 3, 100, 19); b.fillStyle = "#e8685d"; b.fillRect(-4, RL + 1, 100, 11); b.fillStyle = "#ffb08c"; b.fillRect(-4, RL + 1, 100, 4);
    b.fillStyle = L; b.fillRect(-4, FT - 6, 100, 17); b.fillStyle = "#5e2c4e"; b.fillRect(-4, FT - 3, 100, 10); b.fillStyle = "rgba(255,227,176,.5)"; b.fillRect(-4, FT - 3, 100, 3);
  }), 0, x0, x1);
  for (const d of [-1, 1]) blit(c, layer("n-ecke" + d, M + d * 830 - 200, -420, M + d * 830 + 200, FT + 24, b => ecke(b, d)));
}
/** Bildrahmen links und rechts: Wanten unseres Schiffs, Kisten, Fässer, Tauwerk */
function ecke(b, d) {
  const X = k => M + d * k; b.lineCap = "round";
  const sp = [748, 806, 868, 934], top = 896;
  for (const [lw, col] of [[12, L], [5, "#d59a72"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); for (const e of sp) { b.moveTo(X(e), RL); b.lineTo(X(top + (e - 840) * 0.06), -420); } b.stroke(); b.lineWidth = lw * 0.7; b.beginPath(); for (let y = 236; y > -400; y -= 46) { const k = (RL - y) / (RL + 420), xa = 748 + (top - 5.5 - 748) * k, xb = 934 + (top + 5.6 - 934) * k; b.moveTo(X(xa), y); b.quadraticCurveTo(X((xa + xb) / 2), y + 8, X(xb), y); } b.stroke(); }
  // Jungfern (Holzaugen)
  for (const e of sp) { shape(b, ell(X(e), RL - 12, 13), "#ffe3b0", L, 4.5); shape(b, ell(X(e), RL - 12, 4), L, null); }
}
/** Laternen, Wasserwaagen-Fass mit Krebs, Taljen und das Wasser auf den Planken */
function bewegt(c, s, w, t) {
  const calm = s.calm, wk = w.a * 0.46 + (calm ? 0 : Math.sin(t * 2.1) * 0.02);
  // Wasser läuft über die Planken nach unten
  if (Math.abs(w.a) > 0.12) {
    const dir = Math.sign(w.a), a = clamp(Math.abs(w.a) * 1.1 - 0.1, 0, 1), B = W * 1.06; c.lineCap = "round";
for (let i = 0; i < 15; i++) {
      const u = (((i * 0.618 + (calm ? 0 : dir * t * (0.12 + (i % 4) * 0.02))) % 1) + 1) % 1, y = 366 + ((i * 97) % 280), k = kAt(y) * (0.8 + (i % 3) * 0.2), x = at(M + (u - 0.5) * B, y), l = 105 * k * a, h = 6.5 * k;
      c.globalAlpha = Math.min(1, Math.sin(u * Math.PI) * 3) * a; c.fillStyle = "rgba(120,232,200,.85)"; c.beginPath(); c.moveTo(x - dir * l, y); c.bezierCurveTo(x - dir * l * 0.5, y - h * 0.4, x - dir * l * 0.3, y - h, x, y - h); c.arc(x, y, h, -Math.PI / 2, Math.PI / 2, dir < 0); c.bezierCurveTo(x - dir * l * 0.3, y + h, x - dir * l * 0.5, y + h * 0.4, x - dir * l, y); c.fill();
      c.fillStyle = "#fffdf0"; c.beginPath(); c.ellipse(x - dir * h * 0.2, y - h * 0.3, h * 1.1, h * 0.36, 0, 0, TAU); c.fill();
    } c.globalAlpha = 1;
  }
  // Laternen am Kran: Die tiefere Seite leuchtet Koralle, kündigt vorher ruhig an
  for (const d of [-1, 1]) {
    const x = M + d * LX(), an = w.dir === d ? Math.max(w.warn, Math.abs(w.a)) : 0;
    blit(c, layer("n-kran" + d, -90, 0, 90, RL + 10, b => { const p = q => { q.moveTo(d * 62, RL); q.lineTo(d * 62, 66); q.quadraticCurveTo(d * 62, 18, d * 20, 18); q.quadraticCurveTo(0, 18, 0, 38); }; for (const [lw, col] of [[20, L], [10, "#b9695a"]]) { b.lineWidth = lw; b.strokeStyle = col; b.beginPath(); p(b); b.stroke(); } shape(b, box(d * 62 - 16, RL - 12, 32, 18, 4), "#ffe3b0", L, 4.5); }), x);
    c.save(); c.translate(x, 36); c.rotate(-wk - (an && w.warn && !calm ? Math.sin(t * 9) * 0.06 : 0));
    if (an > 0) glow(c, 0, 92, 132, "255,120,84", 0.95 * an); else glow(c, 0, 92, 80, "255,226,150", 0.55);
    blit(c, layer("n-laterne" + (an > 0.05 ? 1 : 0), -44, -6, 44, 146, b => { b.lineWidth = 8; b.strokeStyle = L; b.beginPath(); b.moveTo(0, 0); b.lineTo(0, 46); b.stroke(); b.lineWidth = 3; b.strokeStyle = "#ffe3b0"; b.stroke(); shape(b, ell(0, 50, 10), null, L, 5); shape(b, box(-26, 66, 52, 56, 12), an > 0.05 ? "#ff7a5c" : "#ffe9a6", L, 5.5); shape(b, ell(0, 96, 10, 17), an > 0.05 ? "#ffe9a6" : "#fffbe6", null); shape(b, poly([[-31, 68], [-14, 50], [14, 50], [31, 68]]), "#17807a", L, 5); shape(b, box(-31, 118, 62, 13, 5), "#17807a", L, 5); b.fillStyle = L; b.fillRect(-13, 68, 3.5, 50); b.fillRect(10, 68, 3.5, 50); }));
    c.restore();
  }
  // Wasserwaage: Fass rollt auf der Reling, ein Krebs balanciert obenauf
  const r = 43, fx = M + w.fass * BAHN(), zit = w.warn && !calm ? Math.sin(t * 17) * 1.6 : 0, fy = RL - r - 1;
  for (const d of [-1, 1]) shape(c, box(M + d * (BAHN() + r + 12) - 9, RL - 34, 18, 38, 6), "#ffe3b0", L, 4.5);
  shape(c, box(M - 5, RL + 1, 10, 11, 1), "#ffe3b0", null);
  if (w.rollt) { const dir = w.dir; c.strokeStyle = "rgba(255,246,220,.8)"; c.lineWidth = 5; for (const [dy, l] of [[-20, 34], [4, 50], [24, 30]]) { c.beginPath(); c.moveTo(fx - dir * (r + 12), fy + dy); c.lineTo(fx - dir * (r + 12 + l), fy + dy); c.stroke(); } }
  c.save(); c.translate(fx + zit, fy); c.save(); c.rotate(w.fass * BAHN() / r);
  blit(c, layer("n-fass", -50, -50, 50, 50, b => { shape(b, ell(0, 0, r), "#17807a", L, 5.5); shape(b, ell(0, 0, 33), "#e8a06a", L, 4); inside(b, ell(0, 0, 31), () => { b.fillStyle = "#b9695a"; b.fillRect(-11, -36, 22, 72); b.strokeStyle = L; b.lineWidth = 3; for (const q of [-11, 11]) { b.beginPath(); b.moveTo(q, -36); b.lineTo(q, 36); b.stroke(); } }); pfote(b, 0, 2, 0.84, "#fff1d4"); b.lineWidth = 5; b.strokeStyle = "rgba(180,255,220,.75)"; b.beginPath(); b.arc(0, 0, 38, 3.6, 4.7); b.stroke(); }));
  c.restore(); krebs(c, -r - 2, w, t, calm, s.goalT < JUBEL); c.restore();
}
function krebs(c, y, w, t, calm, jub) {
  const lauf = w.rollt && !calm ? Math.sin(t * 18) : 0, wipp = jub && !calm ? Math.abs(Math.sin(t * 6)) * 16 : 0; c.save(); c.translate(0, y - wipp); c.rotate(-w.dir * w.warn * 0.2 + lauf * 0.06);
  c.strokeStyle = L; c.lineWidth = 5; c.beginPath(); for (const d of [-1, 1]) for (const k of [0, 1, 2]) { c.moveTo(d * 12, -12); c.lineTo(d * (20 + k * 5), -10); c.lineTo(d * (17 + k * 6) + lauf * (k % 2 ? 4 : -4), 3); } c.stroke();
  for (const d of [-1, 1]) { const h = w.warn || jub ? 16 : w.dir === d && w.rollt ? 14 : 4; c.lineWidth = 6; c.beginPath(); c.moveTo(d * 18, -18); c.lineTo(d * 31, -20 - h); c.stroke(); shape(c, q => { q.moveTo(d * 31, -22 - h); q.arc(d * 33, -28 - h, 11, 0.9, 0.9 + TAU * 0.86); q.closePath(); }, "#ffd04f", L, 4); }
  shape(c, ell(0, -14, 24, 16), "#ffd04f", L, 4.5); for (const d of [-1, 1]) { c.lineWidth = 4; c.beginPath(); c.moveTo(d * 8, -26); c.lineTo(d * 9, -36); c.stroke(); shape(c, ell(d * 9, -38, 7), "#fffdf4", L, 3.5); shape(c, ell(d * 9 + (w.rollt || w.warn ? w.dir * 3 : 0), -37, 3.2), L, null); }
  c.lineWidth = 3.5; c.beginPath(); c.arc(0, -14, 8, 0.3, Math.PI - 0.3); c.stroke(); c.restore();
}

// ---------- Hindernisse ----------
const boden = o => { const q = o.luke; if (!q) return G; const e = Math.abs(o.x - q.x) - q.top / 2; return G - q.h * clamp(1 - e / q.L, 0, 1); };
function nuss(c, o, el, s) {
  const G = boden(o);
  const z = schuss(o, el), x = o.x, k = z.bis < WARN ? 1 - z.bis / WARN : 0;
  if (k > 0) { // Zielring zieht sich zusammen, der Schatten wächst
    const e = back(Math.min(1, k * 5)); c.save(); c.translate(x, G + 1); c.scale(1, 0.26);
    c.fillStyle = "rgba(44,16,54,.5)"; c.beginPath(); c.arc(0, 0, 96 * e, 0, TAU); c.fill(); c.lineWidth = 15; c.strokeStyle = L; c.beginPath(); c.arc(0, 0, 96 * e, 0, TAU); c.stroke(); c.lineWidth = 9; c.strokeStyle = "#ffe27a"; c.stroke();
    c.lineWidth = 13; c.strokeStyle = "#ff7466"; c.beginPath(); c.arc(0, 0, 92 - 62 * k, 0, TAU); c.stroke(); c.fillStyle = "#fff1d4"; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.restore();
    for (const d of [-1, 1]) { const y = G - 6 - Math.abs(Math.sin(k * 9)) * 8; shape(c, poly([[x + d * 122, y - 20], [x + d * 98, y - 4], [x + d * 122, y + 12]]), "#ffe27a", INK, 4); }
  }
  if (z.bis < FLUG) { const u = 1 - z.bis / FLUG, y0 = RohrY, Y = v => y0 + (G - 26 - y0) * v - 4 * 170 * v * (1 - v), X = v => M + (x - M) * v; for (let i = 5; i > 0; i--) { const v = u - i * 0.045; if (v > 0) { c.fillStyle = `rgba(255,246,226,${0.62 - i * 0.1})`; c.beginPath(); c.arc(X(v), Y(v), (20 - i * 2) * (0.6 + v * 0.5), 0, TAU); c.fill(); } } kokos(c, X(u), Y(u), 25 + 13 * u, u * 7); }
  const e = z.seit; if (e < 2.4 && !s.calm) {
    if (e < 0.5) { const q = eoo(e / 0.5); c.strokeStyle = `rgba(255,246,220,${0.95 * (1 - q)})`; c.lineWidth = 13 * (1 - q) + 3; c.beginPath(); c.ellipse(x, G, 40 + 110 * q, 10 + 20 * q, 0, 0, TAU); c.stroke(); }
    for (let i = 0; i < 12; i++) { const v = -1 + i / 5.5, px = x + v * 330 * e, py = G - 14 - (300 + ((i * 7) % 5) * 60 - Math.abs(v) * 120) * e + 900 * e * e; if (py < G) shape(c, ell(px, py, 9 - (i % 3) * 1.6), i % 2 ? "#f2fff8" : "#8ff0cc", INK, 3); }
    for (const d of [-1, 1]) { const h = Math.abs(Math.sin(Math.min(e, 1) * Math.PI * 1.5)) * 60 * Math.max(0, 1 - e), px = x + d * (26 + 95 * eoo(e / 1.4)); c.globalAlpha = clamp((2.4 - e) / 0.6, 0, 1); c.save(); c.translate(px, G - 21 - h); c.rotate(d * (0.4 + (1 - Math.min(1, e)) * 3)); c.scale(1.35, 1.35); const hp = q => { q.arc(0, 0, 24, 0, Math.PI); q.closePath(); }; shape(c, hp, "#8a4f33", INK, 4.5); shape(c, ell(0, 0, 24, 8), "#fffbee", INK, 4); shape(c, ell(0, 0, 13, 4), "#d8f4e6", null); c.restore(); c.globalAlpha = 1; }
  }
}
/** Rah mit gerefftem Segel, hängt an Tauen und schwingt mit dem Deck */
function rah(c, o, el) {
  const x = rahX(o, el), y = o.y, hw = o.w / 2;
  c.lineCap = "round"; for (const [lw, col] of [[7, L], [3, "#ffe3b0"]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); for (const e of [-1, 1]) { c.moveTo(x + e * (hw - 18), y + 4); c.lineTo(o.cx + e * (hw - 50), -420); } c.stroke(); }
  c.save(); c.translate(x, y); blit(c, layer("n-rah", -hw - 16, -12, hw + 16, 58, b => {
    for (let k = 0; k < 5; k++) { const a = -hw + 10 + k * (o.w - 20) / 5, q = (o.w - 20) / 5; shape(b, g => { g.moveTo(a, 12); g.quadraticCurveTo(a + q / 2, 76, a + q, 12); g.closePath(); }, k % 2 ? "#ff8169" : "#fff1d4", INK, 4); }
    shape(b, box(-hw, 0, o.w, o.h, 9), lin(b, 0, o.h, [[0, "#ffe9b8"], [0.5, "#f0b765"], [1, "#b9695a"]]), INK, 5); for (const e of [-1, 1]) { shape(b, box(e * (hw - 18) - 8, -4, 16, o.h + 8, 4), "#17807a", INK, 4); shape(b, ell(e * hw, o.h / 2, 7, 12), "#ffd98a", INK, 4); }
  })); c.restore();
}
/** Ladeluke: Rampe mit Gitter, darunter schauen zwei Augenpaare heraus */
function luke(c, o, t) {
  const a = o.top / 2, y = G - o.h; c.save(); c.translate(o.x, 0);
  blit(c, layer("n-luke", -o.w / 2 - 16, y - 12, o.w / 2 + 16, G + 14, b => {
    const p = q => { q.moveTo(-a - o.L, G + 3); q.lineTo(-a, y); q.lineTo(a, y); q.lineTo(a + o.R, G + 3); q.closePath(); };
    shape(b, p, lin(b, y, G, [[0, "#1fa38c"], [1, "#0f6a68"]]), INK, 5);
    inside(b, p, () => { b.strokeStyle = "rgba(10,48,58,.5)"; b.lineWidth = 3.5; for (const d of [-1, 1]) for (let k = 1; k < 5; k++) { const x = a + k * 20; b.beginPath(); b.moveTo(d * x, G + 4); b.lineTo(d * x, y); b.stroke(); } });
    shape(b, box(-a + 14, y + 14, o.top - 28, o.h - 18, 6), "#241433", INK, 4);
    b.lineWidth = 10; b.strokeStyle = INK; b.beginPath(); b.moveTo(-a - o.L + 6, G - 1); b.lineTo(-a, y + 1); b.lineTo(a, y + 1); b.lineTo(a + o.R - 6, G - 1); b.stroke(); b.lineWidth = 5; b.strokeStyle = "#ffe3b0"; b.stroke();
  }));
  const zu = Math.sin(t * 0.9) > 0.985; for (const x of [-36, 34]) for (const d of [-1, 1]) { if (zu) { c.fillStyle = "#ffe27a"; c.fillRect(x + d * 9 - 6, y + 28, 12, 3); } else { shape(c, ell(x + d * 9, y + 29, 7, 8), "#ffe27a", null); shape(c, ell(x + d * 9 + Math.sin(t * 0.7) * 2.5, y + 30, 3, 5), INK, null); } }
  c.strokeStyle = "#ffe3b0"; c.lineWidth = 6; c.beginPath(); for (let k = 1; k < 6; k++) { const x = -a + 14 + k * (o.top - 28) / 6; c.moveTo(x, y + 14); c.lineTo(x, G - 5); } c.stroke();
  c.restore();
}
const roll = { x: 1010, y: 616, vx: 420, vy: 0 };
export const szenen = {
  ruhe: { t: 0.6 },
  ansage: { t: 8.75, ball: { x: 700, y: 480, vx: 160, vy: 40 } },
  "ansage-kippen": { t: 13.7, ball: { x: 1000, y: 616, vx: 40, vy: 0 } },
  aktion: { t: 9.4, ball: roll, a: { x: 640 } },
  "aktion-einschlag": { t: 9.92, ball: { x: 930, y: 470, vx: 120, vy: -640 }, a: { x: 640 } },
  "aktion-rollen": { t: 3.35, ball: { x: 960, y: 616, vx: 200, vy: 0 } },
  tor: { t: 6, tor: 0, vor: 52, ball: { x: 1660, y: 600, vx: 0, vy: 0 } },
  layout2: { t: 10.3, layout: 1, ball: { x: 1180, y: 280, vx: 160, vy: -60 } },
  layout3: { t: 8.05, layout: 2, ball: { x: 640, y: 500, vx: -40, vy: 60 }, a: { x: 380 } },
  "klein-ruhe": { t: 0.6 },
  "klein-aktion": { t: 9.4, ball: roll, a: { x: 640 } },
  "klein-ansage": { t: 8.75, ball: { x: 700, y: 480, vx: 160, vy: 40 } },
  "schnell-aktion": { t: 9.4, ball: roll, a: { x: 640 }, grafik: "low" },
};
