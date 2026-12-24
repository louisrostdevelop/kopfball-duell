// Kringelhalm: der Ball fährt unberührbar durch einen Riesenhalm (feste Uhr), bläht vor dem Tor die Mündung auf und
// schießt dann heraus. Nah am Tor ohne Halm: kurz ansaugen, dann der gleiche Schuss. Wer abwehrt, rutscht auf Saftschuhen
import { G, GOAL_W, W, aim, barY, clamp, dcos, dsin, ev, pr, shielded } from "../../werkzeug.js";

const AUS = 0.25, FAHRT = 0.7, PAUSE = 0.2, SAUGEN = 0.35;   // Halm fährt aus, Ball im Halm, Ball in der Mündung; ohne Halm
const OBEN = 215, MY = 452, R = 70, ECKE = 60, KNIE = 44, SCHUSS = 1800, KNICK_AB = 0.75, NACH = 0.5, HERAUS = 0.1;   // Bahn: dieselben Zahlen wie in bild.js
const SCHUB = 260, KNICK_VY = -200, KNICK_BREIT = 8;   // Abwehr
const seite = b => (b.fxO ? -1 : 1), linie = b => (b.fxO ? GOAL_W : W - GOAL_W);

/** Ort im Halm nach dem Anteil k (0 bis 1) der Weglänge: hoch, Bogen, waagerecht mit Kringel in der Mitte, Bogen, hinunter, Knie zum Tor */
function halm(b, k) {
  const s = seite(b), x0 = b.fxBX, y0 = Math.max(b.fxBY, OBEN), xe = b.fxTX - s * KNIE, breit = (xe - x0) * s;
  const e = Math.min(ECKE, breit / 2), e0 = Math.min(e, y0 - OBEN), q = Math.PI / 2;
  const hoch = y0 - OBEN - e0, quer = breit - e0 - e, ring = quer >= 146 ? 2 * Math.PI * R : 0, ab = MY - KNIE - OBEN - e;
  let w = k * (hoch + q * (e0 + e + KNIE) + quer + ring + ab);
  if (w <= hoch) return [x0, y0 - w]; w -= hoch;
  if (w < q * e0) { const a = w / e0; return [x0 + s * e0 * (1 - dcos(a)), OBEN + e0 * (1 - dsin(a))]; } w -= q * e0;
  if (w <= quer / 2) return [x0 + s * (e0 + w), OBEN]; w -= quer / 2;
  if (w < ring) { const a = w / R; return [x0 + s * (e0 + quer / 2 + R * dsin(a)), OBEN + R * (1 - dcos(a))]; } w -= ring;
  if (w <= quer / 2) return [x0 + s * (e0 + quer / 2 + w), OBEN]; w -= quer / 2;
  if (w < q * e) { const a = w / e; return [xe - s * e * (1 - dsin(a)), OBEN + e * (1 - dcos(a))]; } w -= q * e;
  if (w <= ab) return [xe, OBEN + e + w]; w -= ab;
  const a = Math.min(q, w / KNIE); return [xe + s * KNIE * (1 - dcos(a)), MY - KNIE + KNIE * dsin(a)];
}

const erschrickt = (p, dauer) => { p.mood = "sad"; p.moodT = dauer; };

