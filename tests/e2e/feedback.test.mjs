// „Schreib uns“: Zugänge, Ablauf, jeder Zustand beim Senden, Tastatur, Controller, Vorleser, Größen und Sprachen. Versand:
// der echte Worker als lokaler Ersatz (tools/dev-support.mjs) oder eine feste Antwort.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { start, openPage, quickMatch, VIEW, closeAll } from "./lib.mjs";
import { startDevSupport } from "../../tools/dev-support.mjs";

let env, sup;
before(async () => { env = await start(); sup = await startDevSupport(); });
afterEach(t => { sup.sent.length = 0; return closeAll(env, t); });
after(async () => { sup.close(); await env.close(); });

const KEY = "kopfball-duell-feedback";
/** Spiel mit Versand; status: feste Antwort statt des Ersatzes (0 = Netzfehler), wait: hält die Antwort auf */
async function open(view = VIEW.phone, { status, wait, ...opts } = {}) {
  const o = await openPage(env, view, { ...opts, query: "?feedback=" + sup.url }), net = { status, wait, posts: [] };
  await o.page.route(sup.url, async r => {
    if (r.request().method() === "POST") { net.posts.push(r.request().postDataJSON()); await net.wait; }
    if (net.status === undefined) return r.continue();
    if (net.status === 0) return r.abort();
    return r.fulfill({ status: r.request().method() === "POST" ? net.status : 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" } });
  });
  return { ...o, net };
}
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
const visible = (page, sel) => page.locator(sel).isVisible();
const focused = page => page.evaluate(() => document.activeElement.id || document.activeElement.dataset.kind || "");
async function write(page, kind = "idea", text = "Ein Kopf mit Hut") { await page.click("#btnFeedback"); await page.click(`[data-kind=${kind}]`); await page.fill("#fbText", text); }
const done = page => page.locator("#fbDone").waitFor({ timeout: 5000 });
const NOISE = /Failed to load resource|ERR_/;   // absichtliche Netzfehler

test("Startseite: Art, Text, Senden, Danke, zurück; ohne Antwortadresse und ohne technische Angaben", async () => {
  const { page, errors } = await open();
  await page.waitForTimeout(1500);
  assert.equal(await visible(page, "#feedback"), false, "geht nie von selbst auf");
  await write(page);
  await page.click("#fbSend"); await done(page);
  assert.match(await page.textContent("#fbDone"), /Danke!.*angekommen/s);
  await page.click("#fbOk");
  assert.deepEqual([await visible(page, "#feedback"), await page.evaluate(() => window.__kd.screen), await focused(page)], [false, "home", "btnFeedback"]);
  assert.deepEqual(sup.sent.map(m => [m.subject, m.replyTo, m.attachments]), [["Headstars Feedback: Idee", undefined, undefined]]);
  assert.doesNotMatch(sup.sent[0].text, /Browser/);
  await page.click("#btnFeedback");
  assert.equal(await visible(page, "#fbKinds"), true, "fängt neu an");
  assert.deepEqual(errors, []);
});

test("Pause: kaputt mit Angaben und Bild, abschaltbar, zurück in dieselbe Pause; keine Namen und Codes", async () => {
  const { page, net, errors } = await open(VIEW.phone, { save: { name: "MiaSonne" } });
  await quickMatch(page);
  await page.evaluate(() => { window.__kd.roomCode = "Q7KX"; window.dispatchEvent(new ErrorEvent("error", { message: "Raum Q7KX MiaSonne kaputt" })); document.querySelector("#btnPause").click(); });
  const t0 = await page.evaluate(() => window.__kd.st.t);
  await page.click("#btnPauseFeedback"); await page.click("[data-kind=broken]"); await page.fill("#fbText", "Kein Ton");
  assert.deepEqual(await page.$$eval("#fbForm .toggle", l => l.map(b => b.getAttribute("aria-pressed"))), ["true", "false", "false"], "Angaben an, Bild und Antwort aus");
  await page.click("#fbPicOn"); assert.equal(await visible(page, "#fbPic"), true, "zeigt, was mitgeht");
  await page.click("#fbSend"); await done(page); await page.click("#fbOk");
  assert.deepEqual(await page.evaluate(() => [window.__kd.screen, window.__kd.st.t]), ["pause", t0]);
  assert.ok(await visible(page, "#btnResume"));
  const [m] = sup.sent;
  assert.match(m.text, /Version: \d+ web[\s\S]*Bildschirm: 780x360[\s\S]*Browser: Chrome \d+[\s\S]*Sprache: de[\s\S]*pause, cpu \w+[\s\S]*Raum … … kaputt/);
  assert.doesNotMatch(JSON.stringify(net.posts), /MiaSonne|Q7KX/);
  assert.equal(m.attachments.length, 1);
  await page.click("#btnPauseFeedback"); await page.click("[data-kind=broken]"); await page.fill("#fbText", "Noch was"); await page.click("#fbDetails"); await page.click("#fbSend"); await done(page);
  assert.deepEqual(net.posts[1], { kind: "broken", message: "Noch was" }, "beim nächsten Mal ist das Bild wieder aus");
  await page.click("#fbOk"); await page.click("#btnResume");
  assert.equal(await page.evaluate(() => window.__kd.screen), null, "Spiel geht weiter");
  assert.deepEqual(errors, []);
});

test("Bild: fällt hinter der Pause gerade ein Tor (dort steht ein Name), bleibt der Schalter aus", async () => {
  const { page } = await open();
  await quickMatch(page); await page.evaluate(() => document.querySelector("#btnPause").click());
  await page.click("#btnPauseSound"); await page.click("#btnSoundFeedback"); await page.click("[data-kind=broken]");
  await page.evaluate(() => { window.__kd.st.ph = "goal"; }); await page.click("#fbPicOn");
  assert.deepEqual([await page.getAttribute("#fbPicOn", "aria-pressed"), await visible(page, "#fbPic")], ["false", false]);
  await page.click("#fbBack"); await page.click("#fbBack"); assert.ok(await visible(page, "#pauseSound"), "zurück bei den Ton-Reglern");
});

test("Einstellungen: Knopf auf jedem Reiter, danach derselbe Reiter", async () => {
  const { page, errors } = await open();
  await page.click("#btnSettings"); await page.click("#setTabs [data-tab=sound]");
  await page.click("#btnSetFeedback"); await page.click("#fbBack");
  assert.ok(await visible(page, "#setVol"));
  assert.deepEqual(errors, []);
});

test("Leer: Hinweis, Fokus im Feld, nichts gesendet; zu lang: mehr als 1000 Zeichen passen nicht hinein, der Rest wird angezeigt", async () => {
  const { page, net } = await open();
  await write(page, "annoying", "   "); await page.click("#fbSend");
  assert.match(await page.textContent("#fbMsg"), /Schreib zuerst/); assert.equal(await focused(page), "fbText");
  await page.fill("#fbText", ""); await page.locator("#fbText").pressSequentially("x");
  assert.equal(await page.textContent("#fbMsg"), "", "Hinweis geht beim Tippen weg");
  await page.fill("#fbText", "a".repeat(950)); assert.match(await page.textContent("#fbLeft"), /50/);
  await page.locator("#fbText").pressSequentially("b".repeat(60));
  assert.equal((await page.inputValue("#fbText")).length, 1000); assert.match(await page.textContent("#fbLeft"), /\b0\b/);
  assert.equal(net.posts.length, 0);
  await page.click("#fbSend"); await done(page); assert.equal(net.posts[0].message.length, 1000);
});

test("Doppelt tippen sendet einmal; während des Sendens geht der Text nicht verloren", async () => {
  let go; const wait = new Promise(ok => { go = ok; });
  const { page, net } = await open(VIEW.phone, { wait });
  await write(page);
  await page.evaluate(() => { const b = document.querySelector("#fbSend"); b.click(); b.click(); });
  await page.waitForTimeout(200); await page.click("#fbSend", { force: true });
  assert.match(await page.textContent("#fbSend"), /Sendet/); assert.equal((await saved(page)).draft.text, "Ein Kopf mit Hut");
  go(); await done(page);
  assert.equal(net.posts.length, 1);
});

test("Schließen, Neuladen, andere Art: der Text bleibt", async () => {
  const { page } = await open();
  await write(page); await page.click("#fbBack"); await page.click("[data-kind=great]");
  assert.equal(await page.inputValue("#fbText"), "Ein Kopf mit Hut");
  await page.click("#fbBack"); await page.click("#fbBack"); assert.equal(await visible(page, "#feedback"), false);
  await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" });
  await page.click("#btnFeedback");
  assert.deepEqual([await page.inputValue("#fbText"), await page.textContent("#fbTitle")], ["Ein Kopf mit Hut", "Was findest du super?"]);
});

test("Offline: aufgehoben, geht von selbst raus, sobald das Netz da ist", async () => {
  const { page, ctx } = await open();
  await write(page); await ctx.setOffline(true); await page.click("#fbSend"); await done(page);
  assert.match(await page.textContent("#fbDoneText"), /offline.*gespeichert/s);
  assert.equal((await saved(page)).waiting.length, 1);
  await ctx.setOffline(false);
  await page.waitForFunction(k => !JSON.parse(localStorage.getItem(k)).waiting.length, KEY, { timeout: 5000 });
  assert.equal(sup.sent.length, 1);
});

for (const [name, status] of [["alter Versand", 400], ["Tagesgrenze", 429], ["Serverfehler", 502], ["nicht eingerichtet", 503], ["blockiert", 0]]) {
  test(`${name} (${status}): ehrlich, aufgehoben, nach dem Neustart gesendet`, async () => {
    const { page, net, errors } = await open(VIEW.phone, { status });
    await write(page); await page.click("#fbSend"); await done(page);
    assert.match(await page.textContent("#fbDoneText"), /gespeichert.*später/s); assert.doesNotMatch(await page.textContent("#fbDoneText"), /angekommen/);
    assert.deepEqual([(await saved(page)).waiting.length, (await saved(page)).draft], [1, null]);
    net.status = undefined; await page.reload();
    await page.waitForFunction(k => !JSON.parse(localStorage.getItem(k)).waiting.length, KEY, { timeout: 12000 });
    assert.equal(sup.sent.length, 1);
    assert.deepEqual(errors.filter(e => !NOISE.test(e)), []);
  });
}

test("Zu viele Nachrichten oder kein Speicher: Text bleibt stehen, mit Erklärung", async () => {
  const { page, net } = await open(VIEW.phone, { status: 502 });
  await write(page);
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.sent = Array(5).fill(Date.now()); localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.click("#fbSend"); await page.waitForFunction(() => document.querySelector("#fbMsg").textContent);
  assert.match(await page.textContent("#fbMsg"), /in einer Stunde/); assert.equal(net.posts.length, 0);
  await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.sent = []; localStorage.setItem(k, JSON.stringify(s)); Storage.prototype.setItem = () => { throw new Error("voll"); }; }, KEY);
  await page.click("#fbSend"); await page.waitForFunction(() => /nicht geklappt/.test(document.querySelector("#fbMsg").textContent));
  assert.equal(await page.inputValue("#fbText"), "Ein Kopf mit Hut");
});

