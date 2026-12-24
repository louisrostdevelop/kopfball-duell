// Spiele für die Vertrags-Tests der Inhalte: Zufalls-Spieler, wahlweise über JSON, oder zwei Rollback-Sitzungen mit
// verspäteten Eingaben
const P = await import("../../js/core/physics.js"), RB = await import("../../js/core/rollback.js"), { gameTick } = await import("../../js/core/rbgame.js");

export function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Eingaben: läuft dem Ball nach, springt, schießt und zündet zufällig */
export function spieler(seed, i) {
  const r = prng(seed + i * 101); let n = 0, cur = 0;
  return st => {
    if (--n > 0) return cur;
    n = 4 + Math.floor(r() * 18); cur = r() < 0.75 ? (st.b.x > st.p[i].x ? RB.BITS.r : RB.BITS.l) : r() < 0.5 ? RB.BITS.l : RB.BITS.r;
    const x = r(); if (x < 0.3) cur |= RB.BITS.j; else if (x < 0.4) cur |= RB.BITS.d; else if (x < 0.75) cur |= RB.BITS.k;
    if (r() < 0.3) cur |= RB.BITS.s;
    return cur;
  };
}
const start = (c, seed) => { const st = P.newMatch({ chars: c.chars, arena: c.arena, dur: 60, golden: true, mod: c.mod || null, rules: c.rules, train: c.train, seed }); st.pt = 0.2; return JSON.parse(JSON.stringify(st)); };

/** n Takte; json: nach jedem Takt über JSON kopieren (wie über das Netz), pruefe(st) alle 60 Takte */
export function spiele(c, n, seed, { json = false, pruefe = null } = {}) {
  let st = start(c, seed); const p = [spieler(seed, 0), spieler(seed, 1)];
  for (let f = 0; f < n; f++) { gameTick(st, [p[0](st), p[1](st)]); if (json) st = JSON.parse(JSON.stringify(st)); if (pruefe && f % 60 === 0) pruefe(st); }
  return { st: JSON.parse(JSON.stringify(st)), hash: RB.hashState(st) };
}

/** Zwei Geräte, Eingaben kommen 1 bis 7 Takte zu spät; soll = einzelnes Gerät mit denselben Eingaben */
export function rolle(c, n, seed) {
  const st0 = start(c, seed), r = prng(seed), p = [spieler(seed, 0), spieler(seed, 1)];
  const S = [0, 1].map(me => RB.createSession({ me, state: st0, frame0: 0, delay: 1, maxPred: 8, ring: 1e6, tick: (st, inp) => gameTick(st, inp) }));
  const post = [[], []];   // Pakete an Seite i: { an, f, v }
  for (let t = 0; S.some(s => s.sync < n) && t < n * 4; t++) for (const me of [0, 1]) {
    const s = S[me];
    for (const q of post[me].filter(x => x.an <= t)) s.addRemote(q.f, q.v);
    post[me] = post[me].filter(q => q.an > t);
    if (s.needLocal() && s.localTop < n + 20) s.setLocal(p[me](s.state()));
    post[1 - me].push({ an: t + 1 + Math.floor(r() * 7), ...s.localRange(Math.max(0, s.localTop - 12), 14) });
    if (s.frame < n + 10) s.advance(); else s.reconcile();
  }
  const st = JSON.parse(JSON.stringify(st0)); for (let f = 0; f < n; f++) gameTick(st, S[0].inputsAt(f));
  return { a: RB.hashState(S[0].stateAt(n)), b: RB.hashState(S[1].stateAt(n)), soll: RB.hashState(st), rollbacks: S[0].metrics.rollbacks + S[1].metrics.rollbacks };
}
