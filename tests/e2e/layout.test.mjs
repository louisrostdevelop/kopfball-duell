// Handy quer: alle Hauptmenüs passen ohne Scrollen auf den Bildschirm (wenige Pixel Toleranz)
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

const TOL = 6;
const SCREENS = [
  ["Start", null],
  ["Modi", () => document.querySelector("#modeCard").click()],
  ["Setup", () => { document.querySelector("#scr-modes [data-back]").click(); document.querySelector("#btnPlay").click(); }],
  ["Regeln", () => document.querySelector("#btnRules").click()],
  ["Regeln mehr", () => document.querySelector("#btnRulesMore").click()],
  ["Köpfe", () => { document.querySelector("#scr-rules [data-back]").click(); document.querySelector("#scr-setup [data-back]").click(); document.querySelector("#navHeads").click(); }],
  ["Shop", () => { document.querySelector("#scr-select [data-back]").click(); document.querySelector("#navShop").click(); }],
  ["Aufgaben", () => { document.querySelector("#scr-shop [data-back]").click(); document.querySelector("#navTasks").click(); }],
  ["Einstellungen", () => { document.querySelector("#scr-tasks [data-back]").click(); document.querySelector("#btnSettings").click(); }],
  ["Einstellungen Ton", () => document.querySelector('#setTabs [data-tab="sound"]').click()],
  ["Einstellungen Steuerung", () => document.querySelector('#setTabs [data-tab="controls"]').click()],
  ["Einstellungen Info", () => document.querySelector('#setTabs [data-tab="info"]').click()],
  ["Profil", () => { document.querySelector("#scr-settings [data-back]").click(); document.querySelector("#btnProfile").click(); }],
];

for (const [w, h] of [[640, 360], [667, 375], [780, 360], [844, 390]]) {
  test(`Handy quer ${w}x${h}: kein Scrollen`, async t => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { coins: 640 } });
    for (const [name, go] of SCREENS) {
      if (go) { await page.evaluate(go); await page.waitForTimeout(250); }
      const m = await page.evaluate(() => { const s = [...document.querySelectorAll(".screen")].find(x => !x.hidden); return { sh: s.scrollHeight, ch: s.clientHeight, sw: s.scrollWidth, cw: s.clientWidth }; });
      await t.test(name, () => {
        assert.ok(m.sh - m.ch <= TOL, `${m.sh - m.ch}px zu hoch`);
        assert.ok(m.sw - m.cw <= TOL, `${m.sw - m.cw}px zu breit`);
      });
    }
    assert.deepEqual(errors, []);
  });
}

// Shop quer: auf jedem Reiter steht die Karte ganz im Bild, mit Knopf (das Angebot daneben darf sie nicht nach unten drücken)
for (const [w, h] of [[568, 320], [640, 360], [780, 360], [844, 390]]) {
  test(`Shop quer ${w}x${h}: Karten mit Knopf ganz sichtbar, Name im Angebot nicht gekürzt`, async t => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { coins: 640 } });
    await page.evaluate(() => document.querySelector("#navShop").click()); await page.waitForTimeout(250);
    for (const tab of ["chars", "balls", "arenas", "shoes", "cos"]) {
      await page.evaluate(x => document.querySelector(`#shopTabs [data-tab="${x}"]`).click(), tab); await page.waitForTimeout(200);
      const m = await page.evaluate(() => { const it = document.querySelector("#shopGrid .sitem:not(.sinfo)"), b = it.querySelector(".btn"), r = it.getBoundingClientRect(); return { card: Math.round(r.bottom), btn: Math.round(b.getBoundingClientRect().bottom), cut: it.scrollHeight - it.clientHeight, vh: innerHeight }; });
      await t.test(tab, () => {
        assert.ok(m.cut <= 2, `Karte abgeschnitten: ${m.cut}px`);
        assert.ok(m.btn <= m.card && m.card <= m.vh, `Knopf ${m.btn}, Karte ${m.card}, Bild ${m.vh}`);
      });
    }
    const name = await page.evaluate(() => { const b = document.querySelector(".dealcard .dtxt b"); return b ? { sw: b.scrollWidth, cw: b.clientWidth } : null; });
    if (name) assert.ok(name.sw <= name.cw + 1, `Name im Angebot gekürzt: ${name.sw} > ${name.cw}`);
    assert.deepEqual(errors, []);
  });
}

