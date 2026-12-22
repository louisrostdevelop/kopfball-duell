// Ton: ein stummer Bereich ist wirklich still (auch der Hall), bleibt es nach Neuladen, Spiel, Hintergrund; wieder an =
// Menü-Musik läuft. Regler je Bereich in Einstellungen und Pause. Gemessen am Ausgang (Analyser vor dem Lautsprecher).
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { start, openPage, click, pickMode, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

// Hängt einen Analyser an alles, was in den Lautsprecher geht; __peak(ms): lautester Wert in diesem Zeitraum
const tap = () => {
  const orig = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dst, ...r) {
    if (dst instanceof AudioDestinationNode && !window.__tap) { const a = this.context.createAnalyser(); a.fftSize = 2048; orig.call(this, a); window.__tap = a; }
    return orig.call(this, dst, ...r);
  };
  window.__peak = ms => new Promise(res => {
    let m = 0; const b = new Float32Array(2048), t0 = performance.now();
    const f = () => { window.__tap.getFloatTimeDomainData(b); for (const v of b) m = Math.max(m, Math.abs(v)); if (performance.now() - t0 < ms) setTimeout(f, 20); else res(m); };
    f();
  });
};
// LOUD: die Menü-Musik liegt seit dem Abgleich der Töne 5 dB tiefer (Spitze um 0,08 statt 0,14)
const QUIET = 1e-3, LOUD = 0.03;
const AREAS = ["all", "music", "game", "crowd", "menu"];
/** Regler setzen wie gezogen: input beim Ziehen, change beim Loslassen */
const drag = (page, host, area, v) => page.evaluate(([h, a, x]) => {
  const r = document.querySelector(`#${h} [data-area=${a}] input`); r.value = x;
  r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true }));
}, [host, area, v]);
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem("kopfball-duell-save-v2")));
const unlock = async page => { await page.mouse.click(5, 5); await page.waitForTimeout(400); };
const reload = async page => { await page.reload(); await page.waitForSelector("#loading.done", { state: "attached", timeout: 8000 }); await page.waitForTimeout(300); await unlock(page); };

test("Musik und Soundeffekte stummschalten", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [tap] });
  const peak = () => page.evaluate(() => window.__peak(1200));
  const audio = () => page.evaluate(() => window.__kdAudio());
  const mute = (a, wait = 1200) => click(page, `#setVol [data-area=${a}] .volmute`, wait);
  const silent = (a, area) => assert.ok(a.vol[area].every(x => x === 0), `${area}: alle Wege stumm, auch der Hall: ` + JSON.stringify(a.vol));

  await unlock(page);
  assert.ok(await peak() > LOUD, "Menü-Musik läuft");

  await click(page, "#btnSettings", 300); await click(page, "#setTabs [data-tab=sound]", 300);
  await mute("music");
  silent(await audio(), "music");
  assert.ok(await peak() < QUIET, "Musik sofort still (auch kein Hall)");

  for (const x of ["game", "crowd", "menu"]) { await mute(x); silent(await audio(), x); }
  // Klick-Sound bei aus: nichts zu hören, auch nicht der Hall
  await page.evaluate(() => { setTimeout(() => document.querySelector("#setTabs button").click(), 50); });
  assert.ok(await peak() < QUIET, "Soundeffekte aus: still");
  await click(page, "#scr-settings [data-back]", 400);
  assert.ok(await peak() < QUIET, "zurück im Menü: still");

  // Neu laden: bleibt aus
  await reload(page);
  for (const x of ["music", "game", "crowd", "menu"]) silent(await audio(), x);
  assert.ok(await peak() < QUIET, "nach Neuladen still");

  // Spiel und zurück ins Menü: bleibt aus
  await click(page, "#btnPlay", 200); await click(page, "#btnKickoff", 1500);
  assert.ok(await peak() < QUIET, "im Spiel still");
  await page.keyboard.press("Escape"); await page.waitForTimeout(200); await click(page, "#btnQuit", 600);
  assert.equal(await page.evaluate(() => window.__kd.screen), "home");
  assert.ok(await peak() < QUIET, "nach dem Spiel still");

  // Hintergrund und zurück: bleibt aus
  const vis = h => page.evaluate(hid => { Object.defineProperty(document, "hidden", { value: hid, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, h);
  await vis(true); await page.waitForTimeout(200); await vis(false); await page.waitForTimeout(300);
  assert.ok(await peak() < QUIET, "nach Hintergrund still");

  // Wieder an: Menü-Musik läuft, Soundeffekte sind zu hören
  await click(page, "#btnSettings", 300); await click(page, "#setTabs [data-tab=sound]", 300);
  await mute("music", 600);
  assert.ok(await peak() > LOUD, "Musik wieder an: läuft");
  await mute("music"); await mute("menu", 2000);
  assert.ok((await audio()).vol.menu.every(x => x === 1), "alter Wert, auch der Hall");
  await page.evaluate(() => { setTimeout(() => document.querySelector("#setTabs button").click(), 50); });
  assert.ok(await peak() > QUIET, "Soundeffekte wieder an: Klick zu hören");
  assert.deepEqual(errors, []);
});

test("Schalter von früher: aus bleibt nach dem Update stumm", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [tap], save: { sfx: false, music: true } });
  await unlock(page);
  let v = (await page.evaluate(() => window.__kdAudio())).vol;
  assert.deepEqual(AREAS.map(a => v[a][0]), [1, 1, 0, 0, 0]);
  await click(page, "#btnSettings", 200); await click(page, "#setTabs [data-tab=sound]", 200);
  assert.deepEqual(await page.$$eval("#setVol output", o => o.map(x => x.textContent)), ["100 %", "100 %", "0 %", "0 %", "0 %"]);
  await click(page, "#setVol [data-area=menu] .volmute", 300);
  await reload(page);
  v = (await page.evaluate(() => window.__kdAudio())).vol;
  assert.deepEqual(AREAS.map(a => v[a][0]), [1, 1, 0, 0, 1], "eigene Wahl gilt weiter, der alte Schalter nicht mehr");
  assert.deepEqual(errors, []);
});

