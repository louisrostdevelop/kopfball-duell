// Vermittlungsserver weg: der Host meldet sich mit wachsender Pause neu an, statt mehrmals je Sekunde
import { test, mock } from "node:test";
import assert from "node:assert/strict";

let up = true; const peers = [];
class Peer {
  constructor() { this.h = {}; this.destroyed = false; this.tries = []; peers.push(this); setTimeout(() => this.emit("open"), 50); }
  on(e, f) { (this.h[e] = this.h[e] || []).push(f); }
  emit(e, ...a) { (this.h[e] || []).forEach(f => f(...a)); }
  // wie PeerJS: scheitert die Verbindung, kommen Fehler und „disconnected“ sofort wieder
  reconnect() { this.tries.push(Date.now()); setTimeout(() => { if (up) this.emit("open"); else { this.emit("error", { type: "network" }); this.emit("disconnected"); } }, 250); }
  destroy() { this.destroyed = true; }
}
globalThis.window = { Peer };
const online = new Set();   // Browser meldet wieder Netz
globalThis.addEventListener = (e, f) => { if (e === "online") online.add(f); };
globalThis.removeEventListener = (e, f) => { online.delete(f); };
const net = await import("../../js/adapters/net/peerjs.js");

test("Pause verdoppelt sich bis 10 s, mit etwas Zufall", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 50].map(n => net.retryPause(n, 0.5)), [300, 600, 1200, 2400, 4800, 9600, 10000, 10000]);
  assert.ok(net.retryPause(3, 0) < net.retryPause(3, 1), "Zufall");
});

test("Host, Vermittlungsserver 60 s weg: höchstens ein Dutzend Versuche, danach wieder da und von vorn", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const run = ms => { for (let i = 0; i < ms; i += 50) mock.timers.tick(50); };
  const errs = []; let ready = 0;
  net.host({ onReady: () => { ready++; }, onError: (type, wasOpen) => errs.push([type, wasOpen]) }, { code: "abcd" });
  run(100); const p = peers.at(-1);
  up = false; p.emit("disconnected"); run(60000);
  assert.ok(p.tries.length >= 5 && p.tries.length <= 12, "Versuche: " + p.tries.length);
  assert.deepEqual(errs[0], ["network", true], "Raum war schon offen");
  up = true; run(13000); assert.equal(ready, 2, "wieder angemeldet, derselbe Raum");
  const n = p.tries.length; up = false; p.emit("disconnected"); run(500);
  assert.equal(p.tries.length, n + 1, "nach dem Erfolg wieder mit kurzer Pause");
  // In die Pause zwischen zwei Versuchen: läuft gerade einer (250 ms, bei etwa jedem 25. Lauf), wartet niemand auf „online“
  run(30000); for (let i = 0; i < 20 && !online.size; i++) run(50);
  const k = p.tries.length; [...online].forEach(f => f());
  assert.equal(p.tries.length, k + 1, "Netz wieder da: sofort"); assert.equal(online.size, 0);
  const z = p.tries.length; net.close(); run(20000); assert.ok(p.tries.length === z, "Raum zu: keine Versuche mehr");
  mock.timers.reset();
});
