// Spielablauf: Echtzeit-Fortschritt, Schritt, Phasen
import { moveObstacles } from "../../content/layouts.js";
import { STEP, arenaById } from "../../content/config.js";
import { ballPhysics, unjam } from "./ball.js";
import { addMeter, ev } from "./base.js";
import { shoeLeg, shoePush } from "./shoe.js";
import { brainInput } from "../bot/brain.js";
import { eigenEingabe, eigenSchluss, eigenSchritt, eigenVorher } from "./eigen.js";
import { GOAL_S } from "./goal.js";
import { obsTick } from "./obstacles.js";
import { glide, movePlayer, playerVsPlayer, tickCosmetics } from "./player.js";
import { fieldTimers, magnetStep, powerups } from "./powerups.js";
import { kickoff } from "./state.js";
import { handleSuper } from "./supers.js";
import { slideTrip, slideTripHit } from "./tricks.js";
import { dhypot } from "../../content/dmath.js";

// Kurze Drücke merken (st.latch: Bits je Spieler), bis ein Physikschritt sie gesehen hat: im Hit-Stop rechnet keiner und in
// der Zeitlupe nicht jeder Takt. Liegt im Zustand, damit online beide Seiten dasselbe rechnen
const TAPS = { j: 1, d: 2, k: 4, s: 8 };
export const LATCH_MAX = 15;
function latch(st, inp) { for (let i = 0; i < 2; i++) for (const a in TAPS) if (inp[i] && inp[i][a]) st.latch[i] |= TAPS[a]; }
/** Eingaben für den ersten Schritt danach: gedrückt oder gemerkt; der Merker ist damit verbraucht */
function unlatch(st, inp) {
  const use = inp.map((c, i) => { const o = { ...c }; for (const a in TAPS) if (st.latch[i] & TAPS[a]) o[a] = true; return o; });
  st.latch = [0, 0];
  return use;
}

const SLOW = 0.28;   // Tempo in der Zeitlupe
/**
 * Echtzeit-Fortschritt inkl. Hit-Stop und Zeitlupe; onStep läuft nach jedem Physikschritt. Beginnt oder endet beides
 * mitten im Bild, zählt der Rest des Bildes schon anders: so dauert es bei jeder Bildrate gleich lang.
 */
export function advance(st, dt, inp, acc, onStep) {
  latch(st, inp);
  let n = 0;
  while (dt > 0) {
    if (st.hs > 0) { const u = Math.min(st.hs, dt); st.hs -= u; dt -= u; continue; }
    const slow = st.slow > 0, k = slow ? SLOW : 1, need = Math.max(0, (STEP - acc) / k);
    // bis zum nächsten Schritt, zum Ende der Zeitlupe oder zum Ende des Bildes
    const u = Math.min(need, dt, slow ? st.slow : dt);
    if (slow) st.slow -= u;
    dt -= u;
    if (u < need) { acc += u * k; continue; }
    if (n === 12) return 0;   // langer Hänger: nicht endlos nachrechnen
    acc = 0;
    step(st, STEP, n === 0 ? unlatch(st, inp) : inp); n++;
    if (onStep) onStep(st);
  }
  return acc;
}

/**
 * Ein fester Takt (1/60 s) für Online-Spiele mit Rollback: dieselben Eingaben ergeben auf jedem Gerät exakt denselben
 * Zustand. Wie advance(), aber ohne echte Zeit: Hit-Stop und Zeitlupe zählen in Takten, der Schritt-Rest liegt als
 * ganze Zahl im Zustand (st.tq, in 1/100 Schritten), damit sich keine Rundung aufsummiert.
 * inp: Eingaben beider Spieler für diesen Takt (kurze Drücke sammelt der Aufrufer bis zum Takt; rechnet der Takt keinen
 * Schritt, merkt st.latch sie).
 */
export const TICK = 1 / 60;
const TICK_Q = Math.round(TICK / STEP * 100), SLOW_Q = Math.round(TICK / STEP * 100 * SLOW);   // 200 bzw. 56 Hundertstel-Schritte
export function tick(st, inp) {
  latch(st, inp);
  if (st.hs > 0) { st.hs -= TICK; return; }
  let q = TICK_Q;
  if (st.slow > 0) { st.slow -= TICK; q = SLOW_Q; }
  st.tq = (st.tq || 0) + q;
  for (let n = 0; st.tq >= 100; n++) {
    step(st, STEP, n === 0 ? unlatch(st, inp) : inp); st.tq -= 100;
    if (st.hs > 0) { st.tq = 0; break; }
  }
}

