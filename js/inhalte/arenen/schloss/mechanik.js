// Die Geister wohnen in den Bildern. Alle 7,5 s steigt einer aus dem Rahmen (die Zwillinge und die Kleinen zu zweit), wartet
// in seinem Fangkreis und trägt den Ball auf fester Bahn und in fester Zeit ein Stück; höchstens einmal je Auftritt.
// Wer den getragenen Ball trifft, klatscht ihn dem Geist ab. Supers fliegen durch, Spieler berührt kein Geist.
import { W, dhypot, ev } from "../../werkzeug.js";

// Takt in s ab dem Anpfiff: bis warn ruhig (die drei Kerzen gehen an), dann rappelt das Bild, ab da greift er zu, ab heim nicht mehr
const TAKT = 7.5, WARN = 3.2, DA = 4.6, HEIM = 7;
const FRISCH = 0.06, LOS = 0.02, FEST = 0.15;   // Zeit seit der Berührung: darunter kein Griff, darunter abgeklatscht; so lange hält der Griff auf jeden Fall
const LAHM = 40, HIEB = 120, RUCK = 1;          // langsamer: Richtung nach dem letzten Berührer; so viel Tempo ändert ein Treffer (Vorausrechnung, Spiel)
const VORLAUF = 0.28;                            // so lange braucht der Computer für den Sprung zum getragenen Ball
const ART = { "schloss-graf": 0, "schloss-post": 1, "schloss-lift": 2 }, geist = o => !!o && o.t in ART;

/** Tragebahn von o zum Anteil k (0 bis 1): Ort und Tempo; x, y = Ort des Griffs, dir = Richtung. Gleich in bild.js (Test) */
function bahn(o, k, dir, x = o.cx, y = o.cy) {
  const e = k * k * (3 - 2 * k), de = 6 * k * (1 - k) / o.dur, u = Math.min(1, k / 0.35), a = 1 - u * u * (3 - 2 * u), da = u < 1 ? -6 * u * (1 - u) / (0.35 * o.dur) : 0;
  const lift = o.t === "schloss-lift", s = lift ? 0 : dir * (o.weit || Math.abs(2 * o.cx - W)), h = lift ? e : 4 * e * (1 - e), dh = lift ? 1 : 4 * (1 - 2 * e);
  return { x: o.cx + (x - o.cx) * a + s * e, y: o.cy + (y - o.cy) * a - o.hub * h, vx: (x - o.cx) * da + s * de, vy: (y - o.cy) * da - o.hub * dh * de };
}
const nummer = (z, el) => Math.floor((el - z.seit) / TAKT);
/** Bahn des laufenden Griffs g zur Zeit el; g: { wer, ab, x, y, dir } */
const lage = (st, g, el) => { const o = st.obs[g.wer]; return bahn(o, Math.min(1, Math.max(0, (el - g.ab) / o.dur)), g.dir, g.x, g.y); };
/** Trägt gerade einer? Zeigt wer auf keinen Geist dieses Layouts, gilt der Griff nicht */
const traegt = (st, z) => z.wer >= 0 && z.los < 0 && geist(st.obs[z.wer]);
/** Welcher Geist greift jetzt zu (Nummer unter den Hindernissen, sonst -1)? nr: letzter Auftritt mit Griff */
function griff(st, b, seit, nr, el) {
  const n = Math.floor((el - seit) / TAKT), p = el - seit - n * TAKT;   // (die Vorausrechnung ruft das sehr oft auf: Billiges zuerst)
  if (p < DA || p >= HEIM || nr === n || seit < 0 || b.fx || b.stick) return -1;
  for (let i = 0; i < st.obs.length; i++) { const o = st.obs[i], dx = b.x - o.cx, dy = b.y - o.cy, m = o.r + b.r; if (dx < m && dx > -m && dx * dx + dy * dy <= m * m && geist(o)) return i; }
  return -1;
}
/** Wohin geht es? Graf: in Flugrichtung, bei lahmem Ball in Angriffsrichtung des letzten Berührers; die anderen: zur Mitte */
const richtung = (o, b) => (o.t !== "schloss-graf" ? -o.sign : Math.abs(b.vx) > LAHM ? Math.sign(b.vx) : b.lt === 0 ? 1 : b.lt === 1 ? -1 : 0);
const wurf = (b, o, dir) => { b.vx = dir * o.wurfX; b.vy = o.wurfY; };

const teil = { takt(st) {   // läuft auch im Torjubel: Feierabend, wer trägt, lässt los
  const z = st.ix.arena; if (st.ph === "play" || z.seit < 0 || z.aus >= 0) return;
  z.aus = st.el; if (z.wer >= 0 && z.los < 0) z.los = st.el;
} };

