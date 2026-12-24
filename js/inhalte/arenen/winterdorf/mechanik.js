// Winterdorf: ein Schneemann fängt den Ball und wirft ihn zurück, Schneehaufen bremsen.
//   winterdorf-hand:   Fäustling (hoehe = Mitte, r = Größe). Winkt erst, greift dann ins Feld, fängt den Ball, hält ihn kurz und
//                      wirft ihn auf die Seite zurück, von der er kam. Berührt nur den Ball, nie einen Kopf.
//   winterdorf-haufen: Schneehaufen (w = Breite, hoch = Höhe). Bremst jeden Ball einmal, danach ist er frei; Köpfe laufen
//                      ungebremst hindurch.
// Zustand am Fäustling (o.z): takt = Beginn des Takts, fang = Zeitpunkt des Fangs (-1 keiner), hand = welche Hand (1 rechts,
//   -1 links, nur Optik), ruht = 1, solange der Ball nicht im Spiel ist, seite = wohin er wirft (-1 links, 1 rechts, 0 kein Fang).
//   Für die Zeichnung: ph = ruhe | winkt | da | haelt | weg, k = Fortschritt darin (0 bis 1); solange er hält auch die Bahn des
//   Wurfs: vx, vy = Tempo beim Loslassen, fall = Schwerkraft, die der Ball dabei spürt
// Merker am Ball: wdH = 1 in der Hand, wdT = Spielzeit, zu der der Halt bzw. danach die Sperre endet, wdD Wurfseite,
//   wdS Tempo im Schnee (0 draußen, -1 vom Schnee freigegeben). Sie stehen am Ball, weil der Bot die Bahn auf einer Kopie
//   vorausrechnet und dabei nur den Ball ändern darf; takt räumt auf, was nach einer Korrektur nicht stimmen kann.
import { FIELD_REF, G, GOAL_W, STEP, W, ballG, dhypot, ev } from "../../werkzeug.js";

// Fäustling: Zeiten in s, Wurfziel als Abstand zur Mitte (Normalgröße), Flugzeit des Wurfs, Sperre bis zum nächsten Fang,
// oben: so weit über seinem Platz ist er bis zum Anpfiff (o.y; der Anstoßpunkt ist frei). Gefangen wird immer um (o.x, o.hoehe)
const HAND = { ruhe: 2.6, winkt: 1.6, da: 4, weg: 0.5, haelt: 0.6, ziel: 300, flug: 1.05, sperre: 4, oben: 130 };
// Schneehaufen: Tempoverlust je s, Resttempo danach, sanft heraus bis zu diesem Tempo, Beschleunigung dabei
const SCHNEE = { zaeh: 5.5, rest: 190, raus: 150, acc: 420 };
const SCHWER = { light: 0.78, heavy: 1.25 };   // Schwerkraft eines leichten und schweren Balls wie WEIGHT in js/core/sim/rules.js (Test)
const OFFEN = HAND.ruhe + HAND.winkt, ZU = OFFEN + HAND.da, TAKT = ZU + HAND.weg, EPS = 1e-9, LANG = 1e4;

// nur in der Zeit „da“ fängt er
const faengt = (o, t) => !o.z.ruht && o.z.fang < 0 && t - o.z.takt >= OFFEN && t - o.z.takt < ZU;
/** Phase und Fortschritt für die Zeichnung (die Physik rechnet nur mit takt und fang) */
function phase(z, t) {
  const p = t - z.takt, q = t - z.fang, setze = (ph, k) => { z.ph = ph; z.k = Math.max(0, Math.min(1, k)); };
  if (z.fang >= 0) { if (q < HAND.haelt) setze("haelt", q / HAND.haelt); else setze("weg", (q - HAND.haelt) / HAND.weg); }
  else if (p < HAND.ruhe) setze("ruhe", p / HAND.ruhe);
  else if (p < OFFEN) setze("winkt", (p - HAND.ruhe) / HAND.winkt);
  else if (p < ZU) setze("da", (p - OFFEN) / HAND.da);
  else setze("weg", (p - ZU) / HAND.weg);
}
// Tor oder Anstoß, während er im Feld ist: er zieht sich in Ruhe zurück und fängt nichts mehr
function zurueck(z) {
  if (z.ph === "da" || z.ph === "haelt") { z.ph = "weg"; z.k = 0; } else if (z.ph === "weg" && z.k < 1) z.k = Math.min(1, z.k + STEP / HAND.weg); else { z.ph = "ruhe"; z.k = 0; }
}
const amFaeustling = (b, o, m) => dhypot(b.x - o.x, b.y - o.hoehe) < m;

