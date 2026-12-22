// Paket der Chrome-Erweiterung (tools/extension-code.mjs): kein Verweis auf fremden Code, Fehlertext nennt die richtigen
// Adressen. Dazu die erlaubten Herkünfte der Edge Functions (supabase/functions/_shared/http.ts).
/* eslint no-template-curly-in-string: "off" -- geprüfter Code steht hier als Text */
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { adapt, problems, remoteCode } from "../../tools/extension-code.mjs";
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

const refused = (file, list, what) => { for (const bad of list) assert.match(remoteCode(file, bad).join("\n"), what, bad); };
const fine = (file, list) => { for (const ok of list) assert.deepEqual(remoteCode(file, ok), [], ok); };

test("Prüfung: fremde Skripte, Inline-Skripte und offene CSP im HTML; eigene Skripte und Links bleiben", () => {
  refused("x.html", ['<script src="https://example.com/api"></script>', '<script src="//example.com/api"></script>', "<script>alert(1)</script>", '<a onclick="x()">'], /Skript/);
  refused("x.html", ["script-src 'self' https://example.com;", "script-src 'self' 'unsafe-eval'\"", "worker-src blob:;"], /CSP erlaubt mehr/);
  refused("x.html", ["Erlaube challenges.cloudflare.com"], /Cloudflare/);
  fine("x.html", ['<script src="js/main.js?v=1"></script>', '<script type="application/ld+json">{}</script>', '<a href="https://headstars.app/captcha.html">',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'"]);
});

test("Prüfung: nur Adressen von der Liste, in jedem Dateityp", () => {
  refused("x.js", ['a = "https://example.com/"', "a = `wss://example.com/${b}`", 'a = "//example.com/x"', 'a = "HTTPS://example.com"', 'a = "https://headstars.app.example.com/"'], /fremde Adresse/);
  refused("x.css", ["a { background: url(https://example.com/a.png) }"], /fremde Adresse/);
  refused("x.json", ['{ "u": "https://example.com" }'], /fremde Adresse/);
  refused("x.js", ['a = "https://" + host', "a = `https://${host}/x`"], /zusammengesetzte Adresse/);
  fine("x.js", ['a = "https://headstars.app/captcha.html"', 'a = "wss://abc.supabase.co/x"', "// siehe https://example.com/a", "// tools/a/b.js", 'a = "links // rechts"']);
});

test("Prüfung: Skript- und WASM-Dateien von keiner fremden Adresse, auch nicht von erlaubten", () => {
  refused("x.js", ['s.src = "https://cdn.example.com/x.js?v=1"', "x = `//cdn.example.com/lib.min.js`", 's.src = "https://headstars.app/js/x.js"', 'fetch("https://headstars.app/x.wasm")'], /fremde Skript-Adresse/);
});

test("Prüfung: eval in jeder Schreibweise", () => {
  refused("x.js", ["eval(x)", "(0, eval)(s)", "const f = window.eval; f(s)", 'window["eval"](s)', "globalThis?.eval(s)", "const { eval: f } = window", "g = eval"], /Code aus Text/);
  fine("x.js", ["// eval(x)", 'a = "eval(x)"', "evaluate(x)"]);
});

test("Prüfung: Function in jeder Schreibweise", () => {
  refused("x.js", ["Function(s)", "new Function(x)", 'Function("return this")()', "window.Function(s)", '(() => {}).constructor("return 1")()'], /Code aus Text/);
  fine("x.js", ["setLogFunction(e)", "(function () {})()", "a.constructor === Object"]);
});

test("Prüfung: setTimeout und setInterval mit Text", () => {
  refused("x.js", ['setTimeout("alert(1)", 5)', "window.setInterval(`a()`, 5)", 'setTimeout("a(" + b + ")")'], /Code aus Text/);
  fine("x.js", ["setTimeout(go, 5)", 'setTimeout(() => a("x"), 5)']);
});

test("Prüfung: import nur mit festem Text aus dem Paket", () => {
  refused("x.js", ["import(variable)", "import(`./${name}.js`)", 'import("./" + name)'], /import\(\) ohne festen Text/);
  refused("x.js", ['import x from "https://esm.sh/x"', 'import("https://esm.sh/x")', 'export * from "//esm.sh/x"', 'import "lodash"'], /Import von fremder Adresse/);
  fine("x.js", ['import x from "./x.js"', 'import("../a/b.js")', 'export { y } from "/y.js"']);
});

test("Prüfung: Worker und WebAssembly", () => {
  refused("x.js", ['new Worker("https://example.com/w")', 'new Worker("w.js")', "new SharedWorker(u)", "new window.Worker(u)", 'importScripts("a.js")'], /Worker|nachgeladenes Skript/);
  refused("x.js", ["WebAssembly.instantiate(b)", "window.WebAssembly.instantiateStreaming(fetch(u))"], /WebAssembly/);
});

test("Prüfung: createElement mit Skript oder mit variablem Namen und fremder Adresse", () => {
  refused("x.js", ["document.createElement('script')", 'd.createElementNS(ns, "script")', 'd.createElement("SCRIPT")'], /nachgeladenes Skript/);
  refused("x.js", ['const e = document.createElement(tag); e.src = "https://example.com/api"'], /fremde Adresse/);
  fine("x.js", ["document.createElement(tag)", 'document.createElement("canvas")']);
});

test("Prüfung: Datei, die sich nicht lesen lässt, fällt auf", () => refused("x.js", ["a = = 1"], /nicht lesbar/));

test("Paket: Web-Adapter in main.js, fehlender Import und fehlende Datei aus index.html brechen den Build ab", () => {
  const dir = mkdtempSync(join(tmpdir(), "hs-paket-"));
  const put = (f, text) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); };
  try {
    for (const f of gameFiles()) { mkdirSync(dirname(join(dir, f)), { recursive: true }); cpSync(join(ROOT, f), join(dir, f)); }
    for (const f of code) put(f, adapt(f, read(f)));
    assert.deepEqual(problems(dir), [], "echtes Paket");
    const main = readFileSync(join(dir, "js/main.js"), "utf8"), html = readFileSync(join(dir, "index.html"), "utf8");
    put("js/main.js", main + "\nwebPlatform();\n");
    assert.deepEqual(problems(dir), ["js/main.js: Web-Adapter: webPlatform"]);
    put("js/main.js", main + '\nimport "./fehlt.js"; import(\'./fehlt2.js\');\n');
    assert.deepEqual(problems(dir), ["js/main.js: Import fehlt im Paket: ./fehlt.js", "js/main.js: Import fehlt im Paket: ./fehlt2.js"]);
    put("js/main.js", main);
    put("index.html", html + '<link rel="stylesheet" href="css/fehlt.css?v=1"><a href="admin.html">');
    assert.deepEqual(problems(dir), ["index.html: verlinkte Datei fehlt im Paket: css/fehlt.css", "index.html: verlinkte Datei fehlt im Paket: admin.html"]);
    put("index.html", html);
    rmSync(join(dir, "vendor/qrcode.js"));
    assert.deepEqual(problems(dir), ["index.html: verlinkte Datei fehlt im Paket: vendor/qrcode.js"]);
  } finally { rmSync(dir, { recursive: true, force: true }); }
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
