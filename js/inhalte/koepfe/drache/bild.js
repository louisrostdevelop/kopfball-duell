// Happs, das Drachenküken mit der Eierschale auf dem Kopf. Alles in Kopfradien gezeichnet, Blick nach rechts; dir spiegelt.
// kopf.front zeichnet den ganzen Kopf über den Grundkreis, kopf.back die Teile, die dahinter herausragen, samt weißem Rand.
import { FT, G, GOAL_W, INK, TAU, W, bigText, blit, clamp, ell, layer, poly, shape, smooth, star, trn } from "../../zeichnen.js";

const { PI, abs, cos, max, min, sin, sqrt } = Math;
const HAUT = "#e2316b", HELL = "#ff7fa6", TIEF = "#a81c50", CREME = "#ffe2a8", CREME_S = "#f0b878", SCHALE = "#c9f5ea", SCHALE_S = "#86d8cc", FLECK = "#2fb5b0", FLUEGEL = "#ffb067", MINT = "#8fe9d4", GELB = "#ffd03f", ORANGE = "#ffab2e", GOLD = "#ffd541", MAUL = "#5d0c34", ZUNGE = "#ff8fb0";
const mix = (a, b, k) => a + (b - a) * k;

// ---------- Formen (erst beim ersten Zeichnen gebaut) ----------
const kreis = (x, y, a, b = a, w = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, w, 0, TAU); return p; };
const pfade = () => { const P = d => new Path2D(d), unten = " C1.3 .52 1.2 .7 1 .77 C.76 .91 .42 .99 0 .955 C-.2 .9 -.2 .5 -.05 .42 Z"; return {
  kopf: kreis(0, 0, 0.955),
  nase: P("M.1 -.42 C.5 -.5 .74 -.36 .92 -.34 C1.22 -.4 1.42 -.1 1.29 .16 C1.2 .36 .86 .4 .4 .4 C.16 .36 .02 .1 .1 -.42 Z"),
  kiefer: P("M-.05 .42 L1.08 .3 C1.28 .34 1.24 .68 1 .77 C.76 .91 .42 .99 0 .955 C-.2 .9 -.2 .5 -.05 .42 Z"),
  // geschlossenes Maul: die Oberkante des Unterkiefers ist die Mundlinie
  frech: P("M-.05 .42 L.2 .4 C.62 .54 1.06 .46 1.25 .24" + unten), traurig: P("M-.05 .46 L.42 .48 C.7 .28 1.04 .22 1.23 .34" + unten), ups: P("M-.05 .42 L.4 .4 Q.55 .53 .7 .41 Q.84 .29 .97 .36 Q1.12 .45 1.24 .28" + unten),
  oberkante: P("M1.22 .28 C1.05 .41 .66 .41 .16 .4"),
  // Flügelchen: Knochen wie Finger, Kralle am Knick, Haut dazwischen
  fluegel: P("M-.6 .5 C-.86 .3 -1.02 .02 -1.12 -.4 L-1.1 -.66 L-1.3 -.46 C-1.6 -.6 -1.86 -.6 -2.12 -.5 C-1.92 -.36 -1.82 -.2 -1.82 .02 C-1.94 .06 -2 .14 -2.04 .28 C-1.8 .26 -1.62 .32 -1.5 .5 C-1.56 .56 -1.6 .64 -1.6 .76 C-1.3 .62 -.96 .62 -.64 .74 Z"),
  rippen: P("M-.6 .56 C-.94 .36 -1.1 .04 -1.2 -.44 M-1.2 -.44 C-1.6 -.56 -1.84 -.54 -2.06 -.5 M-1.2 -.42 C-1.5 -.2 -1.8 0 -1.96 .24 M-1.18 -.38 C-1.3 .02 -1.44 .4 -1.56 .7"),
  horn: P("M-.18 .08 C-.18 -.2 -.27 -.38 -.45 -.5 C-.1 -.56 .17 -.32 .18 .08 Z"),
  haube: P("M-1.09 -.18 L-.88 -.4 L-.68 -.18 L-.46 -.5 L-.2 -.36 L.02 -.64 L.22 -.5 L.42 -.74 L.7 -.62 C.66 -1.1 .24 -1.5 -.3 -1.54 C-.88 -1.54 -1.24 -.92 -1.09 -.18 Z"),
  haubeS: P("M-1.09 -.18 L-.88 -.4 L-.68 -.18 L-.46 -.5 L-.2 -.36 L.02 -.64 L.22 -.5 L.42 -.74 L.7 -.62 L.68 -.78 L.42 -.91 L.22 -.68 L0 -.82 L-.21 -.54 L-.48 -.69 L-.68 -.38 L-.86 -.6 L-1.12 -.42 Z"),
  riss: P("M-.25 .03 L-.15 .11 L-.05 .05 L.06 .12 L.15 .05 L.27 .09"),
  flecken: [kreis(-0.74, -0.76, 0.15, 0.19, 0.3), kreis(-0.2, -1.12, 0.17, 0.12, 0.1), kreis(0.46, -1, 0.08, 0.11, -0.4), kreis(-0.3, -0.76, 0.085, 0.07)],
  flaum: P("M-.5 -.86 Q-.62 -1.2 -.42 -1.34 Q-.36 -1.12 -.26 -1.04 Q-.24 -1.42 .02 -1.52 Q-.02 -1.24 .1 -1.08 Q.22 -1.3 .42 -1.3 Q.3 -1.1 .34 -.86 Z"),
  tropfen: P("M0 -.17 C.1 -.03 .12 .1 0 .11 C-.12 .1 -.1 -.03 0 -.17 Z"),
  flamme: P("M0 0 C-.2 0 -.2 -.2 -.07 -.29 C-.03 -.34 0 -.4 .02 -.5 C.12 -.38 .22 -.28 .19 -.12 C.17 -.02 .1 0 0 0 Z"),
  loch: P("M-.24 .02 L-.13 -.1 L-.03 -.05 L.08 -.15 L.15 -.04 L.25 -.01 L.14 .08 L.05 .05 L-.05 .14 L-.12 .06 Z"),
  splitter: P("M-.16 .1 L-.02 -.17 L.17 .02 L.04 .14 Z"),
}; };
let F0 = null; const formen = () => (F0 ||= pfade());