// Ball sitzt in der Hand, keiner kommt dran (ghost)
function festhalten(b, o) { b.x = o.x; b.y = o.hoehe; b.vx = 0; b.vy = 0; b.spin = 0; b.ghost = 0.05; }
/** Tempo des Wurfs in hohem Bogen: landet nach HAND.flug auf der Seite (Abstand wächst mit der Feldbreite wie in layouts.js) */
function wurf(st, b, o, seite) {
  const T = HAND.flug, tx = W / 2 + seite * HAND.ziel * (W - 2 * GOAL_W - 240) / (FIELD_REF - 2 * GOAL_W - 240);
  return { vx: (tx - o.x) / T, vy: (G - b.r - o.hoehe) / T - ballG(st) * T / 2 };
}
function werfen(st, b, o) {
  Object.assign(b, wurf(st, b, o, b.wdD));
  b.wdH = 0; b.wdT = st.el + HAND.sperre;
  ev(st, { t: "obs", x: b.x, y: b.y, v: 700, k: "winterdorf-wurf" });
}
function halten(st, b) {
  const o = st.obs.find(q => q.t === "winterdorf-hand" && amFaeustling(b, q, 60));
  if (b.fx || !o) { b.wdH = 0; b.wdT = st.el + HAND.sperre; return; }   // etwas anderes hat ihn geholt (Portal, Super)
  festhalten(b, o);
  if (st.el >= b.wdT - EPS) werfen(st, b, o);
}
function fangen(st, b, o) {
  // zurück auf die Seite, von der er kam (kam er genau senkrecht: zu dem, der ihn zuletzt berührt hat)
  b.wdD = b.vx > 0 ? -1 : b.vx < 0 ? 1 : b.lt === 1 ? 1 : -1;
  b.wdH = 1; b.wdT = st.el + HAND.haelt; b.wdS = 0;
  ev(st, { t: "obs", x: b.x, y: b.y, v: dhypot(b.vx, b.vy), k: "winterdorf-hand" });
  festhalten(b, o);
}

// Haufen: bremst bis auf SCHNEE.rest und gibt den Ball dann frei. Wer ihn im Schnee trifft, schießt ihn ungebremst heraus:
// der Ball ist plötzlich schneller als eben (wdS). Liegen bleibt er nie, er rollt sanft zum Rand
function imSchnee(st, b, o, dt) {
  const u = (b.x - o.x) / (o.w / 2);
  if (u <= -1 || u >= 1 || b.y + b.r * 0.4 < G - o.hoch * (1 - u * u)) return false;   // Oberfläche: flache Kuppe
  const sp = dhypot(b.vx, b.vy);
  if (!b.wdS && sp > 260) ev(st, { t: "obs", x: b.x, y: b.y, v: sp, k: "winterdorf-haufen" });
  if (b.wdS > 0 && sp > b.wdS + 90) b.wdS = -1;
  if (b.wdS !== -1) {
    const q = Math.max(sp * (1 - SCHNEE.zaeh * dt), Math.min(sp, SCHNEE.rest));
    if (sp > 0) { b.vx *= q / sp; b.vy *= q / sp; }
    b.wdS = q <= SCHNEE.rest ? -1 : q;
  }
  if (b.y + b.r > G - 6) {
    const d = Math.sign(b.x - o.x) || Math.sign(b.vx) || (b.lt === 0 ? 1 : b.lt === 1 ? -1 : Math.floor(st.el / STEP + 0.5) % 2 ? 1 : -1);   // genau auf der Kuppe: weg von dem, der ihn zuletzt berührt hat
    if (b.vx * d < SCHNEE.raus) b.vx += d * SCHNEE.acc * dt;
  }
  return true;
}

