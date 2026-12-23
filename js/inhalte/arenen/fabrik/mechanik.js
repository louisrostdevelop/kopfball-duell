// Süßigkeitenfabrik: Förderbänder tragen Ball und Spieler, Kaugummi (Blase oder Block) fängt den Ball und lässt ihn los.
// Alles beginnt mit jedem Anpfiff neu (vorher ruht es) und läuft links und rechts spiegelbildlich.
// Der klebende Ball hängt fest am Gummi (Tempo 0). Berührt ihn genau ein Spieler, fliegt er zum gegnerischen Tor; berühren
// ihn beide zugleich oder keiner, ploppt es nach o.halt Sekunden: hoch, mit etwas Schwung vom Schuss. Ein Fang je Takt.
import { G, STEP, ballG, clamp, dexp, dhypot, dsin, ev, footH, pr } from "../../werkzeug.js";

const A = 0.6;                    // Förderband: so lange bremst es und läuft es wieder an
const ZIEH = 700, HOCH = 1800;    // so zieht das Band den Ball auf sein Tempo (px/s²); auf der Plattform mehr, weil er dort zur Kante rollt
const FREI = 0.12;                // so lange nach dem Fang zählt eine Berührung noch nicht (sonst löst ihn der Schütze selbst)
const OBEN = 262, STEIG = 236;    // höchster Punkt am Gummi und nach dem Plopp (unter der Anzeige am Handy)
const SCHUSS = 530, HEBEN = -500; // Mindesttempo nach dem Befreien, und wie es dann steigt
const WEG = 60;                   // weiter weg als das vom Gummi: der Ball ist schon frei

// ---------- Förderband ----------
const band = {
  // uhr im Takt, um = läuft es gerade andersherum, v = Tempo jetzt, weg = gefahrene Strecke, warn 0..1 = dreht gleich
  grenzen: { uhr: [0, 60], um: true, v: [-400, 400], weg: [-90000, 90000], warn: [0, 1] },
  start(st, o) { o.z = { uhr: 0, um: false, v: 0, weg: 0, warn: 0 }; },
  takt(st, o) {
    const z = o.z;
    if (st.ph === "cd" || st.ph === "ko") { z.uhr = z.v = z.warn = 0; z.um = false; return; }
    if (st.ph === "end") return;
    z.uhr += STEP;
    if (o.per && z.uhr >= o.per) { z.uhr -= o.per; z.um = !z.um; }
    const rest = o.per ? o.per - z.uhr : 9, vor = z.warn;
    z.v = -o.sign * o.tempo * (z.um ? -1 : 1) * Math.min(1, z.uhr / A, rest / A);
    z.weg += z.v * STEP; z.warn = rest < o.ansage ? 1 - rest / o.ansage : 0;
    if (!o.per) z.uhr = Math.min(z.uhr, 9);
    if (z.warn > 0 && !vor && st.ph === "play") ev(st, { t: "obs", x: o.x, y: o.y, v: 300, k: "fabrik-band" });
  },
};
const bodenband = {
  ...band,
  ball(st, b, o, dt) {
    if (b.fx || b.stick || b.y + b.r < G - 2 || Math.abs(b.x - o.x) > o.w / 2) return;
    b.vx += clamp(o.z.v - b.vx, -ZIEH * dt, ZIEH * dt);
  },
  spieler(st, p, o, dt) { if (p.onG && Math.abs(p.x - o.x) < o.w / 2 && p.y + footH(p) > G - 2) p.x += o.z.v * dt; },
};
const hochband = {
  ...band,
  ball(st, b, o, dt) {
    if (b.fx || b.stick || Math.abs(b.y + b.r - o.y) > 6 || Math.abs(b.x - o.x) > o.w / 2) return;
    b.vx += clamp(o.z.v - b.vx, -HOCH * dt, HOCH * dt);
  },
  spieler(st, p, o, dt) { if (p.onG && Math.abs(p.x - o.x) < o.w / 2 && Math.abs(p.y + footH(p) - o.y) < 3) p.x += o.z.v * dt; },
};

// ---------- Kaugummi ----------
/**
 * Zustand von Blase und Block. uhr: Zeit im Takt (Blase) bzw. seit dem letzten Plopp (Block); leer: in diesem Takt schon
 * geploppt; stufe 0 nichts, 1 wächst (harmlos), 2 klebt, 3 schrumpft; k Größe 0..1; pop Zeit seit dem Plopp, px, py sein Ort.
 * an: der Ball klebt, seit ft; dx, dy Versatz beim Fang; ux, uy, lang Richtung und Länge des Zugs; zx, zy, zu, zv Ort und
 * Tempo beim Plopp (die Zeichnung zeigt daraus die Flugbahn), g die Schwerkraft dazu
 */
