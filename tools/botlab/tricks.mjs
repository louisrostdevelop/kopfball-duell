// Einfache Tricks, die ein Mensch ohne Können dauerhaft spielen kann (ohne Reaktionszeit unter ~0,2 s, wo es zählt)
import { C, DT } from "./lib.mjs";
const go = (p, tx, c, z = 12) => { if (tx > p.x + z) c.r = true; else if (tx < p.x - z) c.l = true; return c; };
// verzögerte Sicht auf den Ball (Reaktion eines Menschen, s)
const seen = s => { const q = []; return st => { q.push({ x: st.b.x, y: st.b.y, vx: st.b.vx, vy: st.b.vy }); if (q.length > s / DT) q.shift(); return q[0]; }; };
export const TRICKS = {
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
