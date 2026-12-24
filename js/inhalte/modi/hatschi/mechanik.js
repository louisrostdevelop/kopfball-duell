// Drache mit Schnupfen: Jedes HA ist eine Atemwolke, oben oder unten. Beim HATSCHI werden die Wolken der Reihe nach zu
// Bällen aufs Burgtor. Gehaltene Bälle fliegen zurück auf seine Nase; ein Volltreffer
// (der Schuh trifft, einmal je Schwung) zählt doppelt, je zehn in Folge geben Zusatzpunkte. Wer lange nichts durchlässt, bringt ihn
// schneller zum Niesen. Jedes Gegentor kostet Zeit: Wer nur dasteht, ist bald fertig, wer mitspielt, spielt länger
import { abpfiff, BR, clamp, ev, parke, rnd, touchesBall, touchesShoe } from "../../werkzeug.js";

const DAUER = 45, GROSS = 5, STRAFE = 4;           // Sekunden Spielzeit; so viele vor Schluss kommt der Riesennieser; so viele kostet ein Gegentor
const WOLKE = [540, 330], ZIEL = [614, 466], TOR = 112;   // unten, oben: Höhe der Wolke, Höhe des Balls an der Torlinie
const ZEHN = 10, ZUSATZ = 5;                        // je ZEHN gehaltene Bälle in Folge gibt es ZUSATZ Punkte: lesen lohnt sich mehr als hämmern
const RUHE = 0.42;                                  // Sekunden zwischen zwei Schüssen, damit der zweite ein Volltreffer sein kann
const LINKS = 130, RECHTS = 300;                   // so weit darf der Torwart laufen
const NASE = [880, 330];
const mix = (a, b, k) => a + (b - a) * k;
/** 0 am Anfang, 1 am Ende; eine lange Serie macht den Drachen noch hibbeliger */
const tempo = z => clamp(z.t / DAUER * 0.8 + Math.min(z.serie, 30) / 30 * 0.5, 0, 1.3);
/** Ball an seine Lage bringen: x gleichmäßig, y läuft früh auf die Höhe am Tor ein. So reicht überall derselbe kurze Sprung */
const BOGEN = [16, 0, 40];
function setze(b) {
  const q = 1 - b.u, h = q * q * q, x = mix(b.x0, TOR, b.u), y = mix(b.y0, ZIEL[b.hoch], 1 - h) - 9.5 * BOGEN[b.art] * b.u * h;
  b.dx = x - b.x; b.dy = y - b.y; b.x = x; b.y = y;
}
const klang = (st, k, v, x, y) => ev(st, { t: "modus", k: "hatschi-" + k, v, x, y });

function phase(z, ph, pd) { z.ph = ph; z.pt = 0; z.pd = pd; }
/**
 * Neue Welle: wie viele HA, Fehlalarm oder Riesennieser? Zwei Wellen bilden ein Paar aus vier Bällen (1+3, 2+2, 3+1), und es
 * gibt immer zwei Fehlalarme. So sind alle Spiele etwa gleich lang und Rekorde vergleichbar
 */
