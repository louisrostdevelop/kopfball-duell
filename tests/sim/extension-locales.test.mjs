// Name und Kurzbeschreibung der Chrome-Erweiterung je Spielsprache (extension/_locales). Erlaubte Codes:
// https://developer.chrome.com/docs/extensions/reference/api/i18n#locales
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { LANGS } from "../../js/content/i18n.js";
import { ROOT } from "../../tools/files.mjs";

// Spielsprache → Code bei Chrome, wo er abweicht: „pt“ allein kennt Chrome nicht, die Spieltexte sind brasilianisch
const CHROME = { pt: "pt_BR" };
const DIR = join(ROOT, "extension/_locales");
const json = f => JSON.parse(readFileSync(f, "utf8"));
const manifest = json(join(ROOT, "extension/manifest.json"));
const locales = readdirSync(DIR);
const messages = Object.fromEntries(locales.map(l => [l, json(join(DIR, l, "messages.json"))]));
const text = (l, field) => field.replace(/__MSG_(\w+)__/g, (_, k) => messages[l][k].message);

test("jede Spielsprache hat ihre Texte, Hauptsprache Englisch", () => {
  assert.deepEqual([...locales].sort(), Object.keys(LANGS).map(l => CHROME[l] || l).sort());
  assert.equal(manifest.default_locale, "en");
});

test("alle Texte des Manifests kommen aus _locales und sind in jeder Sprache vollständig", () => {
  const used = [manifest.name, manifest.description, manifest.action.default_title].map(v => /^__MSG_(\w+)__$/.exec(v)?.[1]);
  assert.ok(used.every(Boolean), "fester Text im Manifest");
  for (const l of locales) {
    assert.deepEqual(Object.keys(messages[l]).sort(), [...used].sort(), l);
    for (const k of used) assert.ok(messages[l][k].message.trim(), `${l} leer: ${k}`);
  }
});

test("Kurzbeschreibung und Symbol-Hinweis sind übersetzt: kein Text steht in zwei Sprachen", () => {
  for (const field of [manifest.description, manifest.action.default_title]) {
    const seen = {};
    for (const l of locales) (seen[text(l, field)] ||= []).push(l);
    assert.deepEqual(Object.values(seen).filter(ls => ls.length > 1), [], field);
  }
});

test("Längen: Name höchstens 75, Kurzbeschreibung höchstens 132 Zeichen", () => {
  for (const l of locales) {
    assert.ok(text(l, manifest.name).length <= 75, `${l}: Name`);
    assert.ok(text(l, manifest.description).length <= 132, `${l}: Kurzbeschreibung`);
  }
});
