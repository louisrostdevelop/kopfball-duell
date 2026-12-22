// Köpfe nah beieinander (gemessen mit tools/botlab/games.mjs heads: 46 bis 54 % Siege je Kopf, Schwer gegen Schwer), aber
// jeder behält seinen Charakter. Wirkung über 25 000 Spiele: 1 % Tempo etwa 0,5 Prozentpunkte, 1 % Sprung 0,75, 1 % Schuss 0,2
import { test } from "node:test";
import assert from "node:assert/strict";
import { CHARS, charById } from "../../js/content/config.js";
const by = k => [...CHARS].sort((a, b) => b[k] - a[k]).map(c => c.id), v = (id, k) => charById(id)[k];

test("Tempo liegt eng beieinander (wer schneller ist, gewinnt das Rennen um den Ball)", () => {
  const spd = CHARS.map(c => c.spd);
  assert.ok(Math.max(...spd) / Math.min(...spd) < 1.18, `${Math.min(...spd)} bis ${Math.max(...spd)}`);
  assert.ok(v("kalle", "spd") >= 1.02, "der Startkopf ist nicht langsamer als der Durchschnitt");
});

test("Charakter bleibt: Bolt am schnellsten, Tank und Stonehead am langsamsten und wuchtigsten, Bouncy springt am höchsten", () => {
  assert.equal(by("spd")[0], "bolt");
  assert.deepEqual(by("spd").slice(-2).sort(), ["moai", "tank"]);
  assert.deepEqual(by("pow").slice(0, 2).sort(), ["moai", "tank"]);
  assert.equal(by("jmp")[0], "flummi");
  const n = charById("npc"); assert.ok(n.spd === n.jmp && n.jmp === n.pow, "NPC ist überall gleich");
  const rest = CHARS.filter(c => c !== n), mean = rest.reduce((s, c) => s + c.spd + c.jmp + c.pow, 0) / rest.length / 3;
  assert.ok(Math.abs(n.spd - mean) < 0.01, `NPC ${n.spd}, Durchschnitt der anderen ${mean.toFixed(3)}`);
});