// Shop hochkant: alle Reiter ganz im Bild (notfalls zweizeilig)
for (const [w, h] of [[360, 780], [390, 844]]) {
  test(`Shop hochkant ${w}x${h}: alle Reiter sichtbar`, async () => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { coins: 640 } });
    await page.evaluate(() => document.querySelector("#navShop").click()); await page.waitForTimeout(250);
    const tabs = await page.evaluate(() => [...document.querySelectorAll("#shopTabs button")].filter(b => !b.hidden).map(b => { const r = b.getBoundingClientRect(); return { tab: b.dataset.tab, l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) }; }));
    assert.equal(tabs.length, 5);
    for (const x of tabs) assert.ok(x.l >= 0 && x.r <= w && x.w >= 40, `Reiter ${x.tab}: ${x.l}–${x.r} von ${w}`);
    const sw = await page.evaluate(() => { const s = document.getElementById("shopTabs"); return s.scrollWidth - s.clientWidth; });
    assert.ok(sw <= 1, `Reiter scrollen: ${sw}px`);
    assert.deepEqual(errors, []);
  });
}

// Online (Freunde) und Lobby: quer ohne Scrollen, hochkant nicht zu breit (Wischreihen dürfen die Spalte nicht aufblähen)
const MOCK = { path: new URL("./mockpeer.js", import.meta.url).pathname };
for (const [w, h, quer] of [[667, 375, true], [844, 390, true], [375, 667, false], [390, 844, false]]) {
  test(`Online und Lobby ${w}x${h}: passt`, async t => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { init: [MOCK] });
    const size = () => page.evaluate(() => { const s = [...document.querySelectorAll(".screen")].find(x => !x.hidden); return { id: s.id, sh: s.scrollHeight, ch: s.clientHeight, sw: s.scrollWidth, cw: s.clientWidth }; });
    await page.evaluate(async () => (await import("/js/ui/screens/online.js")).openOnline()); await page.waitForTimeout(300);
    const on = await size();
    await page.click("#btnHost"); await page.waitForTimeout(700);
    const lob = await size();
    for (const [name, m] of [["Online", on], ["Lobby", lob]]) await t.test(name, () => {
      assert.ok(m.sw - m.cw <= TOL, `${name} (${m.id}): ${m.sw - m.cw}px zu breit`);
      if (quer) assert.ok(m.sh - m.ch <= TOL, `${name} (${m.id}): ${m.sh - m.ch}px zu hoch`);
    });
    assert.equal(lob.id, "scr-lobby");
    assert.deepEqual(errors.filter(e => !e.includes("TUNNEL")), []);
  });
}

// Startseite: der Hinweis unter „Spielen“ steht ganz im Bild und drängt nichts übereinander (Deutsch und die längste Sprache,
// ext: mit dem längeren Text der Erweiterung). Die Karte „Heute“ fehlt im Querformat nur, wenn sie auch flach nicht passt.
const TASKS = ["1024x600 de", "1024x600 ru", "1024x620 de", "1280x560 de", "1024x768 de", "1280x600 de", "1280x720 de", "1366x768 de", "1366x768 ru"];
for (const [w, h] of [[320, 568], [360, 560], [360, 640], [390, 844], [568, 320], [640, 360], [844, 390], [1024, 540], [1024, 600], [1024, 620], [1024, 768], [1280, 560], [1280, 600], [1280, 720], [1366, 768]]) for (const lang of ["de", "ru"]) for (const ext of [false, true]) {
  test(`Startseite ${w}x${h} ${lang}${ext ? " ext" : ""}: Hinweis ganz sichtbar, nichts überdeckt`, async () => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h } }, { save: { coins: 640, lang } });
    if (ext) {
      await page.route("**/js/adapters/platform/web.js", async r => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace("consentBeforeData: false,", "consentBeforeData: true,") }); });
      await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" }); await page.waitForTimeout(300);
      assert.match(await page.locator("#playLegal").innerText(), lang === "de" ? /„Spielen“ stimmst du dem zu/ : /«Играть», ты соглашаешься/);
    }
    const bad = await page.evaluate(() => {
      const box = sel => { const e = document.querySelector(sel); return e && e.offsetParent ? e.getBoundingClientRect() : null; };
      const col = [".plate", "#hsNext", "#hsDaily", "#hsTasks", "#modeCard", "#btnPlay", "#scr-home .legalnote", ".sidenav"].map(s => [s, box(s)]).filter(x => x[1]);
      const out = [], over = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1;
      col.forEach(([a, A], i) => { col.slice(i + 1).forEach(([b, B]) => { if (over(A, B)) out.push(a + " über " + b); }); if (A.bottom > innerHeight || A.top < 0) out.push(a + " aus dem Bild"); });
      const p = document.querySelector("#btnPlay"); if (p.scrollHeight - p.clientHeight > 1) out.push("Knopf gestaucht");
      const r = document.createRange(); r.selectNodeContents(document.querySelector("#mcTitle"));
      if (r.getBoundingClientRect().right > box("#modeCard .mc-chev").left) out.push("Modus unter „Wechseln“");
      return out;
    });
    assert.deepEqual(bad, []); assert.deepEqual(errors, []);
    if (w > h && h > 520) {
      const shown = await page.locator("#hsTasks").isVisible();
      if (!ext && TASKS.includes(`${w}x${h} ${lang}`)) assert.ok(shown, "Karte „Heute“ passt und ist da");
      if (!shown) assert.ok(await page.evaluate(() => {
        const box = document.querySelector(".homeside");
        box.classList.replace("tight", "compact"); return box.scrollHeight > box.clientHeight;
      }), "Karte „Heute“ fehlt nur, wenn sie nicht passt");
    }
  });
}

