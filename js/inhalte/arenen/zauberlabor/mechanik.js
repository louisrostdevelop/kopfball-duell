// Zauberlabor: zwei Portal-Kessel. Der Ball fällt oben hinein, ist kurz weg und kommt aus dem Partner geflogen, zum Tor des
// Gegners von dem, der ihn zuletzt berührt hat, und je nach Trank für einige Sekunden groß oder klein. Beide Kessel haben
// immer denselben Trank; er wechselt im festen Takt, vorher hicksen sie dreimal.
// Der stehende Kessel braucht in layouts einen gleich großen Block (plat) direkt nach sich: Wand für Ball, Köpfe und Bot. Der
// hängende (haengt) hängt hinter der Spielebene wie ein Korb: nur von oben fällt der Ball hinein, sonst fliegt alles vorbei.
// Angaben in layouts: seit = Tempo zum Tor, oben = Scheitel (y) aus dem stehenden, kipp = Tempo nach unten aus dem hängenden Kessel.
// Merker am Ball, damit auch die Vorausrechnung des Bots den Flug kennt (weg nach jedem Anstoß, mkBall legt ihn neu an):
//   zlF Restzeit im Kessel, zlV / zlN Nummern von Eingang und Ausgang in st.obs, zlR kurz nach dem Auswurf > 0,
//   zlK Trank am Ball (1 groß, -1 klein, 0 keiner), zlT seine Restzeit
import { BR, G, STEP, W, ballG, bv, ev, footH, pr, pv } from "../../werkzeug.js";

const TAKT = 8, WARN = 2, HICKS = 3;                 // Trank wechselt alle TAKT s, in den letzten WARN s so viele Hickser
const FLUG = 0.42, DAUER = 5, WEICH = 0.25;          // von Kessel zu Kessel, Wirkung am Ball, so lange schrumpft er zurück
const GROSS = 1.6, KLEIN = 0.62, MAX = 58, MIN = 12; // Größe (mal Radius) und Grenzen in Pixeln
const RAND = 8, TIEF = 6, TIEF_H = 16;               // Öffnung: Rand je Seite, so weit darf die Ballmitte schon darunter sein (stehend, hängend)
const SOG = 3200, SOG_W = 110, SOG_H = 220;           // Strudel zieht fallende Bälle zur Öffnung: Kraft, Breite daneben, Höhe
const SCHUB = 900, GEIST = 0.12, STOSS = 720;        // schiebt liegende Bälle von der Wand; Auswurf geht so lange durch Köpfe; Hochwurf
const ZEIGE = 0.5;                                   // so lange laufen rein und raus am Kessel (für die Zeichnung)

const KESSEL = "zauberlabor-kessel";
const istKessel = o => !!o && o.t === KESSEL;
/** Größe des Balls: zum Ende der Wirkung weich zurück zur normalen */
function groesse(st, b) {
  const n = BR * st.rules.ball * (st.mod === "bigball" ? 1.55 : 1), z = b.zlK > 0 ? Math.max(n, Math.min(n * GROSS, MAX)) : Math.min(n, Math.max(n * KLEIN, MIN));
  return n + (z - n) * Math.min(1, b.zlT / WEICH);
}
/** Trank zur Spielzeit t: k jetzt (1 groß, -1 klein), bis = Sekunden bis zum Wechsel */
function trank(o, t) {
  const n = Math.floor(t / TAKT);
  return { n, k: n % 2 ? -o.z.erst : o.z.erst, bis: Math.min(TAKT, Math.max(0, (n + 1) * TAKT - t)) };
}
const hickser = bis => (bis > WARN ? 0 : Math.min(HICKS, 1 + Math.floor((WARN - bis) * HICKS / WARN)));
const partner = (st, o) => st.obs.findIndex(q => q !== o && istKessel(q) && Math.abs(q.cx + o.cx - W) < 1 && q.cy === o.cy);
/** Der Auswurf zeigt aufs Tor des Gegners; hat noch niemand den Ball berührt, zur Feldmitte */
const richtung = (b, o) => (b.lt === 0 ? 1 : b.lt === 1 ? -1 : o.x < W / 2 ? 1 : -1);

function rein(st, b, o) {
  const nach = partner(st, o); if (nach < 0) return;
  b.zlF = FLUG; b.zlV = st.obs.indexOf(o); b.zlN = nach; b.zlR = 0; b.zlK = trank(o, st.el).k; b.zlT = DAUER;
  b.r = groesse(st, b); b.grow = 1; b.spin = 0; b.av = 0;
}
/** Hier wartet der unsichtbare Ball und hier erscheint er: über dem stehenden, unter dem hängenden Kessel */
const platz = (b, o) => (o.haengt ? o.y + o.h + b.r + 2 : o.y - b.r - 2);
function raus(st, b) {
  const o = st.obs[b.zlN], d = richtung(b, o);
  b.zlF = 0; b.zlR = GEIST; b.alpha = 1; b.r = groesse(st, b); b.x = o.x; b.vmem = 0; b.ghost = GEIST; b.vx = d * bv(o.seit); b.y = platz(b, o);
  b.vy = o.haengt ? bv(o.kipp) : -Math.sqrt(2 * ballG(st) * Math.max(60, b.y - o.oben));
}

