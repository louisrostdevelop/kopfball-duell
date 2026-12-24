// Geführtes erstes Spiel: „Spielen“ startet sofort, ein Hinweis zur Zeit, mildere Stufe, danach weiter; Randfälle.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { start, openPage, closeAll, click, pickMode, pointer, center, logEvents } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const PC = { viewport: { width: 1280, height: 720 } }, PHONE = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
const NEW = { tutorial: false, daily: { last: "", streak: 0 } };
const fresh = (view = PC, o = {}) => openPage(env, view, { ...o, save: { ...NEW, ...(o.save || {}) } });
const S = (page, k) => page.evaluate(async key => (await import("/js/app/profile.js")).S[key], k);
const app = page => page.evaluate(() => { const A = window.__kd; return { mode: A.mode, screen: A.screen, first: !!(A.cfg && A.cfg.first), s: A.st.s, ph: A.st.ph, lvl: A.st.bot && A.st.bot[1] && A.st.bot[1].lvl, len: A.st.rules.len }; });
const hint = (page, step) => page.waitForFunction(k => (document.body.dataset.coach || "") === k && document.querySelector("#coach").checkVisibility() === !!k, step, { timeout: 8000 });
const goal = (page, i) => page.evaluate(async side => { const { G, W } = await import("/js/content/config.js"), s = window.__kd.st; s.p[0].x = 700; s.p[1].x = 1000; s.wall = [0, 0]; Object.assign(s.b, { x: side ? 60 : W - 60, y: G - 60, vx: side ? -900 : 900, vy: 0, lt: side, tch: 0 }); }, i);
const kickoff = async page => { await page.waitForFunction(() => window.__kd.st.ph === "goal"); await page.evaluate(() => { window.__kd.st.pt = 0.1; window.__kd.replay = null; }); await page.waitForFunction(() => window.__kd.st.ph === "play"); };
/** Spiel zu Ende bringen: win = 3:1, sonst 1:3 */
const finish = async (page, win) => {
  await page.evaluate(w => { const st = window.__kd.st; st.ph = "play"; st.s = w ? [2, 1] : [1, 2]; st.stats[0].goals = st.s[0]; window.__kd.t0 = Date.now() - 30000; }, win);
  await goal(page, win ? 0 : 1); await page.waitForFunction(() => window.__kd.st.ph === "goal"); await page.evaluate(() => { window.__kd.st.pt = 0.1; });
  await page.waitForFunction(() => window.__kd.screen === "end");
};

