// Kinderzimmer: Murmelbahn-Rinne (kippt über der Mitte) und Holzeisenbahn (fährt mit Bauklötzen durchs Feld).
//
// Rinne  Ein Brett, das nur von oben fest ist: der Ball rollt zur tiefen Seite ab und bekommt dabei Schwung, von unten fliegt
//        er hindurch, Köpfe stört sie nie. Alle per Sekunden kippt sie um, RINNE.warn Sekunden vorher kündigt sie das an.
//        Bei jedem Anpfiff ist sie zuerst offen (dir 0): der Ball fällt gerade in die Mitte, erst nach RINNE.frei Sekunden
//        ist sie fest.
// Zug    Lok und Wagen kommen hinten hinter dem Elefanten hervor, fahren die Kurve vor, einmal quer übers Feld, die andere
//        Kurve zurück und wieder hinter ihn. Die nächste Fahrt geht andersherum. Fest sind sie nur vorn. Der Zug schiebt den Ball nie vor sich
//        her, er wirft ihn hoch; oben entscheidet die Ladung: Würfel hoch, Dreieck zur Seite, Bogen flach weiter. Köpfe
//        nimmt er mit, er schubst niemanden.
// Mit einem Tor ist beides sofort nur noch Kulisse (Rinne schwenkt in die Waagerechte, Zug saust davon).
//
// Zustand o.z je Bauteil: hold 1 = kein Spiel läuft (Anstoß, Tor), tk seit wann (-1 = noch nie gespielt), t0 Anpfiff, sg Seite der
// ersten Kippung bzw. Richtung der ersten Fahrt (1 = nach rechts; erst ausgelost, dann nach jedem Tor gewechselt). Alles
// andere folgt aus der Spielzeit: so rechnet auch der Bot voraus. Für die Zeichnung stehen Lage und Ansage fertig daneben
// (Rinne a, warn, dir; Zug s, dir, warn).
import { FIELD_REF, G, GOAL_W, W, ballG, bv, clamp, dcos, dhypot, dsin, ev, footH, rnd } from "../../werkzeug.js";

const PI = Math.PI, LANGE = 90000;   // so lange (Sekunden) kann ein Spiel höchstens laufen
const smooth = k => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };

// ---------- Rinne ----------
// schub: die Rinne ist glatt gewachst, der Ball kommt schneller ins Rollen als durch die Schräge allein, bis Tempo rollV
const RINNE = { schub: 2500, rollV: 600, warn: 1.4, kipp: 0.45, frei: 1.6, e: 0.15, zurueck: 0.5 };

/** Lage zur Spielzeit t: a Neigung (Bogenmaß, > 0 = rechte Seite tief), da Drehtempo, dir Seite, zu der sie geneigt ist (0 = offen), warn 0 bis 1 */
function rinneAt(o, t) {
  const z = o.z;
  if (z.hold) return { a: z.a0 * (1 - smooth((t - z.tk) / RINNE.zurueck)), da: 0, dir: 0, warn: 0 };
  const u = t - z.t0 - RINNE.frei;
  if (u < 0) return { a: 0, da: 0, dir: 0, warn: clamp((u + RINNE.warn) / RINNE.warn, 0, 1) };
  const n = Math.floor(u / o.per), v = u - n * o.per, d = (n % 2 ? -1 : 1) * z.sg, q = clamp(v / RINNE.kipp, 0, 1), a0 = n ? -d * o.amp : 0, da = d * o.amp - a0;
  return { a: a0 + da * smooth(q), da: q < 1 ? da * 6 * q * (1 - q) / RINNE.kipp : 0, dir: d, warn: clamp((v - o.per + RINNE.warn) / RINNE.warn, 0, 1) };
}

