// Einfache Spielweisen als Gegner für den Bot: ein Anfänger und Tricks, die ein Mensch ohne Können dauerhaft spielen kann
// (ohne Reaktionszeit unter ~0,2 s, wo es zählt). (i, R) => st => Eingabe je Physikschritt; R = Zufall
import { C, DT } from "./lib.mjs";
const go = (p, tx, c, z = 12) => { if (tx > p.x + z) c.r = true; else if (tx < p.x - z) c.l = true; return c; };
// verzögerte Sicht auf den Ball (Reaktion eines Menschen, s)
const seen = s => { const q = []; return st => { q.push({ x: st.b.x, y: st.b.y, vx: st.b.vx, vy: st.b.vy }); if (q.length > s / DT) q.shift(); return q[0]; }; };
export const SPIELER = {
  // Anfänger: sieht den Ball 0,3 s verzögert, entscheidet alle 0,15 bis 0,35 s neu, läuft ungenau zum Ball, schießt und
  // springt nach Gefühl, vergisst oft den Super. Ist der Ball hinter ihm, läuft er zurück und springt über ihn
  anfaenger: (i, R) => {
    const see = seen(0.3); let t = 0, tx = 0, kick = 0, jump = 0, sup = 0;
    return st => {
      const p = st.p[i], b = see(st), d = p.dir, c = {}, own = i ? C.W : 0;
      t -= DT; kick -= DT; jump -= DT; sup -= DT;
      if (t <= 0) {
        t = 0.15 + R() * 0.2;
        const ahead = (b.x + b.vx * 0.3 - p.x) * d, high = p.y - b.y, near = Math.hypot(b.x - p.x, b.y - p.y);
        if (ahead < 0) { tx = b.x - d * 160; if (near < 230 && b.y > p.y - 120) jump = 0.3; }   // hinter ihm: zurück, nicht hineinlaufen
        else if (high > 200) tx = p.x + (b.x - d * 120 - p.x) * 0.5;                              // hoch in der Luft: abwarten
        else { tx = b.x - d * (50 + R() * 60); if (near < 190 && R() < 0.7) kick = 0.1; if (high > 70 && near < 220 && R() < 0.5) jump = 0.1 + R() * 0.2; }
        if ((tx - own) * d < C.GOAL_W + 40) tx = own + d * (C.GOAL_W + 40);                       // nicht ins eigene Tor
        if (p.full && ahead > 0 && near < 220 && R() < 0.25) sup = 0.1;
      }
      go(p, tx, c, 20);
      if (kick > 0) c.k = true;
      if (jump > 0) c.j = true;
      if (sup > 0) c.s = true;
      return c;
    };
  },
  // tut nichts
  nichts: () => () => ({}),
  // mittelguter Spieler: ohne Verzögerung zum Ball, springt und schießt, wenn er nah ist, mit Streuung
  mittel: (i, R) => {
    let jt = 0, kt = 0, off = 60, ot = 0, dt = 0;
    return st => {
      const p = st.p[i], b = st.b, d = p.dir, c = {}, dx = (b.x - p.x) * d, di = Math.hypot(b.x - p.x, b.y - p.y);
      ot -= DT; jt -= DT; kt -= DT; dt -= DT;
      if (ot <= 0) { ot = 0.4; off = 40 + R() * 50; }
      go(p, b.x - d * off, c);
      if (jt < -0.3 && b.y < p.y - 60 && Math.abs(b.x - p.x) < 150 && R() < 0.06) jt = 0.2 + R() * 0.2;
      if (kt < -0.15 && dx > 0 && di < 150 && R() < 0.1) kt = 0.08;
      if (dt <= 0 && R() < 0.002) { dt = 0.5; c.d = true; }
      if (jt > 0) c.j = true;
      if (kt > 0) c.k = true;
      if (p.full && di < 160 && R() < 0.02) c.s = true;
      return c;
    };
  },
  // Camper ohne Reaktionszeit: steht vor dem eigenen Tor, springt bei hohen Bällen, schießt weg (wie in bot.test.mjs)
  camper: i => { let kt = 0, jt = 0; return st => { const p = st.p[i], b = st.b, d = p.dir, c = go(p, (i ? C.W : 0) + d * (C.GOAL_W + 60), {}); kt -= DT; jt -= DT; if (Math.abs(b.x - p.x) < 150 && (b.x - p.x) * d > -5 && kt <= 0) { c.k = true; kt = 0.3; } if (Math.abs(b.x - p.x) < 140 && b.y < p.y - 50 && p.onG && jt <= 0) { c.j = true; jt = 0.5; } return c; }; },
  // nur Schuss hämmern und nach vorne laufen
  vorne_haemmern: i => { let n = 0; return st => { n++; const d = st.p[i].dir; return { l: d < 0, r: d > 0, k: n % 30 < 12 }; }; },
  // vor dem eigenen Tor stehen und Schuss hämmern
  tor_haemmern: i => { let n = 0; return st => { n++; const p = st.p[i], own = i ? C.W : 0; return go(p, own + p.dir * (C.GOAL_W + 70), { k: n % 30 < 12 }); }; },
  // vor dem eigenen Tor stehen, hüpfen und hämmern
  tor_huepfen: i => { let n = 0; return st => { n++; const p = st.p[i], own = i ? C.W : 0; return go(p, own + p.dir * (C.GOAL_W + 70), { k: n % 30 < 12, j: st.b.y < p.y - 60 }); }; },
  // Ball hinterher (0,2 s verzögert), Schuss hämmern, springt wenn der Ball höher ist
  ball_haemmern: i => { let n = 0; const see = seen(0.2); return st => { n++; const p = st.p[i], b = see(st), c = go(p, b.x - p.dir * 65, { k: n % 30 < 12 }); if (b.y < p.y - 70 && Math.abs(b.x - p.x) < 140) c.j = true; if (p.full && n % 60 < 5) c.s = true; return c; }; },
  // wie tor_huepfen, aber mit 0,25 s Reaktionszeit
  camper_mensch: i => { let n = 0; const see = seen(0.25); return st => { n++; const p = st.p[i], b = see(st), own = i ? C.W : 0; return go(p, own + p.dir * (C.GOAL_W + 70), { k: n % 30 < 12, j: b.y < p.y - 60 }); }; },
  // camper_mensch, aber sobald er führt und der Ball ruhig vor ihm in der eigenen Hälfte liegt: Finger weg
  zeitspiel: i => { let n = 0; const see = seen(0.25); return st => { n++; const p = st.p[i], b = see(st), own = i ? C.W : 0, d = p.dir; const bd = (b.x - own) * d, ahead = (b.x - p.x) * d; if (st.s[i] > st.s[1 - i] && ahead > 0 && bd < 520 && Math.hypot(b.vx, b.vy) < 250 && b.y > C.G - 90) return {}; return go(p, own + d * (C.GOAL_W + 70), { k: st.s[i] > st.s[1 - i] && ahead > 0 && bd < 520 ? false : n % 30 < 12, j: b.y < p.y - 60 }); }; },
  // Dauer-Grätschen Richtung Ball
  graetschen: i => { let n = 0; const see = seen(0.2); return st => { n++; const p = st.p[i], b = see(st); return go(p, b.x - p.dir * 65, { d: n % 80 < 8, k: n % 30 < 12 && n % 80 > 45 }); }; },
  // auf dem Gegner herumhüpfen und Bomben werfen
  bomben: i => { let n = 0; return st => { n++; const p = st.p[i], o = st.p[1 - i]; return go(p, o.x, { j: n % 90 < 30, d: !p.onG && n % 90 > 34 && n % 90 < 42 }); }; },
  // Gegner im Lauf wegschubsen (Dauer-Schwung direkt vor ihm)
  schubsen: i => { let n = 0; return st => { n++; const p = st.p[i], o = st.p[1 - i]; return go(p, o.x - p.dir * 85, { k: n % 26 < 10 }); }; },
  // auf der eigenen Latte stehen, runterspringen nie
  latte: i => { let n = 0; return st => { n++; const p = st.p[i], own = i ? C.W : 0, up = p.y < C.G - 200; return go(p, up ? own + p.dir * 60 : own + p.dir * (C.GOAL_W + 70), { j: !up || n % 100 < 10, k: n % 30 < 12 }); }; },
  // Ball vor sich hertragen: Bein oben halten und laufen
  bein_oben: i => { const see = seen(0.2); return st => { const p = st.p[i], b = see(st); return go(p, (b.x - p.x) * p.dir < 20 ? b.x - p.dir * 90 : b.x - p.dir * 40, { k: true }); }; },
  // Ball blockieren an der Mittellinie: am Anstoß vorlaufen und schießen
  anstoss: i => { let n = 0; return st => { n++; const p = st.p[i], b = st.b, own = i ? C.W : 0, c = {}; if (b.lt < 0) { go(p, b.x - p.dir * 75, c); if (b.y > 420 && Math.abs(b.x - p.x) < 130) c.k = n % 20 < 10; } else { go(p, own + p.dir * (C.GOAL_W + 70), c); c.k = n % 30 < 12; if (b.y < p.y - 60) c.j = Math.abs(b.x - p.x) < 200; } return c; }; },
};
