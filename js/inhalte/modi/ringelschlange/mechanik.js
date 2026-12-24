// Ringelschlange: Ihre Windungen sind Ringe. Köpf den Ball durch alle, dann schnappt sie ihn, schlängelt sich ins Meer und
// kommt mit einer Windung mehr wieder. Die Uhr läuft in z und steht beim Wechsel. Ringe zählen in beliebiger Reihenfolge
import { G, W, abpfiff, ballG, clamp, datan2, dcos, dhypot, dsin, ev, parke, pr } from "../../werkzeug.js";

const DAUER = 45, START = 3, MEHR = 6;                    // Sekunden; Windungen am Anfang und höchstens
const OBEN = 270, UNTEN = 342;                            // höchste und tiefste Ringmitte (am Handy ist oben nur ab y 150 zu sehen)
const ABSTAND = { 3: 222, 4: 198, 5: 176, 6: 158 }, KOPF = 142;   // von Ring zu Ring, vom letzten Ring zum Maul
const RX = 46, RY = 76;                                   // so weit um die Ringmitte zählt der Ball (längs, quer)
const STAND = 262, SPRUNG = 184;                          // Gipfel eines Kopfballs aus dem Stand und aus der Luft
const TEMPO = 360, HUEPF = 262, KOPFHOCH = G - 153;       // höchstes Quertempo, Sprunghöhe vom Steg, Ballhöhe beim Kopfball aus dem Stand
const HILFE = 0.25, RAND = 90;                            // so weit zieht ein Kopfball zur richtigen Seite in den nächsten Ring; so weit neben dem letzten Ring liegt der Ball abseits
const WEITER = 260, HEIM = 330;                           // Quertempo zu einem Ring, der zwei Kopfbälle braucht; höchstes, mit dem der Ball vom Steg zur Schlange zurückhüpft
const FEST = 2.2, SCHNAPP = 1.85, TAUCH = 1.15, MAUL = 0.3;       // Wechsel: Ball ins Maul, abtauchen, auftauchen, ausspucken
const TAKT = 0.21;                                        // Achtelnote der Musik
const FLUG = 1.12, WEIT = 640;                            // so lange und so weit fliegt der ausgespuckte Ball

const melde = (st, k, x, y, v = 1) => ev(st, { t: "modus", k: "ringelschlange-" + k, x, y, v });
const golden = z => z.ringe.reduce((n, r) => n + (r.nr ? 1 : 0), 0);

/** Haltungen in fester Folge: Bogen, Treppe, Welle; u läuft von 0 (Schwanz) bis 1 (Kopf) */
const HALTUNG = [
  (u, i, n) => { const q = 2 * u - 1; return OBEN + (UNTEN - OBEN) * (n > 3 ? 1 : 0.7) * q * q; },
  u => UNTEN + (OBEN - UNTEN) * u,
  (u, i) => (i % 2 ? OBEN : UNTEN - 8),
];
/** Neue Windungen für die Runde: jede zweite Runde schaut die Schlange nach links */
function ringel(z) {
  const runde = Math.floor(z.runde), n = Math.min(MEHR, START + runde), d = runde % 2 ? -1 : 1, x0 = W / 2 - d * ((n - 1) * ABSTAND[n] + 160) / 2;
  z.d = d;
  z.ringe = Array.from({ length: n }, (_, i) => ({ x: x0 + d * i * ABSTAND[n], y: HALTUNG[runde % 3](i / (n - 1), i, n), a: 0, nr: 0, seit: 9 }));
  z.x = x0 + d * ((n - 1) * ABSTAND[n] + KOPF); z.y = 392;
  lage(z);
}
/** Neigung aus den Nachbarn */
function lage(z) {
  const r = z.ringe, n = r.length;
  for (let i = 0; i < n; i++) { const a = r[Math.max(0, i - 1)], b = r[Math.min(n - 1, i + 1)]; r[i].a = datan2((b.y - a.y) * z.d, (b.x - a.x) * z.d) * 0.8; }
}
/** Ab der vierten Schlange schaukeln die Windungen langsam */
function schaukle(z, dt) {
  if (z.runde < START || z.fest > 0) return;
  const vor = z.takt; z.takt = (z.takt + dt * 1.5) % 6.283185;
  z.ringe.forEach((r, i) => { r.y += 14 * (dsin(z.takt + i * 0.9) - dsin(vor + i * 0.9)); });
  lage(z);
}

