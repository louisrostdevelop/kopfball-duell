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

// Ergebnis und Lobby quer mit „Als Freund merken“, allen Statistiken und Hinweiszeile: jeder Knopf ganz im Bild und frei
for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
  test(`Ergebnis und Lobby quer ${w}x${h}: alle Knöpfe sichtbar, in jeder Sprache`, async t => {
    for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) await t.test(lang, async () => {
      const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { query: "?lang=" + lang });
      const cut = sel => page.evaluate(s => [...document.querySelectorAll(s)].filter(b => b.getClientRects().length).flatMap(b => {
        const r = b.getBoundingClientRect(), hit = [[r.left + 4, r.top + r.height / 2], [r.right - 4, r.top + r.height / 2], [r.left + r.width / 2, r.bottom - 2]].every(([x, y]) => { const e = document.elementFromPoint(x, y); return e && (b.contains(e) || e === b); });
        return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && (b.closest(".frslot") || b.scrollWidth <= b.clientWidth + 1) && (hit || b.disabled) ? [] : [`${b.id || b.textContent}: ${Math.round(r.left)}–${Math.round(r.right)}, ${Math.round(r.top)}–${Math.round(r.bottom)}`];
      }), sel);
      const look = (mode, rel) => page.evaluate(async ([m, asks]) => {
        const f = await import("/js/app/friends.js"), { App } = await import("/js/app/state.js"), { newMatch } = await import("/js/core/physics.js"), i = await import("/js/content/i18n.js");
        Object.assign(f.F, { ok: true, loaded: true, me: { id: "0000000000aa" }, in: asks ? [{ id: "00000000616a", name: null }] : [] });
        App.roomCode = "abcd"; f.peerSaid({ t: "hello" }); f.peerSaid({ t: "fr", c: "00000000616a", r: 1 });
        App.opp = { name: i.t("fr.guest", { id: "616A" }), ch: "nala", cos: {} }; App.netCfg = { arena: "stadion", rules: {} };
        App.st = newMatch({ chars: ["kalle", "nala"], arena: "stadion", dur: 90 }); App.st.s = [1, 0]; App.st.ph = "end"; App.endShown = true;   // nur der Bildschirm: sonst wertet das Spiel 0,9 s später
        for (const s of App.st.stats) Object.assign(s, { shots: 12, heads: 14, supers: 2, pus: 11, stomps: 3 });
        App.names = [i.t("ui.you"), App.opp.name]; App.mode = m;
        (await import("/js/ui/screens/end.js")).showEnd({ win: true, me: m === "host" ? 0 : 1, lines: [[i.t("rw.onlineWin"), 42]], ups: [], achs: [], runInfo: null, career: null });
        if (m === "host") { App.rematchWanted = true; (await import("/js/app/online.js")).rematchHint(); }
      }, [mode, rel]);
      for (const [mode, asks] of [["guest", false], ["host", true]]) {
        await look(mode, asks); await page.waitForTimeout(500);
        assert.ok(await page.locator("#endFriend button").isVisible()); assert.ok((await page.textContent("#endNote")).length > 5);
        assert.deepEqual(await cut("#scr-end .btn"), [], "Ergebnis " + mode);
        await page.evaluate(async m => { const { App } = await import("/js/app/state.js"); App.mode = "demo"; (await import("/js/ui/screens/online.js")).lobbyUI(m); (await import("/js/ui/nav.js")).showScreen("lobby", true); }, mode); await page.waitForTimeout(300);
        assert.ok(await page.locator("#lobbyFriend button").isVisible());
        assert.deepEqual(await cut("#scr-lobby .versus > .row .btn, #lobbyFriend .btn"), [], "Lobby " + mode);
        if (h > 370) assert.ok(await page.evaluate(() => { const s = document.getElementById("scr-lobby"); return s.scrollHeight - s.clientHeight; }) <= TOL, "Lobby scrollt nicht");
      }
      assert.deepEqual(errors, []); await ctx.close();
    });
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
for (const [w, h, quer] of [[667, 375, true], [844, 390, true], [375, 667, false], [390, 844, false]]) for (const alle of [false, true]) {
  test(`Online und Lobby ${w}x${h}${alle ? " mit allen Inhalten" : ""}: passt`, async t => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { init: [MOCK], query: alle ? "?inhalte=alle" : "" });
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

// Mehr Reihen, als ins Bild passen: „Anpfiff“ bleibt trotzdem stehen, und die gewählte Arena liegt in ihrer Wischreihe im Bild
for (const [w, h] of [[1280, 720], [844, 390], [568, 320], [390, 844]]) test(`Lobby ${w}x${h} mit allen Inhalten: „Anpfiff“ und gewählte Arena im Bild`, async () => {
  const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000 }, { query: "?inhalte=alle" });
  const m = await page.evaluate(async () => {
    const { App } = await import("/js/app/state.js"), { ARENAS } = await import("/js/content/config.js"), o = await import("/js/ui/screens/online.js"), nav = await import("/js/ui/nav.js");
    const warte = () => new Promise(r => { setTimeout(r, 350); }), reihe = document.getElementById("segLobbyArena"), scr = document.getElementById("scr-lobby"), los = document.getElementById("btnLobbyStart");
    App.opp = { name: "Mia", ch: "nala", cos: {} }; App.netCfg = { arena: ARENAS.at(-1).id, rules: {} };
    o.lobbyUI("host"); nav.showScreen("lobby", true); await warte();
    const frei = e => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); };
    const oben = frei(los), a = reihe.querySelector(".on").getBoundingClientRect(), r = reihe.getBoundingClientRect(), da = a.left >= r.left - 1 && a.right <= r.right + 1;
    // kommt eine Nachricht der Gegenseite, bleibt die Reihe, wo der Finger sie hatte
    reihe.scrollLeft = 0; o.lobbyUI("host"); await warte(); const bleibt = reihe.scrollLeft === 0;
    scr.scrollTop = scr.scrollHeight; await warte();
    return { oben, da, bleibt, unten: frei(los), regeln: frei(document.getElementById("btnLobbyRules")) };
  });
  assert.deepEqual(m, { oben: true, da: true, bleibt: true, unten: true, regeln: true }); assert.deepEqual(errors, []);
});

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
    // Tages-Challenge mit der längsten Beschreibung, die vorkommt: ganz lesbar in höchstens zwei Zeilen, alles andere bleibt an seinem Platz
    const long = await page.evaluate(async () => {
      const { challengeFor } = await import("/js/core/economy.js"), { DIFFS } = await import("/js/content/config.js"), { t } = await import("/js/content/i18n.js");
      let day = "", max = 0;
      for (let d = 0; d < 3000; d++) { const date = new Date(Date.UTC(2026, 0, 1) + d * 864e5).toISOString().slice(0, 10), c = challengeFor(date), l = (c.presetName + (c.rules.len === "w3" ? t("home.upTo", { n: 3 }) : t("career.secs", { n: 60 })) + DIFFS[c.diff].name).length; if (l > max) { max = l; day = date; } }
      return { day, max };
    });
    await page.clock.setFixedTime(new Date(long.day + "T12:00:00Z"));
    const rules = await page.evaluate(async () => {
      (await import("/js/ui/screens/home.js")).homeScreen();
      const e = document.querySelector("#hdRules"), g = document.createRange(); g.selectNodeContents(e);
      return { text: e.textContent, lines: new Set([...g.getClientRects()].map(r => Math.round(r.top))).size, cut: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 };
    });
    assert.ok(rules.text.length >= long.max, "längste Beschreibung"); assert.ok(rules.lines <= 2 && !rules.cut, JSON.stringify(rules));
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
        const r = [...document.querySelectorAll(".hud-top > :not(.grow)")].filter(e => e.offsetParent && getComputedStyle(e).position !== "absolute").map(e => e.getBoundingClientRect());
        const fb = id("btnFeedback").getBoundingClientRect(), hits = getComputedStyle(id("btnFeedback")).position !== "absolute" ? [] : [...document.querySelectorAll("#scr-home button, #scr-home .plate, #scr-home .chip")].filter(e => e.id !== "btnFeedback" && e.offsetParent).filter(e => { const b = e.getBoundingClientRect(); return b.left < fb.right - 1 && b.right > fb.left + 1 && b.top < fb.bottom - 1 && b.bottom > fb.top + 1; }).map(e => e.id || e.className);   // hochkant unter dem Zahnrad
        const av = document.querySelector(".hud-top .pf-avw").getBoundingClientRect();   // ragt sonst aus einem geschrumpften Profilknopf
        return { end: id("btnSettings").getBoundingClientRect().right, av: [av.left, r[1].left - av.right], over: r.slice(1).filter((b, k) => b.left < r[k].right - 1).length, fb: [fb.left >= 0, fb.right <= innerWidth, hits] };
      }, install);
      assert.ok(m.end <= w, `Einstellungen enden bei ${m.end} von ${w}`); assert.equal(m.over, 0); assert.deepEqual(m.fb, [true, true, []], "Schreib uns");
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