/** fn in einer Lage zeichnen: [Drehpunkt x, y, Winkel, Schub x, y, Maß] */
const lage = (c, T, fn) => { if (!T) return void fn(); c.save(); c.translate(T[0] + (T[3] || 0), T[1] + (T[4] || 0)); c.rotate(T[2]); if (T[5]) c.scale(T[5], T[5]); c.translate(-T[0], -T[1]); fn(); c.restore(); };
const zug = (c, p, w, col = INK) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(p); };
const voll = (c, p, col) => { c.fillStyle = col; c.fill(p); };
/** Punkte als offener Zug ("L") oder Bogen ([x, y, cx, cy]) */
const strich = (c, w, pts, col = INK) => { c.beginPath(); pts.forEach((q, i) => (i ? q.length > 2 ? c.quadraticCurveTo(q[2], q[3], q[0], q[1]) : c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
/** Offenes Maul: Die Schnauze klappt weit hoch, der Kiefer nur wenig nach unten, so bleibt er breit und über dem Schuh */
const AUFN = 0.68, AUFK = 0.5;
const drehe = (x, y, X, Y, w) => [X + (x - X) * cos(w) - (y - Y) * sin(w), Y + (x - X) * sin(w) + (y - Y) * cos(w)];

// ---------- Kleinteile ----------
const BAUSCH = [[-0.55, 0.12, 0.5], [0.5, 0.16, 0.46], [0, -0.2, 0.62], [0.05, 0.3, 0.5]];
/** Runde Rauchwolke mit Kontur */
function puff(c, x, y, s, lw, hell = "#fff", tief = "#c5cbe6", rand = 0) {
  const lauf = (plus, col, dx = 0, dy = 0, f = 1) => { c.fillStyle = col; c.beginPath(); for (const [a, b, q] of BAUSCH) { const R = s * q * f + plus; c.moveTo(x + a * s + dx + R, y + b * s + dy); c.arc(x + a * s + dx, y + b * s + dy, R, 0, TAU); } c.fill(); };
  if (rand) lauf(lw + rand, "#fff"); lauf(lw, INK); lauf(0, tief); lauf(0, hell, -s * 0.06, -s * 0.12, 0.84);
}
const fuenfeck = (c, x, y, s, a) => { for (let i = 0; i < 5; i++) { const w = a + i * TAU / 5; if (i) c.lineTo(x + cos(w) * s, y + sin(w) * s); else c.moveTo(x + cos(w) * s, y + sin(w) * s); } c.closePath(); };
/** Fußball-Muster auf einer Kugel um (x, y) */
function muster(c, x, y, R, w, col, naht) {
  c.beginPath(); fuenfeck(c, x, y, R * 0.34, w - PI / 2); for (let i = 0; i < 5; i++) { const a = w - PI / 2 + i * TAU / 5; fuenfeck(c, x + cos(a) * R * 0.92, y + sin(a) * R * 0.92, R * 0.33, a + PI); } c.fillStyle = col; c.fill();
  c.beginPath(); for (let i = 0; i < 5; i++) { const a = w - PI / 2 + i * TAU / 5, b = a + TAU / 10; c.moveTo(x + cos(a) * R * 0.34, y + sin(a) * R * 0.34); c.lineTo(x + cos(a) * R * 0.64, y + sin(a) * R * 0.64); c.moveTo(x + cos(b) * R * 0.62, y + sin(b) * R * 0.62); c.lineTo(x + cos(b) * R, y + sin(b) * R); } c.lineWidth = R * 0.07; c.strokeStyle = naht; c.stroke();
}
function ball(c, x, y, r, w, gold) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = gold ? GOLD : "#fff"; c.fill(); c.save(); c.clip(); muster(c, x, y, r, w, gold ? "#c9730a" : INK, gold ? "#c9730a" : INK); if (gold) voll(c, kreis(x - r * 0.35, y - r * 0.45, r * 0.3, r * 0.17, -0.7), "#fffbe0"); c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = r * 0.17; c.strokeStyle = INK; c.stroke(); c.restore(); }
/** Schallbogen: Band mit dunkler Kontur, wölbt sich nach vorn */
function bogen(c, x, y, R, w, col, dick, lw) { const a = 0.95; c.lineCap = "round"; for (const [b, f] of [[dick + lw * 2, INK], [dick, col]]) { c.beginPath(); c.arc(x - cos(w) * R * 0.7, y - sin(w) * R * 0.7, R, w - a, w + a); c.lineWidth = b; c.strokeStyle = f; c.stroke(); } }

// ---------- Haltung: alles, was sich bewegt, als Zahlen ----------
// feld läuft vor den Spielern und merkt sich hier, was der Kopf-Zeichnung fehlt (Zustand, Tempo, Zeit seit dem Tor). Gilt
// nur für dasselbe Bild: Zeit und Ort müssen passen, sonst zeichnet front den ruhigen Kopf (Menüs, Karten).
const MERK = [null, null];
const gemerkt = (x, y, t) => MERK.find((m, i) => m && t !== undefined && abs(m.t + i * 3 - t) < 1e-6 && m.x === x && m.y === y);
/** Sekunden seit dem Tor in echter Zeit: moodT läuft von 3 herunter, die ersten 0,9 s in Zeitlupe (st.slow, 28 %) */
const seitTor = p => { const g = 3 - p.moodT; return !p.mood || g < 0 ? -1 : g < 0.252 ? g / 0.28 : 0.9 + g - 0.252; };
const zwischen = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

const RUHE = { maul: 0, mund: "frech", augen: "auf", brau: 0, blick: null, ohr: 0, hx: 0, hy: 0, hw: 0, rot: 0.03, voll: 0, trotz: 0, rauch: 0, dampf: 0, traene: 0, rouge: 0.5, funke: 0, ab: 0, abx: 0, aby: 0, abw: 0, ringe: 0, ball: null, schweiss: 0, splitter: 0, troete: 0, troeteW: -0.1 };
function haltung(o, m) {
  const ruhig = m?.ruhig, t = ruhig ? 0.4 : o.t ?? 0.4, mood = o.mood || (o.effort ? "kraft" : ""), a = sin(t * 2.4), p = { ...RUHE };
  if (!mood) { p.ohr = 0.06 * a; p.hy = 0.012 * a; p.rauch = 1; }
  if (mood === "kraft") { p.mund = "zaehne"; p.maul = 0.14; p.brau = 0.7; p.ohr = 0.35; p.hx = -0.04; p.hw = -0.08; }
  if (mood === "happy") { const h = abs(sin(t * 6)); Object.assign(p, { maul: 0.5, mund: "lachen", augen: "froh", ohr: 0.36 + 0.1 * sin(t * 6), hx: -0.03, hy: -0.06 - 0.13 * h, hw: -0.09 + 0.05 * sin(t * 6), rot: 0.12, rouge: 0.9, funke: 1 }); }
  if (mood === "sad") Object.assign(p, { mund: "traurig", augen: "traurig", brau: -1, ohr: -0.75, hx: 0.12, hy: 0.24, hw: 0.17, rot: -0.12, traene: 1, rouge: 0.2 });
  if (mood === "angry") Object.assign(p, { mund: "schmoll", trotz: 1, augen: "boese", brau: 1, ohr: 0.42 + 0.04 * sin(t * 13), hx: -0.04, hy: -0.2 - 0.035 * sin(t * 13), hw: -0.09 + 0.02 * sin(t * 13), rot: -0.02, dampf: 1, rouge: 1 });
  if (m) {
    // Schale federt nach: hebt im Fallen ab, sitzt beim Aufkommen tief, hängt beim Laufen zurück; der Flügel flattert in der Luft
    const vx = clamp(m.vx * m.dir / 600, -1, 1), fall = clamp(m.vy / 1000, -0.4, 1);
    p.hx -= vx * 0.05; p.hw -= vx * 0.08; p.hy -= fall > 0 ? fall * 0.24 : fall * 0.1; if (m.land > 0) p.hy += 0.09 * sin(m.land / 0.15 * PI);
    if (!ruhig) p.ohr += m.luft ? 0.3 * sin(t * 15) : 0.12 * vx * sin(t * 15);
    if (m.stun > 0) Object.assign(p, { hy: 0.36, hx: 0.06, hw: 0.12, traene: 0, augen: "lug", brau: 0, blick: [0.1, 0.75] });   // Schreck: Augen halb unter der Schale
    super_(p, m, t, ruhig);
    if (m.tor >= 0 && m.tor < 1.9) (m.mood === "happy" ? tor : gegentor)(p, ruhig ? (m.mood === "happy" ? 0.8 : 0.9) : m.tor, t);
  }
  if (o.klein && mood === "sad") { p.hw = 0.08; p.hy = 0.14; p.ohr = -0.4; }   // klein: ruhiger Umriss
  return o.pose ? { ...p, ...o.pose } : p;
}
/** Super: zuschnappen, volle Backen, ausholen, rülpsen, husten */
function super_(p, m, t, ruhig) {
  const { ph, t: k } = m.z; if (!ph) return;
  Object.assign(p, { rauch: 0, traene: 0, funke: 0, trotz: 0, brau: 0 });
  if (ph === 1 && k < 0.1) { const q = k / 0.1; Object.assign(p, { maul: 1.05 - 0.45 * q * q, mund: "gross", augen: "gier", blick: [0.6, 0], ohr: 0.5, hx: -0.08, hy: -0.14, hw: -0.2, rot: 0.16, ball: [mix((m.z.x - m.x) * m.dir / m.r, 1.05, smooth(q)), mix((m.z.y - m.y) / m.r, 0.36, smooth(q)), 24 / m.r * mix(1, 0.9, q)] }); return; }
  if (ph < 3) {
    const w = ruhig ? 0 : sin(t * 12), q = ph === 2 ? smooth(k / 0.2) : 0, rein = 1 - 0.35 * (1 - zwischen(k, 0.1, 0.18)) * (ph === 1 ? 1 : 0);
    Object.assign(p, { maul: 0, mund: "", augen: ph === 2 ? "zu" : "schiel", ohr: mix(0.2 + 0.08 * w, 0.75, q), voll: rein * (1 + 0.03 * w + 0.13 * q), rot: 0.05 + 0.34 * q, dampf: ph === 2 ? 1 : 0, rouge: 0 });
    p.hx -= 0.04 + 0.05 * q; p.hy -= 0.07 + 0.05 * q; p.hw -= 0.07 + 0.12 * q; return;
  }
  if (ph === 3) {
    const q = 1 - smooth((k - 0.3) / 0.2), f = smooth(k / 0.06) * q;
    if (k < 0.55) Object.assign(p, { maul: 0.35 + 0.62 * q, mund: "gross", augen: "zu", ohr: 0.3 - 0.9 * f, hx: -0.12 * f, hy: -0.42 * f, hw: -0.34 * f, rot: 0.2 * f });
    else Object.assign(p, { maul: 0, mund: "ups", augen: "gross", blick: [-0.5, 0.25], ohr: -0.2, hx: 0.04, hy: -0.02, hw: 0.1, rauch: 1.4, rouge: 1.6 });
    return;
  }
  const f = 1 - smooth(k / 0.5); Object.assign(p, { maul: 0.7 * f, mund: f > 0.05 ? "gross" : "ups", augen: k < 0.4 ? "zu" : "gross", rot: 0.2 * f, hy: -0.25 * f, hw: -0.2 * f, rauch: 1.4, traene: 1 });
}
/** Tor: schnappt vor Freude noch einen Ball, volle Backen, Rülpser schießt die Schale hoch, sie landet schief: „Ups“ */
function tor(p, u, t) {
  Object.assign(p, { funke: 0, rauch: 0 });
  if (u < 0.24) { const q = u / 0.24; Object.assign(p, { maul: 0.85, mund: "gross", augen: "gier", blick: [0.5, -0.5 + q * 0.5], rot: 0.22, hy: -0.12, hw: -0.16, ball: [mix(1.9, 1.05, q), mix(-1, 0.3, q * q), 0.34, 1] }); return; }
  if (u < 0.52) { const q = zwischen(u, 0.24, 0.34); Object.assign(p, { maul: 0, mund: "", augen: "schiel", voll: mix(0.7, 1.08, q) + 0.03 * sin(t * 14), hx: -0.05, hy: -0.08, hw: -0.08, rot: 0.08 + 0.2 * zwischen(u, 0.4, 0.52), ohr: 0.5, gold: 1 }); return; }
  const flug = zwischen(u, 0.52, 1.16), q = 1 - smooth((u - 0.98) / 0.12);
  if (u < 1.16) Object.assign(p, { maul: 0.3 + 0.65 * q, mund: "gross", augen: "zu", ohr: -0.4, rot: 0.2 * q, ab: 1, abx: -0.3 * sin(flug * PI), aby: -1.75 * (1 - (1 - 2 * flug) ** 4), abw: 0.42 * sin(flug * PI * 3) * (1 - 0.5 * flug), ringe: zwischen(u, 0.52, 1.02) });
  else { const w = 1 - zwischen(u, 1.16, 1.3); Object.assign(p, { maul: 0, mund: "ups", augen: "gross", blick: [-0.55, 0.25], ohr: -0.25, hx: 0.06, hy: -0.02 + 0.14 * w, hw: 0.2 + 0.1 * w, rot: 0, rauch: 1.5, rouge: 1.8, schweiss: 1 }); }
}
/** Gegentor: Schreck, die Schale hüpft und plumpst ihm halb über die Augen, er schielt darunter hervor, links, rechts; dann schiebt er sie mit einem Ruck hoch */
function gegentor(p, u) {
  Object.assign(p, { traene: 0 });
  if (u < 0.3) { const q = u / 0.3; Object.assign(p, { mund: "ups", augen: "gross", brau: -0.8, blick: [0.3, -0.3], ohr: 0.5, hy: -0.75 * sin(q * PI * 0.72), hx: 0, hw: 0.1 * q, rot: 0.1 }); return; }
  const f = zwischen(u, 0.3, 0.4), nach = u > 0.4 ? 0.09 * sin((u - 0.4) * 22) * max(0, 1 - (u - 0.4) / 0.3) : 0, hoch = zwischen(u, 1.08, 1.2), ruck = hoch * (1 + 0.5 * sin(hoch * PI));
  if (hoch < 0.5) Object.assign(p, { mund: "traurig", augen: "lug", brau: 0, blick: [u < 0.66 ? 0.05 : mix(0.05, 0.6, smooth((u - 0.66) / 0.08)) - 1.1 * smooth((u - 0.86) / 0.08), 0.8] });
  else Object.assign(p, { mund: "traurig", augen: "traurig", brau: -1, traene: 1, rouge: 0.2 });
  Object.assign(p, { ohr: -0.8 + 0.5 * sin(hoch * PI), hx: mix(0, -0.04, f), hy: mix(-0.5, 0.35, f * f) - nach - 0.2 * ruck, hw: 0.06 + nach, rot: -0.1, splitter: zwischen(u, 0.38, 0.85) });
}

// ---------- Kopf ----------
/** Lagen der Teile zur Haltung p */
function lagen(p) {
  const v = p.voll, H = [-0.2, -0.5, p.hw, p.hx, p.hy], HA = p.ab ? [-0.25, -0.95, p.abw, p.abx, p.aby] : H;
  return { v, H, HA, NA: v ? [0.4, 0.1, -0.16, -0.06, -0.12] : [0.2, 0.3, -p.maul * AUFN], KI: [0.02, 0.42, p.maul * AUFK], OH: [-0.55, 0.5, p.ohr, 0, 0, 0.86] };
}
const BX = 0.84, BY = 0.27, backeR = v => 0.3 + 0.37 * v;
const HORN = [[-0.56, -1.34, -0.18, 0.92], [0.28, -1.12, 0.5, 1]];
const horn = (c, HO, [x, y, w, s], fn) => lage(c, HO, () => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); fn(formen().horn); c.restore(); });
function rachen(p) {
  if (p.maul < 0.02) return null;
  const [ux, uy] = drehe(1.2, 0.26, 0.2, 0.3, -p.maul * AUFN), [vx, vy] = drehe(1.12, 0.36, 0.02, 0.42, p.maul * AUFK), q = new Path2D();
  q.moveTo(0.14, 0.39); q.lineTo(ux, uy); q.quadraticCurveTo((ux + vx) / 2 - 0.16, (uy + vy) / 2, vx, vy); q.lineTo(0.14, 0.46); q.quadraticCurveTo(0.06, 0.42, 0.14, 0.39); return q;
}
const zahn = (c, x, y, h, s, lw, w = 0) => { c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); c.moveTo(-h * 0.5, 0); c.lineTo(0, s * h * 1.15); c.lineTo(h * 0.5, 0); c.closePath(); c.lineWidth = lw * 1.2; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#fff"; c.fill(); c.restore(); };
const einheit = (c, x, y, r, dir, rot, fn) => { c.save(); c.translate(x, y); c.scale(dir * r, r); c.rotate(-rot); c.lineJoin = c.lineCap = "round"; fn(); c.restore(); };