// Kopfzeile mit Server (Juwelen, Gast), langem Namen, vielen Münzen und „App installieren“: Einstellungen bleiben im Bild
for (const [w, h] of [[320, 568], [360, 640], [390, 844], [568, 320], [640, 360], [667, 375], [780, 360], [844, 390], [932, 430], [1024, 600]]) for (const lang of ["de", "ru"]) {
  test(`Kopfzeile ${w}x${h} ${lang}: alle Knöpfe im Bild, nichts überdeckt`, async () => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { coins: 123456, name: "MMMMMMMMMMMM", level: 42, lang } });
    for (const install of [false, true]) {
      const m = await page.evaluate(i => {
        const id = x => document.getElementById(x);
        id("homeGems").hidden = false; id("homeGems").querySelector("b").textContent = "1250"; id("pfGuest").hidden = false; id("btnInstall").hidden = !i;
        const r = [...document.querySelectorAll(".hud-top > :not(.grow)")].filter(e => e.offsetParent).map(e => e.getBoundingClientRect());
        const av = document.querySelector(".hud-top .pf-avw").getBoundingClientRect();   // ragt sonst aus einem geschrumpften Profilknopf
        return { end: id("btnSettings").getBoundingClientRect().right, av: [av.left, r[1].left - av.right], over: r.slice(1).filter((b, k) => b.left < r[k].right - 1).length };
      }, install);
      assert.ok(m.end <= w, `Einstellungen enden bei ${m.end} von ${w}`); assert.equal(m.over, 0);
      assert.ok(m.av[0] >= 0 && m.av[1] >= 0, "Profilbild: links bei " + m.av[0] + ", Abstand zum nächsten Knopf " + m.av[1]);
    }
    assert.deepEqual(errors, []);
  });
}

// Köpfe quer: Karten ganz in der Spalte, die Meisterschaft verdeckt weder den Text zum Spezialschuss noch die Werte
for (const [w, h] of [[568, 320], [667, 375], [844, 390]]) for (const lang of ["de", "ru"]) {
  test(`Köpfe quer ${w}x${h} ${lang}: nichts abgeschnitten oder verdeckt`, async () => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { lang } });
    await page.evaluate(() => document.querySelector("#navHeads").click()); await page.waitForTimeout(250);
    const m = await page.evaluate(() => {
      const box = s => document.querySelector(s).getBoundingClientRect(), a = box("#ciMastery"), g = document.querySelector("#charGrid");
      const over = s => { const b = box(s); return Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1; };
      return { wide: g.scrollWidth - g.clientWidth, hit: ["#scr-select .superbox", "#ciStats", "#ciName", "#btnSelOk"].filter(over) };
    });
    assert.ok(m.wide <= 1, `Karten ${m.wide}px zu breit`); assert.deepEqual(m.hit, []); assert.deepEqual(errors, []);
  });
}

