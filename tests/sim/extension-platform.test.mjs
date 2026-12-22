// Plattform Chrome-Erweiterung (js/adapters/platform/extension.js) mit gefälschtem chrome und nachgebauter Brücke
// (postMessage): Token, Fehlercodes wie turnstile.js, Pause nach Fehlern im Hintergrund, iframe neu laden bei einem
// Klick mitten im Spiel. Updates: tests/e2e/extension.test.mjs (brauchen echte Tabs, Sperren und Cache), hier nur, wie
// lange der Merkzettel zum Wiederöffnen gilt (extension/background.js).
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { bridgeCaptcha, extensionPlatform } from "../../js/adapters/platform/extension.js";
import { origin } from "../../js/app/track.js";

const URL_ = "https://headstars.app/captcha.html", ORIGIN = "https://headstars.app";

// Virtuelle Zeit: Je setTimeout läuft einmal der früheste Zeitgeber, sobald alle Promises abgearbeitet sind. So zählt nur
// die Reihenfolge der Fristen, nicht wie ausgelastet der Rechner ist.
const real = { setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
let time = 0;
beforeEach(() => {
  const timers = new Map();
  let id = 0;
  time = 0;
  globalThis.setTimeout = (f, ms = 0) => {
    timers.set(++id, { at: time + ms, f });
    setImmediate(() => {
      const [first] = [...timers].sort(([, a], [, b]) => a.at - b.at);
      if (!first) return;
      timers.delete(first[0]); time = first[1].at; first[1].f();
    });
    return id;
  };
  globalThis.clearTimeout = k => { timers.delete(k); };
});
afterEach(() => { Object.assign(globalThis, real); });

// Seite mit iframes: jede Brücke meldet sich nach dem Laden (loaded) und antwortet je Anfrage mit bridge
function page(bridge, loaded = emit => emit({ t: "captcha-ready" })) {
  const listeners = [], frames = [];
  let clock = 0;
  const win = { addEventListener: (t, f) => { if (t === "message") listeners.push(f); } };
  const emit = (frame, data, from = ORIGIN) => setTimeout(() => { for (const f of listeners) f({ origin: from, source: frame.contentWindow, data }); }, 0);
  const doc = {
    createElement: () => {
      const loads = [];
      const f = {
        style: {}, removed: false, sent: [],
        addEventListener: (t, cb) => { if (t === "load") loads.push(cb); },
        remove() { this.removed = true; },
      };
      f.contentWindow = { postMessage: (msg, target) => { f.sent.push({ msg, target }); bridge(f, msg, d => emit(f, d)); } };
      f.load = () => loads.forEach(cb => cb());
      return f;
    },
    body: { appendChild: f => { frames.push(f); setTimeout(() => { f.load(); loaded((d, from) => emit(f, d, from)); }, 0); } },
  };
  return { win, doc, frames, emit, now: () => clock, tick: ms => { clock += ms; } };
}
const visible = f => f.style.visibility === "visible";
const live = frames => frames.filter(f => !f.removed);

test("Token über die Brücke: nur an headstars.app, iframe bleibt versteckt", async () => {
  const p = page((f, msg, reply) => reply({ t: "captcha-token", token: "tok" + msg.nonce, nonce: msg.nonce }));
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key");
  assert.equal(await get(), "tok1");
  assert.equal(await get({ user: true }), "tok2");
  assert.equal(p.frames.length, 1, "ein iframe für alle Anfragen");
  const f = p.frames[0];
  assert.equal(f.src, URL_);
  assert.deepEqual(f.sent.map(s => s.target), [ORIGIN, ORIGIN]);
  assert.equal(f.style.visibility, "hidden");
  assert.match(f.style.cssText, /width:332px/);
  assert.match(f.style.cssText, /height:80px/);
});

test("fremde Herkunft, fremdes Fenster und falsche Nonce werden überhört", async () => {
  const p = page((f, msg, reply) => {
    p.emit(f, { t: "captcha-token", token: "falsch", nonce: msg.nonce }, "https://evil.example");
    p.emit({ contentWindow: {} }, { t: "captcha-token", token: "fremd", nonce: msg.nonce });
    reply({ t: "captcha-token", token: "alt", nonce: msg.nonce + 99 });
    reply({ t: "captcha-token", token: "echt", nonce: msg.nonce });
  });
  assert.equal(await bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key")(), "echt");
});

test("Fehlercodes der Brücke wie im Web-Adapter; captcha_blocked meldet onBlocked", async () => {
  let code = "captcha_blocked", blocked = 0;
  const p = page((f, msg, reply) => reply({ t: "captcha-error", code, nonce: msg.nonce }));
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key", { onBlocked: () => { blocked++; } });
  await assert.rejects(get({ user: true }), /^Error: captcha_blocked$/);
  assert.equal(blocked, 1);
  for (code of ["captcha", "captcha_timeout", "captcha_load_timeout", "captcha_no_key"]) await assert.rejects(get({ user: true }), new RegExp(`^Error: ${code}$`));
  assert.equal(blocked, 1);
});

test("im Hintergrund gescheitert: Pause (captcha_backoff), wächst, auf Knopfdruck trotzdem; Erfolg setzt zurück", async () => {
  let fail = true;
  const p = page((f, msg, reply) => reply(fail ? { t: "captcha-error", code: "captcha", nonce: msg.nonce } : { t: "captcha-token", token: "ok", nonce: msg.nonce }));
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key");
  await assert.rejects(get(), /^Error: captcha$/);
  await assert.rejects(get(), /^Error: captcha_backoff$/);
  const asked = p.frames[0].sent.length;
  p.tick(60000);
  await assert.rejects(get(), /^Error: captcha$/, "nach 60 s wieder ein Versuch");
  p.tick(60000);
  await assert.rejects(get(), /^Error: captcha_backoff$/, "zweite Pause doppelt so lang");
  assert.equal(p.frames[0].sent.length, asked + 1, "in der Pause keine Anfrage an die Brücke");
  fail = false;
  assert.equal(await get({ user: true }), "ok", "Knopfdruck wartet keine Pause ab");
  fail = true;
  await assert.rejects(get(), /^Error: captcha$/);
  p.tick(60000);
  fail = false;
  assert.equal(await get(), "ok", "nach Erfolg wieder 60 s");
});

test("Fehler auf Knopfdruck: keine Pause", async () => {
  let fail = true;
  const p = page((f, msg, reply) => reply(fail ? { t: "captcha-error", code: "captcha", nonce: msg.nonce } : { t: "captcha-token", token: "ok", nonce: msg.nonce }));
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key");
  await assert.rejects(get({ user: true }), /^Error: captcha$/);
  fail = false;
  assert.equal(await get(), "ok");
});

test("Klick nötig im Spiel: iframe neu laden, captcha_needs_click, danach Pause; nicht sichtbar", async () => {
  let inGame = true, seenVisible = false;
  const p = page((f, msg, reply) => {
    reply({ t: "captcha-show" });
    setTimeout(() => { seenVisible ||= visible(f); reply({ t: "captcha-hide" }); reply({ t: "captcha-token", token: "klick", nonce: msg.nonce }); }, 5);
  });
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key", { allowInteraction: () => !inGame });
  await assert.rejects(get(), /^Error: captcha_needs_click$/);
  assert.equal(p.frames.length, 1);
  assert.ok(p.frames[0].removed, "alte Brücke weg (bricht ihre Prüfung ab)");
  assert.ok(!visible(p.frames[0]));
  await assert.rejects(get(), /^Error: captcha_backoff$/);
  assert.equal(p.frames.length, 1, "in der Pause kein neues iframe");
  await new Promise(r => { setTimeout(r, 20); });   // späte Antwort der alten Brücke ändert nichts
  // Knopfdruck: neue Brücke, Kästchen sichtbar bis hide
  assert.equal(await get({ user: true }), "klick");
  assert.equal(live(p.frames).length, 1);
  assert.ok(seenVisible, "zwischen show und hide sichtbar");
  assert.ok(!visible(p.frames[1]), "nach hide wieder versteckt");
  inGame = false;
  assert.equal(await get(), "klick", "im Menü darf das Kästchen erscheinen, ohne Pause nach Knopfdruck-Erfolg");
});

test("Brücke antwortet nicht: nach 150 s captcha_timeout, danach frisch laden", async () => {
  let answer = false;
  const p = page((f, msg, reply) => { if (answer) reply({ t: "captcha-token", token: "spaet", nonce: msg.nonce }); });
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key");
  await assert.rejects(get({ user: true }), /^Error: captcha_timeout$/);
  assert.equal(time, 150000);
  assert.ok(p.frames[0].removed);
  answer = true;
  assert.equal(await get({ user: true }), "spaet");
  assert.equal(p.frames.length, 2);
});

test("Brücke meldet sich nicht (Fehlerseite: load ohne captcha-ready): nach 20 s captcha_load_timeout, danach frisch laden", async () => {
  let up = false;
  const p = page((f, msg, reply) => reply({ t: "captcha-token", token: "da", nonce: msg.nonce }),
    emit => emit({ t: "captcha-ready" }, up ? undefined : "https://evil.example"));
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key");
  await assert.rejects(get({ user: true }), /^Error: captcha_load_timeout$/);
  assert.equal(time, 20000);
  assert.deepEqual(p.frames[0].sent, [], "ohne captcha-ready keine Anfrage");
  assert.ok(p.frames[0].removed);
  up = true;
  assert.equal(await get({ user: true }), "da");
  assert.equal(p.frames.length, 2);
});

test("Anfragen laufen nacheinander", async () => {
  let open = 0, most = 0;
  const p = page((f, msg, reply) => { open++; most = Math.max(most, open); setTimeout(() => { open--; reply({ t: "captcha-token", token: "t" + msg.nonce, nonce: msg.nonce }); }, 2); });
  const get = bridgeCaptcha({ doc: p.doc, win: p.win, url: URL_, now: p.now })("key");
  assert.deepEqual(await Promise.all([get(), get(), get({ user: true })]), ["t1", "t2", "t3"]);
  assert.equal(most, 1);
});

test("Plattform: feste Adresse, Seiten auf headstars.app, keine Installation", async () => {
  const pl = extensionPlatform({ chrome: {}, doc: {}, win: { addEventListener() {} } });
  assert.equal(pl.publicUrl(), "https://headstars.app/");
  assert.equal(pl.siteBase(), "https://headstars.app/");
  assert.equal(pl.consentBeforeData, true, "vor dem ersten Klick auf „Spielen“ geht nichts raus");
  assert.equal(pl.standalone(), false);
  assert.equal(pl.installMode(), null);
  pl.start();
  await pl.promptInstall();
  pl.onInstallChange(() => assert.fail("nie"));
});

test("Nach dem Update: Merkzettel öffnet den Tab wieder, höchstens 60 s alt; danach ist er weg", async t => {
  const AT = 1e12, tab = { windowId: 7, index: 2, active: true, pinned: false }, opened = [];
  let installed, note = null;
  const old = { chrome: globalThis.chrome, caches: globalThis.caches };
  t.after(() => Object.assign(globalThis, old));
  globalThis.chrome = {
    action: { onClicked: { addListener() {} } },
    runtime: { onInstalled: { addListener: f => { installed = f; } }, getURL: p => "chrome-extension://x/" + p },
    tabs: { create: async o => { opened.push(o); } },
  };
  globalThis.caches = { match: async () => note && new Response(JSON.stringify(note)), delete: async () => { note = null; } };
  await import("../../extension/background.js");
  const after = async ms => {
    note = { at: AT, tab }; opened.length = 0;
    t.mock.method(Date, "now", () => AT + ms);
    await installed({ reason: "update" });
    assert.equal(note, null, "Merkzettel verbraucht");
    return opened;
  };
  assert.deepEqual(await after(60000), [{ url: "chrome-extension://x/index.html", ...tab }]);
  assert.deepEqual(await after(60001), []);
});

test("Statistik: die Erweiterung ist eine eigene Quelle", () => {
  const at = href => new URL(href);
  assert.deepEqual(origin(at("chrome-extension://abcdefghijklmnopabcdefghijklmnop/index.html"), ""), { src: "chrome-extension", ref: "direct" });
  assert.deepEqual(origin(at("chrome-extension://abcdefghijklmnopabcdefghijklmnop/index.html?src=reddit"), ""), { src: "chrome-extension", ref: "direct" });
  assert.deepEqual(origin(at("https://headstars.app/?src=reddit"), ""), { src: "reddit", ref: "direct" }, "Webseite unverändert");
  assert.deepEqual(origin(at("https://headstars.app/"), "https://www.google.com/"), { ref: "google" });
});
