// Spielmodi (js/core/modi.js, js/inhalte/modi): Woche, Serie, Karriere-Bosse und was der Server von einem gewerteten Spiel
// verlangt (api.report_cpu_match). Nur einen Modus: KD_INHALT=modi/<id> node --test tests/sim/modi.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../js/core/physics.js"), M = await import("../../js/core/modi.js");
const { fixOk } = await import("../../js/core/rbfix.js"), { clone } = await import("../../js/core/rollback.js");
const { jeder } = await import("../../js/content/bestand.js"), { CAREER } = await import("../../js/content/career.js");
const NUR = process.env.KD_INHALT || "", MODI = jeder("modi").filter(m => !NUR || NUR === `modi/${m.id}`);

test("jede Woche steht ein anderer Regelsatz vorn, Wechsel montags", () => {
  const l = ["a", "b", "c"].map(id => ({ id })), mo = Date.UTC(2026, 11, 21), vorn = t => M.dieseWoche(t, l)[0].id;
  assert.equal(vorn(mo), vorn(mo + 7 * 864e5 - 1)); assert.notEqual(vorn(mo), vorn(mo - 1));
  assert.equal(new Set([0, 1, 2].map(n => vorn(mo + n * 7 * 864e5))).size, 3); assert.equal(M.dieseWoche(mo, l).length, 3); assert.deepEqual(M.dieseWoche(mo, []), []);
});

test("Serie: erster mit fünf Siegen, jedes Spiel zählt einmal, Gleichstand nie", () => {
  let s = M.neueSerie("x"); const trage = (k, a, b) => { s = M.serieSpiel(s, k, [a, b], ["kalle", "yuki"]); };
  for (let i = 0; i < 4; i++) { trage("a" + i, 2, 1); trage("b" + i, 0, 3); } trage("a0", 2, 1); trage("c", 1, 1);
  assert.deepEqual(M.siege(s), [4, 4]); assert.ok(!M.serieAus(s)); assert.deepEqual(M.serieRegel(s), { n: 8, a: 4, b: 4 });
  trage("d", 5, 4); trage("e", 5, 4); assert.deepEqual(M.siege(s), [5, 4]); assert.ok(M.serieAus(s));
});

test("Serie: fremder Stand wird geprüft, der des Gastgebers gilt", () => {
  const eins = M.serieSpiel(M.neueSerie("x"), "a", [1, 0], ["kalle", "yuki"]), zwei = M.serieSpiel(eins, "b", [0, 1], ["kalle", "yuki"]);
  assert.deepEqual(M.pruefeSerie(JSON.parse(JSON.stringify(zwei))), zwei);
  for (const v of [null, 5, {}, { id: "x" }, { id: "x", spiele: [{}] }, { id: "x", spiele: [eins.spiele[0], eins.spiele[0]] }, { id: "x", spiele: [{ key: "a", s: [1, 1], ch: ["a", "b"] }] }, { id: "x", spiele: [{ key: "a", s: [1, -1], ch: ["a", "b"] }] }, { id: "x".repeat(40), spiele: [] }]) assert.equal(M.pruefeSerie(v), null);
  // Der Gast trägt nur das eine Spiel nach, das der Gastgeber angepfiffen und nicht mehr gewertet hat
  assert.equal(M.ergaenze(eins, zwei, "b"), zwei); assert.equal(M.ergaenze(zwei, eins, "b"), zwei);
  for (const [fremd, offen] of [[zwei, ""], [zwei, "c"], [M.serieSpiel(zwei, "c", [0, 1], ["kalle", "yuki"]), "b"], [{ ...zwei, id: "y" }, "b"], [{ ...zwei, spiele: [{ ...zwei.spiele[0], s: [0, 9] }, zwei.spiele[1]] }, "b"]]) assert.equal(M.ergaenze(eins, fremd, offen), eins);
});

test("Serie: wechselt der Gastgeber, tauschen die Seiten, der Stand bleibt", () => {
  const s = M.serieSpiel(M.serieSpiel(M.neueSerie("x"), "a", [3, 0], ["kalle", "yuki"]), "b", [2, 1], ["tank", "yuki"]), a = M.andersherum(s);
  assert.deepEqual(M.siege(a), [0, 2]); assert.deepEqual(a.spiele[1], { key: "b", s: [1, 2], ch: ["yuki", "tank"] }); assert.deepEqual(M.andersherum(a), s);
});