test("Neuer Spieler: ein Klick, dann laufen, schießen, springen, Super; Sieg; nächstes Spiel; Tagesbonus erst danach", async () => {
  const { page, errors } = await fresh();
  await page.waitForTimeout(900); assert.equal(await page.isVisible("#modal"), false, "kein Fenster vor dem Spiel");
  await page.click("#btnPlay");
  assert.deepEqual(await app(page), { mode: "cpu", screen: null, first: true, s: [0, 0], ph: "ko", lvl: -1, len: "w3" });
  await hint(page, "run"); assert.match(await page.innerText("#coach"), /A\s*D\s*Lauf zum Ball/);
  await page.waitForTimeout(1500); await hint(page, "run");
  await page.keyboard.down("KeyD"); await hint(page, "ok"); await page.keyboard.up("KeyD");
  await hint(page, "kick"); assert.match(await page.innerText("#coach"), /Leertaste\s*Schieß ins rechte Tor/);
  await page.evaluate(() => { const s = window.__kd.st; s.p[0].vx = 0; s.b.x = s.p[0].x + 90; s.b.vx = 0; });
  await page.keyboard.press("Space", { delay: 80 }); await hint(page, "ok");
  if ((await app(page)).ph === "play") await goal(page, 0);
  await kickoff(page);
  await hint(page, "jump"); assert.match(await page.innerText("#coach"), /W\s*Spring/);
  await page.keyboard.press("KeyW", { delay: 80 }); await page.evaluate(() => { const s = window.__kd.st; Object.assign(s.b, { x: 1500, y: 200, vx: 0, vy: 0 }); });
  await hint(page, "super"); assert.match(await page.innerText("#coach"), /E\s*Zünde den Super/);
  await page.evaluate(() => { const s = window.__kd.st; Object.assign(s.b, { x: s.p[0].x + 700, y: 200, vx: 0, vy: 0 }); });
  await page.keyboard.press("KeyE", { delay: 80 }); await hint(page, "fire"); assert.match(await page.innerText("#coach"), /Jetzt den Ball treffen/);
  await page.evaluate(() => { const s = window.__kd.st; Object.assign(s.b, { x: s.p[0].x + 60, y: s.p[0].y, vx: -200, vy: 0 }); }); await page.waitForFunction(() => document.body.dataset.coach !== "fire");
  await page.waitForTimeout(400); if ((await app(page)).ph !== "goal") await goal(page, 0);
  await kickoff(page);
  assert.equal(await S(page, "tutorial"), false, "gilt erst mit dem Ende als gehabt");
  await finish(page, true);
  assert.equal(await S(page, "tutorial"), true);
  assert.equal(await page.innerText("#endNote"), "Noch 1 Spiel bis zum neuen Kopf"); assert.match(await page.innerText("#btnEndAgain"), /Nächstes Spiel/i);
  await page.click("#btnEndAgain");
  const next = await app(page); assert.deepEqual([next.mode, next.screen, next.first, next.lvl, next.len], ["cpu", null, false, -1, "w3"], "ohne Umweg, noch mild und bis 3 Tore");
  await page.waitForTimeout(600); assert.equal(await page.isVisible("#coach"), false);
  // Power-ups sind neu: ein Hinweis zur ersten Kugel. Danach Level 2: mit Uhr, etwas stärker, wieder ein Hinweis
  await page.waitForFunction(() => window.__kd.st.ph === "play"); await page.evaluate(() => { window.__kd.st.puT = 0.01; }); await hint(page, "orb"); assert.match(await page.innerText("#coach"), /Neu: Triff die Kugel/);
  await finish(page, true); assert.equal(await S(page, "level"), 2); assert.match(await page.innerText("#btnEndAgain"), /Nächstes Spiel/i);
  await page.click("#btnEndAgain"); const third = await app(page); assert.deepEqual([third.lvl, third.len], [-2, 90]);
  await hint(page, "clock"); assert.match(await page.innerText("#coach"), /Neu: Jetzt läuft die Uhr/); await page.waitForTimeout(2200);
  assert.equal((await S(page, "news")).clock, true, "gemerkt");
  await page.keyboard.press("Escape"); await page.click("#btnQuit");
  await page.locator("#modal").waitFor({ state: "visible" }); assert.equal((await S(page, "daily")).streak, 1, "Tagesbonus im Menü");
  await page.click("#modalOk"); await page.click("#btnPlay"); assert.equal((await app(page)).screen, "setup", "danach wie immer");
  assert.deepEqual(errors, []);
});

test("Wer es kann, sieht nach dem Laufen nichts mehr", async () => {
  const { page, errors } = await fresh();
  await page.evaluate(() => { window.__h = new Set(); new MutationObserver(() => { const c = document.body.dataset.coach; if (c && c !== "ok") window.__h.add(c); }).observe(document.body, { attributes: true, attributeFilter: ["data-coach"] }); });
  await page.click("#btnPlay"); await page.waitForFunction(() => window.__kd.st.ph === "play"); await logEvents(page);
  // Gespielt wird in der Seite und nach Spielzustand: Auf langsamen Rechnern läuft das Spiel in Zeitlupe, feste Millisekunden träfen den Sprung in der Luft
  await page.evaluate(async () => {
    const s = window.__kd.st, me = s.p[0], n = e => window.__evlog.filter(x => x === e).length, key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
    const until = (ok, what) => new Promise((done, fail) => { const end = Date.now() + 20000, look = () => (ok() ? done() : Date.now() > end ? fail(new Error("kam nicht: " + what)) : requestAnimationFrame(look)); look(); });
    s.bot = undefined;   // kein Gegentor: danach käme zu Recht der Super
    key("keydown", "KeyD"); await until(() => document.body.dataset.coach === "ok", "Laufen verstanden");
    s.b.x = me.x + 90; key("keydown", "Space"); await until(() => n("kick0") === 1, "Schuss"); key("keyup", "Space"); key("keyup", "KeyD");
    for (const i of [1, 2]) { await until(() => me.onG, "am Boden"); key("keydown", "KeyW"); await until(() => n("jump0") === i, "Absprung " + i); key("keyup", "KeyW"); }
    const from = s.el; await until(() => { Object.assign(s.b, { x: 1000, y: 200, vx: 0, vy: 0 }); return s.el > from + 3; }, "3 s Spielzeit");
  });
  assert.deepEqual(await page.evaluate(() => [...window.__h]), ["run"]); assert.deepEqual(errors, []);
});