export default {
  // Trank am Ball für die Zeichnung (s.z): flug > 0 = Ball ist gerade im Kessel, k und rest = Trank am Ball und Restzeit
  zustand: () => ({ flug: 0, k: 0, rest: 0 }), grenzen: { flug: [0, FLUG], k: { eins: [-1, 0, 1] }, rest: [0, DAUER] },
  schritt(st, z) {
    const b = st.b, k = b.zlK || 0;
    if (z.k && !k) ev(st, { t: "obs", i: -1, x: b.x, y: b.y, v: 450, k: "zauberlabor-ende" });
    z.flug = b.zlF || 0; z.k = k; z.rest = b.zlT || 0;
  },
  // nach den Bauteilen: hält den Ball während des Flugs unsichtbar am Zielkessel, wirft ihn aus und führt Größe und Restzeit
  ball(st, z, b, dt) {
    if (b.zlR > 0) b.zlR = Math.max(0, b.zlR - dt);
    if (b.zlF > 0) {
      const o = st.obs[b.zlN];
      if (b.fx || !istKessel(o)) { b.zlF = 0; b.alpha = 1; } else {
        b.zlF = Math.min(b.zlF, FLUG) - dt; b.zlT = DAUER;
        if (b.zlF < 1e-9) { raus(st, b); return; }
        b.r = groesse(st, b); b.x = o.x; b.y = platz(b, o); b.vx = 0; b.vy = 0; b.spin = 0; b.vmem = 0; b.alpha = 0; b.ghost = 0.05;
        return;
      }
    }
    if (!b.zlK) return;
    b.zlT = Math.min(b.zlT, DAUER) - dt;
    if (b.fx || !(b.zlT > 0)) { b.zlK = 0; b.zlT = 0; return; }   // ein Super hebt den Trank auf
    b.r = groesse(st, b);
  },
  hindernisse: {
    // o.z: erst = Trank der ersten Runde, k = Trank jetzt, bis = Sekunden bis zum Wechsel, hicks = Hickser bisher (0 = keine
    // Ankündigung), rein / raus = läuft nach dem Schlucken und dem Auswurf von ZEIGE auf 0
    [KESSEL]: {
      grenzen: { erst: { eins: [-1, 1] }, k: { eins: [-1, 1] }, bis: [0, TAKT], hicks: { eins: [0, 1, 2, 3] }, rein: [0, ZEIGE], raus: [0, ZEIGE] },
      // erster Trank aus dem Startwert (kostet keinen Zufallszug)
      start(st, o) { const erst = (Math.imul(st.rng, 0x9E3779B1) >>> 30) & 1 ? 1 : -1; o.z = { erst, k: erst, bis: TAKT, hicks: 0, rein: 0, raus: 0 }; },
      takt(st, o) {
        const z = o.z, b = st.b, i = st.obs.indexOf(o), q = trank(o, st.el), h = hickser(q.bis);
        if (q.k !== z.k) ev(st, { t: "obs", i: -1, x: o.x, y: o.y, v: 450, k: "zauberlabor-wechsel" });
        else if (h > z.hicks) ev(st, { t: "obs", i: -1, x: o.x, y: o.y, v: 300 + 100 * h, k: "zauberlabor-hicks" });
        z.k = q.k; z.bis = q.bis; z.hicks = h;
        z.rein = Math.max(0, z.rein - STEP); z.raus = Math.max(0, z.raus - STEP);
        if (b.zlF > 0 && b.zlV === i && !z.rein) { z.rein = ZEIGE; ev(st, { t: "obs", i: -1, x: o.x, y: o.y, v: 700, k: KESSEL }); }
        if (b.zlR > 0 && b.zlN === i && !z.raus) {
          z.raus = ZEIGE; ev(st, { t: "obs", x: o.x, y: o.haengt ? o.y + o.h : o.y, v: b.zlK > 0 ? 900 : 600, k: "zauberlabor-auswurf" });
          // wer auf dem stehenden Kessel steht, fliegt mit hoch
          if (!o.haengt) for (const p of st.p) if (Math.abs(p.x - o.x) < o.w / 2 + pr(p) * 0.6 && Math.abs(p.y + footH(p) - o.y) < 40) { p.vy = Math.min(p.vy, -pv(STOSS)); p.onG = false; p.coy = 0; p.jHeld = false; p.bomb = 0; }
        }
      },
      ball(st, b, o, dt) {
        if (b.fx || b.stick || b.zlF > 0) return;
        const h = o.w / 2, dx = b.x - o.x, a = Math.abs(dx);
        if (b.vy > 0 && b.y < o.y && b.y > o.y - SOG_H && a < h + SOG_W && a > h * 0.4) b.vx -= Math.sign(dx) * SOG * dt;
        // liegt er unten an der Wand, rollt er von allein weg (sonst klemmt er zwischen Kopf und Kessel)
        if (!o.haengt && b.y + b.r > G - 4 && Math.abs(b.vx) < 120 && a < h + b.r + 14) b.vx += (Math.sign(dx) || o.sign) * SCHUB * dt;
        if (b.vy >= 0 && a < h - RAND && b.y + b.r > o.y && b.y < o.y + (o.haengt ? TIEF_H : TIEF)) rein(st, b, o);
      },
    },
    // nur Namen für die Klänge (ton.js): Hickser der Ankündigung, neuer Trank, Auswurf, Ende der Wirkung
    "zauberlabor-hicks": {}, "zauberlabor-wechsel": {}, "zauberlabor-auswurf": {}, "zauberlabor-ende": {},
  },
};
