// Der Schnupfendrache ist gerecht: Mit jedem Kopf lässt sich jeder Ball halten, Hinsehen schlägt Hämmern, und alle Spiele sind
// etwa gleich lang, damit der Rekord etwas zählt
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js");
/** Ganzes Spiel; taste(b, rest) liefert die Eingabe für einen Ball, der in rest Sekunden beim Torwart ist, blind(f) die für Bild f */
function spiel(ch, seed, taste, x = 200, blind = null) {
  const st = P.newMatch({ ...M.modusSpiel("hatschi", { rekord: 0 }), chars: [ch, "kalle"], seed }), baelle = [0, 0], daneben = [0, 0]; let f = 0;
  for (; st.ph !== "end" && f < 6000; f++) {
    const z = st.ix.arena, p = st.p[0], ein = { r: p.x < x - 10, l: p.x > x + 10, ...blind?.(f) };
    for (const b of z.baelle) if (b.ph === 1) Object.assign(ein, taste(b, (1 - b.u - (p.x - 112) / (b.x0 - 112)) * b.d));
    P.tick(st, [ein, {}]);
    for (const e of st.ev.splice(0)) { if (e.k === "hatschi-schuss") baelle[e.v]++; if (e.k === "hatschi-netz") daneben[e.y < 540 ? 1 : 0]++; }
  }
  return { z: st.ix.arena, baelle, alle: baelle[0] + baelle[1], daneben, dauer: f / 60 };
}
const nichts = () => null, springt = (b, rest) => (b.hoch && rest < 0.24 && rest > 0.12 ? { j: true } : null);
const schiesst = (b, rest) => springt(b, rest) || (!b.hoch && rest < 0.25 && rest > 0.17 ? { k: true } : null);
const zusatz = n => 5 * Math.floor(n / 10);   // je zehn in Folge
const mitte = l => l.toSorted((a, b) => a - b)[l.length >> 1];

test("jeder Kopf hält mit kurzen Sprüngen jeden Ball, egal wo er steht", () => {
  for (const ch of ["kalle", "tank", "flummi", "moai"]) for (const x of [135, 200, 290]) for (const seed of [1, 2, 3]) {
    const r = spiel(ch, seed, springt, x), wo = `${ch}, x ${x}, Startwert ${seed}`;
    assert.deepEqual(r.daneben, [0, 0], wo); assert.equal(r.z.punkte, r.alle + zusatz(r.alle), wo);
    assert.ok(r.alle >= 32 && r.alle <= 39, `${wo}: ${r.alle} Bälle`); assert.ok(r.dauer > 45 && r.dauer < 60, `${wo}: ${r.dauer} s`);
  }
});

test("wer nur dasteht, hält die tiefen und verpasst die hohen; ein gezielter Schuss zählt doppelt", () => {
  for (const seed of [4, 5, 6]) {
    const nix = spiel("kalle", seed, nichts); assert.deepEqual(nix.daneben, [0, nix.baelle[1]]); assert.ok(nix.z.punkte >= nix.baelle[0]);
    const schuss = spiel("kalle", seed, schiesst); assert.ok(schuss.z.punkte >= schuss.alle + zusatz(schuss.alle) + 10, `${schuss.z.punkte} Punkte`);
  }
});

test("blindes Hämmern bringt höchstens 60 % von dem, was hinsehen bringt", () => {
  const saat = [1, 2, 3, 4, 5, 6, 7], liest = mitte(saat.map(s => spiel("kalle", s, schiesst).z.punkte));
  for (const jeSekunde of [2, 4, 5, 6, 8]) {
    const n = 60 / jeSekunde, blind = mitte(saat.map(s => spiel("kalle", s, nichts, 200, f => ({ j: f % n < n / 2, k: f % n < n / 2 })).z.punkte));
    assert.ok(blind <= liest * 0.6, `${jeSekunde}-mal je Sekunde: ${blind} Punkte, mit Hinsehen ${liest}`);
  }
});

test("dastehen bringt wenig und ist bald vorbei, einfaches Mitspielen viel mehr", () => {
  const saat = [1, 2, 3, 4, 5, 6, 7, 8, 9], lauf = taste => { const l = saat.map(s => spiel("kalle", s, taste)); return { punkte: mitte(l.map(r => r.z.punkte)), dauer: mitte(l.map(r => r.dauer)) }; };
  // halb: springt grob ab und nur nach jeder zweiten hohen Wolke, wie beim ersten Versuch
  const wahl = new WeakMap(); let n = 0; const halb = (b, rest) => { if (b.hoch && !wahl.has(b)) wahl.set(b, n++ % 2); return wahl.get(b) ? springt(b, rest) : null; };
  const nix = lauf(nichts), erst = lauf(halb), einfach = lauf(springt), gut = lauf(schiesst), wo = JSON.stringify({ nix, erst, einfach, gut });
  assert.ok(nix.punkte <= 10 && nix.dauer <= 36, wo); assert.ok(erst.punkte >= nix.punkte * 1.4 && erst.dauer > nix.dauer, wo);
  assert.ok(einfach.punkte >= nix.punkte * 4, wo); assert.ok(gut.punkte >= einfach.punkte + 10, wo);
});

test("die Uhr zeigt in jeder Sprache, wie viele Sekunden ein Gegentor kostet, und genau so viele fehlen", async () => {
  const texte = (await import("./texte.js")).default, { readFileSync } = await import("node:fs"), strafe = +readFileSync(new URL("./bild.js", import.meta.url), "utf8").match(/STRAFE = (\d+)/)[1];
  for (const [l, x] of Object.entries(texte)) assert.match(x.strafe, /^-\{n\} [sс]$/, l);
  const st = P.newMatch({ ...M.modusSpiel("hatschi", { rekord: 0 }), chars: ["kalle", "kalle"], seed: 1 }), z = st.ix.arena; let vor = z.rest;
  for (let f = 0; !z.miss && f < 3000; f++) { vor = z.rest; P.tick(st, [{}, {}]); }
  assert.ok(Math.abs(vor - z.rest - strafe) < 0.05, `${vor - z.rest} s`);
});