export default {
  super: {
    // fxBX, fxBY Start, fxTX, fxTY Mündung, fxDX 1 = ohne Halm; fxP 0 im Halm, 1 in der Mündung, 2 Schuss, 3 geknickt
    start(st, p, b) {
      // dicht an der eigenen Linie zieht er den Ball erst ins Feld (fxK 1), sonst stiege er gegen die eigene Latte
      const s = seite(b), gl = linie(b), frei = GOAL_W + b.r + 20, x0 = b.fxO ? Math.min(b.x, W - frei) : Math.max(b.x, frei), L = (gl - x0) * s, by = barY(st, p.i ? 0 : 1);
      b.vx = 0; b.vy = 0; b.fxBX = x0; b.fxBY = b.y; b.fxK = x0 === b.x ? 0 : 1; b.fxDX = L < 260 ? 1 : 0;
      b.fxTX = b.fxDX ? gl - s * Math.max(L, Math.min(90, Math.max(70, (gl - p.x) * s - pr(p) - b.r - 4))) : gl - s * (L < 640 ? Math.max(150, L * 0.45) : 330);
      b.fxTY = b.fxDX ? Math.min(by + 56, G - b.r - 4) : MY;
      if (L < b.r + 8 && L > -b.r && Math.abs(b.y - by) < b.r + 18) b.fxBX = b.x = gl - s * (b.r + 8);   // klemmt an der Ecke der Latte: gleich davor
    },
    flug(st, b, dt) {
      const T = b.fxT;
      if (b.fxP === 3) { b.vx = -seite(b) * 160; b.vy = 0; return true; }
      if (b.fxP === 2) return T > 2.4;
      b.ghost = 0.02;   // bis zum Schuss berührt ihn niemand
      let x, y;
      if (b.fxDX) { const k = clamp(T / SAUGEN, 0, 1); x = b.fxBX + (b.fxTX - b.fxBX) * k * (2 - k); y = b.fxBY + (b.fxTY - b.fxBY) * k * k * k; }   // erst ins Feld, dann hinunter: an der Latte vorbei
      else if (b.fxK && T < HERAUS) { x = b.x + (b.fxBX - b.x) * Math.min(1, dt / (HERAUS - T + dt)); y = b.fxBY; }
      else if (T < AUS) { x = b.fxBX; y = b.fxBY + (Math.max(b.fxBY, OBEN) - b.fxBY) * T / AUS; }
      else [x, y] = halm(b, Math.min(1, (T - AUS) / FAHRT));
      b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt;
      if (!b.fxDX && T >= AUS + FAHRT) b.fxP = 1;
      if (T >= (b.fxDX ? SAUGEN : AUS + FAHRT + PAUSE)) {
        b.fxP = 2; b.ghost = b.fxDX && b.fxK === 2 ? 0.05 : 0; b.x = b.fxTX; b.y = b.fxTY;
        aim(b, linie(b), Math.min(barY(st, b.fxO ? 0 : 1) + 56, G - b.r - 4), SCHUSS); ev(st, { t: "launch", x: b.x, y: b.y });
      }
      return false;
    },
    boden: (st, b) => b.fxP < 2,
    // Der Saftstrahl schiebt den Abwehrenden Richtung Tor, er schaut entsetzt; wirkung ist nur die Uhr: rutschig macht spieler()
    preis(st, p, b) { const s = seite(b); p.vx = s * Math.max(p.vx * s, SCHUB); erschrickt(p, 0.8); },
    wirkung: { dauer: 0.8 },
  },

  // Nur für die Zeichnung (feld in bild.js): der Halm steht auch nach dem Schuss noch kurz. an: 0 kein Halm, 1 Ball darin,
  // 2 Schuss ist raus, 3 geknickt; t Zeit seit dem Zünden, nach Rest bis er weg ist, x y Start, m Mündung
  zustand: () => ({ an: 0, t: 0, nach: 0, x: 0, y: 0, m: 0, ohne: 0 }),
  grenzen: { an: { eins: [0, 1, 2, 3] }, t: [0, 4], nach: [0, 0.6], x: [0, 5000], y: [-400, 700], m: [0, 5000], ohne: true },

  // Abwehr von unten: wer im Sprung gegen das hängende Endstück stößt, knickt den Halm, der Ball fällt dort heraus.
  // Nur solange das Gelenk leuchtet (0,75 bis 0,95 s): steckt der Ball in der Mündung, hält der Halm stand
  schritt(st, z, dt, i) {
    const b = st.b, q = st.p[1 - i], p = st.p[i];
    // Nahschuss bei kleinem Tor: steht der Schütze selbst in der Schussbahn, fliegt der Ball an ihm vorbei (fxK 2)
    if (b.fx === "halm" && b.fxO === i && b.fxDX && b.fxP < 2) b.fxK = b.fxTY > p.y - pr(p) - b.r && (p.x - b.fxTX) * seite(b) > -pr(p) - b.r ? 2 : 0;
    if (b.fx !== "halm" || b.fxO !== i || b.fxDX || b.fxP > 0 || b.fxT < KNICK_AB) return;
    const oben = q.y - pr(q);
    if (q.vy > KNICK_VY || q.onG || Math.abs(q.x - b.fxTX) >= pr(q) + KNICK_BREIT || oben >= MY || oben <= MY - 120) return;
    b.x = b.fxTX; b.y = MY; b.fxP = 3; b.ghost = 0.02; b.lt = q.i; b.ltk = "head"; b.ltx = q.x; q.vy = 0; z.an = 3; z.nach = 0.6;
    if (!shielded(st, q)) { q.wk = { k: "halm", t: 0.4 }; erschrickt(q, 0.4); ev(st, { t: "wirkung", i: q.i, k: "halm", x: q.x, y: q.y }); }
    ev(st, { t: "save", i: q.i, x: b.x, y: b.y });
  },
  spieler(st, z, p, dt, i) {
    if (p.wk && p.wk.k === "halm" && p.onG) p.slick = true;   // ein Fünftel Haftung im nächsten Schritt
    if (p.i !== i) return;
    const b = st.b, an = b.fx === "halm" && b.fxO === i;
    if (an && z.an !== 3) {
      z.t = Math.min(4, b.fxT); z.x = b.fxBX; z.y = clamp(b.fxBY, -400, 700); z.m = b.fxTX; z.ohne = b.fxDX ? 1 : 0;
      z.nach = b.fxP === 2 ? clamp(NACH - (b.fxT - (b.fxDX ? SAUGEN : AUS + FAHRT + PAUSE)), 0, NACH) : NACH; z.an = b.fxP === 2 ? 2 : 1;
    } else z.nach = Math.max(0, z.nach - dt);   // Rest nach Tor, Parade oder Knick
    if (z.nach <= 0) z.an = 0; else if (z.an === 1 && !an) z.an = 2;
  },
};
