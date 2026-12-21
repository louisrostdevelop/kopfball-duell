// Chrome-Erweiterung (MV3) im echten Chromium: Dev-Build (tools/build-extension.mjs --dev) entpackt laden, Spiel als
// Erweiterungsseite öffnen, CSP des Manifests prüfen, Klick aufs Symbol öffnet einen Tab.
// Laut https://playwright.dev/docs/chrome-extensions: persistenter Kontext, channel "chromium", ID aus der Adresse des
// Service Workers. Kein Netz: headstars.app und fremde Seiten beantwortet der Test selbst.
/* global chrome -- Service Worker der Erweiterung (sw.evaluate) */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../../tools/files.mjs";
import { EXTENSION_ORIGINS } from "../../js/bridge/origins.js";
import { playwright } from "./lib.mjs";

// Erwartete CSP-Verletzungen (Muster auf "Direktive Adresse"). Turnstile lädt das Spiel direkt; Erweiterungen dürfen
// keine fremden Skripte laden, dort läuft das Captcha über die Brücke auf headstars.app (captcha.html).
const KNOWN_CSP = [/^script-src-elem https:\/\/challenges\.cloudflare\.com\//];
let ctx, sw, id, tmp;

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
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
  });
  await ctx.route(/^https:\/\/(headstars\.app|example\.com)\//, r => r.fulfill({ body: "<!doctype html><p>Rahmen</p>", contentType: "text/html" }));
  await ctx.route(/^https:\/\/[\w-]+\.supabase\.co\//, r => r.fulfill({ json: { ok: true }, headers: { "access-control-allow-origin": "*" } }));
  await ctx.routeWebSocket(/^wss:\/\/[\w-]+\.peerjs\.com\//, () => {});   // nimmt an, ohne ins Netz zu gehen
  [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent("serviceworker");
  id = new URL(sw.url()).host;
});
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

test("Dev-Build: feste ID, in js/bridge/origins.js eingetragen", () => {
  assert.match(id, /^[a-p]{32}$/, "ID aus dem Service Worker: " + sw.url());
  assert.ok(EXTENSION_ORIGINS.includes("chrome-extension://" + id), `chrome-extension://${id} fehlt in js/bridge/origins.js`);
});

test("Startbildschirm als Erweiterungsseite, keine unbekannte CSP-Verletzung", async () => {
  const { page, errors } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached", timeout: 8000 });
  await page.locator("#btnPlay").waitFor({ state: "visible", timeout: 4000 });
  await page.waitForTimeout(500);
  const csp = (await page.evaluate(() => window.__csp)).filter(v => !KNOWN_CSP.some(re => re.test(v)));
  assert.deepEqual(csp, [], "CSP-Verletzungen");
  assert.deepEqual(errors.filter(e => !/Content Security Policy/.test(e)), [], "Fehler auf der Seite (CSP siehe oben)");
  await page.close();
});

test("CSP aus dem Manifest: Rahmen nur von headstars.app", async () => {
  const { page } = await extPage("csp-probe.html");
  await page.waitForFunction(() => window.__loaded.length === 2 && window.__csp.length > 0, null, { timeout: 8000 });
  assert.deepEqual(await page.evaluate(() => window.__csp), ["frame-src https://example.com"], "fremder Rahmen gesperrt, headstars.app erlaubt");
  const inner = page.frames().find(f => f.url() === "https://headstars.app/captcha.html");
  assert.equal(await inner?.textContent("p"), "Rahmen", "headstars.app im Rahmen geladen");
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
