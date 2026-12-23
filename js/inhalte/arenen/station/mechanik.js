// Raumstation „Stecker raus“: Der Putzroboter zieht regelmäßig den Stecker der Schwerkraft-Maschine. In dieser Pause
// schweben Ball und Spieler, danach fällt alles wieder. Zwei Bauteile:
//   station-null:  die Maschine. per = Takt, first = erste Pause nach dem Anstoß, on = Dauer, warn = Vorwarnung (Sekunden).
//                  Ihre Uhr startet mit jedem Anstoß neu, ein Tor beendet die Pause sofort. Kein Zufall
//   station-kiste: Frachtkiste zu einem Block (plat, gleiches dx). Mit Schwerkraft gilt nur der Block. In der Pause ist er
//                  weg und die Kiste schwebt oben (Oberkante up) als Prellkissen nur für den Ball. Sinkend ist sie
//                  durchlässig; der Block gilt erst wieder, wenn niemand mehr darin steckt: So klemmt nie etwas
import { BAR_T, G, GOAL_W, HR, STEP, W, ballG, barY, clamp, collideRect, dsin, ev, gMul, pr, pv } from "../../werkzeug.js";

const AUF = 0.8, AB = 0.55, STAUB = 2.2, FORT = 99;   // Aufsteigen, Sinken; so lange vor der Vorwarnung findet der Roboter Staub
/** Spielgefühl der Pause (px, s): Ball und Spieler pendeln sich auf Kopfhöhe ein, so bleibt der Ball immer erreichbar */
const PAUSE = {
  kick: 260, kickAb: 160,                          // Ball unter kickAb px Höhe hüpft zu Beginn los
  ballY: 478, zug: 3.2, zugMax: 420, brems: 1.5,   // weicher Zug des Balls auf Kopfhöhe, senkrechte Bremse je s
  decke: 310, deckeA: 3000, mitte: 190, lahm: 130, latte: 900, // hoch oben: zurück ins Bild; langsamer Ball treibt zur Feldmitte
  hover: 70, heben: 160, auf: 320, ab: 145, acc: 2000, kopf: 210,   // Spieler: Schwebehöhe, Tempo hoch / runter (unter 150: kein Draufspringen aus Versehen), höchste Kopfhöhe
};
const eins = v => (v < 0 ? 0 : v > 1 ? 1 : v), weich = v => { const x = eins(v); return x * x * (3 - 2 * x); };

/**
 * Bild der Uhr z zur Spielzeit el (reist als z.b mit, die Zeichnung liest nur das):
 *   on Pause läuft (nur das zählt für Ball und Spieler) · u Zeit seit ihrem Beginn · left Rest 1..0 · k Schweben 0..1
 *   vor 0..1 Roboter entdeckt Staub und wischt · warn 0..1 Vorwarnung · zug 0..1 Stecker gezogen · greif 0..1 Hand am Stecker
 *   land Zeit seit der Landung · voll 0..1 Lampenuhr bis zur Vorwarnung
 */
function uhr(o, z, el) {
  if (z.hold) {
    const d = el - z.hk;
    return { on: false, u: FORT, left: 0, k: z.hs * (1 - eins(d / AB) * eins(d / AB)), vor: 0, warn: 0, zug: z.hz * (1 - weich(d / 0.3)), greif: z.hg * (1 - weich((d - 0.15) / 0.35)), land: z.hs > 0.3 ? Math.min(FORT, Math.max(0, d)) : FORT, voll: 0 };
  }
  const e = el - z.t0 - o.first, u = e - Math.floor(e / o.per) * o.per, on = e >= 0 && u < o.on, bis = o.per - u, nach = e >= 0 && !on ? u - o.on : FORT;
  const warn = !on && bis <= o.warn ? 1 - bis / o.warn : 0, vor = !on && bis <= o.warn + STAUB ? 1 - eins((bis - o.warn) / STAUB) : 0;
  return {
    on, u: e >= 0 ? u : FORT, left: on ? 1 - u / o.on : 0, k: on ? weich(u / AUF) : 1 - eins(nach / AB) * eins(nach / AB), vor, warn,
    zug: on ? Math.min(weich(u / 0.3), weich((o.on - u) / 0.45)) : 0,
    greif: on ? 1 : warn > 0 ? weich((warn - 0.3) / 0.22) : 1 - weich(nach / 0.35),
    land: nach, voll: on ? 0 : eins(1 - (bis - o.warn) / ((e < 0 ? o.first : o.per - o.on) - o.warn)),
  };
}
/** Schwerkraft-Maschine im Spielstand (in „Ohne Hindernisse“ gibt es keine) */
const maschine = st => (st.obs || []).find(o => o.t === "station-null" && o.z);
const block = (st, o) => st.obs.find(q => q.t === "plat" && q.cx === o.cx);
/** Fallbeschleunigung des Balls, wie das Spiel sie rechnet (Regel „Gewicht“, Power-up Schwerelos); des Spielers */
const fallBall = st => ballG(st) * ({ light: 0.78, heavy: 1.25 }[st.rules.weight] || 1) * (st.floatT > 0 ? 0.4 : 1);
const fallKopf = st => pv(pv(3000)) * gMul(st);

