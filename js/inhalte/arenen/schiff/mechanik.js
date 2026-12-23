// Krakenschaukel: Der Krake drückt das Deck abwechselnd links und rechts nach unten, dorthin rollt der Ball. Zwei Kanonen
// schießen Kokosnüsse, ein Fass rollt mit. Alles folgt einer Uhr, die mit dem Anpfiff beginnt (schiff-deck, immer st.obs[0]).
// Die Zeichnung liest nur o.z: deck { a Neigung -1..1, side, q Zeit seit ihrem Beginn, warn 0..1 }, nuss { v Zeit seit dem Schuss }, fass { x }
import { FIELD_REF, G, GOAL_W, STEP, W, clamp, collideCircle, dhypot, ev, footH, fw, pr, rnd, shielded } from "../../werkzeug.js";

const DECK = { rampe: 0.8, arm: 1.2, zurueck: 0.8, boden: 12, vmax: 320, fade0: 360, fade1: 440, matte: 390, brems: 260, frei: 0.9 };
const NUSS = { ab: 230, prall: 0.9, ballMax: 900, schub: 160, knock: 0.2, stauch: 0.25 };
const FASS = { prall: 0.62, rutsch: 90, klemm: 0.2, raus: 520, steig: 420 };
const FREI = 0, JUBEL = 1, ANSTOSS = 2;   // hold: Uhr läuft, hält nach einem Tor, hält vor dem Anstoß
const soft = k => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };
/** Abstände wachsen mit der Feldbreite (wie buildObstacles) */
const feldK = () => (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240);
const uhr = st => st.obs[0].z;

/** Neigung zur Spielzeit el; während die Uhr hält, richtet sich das Deck weich auf */
function deckAt(o, z, el) {
  if (z.hold) return { a: z.a0 * (1 - soft((el - z.tk) / DECK.zurueck)), side: z.dir, n: 0, q: -9, warn: 0 };
  const t = Math.max(0, el - z.t0), c = o.ruhe + o.kipp, n = Math.floor(t / c), side = (n % 2 ? -1 : 1) * z.dir, q = t - n * c - o.ruhe;
  return { a: q <= 0 ? 0 : side * soft(Math.min(q, o.kipp - q) / DECK.rampe), side, n, q, warn: q < 0 && q > -DECK.arm ? soft((q + DECK.arm) / 0.45) : 0 };
}
/** Rollfass: Mitte und Tempo; rollt die ganze Neigung lang weich zur anderen Seite, beginnt in der Mitte. f0: Lage beim Anhalten */
function fassAt(st, o) {
  const z = uhr(st), f0 = o.z.f0, v = DECK.zurueck;
  if (z.hold) { const k = clamp((st.el - z.tk) / v, 0, 1); return { x: o.cx + o.weg * f0 * (1 - soft(k)), vx: -o.weg * f0 * 6 * k * (1 - k) / v }; }
  const d = deckAt(o, z, st.el), k = clamp(d.q / o.kipp, 0, 1), von = d.n ? -d.side : 0, weg = d.side - von;
  return { x: o.cx + o.weg * (von + weg * soft(k)), vx: o.weg * weg * 6 * k * (1 - k) / o.kipp };
}
/** Kokosnuss: v < 0 Lunte brennt, 0..flug fliegt, danach Aufprall; n Nummer des Schusses, -1 = nichts zu sehen. Nach einem Tor zündet keine neue Lunte */
function nussAt(o, z, el) {
  const t = el - z.t0 - o.ph + o.lunte, n = Math.floor(t / o.per);
  if (z.hold === ANSTOSS || n < 0 || (z.hold && z.t0 + o.ph + n * o.per - o.lunte > z.tk)) return { v: -9, n: -1 };
  return { v: t - n * o.per - o.lunte, n };
}
function nussOrt(o, v) {
  const x0 = W / 2 + o.sign * fw(o.mx), vx = (o.cx - x0) / o.flug, v0 = (G - o.r - o.my - o.fall * o.flug * o.flug / 2) / o.flug;
  return { x: x0 + vx * v, y: o.my + v0 * v + o.fall * v * v / 2, vx, vy: v0 + o.fall * v };
}
/** Fallende Nuss, die etwas treffen kann, sonst null */
function nussFaellt(st, o, el) {
  const { v, n } = nussAt(o, uhr(st), el); if (v < 0 || v >= o.flug || o.z.weg === n) return null;
  const p = nussOrt(o, v); return p.vy > 0 && p.y > NUSS.ab ? p : null;
}
const platzt = (st, o, p, v) => { o.z.weg = o.z.n; o.z.bt = st.el; o.z.bx = p.x; o.z.by = p.y; ev(st, { t: "obs", x: p.x, y: p.y, v, k: "schiff-nuss" }); };