test("Antwort: nur auf Wunsch, Adresse wird geprüft und nur dann mitgeschickt", async () => {
  const { page, net } = await open();
  await write(page); assert.equal(await visible(page, "#fbMail"), false);
  await page.click("#fbReply"); await page.fill("#fbMail", "anna@"); await page.click("#fbSend");
  assert.match(await page.textContent("#fbMsg"), /E-Mail-Adresse/); assert.equal(await focused(page), "fbMail");
  await page.fill("#fbMail", "anna@example.org"); await page.press("#fbMail", "Enter"); await done(page);
  assert.match(await page.textContent("#fbDoneText"), /anna@example\.org/); assert.equal(sup.sent[0].replyTo, "anna@example.org");
  assert.equal((await saved(page)).draft, null); await page.click("#fbOk");
  await write(page); await page.click("#fbReply"); await page.fill("#fbMail", "anna@example.org"); await page.click("#fbReply"); await page.click("#fbSend"); await done(page);
  assert.equal(net.posts[1].email, undefined, "wieder abgeschaltet");
});

test("Tastatur und Vorleser: nur mit Tasten bedienbar, Dialog mit Titel, dahinter gesperrt, Escape geht schrittweise zurück", async () => {
  const { page, errors } = await open(VIEW.desktop);
  await page.focus("#btnFeedback"); await page.keyboard.press("Enter");
  assert.equal(await page.getByRole("dialog", { name: "Was möchtest du uns sagen?" }).count(), 1);
  assert.equal(await page.evaluate(() => document.querySelector("#ui").inert), true);
  assert.equal(await focused(page), "fbTitle");
  await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); assert.equal(await focused(page), "idea");
  await page.keyboard.press("Enter"); assert.equal(await focused(page), "fbText");
  assert.equal(await page.getByRole("textbox", { name: "Was ist deine Idee?" }).count(), 1);
  assert.equal(await page.getByRole("button", { name: "Ich möchte eine Antwort" }).getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator("#fbMsg").getAttribute("role"), "alert"); assert.equal(await page.locator("#fbDoneText").getAttribute("role"), "status");
  await page.keyboard.type("P 1 2 Leer"); assert.equal(await page.inputValue("#fbText"), "P 1 2 Leer");
  await page.keyboard.press("Escape"); assert.ok(await visible(page, "#fbKinds"));
  await page.keyboard.press("Escape"); assert.equal(await visible(page, "#feedback"), false); assert.equal(await focused(page), "btnFeedback");
  await page.keyboard.press("Enter"); await page.keyboard.press("Shift+Tab"); assert.equal(await focused(page), "fbSend");
  await page.keyboard.press("Enter"); await done(page); assert.equal(await focused(page), "fbOk");
  await page.keyboard.press("Enter"); assert.equal(await visible(page, "#feedback"), false);
  assert.equal(sup.sent.length, 1); assert.deepEqual(errors, []);
});