function rinneBall(st, b, o, dt) {
  const hw = o.w / 2, dx = b.x - o.x, dy = b.y - o.hoch;
  if (Math.abs(dx) > hw + b.r || Math.abs(dy) > hw * o.amp + b.r + 8) return;
  const q = rinneAt(o, st.el);
  if (!q.dir) return;
  const c = dcos(q.a), s = dsin(q.a), d = dx * s - dy * c, u = dx * c + dy * s;   // Abstand nach oben, Stelle auf dem Brett
  if (d >= b.r || Math.abs(u) > hw) return;
  const vn = b.vx * s - b.vy * c + u * q.da;   // Tempo weg vom Brett (es dreht sich mit)
  // nur von oben: wer schon tief im Brett steckt, kam von unten oder seitlich und fliegt weiter durch
  if (vn >= 0 || d < b.r - 8 + vn * dt) return;
  const e = -vn > 140 ? RINNE.e : 0;
  b.x += (b.r - d) * s; b.y -= (b.r - d) * c;
  b.vx -= (1 + e) * vn * s; b.vy += (1 + e) * vn * c;
  const ab = q.a > 0 ? 1 : -1, v = (b.vx * c + b.vy * s) * ab, plus = clamp(RINNE.rollV - v, 0, RINNE.schub * Math.abs(q.a) / o.amp * dt) * ab;
  b.vx += plus * c; b.vy += plus * s;
  if (-vn > 200) ev(st, { t: "obs", x: b.x - s * b.r, y: b.y + c * b.r, v: -vn, k: "kinderzimmer-rinne" });
}

// ---------- Zug ----------
// half: halbe Wagenlänge, abstand: Wagenmitte zu Wagenmitte, kurve: Radius, hart: bis zu dieser Tiefe ist ein Wagen fest, top: höher wirft er nie
const ZUG = { half: 52, abstand: 118, kurve: 132, hart: 0.12, warn: 1.4, top: 150 }, KL = PI * ZUG.kurve;
const FRUEH = 0.7075;   // so weit vor dem Ende der Kurve (Bogenmaß) wird ein Wagen fest (tiefe < ZUG.hart)
// Umriss der Ladung: [Abstand zur Wagenmitte, Höhe über dem Boden], spiegelgleich
const UMRISS = {
  lok:     [[-52, 92], [52, 92]],
  wuerfel: [[-52, 104], [52, 104]],
  dreieck: [[-52, 52], [0, 114], [52, 52]],
  bogen:   [[-52, 54], [-32, 80], [0, 88], [32, 80], [52, 54]],
};
// Antwort des Zugs: vorn und hinten hoch (hub) mit etwas Zugtempo (mit) und Rückprall schneller Schüsse (e); oben je Ladung
const WURF = { hub: 620, mit: 0.25, e: 0.55, wuerfel: 700, wuerfelK: 1.05, dreieck: 420, dreieckVx: 330, bogen: 270, bogenVx: 190, lok: 380, lokE: 0.55 };

/** Strecke und Tempo wachsen mit dem Feld, der Fahrplan bleibt gleich; Wagen und Kurven behalten ihre Größe */
const mass = () => (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240);
/** Lok zur Spielzeit t: s Weg seit der Abfahrt hinter dem Elefanten (0 = noch dort), dir Fahrtrichtung vorn, warn: sie wird gleich fest */
function fahrt(o, t) {
  const z = o.z, m = mass(), v = o.v * m, L = o.lauf * m;
  let S = v * ((z.hold ? z.tk : t) - z.t0 - o.erst), n = 0;
  if (S >= 0) { n = Math.floor(S / (v * o.per)); S -= n * v * o.per; }
  const fest = L + KL - ZUG.kurve * FRUEH, warn = z.hold ? 0 : clamp((S - fest + v * ZUG.warn) / (v * ZUG.warn), 0, 1) * (S < fest ? 1 : 0);
  if (z.hold && S > 0) { const q = t - z.tk; S += v * (q + 3 * q * q); }   // Tor: saust davon
  return { s: clamp(S, 0, 4 * L + 2 * KL + o.ladung.length * ZUG.abstand), dir: (n % 2 ? -1 : 1) * z.sg, warn };
}
/** Wagen i: x Mitte, tiefe 0 (vorn, im Spiel) bis 1 (hinten), hart 0 bis 1 (fest, sobald > 0; so weit ist der Klotz gewachsen), vx Tempo */
function wagenAt(o, f, i) {
  const m = mass(), L = o.lauf * m, r = ZUG.kurve, vorn = L + KL, s = f.s - i * ZUG.abstand;
  if (s <= 0 || s >= 4 * L + 2 * KL) return { x: W / 2, tiefe: 1, hart: 0, vx: 0, da: false };
  let x, tiefe = 0, vx = 1;
  if (s < L) { x = -s; tiefe = 1; vx = -1; }
  else if (s < vorn) { const w = (s - L) / r; x = -L - r * dsin(w); vx = -dcos(w); tiefe = (1 - vx) / 2; }
  else if (s < vorn + 2 * L) x = s - vorn - L;
  else if (s < 2 * vorn + L) { const w = (s - vorn - 2 * L) / r; x = L + r * dsin(w); vx = dcos(w); tiefe = (1 - vx) / 2; }
  else { x = 2 * vorn + 2 * L - s; tiefe = 1; vx = -1; }
  return { x: W / 2 + f.dir * x, tiefe, hart: o.z.hold ? 0 : clamp(1 - tiefe / ZUG.hart, 0, 1), vx: f.dir * vx * o.v * m, da: true };
}
/** Oberkante der Ladung über dem Boden, dx neben der Wagenmitte */
function hoehe(k, dx) {
  const P = UMRISS[k], x = clamp(dx, -ZUG.half, ZUG.half);
  for (let n = 1; n < P.length; n++) if (x <= P[n][0]) { const [x0, y0] = P[n - 1], [x1, y1] = P[n]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); }
  return P[0][1];
}

