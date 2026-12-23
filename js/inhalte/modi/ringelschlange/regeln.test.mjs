// Ringelschlange: Ringe zählen in jeder Reihenfolge, ein Aufsetzer nimmt höchstens einen, beim Wechsel steht die Uhr
import { test } from "node:test";
import assert from "node:assert/strict";
const P = await import("../../../core/physics.js"), { modusSpiel } = await import("../../../core/modi.js");

const neu = () => { const st = P.newMatch({ ...modusSpiel("ringelschlange", { rekord: 0 }), chars: ["kalle", "yuki"], seed: 3 }); Object.assign(st, { ph: "play", pt: 0 }); const z = st.ix.arena; z.fest = 0; z.dran = true; st.b.ghost = 0; return { st, z }; };
const lauf = (st, n) => { const ks = []; for (let i = 0; i < n; i++) { P.tick(st, [{}, {}]); ks.push(...st.ev.splice(0).filter(e => e.t === "modus").map(e => e.k.slice(15))); } return ks; };
const durch = (st, r) => Object.assign(st.b, { x: r.x - 20, y: r.y, vx: 200, vy: -40 });

test("Ringe zählen in jeder Reihenfolge und nur einmal", () => {
  const { st, z } = neu();
  for (const i of [2, 0]) { durch(st, z.ringe[i]); lauf(st, 6); }
  assert.deepEqual(z.ringe.map(r => r.nr), [2, 0, 1]); assert.equal(z.punkte, 2);
  durch(st, z.ringe[2]); lauf(st, 6); assert.equal(z.punkte, 2);
});

test("Aufsetzer: nur der zuletzt goldene Ring wird rot, der nächste erst nach einem Kopfball", () => {
  const { st, z } = neu(); st.p[0].x = 120; z.punkte = 2; z.ringe[0].nr = 1; z.ringe[1].nr = 2;
  Object.assign(st.b, { x: 900, y: 560, vx: 0, vy: 500 });
  const ks = lauf(st, 200);
  assert.equal(ks.filter(k => k === "boden").length, 1, "zweites Aufsetzen kostet nichts"); assert.deepEqual(z.ringe.map(r => r.nr), [1, 0, 0]); assert.equal(z.punkte, 1);
});

test("volle Schlange: Uhr steht, danach eine Windung mehr, höchstens sechs", () => {
  const { st, z } = neu();
  for (let runde = 0; runde < 5; runde++) {
    for (let i = 0; i < z.ringe.length; i++) { durch(st, z.ringe[i]); lauf(st, 3); }
    assert.ok(z.fest > 0); const t = z.t; lauf(st, 100); assert.equal(z.t, t, "Uhr steht");
    lauf(st, 40); assert.equal(z.runde, runde + 1); assert.equal(z.ringe.length, Math.min(6, 4 + runde)); assert.equal(z.fest, 0); z.dran = true;
    for (const r of z.ringe) assert.ok(r.x > 150 && r.x < 1250 && r.y > 240 && r.y < 360, `Ring bei ${r.x}, ${r.y}`);
  }
});

test("Kopfbälle bleiben im Bild", () => {
  for (const [y, vy, hoechst] of [[585, 0, 240], [420, -300, 160]]) {
    const { st } = neu(), p = st.p[0]; Object.assign(p, { x: 700, y, vy, onG: vy === 0 }); Object.assign(st.b, { x: 715, y: y - 90, vx: 0, vy: 600 }); let oben = 720;
    for (let i = 0; i < 90; i++) { P.tick(st, [{}, {}]); oben = Math.min(oben, st.b.y); }
    assert.ok(oben > hoechst && oben < 300, `Gipfel ${oben}`);
  }
});