function imMaul(st, z) { const b = st.b; b.x = z.x; b.y = z.y; b.vx = b.vy = 0; b.ghost = 0.1; }
/** Wechsel zur nächsten Schlange; die Uhr steht */
function wechsle(st, z, dt) {
  const b = st.b, vor = z.fest; z.fest = Math.max(0, z.fest - dt);
  if (z.fest > SCHNAPP) {   // der Ball fliegt im Bogen ins Maul
    const k = 1 - (z.fest - SCHNAPP) / (FEST - SCHNAPP), q = k * k * (3 - 2 * k);
    b.x = z.vx + (z.x - z.vx) * q; b.y = z.vy + (z.y - z.vy) * q - 70 * q * (1 - q) * 4 * 0.5; b.vx = b.vy = 0; b.ghost = 0.1; return;
  }
  if (vor > SCHNAPP) melde(st, "schnapp", z.x, z.y);
  if (vor > SCHNAPP - 0.1 && z.fest <= SCHNAPP - 0.1) melde(st, "tauch", z.x + z.d * 90, 560);
  if (vor > TAUCH && z.fest <= TAUCH) { z.runde++; ringel(z); melde(st, "auf", z.ringe[0].x - z.d * 120, 560, z.ringe.length); }
  imMaul(st, z);
  if (z.fest > 0) return;
  // sanft zum Spieler, höchstens WEIT entfernt
  const p = st.p[0], x = clamp(p.x, z.x - WEIT, z.x + WEIT), y = p.y - pr(p) - b.r;
  b.x -= z.d * 40; b.vx = (x - b.x) / FLUG * 1.06; b.vy = (y - b.y) / FLUG - ballG(st) * FLUG / 2; b.ghost = 0; z.dran = false;
  melde(st, "spuck", b.x, b.y);
}
function pruefe(st, z) {
  const b = st.b;
  for (const r of z.ringe) {
    if (r.nr) continue;
    const dx = b.x - r.x, dy = b.y - r.y, c = dcos(r.a), s = dsin(r.a);
    if (dhypot((dx * c + dy * s) / RX, (dy * c - dx * s) / RY) > 1) continue;
    const n = golden(z) + 1; r.nr = 1 + Math.max(...z.ringe.map(q => q.nr)); r.seit = 0; z.punkte++; z.flug++;
    melde(st, "gold", r.x, r.y, n + 10 * z.flug);
    if (n === z.ringe.length) { z.fest = FEST; z.vx = b.x; z.vy = b.y; melde(st, "voll", r.x, r.y, n); return; }
  }
}
const abseits = (z, x) => z.ringe.every(r => x > r.x + RAND) || z.ringe.every(r => x < r.x - RAND);
/** Der Ball hüpft vom Steg unter den nächsten offenen Ring zurück: So liegt er nie lange still oder abseits */
function huepfe(st, z) {
  const b = st.b, g = ballG(st), n = z.ringe.reduce((m, q) => (!q.nr && (!m || Math.abs(q.x - b.x) < Math.abs(m.x - b.x)) ? q : m), null);
  b.vy = -Math.sqrt(2 * g * HUEPF); b.vx = n ? clamp((n.x - b.x) / (2 * Math.sqrt(2 * HUEPF / g)), -HEIM, HEIM) : 0;
}
/** Der Ball ist auf den Steg gefallen: der zuletzt goldene Ring wird wieder rot, höchstens einer je Kopfball */
function boden(st, z) {
  const b = st.b; huepfe(st, z);
  if (!z.dran) return;
  z.dran = false; z.platsch = 0;
  const r = z.ringe.reduce((m, q) => (q.nr > (m ? m.nr : 0) ? q : m), null);
  if (r) { r.nr = 0; r.seit = 0; z.punkte--; }
  melde(st, "boden", b.x, G, r ? 1 : 0);
}