test("Verloren: Revanche gegen denselben milden Gegner, Hinweise gehen weiter; zurück im Menü ist es vorbei", async () => {
  const { page, errors } = await fresh();
  await page.click("#btnPlay"); await page.waitForFunction(() => window.__kd.st.ph === "play");
  await goal(page, 1); await kickoff(page);
  assert.deepEqual(await page.evaluate(() => [window.__kd.st.wall[0] > 5, window.__kd.st.p[0].full]), [true, true], "Rückstand: Torwand und voller Super");
  await finish(page, false);
  assert.match(await page.innerText("#endNote"), /^Noch 2 Siege|^Noch 1 Sieg/); assert.match(await page.innerText("#btnEndAgain"), /Revanche/i);
  await page.click("#btnEndAgain");
  const a = await app(page); assert.deepEqual([a.first, a.lvl, a.s], [true, -1, [0, 0]]);
  await hint(page, "run");   // was er noch nicht konnte, steht wieder da
  await page.keyboard.press("Escape"); await page.click("#btnQuit"); await click(page, "#btnPlay");
  const n = await app(page); assert.deepEqual([n.screen, n.first, n.lvl, n.len], [null, false, -1, "w3"], "bis Level 2 ohne Einstellungen weiter"); assert.deepEqual(errors, []);
});

test("Pause und Tab-Wechsel halten an, Neuladen beginnt von vorn, Aufgeben überspringt", async () => {
  const { page, errors } = await fresh();
  await page.click("#btnPlay"); await hint(page, "run");
  await page.keyboard.press("Escape"); await page.waitForFunction(() => !document.querySelector("#coach").checkVisibility());
  await page.keyboard.press("Escape"); await hint(page, "run");
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  assert.equal((await app(page)).screen, "pause"); await page.click("#btnResume"); await hint(page, "run");
  await goal(page, 0); await page.waitForFunction(() => window.__kd.st.s[0] === 1);
  await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" }); await page.waitForTimeout(400);
  await page.click("#btnPlay"); let a = await app(page); assert.deepEqual([a.first, a.s], [true, [0, 0]], "neu geladen: noch nicht gehabt");
  await page.keyboard.press("Escape"); await page.click("#btnRestart"); a = await app(page); assert.equal(a.first, true, "Neustart bleibt das erste Spiel");
  await page.keyboard.press("Escape"); await page.click("#btnQuit"); await click(page, "#btnPlay");
  a = await app(page); assert.deepEqual([a.screen, a.first], [null, false], "aufgegeben: übersprungen"); assert.deepEqual(errors, []);
});

test("Bestandsspieler sehen es nie: Anleitung gesehen, schon gespielt, Level 2 oder Stand vom Server", async () => {
  for (const save of [{ tutorial: true }, { stats: { games: 1 } }, { level: 2 }, { srvStats: { games: 4 } }]) {
    const { page } = await fresh(PC, { save: { ...save, daily: { last: new Date().toISOString().slice(0, 10), streak: 1 } } });   // kein Tagesbonus-Fenster davor
    await page.click("#btnPlay"); assert.equal((await app(page)).screen, "setup", JSON.stringify(save));
  }
});

