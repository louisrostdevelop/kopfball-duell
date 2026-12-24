// Weck das Haus: zwölf Fensterläden mit Zielscheibe. Ein Treffer öffnet den Laden und weckt einen Kopf; sind alle wach, feiert
// das Haus, dann rückt das nächste nach. Die Uhr läuft in z. Fenster zählen zeilenweise von oben links (Bit = Nummer)
import { G, W, abpfiff, clamp, collideCircle, dhypot, ev, parke, pr, rnd } from "../../werkzeug.js";

// Mitten der Fenster, x ab Feldmitte, je Etage leicht verrückt; dieselben Orte und Zeiten in bild.js
const ORTE = [[-194, 284], [-34, 277], [130, 283], [290, 276], [-190, 401], [-30, 396], [126, 402], [286, 396], [-194, 518], [-36, 514], [130, 519], [288, 514]], RADIUS = 48;
const N = 12, ALLE = (1 << N) - 1, REIHE = 15;
const DAUER = 45, SERIE_ZEIT = 4, SERIE_MAX = 5, GOLD_ZEIT = 5;
const FEST = 2.3, UMZUG = 0.7;     // Fest samt Umzug zum nächsten Haus; die Spielzeit steht so lange
const PRALL = 0.55, FREI = 90;     // Rückprall am Laden; so weit muss der Ball weg sein, bevor ein Laden zugeht
const RUHE = 3, KLEMMT = 0.8;      // so lange bleibt der Ball an einem Ort, bis er zur Mitte hüpft: im Feld, in der Ecke am Spieler
const TAKT = 0.25;                 // Achtelnote der Musik

const ort = i => ({ x: W / 2 + ORTE[i][0], y: ORTE[i][1] });
const bit = (v, i) => (v >> i) & 1;
const zahl = v => { let n = 0; for (; v; v &= v - 1) n++; return n; };
const melde = (st, k, x, y, v = 1) => ev(st, { t: "modus", k: "weckdashaus-" + k, x, y, v });

/** Nächster goldener Laden: einer der geschlossenen, möglichst ein anderer als bisher */
function neuesGold(st, z) {
  let wahl = ALLE & ~z.offen; if (wahl & ~(1 << z.gold)) wahl &= ~(1 << z.gold);
  let n = Math.floor(rnd(st) * zahl(wahl));
  z.gold = -1; z.goldT = GOLD_ZEIT;
  for (let i = 0; i < N; i++) if (bit(wahl, i) && n-- === 0) z.gold = i;
}
/** Läden, vor denen gerade der Ball ist, bleiben noch kurz offen, damit ihn keiner einklemmt */
function schliesse(st, z) { for (let i = 0; i < N; i++) if (bit(z.zu, i)) { const o = ort(i); if (dhypot(st.b.x - o.x, st.b.y - o.y) > FREI) z.zu &= ~(1 << i); } }

function treffer(st, z, i) {
  const { x, y } = ort(i), gold = i === z.gold;
  z.ser = z.serT > 0 ? Math.min(SERIE_MAX, z.ser + z.frei) : 1; z.frei = 0; z.serT = SERIE_ZEIT;
  const p = (gold ? 300 : 100) * z.ser;
  z.punkte += p; z.plus[i] = p; z.seit[i] = 0; z.offen |= 1 << i;
  melde(st, gold ? "gold" : "auf", x, y, zahl(z.offen));
  const reihe = REIHE << (i & 12);
  if (z.offen === ALLE) { z.punkte += 1200; z.gold = -1; z.fest = FEST; melde(st, "haus", W / 2 + 48, 396, z.haus); return; }
  if ((z.offen & reihe) === reihe) { z.punkte += 200; melde(st, "etage", W / 2 - 372, y, zahl(z.offen)); }
  if (gold) neuesGold(st, z);
}
/** Fest und Umzug: Uhr und Serie stehen, der Ball läuft weiter */
function feiere(st, z, dt) {
  const vor = z.fest; z.fest = Math.max(0, z.fest - dt);
  if (vor > UMZUG && z.fest <= UMZUG) { z.haus++; z.offen = 0; z.plus.fill(0); z.seit.fill(9); melde(st, "umzug", W / 2, 396); }
  if (z.fest === 0) { z.zu = ALLE; schliesse(st, z); neuesGold(st, z); }
}
/**
 * Kommt der Ball nicht vom Fleck, hüpft er von selbst zur Mitte, durch den Spieler hindurch. Gemessen wird der Ort: in der
 * Ecke eingeklemmt hat er viel Tempo und bewegt sich doch nicht. Bis zur nächsten Berührung fliegt er vor den Läden vorbei
 */
