// Service Worker: speichert alle Spieldateien vorab (sonst fehlt offline ein Modul)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { coreFiles, moduleFiles, renderList, renderPreload } from "../../tools/sw-files.mjs";

test("Dateiliste in sw.js ist aktuell (sonst: node tools/sw-files.mjs)", () => {
  const sw = readFileSync(new URL("../../sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes(renderList(coreFiles())));
});

test("Vorab-Ladeliste der Module in index.html ist aktuell (sonst: node tools/sw-files.mjs)", () => {
  const files = moduleFiles(), html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  assert.ok(files.length > 100 && files.includes("js/adapters/platform/web.js") && files.includes("js/content/dmath.js"), "Importe erkannt: " + files.length);
  assert.ok(html.includes(renderPreload(files)));
});

test("Vorab speichern fragt nach, statt alles neu zu laden", () => {
  const sw = readFileSync(new URL("../../sw.js", import.meta.url), "utf8");
  assert.match(sw, /addAll\(CORE\.map\(u => new Request\(u, \{ cache: "no-cache" \}\)\)\)/);
});