// Ergebnis: jeder Name steht ganz da (höchstens zwei Zeilen), auch neben zweistelligem Stand; Köpfe, Stand und Namen überdecken sich nicht
for (const [w, h] of [[568, 320], [667, 375], [844, 390], [320, 568], [390, 844], [1280, 720]]) {
  test(`Endbildschirm ${w}x${h}: Namen ganz lesbar, mit und ohne Belohnungen`, async () => {
    const { page, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: w < 1000 });
    const bad = await page.evaluate(async () => {
      const { App } = await import("/js/app/state.js"), i = await import("/js/content/i18n.js"), { CHARS } = await import("/js/content/config.js"), { showEnd } = await import("/js/ui/screens/end.js");
      (await import("/js/app/modes.js")).startCareer(0, 0);
      const names = new Set(["Maximilian12"]), out = [];   // eigene Namen: höchstens 12 Zeichen
      for (const l of Object.keys(i.LANGS)) { i.setLang(l); for (const c of CHARS) names.add(c.name); } i.setLang("de");
      App.st.s = [12, 10]; const { showScreen } = await import("/js/ui/nav.js");
      for (const rewards of [null, { chests: [], levels: [], tasks: [], items: [], level: { n: 5, xp: 1, need: 9, chest: "bronze" }, lines: [{ text: "Sieg", coins: 24 }] }]) { showScreen("home"); await new Promise(r => { setTimeout(r, 100); }); for (const name of names) {
        App.names = [name, name]; showEnd({ win: true, me: 0, runInfo: null, rewards });
        const box = s => document.querySelector(s).getBoundingClientRect(), parts = ["#endAv0", "#endAv1", "#endN0", "#endN1", ".es-num"].map(s => [s, box(s)]), card = box(".endscore"), at = `${name}${rewards ? " mit" : ""}: `;
        for (const id of ["endN0", "endN1"]) {
          const b = document.getElementById(id), g = document.createRange(); g.selectNodeContents(b);
          if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) out.push(at + "gekürzt");
          if (new Set([...g.getClientRects()].map(x => Math.round(x.top))).size > 2) out.push(at + "mehr als zwei Zeilen");
          if (parseFloat(getComputedStyle(b).fontSize) < 12) out.push(at + "zu klein");
        }
        parts.forEach(([a, A], n) => { if (A.left < card.left || A.right > card.right || A.bottom > card.bottom) out.push(at + a + " ragt heraus"); for (const [b, B] of parts.slice(n + 1)) if (Math.min(A.right, B.right) - Math.max(A.left, B.left) > 1 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 1) out.push(`${at}${a} über ${b}`); });
      } }
      return [...new Set(out)];
    });
    assert.deepEqual(bad, []); assert.deepEqual(errors, []);
  });
}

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

