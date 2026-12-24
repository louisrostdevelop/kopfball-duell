// „Schreib uns“: Versand (workers/support/, Pfad /feedback), Adresse des Dienstes, technische Angaben ohne Personenbezug
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../../workers/support/worker.js";
import { FEEDBACK, ORIGIN, ORIGINS, SUPPORT } from "../../workers/support/limits.js";
import { fakeEnv } from "../../tools/dev-support.mjs";
import { DETAILS, KINDS, LIMITS } from "../../js/content/feedback.js";
import { feedbackUrl } from "../../js/adapters/server/feedback.js";
import { browserName, clean } from "../../js/app/diagnostics.js";

const GOOD = { kind: "broken", message: " Kein Ton\nnach dem Tor ", details: { version: "17 web", place: "pause, cpu stadion" } };
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
function setup(over = {}) {
  const { sent, keys, stores, env } = fakeEnv();
  const post = (body = GOOD, path = "/feedback", origin = ORIGIN) => worker.fetch(new Request("https://support-api.example" + path, {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify(body) }), { ...env, ...over });
  return { sent, keys, stores, post };
}

test("Rückmeldung: Mail mit erkennbarem Betreff, Text und Angaben, ohne Antwortadresse", async () => {
  const { sent, keys, post } = setup();
  assert.equal((await post()).status, 204);
  const [m] = sent;
  assert.deepEqual([m.to, m.subject, m.replyTo, m.attachments], ["owner@example.org", "Headstars Feedback: Etwas ist kaputt", undefined, undefined]);
  assert.match(m.text, /^Kein Ton\nnach dem Tor\n\nVersion: 17 web\nWo im Spiel: pause, cpu stadion\n\n--\n.*keine Antwort/);
  assert.deepEqual(keys, ["feedback"], "ein Schlüssel für alle, keine IP");
  for (const kind of KINDS) assert.equal((await post({ kind, message: "x" })).status, 204);
  assert.equal(new Set(sent.map(x => x.subject)).size, KINDS.length);
  assert.doesNotMatch(sent.map(x => x.subject + x.text).join(), /undefined/);
});

test("Rückmeldung: Antwortadresse und Bild nur, wenn sie mitkommen; auch aus der Erweiterung", async () => {
  const { sent, post } = setup();
  for (const origin of ORIGINS) {
    const r = await post({ ...GOOD, email: "anna@example.org", picture: JPEG.toString("base64") }, "/feedback", origin);
    assert.deepEqual([r.status, r.headers.get("Access-Control-Allow-Origin")], [204, origin]);
  }
  const [m] = sent;
  assert.equal(m.replyTo, "anna@example.org");
  assert.doesNotMatch(m.subject + m.text, /anna/);
  assert.deepEqual([m.attachments.length, m.attachments[0].type, Buffer.from(m.attachments[0].content)], [1, "image/jpeg", JPEG]);
});

test("Rückmeldung: ungültige Eingaben 400, zu groß 413, unbekannte Angaben fallen weg", async () => {
  const { sent, post } = setup();
  const bad = [null, [], "x", {}, { ...GOOD, kind: "x" }, { ...GOOD, message: " " }, { ...GOOD, message: 5 }, { ...GOOD, message: "x".repeat(LIMITS.message + 1) },
    { ...GOOD, email: "" }, { ...GOOD, email: "a@example.org\r\nBcc: b@example.org" }, { ...GOOD, picture: "iVBORw0KGgo=" }, { ...GOOD, picture: "/9j/<b>" }, { ...GOOD, picture: "/9j/" + "A".repeat(LIMITS.picture) }];
  for (const b of bad) assert.equal((await post(b)).status, 400, JSON.stringify(b).slice(0, 80));
  assert.equal((await post({ ...GOOD, x: "x".repeat(FEEDBACK.body) })).status, 413);
  assert.equal(sent.length, 0);
  assert.equal((await post({ ...GOOD, details: { ip: "1.2.3.4", place: 5, errors: "e".repeat(9000) } })).status, 204);
  assert.doesNotMatch(sent[0].text, /1\.2\.3\.4|Wo im Spiel/);
  assert.equal(/Letzte Fehler: (e+)/.exec(sent[0].text)[1].length, DETAILS.errors);
  assert.equal((await post({ ...GOOD, message: "Ж".repeat(LIMITS.message), picture: "/9j/" + "A".repeat(LIMITS.picture - 4) })).status, 204, "längste Nachricht mit größtem Bild passt");
});

