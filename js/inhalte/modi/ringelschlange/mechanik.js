// Ringelschlange: Ihre Windungen sind Ringe. Köpf den Ball durch alle, dann schnappt sie ihn, schlängelt sich ins Meer und
// kommt mit einer Windung mehr wieder. Die Uhr läuft in z und steht beim Wechsel. Ringe zählen in beliebiger Reihenfolge
import { G, W, abpfiff, ballG, clamp, datan2, dcos, dhypot, dsin, ev, parke, pr } from "../../werkzeug.js";

const DAUER = 45, START = 3, MEHR = 6;                    // Sekunden; Windungen am Anfang und höchstens
const OBEN = 270, UNTEN = 342;                            // höchste und tiefste Ringmitte (am Handy ist oben nur ab y 150 zu sehen)
const ABSTAND = { 3: 222, 4: 198, 5: 176, 6: 158 }, KOPF = 142;   // von Ring zu Ring, vom letzten Ring zum Maul
const RX = 46, RY = 76;                                   // so weit um die Ringmitte zählt der Ball (längs, quer)
const STAND = 262, SPRUNG = 184;                          // Gipfel eines Kopfballs aus dem Stand und aus der Luft
const TEMPO = 360, HUEPF = 262;                           // höchstes Quertempo, Sprunghöhe vom Steg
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
/** Der Ball ist auf den Steg gefallen: der zuletzt goldene Ring wird wieder rot, höchstens einer je Kopfball */
function boden(st, z) {
  const b = st.b; b.vy = -Math.sqrt(2 * ballG(st) * HUEPF); b.vx = clamp(b.vx, -140, 140);
  if (!z.dran) return;
  z.dran = false; z.platsch = 0;
  const r = z.ringe.reduce((m, q) => (q.nr > (m ? m.nr : 0) ? q : m), null);
  if (r) { r.nr = 0; r.seit = 0; z.punkte--; }
  melde(st, "boden", b.x, G, r ? 1 : 0);
}

/** Rat für den Computer im Labor: dort stehen, wo der Ball herunterkommt, und zwar so, dass er durch einen offenen Ring fliegt */
function ziel(st, z, p) {
  const b = st.b, g = ballG(st), y = G - 153, t = (-b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * g * (y - b.y)))) / g;
  let x = b.x + b.vx * t; if (x < b.r) x = 2 * b.r - x; if (x > W - b.r) x = 2 * (W - b.r) - x;
  if (z.fest > MAUL) return { x: W / 2 };
  const auf = Math.sqrt(2 * (y - STAND) / g); let v = 0, beste = 1e9;
  for (const r of z.ringe) if (!r.nr) for (const d of [-1, 1]) {
    const q = (r.x - x) / Math.max(0.2, auf + d * Math.sqrt(2 * Math.max(0, r.y - STAND) / g)), wert = Math.abs(Math.abs(q) - 180) + (Math.abs(q) > TEMPO ? 2000 : 0);
    if (wert < beste) { beste = wert; v = q; }
  }
  return { x: clamp(x - clamp(v, -TEMPO, TEMPO) / 5, pr(p), W - pr(p)) };
}

export default {
  zustand(st) {
    const z = { punkte: 0, t: DAUER, runde: 0, d: 1, x: 0, y: 0, ringe: [], fest: MAUL, vx: 0, vy: 0, dran: false, flug: 0, takt: 0, platsch: 9, kopf: 9, puls: 0, note: 0 };
    ringel(z); st.p[0].x = W / 2 - 60; parke(st.p[1]); imMaul(st, z);
    return z;
  },
  grenzen: {
    punkte: [0, 999], t: [0, DAUER], runde: [0, 99], d: { eins: [-1, 1] }, x: [0, 3000], y: [0, 720], fest: [0, FEST], vx: [-100, 3000], vy: [-300, 720], dran: true, flug: [0, 99], takt: [0, 7], platsch: [0, 9], kopf: [0, 9], puls: [0, 1], note: [0, 31],
    ringe: { liste: MEHR, von: { x: [0, 3000], y: [0, 720], a: [-3.2, 3.2], nr: [0, 99], seit: [0, 9] } },
  },
  vorher(st) { parke(st.p[1]); },   // auch im Countdown, sonst fällt die zweite Figur ins Bild
  spieler(st, z, p) { if (p.i) parke(p); },
  // Kopfball mit fester Gipfelhöhe, damit er nie aus dem Bild steigt; wohin, sagt die Stelle am Kopf
  beruehrt(st, z, p, b, neu) {
    if (z.fest > 0 || p.i) return;
    if (neu) z.flug = 0;
    z.dran = true;
    if (b.y > p.y + 20 && b.ltk === "head") return;
    const hoch = p.onG ? STAND : SPRUNG;
    b.vy = -Math.sqrt(2 * ballG(st) * Math.max(60, b.y - hoch)); b.spin = 0;
    b.vx = clamp(5 * (b.x - p.x) + 0.3 * p.vx, -TEMPO, TEMPO);
    if (neu) { z.kopf = 0; melde(st, "kopf", b.x, b.y, p.onG ? 0 : 1); }
  },
  schritt(st, z, dt) {
    const b = st.b, vorher = Math.ceil(z.t);
    for (const r of z.ringe) r.seit = Math.min(9, r.seit + dt);
    z.platsch = Math.min(9, z.platsch + dt); z.kopf = Math.min(9, z.kopf + dt);
    z.puls += dt; if (z.puls >= TAKT) { z.puls -= TAKT; z.note = (z.note + 1) % 32; melde(st, "takt", b.x, b.y, z.note + 32 * (z.fest > 0 ? 3 : Math.min(3, golden(z)))); }
    if (z.fest > 0) { wechsle(st, z, dt); return; }
    z.t = Math.max(0, z.t - dt);
    if (z.t <= 0) { abpfiff(st); return; }
    if (z.t <= 5 && Math.ceil(z.t) < vorher) melde(st, "tick", b.x, b.y);
    schaukle(z, dt);
    const unten = b.fxP; b.fxP = 0;
    if (unten) boden(st, z); else if (z.dran) pruefe(st, z);
  },
  // Aufsetzer merkt sich der Ball selbst: hier darf nur er sich ändern. Ein Schuss dicht über dem Steg ist keiner
  ball(st, z, b) { if (b.y + b.r > G - 0.01 && b.tch > 0.03 && !(z.fest > 0)) b.fxP = 1; },
  bot: ziel,
};
