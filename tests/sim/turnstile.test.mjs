// Captcha-Adapter (js/adapters/server/turnstile.js) mit nachgebautem Turnstile: Skript nur einmal, Kästchen wird wieder
// entfernt, im Spiel kein Klick-Kästchen (die Anfrage wartet bis zum Menü), nur ein echter Ladefehler gilt als Werbeblocker.
import { test } from "node:test";
import assert from "node:assert/strict";

const T = "../../js/adapters/server/turnstile.js";
let script = "ok", mode = "ok", renders = 0, removed = 0, boxes = 0;
const scripts = [];
let box = null, opts = null;
const tick = ms => new Promise(r => { setTimeout(r, ms); });
const fakeTs = {
  render(b, o) {
    renders++; box = b; opts = o;
    setTimeout(() => {
      if (mode === "ok") o.callback("tok");
      else if (mode === "hold") o["before-interactive-callback"]();   // Klick nötig, noch nicht gelöst
      else if (mode === "fail") o["error-callback"]();
      else { o["before-interactive-callback"](); setTimeout(() => o.callback("tok-klick"), 0); }   // Klick nötig, dann gelöst
    }, 0);
    return "w" + renders;
  },
  remove() { removed++; },
};
globalThis.window = {};
globalThis.document = {
  createElement: () => ({ style: {}, remove() { if (this.inBody) boxes--; } }),
  head: {
    appendChild: s => {
      scripts.push(s);
      if (script === "ok") setTimeout(() => { window.turnstile = fakeTs; s.onload(); }, 0);
      else if (script === "fail") setTimeout(() => s.onerror(), 0);   // "hang": lädt nie
    },
  },
  body: { appendChild: b => { b.inBody = true; boxes++; } },
};

test("Skript lädt nicht (Werbeblocker): Fehler; nächster Versuch hängt ein neues Skript an", async () => {
  script = "fail";
  const { turnstileToken } = await import(T + "?laden");
  const get = turnstileToken("key");
  await assert.rejects(get({ user: true }), /captcha_blocked/);
  script = "ok";
  assert.equal(await get({ user: true }), "tok");
  assert.equal(scripts.length, 2);
});

test("Token holen, Kästchen danach entfernt; Skript schon da: nicht nochmal laden", async () => {
  const { turnstileToken } = await import(T);
  mode = "ok"; renders = 0; removed = 0; scripts.length = 0;
  assert.equal(await turnstileToken("key")(), "tok");
  assert.deepEqual([renders, removed, boxes, scripts.length], [1, 1, 0, 0]);
});

test("Klick nötig im Spiel: Kästchen versteckt, die Anfrage wartet; im Menü steht es am genannten Platz und ist lösbar", async () => {
  const { turnstileToken } = await import(T);
  mode = "hold"; renders = 0; removed = 0;
  let place = null, move = null, off = 0, asks = 0;
  const waits = [], asked = [];
  const get = turnstileToken("key", { spot: o => { asked.push(o.asks); return place; }, onMove: cb => { move = cb; return () => { off++; }; }, onWaiting: on => waits.push(on), onAsk: () => asks++ });
  const p = get();
  await tick(20);
  assert.deepEqual([renders, boxes, waits], [1, 1, [true]]);
  assert.match(box.style.cssText, /visibility:hidden/);
  place = { size: "flexible", left: 40, top: 90 }; move();
  assert.match(box.style.cssText, /left:40px;top:90px/); assert.doesNotMatch(box.style.cssText, /hidden/);
  place = null; move();
  assert.match(box.style.cssText, /visibility:hidden/, "wieder im Spiel");
  assert.equal(renders, 1, "Verstecken fängt die Prüfung nicht neu an");
  opts["timeout-callback"](); opts["before-interactive-callback"]();   // Turnstile stellt die Aufgabe nach Ablauf selbst neu
  assert.deepEqual(waits, [true]);
  get.now();
  assert.equal(asks, 1, "jemand wartet jetzt darauf: zählt als Knopfdruck"); assert.equal(asked.at(-1), true);
  place = { size: "compact", left: 5, top: 5 }; move();
  assert.equal(renders, 2, "andere Größe: neu gezeichnet"); assert.equal(opts.size, "compact");
  opts["before-interactive-callback"]();
  opts.callback("tok-spaet");
  assert.equal(await p, "tok-spaet");
  assert.deepEqual([removed, boxes, off, waits], [2, 0, 1, [true, false]]);
});

test("Klick nötig im Menü: Kästchen bleibt, bis gelöst", async () => {
  const { turnstileToken } = await import(T + "?menue");
  mode = "click";
  assert.equal(await turnstileToken("key")(), "tok-klick");
});

test("onWaiting meldet nur einen nötigen Klick (Captcha-Brücke)", async () => {
  const { turnstileToken } = await import(T + "?bruecke");
  let shown = 0;
  const get = turnstileToken("key", { onWaiting: on => { if (on) shown++; } });
  mode = "fail";
  await assert.rejects(get({ user: true }), /^Error: captcha$/);
  mode = "click";
  assert.equal(await get({ user: true }), "tok-klick", "zweite Anfrage sofort, ohne captcha_backoff");
  assert.equal(shown, 1);
});