function zugBall(st, b, o) {
  if (o.z.hold || b.y + b.r < G - 116) return;
  const f = fahrt(o, st.el);
  if (f.s > 0) for (let i = 0; i < o.ladung.length; i++) wagenBall(st, b, o.ladung[i], wagenAt(o, f, i), f.dir);
}
function wagenBall(st, b, k, q, dir) {
  if (!q.hart || Math.abs(b.x - q.x) >= ZUG.half + b.r) return;
  // nächster Punkt auf dem Umriss (seitliche Kanten bis unter den Boden)
  const P = UMRISS[k], N = P.length, X = b.x - q.x, Y = G - b.y, H = q.hart;
  let bd = 1e9, bx = 0, by = 0, nx0 = 0, ny0 = 0, innen = true;
  for (let n = 0; n <= N; n++) {
    const x0 = n ? P[n - 1][0] : P[0][0], y0 = n ? P[n - 1][1] * H : -60, x1 = n < N ? P[n][0] : P[N - 1][0], y1 = n < N ? P[n][1] * H : -60;
    const ex = x1 - x0, ey = y1 - y0, l = dhypot(ex, ey), g = clamp(((X - x0) * ex + (Y - y0) * ey) / (l * l), 0, 1), px = x0 + ex * g, py = y0 + ey * g, d = dhypot(X - px, Y - py);
    if ((X - x0) * -ey + (Y - y0) * ex > 0) innen = false;   // außerhalb dieser Kante
    if (d < bd || (d === bd && n > N / 2 && X > 0)) { bd = d; bx = px; by = py; nx0 = -ey / l; ny0 = ex / l; }
  }
  if (!innen && bd >= b.r) return;
  const kante = innen || bd === 0, nx = kante ? nx0 : (X - bx) / bd, ny = kante ? ny0 : (Y - by) / bd;
  b.x = q.x + bx + nx * b.r; b.y = Math.min(G - (by + ny * b.r), G - b.r);
  const dot = (b.vx - q.vx) * nx - b.vy * ny;
  if (dot >= 0) return;
  const cap = Math.sqrt(2 * ballG(st) * Math.max(60, b.y - ZUG.top));   // nicht aus dem Bild
  if (ny < 0.4) {   // Kuhfänger, Wagenseite: löffelt den Ball hoch, statt ihn vor sich herzuschieben
    b.vx = WURF.mit * q.vx + nx * WURF.e * Math.max(0, -dot - Math.abs(q.vx)); b.vy = Math.min(b.vy, -Math.min(bv(WURF.hub), cap));
  } else if (k === "wuerfel") b.vy = -Math.min(Math.max(bv(WURF.wuerfel), b.vy * WURF.wuerfelK), cap);
  else if (k === "bogen") { const r = Math.sign(Math.abs(b.vx) > 60 ? b.vx : X) || dir; b.vx = r * Math.max(Math.abs(b.vx), WURF.bogenVx); b.vy = -bv(WURF.bogen); }
  else if (k === "dreieck") { b.vx = (Math.sign(X) || dir) * Math.max(Math.abs(b.vx), WURF.dreieckVx); b.vy = -bv(WURF.dreieck); }   // vom First nach links oder rechts
  else { const raus = Math.max(bv(WURF.lok), -dot * WURF.lokE); b.vx += (raus - dot) * nx; b.vy -= (raus - dot) * ny; }
  ev(st, { t: "obs", x: q.x + bx, y: G - by, v: Math.max(-dot, 300), k: "kinderzimmer-zug" });
}