// Aufwärmen während der Gegnersuche: eine Tafel statt des Spielstands, ganz im Bild, frei von den Knöpfen
for (const [w, h, touch] of [[568, 320, true], [667, 375, true], [844, 390, true], [1280, 720, false], [2560, 1440, false]]) {
  test(`Aufwärmen ${w}x${h}: Tafel, Einblendungen und Pause passen in allen Sprachen`, async () => {
    for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
      const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch }, { save: { lang } });
      await startWarmup(page);
      // Die Einblendung steht nur kurz. War sie da (Text gesetzt), für das Messen wieder zeigen
      assert.ok(await page.evaluate(() => { const e = document.querySelector("#warmSay"), da = [...e.children].every(x => x.textContent) && e.children.length === 2; e.hidden = false; return da; }), lang + " Einblendung kam");
      /** Kinder ragen nicht heraus, Text ist nicht abgeschnitten, ganz im Bild */
      const fits = sel => page.evaluate(x => [...document.querySelectorAll(x)].filter(e => e.checkVisibility()).map(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && e.scrollWidth - e.clientWidth <= 1; }), sel);
      const m = await page.evaluate(() => {
        const box = s => document.querySelector(s).getBoundingClientRect(), bar = box("#warmBar");
        const hit = s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility()).filter(e => { const r = e.getBoundingClientRect(); return r.left < bar.right && r.right > bar.left && r.top < bar.bottom && r.bottom > bar.top; }).length;
        const b = box("#warmCancel"), at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return { hit: hit("#btnPause, #btnEmote, .tbtn, .stickhint, .bigsay > *"), top: at.id, low: bar.bottom / innerHeight,
          h: Array.from({ length: 81 }, (_, i) => document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2 + i - 40)).filter(e => e && e.id === "warmCancel").length };
      });
      for (const sel of ["#warmBar", ".wtxt", ".wsup"]) assert.ok((await fits(sel)).every(Boolean), `${lang} ${sel} ganz zu lesen`);
      assert.deepEqual(await fits("#warmSay > *"), [true, true], lang + " Einblendung zum Beginn im Bild");
      assert.equal(m.hit, 0, "frei von den Knöpfen und der Einblendung"); assert.equal(m.top, "warmCancel", "Abbrechen ist erreichbar"); assert.ok(m.h >= 38, "gut zu treffen: " + m.h);
      assert.ok(m.low < 0.16, "flach, der Ball fliegt darunter: " + m.low);
      // Pause: heißt nach dem Aufwärmen, die Suche steht im Menü; die Tafel ist weg und danach wieder da
      const bar = () => page.evaluate(() => document.querySelector("#warmBar").checkVisibility());
      await page.keyboard.press("Escape"); assert.deepEqual([await bar(), await page.isVisible("#btnQuit"), await page.isVisible("#pauseWarm")], [false, true, true], "Pause");
      if (lang === "de") { assert.equal(await page.innerText("#pauseTitle"), "Aufwärmen pausiert"); assert.match(await page.innerText("#pauseWarm"), /Die Suche läuft weiter: 12:[3-5]\d/); }
      assert.ok((await fits("#pauseTitle, #pauseWarm, .pausecard .btn")).every(Boolean), lang + " Pause passt");
      await page.keyboard.press("Escape"); assert.equal(await bar(), true, "weiter");
      assert.deepEqual(errors, []); await ctx.close();
    }
  });
}