export default {
  // seit: Beginn des Takts (-1: noch kein Anpfiff) · wer, nr, ab, x, y, dir: letzter Griff (welcher Geist, in welchem Auftritt,
  // wann, wo, Richtung) · los: losgelassen um (-1: trägt noch) · klatsch: abgeklatscht · aus: Tor gefallen um (-1: Spiel läuft)
  zustand: () => ({ seit: -1, wer: -1, nr: -1, ab: 0, x: 0, y: 0, dir: 0, los: -1, klatsch: 0, aus: -1 }),
  grenzen: { seit: [-1, 9999], wer: [-1, 3], nr: [-1, 1500], ab: [0, 9999], x: [-60, 5000], y: [-600, 700], dir: [-1, 1], los: [-1, 9999], klatsch: true, aus: [-1, 9999] },
  schritt(st, z, dt) {
    const b = st.b, el = st.el; if (!st.obs.some(geist)) return;
    if (z.seit < 0) { z.seit = el - dt; return; }
    const n = nummer(z, el), jetzt = el - z.seit - n * TAKT;
    if (jetzt >= WARN && jetzt - dt < WARN) for (const o of st.obs) if (geist(o)) ev(st, { t: "obs", x: o.cx, y: o.cy, v: 900, k: "schloss-bild" });   // das Bild rappelt
    if (z.wer !== -1 && !geist(st.obs[z.wer])) z.wer = -1;
    if (traegt(st, z)) {
      const o = st.obs[z.wer], q = lage(st, z, el - dt), t = el - z.ab;
      // Kopf, Schuh, Super, Magnetschuh oder Portal am Ball: der Geist lässt los, der Treffer zählt wie sonst
      const weg = b.fx || b.stick || (t >= FEST && b.tch < LOS) || dhypot(b.vx - q.vx, b.vy - q.vy) > RUCK || dhypot(b.x - q.x, b.y - q.y) > RUCK;
      if (weg) { z.los = el; z.klatsch = 1; }
      else if (t >= o.dur) { z.los = el; z.klatsch = 0; wurf(b, o, z.dir); }
      return;
    }
    if (b.tch < FRISCH) return;
    const i = griff(st, b, z.seit, z.nr, el); if (i < 0) return;
    Object.assign(z, { wer: i, nr: n, ab: el, x: b.x, y: b.y, dir: richtung(st.obs[i], b), los: -1, klatsch: 0 });
    const q = lage(st, z, el); b.vx = q.vx; b.vy = q.vy; b.spin = 0;
    ev(st, { t: "obs", x: b.x, y: b.y, v: 900, k: st.obs[i].t });
  },
  ball(st, z, b) {
    if (z.seit < 0 || z.aus >= 0 || !st.obs.length || b.fx || b.stick) return;
    const el = st.el;
    if (st.b === b) {   // im Spiel: der Ball sitzt auf der Bahn, außer jemand hat ihn eben getroffen
      if (!traegt(st, z) || (el - z.ab >= FEST && b.tch < LOS)) return;
      const q = lage(st, z, el); b.x = q.x; b.y = q.y; b.vx = q.vx; b.vy = q.vy; return;
    }
    // Vorausrechnung des Bots: b ist eine Kopie und merkt sich den Griff selbst (spuk), so sieht er auch den nächsten kommen
    const g = b.spuk || (traegt(st, z) ? z : null);
    if (g && !g.frei) {
      const o = st.obs[g.wer], q = lage(st, g, el);
      if (el - g.ab >= FEST && dhypot(b.vx - q.vx, b.vy - q.vy) > HIEB) { b.spuk = { frei: true, nr: g.nr }; return; }   // getroffen
      b.x = q.x; b.y = q.y; b.vx = q.vx; b.vy = q.vy;
      if (el - g.ab >= o.dur) { b.spuk = { frei: true, nr: g.nr }; wurf(b, o, g.dir); }
      return;
    }
    const i = griff(st, b, z.seit, g ? g.nr : z.nr, el); if (i < 0) return;
    b.spuk = { wer: i, nr: nummer(z, el), ab: el, x: b.x, y: b.y, dir: richtung(st.obs[i], b) };
    const q = lage(st, b.spuk, el); b.vx = q.vx; b.vy = q.vy;
  },
  bot(st, z, p) {   // trägt ein Geist den Ball auf das eigene Tor zu und kommt er gleich über den Kopf, springt der Computer und klatscht ihn ab
    if (!traegt(st, z) || z.aus >= 0 || st.b.stick) return null;
    const el = st.el, o = st.obs[z.wer]; if (o.t === "schloss-lift" || z.dir * p.dir > 0 || z.ab + o.dur - el < VORLAUF) return null;
    const q = lage(st, z, el + VORLAUF), weit = (q.x - p.x) * p.dir; return weit > 0 && weit < 70 ? { spring: true } : null;
  },
  hindernisse: { "schloss-graf": teil, "schloss-post": teil, "schloss-lift": teil, "schloss-bild": {} },   // schloss-bild ist nur der Name für den Klang der Vorwarnung
};