export function step(st, dt, inp) {
  eigenVorher(st, dt);
  const P = st.p, was = P.map(p => [p.x, p.y, p.vx, p.vy]);
  play(st, dt, inp);
  if (st.p === P) P.forEach((p, i) => glide(p, was[i], dt));   // (nach dem Anstoß stehen neue Spieler am Startplatz)
}

function play(st, dt, inp) {
  // Neuer Bot: rechnet seine Eingabe selbst im Schritt (deterministisch, auch online im Rollback)
  if (st.bot) inp = st.p.map((p, i) => (st.bot[i] ? brainInput(st, st.bot[i], dt) : inp[i]));
  inp = eigenEingabe(st, inp);
  st.el += dt;
  if (st.obs && st.obs.length) { moveObstacles(st.obs, st.el, dt); obsTick(st); }
  if (st.ph === "end") { tickCosmetics(st, dt); return; }
  if (st.ph === "cd" || st.ph === "ko") {
    st.pt -= dt; tickCosmetics(st, dt);
    st.p.forEach((p, i) => { movePlayer(st, p, inp[i] || {}, dt, true); shoeLeg(st, p, {}, dt); });   // Bein geht in Ruhe
    if (st.pt <= 0) { st.ph = "play"; ev(st, { t: "go" }); }
    return;
  }
  if (st.ph === "goal") {
    st.pt -= dt; tickCosmetics(st, dt);
    // Ball und Spieler dürfen nachlaufen
    st.p.forEach(p => { movePlayer(st, p, {}, dt, false); shoeLeg(st, p, {}, dt); });
    ballPhysics(st, dt, true);
    if (st.pt <= 0) {
      const won = st.rules.win && Math.max(st.s[0], st.s[1]) >= st.rules.win;
      if (st.gold || won || eigenSchluss(st) || (!st.rules.win && st.t <= 0 && st.s[0] !== st.s[1])) { st.ph = "end"; ev(st, { t: "end" }); return; }
      kickoff(st); st.ph = "ko"; st.pt = 1.0; ev(st, { t: "ko" });
    }
    return;
  }
  // play
  if (!st.gold && !st.rules.win && !st.train) {
    const before = st.t; st.t -= dt;
    if (before > 10 && st.t <= 10) ev(st, { t: "ten" });
    if (st.t <= 0) {
      st.t = 0;
      if (st.s[0] === st.s[1] && st.golden) { st.gold = true; kickoff(st); st.ph = "cd"; st.pt = 2.2; ev(st, { t: "golden" }); return; }
      st.ph = "end"; ev(st, { t: "end" }); return;
    }
  }
  tickCosmetics(st, dt);
  const sfast = st.mod === "superfast" ? 2 : 1;
  st.p.forEach((p, i) => {
    const c = inp[i] || {};
    addMeter(st, p, 1.1 * dt * sfast);
    movePlayer(st, p, c, dt, false);
    shoeLeg(st, p, c, dt);
    handleSuper(st, p, c);
    magnetStep(st, p, c, dt);   // Magnetschuh: Ball auf der Schuhspitze, loslassen = Schuss
  });
  eigenSchritt(st, dt);
  playerVsPlayer(st);
  st.p.forEach(p => shoePush(st, p));
  const trips = st.p.map(p => slideTripHit(st, p)); // erst beide prüfen, dann anwenden: keiner gewinnt nur wegen der Reihenfolge
  st.p.forEach((p, i) => { if (trips[i]) slideTrip(st, p); });
  if (!arenaById(st.arena).ohneBall) moveBall(st, dt);
  powerups(st, dt);
  ["wall", "bigGoal"].forEach(k => { st[k][0] = Math.max(0, st[k][0] - dt); st[k][1] = Math.max(0, st[k][1] - dt); });
  if (st.wind.t > 0) st.wind.t = Math.max(0, st.wind.t - dt);
  fieldTimers(st, dt);
}

function moveBall(st, dt) {
  const bsp = dhypot(st.b.vx, st.b.vy), sub = Math.max(1, Math.min(4, Math.ceil(bsp * dt / (st.b.r * 0.5))));
  for (let k = 0; k < sub; k++) ballPhysics(st, dt / sub, false);
  if (st.b.pw > 0) st.b.pw -= dt;
  unjam(st, dt);
}

/** Torjubel überspringen. jubel (daten.js der Bühne): so viele Sekunden dauert er mindestens */
export const canSkip = st => st.ph === "goal" && st.pt > 0.3 && st.pt <= GOAL_S - (arenaById(st.arena).jubel || 0);
export function skipCelebration(st) { if (canSkip(st)) st.pt = 0.3; }

export const REPLAY_START = 2.75, REPLAY_END = 0.35; // pt-Fenster, in dem die Wiederholung läuft