// Einladung von einem Freund beim Aufwärmen: unter der Tafel, Hinweise darunter, nichts verdeckt; in der Pause über dem Menü
for (const [w, h, touch] of [[568, 320, true], [844, 390, true], [1280, 720, false]]) {
  test(`Aufwärmen ${w}x${h}: Einladung, Hinweise und Emote-Leiste liegen nicht aufeinander`, async () => {
    for (const lang of ["de", "ru"]) {
      const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch }, { save: { lang, quality: "low" } });   // sonst käme auf langsamen Rechnern die Meldung „Grafik auf Schnell“ dazu
      await startWarmup(page);
      const invite = on => page.evaluate(async x => { const f = await import("/js/app/friends.js"); f.F.inv = x ? [{ id: "a1b2c3d4e5f6", name: "Maximiliane12", head: "yuki", until: Date.now() + 60000 }] : []; f.F.out = { st: "sending" }; f.endInvite(); }, on);
      /** Paare, die sich überdecken; was nicht ganz im Bild ist */
      const hits = list => page.evaluate(l => {
        const e = l.flatMap(q => [...document.querySelectorAll(q)]).filter(x => x.checkVisibility({ opacityProperty: true })).map(x => [x.id || x.className, x.getBoundingClientRect()]), out = [];
        e.forEach(([n, a], i) => { if (a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight) out.push(n + " ragt hinaus"); e.slice(i + 1).forEach(([m, b]) => { if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) out.push(n + " auf " + m); }); });
        return out;
      }, list);
      await page.waitForFunction(() => document.querySelector("#warmSay").hidden, null, { timeout: 5000 });
      await invite(true);
      await page.evaluate(async () => { (await import("/js/ui/warmhud.js")).warmHints([{ text: (await import("/js/content/i18n.js")).t("warm.quietFriend"), icon: "i-users" }]); });
      await page.locator("#warmHint").waitFor({ state: "visible" }); await page.waitForTimeout(500);
      const all = ["#warmBar", "#inviteBar", "#warmHint", "#btnPause", "#btnEmote", ".tbtn"];
      assert.deepEqual(await hits(all), [], lang + " Einladung und Hinweis");
      await page.evaluate(async () => (await import("/js/ui/dom.js")).toast("Hinweis")); await page.waitForTimeout(500);
      assert.deepEqual(await hits([...all, "#toasts .toast"]), [], lang + " dazu eine Meldung");
      assert.equal(await page.evaluate(() => { const r = document.querySelector("#ivYes").getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).id; }), "ivYes");
      // Emote-Leiste: am Handy macht der Hinweis im Streifen Platz
      await page.keyboard.press("Tab"); await page.waitForTimeout(300);
      assert.deepEqual(await hits([...all, "#emoteBar"]), [], lang + " Emote-Leiste offen");
      await page.keyboard.press("Escape"); assert.equal(await page.evaluate(() => window.__kd.screen), null, "Escape schließt zuerst nur die Leiste");
      await page.keyboard.press("Escape"); await page.waitForTimeout(100);
      assert.deepEqual(await hits(["#inviteBar", "#btnResume", "#btnPauseSound", "#btnPauseMute", "#btnQuit"]), [], lang + " Pause");
      await page.keyboard.press("Escape"); await invite(false); await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => document.body.style.getPropertyValue("--wi")), "0px", "Platz wieder frei");
      assert.deepEqual(errors, []); await ctx.close();
    }
  });
}

test("Aufwärmen im Stadion: Videowürfel ohne Spielstand, Einblendungen unter der Tafel", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 1280, height: 720 }, reducedMotion: "no-preference" });
  await page.evaluate(() => { window.__drawn = []; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { window.__drawn.push(String(s)); return f.call(this, s, ...a); }; });
  await startWarmup(page);
  await page.evaluate(() => { const s = window.__kd.st; window.__drawn = []; s.arena = "stadion"; s.s = [3, 1]; s.p[1].ch = s.p[1].ch === "nala" ? "yuki" : "nala"; });   // anderer Kopf: war das Aufwärmen schon im Stadion, steht der Würfel sonst fertig im Zwischenspeicher
  await page.waitForFunction(() => window.__drawn.includes("VS"), null, { timeout: 6000 }).catch(() => {});
  const drawn = await page.evaluate(() => window.__drawn);
  assert.ok(drawn.includes("VS"), "Würfel ist da"); assert.deepEqual(drawn.filter(x => /^\d+:\d+$|^\d$/.test(x)), []);
  const [top, bar] = await page.evaluate(async () => {
    const { warmFrame } = await import("/js/ui/warmhud.js"), r = warmFrame(window.__kd.st); return [r.under, document.querySelector("#warmBar").getBoundingClientRect().bottom];
  });
  assert.ok(top >= bar - 1, `Einblendungen beginnen unter der Tafel: ${top} ${bar}`);
  assert.deepEqual(errors, []);
});

