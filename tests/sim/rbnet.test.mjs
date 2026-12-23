// Anbindung des Rollbacks an die App (app/rbnet.js): was vom vorigen Tor übrig bleiben darf
import { test } from "node:test";
import assert from "node:assert/strict";
import { newMatch, skipCelebration } from "../../js/core/physics.js";
import { provide } from "../../js/app/services.js";
import { App } from "../../js/app/state.js";
import { netState, rbFrame, rbForce, startRb } from "../../js/app/rbnet.js";

test("Nach dem Anstoß ist die Wiederholung des vorigen Tors weg: ein Tor nur aus einer Korrektur zeigt nicht den alten Schützen", () => {
  const quiet = new Proxy({}, { get: () => () => {} });
  provide({ audio: quiet, net: { send() {}, isOpen: () => true }, input: new Proxy({ getInput: () => ({}) }, { get: (o, k) => o[k] || (() => {}) }) });
  const st = newMatch({ chars: ["kalle", "yuki"], arena: "stadion", dur: 60, pus: false, golden: false, rules: {}, seed: 1 });
  st.ph = "goal"; st.pt = 1; st.s = [1, 0]; skipCelebration(st);
  Object.assign(App, { mode: "host", mid: "m", names: ["A", "B"], cfg: {}, maxDef: 0 });
  const rb = startRb({ ep: 1, st: netState(st), delay: 2 });
  App.replay = [{}];   // vom Tor davor
  const run = n => { for (let k = 0; k < n; k++) { rb.peer.onMessage({ t: "ri", mid: "m:1", f: rb.peer.session.remoteTop + 1, v: [0, 0], k: rb.peer.session.localTop, fr: rb.peer.frame, ad: 0 }); rbFrame(1 / 60); } };
  run(5); assert.equal(App.st.ph, "goal"); assert.ok(App.replay, "Jubel läuft noch");
  run(40); assert.equal(App.st.ph, "ko"); assert.equal(App.replay, null);
  rbForce(s => { s.ph = "goal"; s.pt = 2; s.s = [1, 1]; }); run(3);
  assert.equal(App.st.ph, "goal"); assert.equal(App.replay, null, "loop.js zeigt weder Wiederholung noch Standbild");
});