const NICHTS = { uhr: 0, leer: false, stufe: 0, k: 0, pop: 9, px: 0, py: 0, an: false, ft: 0, dx: 0, dy: 0, ux: 0, uy: 0, lang: 0, zx: 0, zy: 0, zu: 0, zv: 0, g: 0 };
const ORT = [-600, 4000], GRENZEN = {
  uhr: [0, 60], leer: true, stufe: [0, 3], k: [0, 1], pop: [0, 9], px: ORT, py: ORT, an: true, ft: [0, 90000], dx: [-400, 400], dy: [-400, 400],
  ux: [-1, 1], uy: [-1, 1], lang: [0, 600], zx: ORT, zy: ORT, zu: [-400, 400], zv: [-3000, 0], g: [0, 9000],
};

/** Auslenkung e Sekunden nach dem Fang: schießt hinaus, hängt gespannt, schnellt zurück und über die Mitte */
function zug(e) {
  if (e < 0.34) { const q = 1 - e / 0.34; return 1 - q * q * q; }
  if (e < 0.7) return 1 + 0.08 * (e - 0.34) / 0.36;
  const q = Math.min(1, (e - 0.7) / 0.2); return 1.08 - 1.38 * q * q * (3 - 2 * q);
}
/** Ort des klebenden Balls (Radius r) e Sekunden nach dem Fang */
function ort(o, z, e, r) {
  if (o.t === "fabrik-kleb") return { x: o.x + z.dx * dexp(-6 * e), y: o.y - r + 14 * dsin(Math.min(1, e * 6) * 1.5707963) };
  const s = zug(e) * z.lang, k = dexp(-7 * e);
  return { x: o.x + z.dx * k + z.ux * s, y: clamp(o.y + z.dy * k + z.uy * s, OBEN, G - r) };
}
/** Ein Spieler (i) hat ihn befreit: Bogen zum Gegner, ein echter Schuss behält sein Tempo */
function befreit(b, i) { const d = i ? -1 : 1; if (d * b.vx < 520) { b.vx = d * SCHUSS; b.vy = HEBEN; } else b.vy = Math.min(b.vy, 200); }
function plopp(b, z) { b.x = z.zx; b.y = z.zy; b.vx = z.zu; b.vy = z.zv; }
/** Ist p mit Kopf oder Schuh dran (der Schuh reicht etwa 42 px über den Kopf hinaus)? */
const amBall = (b, p) => dhypot(p.x - b.x, p.y - b.y) < pr(p) + b.r + 42;