test("Aufwärmen: Super-Leiste wird golden, auch wenn sie gerundet schon voll war, und nie breiter als voll", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 1280, height: 720 } });
  await startWarmup(page);
  const seen = await page.evaluate(async () => {
    const { warmFrame } = await import("/js/ui/warmhud.js"), el = document.querySelector("#warmSup0");
    return [[50, false], [99.7, false], [100, true], [100, false], [104, false]].map(([meter, full]) => {
      warmFrame({ p: [{ meter, full, armed: 0 }, { meter: 0, full: false, armed: 0 }] });
      return [Number(el.style.getPropertyValue("--m")), el.classList.contains("full")];
    });
  });
  assert.deepEqual(seen, [[0.5, false], [1, false], [1, true], [1, false], [1, false]]);
  assert.deepEqual(errors, []);
});

test("Aufwärmen: Tor ohne Stand und Wettkampf-Texte, gleich wieder Anstoß; im Bild kein Spielstand", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 1280, height: 720 } });
  await page.evaluate(() => { window.__drawn = new Set(); const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { if (this.canvas.id === "cv") window.__drawn.add(String(s)); return f.call(this, s, ...a); }; });
  await startWarmup(page);
  await page.waitForFunction(() => window.__kd.st.ph === "play");
  for (const side of [0, 1, 0, 0]) {
    await page.evaluate(async i => { const { G, W } = await import("/js/content/config.js"), s = window.__kd.st; s.p[0].x = 600; s.p[1].x = 1100; Object.assign(s.b, { x: i ? 60 : W - 60, y: G - 60, vx: i ? -900 : 900, vy: 0 }); }, side);
    await page.waitForFunction(() => window.__kd.st.ph === "goal");
    assert.equal(await page.isVisible("#warmSay"), false, "Einblendung zum Beginn macht Platz");
    const t0 = Date.now(); await page.waitForFunction(() => window.__kd.st.ph === "play");
    assert.ok(Date.now() - t0 < 3500, "schnell weiter: " + (Date.now() - t0));
  }
  const drawn = await page.evaluate(() => [...window.__drawn]);
  assert.ok(drawn.includes("TOR!") && drawn.includes("COMPUTER"), drawn.join());
  assert.deepEqual(drawn.filter(x => /FÜHRUNG|AUSGLEICH|HATTRICK|TRAUMTOR|WEITER|^\d+$|^–$|WIEDERHOLUNG/i.test(x)), [], "nichts wie im Wettkampf");
  assert.deepEqual(errors, []);
});

test("Aufwärmen: Fund aus jeder Lage hinterlässt nichts, Standbild sperrt nichts; vor dem Start keine Einblendung", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 1280, height: 720 } });
  const left = () => page.evaluate(() => ({ vis: ["#warmBar", "#warmFrame", "#warmSay", "#warmHint", "#scr-pause", "#pauseWarm", "#gameBtns"].filter(s => document.querySelector(s)?.checkVisibility()), cls: document.body.classList.contains("warm") || document.body.classList.contains("ingame"), mode: window.__kd.mode, scr: window.__kd.screen, paused: window.__kd.paused, title: document.querySelector("#pauseTitle").textContent }));
  const found = () => page.evaluate(async () => { const { App } = await import("/js/app/state.js"), { searchUI } = await import("/js/ui/screens/search.js"), { endWarmup } = await import("/js/app/warmup.js"); Object.assign(App.mm, { state: "connect", role: "host", opp: { name: "Mia", level: 3 }, heads: { p2: { head: "head:yuki", level: 2 } } }); endWarmup(true); searchUI(App.mm); });
  const clean = { vis: [], cls: false, mode: "demo", scr: "search", paused: false, title: "Pause" };
  const cases = {
    Beginn: async () => { await page.locator("#warmSay").waitFor({ state: "visible" }); },
    Tor: async () => { await page.evaluate(async () => { const { G, W } = await import("/js/content/config.js"), s = window.__kd.st; s.ph = "play"; Object.assign(s.b, { x: W - 60, y: G - 60, vx: 900, vy: 0 }); }); await page.waitForFunction(() => window.__kd.st.ph === "goal"); },
    Pause: async () => { await page.keyboard.press("Escape"); },
    "Ton-Feld": async () => { await page.keyboard.press("Escape"); await page.click("#btnPauseSound"); },
    Super: async () => { await page.evaluate(() => { const s = window.__kd.st; s.ph = "play"; s.p[0].meter = 100; s.p[0].full = true; }); await page.keyboard.press("KeyE"); await page.waitForTimeout(200); },
  };
  for (const [name, prep] of Object.entries(cases)) {
    await startWarmup(page); await prep(); await found();
    assert.deepEqual(await left(), clean, name);
    assert.ok(await page.isVisible("#warmFound"), name + ": Standbild");
    // Escape und Klicks während „Gegner gefunden“: nichts passiert, die Karte bleibt
    await page.keyboard.press("Escape"); assert.equal(await page.evaluate(() => document.elementFromPoint(640, 60).closest("#warmFound")), null, "nimmt keine Klicks an");
    assert.match(await page.textContent("#mmLive"), /Gegner gefunden! Mia/, "Ansage");
    await page.waitForTimeout(1500);
    assert.equal(await page.locator("#scr-search .iconback").isVisible(), false, "kein Zurück, das nichts tut");
    assert.deepEqual([await page.isVisible("#warmFound"), await page.isVisible("#srThem"), await page.evaluate(() => window.__kd.screen)], [false, true, "search"], name + ": Gegnerkarte");
  }
  // Fund, bevor das Aufwärmen beginnt: gleich die Karte
  await page.evaluate(async () => { const { App } = await import("/js/app/state.js"), { planWarmup } = await import("/js/app/warmup.js"); App.mm = { state: "search", mode: "casual", t0: Date.now() }; planWarmup(App.mm); });
  await page.waitForTimeout(500); await found();
  assert.deepEqual([await page.isVisible("#warmFound"), (await left()).vis], [false, []]);
  await page.waitForTimeout(3200); assert.equal(await page.evaluate(() => window.__kd.mode), "demo", "startet nicht nach");
  await page.evaluate(() => { window.__kd.mm = null; }); assert.deepEqual(errors, []);
});