test("Hochkant am Handy: wartet hinter „Handy drehen“; dann Finger-Hinweise, der passende Knopf leuchtet", async () => {
  const { page, errors } = await fresh(PHONE(390, 844), { init: [() => { Element.prototype.requestFullscreen = Element.prototype.webkitRequestFullscreen = undefined; }] });
  await page.tap("#btnPlay"); await page.locator("#rotate").waitFor({ state: "visible" }); await page.waitForTimeout(800);
  assert.equal(await page.isVisible("#coach"), false); assert.equal((await app(page)).ph, "ko");
  await page.setViewportSize({ width: 844, height: 390 }); await hint(page, "run");
  assert.match(await page.innerText("#coach"), /Links ziehen/); const glow = s => page.evaluate(q => getComputedStyle(document.querySelector(q)).outlineStyle, s);
  assert.equal(await glow(".sh-pad"), "solid");
  await page.waitForFunction(() => window.__kd.st.ph === "play");
  const [x, y] = await center(page, ".sh-pad"); await pointer(page, ".stickzone", "pointerdown", x, y, 5); await pointer(page, ".stickzone", "pointermove", x + 50, y, 5);
  await hint(page, "ok"); await pointer(page, ".stickzone", "pointerup", x, y, 5); await hint(page, "kick");
  assert.equal(await glow(".kck"), "solid"); assert.equal(await glow(".sup"), "none");
  // Springen: das Steuerfeld ist wieder da und zeigt die Geste, bei „Weniger Bewegung“ ohne Flackern
  await page.evaluate(async () => (await import("/js/app/first.js")).coachOn({ t: "kick", i: 0 })); await hint(page, "jump");
  assert.equal(await glow(".sh-pad"), "solid"); assert.match(await page.innerText("#coach"), /Links hochziehen/);
  await page.waitForTimeout(150);   // Deckkraft schaltet erst im nächsten Bild um
  const pad = await page.evaluate(() => { const h = document.querySelector(".stickhint"), p = document.querySelector(".sh-pad"); return { gone: h.classList.contains("gone"), op: getComputedStyle(h).opacity, up: getComputedStyle(p, "::before").content, anim: [getComputedStyle(p).animationName, getComputedStyle(p, "::after").animationName, getComputedStyle(document.querySelector("#coachGoal")).animationName] }; });
  assert.deepEqual(pad, { gone: true, op: "1", up: '"▲"', anim: ["none", "none", "none"] });
  assert.deepEqual(errors, []);
});

test("Vorgelesen wird jeder Hinweis einmal und ganz; der Pfeil zeigt bis zum ersten Tor auf das rechte Tor", async () => {
  const { page, errors } = await fresh(PC, { init: [() => { window.__said = []; addEventListener("DOMContentLoaded", () => new MutationObserver(() => window.__said.push(document.querySelector("#mmLive").textContent)).observe(document.querySelector("#mmLive"), { childList: true, characterData: true, subtree: true })); }] });
  await page.click("#btnPlay"); await hint(page, "run"); await page.waitForTimeout(600);
  assert.equal(await page.getAttribute("#coach", "role"), null); assert.equal(await page.getAttribute("#coach", "aria-hidden"), "true");
  assert.deepEqual(await page.evaluate(() => window.__said), ["Taste A / D: Lauf zum Ball!"]);
  assert.match(await page.innerText("#coachGoal"), /Hier rein/); const at = await page.locator("#coachGoal").boundingBox(); assert.ok(at.x > 1100 && at.x + at.width <= 1280, JSON.stringify(at));
  await page.waitForFunction(() => window.__kd.st.ph === "play"); await page.keyboard.down("KeyD"); await hint(page, "kick"); await page.keyboard.up("KeyD");
  assert.equal(await page.evaluate(() => window.__said.at(-1)), "Leertaste: Schieß ins rechte Tor!");
  await goal(page, 0); await page.waitForFunction(() => window.__kd.st.ph === "goal"); await page.locator("#coachGoal").waitFor({ state: "hidden" }); await kickoff(page); await page.waitForTimeout(300);
  assert.equal(await page.isVisible("#coachGoal"), false); assert.deepEqual(errors, []);
});

