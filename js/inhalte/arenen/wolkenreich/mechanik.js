// Wolkenreich: Schäfchenwolken federn Ball und Köpfe weich hoch, ab und zu zieht ein Heißluftballon quer durchs Feld.
//
// „wolkenreich-wolke“ (dx, y = Rücken der Wolke, w = Breite, mv = { ay, per, ph } auf und ab)
//   Ball: Die Wolke ist eine weiche Feder von TIEF px Höhe. Er sinkt ein (etwa 0,1 s) und fliegt etwas schneller wieder
//   hoch, nie höher als BALL.top. Von unten kommt er durch und bekommt höchstens einen sanften Schubs. Sehr harte
//   Schüsse von oben schlagen durch. Die Feder hängt nur von Ort und Tempo des Balls ab (kein Merker): so sieht der Bot
//   jeden Absprung voraus.
//   Köpfe: Sprung gehalten = hoher Absprung, sonst kleiner Hüpfer; ohne Boden dazwischen trägt es nur KOPF.n Mal.
// „wolkenreich-ballon“ (hoehe = Mitte der Hülle, r = Radius, weit = Weg links und rechts der Mitte, per = Takt: erst pause
//   Sekunden nichts, dann kommt, zieht und geht er)
//   Nur für den Ball: große weiche Kugel, an der er abprallt. Die Lage folgt aus der Zeit seit dem Anpfiff (ballonLage), so
//   ist über dem Anstoßpunkt immer frei. Die Richtung wird beim ersten Mal ausgelost und wechselt danach.
import { G, STEP, W, ballG, bv, clamp, collideCircle, dhypot, dsin, dcos, ev, footH, gMul, pr, pv, rnd } from "../../werkzeug.js";

const WOLKE = "wolkenreich-wolke", BALLON = "wolkenreich-ballon";
// Wolke gegen Ball: Höhe der Feder, Federkraft (1/s²), so viel stärker beim Hochfedern, Tempo nach oben mindestens (px/s),
// mit diesem Schub (px/s²), höchster Punkt danach, ab diesem waagrechten Tempo kein Anheben, waagrechtes Mindesttempo und wie schnell es erreicht wird, Reichweite neben dem Rand (Ballradien)
const TIEF = 74, BALL = { kraft: 700, plus: 1.5, min: 640, schub: 5200, top: 190, flach: 950, seite: 190, zug: 2400, rand: 0.35 };
// Köpfe: ab diesem Falltempo federt es, hoher Absprung, kleiner Hüpfer, höchster Punkt der Kopfmitte, so oft ohne Boden
const KOPF = { ab: 280, hoch: 1160, klein: 480, top: 230, n: 2, rand: 0.2 };
// Vorwarnung: so lange vorher (s) wacht die Wolke auf, Tempo dabei und beim Einschlafen (je s)
const WACH = { vor: 0.7, an: 8, aus: 2.5 };
// Ballon: Ankündigung (kommt aus der Ferne), danach Abflug (s); Abprall, mindestens (px/s)
const FLUG = { kommt: 1.6, geht: 1, prall: 0.8, min: 420 };

/** Rücken der Wolke zur Spielzeit t: Höhe und Tempo (dieselbe Rechnung wie moveObstacles) */
function ruecken(o, t) {
  const m = o.mv; if (!m) return { y: o.cy, vy: 0 };
  const w = 2 * Math.PI / m.per, a = w * t + (m.ph || 0);
  return { y: o.cy + m.ay * dsin(a), vy: m.ay * w * dcos(a) };
}
/** Sekunden, bis der fallende Ball auf der Wolke landet, sonst -1 (ohne Luftwiderstand: genau genug für die Vorwarnung) */
function landetIn(st, o, b) {
  const g = ballG(st), h = o.y - b.y - b.r; if (h < 0) return -1;
  const t = (-b.vy + Math.sqrt(b.vy * b.vy + 2 * g * h)) / g;
  return t <= WACH.vor && Math.abs(b.x + b.vx * t - o.x) <= o.w / 2 + b.r ? t : -1;
}
/** Liegt der Ball gerade in der Wolke? Einsinktiefe in px, sonst 0 */
const inWolke = (b, o, y) => { const d = b.y + b.r - y; return d > 0 && d < TIEF && Math.abs(b.x - o.x) < o.w / 2 + b.r * BALL.rand ? d : 0; };