test("Aufwärmen: gehaltene Tasten beim Fund: Laufen endet mit dem Loslassen, der Schuss löst im echten Spiel nicht aus", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 1280, height: 720 } });
  await startWarmup(page);
  await page.keyboard.down("KeyD"); await page.keyboard.down("Space"); await page.waitForTimeout(100);
  const input = () => page.evaluate(async () => { const i = (await import("/js/adapters/input/dom-input.js")).getInput(0, "single"); return [i.r, i.k]; });
  await page.evaluate(async () => { (await import("/js/app/warmup.js")).endWarmup(true); });
  assert.deepEqual(await input(), [true, false]);
  await page.keyboard.up("KeyD"); await page.keyboard.up("Space"); assert.deepEqual(await input(), [false, false]);
  await page.evaluate(() => { window.__kd.mm = null; }); assert.deepEqual(errors, []);
});

test("Aufwärmen: lange Suche nennt Stunden, sagt bei Flaute eine Alternative und ohne Verbindung nicht „wird gesucht“", async () => {
  const { page, ctx, errors } = await openPage(env, { viewport: { width: 1280, height: 720 } });
  await startWarmup(page);
  const state = () => page.innerText(".wtxt small");
  await page.evaluate(() => { window.__kd.mm.t0 = Date.now() - 3725000; });
  await page.waitForFunction(() => /Wenig los, Suche läuft 1:02:0\d/.test(document.querySelector(".wtxt small").innerText));
  const tip = (mode, a) => page.evaluate(async ([m, x]) => { window.__kd.mm.mode = m; window.__kd.mm.tipAt = 0; (await import("/js/ui/screens/search.js")).searchActivity(x); }, [mode, a]);
  await tip("casual", { casual: 2, ranked: 0, playing: 0 }); await page.waitForTimeout(3000);
  assert.equal(await page.locator("#warmHint").isVisible(), false, "es sucht jemand: kein Tipp"); assert.match(await state(), /Gegner wird gesucht/);
  await tip("ranked", { casual: 1, ranked: 1, playing: 0 });
  await page.locator("#warmHint").waitFor({ state: "visible" }); assert.match(await page.locator("#warmHint").innerText(), /In Casual/);
  await page.evaluate(async () => (await import("/js/ui/screens/search.js")).searchActivity({ casual: 0, ranked: 1, playing: 0 }));
  await page.locator("#warmHint").waitFor({ state: "hidden" }); await page.waitForTimeout(800);
  assert.equal(await page.locator("#warmHint").isVisible(), false, "nicht gleich noch einmal");
  await page.evaluate(() => { window.__kd.mm.askedAt = Date.now() - 8000; }); await page.waitForTimeout(400);
  assert.equal(await state(), "Keine Verbindung");
  await page.evaluate(() => { window.__kd.mm.askedAt = 0; }); await page.waitForTimeout(400);
  assert.match(await state(), /Suche läuft/);
  await ctx.setOffline(true); await page.waitForTimeout(400); assert.equal(await state(), "Keine Verbindung"); await ctx.setOffline(false);
  await page.evaluate(() => { window.__kd.mm = null; }); assert.deepEqual(errors, []);
});

