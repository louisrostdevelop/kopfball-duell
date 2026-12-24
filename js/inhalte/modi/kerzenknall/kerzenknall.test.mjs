// Kerzenknall: Zählen, Knall für beide Seiten gleich, Tore mit dem größten Ball, Schluss bei zehn
import { test } from "node:test";
import assert from "node:assert/strict";
const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js"), { G, GOAL_H, GOAL_W, W, charById } = await import("../../../content/config.js");
const { fireSuper } = await import("../../../core/sim/supers.js");

function los(n = 0) {
  const st = P.newMatch({ ...M.modusSpiel("kerzenknall"), chars: ["kalle", "kalle"], seed: 4, pus: false });
  Object.assign(st, { ph: "play", pt: 0 }); st.ix.arena.n = n; Object.assign(st.b, { r: 30 + 9 * n, vx: 0 }); return st;
}
const lauf = (st, n, ende = () => false) => { const ev = []; for (let f = 0; f < n && !ende(); f++) { P.tick(st, [{}, {}]); ev.push(...st.ev.splice(0)); } return ev; };

test("eine Berührung zündet eine Kerze, der Ball wächst mit", () => {
  const st = los(), z = st.ix.arena; Object.assign(st.b, { x: st.p[0].x, y: 420, vy: 300 });
  lauf(st, 60, () => z.n > 0); assert.equal(z.n, 1); assert.equal(z.wer, 0);
  lauf(st, 12); assert.equal(z.n, 1, "derselbe Kontakt zählt nicht weiter"); assert.ok(st.b.r > 34 && st.b.r <= 39);
});

test("die achte Berührung lässt ihn knallen, für beide Seiten spiegelgleich", () => {
  const ball = [0, 1].map(i => {
    const st = los(7), z = st.ix.arena, p = st.p[i], o = st.p[1 - i];
    Object.assign(st.b, { x: p.x, y: 400, vy: 300 }); o.x = p.x + p.dir * 200;
    const ev = lauf(st, 60, () => z.m === 8); assert.ok(ev.some(e => e.t === "modus" && e.k === "kerzenknall-knall"));
    assert.equal(z.n, 0); assert.equal(z.by, -1); assert.ok(st.b.r < 31); assert.ok(o.vx * p.dir > 0, "naher Gegner rutscht weg"); assert.equal(o.stun, 0);
    return [(st.b.x - W / 2) * p.dir, st.b.y, st.b.vx * p.dir, st.b.vy];
  });
  ball[0].forEach((v, k) => assert.ok(Math.abs(v - ball[1][k]) < 1e-6)); assert.ok(ball[0][2] > 200 && ball[0][3] < -500, "nach vorn oben");
});

test("auch der größte Ball geht ins Tor, von der Latte rollt er herunter", () => {
  for (const i of [0, 1]) {
    const st = los(7), d = i ? -1 : 1, X = i ? GOAL_W : W - GOAL_W; Object.assign(st.p[0], { x: W / 2 - 60 }); Object.assign(st.p[1], { x: W / 2 + 60 });
    Object.assign(st.b, { x: X - d * 200, y: G - 93, vx: d * 700 }); lauf(st, 120, () => st.ph === "goal"); assert.equal(st.s[i], 1);
    const q = los(7); Object.assign(q.p[0], { x: W / 2 - 60 }); Object.assign(q.p[1], { x: W / 2 + 60 }); Object.assign(q.b, { x: X + d * 40, y: G - GOAL_H - 100, vy: 50 });
    lauf(q, 400, () => q.b.y > G - 100); assert.ok(q.b.y > G - 100 || q.ph === "goal", "bleibt nicht oben liegen");
  }
});

test("nie größer als 94, auch mit einem Super, der den Ball vergrößert; nach dem Tor sind die Kerzen aus", () => {
  const st = los(7); let r = 0; Object.assign(st.p[0], { x: W * 0.3 }); Object.assign(st.b, { x: W * 0.4, y: 540 }); fireSuper(st, st.p[0], charById("tank").super); assert.ok(st.b.grow > 1);
  lauf(st, 30, () => { r = Math.max(r, st.b.r); return false; }); assert.ok(r <= 94.001, String(r));
  const q = los(5); Object.assign(q.b, { x: W - 30, y: G - 70 }); lauf(q, 400, () => q.ph === "ko"); assert.equal(q.ph, "ko"); assert.equal(q.ix.arena.n, 0); assert.equal(q.b.r, 30);
});

test("bei zehn Toren ist nach dem Jubel Schluss", () => {
  const st = los(); st.s = [9, 3]; Object.assign(st.b, { x: W - 30, y: G - 40 }); lauf(st, 500, () => st.ph === "end"); assert.deepEqual([st.ph, st.s[0]], ["end", 10]);
});

test("ein Super im selben Schritt wie die achte Berührung fliegt weiter, die Kerze bleibt offen", () => {
  for (const i of [0, 1]) for (const ch of ["kalle", "yuki", "tank", "moai"]) {
    const st = los(7), p = st.p[i]; Object.assign(st.b, { x: p.x + p.dir * 80, y: 520 }); st.ix.arena.by = i; fireSuper(st, p, charById(ch).super);
    const ev = lauf(st, 10); assert.ok(st.b.fx, ch); assert.ok(!ev.some(e => e.k === "kerzenknall-knall"), ch); assert.deepEqual([st.ix.arena.n, st.ix.arena.by], [7, -1]);
  }
});

test("Schutzblase fängt den Schub beim Knall ab; jeder Anstoß beginnt mit freien Uhren", () => {
  const st = los(7), o = st.p[1]; Object.assign(st.b, { x: o.x - 150, y: 400 }); o.shieldT = 3; st.ix.arena.by = 0; lauf(st, 1); assert.equal(o.shieldT, 0); assert.ok(Math.abs(o.vx) < 50);
  const q = los(3); Object.assign(q.ix.arena, { cd: 0.2, frei: 0 }); q.ph = "ko"; q.pt = 0.5; lauf(q, 1); assert.deepEqual([q.ix.arena.cd, q.ix.arena.frei, q.ix.arena.n], [0, 0.1, 0]);
});

test("die Beschreibung nennt beide Enden: die Uhr und die zehn Tore", async () => {
  const len = M.modusById("kerzenknall").regeln.len;
  for (const [l, x] of Object.entries((await import("./texte.js")).default)) assert.ok(x.desc.includes(String(len)) && x.desc.includes("10"), `${l}: ${x.desc}`);
});