// Regeln am Handy: jede Stufe ganz lesbar, die Spieldauer bricht nicht zwischen Zahl und Einheit um
for (const [w, h] of [[320, 568], [390, 844], [568, 320], [667, 375], [844, 390]]) {
  test(`Regeln ${w}x${h}: nichts abgeschnitten (alle Sprachen)`, async () => {
    for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
      const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { lang } });
      await page.evaluate(() => document.querySelector("#btnPlay").click());
      const lines = await page.evaluate(() => { const n = document.querySelector("#rulesSum").firstChild, i = n.data.search(/\d/), r = document.createRange(); r.setStart(n, i); r.setEnd(n, n.length); return r.getClientRects().length; });
      assert.equal(lines, 1, lang + ": Spieldauer in einer Zeile");
      await page.evaluate(() => document.querySelector("#rulesSum").closest("button").click());
      const hit = await page.evaluate(() => {
        const box = e => e.getBoundingClientRect(), tabs = [...document.querySelectorAll(".rtabs button")].map(box);
        return [...document.querySelectorAll("#scr-rules .bar > :not(.grow), #scr-rules .preset, #scr-rules .rule")].filter(e => e.offsetParent && tabs.some(b => { const r = box(e); return Math.min(r.right, b.right) - Math.max(r.left, b.left) > 1 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 1; })).map(e => e.textContent);
      });
      assert.deepEqual(hit, [], lang + ": Reiter überdecken nichts");
      for (const tab of ["#rtCore", "#btnRulesMore"]) {
        await page.evaluate(s => document.querySelector(s).click(), tab);
        const cut = await page.evaluate(() => [...document.querySelectorAll(".rule .seg button")].filter(b => b.offsetParent && (b.scrollWidth > b.clientWidth || b.getBoundingClientRect().right > b.closest(".rule").getBoundingClientRect().right)).map(b => b.textContent));
        assert.deepEqual(cut, [], lang + " " + tab);
      }
      assert.deepEqual(errors, []); await ctx.close();
    }
  });
}

test("Köpfe: Beschreibung jedes Spezialschusses ganz lesbar (hochkant, quer, Desktop)", async () => {
  for (const [w, h] of [[320, 568], [667, 375], [1366, 768]]) for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
    const { page, ctx } = await openPage(env, { viewport: { width: w, height: h } }, { save: { lang } });
    await page.evaluate(() => document.querySelector("#navHeads").click());
    const cut = await page.evaluate(() => [...document.querySelectorAll("#charGrid .ccard")].filter(b => { b.click(); const p = document.querySelector("#ciDesc"), t = document.querySelector("#detTop"), s = p.closest(".superbox"); return p.scrollHeight - p.clientHeight > 2 || s.getBoundingClientRect().bottom > t.getBoundingClientRect().bottom + 1; }).map(b => b.dataset.id));
    assert.deepEqual(cut, [], `${w}x${h} ${lang}`); await ctx.close();
  }
});

// Endbildschirm und Dialog hochkant, in der längsten Sprache
for (const [w, h] of [[320, 568], [360, 640], [390, 844]]) {
  test(`Endbildschirm und Tagesbonus hochkant ${w}x${h} ru: ganz im Bild`, async () => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { lang: "ru" } });
    const out = sel => page.evaluate(([s, W]) => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()).filter(r => r.width && (r.left < 0 || r.right > W)).length, [sel, w]);
    await page.evaluate(async () => (await import("/js/ui/modals.js")).dailyModal({ streak: 3, amount: 65 })); await page.waitForTimeout(500);
    assert.equal(await out("#modalCard .ribbon, #modalCard .btn"), 0, "Tagesbonus");
    await page.evaluate(() => document.querySelector("#modalOk").click());
    await page.evaluate(() => { document.querySelector("#btnPlay").click(); document.querySelector("#btnKickoff").click(); const st = window.__kd.st; st.s = [5, 0]; st.ph = "end"; });
    await page.waitForFunction(() => window.__kd.screen === "end"); await page.waitForTimeout(500);
    assert.equal(await out("#scr-end .ribbon, #scr-end .btn"), 0, "Endbildschirm");
    assert.deepEqual(errors, []);
  });
}