test("Gegnersuche ohne Aufwärmen, erstes Spiel: Steuerung steht auf der Gegnerkarte, nicht im echten Spiel; VS vor dem Countdown", async () => {
  const { page, errors } = await openPage(env, { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }, { save: { tutorial: false, quality: "low" } });   // sonst zählte auf langsamen Rechnern „Grafik auf Schnell“ als Hinweis
  await page.evaluate(async () => {
    window.__frames = []; const f = CanvasRenderingContext2D.prototype.fillText; let cur = [];
    CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { if (this.canvas.id === "cv") cur.push(String(s)); return f.call(this, s, ...a); };
    const flush = () => { window.__frames.push(cur); cur = []; requestAnimationFrame(flush); }; requestAnimationFrame(flush);
    const { App } = await import("/js/app/state.js"), { searchUI } = await import("/js/ui/screens/search.js"), { showScreen } = await import("/js/ui/nav.js");
    App.mm = { state: "connect", mode: "casual", t0: Date.now(), role: "host", opp: { name: "Mia", level: 3 }, heads: { p2: { head: "head:yuki", level: 2 } } }; searchUI(App.mm); showScreen("search");
  });
  assert.match(await page.innerText("#srOpp"), /springen · Rechts tippen/); assert.equal(await page.innerText("#srTime"), "VS", "keine stehende Uhr");
  assert.ok(await page.evaluate(() => { const r = document.querySelector("#srOpp").getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= document.querySelector("#srThem").getBoundingClientRect().left; }), "passt auf die Karte");
  await page.evaluate(async () => { const { beginMatch } = await import("/js/app/game.js"); beginMatch({ mode: "cpu", chars: ["kalle", "yuki"], arena: "stadion", dur: 60, rules: {}, names: ["Du", "Mia"], labels: ["DU", null] }); });
  await page.waitForFunction(() => window.__kd.st.ph === "play"); await page.waitForTimeout(1500);
  assert.deepEqual([await page.locator("#toasts .toast").count(), await page.isVisible("#coach")], [0, false], "keine Hinweise im echten Spiel");
  const fr = await page.evaluate(() => window.__frames.map(l => [l.includes("VS"), l.some(x => /^[123]$/.test(x))]));
  assert.ok(fr.some(x => x[0]) && fr.some(x => x[1]), "beides war zu sehen"); assert.equal(fr.filter(x => x[0] && x[1]).length, 0, "nie übereinander");
  await page.evaluate(() => { window.__kd.mm = null; }); assert.deepEqual(errors, []);
});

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
      (await import("/js/ui/screens/end.js")).showEnd({ win: false, me: 0, rewards: { lines: [{ text: "Gespielt", coins: 7 }, { text: "2 Tore", coins: 10 }], items: [], chests: [], levels: [], tasks: [], level: { n: 3, xp: 40, need: 240, chest: "bronze" } }, runInfo: null });
      const { toast } = await import("/js/ui/dom.js");
      for (const x of ["Kalle: Meisterschaft Stufe 1 – Kalle-Fan", "Erfolg: Draufgänger (+80)", "Aufgabe geschafft: Setz 5-mal deinen Super ein (+50)"]) toast(x, "i-star", true);
      await new Promise(r => { setTimeout(r, 600); });
      const box = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect());
      return box(".toast").some(a => a.right > innerWidth || a.left < 0 || box(".endcard .btn").some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
    });
    assert.equal(hit, false, `${w}x${h}`);
  }
});

test("Modus-Karte auf der Startseite: Angabe ganz zu lesen, Karte frei von Kopfzeile und Spielen-Knopf", async () => {
  for (const [w, h] of [[568, 320], [667, 375], [844, 390], [360, 640]]) for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) for (const mode of ["quick", "daily"]) {
    const { page, ctx } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { lang, mode, stats: { games: 4 } } });
    if (mode === "daily") {   // der Tag mit der längsten Angabe, nicht der, an dem der Test gerade läuft
      const day = await page.evaluate(async () => {
        const { challengeFor } = await import("/js/core/economy.js"), { charById } = await import("/js/content/config.js"); let best = "", max = 0;
        for (let d = 0; d < 3000; d++) { const date = new Date(Date.UTC(2026, 0, 1) + d * 864e5).toISOString().slice(0, 10), c = challengeFor(date), l = (charById(c.opp).name + c.presetName).length; if (l > max) { max = l; best = date; } }
        return best;
      });
      await page.clock.setFixedTime(new Date(day + "T12:00:00Z")); await page.evaluate(async () => (await import("/js/ui/screens/home.js")).homeScreen());
    }
    const bad = await page.evaluate(() => {
      const e = document.querySelector("#mcSub"), box = q => document.querySelector(q).getBoundingClientRect(), c = box("#modeCard"), out = [];
      if (e.scrollWidth > e.clientWidth + 1) out.push("abgeschnitten: " + e.textContent);
      if (c.bottom > box("#btnPlay").top) out.push("auf dem Knopf");
      for (const q of ["#btnSettings", "#homeCoins", "#btnProfile"]) { const r = box(q); if (r.right > c.left && r.left < c.right && r.bottom > c.top && r.top < c.bottom) out.push("auf " + q); }
      return out;
    });
    assert.deepEqual(bad, [], `${w}x${h} ${lang} ${mode}`); await ctx.close();
  }
});