function klebe(st, o) {
  const z = o.z, b = st.b, v = dhypot(b.vx, b.vy), block = o.t === "fabrik-kleb", dx = b.x - o.x, uy = v > 0 ? clamp(b.vy / v, -0.3, 0.6) : 0.6, s = b.vx < 0 || (b.vx === 0 && dx < 0) ? -1 : 1;
  Object.assign(z, { an: true, ft: st.el - STEP, dx, dy: b.y - o.y, uy, ux: v > 60 ? s * Math.sqrt(1 - uy * uy) * Math.min(1, 0.35 + Math.abs(b.vx) / 300) : 0, lang: block ? 0 : clamp(o.zug[0] + v * o.zug[1], 0, o.zug[2]) });
  const q = ort(o, z, o.halt, b.r);
  z.zx = q.x; z.zy = block ? o.y - b.r - 1 : q.y; z.g = ballG(st); z.zu = clamp(b.vx * 0.3, -150, 150); z.zv = -Math.sqrt(2 * z.g * Math.max(60, z.zy - STEIG));
  b.vx = b.vy = b.spin = 0; ev(st, { t: "obs", x: b.x, y: b.y, v: Math.max(500, v), k: o.t });
}
function los(st, o, klang, x = st.b.x, y = st.b.y) {
  Object.assign(o.z, { an: false, leer: true, pop: 0, px: x, py: y }); if (o.t === "fabrik-kleb") o.z.uhr = 0;
  ev(st, { t: "obs", x, y, v: 700, k: klang });
}
/** Klebt der Ball noch? ball() hält ihn mit Tempo 0; hat er Tempo, hat er sich gerade gelöst */
function haelt(st, o) {
  const b = st.b, fremd = b.fx || b.stick || b.ghost > 0;   // Super, Magnetschuh, herausgesprungen: nicht mehr unsere Sache
  if (!fremd && b.vx === 0 && b.vy === 0 && st.el - o.z.ft < o.halt + 0.2) return;
  const beruehrt = !fremd && b.tch < STEP, beide = beruehrt && st.p.every(p => amBall(b, p));
  if (beide) plopp(b, o.z);   // beide zugleich: keiner bekommt den Vorteil
  los(st, o, beruehrt && !beide ? "fabrik-frei" : "fabrik-plopp");
}
const gummi = {
  grenzen: GRENZEN,
  start(st, o) { o.z = { ...NICHTS }; },
  // Hier nur der Ball: läuft auch in der Vorausrechnung des Bots, deshalb hängt der Ort an der Spielzeit
  ball(st, b, o) {
    const z = o.z; if (!z.an || b.fx || b.stick) return;
    const e = st.el - z.ft, q = ort(o, z, clamp(e, 0, o.halt), b.r);
    if (dhypot(b.x - q.x, b.y - q.y) > WEG) return;
    if (b.tch === 0 && e > FREI) { befreit(b, b.lt); return; }   // gerade berührt (der Bot rechnet mit demselben Schuss)
    if (b.tch > 0 && dhypot(b.vx, b.vy) > 200) return;           // eben geploppt
    if (e >= o.halt) plopp(b, z); else { b.x = q.x; b.y = q.y; b.vx = b.vy = 0; }
  },
};
const blase = {
  ...gummi,
  takt(st, o) {
    const z = o.z, b = st.b;
    if (st.ph === "cd" || st.ph === "ko") { if (z.uhr || z.pop < 9) Object.assign(z, NICHTS); return; }
    if (st.ph === "end") return;
    z.pop = Math.min(9, z.pop + STEP);
    if (st.ph === "goal") {   // beim Tor platzt sie mit, bis zum Anstoß wächst keine neue
      if (!z.leer && z.k > 0.15) los(st, o, "fabrik-plopp", o.x, o.y);
      Object.assign(z, { leer: true, an: false, stufe: 0, k: 0 }); return;
    }
    z.uhr += STEP;
    if (z.an) { haelt(st, o); if (z.an) { z.stufe = 2; z.k = 1; return; } }
    if (z.uhr >= o.per) { z.uhr -= o.per; z.leer = false; }
    const a = z.uhr - o.ph, scharf = a - o.wachs, zu = scharf - o.auf, vor = z.stufe;
    z.stufe = z.leer || a < 0 || zu >= o.ein ? 0 : scharf < 0 ? 1 : zu < 0 ? 2 : 3;
    z.k = z.stufe === 0 ? 0 : z.stufe === 1 ? a / o.wachs : z.stufe === 2 ? 1 : 1 - zu / o.ein;
    if (z.stufe === 1 && !vor) ev(st, { t: "obs", x: o.x, y: 262, v: 400, k: "fabrik-puste" });
    if (z.stufe !== 2 || b.stick || dhypot(b.x - o.x, b.y - o.y) > o.r + b.r * 0.4) return;
    if (b.fx) { los(st, o, "fabrik-plopp"); z.stufe = z.k = 0; } else klebe(st, o);   // ein Super fliegt durch die platzende Blase weiter
  },
};
const block = {
  ...gummi,
  takt(st, o) {
    const z = o.z, b = st.b;
    if (st.ph === "cd" || st.ph === "ko") { if (z.uhr || z.pop < 9) Object.assign(z, NICHTS); return; }
    if (st.ph === "end") return;
    z.pop = Math.min(9, z.pop + STEP);
    if (z.an) { if (st.ph === "play") haelt(st, o); else z.an = false; if (z.an) return; }
    const vor = z.uhr; z.uhr = Math.min(9, vor + STEP); z.k = Math.min(1, z.uhr / o.pause); z.stufe = z.k < 1 ? 1 : 2;
    if (st.ph !== "play") return;
    if (vor < o.pause - 0.8 && z.uhr >= o.pause - 0.8) ev(st, { t: "obs", x: o.x, y: 262, v: 400, k: "fabrik-spuck" });
    if (z.stufe === 2 && !b.fx && !b.stick && Math.abs(b.x - o.x) < o.w / 2 + 4 && b.y < o.y - b.r * 0.5 && b.y + b.r > o.y - 3) klebe(st, o);
  },
};

export default {
  hindernisse: {
    "fabrik-band": bodenband, "fabrik-hoch": hochband, "fabrik-gum": blase, "fabrik-kleb": block,
    // nur Klänge (ton.js): Blase wächst, Maschine spuckt, Plopp, Ball befreit
    "fabrik-puste": {}, "fabrik-spuck": {}, "fabrik-plopp": {}, "fabrik-frei": {},
  },
  /** Klebt der Ball, läuft der Computer von seiner Torseite dorthin und springt. Ist der Gegner viel näher, deckt er */
  bot(st, _z, p) {
    const o = (st.obs || []).find(q => q.z && q.z.an); if (!o) return null;
    const b = st.b, q = st.p[1 - p.i], dir = p.i ? -1 : 1, x = b.x - dir * 26, d = Math.abs(x - p.x), rest = o.halt - (st.el - o.z.ft);
    if (d > 200 + 480 * rest || d > Math.abs(q.x - b.x) + 140) return null;
    return { x, spring: d < 80 && b.y < p.y - pr(p) * 0.6 };
  },
};