function wecke(st, z, dt) {
  const b = st.b, p = st.p[0], ecke = Math.min(b.x, W - b.x) < 90 && dhypot(b.x - p.x, b.y - p.y) < pr(p) + b.r + 50;
  if (dhypot(b.x - z.ox, b.y - z.oy) > 34) { z.ox = b.x; z.oy = b.y; z.ruh = 0; return; }
  z.ruh = Math.min(RUHE, z.ruh + dt);
  if (z.ruh < (ecke ? KLEMMT : RUHE)) return;
  z.ruh = 0; z.selbst = 1; b.vy = -820; b.vx = b.x < W / 2 ? 300 : -300; b.y -= 6; b.ghost = 0.3;
  ev(st, { t: "pop", x: b.x, y: b.y });
}

export default {
  zustand(st) {
    st.p[0].x = 240; parke(st.p[1]); Object.assign(st.b, { x: 330, y: 300, vx: 0 });
    const z = { punkte: 0, t: DAUER, ser: 1, serT: 0, frei: 0, offen: 0, zu: 0, gold: -1, goldT: 0, fest: 0, haus: 1, ruh: 0, ox: st.b.x, oy: st.b.y, selbst: 1, saat: 1 + Math.floor(rnd(st) * 999999), takt: 0, note: 0, seit: Array(N).fill(9), plus: Array(N).fill(0) };
    neuesGold(st, z);
    return z;
  },
  grenzen: {
    punkte: [0, 1e5], t: [0, DAUER], ser: [1, SERIE_MAX], serT: [0, SERIE_ZEIT], frei: true, offen: [0, ALLE], zu: [0, ALLE], gold: [-1, N - 1], goldT: [0, GOLD_ZEIT], fest: [0, FEST],
    haus: [1, 99], ruh: [0, RUHE], ox: [-100, 3000], oy: [-400, 800], selbst: true, saat: [1, 1e6], takt: [0, 1], note: [0, 31], seit: { liste: N, von: [0, 9] }, plus: { liste: N, von: [0, 1500] },
  },
  spieler(st, z, p) {
    if (p.i) { parke(p); return; }
    p.x = clamp(p.x, pr(p) + 14, W - pr(p) - 14);   // Haare und Rand bleiben am Handy ganz im Bild
    if (z.fest > UMZUG) { p.mood = "happy"; p.moodT = 0.3; if (p.onG) { p.vy = -430; p.onG = false; } }   // jubelt mit
  },
  beruehrt(st, z, p, b, neu) { z.selbst = 0; if (neu) z.frei = 1; },
  // welche Läden der Ball trifft, merkt er sich in fxK (Bits): hier darf sich nur der Ball ändern
  ball(st, z, b) {
    if (z.fest > 0 || z.selbst) return;
    for (let i = 0; i < N; i++) if (!bit(z.offen | z.zu, i)) { const o = ort(i); if (collideCircle(b, o.x, o.y, RADIUS + b.r, 0, 0, PRALL)) { b.fxK |= 1 << i; b.spin = 0; } }
  },
  schritt(st, z, dt) {
    const b = st.b, vorher = Math.ceil(z.t);
    for (let i = 0; i < N; i++) z.seit[i] = Math.min(9, (z.seit[i] ?? 9) + dt);
    z.takt += dt; if (z.takt >= TAKT) { z.takt -= TAKT; z.note = (z.note + 1) % 32; melde(st, "takt", b.x, b.y, z.note + 32 * (z.fest > UMZUG ? 4 : zahl(z.offen) >> 2)); }
    wecke(st, z, dt);
    if (z.fest > 0) { b.fxK = 0; feiere(st, z, dt); return; }
    z.t = Math.max(0, z.t - dt);
    if (z.t <= 0) { abpfiff(st); return; }
    if (z.t <= 5 && Math.ceil(z.t) < vorher) melde(st, "tick", b.x, b.y);
    z.serT = Math.max(0, z.serT - dt); if (!z.serT) z.ser = 1;
    z.goldT = Math.max(0, z.goldT - dt); if (!z.goldT) neuesGold(st, z);
    if (z.zu) schliesse(st, z);
    const neu = b.fxK; b.fxK = 0;
    for (let i = 0; i < N && !z.fest; i++) if (bit(neu, i) && !bit(z.offen, i)) treffer(st, z, i);
  },
  // von links hinter den Ball, damit er nach oben rechts aufs Haus geht
  bot(st, z, p) { return { x: clamp(st.b.x + st.b.vx * 0.2 - 46, pr(p), W - pr(p)), spring: st.b.y < G - 160 && st.b.y > 250 && Math.abs(st.b.x - p.x) < 100 }; },
};
