// Kopfüber: Alle paar Sekunden kippt die Schwerkraft, und das Spiel geht auf der Wiese an der Decke weiter. Gerechnet wird
// immer im selben Raum mit Boden bei G: Beim Dreh spiegeln sich nur Höhen und senkrechte Tempi (y → 800 - y), das Bild stellt
// ihn auf den Kopf (spiegel in bild.js). So gelten Physik, Supers und Computer-Gegner oben genau wie unten.
import { G, GOAL_W, W, abpfiff, dhypot, endSlide, ev, footH, legCancel, pr, rrange } from "../../werkzeug.js";

const SUMME = 800, DECKE = 160;          // Boden + Decke
const ERSTER = 7, PAUSE = [10.5, 14];    // Sekunden bis zum ersten Dreh und danach
const NACH_ANSTOSS = 2.8;                // kurz genug, dass auch in torreichen Spielen gekippt wird
const TICKS = [2, 1.35, 0.7];            // Vorwarnung: so lange vorher tickt es
const TORZONE = 330, WARTEN = 6;         // Ball am Tor: der Dreh wartet, höchstens so lange
const SPAET = 1;                         // hat er länger gewartet, tickt es kurz vor dem Dreh noch einmal
const BALL_BREMSE = 0.45;               // er plumpst fast senkrecht, statt ungewollt ins Tor zu segeln
const GOLDEN = 120;                      // danach endet das Golden Goal unentschieden

/** Jetzt zu kippen wäre unfair: Torchance, Super in der Luft oder scharf, Ball am Magnetschuh */
const belegt = st => { const b = st.b; return b.x < TORZONE || b.x > W - TORZONE || !!b.fx || !!b.stick || st.p.some(p => p.armed > 0); };
const neueFrist = (st, z) => { z.t = z.d = rrange(st, PAUSE[0], PAUSE[1]); z.w = 0; };

function kippe(st, z) {
  z.side = 1 - z.side; z.k = 0; z.kontakt = 1;
  const dreh = o => { o.y = SUMME - o.y; o.vy = -o.vy; };
  for (const p of st.p) {
    dreh(p); p.jy = -p.jy;
    if (p.slide > 0) endSlide(p);
    legCancel(p);
    p.bomb = 0; p.onG = false; p.coy = 0; p.jHeld = false; p.dBuf = 0; p.stompImm = Math.max(p.stompImm, 1);
    z.fall[p.i] = 1;
  }
  dreh(st.b); st.b.vx *= BALL_BREMSE; st.b.spin = 0; st.b.shk = ""; st.b.shx = 0;
  for (const u of st.pu) u.y = SUMME - u.y;
  if (st.portal) { st.portal.ay = SUMME - st.portal.ay; st.portal.by = SUMME - st.portal.by; }
  // Der Computer plant neu: seine alte Ballbahn gibt es nicht mehr
  for (const B of st.bot || []) if (B) { Object.assign(B.plan, { k: "none", jumpAt: -1, pressAt: -1 }); B.jHold = 0; }
  ev(st, { t: "modus", k: "kopfueber-kipp", x: st.b.x, y: st.b.y });
  neueFrist(st, z);
}

export default {
  // side 0 = Tagwiese unten, 1 = Nachtwiese oben; t bis zum nächsten Dreh, d dessen ganze Frist, w wie lange er schon
  // wartet (-1: nach langem Warten hat es noch einmal getickt), k seit dem letzten Dreh; fall: noch in der Luft, land: seit der Landung, je Spieler; kontakt: Sperre für den
  // Klang an der Decke; gold: Dauer des Golden Goal
  zustand: () => ({ side: 0, t: ERSTER, d: ERSTER, w: 0, k: 9, fall: [0, 0], land: [9, 9], kontakt: 0, gold: 0 }),
  bleibt: true,
  grenzen: { side: true, t: [0, 15], d: [0, 15], w: [-1, 7], k: [0, 9], fall: { liste: 2, von: true }, land: { liste: 2, von: [0, 9] }, kontakt: [0, 1], gold: [0, 130] },
  vorher(st, z, dt) {
    z.k = Math.min(9, z.k + dt);
    for (const i of [0, 1]) z.land[i] = Math.min(9, (z.land[i] ?? 9) + dt);
    if (st.ph !== "play") {
      if (st.ph !== "goal") z.fall = [0, 0];
      if (z.t < NACH_ANSTOSS) { z.t = NACH_ANSTOSS; z.w = 0; }
      return;
    }
    const vor = z.t; z.t = Math.max(0, z.t - dt);
    const n = TICKS.findIndex(s => vor > s && z.t <= s);
    if (n >= 0) ev(st, { t: "modus", k: "kopfueber-tick", v: n + 1, x: W / 2, y: SUMME / 2 });
    if (z.t > 0) return;
    if (belegt(st)) { if ((z.w = Math.max(0, z.w) + dt) > WARTEN) neueFrist(st, z); }
    else if (z.w > SPAET) { z.t = TICKS[2]; z.w = -1; ev(st, { t: "modus", k: "kopfueber-tick", v: 3, x: W / 2, y: SUMME / 2 }); }
    else kippe(st, z);
  },
  schluss: (st, z) => z.gold > GOLDEN,
  schritt(st, z, dt) {
    const b = st.b; z.kontakt = Math.max(0, z.kontakt - dt);
    if (z.kontakt <= 0 && !b.fx && b.y - b.r < DECKE + 3 && dhypot(b.vx, b.vy) > 200) { z.kontakt = 0.25; ev(st, { t: "modus", k: "kopfueber-decke", v: 0.7, x: b.x, y: DECKE }); }
    if (st.gold && (z.gold = Math.min(130, z.gold + dt)) > GOLDEN) abpfiff(st);
  },
  // Die andere Wiese ist weich: Der Ball federt dort kaum zurück, statt steil ins Tor zu prallen
  ball(st, z, b) {
    if (b.fx || b.y - b.r >= DECKE) return;
    b.y = DECKE + b.r; b.spin = 0; b.vx *= 0.88; if (b.vy < 0) b.vy *= -0.35;
  },
  spieler(st, z, p, dt) {
    const r = pr(p);
    if (p.y - r < DECKE) { p.y = DECKE + r; if (p.vy < 0) p.vy = 0; }
    if (!z.fall[p.i]) return;
    // Wer über einem Tor hängt, gleitet beim Fallen vor die Latte (Riesentor: sie liegt höher, also schneller). Wen etwas
    // aufhält, der rutscht vom Tordach herunter: So liegt nach dem Dreh keiner dort oben
    const links = p.x < W / 2, weg = GOAL_W + 10 + r * 0.7, wand = links ? p.x : W - p.x;
    if (wand < weg && p.y < G - footH(p) - 1) { p.x += Math.min(weg - wand, (st.bigGoal[links ? 0 : 1] > 0 ? 900 : 340) * dt) * (links ? 1 : -1); return; }
    if (p.onG) { z.fall[p.i] = 0; z.land[p.i] = 0; ev(st, { t: "modus", k: "kopfueber-plumps", v: 1, x: p.x, y: p.y + r }); }
  },
};
