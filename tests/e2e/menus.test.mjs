// Menüs: Profil mit Konto-Stand, Hinweis-Zahlen nur für Abholbares, Shop springt beim Tab-Wechsel nicht,
// Kisten-Chancen scrollen nur in der Liste, Vollbild-Knopf, Hintergrund in allen Menüs wie auf der Startseite
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, click, VIEW, closeAll } from "./lib.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(async () => { await env.close(); });

for (const [name, view] of [["Desktop", VIEW.desktop], ["Handy quer", VIEW.phone], ["Handy hoch", VIEW.portrait]]) test(`Menüs (${name})`, async () => {
  const { page, errors } = await openPage(env, view, { save: { coins: 9000, level: 12 } });

  // Hinweis-Zahlen: Aufgaben werden automatisch gutgeschrieben -> keine Zahl ohne Server
  assert.equal(await page.isHidden("#taskBadge"), true, "keine Zahl an Aufgaben, wenn nichts abzuholen ist");

  // Profil: Tipp auf den Namen, Konto-Stand ist sichtbar (ohne Server: Spielstand auf diesem Gerät)
  await click(page, "#btnProfile", 400);
  assert.equal(await page.evaluate(() => window.__kd.screen), "profile");
  assert.match(await page.textContent("#localPanel"), /diesem Gerät/);
  assert.equal(await page.locator("#profStats .pstat").count(), 12);
  await click(page, "#pcEdit", 200); await page.fill("#pcNameIn", "Stuermer"); await page.press("#pcNameIn", "Enter"); await page.waitForTimeout(200);
  assert.match(await page.textContent("#pcNameBox"), /Stuermer/, "Name im Profil geändert");

  // Menü-Hintergrund: Live-Spiel dahinter unscharf, wie auf der Startseite. Die Unschärfe steckt im Standbild (render.js,
  // body.cvbaked, CSS-Filter dann aus) oder ohne ctx.filter im CSS-Filter; vergrößert ist es immer
  const bg = await page.evaluate(() => { const s = getComputedStyle(document.getElementById("cv")); return { f: s.filter, tr: s.transform, baked: document.body.classList.contains("cvbaked") }; });
  assert.ok(/blur/.test(bg.f) || (bg.baked && bg.f === "none"), "Menü-Hintergrund unscharf: " + JSON.stringify(bg));
  assert.notEqual(bg.tr, "none");

  // Shop: Tagesangebot steht auf jedem Tab, das Raster beginnt immer an derselben Stelle
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("shop", true)); await page.waitForTimeout(300);
  const tops = [];
  for (const tab of ["chars", "balls", "arenas", "shoes", "cos"]) { await click(page, `#shopTabs [data-tab="${tab}"]`, 250); tops.push(await page.evaluate(() => Math.round(document.getElementById("shopGrid").getBoundingClientRect().top))); }
  assert.equal(new Set(tops).size, 1, "Raster springt nicht: " + tops.join(", "));
  assert.doesNotMatch(await page.textContent("#scr-shop"), /Kisten gibt es nie/);

  // Kisten-Chancen: eine Karte je Kiste, die Liste scrollt, das Fenster passt auf den Bildschirm
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("chests", true)); await page.waitForTimeout(300);
  await click(page, "#btnChestOdds", 400);
  assert.equal(await page.locator(".odds .ocard").count(), 4);
  const card = await page.locator("#modalCard").boundingBox(), vh = view.viewport.height;
  assert.ok(card.y >= 0 && card.y + card.height <= vh + 1, `Chancen-Fenster passt: ${Math.round(card.y)}–${Math.round(card.y + card.height)} von ${vh}`);
  await click(page, "#modalOk", 200);

  // Vollbild-Knopf oben rechts auf der Startseite
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("home", true)); await page.waitForTimeout(200);
  assert.equal(await page.isVisible("#btnFullHome"), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "kein seitliches Scrollen");
  assert.deepEqual(errors, []);
});

test("Tastatur: Dialog und Kisten-Öffnen sperren alles dahinter, Esc wechselt nicht den Bildschirm darunter", async () => {
  const { page, errors } = await openPage(env, VIEW.desktop, { save: { daily: { last: "", streak: 0 }, chests: [{ id: "level:2", tier: "bronze", source: "level", ref: "2" }] } });
  const focus = () => page.evaluate(() => document.activeElement.id), kd = k => page.evaluate(x => window.__kd[x], k);
  await page.locator("#modal").waitFor({ state: "visible" });
  for (let i = 0; i < 4; i++) { await page.keyboard.press("Tab"); assert.ok(["modalOk", ""].includes(await focus()), "Tab bleibt im Dialog: " + await focus()); }
  await page.focus("#modalOk"); await page.keyboard.press("Enter");
  assert.equal(await page.locator("#modal").isVisible(), false); assert.equal(await kd("screen"), "home");
  // Fokus kommt nach einem Dialog dorthin zurück, wo er war
  await page.focus("#hsDaily"); await page.keyboard.press("Enter"); await page.locator("#modal").waitFor({ state: "visible" });
  await page.keyboard.press("Escape"); assert.equal(await focus(), "hsDaily");
  // Kiste: Esc während der Enthüllung tut nichts, danach schließt es nur sie
  await page.focus("#navChests"); await page.keyboard.press("Enter");
  await page.focus(".chesttile:not(:disabled)"); await page.keyboard.press("Enter"); await page.locator("#chestOpen").waitFor({ state: "visible" });
  await page.keyboard.press("Escape");
  assert.equal(await kd("screen"), "chests"); assert.equal(await page.locator("#chestOpen").isVisible(), true);
  await page.locator("#coDone").waitFor({ state: "visible", timeout: 8000 }); await page.keyboard.press("Escape");
  assert.equal(await page.locator("#chestOpen").isVisible(), false); assert.equal(await kd("screen"), "chests");
  assert.equal(await page.evaluate(() => document.getElementById("ui").inert), false);
  assert.deepEqual(errors, []);
});

test("Rangliste: Fehler des vorigen Reiters überschreibt die neue Liste nicht", async () => {
  const { page } = await openPage(env, VIEW.desktop);
  const txt = await page.evaluate(async () => {
    const { boards } = await import("/js/app/account.js"), { boardScreen } = await import("/js/ui/screens/board.js");
    let fail; boards.endless = () => new Promise((_, no) => { fail = no; }); boards.ranked = async () => ({ top: [{ rank: 1, name: "Erste", mmr: 1500, league: "Gold" }], me: null });
    boardScreen(); document.querySelector('#boardTabs [data-board="ranked"]').click();
    await new Promise(r => { setTimeout(r, 50); }); fail(new Error("weg")); await new Promise(r => { setTimeout(r, 50); });
    return document.getElementById("boardList").textContent;
  });
  assert.match(txt, /Erste/);
});
