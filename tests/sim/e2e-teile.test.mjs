// Browser-Tests in Teilen (tools/e2e.mjs --teil, .github/workflows/tests.yml): jede Datei läuft genau einmal
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { ROOT } from "../../tools/files.mjs";
import { DAUER, dauer, teile } from "../../tools/test-map.mjs";

const ALLE = readdirSync(new URL("../e2e/", import.meta.url)).filter(f => f.endsWith(".test.mjs")).map(f => f.replace(".test.mjs", "")).sort();
const liste = (...a) => { const t = /^Browser-Tests: (.*)$/m.exec(execFileSync(process.execPath, ["tools/e2e.mjs", "--list", ...a], { cwd: ROOT, encoding: "utf8" }))[1]; return t === "keine" ? [] : t.split(", "); };

test("Alle Teile zusammen sind alle Dateien, keine doppelt, auch bei neuen Dateien und jeder Auswahl", () => {
  for (const tests of [ALLE, [...ALLE, "neu-a", "neu-b", "neu-c"], ALLE.slice(0, 3), ["online"], []]) for (const n of [1, 2, 5, 6, 9]) {
    const t = teile(tests, n); assert.equal(t.length, n); assert.deepEqual(t.flat().sort(), [...tests].sort(), `${tests.length} Dateien in ${n} Teilen`);
  }
});

test("tools/e2e.mjs --teil: Vereinigung über den echten Aufruf, mit und ohne Auswahl", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].flatMap(k => liste("--teil", `${k}/6`)).sort(), ALLE);
  assert.deepEqual([1, 2].flatMap(k => liste("--teil", `${k}/2`, "online", "ui", "sync")).sort(), ["online", "sync", "ui"]);
  for (const falsch of ["0/6", "7/6", "x", ""]) assert.throws(() => execFileSync(process.execPath, ["tools/e2e.mjs", "--list", "--teil", falsch], { cwd: ROOT, stdio: "pipe" }), falsch);
});

test("Dauer nur für Dateien, die es gibt; die längste Datei läuft in 6 Teilen allein", () => {
  assert.deepEqual(Object.keys(DAUER).filter(t => !ALLE.includes(t)), []);
  const lang = [...ALLE].sort((a, b) => dauer(b) - dauer(a))[0]; assert.deepEqual(teile(ALLE, 6).find(t => t.includes(lang)), [lang]);
});