/** Frachtkiste zur Uhr b: Oberkante, Neigung (nur fürs Bild) */
function kisteAt(o, unten, b, el) { return { y: unten + (o.up - unten) * b.k + dsin(el * 1.5) * 6 * b.k, rot: o.sign * (0.1 + dsin(el * 1.1) * 0.07) * b.k }; }

/** Der Computer in der Pause: hinter den Ball schweben, auf seine Höhe. null: kein Rat (leichte Stufen, Rest zu kurz) */
function schwebeziel(st, p, b) {
  const B = st.bot && st.bot[p.i], q = st.b; if (!B || B.lvl < 1 || !b.on || q.stick) return null;
  const T = 0.16, x = q.x + q.vx * T, y = q.y + q.vy * T, r = pr(p) + q.r, vorn = (x - p.x) * p.dir;
  // Ball hinter mir: über oder unter ihm zurück auf die Torseite, damit er nicht ins eigene Tor geht
  if (vorn < r * 0.25) return { x: x - p.dir * (r + 40), y: Math.abs(x - p.x) < r + 10 ? (p.y < y ? y - r - 30 : y + r + 30) : y };
  // Gegner ist klar näher am Ball: nicht mitdrängeln, sondern vor dem eigenen Tor auf Ballhöhe schweben und abwehren
  const g = st.p[1 - p.i], d = Math.abs(x - p.x) + Math.abs(y - p.y); if (d > r + 90 && Math.abs(x - g.x) + Math.abs(y - g.y) < d - 60) { const tor = p.dir > 0 ? GOAL_W + 40 : W - GOAL_W - 40; return { x: tor + (x - tor) * 0.35, y: Math.max(y, 470) }; }
  return { x: x - p.dir * r * 0.86, y: y - 6 };
}