const deck = {
  grenzen: { hold: { eins: [FREI, JUBEL, ANSTOSS] }, t0: [0, 9999], tk: [-9, 9999], a0: [-1, 1], dir: { eins: [-1, 0, 1] }, a: [-1, 1], side: [-1, 1], n: [0, 9999], q: [-9, 9], warn: [0, 1] },
  start(st, o) { o.z = { hold: ANSTOSS, t0: 0, tk: -9, a0: 0, dir: 0, a: 0, side: 0, n: 0, q: -9, warn: 0 }; },
  // Hält die Uhr an, sobald nicht gespielt wird, und startet sie mit dem Anpfiff neu mit „eben“. Die erste Neigung geht zum
  // Tor dessen, der gerade getroffen hat; ohne Tor davor (Spielbeginn, Verlängerung) entscheidet das Los
  takt(st, o) {
    const z = o.z, soll = st.ph === "play" ? FREI : st.ph === "cd" || st.ph === "ko" ? ANSTOSS : JUBEL;
    if (soll && !z.hold) { z.a0 = deckAt(o, z, st.el).a; for (const f of st.obs) if (f.t === "schiff-fass") f.z.f0 = (fassAt(st, f).x - f.cx) / f.weg; z.tk = st.el; z.dir = soll === JUBEL && st.lastGoal ? (st.lastGoal.i ? 1 : -1) : 0; }
    if (!soll && z.hold) { if (!z.dir) z.dir = rnd(st) < 0.5 ? -1 : 1; z.t0 = st.el; }
    z.hold = soll; Object.assign(z, deckAt(o, z, st.el));
    if (!soll && z.q >= 0.15 && z.q < 0.15 + STEP) ev(st, { t: "obs", x: W / 2 + z.side * fw(297), y: 262, v: 600, k: "schiff-deck" });
  },
  // Zieht nur den rollenden Ball, macht keinen Schuss schneller und lässt vor dem Torraum los
  ball(st, b, o, dt) {
    if (b.fx || b.stick || b.y + b.r < G - DECK.boden) return;
    const a = deckAt(o, o.z, st.el).a, d = (b.x - W / 2) / feldK(), ad = Math.abs(d), s = a > 0 ? 1 : -1;
    if (a && b.vx * s < DECK.vmax) { const f = s * d > 0 ? clamp((DECK.fade1 - ad) / (DECK.fade1 - DECK.fade0), 0, 1) : 1; b.vx = s * Math.min(DECK.vmax, b.vx * s + Math.abs(a) * o.acc * f * dt); }
    // Kein Tor ohne Berührung: Wer nur noch ausrollt (seit 0,9 s hat ihn keiner berührt), bleibt vor der Torlinie liegen
    if (ad > DECK.matte && b.vx * d > 0 && Math.abs(b.vx) <= DECK.vmax && (b.tch || 0) >= DECK.frei) b.vx -= (b.vx > 0 ? 1 : -1) * Math.min(Math.abs(b.vx), DECK.brems * dt);
  },
};