/** Quertempo, mit dem ein Kopfball von (x, y) mit Gipfel hoch durch den Ring fliegt: im Steigen oder im Fallen, je nachdem, was näher an wunsch liegt */
function tempo(st, x, y, hoch, r, wunsch = 180) {
  const g = ballG(st), auf = Math.sqrt(2 * Math.max(0, y - hoch) / g), ab = Math.sqrt(2 * Math.max(0, r.y - hoch) / g);
  const [a, b] = [(r.x - x) / Math.max(0.2, auf - ab), (r.x - x) / (auf + ab)];
  const w = Math.abs(wunsch); return Math.abs(Math.abs(a) - w) < Math.abs(Math.abs(b) - w) ? a : b;
}
/** Ein Ring, der in einem Flug nicht zu schaffen ist: gemütlich in seine Richtung, damit der Spieler hinterherkommt */
const zug = v => (Math.abs(v) > TEMPO ? Math.sign(v) * WEITER : v);
/** Fliegt der Ball auf seiner jetzigen Bahn ohnehin durch diesen Ring? */
function trifft(st, r) {
  const b = st.b, g = ballG(st), q = b.vy * b.vy + 2 * g * (r.y - b.y); if (q < 0) return false;
  return [-1, 1].some(d => { const t = (-b.vy + d * Math.sqrt(q)) / g; return t > 0 && Math.abs(b.x + b.vx * t - r.x) < RX * 0.8; });
}
/**
 * Wo der Ball auf Kopfhöhe herunterkommt (land) und welcher offene Ring von dort am besten zu
 * treffen ist (naechst, -1: keiner), mit welchem Quertempo (wurf) und wo man dafür steht (steh).
 * bild.js zeichnet daraus den Weg
 */
function peile(st, z) {
  const b = st.b, p = st.p[0], g = ballG(st), innen = (x, r) => (x < r ? 2 * r - x : x > W - r ? 2 * (W - r) - x : x);
  const wo = y => innen(b.x + b.vx * (-b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * g * (y - b.y)))) / g, b.r);
  z.land = z.fest > 0 ? p.x : clamp(wo(KOPFHOCH), 0, W); z.naechst = -1; z.wurf = 0; let beste = 1e9;
  z.ringe.forEach((r, i) => {
    if (r.nr || (z.dran && !(z.fest > 0) && trifft(st, r))) return;
    const v = tempo(st, z.land, KOPFHOCH, STAND, r), q = Math.abs(v), wert = Math.abs(q - 180) + (q > TEMPO ? 2000 + q : 0);
    if (wert < beste) { beste = wert; z.naechst = i; z.wurf = zug(v); }
  });
  // seitlich am Kopf trifft der Ball tiefer, also später: bis dahin ist er weitergeflogen
  const q = z.wurf / 5, k = pr(p) + b.r;
  z.steh = clamp((z.fest > 0 ? p.x : wo(G - pr(p) - Math.sqrt(Math.max(0, k * k - q * q)))) - q, pr(p), W - pr(p));
}
/** Rat für den Computer im Labor: dort stehen, wo der Ball herunterkommt, und zwar so, dass er durch einen offenen Ring fliegt */
function ziel(st, z) {
  return { x: z.fest > MAUL ? W / 2 : z.steh };
}