export default {
  /** Rat an den Computer: in der Pause schweben (schwebeziel), sonst über die Kisten springen wie über jeden Block (Kern) */
  bot(st, z, p) {
    const b = st.b, o = maschine(st); if (!o) return null;
    // Ball liegt hinter ihm auf dem Tor: ins Feld ausweichen, dann rollt er herunter
    const s = b.x < W / 2 ? 0 : 1, ab = x => (s ? W - x : x); if (ab(b.x) < GOAL_W && b.y < 420 && ab(p.x) < GOAL_W + pr(p) && p.y < b.y + 60 && !b.fx) return { x: s ? W - GOAL_W - 130 : GOAL_W + 130 };
    const q = schwebeziel(st, p, o.z.b); if (q) return { x: clamp(q.x, pr(p), W - pr(p)) };
    // Liegt der Ball flach zwischen den Kisten und er steht oben: herunter zum Ball, auf die Seite des eigenen Tors
    const k = p.onG && p.y < G - pr(p) - 30 && (st.obs || []).find(x => x.t === "station-kiste" && Math.abs(x.x - p.x) < x.w); if (!k || !k.z.fest || b.y < G - 70 || Math.abs(b.vx) > 200 || Math.abs(b.x - W / 2) > Math.abs(k.x - W / 2)) return null;
    return { x: b.x - p.dir * pr(p) * 0.4 };
  },
  hindernisse: {
    "station-null": {
      grenzen: {
        t0: [-10, 20000], hold: [0, 1], hk: [-20, 20000], hs: [0, 1], hz: [0, 1], hg: [0, 1],
        b: { on: true, u: [0, FORT], left: [0, 1], k: [0, 1], vor: [0, 1], warn: [0, 1], zug: [0, 1], greif: [0, 1], land: [0, FORT], voll: [0, 1] },
      },
      // t0 = Anpfiff; hold = wartet (Anstoß, Torjubel) seit hk; hs, hz, hg = Schweben, Stecker und Griff, als das Warten begann
      start(st, o) { o.z = { t0: 0, hold: 1, hk: -9, hs: 0, hz: 0, hg: 0 }; o.z.b = uhr(o, o.z, 0); },
      takt(st, o) {
        const z = o.z, a = z.b, wait = st.ph !== "play";
        if (wait && !z.hold) { z.hs = a.k; z.hz = a.zug; z.hg = a.greif; z.hk = st.el; z.hold = 1; }
        else if (!wait && z.hold) { z.hold = 0; z.t0 = st.el; }
        const b = z.b = uhr(o, z, st.el), sagt = v => ev(st, { t: "obs", x: o.x - 132, y: 212, v: v * 900, k: "station-null" });
        // Klang je Wendepunkt (ton.js): 1 Vorwarnung, 2 Stecker raus, 3 Schwerkraft wieder da
        if (!wait) { if (b.warn > 0 && !a.warn) sagt(1); if (b.on && !a.on) sagt(2); if (!b.on && a.on) sagt(3); }
      },
      // Uhr aus der Spielzeit statt aus z.b: So sieht der Computer die nächste Pause voraus
      ball(st, b, o, dt) {
        if (b.stick || b.fx || o.z.hold) return;
        const a = uhr(o, o.z, st.el), N = PAUSE; if (!a.on) return;
        if (a.u < 2.5 * STEP && b.y > G - N.kickAb) b.vy = Math.min(b.vy, -N.kick);
        b.vy += (clamp((N.ballY - b.y) * N.zug, -N.zugMax, N.zugMax) + (b.y < N.decke ? N.deckeA : 0) - fallBall(st)) * dt;
        b.vy *= 1 - N.brems * dt;
        // über dem Tor läge er auf der Latte (der Zug endet darunter): zurück ins Feld
        const s = b.x < W / 2 ? 0 : 1; if ((s ? W - b.x : b.x) < GOAL_W + b.r && b.y < barY(st.bigGoal ? st : { rules: st.rules, bigGoal: [0, 0] }, s) - BAR_T / 2) b.vx += (s ? -1 : 1) * N.latte * dt;
        else if (Math.abs(b.vx) < N.lahm) b.vx += clamp((W / 2 - b.x) / 60, -1, 1) * N.mitte * dt;
      },
      // Schwebt von selbst; Springen halten = steigen, loslassen = sinken; Unten = Arschbombe wie immer
      spieler(st, p, o, dt, rest) {
        const N = PAUSE, a = o.z.b; if (!a.on || p.bomb) return;
        const hoch = rest - p.y;
        if (hoch < 2) { p.vy = -N.heben; p.onG = false; p.coy = 0; p.jHeld = false; return; }
        if (p.onG) return;                          // steht auf der Latte
        p.coy = 0; p.jHeld = false;
        const q = schwebeziel(st, p, a), fest = p.stun > 0 || p.frz > 0;
        const steigt = !fest && (q ? p.y > q.y + 12 : p.lastJ), haelt = !fest && q && Math.abs(p.y - q.y) <= 12;
        const ziel = haelt ? 0 : steigt ? (p.y > N.kopf ? -N.auf : 0) : hoch > N.hover + 6 ? N.ab : hoch < N.hover - 6 ? -N.heben : 0;
        p.vy -= fallKopf(st) * dt;
        const d = ziel - p.vy, m = N.acc * dt; p.vy += Math.abs(d) < m ? d : Math.sign(d) * m;
      },
    },
    "station-kiste": {
      grenzen: { y: [100, G], rot: [-1, 1], k: [0, 1], fest: true, hart: true, an: true, warn: true },
      start(st, o) { o.z = { y: block(st, o)?.cy ?? 575, rot: 0, k: 0, fest: true, hart: false, an: false, warn: false }; },
      takt(st, o) {
        const n = maschine(st), z = o.z, q = block(st, o); if (!n || !q) return;
        const a = n.z.b, l = kisteAt(o, q.cy, a, st.el), b = st.b; z.y = l.y; z.rot = l.rot; z.k = a.k; z.an = a.on; z.warn = a.warn > 0;
        // oben fest für den Ball, sobald er nicht mehr darin ist
        z.hart = a.on && a.k === 1 && (z.hart || Math.abs(b.x - o.x) > o.w / 2 + b.r || Math.abs(b.y - z.y - q.h / 2) > q.h / 2 + b.r);
        if (a.on) z.fest = false;
        else if (!z.fest && a.k === 0) {   // steht wieder: wer in ihr steckt, rutscht hinaus, dann wird sie fest
          let frei = true;
          const raus = (w, r) => { const d = w.x - o.x; if (Math.abs(d) >= o.w / 2 + r || w.y + r <= q.cy) return 0; frei = false; return d * o.sign < 0 && Math.abs(d) > 20 ? -o.sign : o.sign; };
          const s = st.ph === "play" ? 1 : 0.6, eil = Math.min(2, a.land) * 2200;
          for (const p of st.p) p.x = clamp(p.x + raus(p, HR * p.sc) * s * (520 + eil) * STEP, pr(p), W - pr(p));
          const r = raus(b, b.r); if (r && !b.stick && !b.fx) b.x += r * s * (620 + eil) * STEP;
          if (frei) z.fest = true;
        }
        q.y = z.fest ? q.cy : -3000;                // der Block selbst: fest am Boden oder ganz weg
      },
      ball(st, b, o, dt) {
        const z = o.z, q = block(st, o), n = maschine(st); if (!z.hart || b.stick || !q || !n || n.z.hold || !uhr(n, n.z, st.el).on) return;
        const vx = b.vx, vy = b.vy;
        if (!collideRect(b, o.x - o.w / 2, o.x + o.w / 2, z.y, z.y + q.h, 1.7)) return;
        if (Math.abs(b.vx - vx) + Math.abs(b.vy - vy) > 260) ev(st, { t: "obs", x: b.x, y: b.y, v: 700, k: "station-kiste" });
        if (b.y < z.y && Math.abs(b.vx) < 260) b.vx += (Math.sign(b.x - o.x) || o.sign) * 900 * dt;   // rollt oben herunter, bleibt nie liegen
      },
    },
  },
};
