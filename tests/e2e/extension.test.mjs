// Chrome-Erweiterung (MV3) im echten Chromium: Dev-Build (tools/build-extension.mjs --dev) entpackt laden, Spiel als
// Erweiterungsseite öffnen, CSP des Manifests prüfen, Klick aufs Symbol öffnet einen Tab.
// Laut https://playwright.dev/docs/chrome-extensions: persistenter Kontext, channel "chromium", ID aus der Adresse des
// Service Workers.
// Nie live: in der Erweiterung greift die localhost-Ausnahme von backendConfig nicht, das Spiel meldet sich also beim
// echten Projekt an. Darum beantwortet der Test Supabase, headstars.app (Brücke aus dem Repo) und PeerJS selbst, jede
// andere Anfrage lässt den Test scheitern, und der Browser löst gar keine Namen auf.
/* global chrome -- Service Worker der Erweiterung (sw.evaluate) */
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../../tools/files.mjs";
import { EXTENSION_ORIGINS } from "../../js/bridge/origins.js";
import { playwright } from "./lib.mjs";

// Ersatz für das Turnstile-Skript von Cloudflare: besteht sofort
const TURNSTILE = `window.turnstile = { render: (box, o) => { setTimeout(() => o.callback("TEST-TOKEN"), 0); return 1; }, remove() {} };`;
const foreign = [];
let ctx, sw, id, tmp, signups = [];

async function answer(route) {
  const req = route.request(), u = new URL(req.url());
  const headers = { "access-control-allow-origin": "*" };
  if (/\.supabase\.co$/.test(u.host)) {
    if (u.pathname === "/auth/v1/signup") signups.push(req.postDataJSON());
    return route.fulfill({ json: { ok: true }, headers });   // keine gültige Sitzung: das Spiel läuft lokal weiter
  }
  if (/\.peerjs\.com$/.test(u.host)) return route.fulfill({ json: {}, headers });
  if (u.host === "headstars.app") {
    const mode = u.searchParams.get("test");   // Brücke, die nicht antwortet
    if (mode === "offline") return route.abort("connectionrefused");
    if (mode === "stumm") return route.fulfill({ body: "<!doctype html><p>stumm</p>", contentType: "text/html" });
    const file = join(ROOT, u.pathname);
    if (!/^\/(captcha\.html|js\/[\w/-]+\.js)$/.test(u.pathname) || !existsSync(file)) return route.fulfill({ status: 404, body: "<!doctype html><p>404</p>", contentType: "text/html" });
    return route.fulfill({ body: readFileSync(file), contentType: file.endsWith(".js") ? "text/javascript" : "text/html" });
  }
  if (u.host === "challenges.cloudflare.com" && req.frame().url().startsWith("https://headstars.app/captcha.html")) return route.fulfill({ body: TURNSTILE, contentType: "text/javascript" });
  foreign.push(req.method() + " " + req.url());
  return route.abort();
}

before(async () => {
  execFileSync(process.execPath, ["tools/build-extension.mjs", "--dev"], { cwd: ROOT, stdio: "pipe" });
  // Kopie mit Prüfseite ohne eigene Meta-CSP: dort gilt nur die CSP aus dem Manifest
  tmp = mkdtempSync(join(tmpdir(), "hs-ext-"));
  const ext = join(tmp, "ext");
  cpSync(join(ROOT, "dist/extension-dev"), ext, { recursive: true });
  writeFileSync(join(ext, "csp-probe.html"), `<!doctype html><meta charset="utf-8"><script src="csp-probe.js"></script>`);
  writeFileSync(join(ext, "csp-probe.js"), `window.__loaded = [];
addEventListener("DOMContentLoaded", () => {
  for (const u of ["https://headstars.app/captcha.html", "https://example.com/"]) {
    const f = document.createElement("iframe"); f.src = u; f.onload = () => __loaded.push(u); document.body.append(f);
  }
});`);
  const { chromium } = await playwright();
  ctx = await chromium.launchPersistentContext(join(tmp, "profil"), {
    channel: "chromium", locale: "de-DE", viewport: { width: 1366, height: 768 },
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, "--host-resolver-rules=MAP * ~NOTFOUND"],
  });
  await ctx.route(/^https?:/, answer);
  await ctx.routeWebSocket(/^wss?:/, ws => {   // nimmt an, ohne ins Netz zu gehen
    if (!/^wss:\/\/[\w-]+\.(peerjs\.com|supabase\.co)\//.test(ws.url())) foreign.push("WS " + ws.url());
  });
  [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent("serviceworker");
  id = new URL(sw.url()).host;
});
afterEach(() => { signups = []; assert.deepEqual(foreign.splice(0), [], "fremde Anfragen"); });
after(async () => { await ctx?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }); });

async function extPage(path) {
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push("Seitenfehler: " + e.message));
  page.on("console", m => { if (m.type() === "error") errors.push("Konsole: " + m.text()); });
  await page.addInitScript(() => {
    window.__csp = window.__csp || [];
    document.addEventListener("securitypolicyviolation", e => window.__csp.push(e.violatedDirective + " " + e.blockedURI));
  });
  await page.goto(`chrome-extension://${id}/${path}`);
  return { page, errors };
}

const until = async (fn, ms) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise(r => { setTimeout(r, 50); })) if (await fn()) return; };

test("Dev-Build: feste ID, in js/bridge/origins.js eingetragen", () => {
  assert.match(id, /^[a-p]{32}$/, "ID aus dem Service Worker: " + sw.url());
  assert.ok(EXTENSION_ORIGINS.includes("chrome-extension://" + id), `chrome-extension://${id} fehlt in js/bridge/origins.js`);
});