function welle(st, z) {
  z.w++; z.gross = z.rest <= GROSS ? 1 : 0; z.alarm = !z.gross && z.fa < 2 && z.t >= z.falle ? 1 : 0;
  if (z.gross) z.n = 5;
  else if (z.alarm) { z.n = 2; z.falle = z.t + 6 + rnd(st) * 4; }
  else if (z.w < 4) z.n = z.w < 3 ? 1 : 2;
  else { const n = z.paar || 1 + Math.floor(rnd(st) * 3); z.paar = z.paar ? 0 : 4 - n; z.n = n + (z.t > 30 ? 1 : 0); }
  z.k = 0; ha(st, z);
}
/** Wolken stehen zwischen Burg und Nase: gleiche Höhe mit Luft dazwischen, verschiedene Höhen dürfen enger stehen */
const START = [0, 640, 575, 510, 478, 478], platz = (n, gleich) => (n > 3 ? (gleich ? 96 : 46) : gleich ? 128 : 78);
function ha(st, z) {
  const i = z.k++, l = z.baelle.length, vor = i ? z.baelle[l - 1] : null, davor = vor ? vor.hoch : z.hoch;
  // die ersten beiden Wellen zeigen je eine Höhe, danach kommen etwas mehr hohe als tiefe (Dastehen hält nur die tiefen), nie dreimal gleich
  const dritter = i > 1 && davor === z.baelle[l - 2]?.hoch, wechsel = rnd(st) < (davor ? 0.5 : 0.75) || dritter;
  const hoch = z.w === 1 ? 0 : z.w === 2 ? 1 : wechsel ? 1 - davor : davor, x = vor ? vor.x0 + platz(z.n, hoch === davor) : START[z.n], y = WOLKE[hoch];
  z.hoch = hoch;
  z.baelle.push({ hoch, art: rnd(st) < 0.5 ? 0 : hoch ? 2 : 1, x0: x, y0: y, x, y, dx: 0, dy: 0, u: 0, d: 1, w: 9, ph: 0, voll: 0 });
  phase(z, 1, mix(0.54, 0.33, tempo(z))); klang(st, "ha", i + 1, x, y);
}
/** Abschuss so staffeln, dass zwischen zwei Ankünften genug Zeit bleibt; nach einem hohen Ball muss man erst landen */
function niesen(st, z) {
  const s = tempo(z), flug = mix(1.3, 0.92, s), abstand = mix(0.78, 0.5, s); let an = 0, letzter = 0;
  z.baelle.filter(b => b.ph === 0).forEach((b, i, l) => {
    b.d = flug * (b.art === 1 ? 0.85 : b.art === 2 ? 1.12 : 1);
    an = i ? an + (l[i - 1].hoch ? Math.max(0.62, abstand) : abstand) : 0.12 + b.d;
    b.w = an - b.d; letzter = b.w;
  });
  phase(z, 2, letzter); klang(st, z.gross ? "gross" : "niesen", 1, NASE[0], NASE[1]);
}