test("Pegel je Bereich: der Regler ändert nur seinen Bereich, 50 % klingt halb so laut, 0 ist still", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [tap] });
  await unlock(page);
  await click(page, "#btnSettings", 200); await click(page, "#setTabs [data-tab=sound]", 200);
  await page.waitForTimeout(1500);   // Aufnahmen geladen
  // Töne direkt am Mischpult (dieselbe Modul-Instanz wie im Spiel), immer dieselbe Zufallsfolge
  const level = (kind, v) => page.evaluate(async ([k, x]) => {
    const A = await import("/js/adapters/audio/webaudio.js"), R = Math.random; Math.random = () => 0.5;
    const p = window.__rms(900); A.sfx(k, x); Math.random = R; return p;
  }, [kind, v]);
  await page.evaluate(() => { window.__rms = ms => new Promise(res => {   // lautestes Fenster (43 ms) in dB
    let m = 0; const b = new Float32Array(2048), t0 = performance.now();
    const f = () => { window.__tap.getFloatTimeDomainData(b); let e = 0; for (const v of b) e += v * v; m = Math.max(m, e / b.length); if (performance.now() - t0 < ms) setTimeout(f, 5); else res(10 * Math.log10(m + 1e-12)); };
    f(); }); });
  await drag(page, "setVol", "music", 0); await page.waitForTimeout(1500);
  const SOUND = { game: ["whistle1", 1], crowd: ["ohh", 1], menu: ["levelup", 1] };
  for (const [area, s] of Object.entries(SOUND)) {
    const full = await level(...s); await page.waitForTimeout(900);
    assert.ok(full > -45, `${area}: zu hören (${full})`);
    for (const other of Object.keys(SOUND).filter(x => x !== area)) await drag(page, "setVol", other, 0);
    await page.waitForTimeout(300);
    const alone = await level(...s); await page.waitForTimeout(900);
    assert.ok(Math.abs(alone - full) < 2, `${area}: andere Regler lassen ihn in Ruhe (${full} → ${alone})`);
    await drag(page, "setVol", area, 50); await page.waitForTimeout(3300);   // Beispielton ausklingen lassen
    const half = await level(...s); await page.waitForTimeout(900);
    assert.ok(full - half > 7.5 && full - half < 12.5, `${area}: 50 % = rund -10 dB (${full} → ${half})`);
    await drag(page, "setVol", area, 0); await page.waitForTimeout(1500);
    assert.ok(await level(...s) < -60, `${area}: 0 % ist still`);
    for (const x of Object.keys(SOUND)) await drag(page, "setVol", x, 100);
    await page.waitForTimeout(3300);
  }
  // Gegner gefunden: klingt wie das Level-Up, auch wenn die Menü-Töne stumm sind
  const up = await level("levelup"); await page.waitForTimeout(900);
  await drag(page, "setVol", "menu", 0); await page.waitForTimeout(300);
  const found = await level("found"); await page.waitForTimeout(900);
  assert.ok(Math.abs(found - up) < 1, `Gegner gefunden: gleicher Pegel, Menü stumm (${up} → ${found})`);
  await drag(page, "setVol", "menu", 100); await page.waitForTimeout(1500);
  await drag(page, "setVol", "all", 50); await page.waitForTimeout(1000);
  const v = (await page.evaluate(() => window.__kdAudio())).vol;
  assert.ok(Math.abs(20 * Math.log10(v.all[0]) + 10) < 0.1, "Gesamt 50 % = -10 dB");
  await drag(page, "setVol", "all", 0); await page.waitForTimeout(600);
  assert.ok(await level("goal", 1) < -60, "Gesamt 0 %: alles still");
  assert.deepEqual(errors, []);
});