/** Kopf gegen Wagen: steht darauf und fährt mit; steht er im Weg, hebt ihn der Zug sanft hoch. Eine Bombe schlägt bis zum Boden durch */
function zugSpieler(st, p, o, dt) {
  if (o.z.hold || p.vy < -1 || p.bomb) return;
  const f = fahrt(o, st.el);
  if (f.s <= 0) return;
  for (let i = 0; i < o.ladung.length; i++) {
    const q = wagenAt(o, f, i), dx = p.x - q.x;
    if (!q.hart || Math.abs(dx) > ZUG.abstand / 2) continue;
    const foot = footH(p), ys = G - hoehe(o.ladung[i], dx) * q.hart, bot = p.y + foot;
    if (bot < ys - 0.5 && !(p.onRamp > 0 && ys - bot < 18)) return;
    if (!p.onG && p.vy > 500) { ev(st, { t: "land", i: p.i, x: p.x, y: ys, v: p.vy }); p.land = 0.15; }
    p.y -= Math.min(bot - ys, Math.max(1300 * dt, p.vy * dt + 1));
    p.vy = 0; p.onG = true; p.djUsed = false; p.jHeld = false; p.bombLock = false; p.slick = false;
    p.x += q.vx * dt; p.onRamp = 2;
    return;   // zwischen zwei Wagen nur einmal mitnehmen
  }
}

// ---------- Takt ----------
/** Anstoß, Tor und Anpfiff merken. true: das Spiel beginnt gerade */
function anpfiff(st, z) {
  const wait = st.ph !== "play";
  if (wait === !!z.hold) return;
  if (wait) { z.hold = 1; z.tk = st.el; return; }
  z.sg = z.tk < 0 ? (rnd(st) < 0.5 ? -1 : 1) : -z.sg;   // erste Seite ausgelost, danach wechselt sie mit jedem Anstoß
  z.hold = 0; z.t0 = st.el;
}
const merker = { hold: true, tk: [-1, LANGE], t0: [0, LANGE], sg: { eins: [1, -1] }, warn: [0, 1] }, seite = { eins: [-1, 0, 1] };

export default {
  hindernisse: {
    "kinderzimmer-rinne": {
      grenzen: { ...merker, a0: [-0.8, 0.8], a: [-0.8, 0.8], dir: seite },
      start(st, o) { o.y = o.hoch; o.z = { hold: 1, tk: -1, t0: 0, sg: 1, warn: 0, a0: 0, a: st.p ? 0 : o.amp, dir: st.p ? 0 : 1 }; },   // ohne Spieler: Vorschau, gekippt
      takt(st, o) {
        const z = o.z;
        if (st.ph !== "play" && !z.hold) z.a0 = z.a;
        anpfiff(st, z);
        const q = rinneAt(o, st.el), warn = z.warn, dir = z.dir;
        z.a = q.a; z.warn = q.warn; z.dir = q.dir;
        if (q.warn > 0 && !(warn > 0)) ev(st, { t: "obs", x: o.x, y: o.hoch, v: 300, k: "kinderzimmer-ansage" });
        if (q.dir && q.dir !== dir) ev(st, { t: "obs", x: o.x + q.dir * o.w / 2, y: o.hoch, v: 600, k: "kinderzimmer-kipp" });
      },
      ball: rinneBall,
    },
    "kinderzimmer-zug": {
      grenzen: { ...merker, s: [0, 20000], dir: seite },
      start(st, o) { o.z = { hold: 1, tk: -1, t0: 0, sg: 1, warn: 0, s: 0, dir: 1 }; if (!st.p) o.z.s = 2 * o.lauf * mass() + KL + (o.ladung.length - 1) * ZUG.abstand / 2; },   // Vorschau: mitten im Feld
      takt(st, o) {
        const z = o.z, warn = z.warn;
        anpfiff(st, z);
        const f = fahrt(o, st.el);
        z.s = f.s; z.dir = f.dir; z.warn = f.warn;
        if (f.warn > 0 && !(warn > 0)) ev(st, { t: "obs", x: W / 2 - f.dir * o.lauf * mass(), y: G - 90, v: 600, k: "kinderzimmer-pfiff" });
      },
      ball: zugBall, spieler: zugSpieler,
    },
    // nur Klänge: Rinne kündigt sich an, Rinne kippt, Zug pfeift
    "kinderzimmer-ansage": {}, "kinderzimmer-kipp": {}, "kinderzimmer-pfiff": {},
  },
  lage: { rinne: rinneAt, zug: fahrt, wagen: wagenAt, hoehe, RINNE, ZUG },   // nur für kinderzimmer.test.mjs
};
