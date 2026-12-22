// Support-Seite: Pflichtfelder, Senden, Fehler, Sprache, ohne JavaScript. Der Versand ist nachgestellt.
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { SAVE_KEY, VIEW, closeAll, start } from "./lib.mjs";
import { SUPPORT_API } from "../../tools/gen-support.mjs";

let env;
before(async () => { env = await start(); });
afterEach(t => closeAll(env, t));
after(() => env.close());

async function open({ view = VIEW.portrait, query = "", status = 204, wait = null, ...ctxOptions } = {}) {
  const ctx = await env.browser.newContext({ ...view, ...ctxOptions });
  env.ctxs.push(ctx);
  const posts = [], server = { status, wait };
  await ctx.route(SUPPORT_API, async r => {
    if (r.request().method() === "POST") { posts.push(r.request().postDataJSON()); await server.wait; }
    if (server.status === 0) { await r.abort(); return; }
    await r.fulfill({ status: r.request().method() === "POST" ? server.status : 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type" } });
  });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(`${env.url}/support/${query}`);
  const $ = sel => page.locator(`section:visible ${sel}`);
  return { page, ctx, posts, server, errors, $ };
}
const fill = async $ => { await $("[name=email]").fill(" anna@example.org "); await $("[name=message]").fill("Hallo\nWelt"); };
const focused = page => page.evaluate(() => document.activeElement.name || document.activeElement.dataset.part);

test("Pflichtfelder: Hinweis am Feld, Fokus auf dem ersten Fehler, nichts gesendet", async () => {
  const { page, posts, errors, $ } = await open();
  await $("button").click();
  assert.equal(await $(".sform__error:visible").count(), 2);
  assert.equal(await focused(page), "email");
  assert.match(await $("[name=email]").getAttribute("aria-describedby"), /^email-error-de /);
  await $("[name=email]").fill("anna@example.org");
  assert.equal(await $("#email-error-de").isVisible(), false, "Hinweis geht weg, sobald es stimmt");
  await $("[name=email]").press("Enter");
  assert.equal(await focused(page), "message");
  assert.deepEqual([posts, errors], [[], []]);
});

test("Erfolg: Senden läuft (nur einmal), dann Bestätigung mit der Adresse", async () => {
  let go; const wait = new Promise(ok => { go = ok; });
  const { page, posts, errors, $ } = await open({ wait });
  await $("label:has-text('Idee')").click();
  await fill($);
  await $("button").click();
  await $("button:has-text('Wird gesendet')").waitFor();
  await $("button").click({ force: true });
  go();
  await $("[data-part=sent]").waitFor();
  assert.match(await $("[data-part=sent]").innerText(), /gesendet[\s\S]*anna@example\.org/);
  assert.equal(await $("form").isVisible(), false, "Formular ist weg");
  assert.equal(await focused(page), "sent");
  assert.deepEqual(posts, [{ topic: "idea", email: "anna@example.org", message: "Hallo\nWelt", website: "" }]);
  assert.deepEqual(errors, []);
});

test("Fehler (503, 429, Netz): E-Mail-Adresse als Ausweg, Eingaben bleiben, zweiter Versuch geht", async () => {
  const { page, posts, server, $ } = await open();
  await fill($);
  for (const status of [503, 429, 0]) {
    server.status = status;
    await $("button").click();
    await page.waitForFunction(() => document.activeElement.dataset.part === "failed");
    assert.equal(await $("[data-part=failed] a[href='mailto:support@headstars.app']").isVisible(), true, "Status " + status);
    assert.equal(await $("[name=message]").inputValue(), "Hallo\nWelt");
    assert.equal(await $("button").innerText(), "Senden");
    await $("button").focus();
  }
  server.status = 204;
  await $("button").click();
  await $("[data-part=sent]").waitFor();
  assert.equal(await $("[data-part=failed]").isVisible(), false);
  assert.equal(posts.length, 4);
});

test("Sprache: ?lang=, Spielsprache, Browser, sonst Englisch; kein Querlaufen am Handy", async () => {
  const shown = async opts => {
    const { page, ctx, $ } = await open(opts);
    if (opts.save) { await page.evaluate(([k, l]) => localStorage.setItem(k, JSON.stringify({ lang: l })), [SAVE_KEY, opts.save]); await page.reload(); }
    assert.equal(await page.locator("section:visible").count(), 1);
    assert.equal(await $("form").isVisible(), true);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Breite");
    const l = await page.evaluate(() => document.documentElement.lang);
    await ctx.close();
    return l;
  };
  const narrow = { ...VIEW.portrait, viewport: { width: 320, height: 640 } };
  for (const l of ["de", "en", "es", "pt", "ru", "uk"]) assert.equal(await shown({ query: "?lang=" + l, view: narrow }), l);
  assert.equal(await shown({ save: "ru" }), "ru");
  assert.equal(await shown({ locale: "pt-BR" }), "pt");
  assert.equal(await shown({ locale: "fr-FR" }), "en");
});

test("Ohne JavaScript: kein Formular, aber die E-Mail-Adresse", async () => {
  const { page } = await open({ javaScriptEnabled: false });
  assert.equal(await page.locator("form:visible").count(), 0);
  assert.equal(await page.locator("section[data-l=de] a[href='mailto:support@headstars.app']").first().isVisible(), true);
});