test("Einstellung quer mit Spielmodi: „Anpfiff“ ganz im Bild (alle Sprachen, jede Spielart)", async () => {
  for (const [w, h] of [[568, 320], [640, 360], [667, 375], [780, 360], [844, 390]]) for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
    const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: true, hasTouch: true }, { save: { lang } });
    for (const mode of ["cpu", "local", "train"]) {
      const frei = await page.evaluate(async m => {
        (await import("/js/ui/screens/setup.js")).setupScreen({ mode: m }); await new Promise(r => { setTimeout(r, 200); });
        const b = document.querySelector("#btnKickoff"), r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && b.contains(document.elementFromPoint(r.x + r.width / 2, r.bottom - 4));
      }, mode);
      assert.ok(frei, `${w}x${h} ${lang} ${mode}`);
    }
    assert.deepEqual(errors, []); await ctx.close();
  }
});

test("Köpfe: beim gewählten Kopf steht „Ausgewählt“ wie im Shop, bei anderen „Auswählen“", async () => {
  const { page } = await openPage(env, { viewport: { width: 780, height: 360 }, isMobile: true, hasTouch: true });
  await page.click("#navHeads"); const label = () => page.innerText("#btnSelOk");
  assert.match(await label(), /Ausgewählt/); await page.click('#charGrid [data-id="yuki"]'); assert.match(await label(), /Auswählen/);
  await page.click("#btnSelOk"); await page.click("#navHeads"); assert.match(await label(), /Ausgewählt/);
  await page.click("#btnSelOk"); assert.equal(await page.evaluate(() => window.__kd.screen), "home");
});

test("Shop, Kosmetik: Symbole bleiben in ihrem Feld und verdecken keinen Namen", async () => {
  for (const [w, h] of [[568, 320], [844, 390], [360, 640], [1280, 720]]) {
    const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: true });
    const bad = await page.evaluate(async () => {
      (await import("/js/ui/nav.js")).showScreen("shop"); (await import("/js/ui/screens/shop.js")).setShopTab("cos");
      return [...document.querySelectorAll("#shopGrid [data-id]")].filter(d => { const f = d.querySelector(".prev").getBoundingClientRect(); return [...d.querySelectorAll(".cosic, .cosic *")].some(e => { const r = e.getBoundingClientRect(); return r.bottom > f.bottom + 1 || r.top < f.top - 1; }); }).map(d => d.dataset.id);
    });
    assert.equal(bad.join(), "", `${w}x${h}: ${bad}`); assert.deepEqual(errors, []); await ctx.close();
  }
});

for (const [w, h] of [[568, 320], [844, 390], [360, 640], [390, 844], [1280, 720]]) test(`Ausrüstung ${w}x${h}: alle Reiter ganz im Bild, an derselben Stelle, darunter bleibt Platz für Karten (alle Sprachen)`, async () => {
  for (const lang of ["de", "en", "es", "pt", "ru", "uk"]) {
    const { page, ctx, errors } = await openPage(env, { viewport: { width: w, height: h }, isMobile: w < 1000, hasTouch: true }, { save: { lang } });
    await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("locker")); let ort = "";
    for (const tab of ["shoes", "balls", "goalfx", "emotes"]) {
      await page.evaluate(x => document.querySelector(`#lockerTabs [data-tab="${x}"]`).click(), tab); await page.waitForTimeout(60);
      const m = await page.evaluate(() => {
        const bar = document.getElementById("lockerTabs"), all = [...bar.children].map(b => b.getBoundingClientRect()), grid = document.getElementById("lockerGrid").getBoundingClientRect();
        return { n: all.length, out: all.filter(r => r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight).length, cut: bar.scrollWidth - bar.clientWidth, text: [...bar.children].filter(b => b.scrollWidth > b.clientWidth).length, room: Math.min(innerHeight, grid.bottom) - grid.top,
          ort: all.map(r => [r.left, r.top].map(Math.round)).join(" "), rutscht: ["#scr-locker", ".lockerside"].filter(q => { const e = document.querySelector(q); return e.scrollHeight > e.clientHeight + 1; }).length, titel: (e => e.scrollWidth > e.clientWidth)(document.querySelector("#scr-locker h2")), chips: [...document.querySelectorAll("#scr-locker .bar .chip")].every(c => c.getBoundingClientRect().right <= innerWidth) };
      });
      assert.deepEqual([m.n, m.out, m.text], [6, 0, 0], `${lang} ${tab}: ${JSON.stringify(m)}`); assert.ok(m.cut <= 0 && m.room >= 100, `${lang} ${tab}: ${JSON.stringify(m)}`);
      ort ||= m.ort; assert.equal(m.ort, ort, `${lang} ${tab}: Reiter bleiben stehen`); assert.deepEqual([m.rutscht, m.titel, m.chips], [0, false, true], `${lang} ${tab}: nur die Karten scrollen, Kopfzeile ganz zu lesen`);
    }
    assert.deepEqual(errors, []); await ctx.close();
  }
});