test("Controller: öffnen, Art wählen, senden, zurück mit B; die Pause dahinter bleibt", async () => {
  const { page, errors } = await open(VIEW.desktop, { init: [`window.__pad = null; navigator.getGamepads = () => [window.__pad];`] });
  const pad = async b => { for (const on of [[b], []]) { await page.evaluate(bs => { window.__pad = { connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: bs.includes(i), value: +bs.includes(i) })) }; }, on); await page.waitForTimeout(120); } };
  await quickMatch(page); await pad(9);
  await page.focus("#btnPauseFeedback"); await pad(0);
  assert.equal(await focused(page), "broken");
  await pad(15); assert.equal(await focused(page), "idea"); await pad(0); assert.equal(await focused(page), "fbText");
  await page.keyboard.type("Hut"); await pad(15); await pad(12); assert.equal(await focused(page), "fbSend"); await pad(0); await done(page);
  await pad(0); assert.equal(await visible(page, "#feedback"), false);
  assert.equal(await page.evaluate(() => window.__kd.screen), "pause");
  await page.focus("#btnPauseFeedback"); await pad(0); await pad(9); assert.ok(await visible(page, "#feedback"), "Start-Knopf setzt das Spiel dahinter nicht fort");
  await pad(1); assert.equal(await visible(page, "#feedback"), false); assert.equal(sup.sent.length, 1);
  assert.deepEqual(errors, []);
});

