// Der Schnupfendrache ist gerecht: Mit jedem Kopf lässt sich jeder Ball halten, wer nichts tut, hält nur die tiefen
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js");
/** Ganzes Spiel; taste(z, p, b, rest) liefert die Eingabe für einen Ball, der in rest Sekunden beim Torwart ist */
function spiel(ch, seed, taste, x = 200) {
  const st = P.newMatch({ ...M.modusSpiel("hatschi", { rekord: 0 }), chars: [ch, "kalle"], seed }), baelle = [0, 0], daneben = [0, 0]; let f = 0;
  for (; st.ph !== "end" && f < 6000; f++) {
    const z = st.ix.arena, p = st.p[0], ein = { r: p.x < x - 10, l: p.x > x + 10 };
    for (const b of z.baelle) if (b.ph === 1) Object.assign(ein, taste(b, (1 - b.u - (p.x - 112) / (b.x0 - 112)) * b.d));
    P.tick(st, [ein, {}]);
    for (const e of st.ev.splice(0)) { if (e.k === "hatschi-schuss") baelle[e.v]++; if (e.k === "hatschi-netz") daneben[e.y < 540 ? 1 : 0]++; }
  }
  return { z: st.ix.arena, baelle, daneben, dauer: f / 60 };
}
const springt = (b, rest) => (b.hoch && rest < 0.24 && rest > 0.12 ? { j: true } : null);

test("jeder Kopf hält mit kurzen Sprüngen jeden Ball, egal wo er steht", () => {
  for (const ch of ["kalle", "tank", "flummi", "moai"]) for (const x of [135, 200, 290]) for (const seed of [1, 2, 3]) {
    const r = spiel(ch, seed, springt, x), wo = `${ch}, x ${x}, Startwert ${seed}`;
    assert.deepEqual(r.daneben, [0, 0], wo); assert.equal(r.z.punkte, r.baelle[0] + r.baelle[1], wo); assert.ok(r.z.punkte >= 28 && r.z.punkte <= 60, `${wo}: ${r.z.punkte}`); assert.ok(r.dauer > 45 && r.dauer < 60, `${wo}: ${r.dauer} s`);
  }
});

test("wer nur dasteht, hält die tiefen und verpasst die hohen; ein Schuss zählt doppelt", () => {
  for (const seed of [4, 5, 6]) {
    const nix = spiel("kalle", seed, () => null); assert.equal(nix.daneben[0], 0); assert.equal(nix.daneben[1], nix.baelle[1]); assert.equal(nix.z.punkte, nix.baelle[0]);
    const schuss = spiel("kalle", seed, (b, rest) => springt(b, rest) || (!b.hoch && rest < 0.13 && rest > 0.03 ? { k: true } : null));
    assert.ok(schuss.z.punkte >= schuss.baelle[0] + schuss.baelle[1] + 5, `${schuss.z.punkte} Punkte`);
  }
});