const nuss = {
  grenzen: { v: [-9, 99], n: [-1, 9999], weg: [-1, 9999], bt: [-9, 9999], bx: [-200, 9999], by: [-400, G] },
  start(st, o) { o.z = { v: -9, n: -1, weg: -1, bt: -9, bx: 0, by: 0 }; },
  takt(st, o) {
    const z = o.z, b = st.b;
    // Ball getroffen? ball() hat ihn im letzten Schritt schon abprallen lassen, hier zerspringt nur die Nuss
    const p = b.fx || b.stick || z.n < 0 ? null : nussFaellt(st, o, st.el - STEP);
    if (p && dhypot(b.x - p.x, b.y - p.y) < o.r + b.r + 10) platzt(st, o, p, 700);
    const vor = z.v, neu = nussAt(o, uhr(st), st.el);
    if (neu.n !== z.n && neu.n <= 0) z.weg = -1;
    Object.assign(z, neu);
    if (z.n < 0) return;
    if (vor < 0 && z.v >= 0 && z.v < 1) { const q = nussOrt(o, 0); ev(st, { t: "obs", x: q.x, y: q.y, v: 300, k: "schiff-nuss" }); }   // Schuss
    if (vor < o.flug && z.v >= o.flug && z.weg !== z.n) ev(st, { t: "obs", x: o.cx, y: G - 14, v: 700, k: "schiff-nuss" });   // schlägt auf dem Deck auf
  },
  // Ball: prallt ab wie von einem Prellball, höchstens 900 px/s
  ball(st, b, o) {
    if (b.fx || b.stick) return;
    const p = nussFaellt(st, o, st.el); if (!p || !collideCircle(b, p.x, p.y, o.r + b.r, p.vx, p.vy, NUSS.prall)) return;
    const sp = dhypot(b.vx, b.vy); if (sp > NUSS.ballMax) { b.vx *= NUSS.ballMax / sp; b.vy *= NUSS.ballMax / sp; }
    if (b.y + b.r > G) b.y = G - b.r;
  },
  // Kopf: kurz gestaucht und sanft zur Seite, keine Betäubung; die Schutzblase fängt sie ab
  spieler(st, p, o) {
    const q = nussFaellt(st, o, st.el); if (!q || dhypot(p.x - q.x, p.y - q.y) >= pr(p) + o.r) return;
    if (!shielded(st, p)) { p.vx += (p.x > q.x ? 1 : p.x < q.x ? -1 : o.sign) * NUSS.schub; p.knock = Math.max(p.knock, NUSS.knock); p.land = NUSS.stauch; p.mood = "sad"; p.moodT = 0.7; }
    platzt(st, o, q, 650);
  },
};