test("Startbildschirm als Erweiterungsseite, keine CSP-Verletzung", async () => {
  const { page, errors } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached", timeout: 8000 });
  await page.locator("#btnPlay").waitFor({ state: "visible", timeout: 4000 });
  await page.waitForTimeout(500);
  assert.deepEqual(await page.evaluate(() => window.__csp), [], "CSP-Verletzungen");
  assert.deepEqual(errors, [], "Fehler auf der Seite");
  await page.close();
});

test("Captcha im echten Spiel: Brücke auf headstars.app liefert das Token, es kommt in der Gast-Anmeldung an", async () => {
  const { page } = await extPage("index.html");
  await until(() => signups.length, 10000);
  assert.deepEqual(signups, [{ data: {}, gotrue_meta_security: { captcha_token: "TEST-TOKEN" } }]);
  const frame = page.locator('iframe[src="https://headstars.app/captcha.html"]');
  assert.equal(await frame.count(), 1);
  assert.equal(await frame.isVisible(), false, "ohne Klick bleibt die Brücke versteckt");
  await page.close();
});

test("Rechts- und Info-Links zeigen auf headstars.app", async () => {
  const { page } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached", timeout: 8000 });
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("settings"));
  const hrefs = sel => page.locator(sel).evaluateAll(as => as.map(a => a.getAttribute("href")));
  const legal = await hrefs("a[data-legal]"), info = await hrefs("a[data-info]");
  assert.deepEqual([...new Set(legal)].sort(), ["imprint", "privacy", "terms"].map(d => `https://headstars.app/legal/${d}.html?lang=de`));
  assert.deepEqual(info, ["https://headstars.app/de/", "https://headstars.app/de/gegen-freunde/"]);
  await page.close();
});

test("Brücke nicht erreichbar, 404 oder stumm: nach 20 s captcha_load_timeout", async () => {
  const page = await ctx.newPage();
  await page.clock.install();
  await page.goto(`chrome-extension://${id}/csp-probe.html`);
  await page.evaluate(async () => {
    const { bridgeCaptcha } = await import("/js/adapters/platform/extension.js");
    window.out = {}; window.loads = 0;
    for (const [name, path] of [["offline", "captcha.html?test=offline"], ["404", "gibtsnicht.html"], ["stumm", "captcha.html?test=stumm"]]) {
      bridgeCaptcha({ url: "https://headstars.app/" + path })("key")({ user: true }).then(t => { window.out[name] = t; }, e => { window.out[name] = e.message; });
    }
    await Promise.resolve();
    document.querySelectorAll("iframe[title=Captcha]").forEach(f => f.addEventListener("load", () => { window.loads++; }));
  });
  await until(() => page.evaluate(() => window.loads === 3), 8000);
  assert.equal(await page.evaluate(() => window.loads), 3, "load feuert auch bei Fehlerseiten");
  await page.clock.fastForward(19000);
  assert.deepEqual(await page.evaluate(() => window.out), {}, "vorher wartet der Adapter noch");
  await page.clock.fastForward(1500);
  assert.deepEqual(await page.evaluate(() => window.out), { offline: "captcha_load_timeout", 404: "captcha_load_timeout", stumm: "captcha_load_timeout" });
  await page.close();
});

test("CSP aus dem Manifest: Rahmen nur von headstars.app", async () => {
  const { page } = await extPage("csp-probe.html");
  await page.waitForFunction(() => window.__loaded.length === 2 && window.__csp.length > 0, null, { timeout: 8000 });
  assert.deepEqual(await page.evaluate(() => window.__csp), ["frame-src https://example.com"], "fremder Rahmen gesperrt, headstars.app erlaubt");
  const inner = page.frames().find(f => f.url() === "https://headstars.app/captcha.html");
  assert.equal(await inner?.title(), "Headstars Captcha", "headstars.app im Rahmen geladen");
  await page.close();
});

test("CSP aus dem Manifest: Verbindungen zu Supabase und PeerJS, sonst nirgends", async () => {
  const { page } = await extPage("csp-probe.html");
  const r = await page.evaluate(async () => {
    const get = u => fetch(u).then(x => x.json()).then(j => j.ok, () => "gesperrt");
    const ws = await new Promise(ok => {
      const w = new WebSocket("wss://0.peerjs.com/peerjs");
      w.onopen = () => { ok("offen"); w.close(); }; w.onerror = () => ok("gesperrt");
    });
    return { supabase: await get("https://abc.supabase.co/rest/v1/"), peerjs: ws, fremd: await get("https://example.com/api") };
  });
  await page.waitForTimeout(200);
  assert.deepEqual(r, { supabase: true, peerjs: "offen", fremd: "gesperrt" });
  const csp = (await page.evaluate(() => window.__csp)).filter(v => v.startsWith("connect-src"));
  assert.deepEqual(csp, ["connect-src https://example.com/api"], "nur die fremde Adresse verletzt connect-src");
  await page.close();
});

test("Klick aufs Symbol öffnet das Spiel in einem neuen Tab", async () => {
  assert.equal(await sw.evaluate(() => chrome.action.onClicked.hasListeners()), true, "background.js hört auf den Klick");
  const tab = ctx.waitForEvent("page", { timeout: 5000 });
  await sw.evaluate(() => chrome.action.onClicked.dispatch({}));
  const page = await tab;
  await page.waitForLoadState();
  assert.equal(page.url(), `chrome-extension://${id}/index.html`);
  await page.waitForSelector("#loading.done", { state: "attached", timeout: 8000 });
  await page.close();
});
