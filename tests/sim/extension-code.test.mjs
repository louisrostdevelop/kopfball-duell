// Paket der Chrome-Erweiterung (tools/extension-code.mjs): kein Verweis auf fremden Code, Fehlertext nennt die richtigen
// Adressen. Dazu die erlaubten Herkünfte der Edge Functions (supabase/functions/_shared/http.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { adapt, remoteCode } from "../../tools/extension-code.mjs";
import { ROOT, gameFiles, siteFiles } from "../../tools/files.mjs";
import { EXTENSION_ORIGINS } from "../../js/bridge/origins.js";

const read = f => readFileSync(join(ROOT, f), "utf8");
const code = gameFiles().filter(f => /\.(js|html|css|webmanifest)$/.test(f));

test("Paket: ohne Web-Adapter, Turnstile und Rechtstexte; auf der Webseite liegen sie weiter", () => {
  const web = ["js/adapters/platform/web.js", "js/adapters/server/turnstile.js", "legal/privacy.html"];
  assert.deepEqual(gameFiles().filter(f => web.includes(f) || f.startsWith("legal/")), []);
  for (const f of web) assert.ok(siteFiles().includes(f), f);
});

test("Paket: nach dem Anpassen kein fremder Code; ohne Anpassen fällt er auf", () => {
  assert.deepEqual(code.flatMap(f => remoteCode(f, adapt(f, read(f)))), []);
  assert.ok(remoteCode("index.html", read("index.html")).length >= 2, "Adresse und CSP");
  assert.ok(remoteCode("turnstile.js", read("js/adapters/server/turnstile.js")).length >= 2, "Adresse und nachgeladenes Skript");
});

test("Prüfung findet fremden Code in jeder Form und lässt Links in Ruhe", () => {
  for (const bad of ['s.src = "https://cdn.example.com/x.js?v=1"', "x = `//cdn.example.com/lib.min.js`", '<script src="https://example.com/api"></script>',
    "<script>alert(1)</script>", '<a onclick="x()">', 'import x from "https://esm.sh/x"', 'import("https://esm.sh/x")', 'importScripts("a.js")',
    "document.createElement('script')", "eval(x)", "new Function(x)", 'Function("return this")()',
    "script-src 'self' https://example.com;", "script-src 'self' 'unsafe-eval'\"", "Erlaube challenges.cloudflare.com"]) assert.notDeepEqual(remoteCode("x", bad), [], bad);
  for (const ok of ['<script src="js/main.js?v=1"></script>', '<script type="application/ld+json">{}</script>', "https://headstars.app/captcha.html",
    "setLogFunction(e)", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'", "// tools/a/b.js"]) assert.deepEqual(remoteCode("x", ok), [], ok);
});

test("Anpassen bricht ab, wenn der Quellcode nicht mehr passt", () => {
  assert.throws(() => adapt("js/main.js", "boot();"), /js\/main\.js: 0-mal statt 1-mal/);
});

test("Text bei gesperrtem Captcha: headstars.app und cloudflare.com, in jeder Sprache", () => {
  const langs = code.filter(f => f.startsWith("js/content/i18n/") && read(f).includes('"acc.captchaBlocked.text"'));
  assert.equal(langs.length, 6);
  for (const f of langs) assert.match(adapt(f, read(f)), /"acc\.captchaBlocked\.text": ".* headstars\.app \S+ cloudflare\.com[ ,]/, f);
});

test("Edge Functions: Erweiterung immer erlaubt, auch mit ALLOWED_ORIGINS; Fremde nicht", async () => {
  const old = globalThis.Deno;
  try {
    for (const env of [undefined, "https://headstars.app"]) {
      globalThis.Deno = { env: { get: () => env } };
      const { cors } = await import("../../supabase/functions/_shared/http.ts?" + (env ? "env" : "standard"));
      const allowed = origin => cors(new Request("https://x.invalid", { headers: { origin } }))["Access-Control-Allow-Origin"];
      for (const o of ["https://headstars.app", ...EXTENSION_ORIGINS]) assert.equal(allowed(o), o);
      for (const o of ["https://evil.example", "chrome-extension://" + "a".repeat(32)]) assert.equal(allowed(o), "https://headstars.app");
    }
  } finally { globalThis.Deno = old; }
});