test("Dialoge, die von selbst kommen, warten; ein beginnendes Spiel schließt „Schreib uns“, der Text bleibt", async () => {
  const { page } = await open();
  await write(page);
  await page.evaluate(async () => (await import("/js/ui/modals.js")).trophyModal());
  assert.equal(await visible(page, "#modal"), false);
  await page.click("#fbBack"); await page.click("#fbBack"); await page.locator("#modal").waitFor(); await page.click("#modalOk");
  await page.click("#btnFeedback"); await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("lobby", true));
  assert.equal(await visible(page, "#feedback"), false); assert.equal((await saved(page)).draft.text, "Ein Kopf mit Hut");
});

// Alles Wichtige ganz im Bild, in jeder Sprache; niedrig = Bildschirmtastatur offen
const outside = page => page.evaluate(() => ["#fbBack", "#fbTitle", "#fbSend", "#fbText", "#fbKinds button", "#fbForm .toggle", "#fbOk"].flatMap(s => [...document.querySelectorAll(s)]).filter(e => e.getClientRects().length).flatMap(e => {
  const r = e.getBoundingClientRect(), wide = r.left < 0 || r.right > innerWidth || e.scrollWidth > e.clientWidth + 1, high = !e.matches(".toggle") && (r.top < 0 || r.bottom > innerHeight);
  return wide || high ? [`${e.id || e.dataset.kind}: ${Math.round(r.left)}–${Math.round(r.right)}, ${Math.round(r.top)}–${Math.round(r.bottom)}`] : [];
}));
for (const [w, h] of [[568, 320], [844, 390], [320, 568], [390, 844], [1280, 720]]) {
  test(`${w}x${h}: jeder Schritt passt, in jeder Sprache`, async () => {
    await Promise.all(["de", "en", "es", "pt", "ru", "uk"].map(async lang => {
      const { page, ctx, errors } = await open({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 }, { save: { lang } });
      await page.click("#btnFeedback"); assert.deepEqual(await outside(page), [], lang + " Art");
      for (const k of ["broken", "idea", "annoying", "great"]) { await page.click(`[data-kind=${k}]`); assert.deepEqual(await outside(page), [], lang + " " + k); await page.click("#fbBack"); }
      await page.click("[data-kind=broken]"); await page.click("#fbReply");
      await page.fill("#fbText", "Hallo"); await page.setViewportSize({ width: w, height: w > h ? 170 : Math.round(h * 0.5) }); await page.waitForFunction(() => document.querySelector("#feedback").getBoundingClientRect().height <= innerHeight);
      assert.deepEqual(await outside(page), [], lang + " mit Bildschirmtastatur");
      await page.setViewportSize({ width: w, height: h }); await page.click("#fbReply"); await page.click("#fbSend"); await done(page); assert.deepEqual(await outside(page), [], lang + " Danke");
      assert.deepEqual(errors, []); await ctx.close();
    }));
  });
}