/** Starres Teil: auf dem Feld (m) aus einem Zwischenbild, sonst (Menüs, große Bilder) direkt gezeichnet */
function starr(c, m, name, [x0, y0, x1, y1], malen) {
  if (!m || m.r > 62) { malen(c); return; }
  c.save(); c.scale(1 / 54, 1 / 54); blit(c, layer("drache-" + name, x0 * 54, y0 * 54, x1 * 54, y1 * 54, k => { k.scale(54, 54); malen(k); }, 1.6)); c.restore();
}
const FLUG = [-2.4, -1, -0.2, 1.05], DECKEL = [-1.5, -2.1, 1.1, 0.15];
// front läuft gleich nach back: einmal rechnen
let letzt = [null, null];
function hinten(c, d, x, y, r, dir, lwPx, o) {
  const m = gemerkt(x, y, o.t), klein = r < 17, p = haltung(klein ? { ...o, klein } : o, m), F = formen(), lw = lwPx / r, L = lagen(p), rand = lw * 4.8, R = rachen(p);
  letzt = [m, p];
  einheit(c, x, y, r, dir, p.rot, () => {
    if (p.troete) troete(c, p.troete, p.troeteW, lw, rand);
    const weiss = (T, q) => lage(c, T, () => zug(c, q, rand, "#fff"));
    lage(c, L.OH, () => starr(c, m, "fluegel-rand", FLUG, k => zug(k, F.fluegel, rand, "#fff")));
    if (p.ab) { for (const h of HORN) horn(c, null, h, q => zug(c, q, rand, "#fff")); weiss(L.HA, F.haube); }
    else lage(c, L.H, () => starr(c, m, "schale-rand", DECKEL, k => { zug(k, F.haube, rand, "#fff"); for (const h of HORN) horn(k, null, h, q => zug(k, q, rand, "#fff")); }));
    weiss(L.NA, F.nase); weiss(L.KI, p.mund && !R && F[p.mund] ? F[p.mund] : F.kiefer); if (R) zug(c, R, rand, "#fff"); if (p.ab) zug(c, F.flaum, rand, "#fff");
    if (L.v || p.trotz) zug(c, backenPfad(p), rand, "#fff");
    lage(c, L.OH, () => starr(c, m, "fluegel", FLUG, k => { zug(k, F.fluegel, lw * 2); voll(k, F.fluegel, FLUEGEL); k.save(); k.clip(F.fluegel); if (!klein) { zug(k, F.rippen, 0.2); zug(k, F.rippen, 0.11, HAUT); } k.restore(); zug(k, F.fluegel, lw * 1.1); }));
  });
}
const backenPfad = p => (p.voll ? kreis(BX, BY, backeR(p.voll)) : kreis(0.78, 0.44, 0.52, 0.42, -0.1));