test("Nicht noch einmal: zweiter Tab, abgemeldet, angemeldet", async () => {
  const { page, ctx, errors } = await fresh(); const B = await ctx.newPage();
  await B.goto(env.url + "/index.html"); await B.waitForSelector("#loading.done", { state: "attached" }); await B.waitForTimeout(300);
  await page.bringToFront(); await page.click("#btnPlay"); assert.equal((await app(page)).first, true);
  await B.bringToFront(); await B.click("#btnPlay"); assert.equal((await app(B)).screen, "setup", "läuft schon in Tab 1");
  await page.bringToFront(); await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" }); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(async () => (await import("/js/app/first.js")).firstDue()), true, "neu geladen: von vorn");
  // angemeldet (kein Gast): nie; nach dem Abmelden bleibt es dabei
  assert.deepEqual(await page.evaluate(async () => {
    const { auth } = { auth: { user: () => ({ id: "x", guest: false }), onChange() {} } }, s = await import("/js/app/services.js"), f = await import("/js/app/first.js"), p = await import("/js/app/profile.js");
    s.provide({ auth }); const on = f.firstDue(); s.provide({ auth: { user: () => null, onChange() {} } }); const off = f.firstDue(); await p.reset({ tutorial: true }); return [on, off, f.firstDue()];
  }), [false, true, false]);
  assert.deepEqual(errors, []);
});

test("Ein Fenster nach dem anderen: Tagesbonus und Level nacheinander, höchstens zwei, der Freundes-Link erst im Menü", async () => {
  const { page, errors } = await fresh(PC, { save: { tutorial: true, daily: { last: new Date().toISOString().slice(0, 10), streak: 1 } } });
  const title = () => page.innerText("#modalCard .ribbon");
  await page.evaluate(async () => { const m = await import("/js/ui/modals.js"); m.dailyModal({ streak: 2, amount: 50 }); m.levelModal(3); m.trophyModal(); });
  assert.match(await title(), /Tagesbonus/i); await page.click("#modalOk"); await page.waitForTimeout(100); assert.match(await title(), /Level 3/i);
  await page.click("#modalCancel"); await page.waitForTimeout(200); assert.equal(await page.isVisible("#modal"), false, "kein drittes hintereinander");
  await page.click("#navTasks"); await page.click("#scr-tasks [data-back]"); await page.waitForTimeout(200); assert.match(await title(), /Pokalsieger/i, "beim nächsten Weg ins Menü"); await page.click("#modalOk");
  await page.evaluate(async () => { const { App } = await import("/js/app/state.js"); (await import("/js/app/modes.js")).quickMatch(); App.linkLater = () => { window.__asked = true; }; (await import("/js/ui/screens/home.js")).laterAtHome(); });
  assert.equal(await page.evaluate(() => !!window.__asked), false, "im Spiel nicht"); await page.keyboard.press("Escape"); await page.click("#btnQuit"); await page.waitForFunction(() => window.__asked);
  assert.deepEqual(errors, []);
});

for (const [name, view] of [["1280x720", PC], ["1024x600", { viewport: { width: 1024, height: 600 } }], ["844x390", PHONE(844, 390)], ["568x320", PHONE(568, 320)]]) {
  test(`${name}: Hinweise in allen Sprachen im Bild, frei von Spielfeld und Knöpfen`, async () => {
    const { page, errors } = await fresh(view);
    for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
      await page.evaluate(async l => { (await import("/js/content/i18n.js")).setLang(l); (await import("/js/ui/dom.js")).applyI18n(); }, lang);
      const bad = await page.evaluate(async () => {
        const { showCoach, hideCoach } = await import("/js/ui/coach.js"), { startFirst } = await import("/js/app/first.js"), { viewInfo } = await import("/js/ui/render/render.js"), { G } = await import("/js/content/config.js");
        if (window.__kd.mode !== "cpu") startFirst();
        window.__kd.paused = true; const out = [], el = document.querySelector("#coach");
        for (const step of ["run", "kick", "super", "jump", "clock", "orb"]) {
          hideCoach(); showCoach(step, false); el.style.animation = "none";
          const a = el.getBoundingClientRect(), v = viewInfo(), lines = el.lastChild.getClientRects().length;
          if (a.left < 0 || a.right > innerWidth || a.bottom > innerHeight) out.push(step + " ragt hinaus");
          if (a.top < v.oy + G * v.s) out.push(step + " im Feld " + (v.oy + G * v.s - a.top));
          if (a.height > 60) out.push(step + " zu hoch " + a.height);
          if (!lines || el.scrollWidth > el.clientWidth + 1) out.push(step + " passt nicht hinein");
          for (const e of document.querySelectorAll("#btnPause, #btnEmote, .tbtn, .sh-pad")) { const b = e.getBoundingClientRect(); if (e.checkVisibility() && b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top) out.push(step + " auf " + e.className); }
        }
        hideCoach(); return out;
      });
      assert.deepEqual(bad, [], lang);
    }
    assert.deepEqual(errors, []);
  });
}