test("Pausemenü: Ton mit einem Tipp, wirkt beim Ziehen, Weg zurück, bleibt nach Neuladen", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { init: [tap] });
  const vis = s => page.locator(s).isVisible(), vol = () => page.evaluate(() => window.__kdAudio().vol);
  await click(page, "#btnPlay", 200); await click(page, "#btnKickoff", 1500);
  await page.tap("#btnPause"); await page.waitForTimeout(500);
  await page.tap("#btnPauseSound"); await page.waitForTimeout(100);
  assert.ok(await vis("#pauseVol") && !(await vis("#btnResume")));
  assert.equal(await page.textContent("#pauseTitle"), "Ton");
  // echt gezogen: Finger auf dem Regler, Wert folgt sofort (vor dem Loslassen)
  const cdp = await page.context().newCDPSession(page), F = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  const r = await page.locator("#pauseVol [data-area=crowd] input").boundingBox(), y = r.y + r.height / 2;
  await F("touchStart", [[r.x + r.width - 15, y]]);
  for (let i = 1; i <= 10; i++) await F("touchMove", [[r.x + r.width - 15 - i * (r.width - 30) * 0.06, y]]);
  await page.waitForTimeout(100);
  const during = (await vol()).crowd[0];
  assert.ok(during > 0.1 && during < 0.4, "Publikum beim Ziehen schon leiser: " + during);
  await F("touchEnd", []); await page.waitForTimeout(200);
  const at = (await saved(page)).vol.crowd.v; assert.ok(at >= 35 && at <= 45, "gespeichert: " + at);
  // senkrecht wischen verstellt nichts
  await F("touchStart", [[r.x + 40, y]]); for (let i = 1; i <= 8; i++) await F("touchMove", [[r.x + 40 + i, y - i * 12]]); await F("touchEnd", []);
  await page.waitForTimeout(100);
  assert.equal((await saved(page)).vol.crowd.v, at, "Wischen zum Scrollen verstellt nichts");
  // stumm und zurück auf den alten Wert
  await page.tap("#pauseVol [data-area=crowd] .volmute"); assert.equal(await page.inputValue("#pauseVol [data-area=crowd] input"), "0");
  await page.tap("#pauseVol [data-area=crowd] .volmute"); assert.equal(await page.inputValue("#pauseVol [data-area=crowd] input"), String(at));
  await page.tap("#btnPauseSoundBack"); assert.ok(await vis("#btnResume"));
  await page.tap("#btnPauseSound"); await page.keyboard.press("Escape"); assert.ok(await vis("#btnResume"), "Escape: erst zurück zur Pause");
  await page.keyboard.press("Escape"); assert.equal(await page.evaluate(() => window.__kd.screen), null, "dann weiter");
  await page.keyboard.press("Escape"); assert.ok(await vis("#btnResume"), "Pause beginnt immer mit den Knöpfen");
  await reload(page);
  assert.ok(Math.abs((await vol()).crowd[0] - Math.pow(at / 100, 1.661)) < 0.01, "nach Neuladen gleich");
  assert.deepEqual(errors, []);
});