// Merker am Ball, die es im Spiel nicht geben kann (fremde Korrektur), fallen weg
const zahl = (v, a, b) => typeof v === "number" && v >= a && v <= b;
function aufraeumen(st, b) {
  if (b.wdH !== undefined && (b.wdH !== 0 && b.wdH !== 1 || !zahl(b.wdT, 0, st.el + HAND.sperre) || b.wdD !== 1 && b.wdD !== -1 || b.wdH && b.wdT > st.el + HAND.haelt)) { b.wdH = 0; b.wdT = 0; b.wdD = 1; }
  if (b.wdS !== undefined && !zahl(b.wdS, -1, 9000)) b.wdS = 0;
}

export default {
  // Alles am Ball in einem Durchgang, auch mit Spezialschuss (der beendet einen Halt); läuft auch in der Vorausrechnung
  ball(st, _, b, dt) {
    if (b.stick || !st.obs.length) return;
    if (b.wdH) { halten(st, b); return; }
    if (b.fx) return;   // Spezialschüsse gehen durch Fäustling und Schnee
    let schnee = false;
    for (const o of st.obs) {
      if (o.t === "winterdorf-hand") {
        if (b.wdT > st.el || !faengt(o, st.el) || !amFaeustling(b, o, o.r + b.r)) continue;
        fangen(st, b, o); return;
      }
      if (o.t === "winterdorf-haufen" && imSchnee(st, b, o, dt)) schnee = true;
    }
    if (!schnee && b.wdS) b.wdS = 0;
  },
  hindernisse: {
    "winterdorf-hand": {
      grenzen: { takt: [0, LANG], fang: [-1, LANG], hand: { eins: [1, -1] }, ruht: true, seite: { eins: [-1, 0, 1] }, ph: { eins: ["ruhe", "winkt", "da", "haelt", "weg"] }, k: [0, 1], vx: [-4000, 4000], vy: [-4000, 4000], fall: [0, 4000] },
      start(st, o) { o.cy = o.hoehe; o.y = o.hoehe - HAND.oben; o.z = { takt: 0, fang: -1, hand: o.sign, ruht: 1, seite: 0, ph: "ruhe", k: 0, vx: 0, vy: 0, fall: 0 }; },
      takt(st, o) {   // ruht bis zum Anpfiff und beginnt nach jedem Anstoß neu
        const z = o.z, b = st.b;
        aufraeumen(st, b); o.y = o.hoehe - (st.ph === "play" ? 0 : HAND.oben);
        if (st.ph !== "play") { z.ruht = 1; z.fang = -1; z.seite = 0; zurueck(z); return; }
        if (z.ruht || z.takt > st.el || z.fang > st.el) { z.ruht = 0; z.fang = -1; z.seite = 0; z.takt = st.el; phase(z, st.el); return; }
        if (z.fang < 0 && b.wdH && amFaeustling(b, o, 1)) { z.fang = Math.max(0, b.wdT - HAND.haelt); z.seite = b.wdD; }
        const p = st.el - z.takt;
        if (z.fang >= 0 ? st.el - z.fang >= HAND.haelt + HAND.weg : p >= TAKT) { z.takt = st.el; z.fang = -1; z.seite = 0; z.hand = -z.hand; }
        phase(z, st.el);
        if (z.ph === "haelt") { Object.assign(z, wurf(st, b, o, z.seite)); z.fall = ballG(st) * (SCHWER[st.rules.weight] || 1); }
        if (z.fang < 0 && p >= HAND.ruhe && p - HAND.ruhe < STEP - EPS) ev(st, { t: "obs", x: o.x, y: o.hoehe, v: 500, k: "winterdorf-winkt", i: -1 });
      },
    },
    "winterdorf-haufen": {},
    // keine Bauteile, nur Namen für eigene Klänge: er winkt, er wirft
    "winterdorf-winkt": {}, "winterdorf-wurf": {},
  },
};
