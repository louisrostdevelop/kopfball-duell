// Netz-Hilfen: Ping-Auswertung, Grenze für den Verbindungs-Check, Statistik aus fremden Zuständen säubern
import { test } from "node:test";
import assert from "node:assert/strict";
const { cleanStats, insist, lifeSign, pingStats, pingBars, netTooBad, NET_CHECK } = await import("../../js/app/netcode.js");
const P = await import("../../js/core/physics.js");

test("Ping: Median und Schwankung, Balken, Grenze für den Verbindungs-Check", () => {
  assert.equal(pingStats([]), null);
  assert.deepEqual(pingStats([40, 42, 300, 41, 43]), { ms: 42, jitter: 52 }, "ein Ausreißer verschiebt den Median nicht");
  assert.equal(pingBars({ ms: 30, jitter: 5 }), 4);
  assert.equal(pingBars({ ms: 90, jitter: 5 }), 3);
  assert.equal(pingBars({ ms: 90, jitter: 40 }), 2, "Schwankung kostet Balken");
  assert.equal(pingBars({ ms: 220, jitter: 0 }), 1);
  assert.equal(pingBars(null), 0);
  assert.equal(netTooBad(null), true, "keine Antwort = zu schlecht");
  assert.equal(netTooBad({ ms: NET_CHECK.badMs - 20, jitter: 10 }), false);
  assert.equal(netTooBad({ ms: NET_CHECK.badMs - 20, jitter: 30 }), true);
});

test("Statistik säubern: zwei Einträge, nur ganze Zahlen ≥ 0, kein HTML", () => {
  const keys = Object.keys(P.mkStats());
  const s = cleanStats([{ goals: "<img src=x>", shots: 3.7, heads: -2 }, null, { goals: 99 }]);
  assert.equal(s.length, 2);
  for (const e of s) { assert.deepEqual(Object.keys(e), keys); for (const k of keys) assert.ok(Number.isInteger(e[k]) && e[k] >= 0, k + " = " + e[k]); }
  assert.equal(s[1].goals, 0, "fehlender Eintrag = leer");
  assert.deepEqual(cleanStats("x"), [P.mkStats(), P.mkStats()]);
});

// Lebenszeichen: Pakete alle 33 ms, inputs(ms) = neue Eingaben im Paket; liefert die längste Stille (ms) wie watchNet sie sieht
const silence = (ms, inputs, last = 0) => { let max = 0; for (let now = 33; now <= ms; now += 33) { last = lifeSign(last, now, inputs(now)); max = Math.max(max, now - last); } return max; };
test("Lebenszeichen: nur neue Eingaben zählen; eingefroren oder tröpfelnd gilt als weg", () => {
  assert.ok(silence(60000, () => 2) < 100, "normales Spiel");
  assert.ok(silence(60000, now => (Math.floor(now / 1000) % 2 ? 1 : 0)) < 2000, "halbes Tempo, stockend (langsames Gerät): lebt");
  assert.ok(silence(20000, () => 0) > 15000, "Pakete ohne neue Eingaben: weg");
  assert.ok(silence(40000, now => (now % 6600 < 33 ? 1 : 0)) > 15000, "alle 6,6 s eine Eingabe: weg");
  assert.ok(silence(10000, now => (now < 5000 ? 0 : 2)) < 5100, "5 s Aussetzer: lebt weiter");
  let last = 0; for (let now = 5000; now <= 7000; now += 33) last = lifeSign(last, now, 2);
  assert.equal(7000 - last < 100, true, "danach in 2 s wieder aufgeholt");
});

test("Kurze Meldung (Anpfiff, Abbruch): über einen Netzausfall wiederholen, ein Nein des Servers gilt", async () => {
  const run = async errs => { let n = 0; const r = await insist(async () => { const e = errs[n++]; if (e) throw e; return "ok"; }, [1, 1, 1]); return [r, n]; };
  const net = { status: 0, code: "offline" };
  assert.deepEqual(await run([net, { status: 503 }, null]), ["ok", 3]);
  assert.deepEqual(await run([{ status: 400, code: "rate_limited" }, null]), ["ok", 2]);
  assert.deepEqual(await run([{ status: 400, code: "too_late" }, null]), [null, 1]);
  assert.deepEqual(await run([net, net, net, net, net]), [null, 4], "hört auf");
});