test("Shop quer: ein neuer Reiter beginnt vorn", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  await page.evaluate(() => document.querySelector("#navShop").click()); await page.waitForTimeout(200);
  await page.evaluate(() => { document.querySelector("#shopGrid").scrollLeft = 900; });
  assert.ok(await page.evaluate(() => document.querySelector("#shopGrid").scrollLeft) > 100);
  await page.evaluate(() => document.querySelector('#shopTabs [data-tab="arenas"]').click());
  assert.equal(await page.evaluate(() => document.querySelector("#shopGrid").scrollLeft), 0);
  assert.deepEqual(errors, []);
});

// Aufwärmen während der Gegnersuche: Leiste mit Suchzeit und „Abbrechen“ ganz im Bild, frei von Spielstand und Knöpfen
for (const [w, h, touch] of [[568, 320, true], [844, 390, true], [1280, 720, false], [2560, 1440, false]]) {
  test(`Aufwärmen ${w}x${h}: Leiste verdeckt weder Spielstand noch Steuerung`, async () => {
    for (const lang of ["de", "es", "ru"]) {
      const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch }, { save: { lang } });
      await startWarmup(page);
      const m = await page.evaluate(() => {
        const box = s => document.querySelector(s).getBoundingClientRect(), bar = box("#warmBar"), txt = document.querySelector("#warmTxt");
        const hit = s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility()).filter(e => { const r = e.getBoundingClientRect(); return r.left < bar.right && r.right > bar.left && r.top < bar.bottom && r.bottom > bar.top; }).length;
        const b = box("#warmCancel"), at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        // Spielstand (render.js hud): 56 Einheiten hoch ab 8 px, höchstens Breite / 1760 px je Einheit
        return { hud: bar.top - (8 + 56 * innerWidth / 1760), in: bar.left >= 0 && bar.right <= innerWidth, cut: txt.scrollWidth - txt.clientWidth, hit: hit("#btnPause, #btnEmote, .tbtn, .stickhint"), top: at.id,
          // antippbare Höhe um die Mitte des Knopfs, sichtbare Fläche der Leiste
          h: Array.from({ length: 81 }, (_, i) => document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2 + i - 40)).filter(e => e && e.id === "warmCancel").length, area: bar.width * bar.height };
      });
      assert.ok(m.hud >= 0, "unter dem Spielstand: " + JSON.stringify(m)); assert.ok(m.in && m.cut <= 0, lang + " ganz im Bild: " + JSON.stringify(m));
      assert.equal(m.hit, 0, "frei von den Knöpfen"); assert.equal(m.top, "warmCancel", "Abbrechen ist erreichbar"); assert.ok(m.h >= 40, "gut zu treffen: " + m.h);
      if (h < 520) assert.ok(m.area <= 6000, "klein, der Ball fliegt dahinter: " + m.area);
      // Pause: „Suche abbrechen“ steht im Menü, die Leiste ist weg und danach wieder da
      const bar = () => page.evaluate(() => document.querySelector("#warmBar").checkVisibility());
      await page.keyboard.press("Escape"); assert.deepEqual([await bar(), await page.isVisible("#btnQuit")], [false, true], "Pause");
      await page.keyboard.press("Escape"); assert.equal(await bar(), true, "weiter");
      assert.deepEqual(errors, []); await ctx.close();
    }
  });
}

test("Aufwärmen hochkant: „Handy drehen“ hält das Spiel an, Suchzeit und Abbrechen bleiben; Gegnerkarte passt ins Bild", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, { init: [() => { Element.prototype.requestFullscreen = Element.prototype.webkitRequestFullscreen = undefined; }] });
  await startWarmup(page);
  await page.locator("#rotate").waitFor({ state: "visible" });
  const el = await page.evaluate(() => window.__kd.st.el); await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => window.__kd.st.el), el, "Spiel steht");
  await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(600);
  assert.ok(await page.evaluate(() => window.__kd.st.el) > el, "gedreht: läuft");
  await page.setViewportSize({ width: 390, height: 844 }); await page.locator("#rotate").waitFor({ state: "visible" });
  await page.evaluate(async () => (await import("/js/app/services.js")).provide({ server: { queueLeave: async () => ({}) } }));
  await page.tap("#warmCancel", { timeout: 3000 });
  assert.deepEqual(await page.evaluate(() => [window.__kd.screen, window.__kd.mm, window.__kd.mode]), ["home", null, "demo"]);
  await page.evaluate(async () => {
    const { App } = await import("/js/app/state.js"), { searchUI } = await import("/js/ui/screens/search.js"), { showScreen } = await import("/js/ui/nav.js");
    App.mm = { state: "connect", mode: "ranked", t0: Date.now(), role: "host", opp: { name: "Maximiliane12", level: 33, mmr: 1800 }, heads: { p2: { head: "head:yuki", level: 10 } } }; searchUI(App.mm); showScreen("search");
  });
  const out = await page.evaluate(() => [...document.querySelectorAll("#scr-search .sr-me, #scr-search .sr-me b, #scr-search .sr-me canvas, #srState")].filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth; }).length);
  assert.equal(out, 0, "beide Spieler ganz im Bild");
  await page.evaluate(() => { window.__kd.mm = null; });
  assert.deepEqual(errors, []);
});