export default {
  zustand(st) {
    const z = { punkte: 0, t: DAUER, runde: 0, d: 1, x: 0, y: 0, ringe: [], fest: MAUL, vx: 0, vy: 0, dran: false, flug: 0, takt: 0, platsch: 9, kopf: 9, puls: 0, note: 0, land: 0, steh: 0, naechst: -1, wurf: 0 };
    ringel(z); st.p[0].x = W / 2 - 60; parke(st.p[1]); imMaul(st, z);
    return z;
  },
  grenzen: {
    punkte: [0, 999], t: [0, DAUER], runde: [0, 99], d: { eins: [-1, 1] }, x: [0, 3000], y: [0, 720], fest: [0, FEST], vx: [-100, 3000], vy: [-300, 720], dran: true, flug: [0, 99], takt: [0, 7], platsch: [0, 9], kopf: [0, 9], puls: [0, 1], note: [0, 31], land: [0, 3000], steh: [0, 3000], naechst: [-1, MEHR - 1], wurf: [-TEMPO, TEMPO],
    ringe: { liste: MEHR, von: { x: [0, 3000], y: [0, 720], a: [-3.2, 3.2], nr: [0, 99], seit: [0, 9] } },
  },
  vorher(st) { parke(st.p[1]); },   // auch im Countdown, sonst fällt die zweite Figur ins Bild
  spieler(st, z, p) { if (p.i) parke(p); },
  // Kopfball mit fester Gipfelhöhe, damit er nie aus dem Bild steigt; wohin, sagt die Stelle am Kopf
  beruehrt(st, z, p, b, neu) {
    if (z.fest > 0 || p.i) return;
    if (neu) z.flug = 0;
    z.dran = true;
    if (b.y > p.y + 20 && b.ltk === "head") {
      if (abseits(z, b.x)) { huepfe(st, z); b.ghost = 0.3; }   // sonst schöbe man ihn in die Ecke und klemmte ihn dort ein
      return;
    }
    const hoch = p.onG ? STAND : SPRUNG;
    b.vy = -Math.sqrt(2 * ballG(st) * Math.max(60, b.y - hoch)); b.spin = 0;
    b.vx = clamp(5 * (b.x - p.x) + 0.3 * p.vx, -TEMPO, TEMPO);
    // Von abseits geht es immer zurück zur Schlange; wer daneben, aber zur richtigen Seite köpft, wird etwas in den nächsten Ring gezogen
    const r = z.ringe[z.naechst], v = r ? tempo(st, b.x, b.y, hoch, r, b.vx) : b.vx;
    if (r && abseits(z, b.x)) b.vx = clamp(v, -HEIM, HEIM);
    else if (r && v * b.vx > 0 && !z.ringe.some(q => !q.nr && trifft(st, q))) b.vx += (zug(v) - b.vx) * HILFE;
    if (neu) { z.kopf = 0; melde(st, "kopf", b.x, b.y, p.onG ? 0 : 1); }
  },
  schritt(st, z, dt) {
    const b = st.b, vorher = Math.ceil(z.t);
    for (const r of z.ringe) r.seit = Math.min(9, r.seit + dt);
    z.platsch = Math.min(9, z.platsch + dt); z.kopf = Math.min(9, z.kopf + dt);
    z.puls += dt; if (z.puls >= TAKT) { z.puls -= TAKT; z.note = (z.note + 1) % 32; melde(st, "takt", b.x, b.y, z.note + 32 * (z.fest > 0 ? 3 : Math.min(3, golden(z)))); }
    if (z.fest > 0) { wechsle(st, z, dt); peile(st, z); return; }
    z.t = Math.max(0, z.t - dt);
    if (z.t <= 0) { abpfiff(st); return; }
    if (z.t <= 5 && Math.ceil(z.t) < vorher) melde(st, "tick", b.x, b.y);
    schaukle(z, dt);
    const unten = b.fxP; b.fxP = 0;
    if (unten) boden(st, z); else if (z.dran) pruefe(st, z);
    peile(st, z);
  },
  // Aufsetzer merkt sich der Ball selbst: hier darf nur er sich ändern. Ein Schuss dicht über dem Steg ist keiner
  ball(st, z, b) { if (b.y + b.r > G - 0.01 && b.tch > 0.03 && !(z.fest > 0)) b.fxP = 1; },
  bot: ziel,
};
