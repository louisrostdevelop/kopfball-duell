// Support-Formular: Versand (workers/support/worker.js) und erzeugte Seite (tools/gen-support.mjs)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as entry from "../../workers/support/worker.js";
import { DAILY_LIMIT, MAX_BODY, ORIGIN } from "../../workers/support/limits.js";
import { LIMITS } from "../../support/form.js";
import { TEXT, supportPage } from "../../tools/gen-support.mjs";
import { LANGS } from "../../js/content/i18n.js";
import { gameFiles, siteFiles } from "../../tools/files.mjs";
import { coreFiles } from "../../tools/sw-files.mjs";

const { default: worker, DailyCounter } = entry;
const GOOD = { topic: "account", email: "anna@example.org", message: "Hallo,\nwo ist mein Konto?", website: "" };
function setup(over = {}) {
  const sent = [], keys = [], store = new Map();
  const counter = new DailyCounter({ storage: { get: async k => store.get(k), put: async (k, v) => { store.set(k, v); } } });
  const env = { MAIL_FROM: "form@example.org", MAIL_TO: "owner@example.org", MAIL: { send: async m => { sent.push(m); } },
    LIMITER: { limit: async ({ key }) => { keys.push(key); return { success: true }; } },
    COUNTER: { idFromName: n => n, get: () => counter }, ...over };
  const post = (body = GOOD, { method = "POST", origin = ORIGIN, type = "application/json", headers = {} } = {}) => worker.fetch(new Request("https://support-api.example/", {
    method, headers: { Origin: origin, "Content-Type": type, ...headers }, ...(method === "POST" ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}) }), env);
  return { env, sent, keys, store, post };
}

test("Versand: Mail an MAIL_TO, Antwort an den Absender, dessen Adresse nicht im Betreff", async () => {
  const { sent, keys, store, post } = setup();
  const r = await post();
  assert.equal(r.status, 204);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.equal(sent.length, 1);
  const [m] = sent;
  assert.deepEqual([m.from.email, m.to, m.replyTo, m.subject], ["form@example.org", "owner@example.org", GOOD.email, "Headstars Support: Konto"]);
  assert.ok(m.text.includes(GOOD.message) && m.text.includes(GOOD.email));
  assert.deepEqual(keys, ["support"], "ein Schlüssel für alle, keine IP");
  assert.deepEqual([...store.values()], [{ day: new Date().toISOString().slice(0, 10), count: 1 }], "gespeichert wird nur Tag und Anzahl");
});
test("Versand: der Einstieg exportiert nur Handler und Zähler (sonst startet der Worker nicht)", () => {
  assert.deepEqual(Object.keys(entry).sort(), ["DailyCounter", "default"]);
});
test("Versand: ohne Konfiguration 503, für die Seite lesbar", async () => {
  for (const k of ["MAIL", "MAIL_FROM", "MAIL_TO", "LIMITER", "COUNTER"]) {
    const { sent, post } = setup({ [k]: undefined }), r = await post();
    assert.equal(r.status, 503, k);
    assert.equal(r.headers.get("Access-Control-Allow-Origin"), ORIGIN);
    assert.equal(sent.length, 0);
  }
});
test("Versand: nur von headstars.app, nur POST mit JSON", async () => {
  const { sent, post } = setup();
  for (const origin of ["https://evil.example", "https://headstars.app.evil.example", "http://headstars.app", "null", ""]) {
    const r = await post(GOOD, { origin });
    assert.equal(r.status, 403, origin);
    assert.equal(r.headers.get("Access-Control-Allow-Origin"), null);
  }
  const pre = await post(null, { method: "OPTIONS" });
  assert.deepEqual([pre.status, pre.headers.get("Access-Control-Allow-Headers")], [204, "content-type"]);
  assert.equal((await post(null, { method: "GET" })).status, 405);
  assert.equal((await post(GOOD, { type: "text/plain" })).status, 415);
  assert.equal(sent.length, 0);
});
test("Versand: ungültige Eingaben 400, Honeypot still verworfen, zu groß 413", async () => {
  const { sent, keys, post } = setup();
  const bad = ["{", "null", "[]", { ...GOOD, topic: "x" }, { ...GOOD, topic: undefined }, { ...GOOD, message: " " }, { ...GOOD, message: 5 }, { ...GOOD, message: "x".repeat(LIMITS.message + 1) },
    ...["", "anna", "anna@example", "a@b@example.org", "a@example.org,b@example.org", "a@example.org\r\nBcc: b@example.org", "Anna <a@example.org>", "a".repeat(250) + "@example.org"].map(email => ({ ...GOOD, email }))];
  for (const b of bad) assert.equal((await post(b)).status, 400, JSON.stringify(b).slice(0, 80));
  assert.equal((await post({ ...GOOD, website: "https://spam.example" })).status, 204);
  assert.equal((await post("x".repeat(MAX_BODY + 1))).status, 413, "auch ohne Content-Length");
  assert.equal((await post(GOOD, { headers: { "Content-Length": String(MAX_BODY + 1) } })).status, 413);
  assert.deepEqual([sent.length, keys.length], [0, 0]);
  assert.equal((await post({ ...GOOD, message: "Ж".repeat(LIMITS.message) })).status, 204, "längste kyrillische Nachricht passt");
});
test("Versand: Rate-Limit und Tageslimit 429, neuer Tag zählt neu, Fehler beim Senden 502", async () => {
  const slow = setup({ LIMITER: { limit: async () => ({ success: false }) } });
  assert.equal((await slow.post()).status, 429);
  assert.equal(slow.sent.length + slow.store.size, 0);

  const { sent, store, post } = setup();
  for (let i = 0; i < DAILY_LIMIT; i++) assert.equal((await post()).status, 204);
  assert.equal((await post()).status, 429);
  assert.equal(sent.length, DAILY_LIMIT);
  store.set("today", { day: "2020-01-01", count: DAILY_LIMIT });
  assert.equal((await post()).status, 204);

  assert.equal((await setup({ MAIL: { send: async () => { throw new Error("E_X"); } } }).post()).status, 502);
});

test("Support-Seite ist aktuell (npm run legal) und hat jede Spielsprache vollständig", () => {
  const html = supportPage();
  assert.equal(readFileSync(new URL("../../support/index.html", import.meta.url), "utf8"), html, "veraltet: npm run legal");
  assert.deepEqual(Object.keys(TEXT).sort(), Object.keys(LANGS).sort());
  for (const [l, t] of Object.entries(TEXT)) {
    assert.deepEqual(Object.keys(t), Object.keys(TEXT.de), l);
    assert.ok(html.includes(`<section data-l="${l}" lang="${l}">`));
  }
  assert.doesNotMatch(html, /undefined/);
  const css = readFileSync(new URL("../../legal/style.css", import.meta.url), "utf8");
  for (const l of Object.keys(LANGS)) assert.ok(css.includes(`:not([data-show="${l}"]) [data-l="${l}"]`), l + " ausblendbar");
});
test("Support-Seite: nur auf der Webseite, nicht in der Erweiterung und nicht vorab gespeichert", () => {
  const mine = f => /^(support|workers)\//.test(f);
  assert.deepEqual(siteFiles().filter(mine), ["support/form.js", "support/index.html", "support/support.css", "support/support.js"]);
  assert.deepEqual([...gameFiles(), ...coreFiles()].filter(mine), []);
});