test("Langsam auf 0 gezogen: das Symbol holt den Wert vor dem Ziehen zurück", async () => {
  const { page, errors } = await openPage(env, VIEW.phone, { save: { vol: { game: { v: 80, off: false } } } });
  await click(page, "#btnSettings", 200); await click(page, "#setTabs [data-tab=sound]", 200);
  const val = a => page.inputValue(`#setVol-${a}`), mute = a => click(page, `#setVol [data-area=${a}] .volmute`, 50);
  const r = await page.locator("#setVol-game").boundingBox(), y = r.y + r.height / 2, at = v => r.x + 15 + (r.width - 30) * v / 100;
  // Maus, zwischendurch länger still gehalten als jede Tastenfolge
  await page.mouse.move(at(80), y); await page.mouse.down();
  for (const v of [60, 30, 10]) { await page.mouse.move(at(v), y, { steps: 3 }); await page.waitForTimeout(900); }
  await page.mouse.move(r.x - 5, y); await page.mouse.up(); await page.waitForTimeout(50);
  assert.equal(await val("game"), "0"); await mute("game"); assert.equal(await val("game"), "80", "Maus");
  // Finger
  const cdp = await page.context().newCDPSession(page), F = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(x => ({ x, y })) });
  await F("touchStart", [at(80)]);
  for (const v of [70, 60, 30, 10]) { await F("touchMove", [at(v)]); await page.waitForTimeout(900); }
  await F("touchMove", [r.x + 2]); await F("touchEnd", []); await page.waitForTimeout(50);
  assert.equal(await val("game"), "0"); await mute("game"); assert.equal(await val("game"), "80", "Finger");
  // nächster Zug zählt neu
  await page.mouse.move(at(80), y); await page.mouse.down(); await page.mouse.move(at(50), y, { steps: 3 }); await page.mouse.up();
  await page.mouse.down(); await page.mouse.move(r.x - 5, y, { steps: 3 }); await page.mouse.up();
  await mute("game"); assert.equal(await val("game"), "50", "neuer Zug, neuer Ausgangswert");
  assert.deepEqual(errors, []);
});

test("Controller in den Einstellungen: vom Stummknopf nach rechts immer auf den Regler derselben Zeile", async () => {
  for (const [w, h] of [[1280, 720], [1920, 1080], [780, 360], [390, 844]]) {
    const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h } });
    await click(page, "#btnSettings", 200); await click(page, "#setTabs [data-tab=sound]", 200);
    const got = await page.evaluate(async areas => {
      const { onPad } = await import("/js/ui/controls.js");
      return areas.map(a => { document.querySelector(`#setVol [data-area=${a}] .volmute`).focus(); onPad(15); return document.activeElement.id || document.activeElement.textContent; });
    }, AREAS);
    assert.deepEqual(got, AREAS.map(a => "setVol-" + a), `${w}x${h}`);
    assert.deepEqual(errors, []); await ctx.close();
  }
});

test("Regler mit Tastatur und Controller", async () => {
  const PAD = `window.__pad = null; navigator.getGamepads = () => [window.__pad];`;
  const { page, errors } = await openPage(env, VIEW.desktop, { init: [PAD] });
  const pad = async b => { for (const on of [true, false]) { await page.evaluate(([x, o]) => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: o && i === x, value: o && i === x ? 1 : 0 })) }; }, [b, on]); await page.waitForTimeout(120); } };
  const focus = () => page.evaluate(() => document.activeElement.id), val = a => page.inputValue(`#pauseVol-${a}`);
  await click(page, "#btnPlay", 200); await click(page, "#btnKickoff", 1200);
  // Tastatur: Enter öffnet, Pfeile verstellen, Escape zurück auf den Knopf
  await page.keyboard.press("Escape"); await page.focus("#btnPauseSound"); await page.keyboard.press("Enter");
  assert.equal(await focus(), "pauseVol-all");
  await page.keyboard.press("ArrowLeft"); await page.keyboard.press("ArrowLeft"); assert.equal(await val("all"), "90");
  assert.equal(await page.getAttribute("#pauseVol-all", "aria-valuetext"), "90 %");
  await page.keyboard.press("Escape"); assert.equal(await focus(), "btnPauseSound");
  // Controller: Start hält an, Steuerkreuz wählt, A öffnet; auf dem Regler verstellt links/rechts, A schaltet stumm, B zurück
  await page.keyboard.press("Escape"); await pad(9);
  assert.equal(await focus(), "btnResume"); await pad(13); assert.equal(await focus(), "btnPauseSound"); await pad(0);
  assert.equal(await focus(), "pauseVol-all"); await pad(13); assert.equal(await focus(), "pauseVol-music");
  await pad(14); assert.equal(await val("music"), "95"); await pad(0); assert.equal(await val("music"), "0"); await pad(0); assert.equal(await val("music"), "95");
  await pad(1); assert.equal(await focus(), "btnPauseSound");
  await pad(1); assert.equal(await page.evaluate(() => window.__kd.screen), null);
  assert.deepEqual(errors, []);
});