test("Controller: Hinweise zeigen Stick und Knopf, wechseln mit dem Gerät", async () => {
  const { page, errors } = await fresh(PC, { init: [() => { const pad = window.__pad = { connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad]; }] });
  const press = async n => { await page.evaluate(i => { window.__pad.buttons[i] = { pressed: true, value: 1 }; }, n); await page.waitForTimeout(120); await page.evaluate(i => { window.__pad.buttons[i] = { pressed: false, value: 0 }; }, n); await page.waitForTimeout(80); };
  await page.focus("#btnPlay"); await press(0); await hint(page, "run");
  assert.equal(await page.locator("#coach .padic").count(), 1);
  await page.waitForFunction(() => window.__kd.st.ph === "play"); await page.evaluate(() => { window.__pad.axes[0] = 1; }); await hint(page, "ok"); await page.evaluate(() => { window.__pad.axes[0] = 0; });
  await hint(page, "kick"); assert.equal(await page.locator("#coach .padic circle:not(.off)").getAttribute("cx"), "5", "linker Knopf");
  await page.keyboard.press("KeyQ"); await page.waitForFunction(() => document.querySelector("#coach kbd")); assert.deepEqual(errors, []);
});

test("Anderer Modus zuerst: dort dieselben Hinweise ohne Hilfen, höchstens einer; Aufwärmen: nie auf der Tafel", async () => {
  const { page, errors } = await fresh();
  await page.evaluate(async () => (await import("/js/app/modes.js")).startCareer(0, 0)); await hint(page, "run");
  const a = await app(page); assert.equal(a.first, false); assert.equal(a.ph, "cd", "mit Countdown");
  await page.keyboard.press("Escape"); await page.click("#btnQuit"); assert.equal(await S(page, "tutorial"), false, "abgebrochen: noch nicht gelernt");
  await page.evaluate(async () => { const { App } = await import("/js/app/state.js"), { planWarmup } = await import("/js/app/warmup.js"), { showScreen } = await import("/js/ui/nav.js"); App.mm = { state: "search", mode: "casual", t0: Date.now() }; showScreen("search"); planWarmup(App.mm); });
  await page.waitForFunction(() => window.__kd.mode === "warm", null, { timeout: 8000 }); await hint(page, "run");
  assert.ok(await page.evaluate(() => document.querySelector("#coach").getBoundingClientRect().top > document.querySelector("#warmBar").getBoundingClientRect().bottom + 300));
  await page.evaluate(async () => (await import("/js/ui/warmhud.js")).warmHints([{ text: "x", icon: "i-ball" }])); await page.locator("#warmHint").waitFor({ state: "visible" });
  assert.equal(await page.isVisible("#coach"), false, "einer zur Zeit");
  await page.evaluate(() => { window.__kd.mm = null; }); assert.deepEqual(errors, []);
});