test("Rückmeldung: eigene Tagesgrenze, der Support bleibt frei; Grenze pro Minute 429", async () => {
  const { sent, stores, post } = setup();
  for (let i = 0; i < FEEDBACK.daily; i++) assert.equal((await post()).status, 204);
  assert.equal((await post()).status, 429);
  assert.equal((await post({ topic: "idea", email: "anna@example.org", message: "x" }, "/")).status, 204);
  assert.equal(sent.length, FEEDBACK.daily + 1);
  assert.deepEqual([...stores.keys()], [FEEDBACK.key, SUPPORT.key]);
  assert.equal((await setup({ LIMITER: { limit: async () => ({ success: false }) } }).post()).status, 429);
});

test("Adresse: live der echte Dienst (auch in der Erweiterung), lokal nur ein lokaler Ersatz; CSP erlaubt ihn", () => {
  const at = u => feedbackUrl(new URL(u));
  const live = at("https://headstars.app/");
  assert.equal(live, "https://support-api.headstars.app/feedback");
  assert.equal(at("chrome-extension://liihkeloeefcolaciibkddnimdhnnbom/index.html"), live);
  assert.equal(at("https://headstars.app/?feedback=http://localhost:1/"), live);
  assert.equal(at("http://localhost:8765/"), null);
  assert.equal(at("http://127.0.0.1:8765/?feedback=https://support-api.headstars.app/feedback"), null);
  assert.equal(at("http://127.0.0.1:8765/?feedback=http://127.0.0.1:9/feedback"), "http://127.0.0.1:9/feedback");
  const read = f => readFileSync(new URL("../../" + f, import.meta.url), "utf8"), manifest = JSON.parse(read("extension/manifest.json"));
  for (const csp of [read("index.html"), manifest.content_security_policy.extension_pages]) assert.match(csp, /connect-src [^;]*https:\/\/support-api\.headstars\.app[ ;]/);
  assert.deepEqual([manifest.permissions, manifest.host_permissions], [undefined, undefined], "keine Berechtigung nötig");
});

test("Fehlermeldungen: ohne Namen, Raumcode, Adressen, Mail und Kennungen, Datei und Zeile bleiben", () => {
  assert.equal(clean("x is undefined (https://headstars.app/js/app/online.js?v=24:12:5)"), "x is undefined (online.js:12:5)");
  assert.equal(clean("Could not connect to peer kopfball-duell-v2-ab3d"), "Could not connect to peer [id]");
  assert.equal(clean("GET https://x.supabase.co/rest/v1/p?id=eq.5 anna@example.org"), "GET [url] [mail]");
  assert.equal(clean("user 3f0a1b2c-1111-4222-8333-444455556666"), "user [id]");
  assert.equal(clean("Raum Q7KX von Mia", ["Mia", "Q7KX", "", undefined]), "Raum … von …");
  assert.equal(clean("e is undefined in reset (e)", ["e", "a.(b"]), "… is undefined in reset (…)", "kurze Namen nur als ganzes Wort");
});

test("Browser grob: Name und Hauptversion", () => {
  const ua = { "Safari 18, iOS 18": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    "Chrome 140, Android 10": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
    "Samsung Internet 27, Android 10": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36",
    "Edge 140, Windows": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0",
    "Firefox 143, macOS": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:143.0) Gecko/20100101 Firefox/143.0", "?, ?": "x" };
  for (const [name, x] of Object.entries(ua)) assert.equal(browserName(x), name);
});