export default {
  // ph: 0 Pause, 1 HA, 2 Niesen, 3 Fehlalarm, 4 Ende; pt Zeit darin, pd ihre Dauer. baelle: ph 0 Wolke, 1 fliegt, 2 zurück
  // zum Drachen, 3 im Netz. schuss, nase, netz, halt: Sekunden seit dem letzten Abschuss, Nasentreffer, Gegentor, Halten
  zustand(st) {
    parke(st.p[1]); Object.assign(st.p[0], { x: 230 });
    return { t: 0, rest: DAUER, falle: 20 + rnd(st) * 5, paar: 0, ph: 0, pt: 0, pd: 0.9, n: 0, k: 0, w: 0, hoch: 0, fa: 0, alarm: 0, gross: 0, punkte: 0, serie: 0, lob: 0, lobT: 9, bein: 9, schwingt: 0, gezielt: 0, miss: 0, schuss: 9, nase: 9, netz: 9, ny: 540, halt: 9, hx: 0, hy: 0, voll: 0, baelle: [] };
  },
  grenzen: {
    t: [0, 60], rest: [0, DAUER], falle: [0, 60], paar: { eins: [0, 1, 2, 3] }, ph: [0, 4], pt: [0, 9], pd: [0, 9], n: { eins: [0, 1, 2, 3, 4, 5] }, k: { eins: [0, 1, 2, 3, 4, 5] }, w: [0, 60], hoch: { eins: [0, 1] }, fa: [0, 2], alarm: true, gross: true, punkte: [0, 300], serie: [0, 200], lob: [0, 200], lobT: [0, 9], bein: [0, 9], schwingt: true, gezielt: true, miss: [0, 200],
    schuss: [0, 9], nase: [0, 9], netz: [0, 9], ny: [0, 800], halt: [0, 9], hx: [-200, 1400], hy: [-400, 800], voll: true,
    baelle: { liste: 20, von: { hoch: { eins: [0, 1] }, art: { eins: [0, 1, 2] }, x0: [-200, 1400], y0: [-400, 800], x: [-200, 1400], y: [-400, 800], dx: [-1600, 1600], dy: [-1200, 1200], u: [0, 2], d: [0.1, 2], w: [-1, 9], ph: [0, 3], voll: true } },
  },
  spieler(st, z, p) { if (!p.i) { const x = clamp(p.x, LINKS, RECHTS); if (x !== p.x) { p.x = x; p.vx = 0; } } },
  schritt(st, z, dt) {
    const p = st.p[0];
    for (const k of ["schuss", "nase", "netz", "halt", "lobT", "bein"]) z[k] = Math.min(9, z[k] + dt);
    if (z.ph !== 4) z.t = Math.min(60, z.t + dt);
    z.rest = z.ph === 4 ? 0 : Math.max(0, z.rest - dt);
    z.pt = Math.min(9, z.pt + dt);
    // Schwung beginnt: Wer auf der Taste hämmert, trifft den Ball nicht mehr voll
    const schwingt = p.lgS === 1 ? 1 : 0; if (schwingt && !z.schwingt) { z.gezielt = z.bein > RUHE ? 1 : 0; z.bein = 0; } z.schwingt = schwingt;
    for (const b of z.baelle) {
      if (b.ph === 0) {
        if (z.ph !== 2 || z.pt < b.w) continue;
        b.ph = 1; z.schuss = 0; klang(st, "schuss", b.hoch, b.x0, b.y0); continue;
      }
      b.u += dt / b.d;
      if (b.ph === 1) {
        setze(b); const q = { x: b.x, y: b.y, r: BR };
        // Tiefe Bälle rutschen unter einem Springer durch: Wer blind hüpft, hält sie nicht
        if (touchesBall(q, p) && (b.hoch || (p.onG && b.x > p.x))) {
          const voll = schwingt && z.gezielt && !p.lgHit && touchesShoe(q, p) ? 1 : 0;
          z.punkte += 1 + voll; z.serie++; z.halt = 0; z.hx = q.x; z.hy = q.y; z.voll = voll;
          Object.assign(b, { ph: 2, x0: q.x, y0: q.y, u: 0, d: voll ? 0.34 : 0.6, voll });
          p.mood = "happy"; p.moodT = 0.7; if (voll) { p.lgHit = true; st.hs = Math.max(st.hs, 0.05); }
          klang(st, voll ? "voll" : "halt", z.serie, q.x, q.y);
          if (z.serie % ZEHN === 0) { z.punkte += ZUSATZ; z.lob = z.serie; z.lobT = 0; klang(st, "serie", z.serie, q.x, q.y); }
        } else if (b.u >= 1) {
          z.miss++; z.serie = 0; z.netz = 0; if (!z.gross) z.rest = Math.max(0, z.rest - STRAFE); z.ny = q.y; Object.assign(b, { ph: 3, x0: TOR, y0: q.y, u: 0, d: 0.6 });
          p.mood = "sad"; p.moodT = 0.8; klang(st, "netz", 1, TOR, q.y);
        }
      } else if (b.ph === 2 && b.u >= 1) { z.nase = 0; z.voll = b.voll; klang(st, "nase", b.voll, NASE[0], NASE[1]); }
    }
    z.baelle = z.baelle.filter(b => b.ph < 2 || b.u < 1);
    if (z.ph === 0 && z.pt >= z.pd) { if (z.gross) { if (!z.baelle.some(b => b.ph === 1)) { phase(z, 4, 3.2); p.mood = "happy"; p.moodT = 3; klang(st, "ende", 1, NASE[0], NASE[1]); } } else welle(st, z); }
    else if (z.ph === 1 && z.pt >= z.pd + (z.k === z.n ? 0.12 : 0)) { if (z.k < z.n) ha(st, z); else if (z.alarm) { z.fa++; phase(z, 3, 1.1); klang(st, "alarm", 1, NASE[0], NASE[1]); } else niesen(st, z); }
    else if (z.ph === 2 && !z.baelle.some(b => b.ph === 0)) phase(z, 0, z.gross ? 0.5 : mix(0.95, 0.42, tempo(z)));
    else if (z.ph === 3 && z.pt >= z.pd) { z.baelle = z.baelle.filter(b => b.ph); phase(z, 0, 0.3); }
    else if (z.ph === 4 && z.pt >= z.pd) abpfiff(st);
    if (z.ph === 4 && p.onG && z.pt < 2.4) { p.vy = -620; p.onG = false; }   // Jubelsprünge
    // der Torwart schaut dem nächsten Ball entgegen, sonst dem Drachen
    const f = z.baelle.filter(b => b.ph === 1).sort((a, b) => b.u - a.u)[0], ziel = f ? [f.x, f.y] : NASE;
    [st.b.x, st.b.y] = ziel; st.b.vx = st.b.vy = 0;
  },
};