test("Mit Freunden gibt es Arenen, Regelsätze und die Serie, aber keine Minispiele und Bosse", () => {
  assert.ok(M.imRaum("stadion")); assert.ok(!M.imRaum("gibtsnicht"));
  for (const m of jeder("modi")) assert.equal(M.imRaum(m.id), ["regeln", "serie"].includes(m.typ), m.id);
});

test("Bosse gehören zu verschiedenen Spielen der Karriere", () => {
  const stufen = jeder("modi").filter(m => m.typ === "boss").map(m => m.stufe);
  assert.equal(new Set(stufen).size, stufen.length);
  for (const s of stufen) { const [l, n] = s.split("."); assert.ok(CAREER.find(x => x.id === l)?.games[n], s); }
});

/** Ganzes Spiel im Zeitraffer, wie es ein Ungeduldiger spielt (jeder Jubel sofort übersprungen); Dauer in Sekunden seit dem Anpfiff */
function spiel(m, diff, seed) {
  const stufe = m.stufe && CAREER.flatMap(l => l.games.map((g, i) => ({ ...g, id: `${l.id}.${i}` }))).find(g => g.id === m.stufe);
  const ein = M.modusSpiel(m.id, m.typ === "serie" ? { serie: { n: 8, a: 4, b: 4 } } : {}), st = P.newMatch({ ...ein, chars: ["kalle", stufe ? stufe.ch : ["nala", "tank", "flummi"][seed % 3]], seed, bots: diff }); let f = 0;
  let davor = st;
  for (; st.ph !== "end" && f < 60 * 900; f++) { if (st.ph === "goal" || st.t < 0.1 || f % 60 === 0) davor = clone(st); P.skipCelebration(st); P.tick(st, [{}, {}]); st.ev.length = 0; }
  return { st, davor, dauer: Math.round(f / 60) };
}
for (const m of MODI) if (["regeln", "boss", "serie"].includes(m.typ)) test(`Modus ${m.id}: jedes ehrliche Spiel wird vom Server gewertet`, () => {
  for (const diff of [[3, 0], [0, 3], [2, 2], [3, 3], [0, 0]]) for (let seed = 1; seed <= 3; seed++) {
    const { st, davor, dauer } = spiel(m, diff, seed), wo = `Stufen ${diff}, Startwert ${seed}: ${st.s.join(":")} in ${dauer} s`;
    assert.equal(st.ph, "end", "kommt zum Ende, " + wo); assert.ok(dauer >= 15 && dauer <= 840, wo);
    // unter Freunden: Ist hier schon Schluss und drüben noch nicht, muss die Korrektur den Abpfiff annehmen (rbfix.js)
    const gruende = []; assert.ok(fixOk(davor, JSON.parse(JSON.stringify(st)), [], { why: gruende }), `Abpfiff gilt als unplausibel (${gruende}), ` + wo);
    for (const i of [0, 1]) {
      const x = st.stats[i], n = st.s[i]; assert.ok(n <= 30 && n <= dauer / 3 + 1, "Tore, " + wo);
      assert.ok(x.supers <= dauer / 8 + 3, `Supers ${x.supers}, ` + wo); assert.ok(x.pus <= dauer / 3 + 2, "Power-ups, " + wo); assert.ok(x.stomps <= dauer / 2 + 2, "Sprünge, " + wo);
      assert.ok(x.headGoals <= Math.min(n, x.goals), "Kopfballtore, " + wo);   // (der Server zieht geschenkte Tore ab)
    }
  }
});

for (const m of MODI) if (m.typ === "mini") test(`Minispiel ${m.id}: endet von selbst, zählt Punkte, bleibt ohne Eingaben spielbar`, () => {
  const st = P.newMatch({ ...M.modusSpiel(m.id, { rekord: 0 }), chars: ["kalle", "yuki"], seed: 5 }); let f = 0;
  for (; st.ph !== "end" && f < 60 * 120; f++) { P.tick(st, [{}, {}]); st.ev.length = 0; assert.ok(Number.isFinite(st.ix.arena.punkte)); }
  assert.equal(st.ph, "end"); assert.ok(f >= 60 * 20 && f <= 60 * 100, `Dauer ${Math.round(f / 60)} s`);
});
