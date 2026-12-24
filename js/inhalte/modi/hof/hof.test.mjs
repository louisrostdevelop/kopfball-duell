// Hof der Freunde-Serie: spielt sich wie das Stadion und meldet ein Fenster erst, wenn das Tor online sicher ist
import { test } from "node:test";
import assert from "node:assert/strict";
import { newMatch, tick } from "../../../core/physics.js";
import { W } from "../../../content/config.js";
import { SERIE_SIEGE } from "../../../core/modi.js";

const spiel = (arena, serie, seed = 5) => newMatch({ chars: ["kalle", "yuki"], arena, dur: 40, seed, bots: [2, 2], rules: { obs: "off", ...(serie && { serie }) } });
const FINALE = { n: 2 * SERIE_SIEGE - 2, a: SERIE_SIEGE - 1, b: SERIE_SIEGE - 1 }, VORHERSAGE = 11;   // MAX_PRED in js/app/rbnet.js und der Takt selbst

test("Der Hof ändert nichts am Spiel: Takt für Takt wie im Stadion", () => {
  const a = spiel("hof", FINALE), b = spiel("stadion");
  for (let n = 0; n < 60 * 45; n++) { tick(a, [{}, {}]); tick(b, [{}, {}]); if (n % 60 === 0) assert.deepEqual([a.p, a.b, a.s, a.t], [b.p, b.b, b.s, b.t], "Takt " + n); }
});

test("Finale: Fenster erst, wenn die Vorhersage das Tor nicht mehr zurücknehmen kann, je Tor genau eines", () => {
  const st = spiel("hof", FINALE), klang = []; Object.assign(st, { ph: "play", pt: 0, bot: null }); st.ev.length = 0;
  let tor = -1;
  for (let n = 0; n < 60 * 12; n++) {
    if (n === 20 || n === 420) Object.assign(st.b, { x: W - 60, y: 560, vx: 900, vy: 0 });
    tick(st, [{}, {}]);
    for (const e of st.ev.splice(0)) { if (e.t === "goal") { tor = n; assert.equal(st.ix.arena.tore, st.s[0] + st.s[1] - 1, "noch nicht gezählt"); } if (e.k === "hof-fenster") klang.push(n - tor); }
  }
  assert.equal(st.s[0], 2); assert.equal(klang.length, 2); assert.equal(st.ix.arena.tore, 2);
  for (const k of klang) assert.ok(k > VORHERSAGE && k < 60, `${k} Takte nach dem Tor`);
});

test("Matchball und Laterne melden sich einmal im ersten Countdown", () => {
  for (const [serie, soll] of [[{ n: 3, a: 2, b: 1 }, []], [{ n: 5, a: SERIE_SIEGE - 1, b: 1 }, ["hof-matchball"]], [FINALE, ["hof-laterne"]]]) {
    const st = spiel("hof", serie), k = []; for (let n = 0; n < 300; n++) { tick(st, [{}, {}]); for (const e of st.ev.splice(0)) if (e.t === "modus") k.push(e.k); }
    assert.deepEqual(k.filter(x => x !== "hof-fenster"), soll);
  }
});