/** Ballon t Sekunden nach dem Anpfiff: Phase, Fortschritt k der Phase (0 bis 1), Mitte der Hülle, Tempo. ph: 0 weg, 1 kommt, 2 zieht, 3 geht; fest: der Ball prallt ab */
function ballonLage(o, t, dir) {
  const ph = Math.max(0, t) % o.per, weg = o.per - o.pause - FLUG.kommt - FLUG.geht, v = 2 * o.weit / weg;
  const nichts = { ph: 0, k: 0, x: o.cx - dir * o.weit, y: o.cy, vx: 0, fest: false };
  if (!dir || ph < o.pause) return { ...nichts, x: o.cx, y: G + 200 };   // geparkt unter dem Feld
  let u = ph - o.pause;
  if (u < FLUG.kommt) return { ...nichts, ph: 1, k: u / FLUG.kommt };
  u -= FLUG.kommt;
  if (u < weg) return { ph: 2, k: u / weg, x: o.cx + dir * (v * u - o.weit), y: o.cy + 10 * dsin(u * 1.6), vx: dir * v, fest: true };
  return { ...nichts, ph: 3, k: (u - weg) / FLUG.geht, x: o.cx + dir * o.weit };
}

export default {
  // hupf: Absprünge je Kopf seit dem letzten Bodenkontakt
  zustand: () => ({ hupf: [0, 0] }), grenzen: { hupf: { liste: 2, von: [0, KOPF.n] } },
  spieler(st, z, p) { if (p.onG) z.hupf[p.i] = 0; },
  hindernisse: {
    [WOLKE]: {
      // auf: 0 schläft bis 1 hellwach · tief: so weit (px) drückt der Ball sie gerade ein · nach: Sekunden seit dem letzten
      // Absprung (höchstens 1 = Ruhe) · kraft: wie stark er war (0 bis 1)
      grenzen: { auf: [0, 1], tief: [0, TIEF], nach: [0, 1], kraft: [0, 1] },
      start(st, o) { o.z = { auf: 0, tief: 0, nach: 1, kraft: 0 }; },
      takt(st, o) {
        const b = st.b, z = o.z, frei = !b.stick && !b.fx, tief = frei ? inWolke(b, o, o.y) : 0;
        if (z.nach < 1) z.nach = Math.min(1, z.nach + STEP);
        if (tief && !z.tief) z.kraft = clamp(Math.abs(b.vy) / bv(1300), 0.3, 1);
        if (tief && !z.tief && st.ph === "play") ev(st, { t: "obs", x: b.x, y: o.y, v: Math.max(300, Math.abs(b.vy)), k: WOLKE });
        if (!tief && z.tief) z.nach = 0;
        z.tief = tief;
        z.auf = clamp(z.auf + (tief || (frei && landetIn(st, o, b) >= 0) ? WACH.an : -WACH.aus) * STEP, 0, 1);
      },
      ball(st, b, o, dt) {
        if (b.stick) return;
        const q = ruecken(o, st.el), d = inWolke(b, o, q.y); if (!d) return;
        const v = b.vy - q.vy, decke = Math.sqrt(2 * ballG(st) * Math.max(60, q.y - b.r - BALL.top));
        if (v > 0) b.vy -= BALL.kraft * d * dt;
        else {
          // hochfedern: mindestens bis zum Mindesttempo, nie über die Decke. Flache harte Schüsse hebt die Wolke nicht an
          const kraft = Math.abs(b.vx) > bv(BALL.flach) ? 0 : Math.max(BALL.kraft * BALL.plus * d, v > -bv(BALL.min) ? BALL.schub : 0);
          if (b.vy > -decke) b.vy = Math.max(-decke, b.vy - kraft * dt);
        }
        // nie auf der Stelle hüpfen: sanft zur Seite, im Zweifel zur Feldmitte
        const mitte = Math.abs(o.x - W / 2) < 1 ? 0 : Math.sign(W / 2 - o.x), hin = Math.abs(b.vx) < 40 && mitte ? mitte : Math.sign(b.vx) || Math.sign(b.x - o.x) || o.sign;
        if (b.vx * hin < BALL.seite) b.vx = hin * Math.min(BALL.seite, b.vx * hin + BALL.zug * dt);
      },
      spieler(st, p, o, dt) {
        const z = st.ix && st.ix.arena, n = (z && z.hupf[p.i]) || 0; if (!z || p.onG || p.vy < pv(KOPF.ab) || n >= KOPF.n) return;
        const q = ruecken(o, st.el), fuss = p.y + footH(p);
        if (Math.abs(p.x - o.x) > o.w / 2 + pr(p) * KOPF.rand || fuss < q.y || fuss - (p.vy - q.vy) * dt > q.y + 1) return;
        const hoch = !n && (!!p.bomb || (p.lastJ && !(p.frz > 0) && !(p.stun > 0))), v = p.vy;
        p.y = q.y - footH(p);
        p.vy = -Math.min(pv(hoch ? KOPF.hoch : KOPF.klein), Math.sqrt(2 * 3000 / 1.3225 * gMul(st) * Math.max(40, p.y - KOPF.top)));
        z.hupf[p.i] = Math.min(KOPF.n, n + 1); p.bomb = 0; p.bombLock = false; p.djUsed = false; p.coy = 0; p.jHeld = hoch; p.jRel = false; p.jT = 0;
        o.z.nach = 0; o.z.kraft = hoch ? 1 : 0.5;
        ev(st, { t: "obs", i: p.i, x: p.x, y: q.y, v, k: WOLKE });
      },
    },
    [BALLON]: {
      // ab: Spielzeit des letzten Anpfiffs · dir: Flugrichtung (1 nach rechts, -1 nach links, 0 noch nicht ausgelost) · ph: 0 weg, 1 kommt aus der Ferne,
      // 2 zieht durchs Feld (nur dann prallt der Ball ab), 3 geht · k: Fortschritt der Phase (0 bis 1) · ruck: 1 gerade getroffen, klingt in 0,6 s ab · rx, ry: Richtung des Treffers (vom Ball zur Hülle)
      grenzen: { ab: [0, 1e5], dir: [-1, 1], ph: { eins: [0, 1, 2, 3] }, k: [0, 1], ruck: [0, 1], rx: [-1, 1], ry: [-1, 1] },
      start(st, o) { o.cy = o.hoehe; o.y = G + 200; o.z = { ab: 0, dir: 0, ph: 0, k: 0, ruck: 0, rx: 0, ry: 0 }; },
      takt(st, o) {
        const z = o.z, b = st.b;
        if (st.ph === "cd" || st.ph === "ko") z.ab = st.el;   // vor dem Anstoß ist er weg
        let q = ballonLage(o, st.el - z.ab, z.dir || 1);
        if (q.ph && !z.ph) { z.dir = z.dir ? -z.dir : rnd(st) < 0.5 ? -1 : 1; q = ballonLage(o, st.el - z.ab, z.dir); }
        z.ph = q.ph; z.k = clamp(q.k, 0, 1); o.x = q.x; o.y = q.y; o.vx = q.vx;
        z.ruck = Math.max(0, z.ruck - STEP / 0.6);
        if (!q.fest || b.fx || b.stick) return;
        const dx = q.x - b.x, dy = q.y - b.y, d = dhypot(dx, dy);
        if (d > 0 && d < o.r + b.r + 3 && z.ruck < 0.75) {
          z.ruck = 1; z.rx = clamp(dx / d, -1, 1); z.ry = clamp(dy / d, -1, 1);
          if (st.ph === "play") ev(st, { t: "obs", x: b.x + z.rx * b.r, y: b.y + z.ry * b.r, v: Math.max(320, dhypot(b.vx, b.vy)), k: BALLON });
        }
      },
      ball(st, b, o) {
        if (b.stick || b.y - b.r > o.cy + o.r + 12) return;
        const q = ballonLage(o, st.el - o.z.ab, o.z.dir); if (!q.fest) return;
        const hit = collideCircle(b, q.x, q.y, o.r + b.r, q.vx, 0, FLUG.prall); if (!hit || hit.imp <= 0) return;
        const v = dhypot(b.vx, b.vy); if (v > 0 && v < FLUG.min) { b.vx *= FLUG.min / v; b.vy *= FLUG.min / v; }
      },
    },
  },
};