function vorn(c, d, x, y, r, dir, lwPx, o) {
  const [m, p] = letzt, F = formen(), lw = lwPx / r, L = lagen(p), R = rachen(p), klein = r < 17, t = m?.ruhig ? 0.4 : o.t ?? 0.4, v = L.v;
  einheit(c, x, y, r, dir, p.rot, () => {
    // Körper: erst alle Konturen, dann alle Flächen, so wächst die Schnauze nahtlos aus dem Kopf
    const g = c.createRadialGradient(0.1, -0.45, 0.1, 0.15, 0.05, 1.5); g.addColorStop(0, HELL); g.addColorStop(0.4, HAUT); g.addColorStop(0.72, HAUT); g.addColorStop(1, TIEF);
    const backe = v || p.trotz ? backenPfad(p) : null;
    if (p.ab) { zug(c, F.flaum, lw * 2); voll(c, F.flaum, TIEF); }
    for (const [T, q] of [[L.NA, F.nase], [L.KI, F.kiefer]]) lage(c, T, () => zug(c, q, lw * 2));
    if (backe) zug(c, backe, lw * 2); if (R) zug(c, R, lw * 2);
    voll(c, F.kopf, g); c.save(); c.clip(F.kopf); c.beginPath(); c.arc(0, 0, 1.2, 0, TAU); c.arc(0.16, -0.16, 1.02, 0, TAU, true); c.globalAlpha *= 0.5; c.fillStyle = TIEF; c.fill(); c.restore();
    if (!klein) for (const [a, b] of [[-0.66, 0.5], [-0.42, 0.64], [-0.72, 0.24], [-0.24, 0.78]]) strich(c, lw * 0.6, [[a - 0.09, b], [a + 0.09, b, a, b + 0.13]], TIEF);
    if (R) { voll(c, R, MAUL); c.save(); c.clip(R); lage(c, L.KI, () => { voll(c, kreis(0.6, 0.45, 0.4, 0.16 + p.maul * 0.2), ZUNGE); strich(c, lw * 0.5, [[0.4, 0.36], [0.84, 0.36, 0.62, 0.3]], "#d9507b"); }); c.restore(); }
    lage(c, L.KI, () => { if (v || p.trotz) return void voll(c, F.kiefer, g); const gk = c.createLinearGradient(0.4, 0.3, 0.5, 1.05); gk.addColorStop(0, CREME); gk.addColorStop(0.55, CREME); gk.addColorStop(1, CREME_S); c.fillStyle = gk; if (R) { zug(c, F.kiefer, lw * 1.2); c.fill(F.kiefer); } });
    lage(c, L.NA, () => { voll(c, F.nase, g); c.save(); c.globalAlpha *= 0.55; c.beginPath(); c.ellipse(0.9, -0.25, 0.17, 0.06, 0.1, 0, TAU); c.fillStyle = "#fff"; c.fill(); if (!klein) { c.globalAlpha *= 0.75; c.beginPath(); c.ellipse(1.13, 0.06, 0.13, 0.09, -0.5, 0, TAU); c.ellipse(0.98, 0.12, 0.06, 0.05, 0, 0, TAU); c.fillStyle = "#3a1230"; c.fill(); } c.restore(); });
    if (backe) backen(c, p, backe, lw, klein, t); else mund(c, p, F, L, R, lw, klein);
    if (p.augen !== "zu" || p.maul < 0.4) lage(c, L.NA, () => strich(c, lw * 1.1, v ? [[0.98, -0.2], [1.11, -0.18, 1.06, -0.3]] : [[1 + 0.08 * p.maul, -0.1], [1.13 + 0.06 * p.maul, -0.08, 1.08 + 0.06 * p.maul, -0.2]]));
    if (p.rouge && !v && !klein) { c.save(); c.globalAlpha *= min(0.85, 0.5 * p.rouge); voll(c, kreis(-0.3, 0.36, 0.2, 0.12), "#ffb3c6"); c.restore(); }
    augen(c, p, lw, klein, o);
    if (p.traene) { const q = m?.ruhig ? 0.3 : (t * 0.6) % 1; c.save(); c.translate(klein ? -0.2 : -0.1, 0.36 + q * (klein ? 0.2 : 0.34)); c.scale(klein ? 2 : 1.3, klein ? 2 : 1.3); zug(c, F.tropfen, lw); voll(c, F.tropfen, "#8fe6ff"); c.restore(); }
    schale(c, p, F, L, lw, klein, m);
    beiwerk(c, p, F, L, lw, klein, t, m?.ruhig);
  });
}
function mund(c, p, F, L, R, lw, klein) {
  const z = F[p.mund];
  if (z && !R) {
    const gk = c.createLinearGradient(0.4, 0.3, 0.5, 1.05); gk.addColorStop(0, CREME); gk.addColorStop(0.55, CREME); gk.addColorStop(1, CREME_S); voll(c, z, gk); zug(c, z, lw * 1.1);
    if (p.mund === "traurig") { strich(c, lw * 1.1, [[0.42, 0.48], [0.22, 0.68, 0.28, 0.56]]); zahn(c, 0.92, 0.315, 0.14, -1, lw); }
    else if (p.mund === "ups") zahn(c, 0.98, 0.37, 0.14, -1, lw);
    else { strich(c, lw * 1.1, [[0.12, 0.28], [0.22, 0.42, 0.12, 0.38]]); zahn(c, 0.88, 0.47, klein ? 0.24 : 0.19, -1, lw); }
    return;
  }
  if (!R) return;
  lage(c, L.NA, () => zug(c, F.oberkante, lw * 1.15)); lage(c, L.KI, () => strich(c, lw * 1.05, [[1.06, 0.31], [0.2, 0.42]]));
  if (p.mund === "zaehne") { c.save(); c.clip(R); voll(c, R, "#fff"); for (let i = 1; i < 5; i++) strich(c, lw * 0.6, [[0.16 + i * 0.2, 0.1], [0.14 + i * 0.2, 0.8]]); c.restore(); zug(c, R, lw); return; }
  const [zx, zy] = drehe(0.86, 0.37, 0.02, 0.42, p.maul * AUFK); zahn(c, zx, zy + 0.03, klein ? 0.24 : 0.21, -1, lw, p.maul * AUFK);
  if (!klein) { const [qx, qy] = drehe(0.98, 0.36, 0.2, 0.3, -p.maul * AUFN); zahn(c, qx, qy, 0.17, 1, lw, -p.maul * AUFN); }
}
/** Volle Backe mit dem Ball darin (Muster drückt sich durch) oder trotzig aufgeblasen */
function backen(c, p, pfad, lw, klein, t) {
  if (p.trotz) {
    const g = c.createRadialGradient(0.68, 0.32, 0.05, 0.78, 0.44, 0.56); g.addColorStop(0, "#ff9dbb"); g.addColorStop(0.55, "#f0447c"); g.addColorStop(1, HAUT);
    voll(c, pfad, g); strich(c, lw, [[0.34, 0.2], [0.32, 0.66, 0.2, 0.44]]); strich(c, lw * 1.2, [[1.0, 0.5], [1.2, 0.46, 1.08, 0.34]]);
    if (!klein) { c.save(); c.globalAlpha *= 0.7; voll(c, kreis(0.6, 0.2, 0.13, 0.06, -0.4), "#fff"); c.restore(); } return;
  }
  const R = backeR(p.voll), g = c.createRadialGradient(BX - R * 0.25, BY - R * 0.3, 0.05, BX, BY, R); g.addColorStop(0, "#fff3f6"); g.addColorStop(0.5, p.gold ? "#ffd977" : "#ffb3ca"); g.addColorStop(0.85, p.gold ? "#ffb02e" : "#f7598c"); g.addColorStop(1, HAUT);
  voll(c, pfad, g); c.save(); c.clip(pfad); muster(c, BX, BY, R * 0.94, 0.25 + 0.05 * sin(t * 6), p.gold ? "#c9730a" : "#7d1240", p.gold ? "rgba(201,115,10,.6)" : "rgba(125,18,64,.55)"); c.globalAlpha *= 0.9; voll(c, kreis(BX - R * 0.42, BY - R * 0.55, R * 0.26, R * 0.12, -0.7), "#fff"); c.restore();
  strich(c, lw, [[BX - R * 0.86, BY - R * 0.62], [BX - R * 0.86, BY + R * 0.62, BX - R * 1.32, BY]]);
  strich(c, lw * 1.2, [[BX + R - 0.12, BY - 0.04], [BX + R - 0.13, BY + 0.1, BX + R - 0.24, BY + 0.04], [BX + R - 0.12, BY + 0.23, BX + R - 0.24, BY + 0.17]]);
}
function augen(c, p, lw, klein, o) {
  const k = klein ? 1.13 : 1, S = klein ? 0.095 : min(lw, 0.1), hoch = p.voll ? 0.08 : 0, bl = p.blick || (o.look === undefined ? [0.35, 0.1] : [clamp(cos(o.look) * (o.dir || 1) * 0.75, -0.55, 0.75), clamp(sin(o.look) * 0.7, -0.6, 0.6)]);
  const lidA = p.augen === "traurig" || p.augen === "boese";
  for (const [ex, ey, a, b, nah] of [[klein ? 0.79 : 0.7, -0.2, klein ? 0.25 : 0.235, 0.34, 0], [0.13, -0.1, 0.355, 0.425, 1]]) {
    c.save(); c.translate(ex - hoch - p.maul * (p.augen === "zu" ? 0.25 : nah ? 0.16 : p.augen === "froh" ? 0.3 : 0.17), ey - hoch - p.maul * (nah ? 0.07 : 0.15)); c.scale(k, k); const A = p.augen;
    if (A === "froh") { strich(c, S * 1.4, [[-a * 0.9, b * 0.3], [a * 0.9, b * 0.3, 0, -b * 1.15]]); c.restore(); continue; }
    if (A === "zu") { strich(c, S * 1.15, nah ? [[-a * 0.85, -b * 0.5], [a * 0.28, 0], [-a * 0.85, b * 0.5]] : [[a * 0.95, -b * 0.5], [-a * 0.25, 0], [a * 0.95, b * 0.5]]); c.restore(); continue; }   // Abstand, sonst werden > und < klein zum Z
    if (o.blink && A !== "gross") { voll(c, kreis(0, 0, a, b), "#d02a60"); strich(c, S * 1.2, [[-a, 0.03], [a, 0.03, 0, b * 0.55]]); c.restore(); continue; }
    const w = A === "gross" || A === "gier" || A === "schiel" || A === "lug" ? 1.1 : 1, e = kreis(0, 0, a * w, b * w); zug(c, e, S * (klein && lidA ? 1.1 : 1.7)); voll(c, e, "#fff"); c.save(); c.clip(e);
    const gr = A === "gross" ? 0.55 : A === "lug" ? 0.7 : klein ? (lidA ? 0.62 : 0.72) : 1, bx = A === "schiel" ? (nah ? 0.7 : -0.1) : bl[0], by = A === "schiel" ? 0.4 : bl[1], px = bx * a * (klein ? 0.4 : 0.75), py = klein && lidA ? b * (A === "boese" ? 0.42 : 0.3) : by * b * 0.75;
    voll(c, kreis(px, py, a * 0.68 * gr, b * 0.68 * gr), INK);
    if (klein) { if (nah && !lidA) voll(c, kreis(px - a * 0.2, py - b * 0.22, a * 0.26, b * 0.22), "#fff"); }
    else { voll(c, kreis(px + a * 0.04, py + b * 0.32 * gr, a * 0.4 * gr, b * 0.24 * gr), "#1f9c98"); voll(c, kreis(px - a * 0.2, py - b * 0.26, a * 0.25 * gr, b * 0.22 * gr), "#fff"); voll(c, kreis(px + a * 0.24, py + b * 0.18, a * 0.1, a * 0.1), "#fff"); }
    const lid = klein && lidA ? (nah === (A === "boese" ? 1 : 0) ? A === "boese" ? [-0.85, 0.12] : [-0.95, -0.2] : A === "boese" ? [0.12, -0.85] : [-0.2, -0.95]) : A === "traurig" ? [nah ? 0 : -0.75, nah ? -0.75 : 0] : A === "boese" ? [nah ? -0.7 : 0.02, nah ? 0.02 : -0.65] : A === "stolz" ? [-0.1, -0.1] : null;
    if (lid) { c.beginPath(); c.moveTo(-0.6, -0.7); c.lineTo(-a, lid[0] * b); c.lineTo(a, lid[1] * b); c.lineTo(0.6, -0.7); c.closePath(); c.fillStyle = "#d02a60"; c.fill(); strich(c, S * (klein ? 0.9 : 1.25), [[-a, lid[0] * b], [a, lid[1] * b]]); }
    c.restore(); if (klein && A === "boese") strich(c, 0.2, [[-a * 1.1, (lid[0] - 0.05) * b], [a * 1.1, (lid[1] - 0.05) * b]]);   // dicke dunkle Schräge statt roter Brauen
    c.restore();
  }
  if (p.brau && !(klein && lidA)) for (const [bx, by, s] of [[0.14, -0.58, 1], [0.7, -0.56, -1]]) { const n = p.brau * s * 0.1, l = s > 0 ? 0.25 : 0.16; strich(c, lw * 1.6, [[bx - l, by - n], [bx + l, by + n]]); }
}
function schale(c, p, F, L, lw, klein, m) {
  const hoerner = k => { for (const h of HORN) horn(k, null, h, q => { zug(k, q, lw * 2); const g = k.createLinearGradient(-0.1, -0.5, 0.1, 0.1); g.addColorStop(0, "#fff"); g.addColorStop(0.4, "#fff0cc"); g.addColorStop(1, CREME_S); voll(k, q, g); if (!klein && !p.ab) zug(k, F.riss, lw * 0.75); }); };
  const haube = k => {
    zug(k, F.haube, lw * 2); const g = k.createLinearGradient(-0.8, -1.4, 0.3, -0.2); g.addColorStop(0, "#f4fffc"); g.addColorStop(0.45, SCHALE); g.addColorStop(1, "#a5e8da"); voll(k, F.haube, g);
    if (!klein) voll(k, F.haubeS, SCHALE_S);
    k.save(); k.clip(F.haube); F.flecken.forEach((q, i) => { if (!klein || i < 2) voll(k, q, FLECK); }); k.globalAlpha *= 0.9; voll(k, kreis(0, -1.27, 0.2, 0.05, 0.3), "#fff"); k.restore();
  };
  if (p.ab) {   // die Schale fliegt, die Hörner bleiben am Kopf
    hoerner(c); lage(c, L.HA, () => { zug(c, F.haube, lw * 4.8, "#fff"); haube(c); for (const [x, y] of HORN) { c.save(); c.translate(x, y + 0.03); c.scale(0.95, 0.95); zug(c, F.loch, lw * 0.7); voll(c, F.loch, "#1b7f80"); c.restore(); } });
    return;
  }
  lage(c, L.H, () => {
    starr(c, m, "schale", DECKEL, k => { haube(k); hoerner(k); });
  });
}
/** Vier Glitzersterne um den goldenen Jubelball: Der ist nur eine Zugabe, der echte liegt im Netz */
function lauf4(c, x, y, R, t, lw, col, ab = 0.5, je = 1.7) { for (let i = 0; i < 4; i++) { const w = ab + i * je, g = 0.17 + 0.05 * sin(t * 9 + i * 2); shape(c, star(x + cos(w) * (R + 0.2), y + sin(w) * (R + 0.2), g * 0.4, g, 4), col, INK, lw * 0.7); } }
/** Was um den Kopf herum fliegt: Rauch, Funke, Dampf, Schweiß, Ball, Schallringe, Splitter */
function beiwerk(c, p, F, L, lw, klein, t, ruhig) {
  const deck = c.globalAlpha;
  if (p.rauch && !klein) for (const d of [0, 0.5]) { const q = ((ruhig ? 0.35 : t * 0.7) + d) % 1; c.globalAlpha = deck * (q > 0.7 ? (1 - q) / 0.3 : 1); puff(c, 1.2 + q * 0.16, -0.46 - q * 0.42, (0.08 + q * 0.09) * p.rauch, lw * 0.7, "#eef0fa", "#b4bcdc", 0.05); }
  if (p.funke) {   // Feuer kann er noch nicht: ein Funke, der sofort verpufft
    const q = ruhig ? 0.2 : (t * 0.75) % 1, k = sin(clamp(q / 0.36, 0, 1) * PI);
    if (q < 0.36) { c.save(); c.translate(1.36, 0.36); c.rotate(1.1); c.scale(k * 1.35, k * 1.35); zug(c, F.flamme, lw * 3.2 / max(0.5, k), "#fff"); zug(c, F.flamme, lw * 1.5); voll(c, F.flamme, FLUEGEL); c.scale(0.5, 0.5); voll(c, F.flamme, "#fff6cf"); c.restore(); }
    else if (q < 0.72 && !klein) { const z = (q - 0.36) / 0.36; c.globalAlpha = deck * (1 - z); puff(c, 1.52 + z * 0.14, 0.3 - z * 0.3, 0.1 + 0.08 * z, lw * 0.7, "#eef0fa", "#b4bcdc", 0.05); }
  }
  c.globalAlpha = deck;
  if (p.dampf && !klein) for (const s of [0, 1]) { const q = ruhig ? 0.4 : (t * 1.6 + s * 0.5) % 1; c.globalAlpha = deck * (q > 0.7 ? (1 - q) / 0.3 : 1); puff(c, s ? 0.92 + q * 0.3 : -1.2 - q * 0.3, s ? -0.84 - q * 0.24 : -0.36 - q * 0.26, 0.13 + 0.09 * q, lw * 0.8, "#fff", "#ffc9d8", 0.05); }
  c.globalAlpha = deck;
  if (p.schweiss) { c.save(); c.translate(1.02, -0.74); c.rotate(0.5); c.scale(1.3, 1.3); zug(c, F.tropfen, lw * 3, "#fff"); zug(c, F.tropfen, lw); voll(c, F.tropfen, "#8fe6ff"); c.restore(); }
  if (p.ball) {
    const [x, y, q, gold] = p.ball; if (gold) lauf4(c, x, y, q, t, lw, "#fff"); ball(c, x, y, q, t * 3, gold);
  }
  if (p.gold && !klein) lauf4(c, BX, BY, backeR(p.voll) * 0.86, t, lw, "#fff3a6", -0.95, 0.8);
  if (p.ringe) {   // wie im Super: Stoß am Maul, dichte Bögen, dazwischen Wölkchen
    if (p.ringe < 0.35) { const q = p.ringe / 0.35; c.save(); c.translate(1.5, 0.42); c.globalAlpha = deck * min(1, (1 - q) * 3); const g = 0.45 + 0.3 * smooth(q * 2); c.scale(g, g); shape(c, star(0, 0, 0.7, 1.05, 10), GELB, INK, lw * 1.1); shape(c, star(0, 0, 0.42, 0.66, 10), "#fff", null); c.restore(); }
    for (let i = 0; i < 6; i++) { const q = p.ringe * 1.7 - i * 0.13; if (q < 0 || q > 1) continue; const x = 1.35 + q * 1.9; c.globalAlpha = deck * min(1, (1 - q) * 2.5); if (i % 3 === 2) puff(c, x, 0.42, 0.2 + q * 0.2, lw * 0.9, "#f4fffc", "#bfeee3"); else bogen(c, x, 0.42, 0.24 + q * 0.75, 0.06, i % 3 ? ORANGE : MINT, 0.17 + 0.08 * q, lw * 0.9); }
  }
  c.globalAlpha = deck;
  if (p.splitter > 0 && p.splitter < 1) for (let i = 0; i < 5; i++) { const w = -PI * (0.05 + i * 0.22), q = p.splitter, D = 0.9 + q * 0.9; c.save(); c.translate(cos(w) * D, -0.35 + sin(w) * D * 0.8 + q * q * 1.1); c.rotate(i * 1.7 + q * 4); c.globalAlpha = deck * min(1, (1 - q) * 3); zug(c, F.splitter, lw * 3, "#fff"); zug(c, F.splitter, lw * 1.2); voll(c, F.splitter, i % 2 ? SCHALE : FLECK); c.restore(); }
  c.globalAlpha = deck;
}
/** Statt Feuer: Papiertröte in Mint und Creme (Torexplosion drache-meister), k = ausgerollt 0..1, neig = Neigung */
function troete(c, k, neig, lw, rand) {
  const l = 0.3 + 2.3 * k, d = 0.2, n = 9, R = mix(0.34, 0.2, k);
  c.save(); c.translate(1.08, 0.36); c.rotate(neig);
  const form = () => { c.beginPath(); c.moveTo(0, -d * 0.6); c.lineTo(l, -d); c.lineTo(l, d); c.lineTo(0, d * 0.6); c.closePath(); }, rolle = () => { c.beginPath(); c.arc(l, d - R, R, 0, TAU); };
  for (const [w, col] of [[rand, "#fff"], [lw * 2, INK]]) for (const f of [form, rolle]) { f(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  form(); c.fillStyle = CREME; c.fill(); c.save(); c.clip(); c.fillStyle = MINT; for (let i = 0; i < n; i += 2) c.fillRect(l * i / n, -1, l / n, 2); c.restore();
  rolle(); c.fillStyle = MINT; c.fill(); c.beginPath(); for (let i = 0; i < 22; i++) { const a = i * 0.45 + PI / 2, q = R * (1 - i / 24); c.lineTo(l + cos(a) * q, d - R + sin(a) * q); } c.lineWidth = lw * 0.8; c.strokeStyle = FLECK; c.stroke();
  c.restore();
}

// ---------- Super ----------
/** Druckstoß am Maul, dann dichte Schallbögen, die am Ball klein starten und sich zu großen Wellen aufblähen, dazwischen Wölkchen. Alles an festen Orten; es vergeht, 0,4 s nachdem der Ball vorbei war */
function spur(c, o) {
  const b = o.b; if (o.an && b.fxP !== 3) return;
  const h = o.B[0], ex = b.fxTX - b.fxBX, ey = b.fxTY - b.fxBY, d = sqrt(ex * ex + ey * ey); if (d < 1) return;
  const ux = ex / d, uy = ey / d, weg = (h.x - b.fxBX) * ux + (h.y - b.fxBY) * uy, w = Math.atan2(uy, ux); if (weg < 4 || weg > d + 200) return;
  const v = 2200, nach = o.an ? 0 : h.u * 0.5, stoss = (weg / v + nach) / 0.24;
  for (let i = 0; i < 40; i++) {
    const s = 34 + i * 48; if (s > weg - 44) break;
    const alt = ((weg - s) / v + nach) / 0.42; if (alt >= 1) continue;
    const x = b.fxBX + ux * s, y = b.fxBY + uy * s, k = min(1, s / 620), auf = Math.pow(alt, 0.7), R = 24 + 40 * auf + 6 * k; c.globalAlpha = min(1, (1 - alt) * 2.2);
    if (i % 4 === 3) { if (o.hi || i % 8 === 3) puff(c, x, y, 16 + 12 * k + 8 * alt, 4, "#f4fffc", "#bfeee3"); } else bogen(c, x, y, R, w, i % 4 & 1 ? ORANGE : MINT, 15 + 8 * auf, 5);
  }
  if (stoss < 1) { c.globalAlpha = min(1, (1 - stoss) * 2.5); const g = 0.55 + 0.45 * smooth(stoss * 3); c.translate(b.fxBX + ux * 26, b.fxBY + uy * 26); c.rotate(w); c.scale(g * 1.25, g); shape(c, star(0, 0, 34, 66, 10), GELB, INK, 7); shape(c, star(4, 0, 17, 36, 10), "#fff", null); }
  c.globalAlpha = 1;
}
/** Ausholen: große Punkte vom Maul bis zum Tor, am Ende ein Ring an der Stelle, die man zuhalten muss */
function dazu(c, b, t) {
  if (b.fxP === 3) return void schweif(c, b);
  if (b.fxP !== 2) return;
  const q = clamp((b.fxT - b.fxDX) / 0.26, 0, 1), dx = b.fxTX - b.fxBX, dy = b.fxTY - b.fxBY, d = sqrt(dx * dx + dy * dy), s = b.fxO ? -1 : 1, n = Math.floor((d - 50) / 58);
  c.globalAlpha = 1;
  for (let i = 1; i <= n; i++) { const k = (50 + i * 58) / d; if (k > 0.2 + q * 1.3 || b.fxBX + dx * k - (b.fxO ? GOAL_W : W - GOAL_W) > 0 === s > 0) break; shape(c, ell(b.fxBX + dx * k, b.fxBY + dy * k, 13 - 4 * k), i % 2 ? CREME : MINT, INK, 4); }
  const gl = b.fxO ? GOAL_W : W - GOAL_W, zy = b.fxBY + dy * (gl - b.fxBX) / (dx || 1), R = 40 - 12 * smooth(q);
  c.lineWidth = 11; c.strokeStyle = INK; c.beginPath(); c.arc(gl, zy, R, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = MINT; c.stroke();
  void t;
}
/** Im Flug: kräftiger Mint-Schweif mit weißem Kranz hinter dem Ball; der Ball selbst bleibt, wie er ist */
function schweif(c, b) {
  const r = b.r, lang = clamp(abs(b.x - b.fxBX) * 0.8, r * 1.5, r * 4.4), form = (R, l) => { c.beginPath(); c.arc(0, 0, R, -1.9, 1.9); c.quadraticCurveTo(-l * 0.45, R * 0.75, -l, 0); c.quadraticCurveTo(-l * 0.45, -R * 0.75, cos(1.9) * R, -sin(1.9) * R); c.closePath(); };
  c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx)); c.globalAlpha = 1; c.lineJoin = "round";
  form(r * 1.62, lang); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.fillStyle = "#4fdcc0"; c.fill();
  form(r * 1.28, lang * 0.62); c.fillStyle = "#fff"; c.fill();
}
/** Preis: Wäscheklammer am Gesichtsrand. Die Backen kneifen eine rote Nasenspitze, die Feder sitzt sichtbar in der Mitte, zwei kurze dicke Schenkel ragen nach vorn; sie wackelt und springt ab */
function wirkung(c, p, r, t) {
  const rest = p.wk.t, an = smooth((0.8 - rest) / 0.08), ab = clamp((0.16 - rest) / 0.16, 0, 1), drache = p.ch === "drache", s = r / 54 * (1.4 - 0.45 * an), w = 0.07 * sin(t * 9);
  c.translate(p.x + p.dir * r * (drache ? 1.26 : 0.8), p.y + r * (drache ? -0.02 : 0.2)); c.scale(p.dir * s, s);
  c.save(); c.translate(ab * 60, -80 * ab + 50 * ab * ab); c.rotate(-0.14 + w + ab * 3); c.globalAlpha = 1 - ab * ab * ab;
  blit(c, layer("drache-klammer", -10, -40, 78, 40, k => {
    const holz = [[2, -3], [3, -13], [15, -19], [28, -19], [54, -30], [62, -14], [29, -2.5], [12, -2]], beide = fn => { for (const q of [1, -1]) { k.save(); k.scale(1, q); fn(q); k.restore(); } };
    k.lineJoin = k.lineCap = "round"; beide(() => shape(k, poly(holz), "#fff", "#fff", 15));
    beide(q => { shape(k, poly(holz), q > 0 ? "#ffc21a" : "#ffdc3a", INK, 5.5); shape(k, poly([[30, -15], [52, -25], [55, -19], [30, -9]]), q > 0 ? "#ffd75e" : "#fff3a6", null); });
    // Feder: silberner Ring im Gelenk, ein kurzer Draht greift um jede Hälfte
    for (const [b, col] of [[9.5, INK], [4, "#eef3ff"]]) { k.lineWidth = b; k.strokeStyle = col; k.beginPath(); k.moveTo(14, -17); k.quadraticCurveTo(26, 0, 14, 17); k.stroke(); }
    shape(k, ell(21, 0, 7.5, 7.5), "#cfd8ee", INK, 4.5);
  }));
  c.restore();
  if (ab < 1) { c.globalAlpha = 1 - ab * ab; c.rotate(w); const k = 1 - 0.2 * ab; shape(c, ell(-4, 0, 13 * k, 15 * k), "#ff3d47", INK, 5); shape(c, ell(-7, -6, 4, 3), "#ffd0c8", null); }
}
/** Merkt sich den Stand für den Kopf und zeigt die Wörter über dem Maul; Schattenfleck der hüpfenden Schale beim Tor */
function feld(c, { z, p, i, t, calm, hi }) {
  const r = 54 * p.sc, u = seitTor(p);
  MERK[i] = { t, x: p.x, y: p.y, z, r, dir: p.dir, vx: p.vx, vy: p.vy, luft: !p.onG, land: p.land, stun: p.stun, mood: p.mood, tor: u, ruhig: calm, hi };
  // Wörter stehen auf dem Rasen, nie auf der Bande, und sind vor der Fahrt der Kamera zum Tor weg
  const wort = (key, x, y, g, k) => { const a = k < 0.12 ? smooth(k / 0.12) * 1.15 : 1; c.globalAlpha = clamp((0.62 - k) / 0.15, 0, 1); if (c.globalAlpha > 0) bigText(c, trn(key), x, y, g, MINT, -0.08, calm ? 1 : a); c.globalAlpha = 1; };
  if (z.ph === 3 && u < 0) { const auf = z.y - 105, unten = auf < FT + 55; wort("super.happs.boerps", clamp(z.x + p.dir * (unten ? 185 : 215), 190, W - 190), unten ? min(z.y + 140, G - 60) : auf, 64, z.t); }
  if (z.ph === 4) {
    const k = z.t / 0.34, X = z.x + p.dir * r, Y = z.y;   // Stoßstern hinter beiden Köpfen, wo es gekracht hat
    if (k < 1) { c.save(); c.translate(X, Y); const g = 0.6 + 0.4 * smooth(k * 3); c.scale(g, g); c.globalAlpha = min(1, (1 - k) * 2.5); shape(c, star(0, 0, 84, 128, 10), GELB, INK, 7); shape(c, star(0, 0, 56, 92, 10), "#fff", null); c.restore(); }
    wort("super.happs.hust", clamp(z.x - p.dir * 120, 150, W - 150), max(FT + 45, z.y - r * 2.75), 54, z.t);
  }
  if (p.mood === "happy" && u > 1.16 && u < 1.8) wort("super.happs.ups", clamp(p.x - p.dir * 95, 100, W - 100), max(120, p.y - r * 1.6), 40, u - 1.16);
}

export default {
  kopf: { back: hinten, face: { eye: "shades", brow: "none", blush: false, mouth() {} }, front: vorn },
  spur, dazu, wirkung, feld,
};
