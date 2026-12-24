// Jede veröffentlichte Seite nennt ihr Symbol: ohne den Verweis fragt der Browser /favicon.ico an, das es nicht gibt (404)
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { siteFiles } from "../../tools/files.mjs";

test("veröffentlichte Seiten: Verweis auf ein vorhandenes Symbol", () => {
  // captcha.html läuft nur als Rahmen in der Erweiterung, Rahmen fragen kein Symbol an
  const pages = siteFiles().filter(f => f.endsWith(".html") && f !== "captcha.html");
  assert.ok(pages.includes("support/index.html") && pages.includes("legal/privacy.html") && pages.includes("index.html"));
  for (const f of pages) {
    const href = (readFileSync(new URL("../../" + f, import.meta.url), "utf8").match(/<link rel="icon" href="([^"]+)"/) || [])[1];
    assert.ok(href, f + ": kein Icon-Verweis");
    const file = new URL(href, "https://x/" + f).pathname.slice(1);
    assert.ok(existsSync(new URL("../../" + file, import.meta.url)), `${f}: ${file} fehlt`);
  }
});