test("Freundes-Link: direkt zum Freund, Hinweise dort im Rasen, danach kein erstes Spiel mehr", async () => {
  const MOCK = { path: fileURLToPath(new URL("./mockpeer.js", import.meta.url)) };
  const a = await openPage(env, PC, { init: [MOCK] }), A = a.page;
  await A.click("#modeCard"); await A.waitForTimeout(200); await pickMode(A, "online"); await A.waitForTimeout(200); await A.click("#btnPlay"); await A.waitForTimeout(200); await A.click("#btnHost"); await A.waitForTimeout(500);
  const code = (await A.textContent("#lobbyCode")).trim();
  await A.evaluate(() => { const k = "kopfball-duell-save-v2", s = JSON.parse(localStorage.getItem(k)); s.tutorial = false; s.stats = {}; s.level = 1; localStorage.setItem(k, JSON.stringify(s)); });
  const B = await a.ctx.newPage(); await B.goto(env.url + "/index.html?join=" + code); await B.waitForTimeout(2000);
  assert.equal(await B.evaluate(() => window.__kd.screen), "lobby");
  await A.click("#btnLobbyStart"); await B.waitForFunction(() => window.__kd.mode === "guest" && window.__kd.screen === null, null, { timeout: 8000 });
  await B.bringToFront(); await hint(B, "run"); assert.equal(await B.locator("#toasts .toast").count(), 0);
  assert.deepEqual(a.errors, []);
});

test("Auf die Kugel wird in drei Spielen gezeigt, bis man eine getroffen hat; dann nie wieder", async () => {
  const { page, errors } = await fresh(PC, { save: { tutorial: true, stats: { games: 1 }, daily: { last: new Date().toISOString().slice(0, 10), streak: 1 } } });
  const game = async () => { await page.evaluate(async () => { (await import("/js/app/modes.js")).quickMatch(); const s = window.__kd.st; s.ph = "play"; s.pu = [{ id: 9, k: "wings", x: 900, y: 300, t: 0 }]; s.b.x = 200; }); };
  await game(); await page.locator("#coachGoal").waitFor({ state: "visible" }); assert.match(await page.innerText("#coachGoal"), /Ball hier drauf/); assert.equal(await page.evaluate(() => document.body.dataset.coach), "orb");
  // Schriftzüge des Spiels verschwinden unter „Ball hier drauf!“, daneben nicht
  const words = await page.evaluate(async () => {
    const { fx, viewInfo } = await import("/js/ui/render/render.js"), v = viewInfo(), r = document.querySelector("#coachGoal b").getBoundingClientRect(), seen = [], f = CanvasRenderingContext2D.prototype.fillText;
    fx.burst("text", (r.x + r.width / 2 - v.ox) / v.s, (r.bottom - v.oy) / v.s, { text: "DARUNTER" }); fx.burst("text", 300, 300, { text: "DANEBEN" });
    CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { seen.push(s); return f.call(this, s, ...a); };
    await new Promise(z => { setTimeout(z, 300); }); CanvasRenderingContext2D.prototype.fillText = f;
    return ["DARUNTER", "DANEBEN"].map(w => seen.includes(w));
  });
  assert.deepEqual(words, [false, true]);
  await page.evaluate(() => { window.__hold = setInterval(() => { const s = window.__kd.st; s.pu[0].t = 0; s.b.x = 200; s.b.y = 500; s.b.vx = s.b.vy = 0; s.ph = "play"; }, 16); window.__from = window.__kd.st.el; });
  await page.waitForFunction(() => window.__kd.st.el > window.__from + 3, null, { timeout: 20000 }); await page.evaluate(() => clearInterval(window.__hold));   // Spielzeit: gezeigt gilt nach 2 s
  assert.deepEqual(await S(page, "news"), { orb: 1 }, "ein Spiel zählt einmal");
  await game(); await page.locator("#coachGoal").waitFor({ state: "visible" }); await page.evaluate(async () => { const s = window.__kd.st; (await import("/js/core/sim/powerups.js")).applyPu(s, 0, "wings", 900, 300); s.pu = []; });
  await page.waitForFunction(() => (JSON.parse(localStorage.getItem("kopfball-duell-save-v2")).news || {}).orb === true);   // ohne async: darauf wartet waitForFunction nicht
  await game(); await page.waitForTimeout(800); assert.equal(await page.isVisible("#coachGoal"), false); assert.deepEqual(errors, []);
});