/** Suche ohne Server vorspielen und auf das Aufwärmen warten */
async function startWarmup(page) {
  await page.evaluate(async () => {
    const { App } = await import("/js/app/state.js"), { searchUI } = await import("/js/ui/screens/search.js"), { showScreen } = await import("/js/ui/nav.js"), { planWarmup } = await import("/js/app/warmup.js");
    App.mm = { state: "search", mode: "casual", t0: Date.now() - 754000 }; searchUI(App.mm); showScreen("search"); planWarmup(App.mm);
  });
  await page.waitForFunction(() => window.__kd.mode === "warm", null, { timeout: 6000 }); await page.waitForTimeout(300);
}

test("Saison-Pass am Handy quer: Kiste und Name bleiben in der Karte", async () => {
  for (const [w, h] of [[844, 390], [667, 375]]) for (const lang of ["de", "ru"]) {
    const { page } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { query: "?lang=" + lang });
    await page.evaluate(async () => {
      (await import("/js/app/services.js")).provide({ server: { pending: () => 0, state: () => new Promise(() => {}), shop: () => Promise.resolve([]) } });
      const tiers = ["bronze", "silver", "gold", "legend"].map((c, n) => ({ points: n * 60, free: { chest: c }, premium: { chest: c } }));
      (await import("/js/app/account.js")).applyState({ season: { id: 1, endsAt: new Date(Date.now() + 9e8).toISOString(), pass: null, tiers } });
      (await import("/js/ui/nav.js")).showScreen("pass");
    });
    await page.waitForTimeout(200);
    const over = await page.evaluate(() => [...document.querySelectorAll(".pt-cell")].map(c => { const r = c.getBoundingClientRect(); return Math.max(...[...c.querySelectorAll(".chest, b")].map(e => { const q = e.getBoundingClientRect(); return Math.max(r.left - q.left, q.right - r.right, q.bottom - r.bottom, e.scrollWidth - e.clientWidth - 1); })); }));
    assert.equal(over.length, 8); assert.ok(over.every(x => x <= 0), `${w} ${lang}: ${over}`);
  }
});

test("Ergebnis: Meldungen liegen nicht auf den Knöpfen", async () => {
  for (const [w, h] of [[1280, 720], [844, 390], [780, 360], [390, 844]]) {
    const { page } = await openPage(env, { viewport: { width: w, height: h } });
    const hit = await page.evaluate(async () => {
      const { App } = await import("/js/app/state.js"); (await import("/js/app/modes.js")).startCareer(0, 0);
      for (const s of App.st.stats) Object.assign(s, { shots: 6, heads: 11, supers: 2, pus: 3, stomps: 4 });
      (await import("/js/ui/screens/end.js")).showEnd({ win: false, me: 0, lines: [["Gespielt", 7], ["2 Tore", 10]], ups: [], achs: [], runInfo: null, career: null });
      const { toast } = await import("/js/ui/dom.js");
      for (const x of ["Kalle: Meisterschaft Stufe 1 – Kalle-Fan", "Erfolg: Draufgänger (+80)", "Aufgabe geschafft: Setz 5-mal deinen Super ein (+50)"]) toast(x, "i-star", true);
      await new Promise(r => { setTimeout(r, 600); });
      const box = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect());
      return box(".toast").some(a => a.right > innerWidth || a.left < 0 || box(".endcard .btn").some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    });
    assert.equal(hit, false, `${w}x${h}`);
  }
});