const fass = {
  grenzen: { f0: [-1.01, 1.01], jam: [0, 1], x: [0, 9999] },
  start(st, o) { o.weg *= feldK(); o.cy = o.y = G - o.r; o.z = { f0: 0, jam: 0, x: o.cx }; },
  takt(st, o) {
    const f = fassAt(st, o), b = st.b, z = o.z, y = G - o.r, s = b.x > f.x ? 1 : -1; z.x = f.x;
    if (st.ph !== "play" || b.fx || b.stick) { z.jam = 0; return; }
    // Zwischen Fass und Kopf eingeklemmt: springt nach oben heraus
    const klemmt = dhypot(b.x - f.x, b.y - y) < o.r + b.r + 6 && st.p.some(p => (p.x - b.x) * s > 0 && dhypot(p.x - b.x, p.y - b.y) < pr(p) + b.r + 10);
    z.jam = klemmt ? z.jam + STEP : 0;
    if (z.jam > FASS.klemm) { z.jam = 0; b.vy = -FASS.raus; b.vx = f.vx - s * 60; b.y -= 4; b.ghost = 0.25; ev(st, { t: "pop", x: b.x, y: b.y }); }
  },
  // Rund: der Ball fällt immer herunter
  ball(st, b, o, dt) {
    if (b.fx || b.stick) return;
    const f = fassAt(st, o), y = G - o.r, m = o.r + b.r, hit = collideCircle(b, f.x, y, m, f.vx, 0, FASS.prall); if (!hit) return;
    const s = b.x > f.x ? 1 : b.x < f.x ? -1 : uhr(st).dir;
    if (b.y + b.r > G) { b.y = G - b.r; const dy = b.y - y; b.x = f.x + s * Math.sqrt(Math.max(0, m * m - dy * dy)); }
    if (hit.ny < -0.7 && Math.abs(b.vx - f.vx) < 260) b.vx += s * 900 * dt;
    if (hit.imp > 260) ev(st, { t: "obs", x: b.x - hit.nx * b.r, y: b.y - hit.ny * b.r, v: hit.imp, k: "schiff-fass" });
  },
  // Schiebt Stehende sanft; wer dagegen läuft, steigt hinüber; oben fährt man mit und rutscht langsam ab
  spieler(st, p, o, dt) {
    const f = fassAt(st, o), y = G - o.r, foot = footH(p), dx = p.x - f.x, s = dx > 0 ? 1 : dx < 0 ? -1 : p.i ? 1 : -1, ax = Math.abs(dx);
    const m = o.r + pr(p) * 0.92, halb = o.r * 0.92, hx = Math.min(ax, halb), oben = y - Math.sqrt(o.r * o.r - hx * hx);   // Oberkante des Fasses unter den Füßen
    if (ax < halb && p.vy >= 0 && p.y + foot >= oben - 1 && p.y + foot - p.vy * dt <= oben + 14) {
      if (!p.onG && p.bomb) { p.bomb = 0; p.bombRec = 0.1; p.land = 0.15; ev(st, { t: "pound", i: p.i, x: p.x, y: oben, k: 0.3 }); }
      p.y = oben - foot; p.vy = 0; p.onG = true; p.djUsed = false; p.jHeld = false; p.bombLock = false; p.onRamp = 2;
      p.x += (f.vx + s * FASS.rutsch) * dt; return;
    }
    const dy = p.y - y; if (dy < -m || dhypot(dx, dy) >= m) return;
    p.x += s * Math.min(10, Math.sqrt(Math.max(0, m * m - dy * dy)) - ax);
    if (p.vx * s < -40) { if (!p.bomb) { p.vy = Math.min(p.vy, -FASS.steig); p.onG = false; } } else if ((p.vx - f.vx) * s < 0) p.vx = f.vx;
  },
};

export default {
  hindernisse: { "schiff-deck": deck, "schiff-nuss": nuss, "schiff-fass": fass },
  // Neigung, Nüsse und Fass sieht der Computer in seiner Ballvorausschau. Dazu weicht er einer fallenden Nuss aus, wenn der
  // Ball nicht gerade bei ihm ist, und springt über das Fass, das zwischen ihm und seinem Ziel liegt
  bot(st, z, p, x) {
    let spring = false;
    for (const o of st.obs) {
      if (o.t === "schiff-nuss" && o.z.n >= 0 && o.z.weg !== o.z.n) {
        const rest = o.flug - o.z.v, eng = pr(p) + o.r + 14;
        if (rest > 0 && rest < 0.55 && Math.abs(x - o.cx) < eng && Math.abs(p.x - o.cx) < eng + 60 && dhypot(st.b.x - p.x, st.b.y - p.y) > 170) x = o.cx + (p.x > o.cx || (p.x === o.cx && p.i) ? 1 : -1) * (eng + 12);
      }
      if (o.t === "schiff-fass" && p.onG && (x - o.z.x) * (p.x - o.z.x) < 0) { const weg = Math.abs(p.x - o.z.x) - o.r - pr(p); if (weg > 0 && weg < 46 && p.y > G - 90) spring = true; }
    }
    return { x, spring };
  },
};