test("Regler passen: jede Sprache, hochkant, quer und Desktop, nichts abgeschnitten", async () => {
  for (const [w, h] of [[320, 568], [390, 844], [568, 320], [667, 375], [1280, 720]]) for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
    const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000 }, { save: { lang } });
    const bad = host => page.evaluate(id => {
      const out = [], scr = document.getElementById(id).closest(".screen");
      if (scr.scrollWidth > scr.clientWidth) out.push("zu breit");
      if (innerWidth > innerHeight && scr.scrollHeight - scr.clientHeight > (innerHeight < 360 ? 0 : 6)) out.push(`${scr.scrollHeight - scr.clientHeight}px zu hoch`);
      for (const e of document.querySelectorAll(`#${id} label, #${id} label small, #${id} output, #setTabs button, #scr-pause .btn`)) {
        if (!e.offsetParent) continue; const r = e.getBoundingClientRect();
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" || r.right > innerWidth || r.left < 0) out.push(e.textContent);
      }
      for (const e of document.querySelectorAll(`#${id} input, #${id} .volmute`)) { const r = e.getBoundingClientRect(); if (r.height < (innerWidth > innerHeight && innerHeight < 360 ? 32 : 40) || r.width < (e.type === "range" ? 140 : 40)) out.push(`${e.className || e.id}: ${r.width}x${r.height}`); }
      const back = document.getElementById("btnPauseSoundBack"), b = back.getBoundingClientRect();
      if (back.offsetParent && innerWidth > innerHeight && (b.height < 32 || b.bottom > innerHeight)) out.push(`Zurück: ${b.height} hoch, bis ${b.bottom}`);
      return out;
    }, host);
    await page.evaluate(() => { document.querySelector("#btnSettings").click(); document.querySelector("#setTabs [data-tab=sound]").click(); }); await page.waitForTimeout(150);
    assert.deepEqual(await bad("setVol"), [], `Einstellungen ${w}x${h} ${lang}`);
    await page.evaluate(() => { document.querySelector("#scr-settings [data-back]").click(); document.querySelector("#btnPlay").click(); document.querySelector("#btnKickoff").click(); }); await page.waitForTimeout(100);
    await page.evaluate(async () => { (await import("/js/app/game.js")).pause(true); document.querySelector("#btnPauseSound").click(); }); await page.waitForTimeout(500);
    assert.deepEqual(await bad("pauseVol"), [], `Pause ${w}x${h} ${lang}`);
    assert.deepEqual(errors, []); await ctx.close();
  }
});

// Menü-Musik hängt am Bildschirm, nicht am Weg dorthin: Freunde-Spiel zu Ende, Lobby, Raum verlassen, Startseite
test("Menü-Musik läuft nach einem Freunde-Spiel über die Lobby zurück ins Hauptmenü", async () => {
  const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) };
  const { page: A, ctx, errors } = await openPage(env, VIEW.desktop, { init: [MOCK] });
  const loop = on => A.waitForFunction(x => window.__kdAudio().loop === x, on, { timeout: 4000 });
  const at = id => A.waitForFunction(x => window.__kd.screen === x, id, { timeout: 20000 });
  await click(A, "#modeCard"); await pickMode(A, "online"); await click(A, "#btnPlay"); await click(A, "#btnHost", 500);
  await loop(true);
  const code = (await A.textContent("#lobbyCode")).trim();
  const B = await ctx.newPage();
  await B.goto(env.url + "/index.html?join=" + code);
  await A.waitForFunction(() => window.__kd.opp && window.__kd.opp.name, null, { timeout: 15000 });
  await click(A, "#btnLobbyStart");
  await A.waitForFunction(() => window.__kd.st.ph === "play" && window.__kd.rb && window.__kd.rb.peer.frame > 20, null, { timeout: 20000 });
  await loop(false);
  await B.evaluate(() => { window.__kd.testTrustFix = true; });
  await A.evaluate(async () => (await import("/js/app/rbnet.js")).rbForce(st => { st.s = [1, 0]; st.t = 0.3; }));
  await at("end"); await A.waitForTimeout(300);
  assert.equal((await A.evaluate(() => window.__kdAudio())).loop, false, "Ergebnis: still wie bisher");
  await click(A, "#btnEndMenu"); await at("lobby"); await loop(true);
  await click(A, "#btnLobbyLeave"); await at("online");
  await click(A, "#scr-online [data-back]"); await at("home"); await loop(true);
  assert.deepEqual(errors.filter(e => !e.includes("TUNNEL")), []);
});
