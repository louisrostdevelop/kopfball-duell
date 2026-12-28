// Chrome-Erweiterung (MV3) im echten Chromium: Dev-Build (tools/build-extension.mjs --dev) entpackt laden, Spiel als
// Erweiterungsseite öffnen, CSP des Manifests prüfen, vor dem Klick auf „Spielen“ geht nichts nach außen, Klick aufs
// Symbol öffnet einen Tab, Updates unterbrechen kein Spiel und öffnen es danach wieder.
// Laut https://playwright.dev/docs/chrome-extensions: persistenter Kontext, channel "chromium", ID aus der Adresse des
// Service Workers.
// Nie live: in der Erweiterung greift die localhost-Ausnahme von backendConfig nicht, das Spiel meldet sich also beim
// echten Projekt an. Darum beantwortet der Test Supabase, headstars.app (Brücke aus dem Repo) und PeerJS selbst, jede
// andere Anfrage lässt den Test scheitern, und der Browser löst gar keine Namen auf.
/* global chrome -- Service Worker und Seiten der Erweiterung (evaluate) */
import { test, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT } from "../../tools/files.mjs";
import { EXTENSION_ORIGINS } from "../../js/bridge/origins.js";
import { VERSION } from "../../js/app/state.js";
import worker from "../../workers/support/worker.js";
import { fakeEnv } from "../../tools/dev-support.mjs";
import { click, playwright, SAVE_KEY, vorbereiten } from "./lib.mjs";

// Die echte CORS-Regel der Edge Functions (Deno gibt es hier nicht: ohne ALLOWED_ORIGINS gilt der Standard)
globalThis.Deno = { env: { get: () => undefined } };
const { cors } = await import("../../supabase/functions/_shared/http.ts");

const SESSION = "kopfball-duell-session";   // js/adapters/server/supabase-rest.js
const account = n => ({ access_token: "a" + n, refresh_token: "r" + n, expires_in: 3600, user: { id: "u" + n, is_anonymous: true } });

// Ersatz für das Turnstile-Skript von Cloudflare: besteht sofort
const TURNSTILE = `window.turnstile = { render: (box, o) => { setTimeout(() => o.callback("TEST-TOKEN"), 0); return 1; }, remove() {} };`;
// ?test=klick: verlangt einen Klick, zeigt also das Kästchen, und bleibt dann stehen
const TURNSTILE_CLICK = `window.turnstile = { render: (box, o) => { setTimeout(() => o["before-interactive-callback"](), 0); return 1; }, remove() {} };`;
const RELAY = { urls: ["turn:relay.invalid:3478"], username: "TEST-USER", credential: "TEST-PASS" };
const foreign = [], sent = [], tokens = [];   // fremde Anfragen; alle Anfragen nach außen
const support = fakeEnv();   // Versand von „Schreib uns“: der echte Worker, Mails in einer Liste
let ctx, sw, id, tmp, ext, signups = [], blocker = false, site = null;   // blocker: Turnstile gesperrt; site: Antwort des Servers auf „me“, dann liefert headstars.app das ganze Spiel

async function answer(route) {
  const req = route.request(), u = new URL(req.url());
  const headers = { "access-control-allow-origin": "*" };   // so antworten PeerJS und bei Supabase Anmeldung und Datenbank
  sent.push(req.method() + " " + req.url());
  if (/\.supabase\.co$/.test(u.host)) {
    if (u.pathname === "/auth/v1/signup") { signups.push(req.postDataJSON()); return route.fulfill({ json: account(signups.length), headers }); }
    if (u.pathname === "/auth/v1/token") { tokens.push(req.postDataJSON().refresh_token); return route.fulfill({ json: { ...account("web"), refresh_token: "neu" + tokens.length }, headers }); }
    if (site && u.pathname === "/rest/v1/rpc/me") return route.fulfill({ json: site, headers });
    if (u.pathname.startsWith("/rest/v1/rpc/")) return route.fulfill({ status: 503, json: {}, headers });   // Server-Funktionen gestört: das Spiel läuft lokal weiter
    if (u.pathname.startsWith("/functions/v1/")) {
      const allow = cors(new Request(u, { headers: { origin: await req.headerValue("origin") } }));
      return route.fulfill({ json: u.pathname.endsWith("/turn") ? { iceServers: [RELAY], ttl: 7200 } : {}, headers: allow });
    }
    return route.fulfill({ json: { ok: true }, headers });
  }
  if (/\.peerjs\.com$/.test(u.host)) return route.fulfill({ json: {}, headers });
  if (u.host === "headstars.app") {
    const mode = u.searchParams.get("test");   // Brücke, die nicht antwortet
    if (mode === "offline") return route.abort("connectionrefused");
    if (mode === "stumm") return route.fulfill({ body: "<!doctype html><p>stumm</p>", contentType: "text/html" });
    const file = join(ROOT, u.pathname === "/" ? "index.html" : u.pathname);
    if (site && u.pathname !== "/sw.js" && existsSync(file)) return route.fulfill({ path: file });
    if (!/^\/(captcha\.html|js\/[\w/-]+\.js)$/.test(u.pathname) || !existsSync(file)) return route.fulfill({ status: 404, body: "<!doctype html><p>404</p>", contentType: "text/html" });
    return route.fulfill({ body: readFileSync(file), contentType: file.endsWith(".js") ? "text/javascript" : "text/html" });
  }
  if (u.host === "support-api.headstars.app") {
    const r = await worker.fetch(new Request(u, { method: req.method(), headers: { origin: await req.headerValue("origin"), "content-type": "application/json" }, body: req.postData() }), support.env);
    return route.fulfill({ status: r.status, headers: Object.fromEntries(r.headers) });
  }
  if (blocker && u.host === "challenges.cloudflare.com") return route.abort();
  if (u.host === "challenges.cloudflare.com" && req.frame().url().startsWith("https://headstars.app/captcha.html")) return route.fulfill({ body: /test=klick/.test(req.frame().url()) ? TURNSTILE_CLICK : TURNSTILE, contentType: "text/javascript" });
  foreign.push(req.method() + " " + req.url());
  return route.abort();
}

before(async () => {
  execFileSync(process.execPath, ["tools/build-extension.mjs", "--dev"], { cwd: ROOT, stdio: "pipe" });
  // Kopie mit Prüfseite ohne eigene Meta-CSP: dort gilt nur die CSP aus dem Manifest
  tmp = mkdtempSync(join(tmpdir(), "hs-ext-"));
  ext = join(tmp, "ext");
  cpSync(join(ROOT, "dist/extension-dev"), ext, { recursive: true });
  writeFileSync(join(ext, "leer.html"), "<!doctype html><title>leer</title>");   // Spielstand anlegen, ohne das Spiel zu starten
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
  vorbereiten(ctx);
  await ctx.route(/^https?:/, answer);
  await ctx.routeWebSocket(/^wss?:/, ws => {   // nimmt an, ohne ins Netz zu gehen
    sent.push("WS " + ws.url());
    if (!/^wss:\/\/[\w-]+\.(peerjs\.com|supabase\.co)\//.test(ws.url())) foreign.push("WS " + ws.url());
  });
  [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent("serviceworker");
  id = new URL(sw.url()).host;
  // ohne Entwicklermodus schaltet Chrome entpackte Erweiterungen beim Neuladen (chrome.runtime.reload) ab
  const settings = await ctx.newPage();
  await settings.goto("chrome://extensions");
  await settings.evaluate(() => chrome.developerPrivate.updateProfileConfiguration({ inDeveloperMode: true }));
  await settings.close();
});
afterEach(async () => {
  for (const p of ctx.pages()) if (p.url().startsWith("chrome-extension:")) await p.close();   // nach einem Fehler: der Tab hielte sonst jedes Update auf
  signups = []; sent.length = 0; blocker = false; site = null;
  assert.deepEqual(foreign.splice(0), [], "fremde Anfragen");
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

/** Wie frisch installiert: gemerkte Zustimmung und Spielstand weg (die Tests teilen sich ein Profil) */
async function forget() {
  const { page } = await extPage("csp-probe.html");
  await page.evaluate(k => { localStorage.clear(); localStorage.setItem(k, JSON.stringify({ moveAsked: true })); }, SAVE_KEY);   // Frage nach dem alten Spielstand: eigener Test
  await page.close();
  sent.length = 0;
}
const consent = page => page.evaluate(() => localStorage.getItem("kopfball-duell-consent"));
const player = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || "null")?.user.id, SESSION);

const until = async (fn, ms) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise(r => { setTimeout(r, 50); })) if (await fn()) return; };

test("Dev-Build: feste ID, in js/bridge/origins.js eingetragen", () => {
  assert.match(id, /^[a-p]{32}$/, "ID aus dem Service Worker: " + sw.url());
  assert.ok(EXTENSION_ORIGINS.includes("chrome-extension://" + id), `chrome-extension://${id} fehlt in js/bridge/origins.js`);
});

test("Startbildschirm als Erweiterungsseite, keine CSP-Verletzung", async () => {
  const { page, errors } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.locator("#btnPlay").waitFor({ state: "visible", timeout: 4000 });
  await page.waitForTimeout(500);
  assert.deepEqual(await page.evaluate(() => window.__csp), [], "CSP-Verletzungen");
  assert.deepEqual(errors, [], "Fehler auf der Seite");
  await page.close();
});

test("vor dem Klick auf „Spielen“ geht nichts nach außen; danach liefert die Captcha-Brücke das Token für die Gast-Anmeldung", async () => {
  await forget();
  const { page } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached" });
  assert.match(await page.locator("#scr-home .legalnote").innerText(), /Server.*IP-Adresse.*„Spielen“ stimmst du/s, "Hinweis unter dem Knopf");
  await page.waitForTimeout(2000);
  assert.deepEqual(sent, [], "keine Anfrage vor dem Klick");
  assert.equal(await page.locator("iframe").count(), 0, "keine Captcha-Brücke vor dem Klick");
  assert.equal(await consent(page), null);
  await page.click("#btnPlay");
  await until(() => player(page), 10000);
  await page.waitForTimeout(3000);
  assert.deepEqual(signups, [{ data: {}, gotrue_meta_security: { captcha_token: "TEST-TOKEN" } }], "genau eine Anmeldung");
  assert.equal(await player(page), "u1", "Sitzung gespeichert");
  const frame = page.locator('iframe[src="https://headstars.app/captcha.html"]');
  assert.equal(await frame.count(), 1);
  assert.equal(await frame.isVisible(), false, "ohne Klick bleibt die Brücke versteckt");
  await page.close();
});

test("„Schreib uns“: kommt aus der Erweiterung an, ohne neue Berechtigung und ohne die Zustimmung von „Spielen“ vorwegzunehmen", async () => {
  await forget();
  const { page, errors } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.click("#btnFeedback"); await page.click("[data-kind=broken]"); await page.fill("#fbText", "Kein Ton");
  assert.match(await page.locator("#feedback a[data-legal]").getAttribute("href"), /^https:\/\/headstars\.app\/legal\/privacy\.html/);
  assert.deepEqual(sent, [], "nichts vor „Senden“");
  await page.click("#fbSend"); await page.locator("#fbDone").waitFor();
  assert.match(await page.textContent("#fbDoneText"), /angekommen/);
  assert.ok(support.sent[0].text.includes(`Version: ${VERSION} extension`), support.sent[0].text);
  assert.ok(sent.length && sent.every(x => x.endsWith(" https://support-api.headstars.app/feedback")), "nur der Versand: " + sent);
  assert.equal(await consent(page), null);
  assert.deepEqual([await page.evaluate(() => window.__csp), errors], [[], []]);
  await page.close();
});

test("Werbeblocker: „Spielen“ ohne Fenster; „Mit Freunden“ zeigt den Hinweis ohne Adresse, nach der Freigabe klappt es", async () => {
  await forget(); blocker = true;
  const { page } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.click("#btnPlay");
  await until(() => sent.some(s => s.includes("challenges.cloudflare.com")), 10000);
  await page.waitForTimeout(1000);
  assert.equal(await page.locator("#modal .onlineblocked").count(), 0);
  await page.evaluate(async () => { (await import("/js/ui/nav.js")).showScreen("home", true); (await import("/js/ui/screens/online.js")).openFriends(); });
  const hint = page.locator("#modal .onlineblocked");
  await hint.waitFor({ timeout: 8000 });
  assert.match(await hint.innerText(), /Werbeblocker hast, schalte ihn kurz aus\./);
  assert.doesNotMatch(await hint.innerText(), /headstars\.app|cloudflare/i);
  blocker = false;
  await page.click("#modalOk");
  await until(() => player(page), 10000);
  assert.ok(await player(page), "angemeldet");
  await page.close();
});

test("Online-Spiel bekommt Relay-Zugangsdaten: die Edge Function lässt die Herkunft der Erweiterung zu", async () => {
  await forget();
  const { page } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.click("#btnPlay");
  const ready = () => page.evaluate(async () => (await import("/js/app/relay.js")).relayReady());
  await until(ready, 10000);
  assert.ok(sent.some(s => /^POST .*\/functions\/v1\/turn$/.test(s)), "Funktion turn gefragt");
  assert.equal(await ready(), true, "Antwort kommt durch CORS");
  const ice = await page.evaluate(async () => {
    window.Peer = class { constructor(_id, o) { window.ice = o.config.iceServers; } on() {} destroy() {} };
    const net = await import("/js/adapters/net/peerjs.js");
    net.host({}); net.close();
    return window.ice;
  });
  assert.deepEqual(ice.at(-1), RELAY, "Verbindung nutzt das Relay");
  await page.close();
});

test("Weniger Bewegung: Schalter wirkt auch in der Erweiterung und bleibt nach dem Neuladen", async () => {
  const { page } = await extPage("index.html");
  const ruhig = () => page.waitForSelector("#loading.done", { state: "attached" }).then(() => page.evaluate(() => document.documentElement.classList.contains("calm")));
  const vorher = await ruhig();
  await page.evaluate(async () => (await import("/js/ui/nav.js")).showScreen("settings"));
  await page.click(`#segMotion button:nth-child(${vorher ? 3 : 2})`); assert.equal(await ruhig(), !vorher);
  await page.reload(); assert.equal(await ruhig(), !vorher);
  await page.close();
});

test("Rechts- und Info-Links zeigen auf headstars.app", async () => {
  const { page } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached" });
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
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.close();
});

test("Captcha-Kästchen: um das Kästchen scheint das Spiel durch, keine weiße Fläche", async () => {
  const { page } = await extPage("index.html");
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.evaluate(async () => {
    document.body.insertAdjacentHTML("beforeend", '<div style="position:fixed;inset:0;z-index:1999;background:rgb(200,0,0)"></div>');
    const { bridgeCaptcha } = await import("/js/adapters/platform/extension.js");
    bridgeCaptcha({ url: "https://headstars.app/captcha.html?test=klick" })("key")({ user: true }).catch(() => {});
  });
  const frame = page.locator('iframe[src$="test=klick"]');
  await frame.waitFor({ state: "visible", timeout: 5000 });
  const shot = (await frame.screenshot()).toString("base64");
  const rgb = await page.evaluate(async b64 => {
    const img = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: "image/png" }));
    const c = new OffscreenCanvas(img.width, img.height).getContext("2d");
    c.drawImage(img, 0, 0);
    return [...c.getImageData(4, 4, 1, 1).data].slice(0, 3);
  }, shot);
  assert.deepEqual(rgb, [200, 0, 0]);
  await page.close();
});

// ---- Updates. Ein echtes Update kommt nur vom Store: hier liegt die neue Version auf der Platte (entpackt geladen,
// chrome.runtime.reload() liest sie neu), und der Test löst chrome.runtime.onUpdateAvailable in den offenen Tabs aus.
let patch = 0;
const games = () => ctx.pages().filter(p => p.url().startsWith(`chrome-extension://${id}/index.html`));
function newVersion() {
  const f = join(ext, "manifest.json"), version = "9.0." + ++patch;
  writeFileSync(f, JSON.stringify({ ...JSON.parse(readFileSync(f, "utf8")), version }));
  return version;
}
const announce = (page, version) => page.evaluate(v => { chrome.runtime.onUpdateAvailable.dispatch({ version: v }); }, version);
const versionOf = page => page.evaluate(() => chrome.runtime.getManifest().version);
// Tabs, die gerade gebraucht werden (js/adapters/platform/extension-update.js)
const busy = page => page.evaluate(async () => (await navigator.locks.query()).held.filter(l => l.name === "spiel-tab").length);
// Kein addInitScript mit localStorage: das läuft, noch bevor der Browser die Seite kennt. Kurz nach chrome.runtime.reload()
// bekam sie so in etwa jedem fünften Lauf einen leeren Speicher, der auch nichts mehr schrieb (alle Tabs, bis zum
// nächsten Neuladen der Erweiterung). Skripte der Seite selbst laufen später und sehen immer den echten Stand.
async function game() {
  const page = await ctx.newPage();
  await page.goto(`chrome-extension://${id}/leer.html`);
  await page.evaluate(([key, val]) => { const s = JSON.parse(localStorage.getItem(key) || "{}"); if (!("tutorial" in s)) localStorage.setItem(key, JSON.stringify({ ...s, ...JSON.parse(val) })); },
    [SAVE_KEY, JSON.stringify({ tutorial: true, moveAsked: true, daily: { last: new Date().toISOString().slice(0, 10), streak: 1 } })]);
  await page.goto(`chrome-extension://${id}/index.html`);
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.waitForTimeout(500);   // main.js meldet sich beim Adapter an
  return page;
}
// wartet, bis Chrome neu geladen und background.js das Spiel wieder geöffnet hat
async function reopened(version, act) {
  const opened = ctx.waitForEvent("page", { timeout: 60000 });
  await act();
  const page = await opened;
  await page.waitForSelector("#loading.done", { state: "attached" });
  assert.equal(await versionOf(page), version, "neue Version läuft");
  await page.waitForTimeout(1000);
  assert.equal(games().length, 1, "genau ein Spiel-Tab");
  return page;
}
const inMatch = async page => {
  await click(page, "#modeCard"); await click(page, "#modeGrid [data-mode=quick]");
  await click(page, "#btnPlay", 200);
  if (await page.locator("#btnKickoff").isVisible()) await click(page, "#btnKickoff", 1500); else await page.waitForTimeout(1500);   // ganz neu: das erste Spiel läuft schon
};
const quit = async page => { await page.keyboard.press("Escape"); await page.waitForTimeout(200); await click(page, "#btnQuit", 100); };

test("Update: wartet auf das Spiel im anderen Tab, danach ist ein Tab wieder offen", async () => {
  const menu = await game(), match = await game();
  await inMatch(match);
  const v = newVersion();
  await announce(menu, v); await announce(match, v);
  await menu.waitForTimeout(6000);   // länger als ein Prüfabstand in main.js (5 s)
  assert.deepEqual([menu.isClosed(), match.isClosed()], [false, false], "mitten im Spiel bleibt alles offen");
  await (await reopened(v, () => quit(match))).close();
});

test("Update: beide Tabs im Menü, einer kommt wieder", async () => {
  const a = await game(), b = await game();
  const v = newVersion();
  await (await reopened(v, () => Promise.all([announce(a, v), announce(b, v)].map(p => p.catch(() => {}))))).close();   // der Tab geht mitten im Aufruf zu
});

test("Update: wer im Menü zugestimmt hat und dann doch spielt, wird nicht unterbrochen", async () => {
  const a = await game(), b = await game();
  await inMatch(b);
  const v = newVersion();
  await announce(a, v); await announce(b, v);
  await inMatch(a);
  await quit(b);
  await b.waitForTimeout(6000);
  assert.deepEqual([a.isClosed(), b.isClosed()], [false, false]);
  await a.close();
  await (await reopened(v, () => b.reload().catch(() => {}))).close();   // jetzt der einzige Tab: F5 übernimmt es
});

test("Update: solange der andere Tab spielt, lädt ein Kontowechsel den wartenden Tab trotzdem neu", async () => {
  const login = (page, n) => page.evaluate(([k, s]) => localStorage.setItem(k, s), [SESSION, JSON.stringify({ ...account(n), expires_at: 4e9 })]);
  const setup = await game();
  await login(setup, "alt");
  await setup.close();
  const menu = await game(), match = await game();
  await inMatch(match);
  const v = newVersion();
  await announce(menu, v); await announce(match, v);
  await until(async () => await busy(match) === 1, 3000);
  assert.equal(await busy(match), 1, "Tab im Menü ist bereit, der andere spielt");
  const loaded = menu.waitForEvent("load", { timeout: 20000 });
  await login(match, "neu");
  await loaded;
  assert.equal(match.isClosed(), false, "das Spiel läuft weiter");
  await (await reopened(v, () => quit(match))).close();   // das Update ist nicht vergessen
});

test("Update: wer den wartenden Tab nur ansieht, hält es nicht auf; auch nach einer zweiten Meldung", async () => {
  const menu = await game(), match = await game();
  await inMatch(match);
  await announce(menu, newVersion());
  const v = newVersion();
  await announce(menu, v); await announce(match, v);
  await until(async () => await busy(match) === 1, 3000);
  assert.equal(await busy(match), 1);
  await menu.evaluate(() => { window.dispatchEvent(new Event("focus")); });
  await until(async () => await busy(match) === 2, 1000);
  assert.equal(await busy(match), 2, "angesehen: zählt wieder als gebraucht, einmal");
  await (await reopened(v, () => quit(match))).close();
});

test("Update: nicht in der offenen Lobby; nach F5 im Menü sofort", async () => {
  const page = await game();
  await page.evaluate(async () => (await import("/js/ui/screens/online.js")).openOnline());
  await page.click("#btnHost");
  const v = newVersion();
  await announce(page, v);
  await page.waitForTimeout(6000);
  assert.equal(page.isClosed(), false, "Lobby bleibt offen");
  await (await reopened(v, () => page.reload().catch(() => {}))).close();
});

test("Update ohne offenen Tab: es öffnet sich keiner", async () => {
  const v = newVersion(), page = await ctx.newPage();
  await page.goto(`chrome-extension://${id}/csp-probe.html`);
  await page.evaluate(() => { chrome.runtime.reload(); }).catch(() => {});
  await until(async () => page.isClosed(), 5000);
  await new Promise(r => { setTimeout(r, 2000); });
  assert.equal(games().length, 0);
  const check = await game();
  assert.equal(await versionOf(check), v, "Update ist drin");
  await check.close();
});

test("Update vor der Zustimmung: danach weiter still; nach der Zustimmung verbindet der neu geöffnete Tab von selbst", async () => {
  await forget();
  let page = await game(), v = newVersion();
  page = await reopened(v, () => announce(page, v).catch(() => {}));
  assert.equal(await consent(page), null, "das Update gilt nicht als Zustimmung");
  assert.match(await page.locator("#scr-home .legalnote").innerText(), /„Spielen“ stimmst du/, "Hinweis steht wieder da");
  assert.deepEqual(sent, [], "auch nach dem Neustart keine Anfrage");

  await page.click("#btnPlay");
  await until(() => player(page), 10000);
  assert.equal(await player(page), "u1", "Klick verbindet");
  const given = await consent(page);
  assert.ok(given);
  await click(page, "#scr-setup [data-back]");
  v = newVersion();
  page.once("close", () => { sent.length = 0; });   // ab hier nur Anfragen des neuen Tabs
  page = await reopened(v, () => announce(page, v).catch(() => {}));
  const connected = () => sent.some(s => /\.supabase\.co\/rest\//.test(s));
  await until(connected, 10000);
  assert.ok(connected(), "verbindet ohne Klick");
  assert.equal(signups.length, 1, "mit demselben Konto");
  assert.equal(await consent(page), given, "Zustimmung bleibt gemerkt");
  await page.close();
});

// ---- Umzug des Spielstands von headstars.app (js/app/move.js)
const SITE_URL = "https://headstars.app/";
const ME = { id: "uweb", guest: true, imported: true, level: 7, xp: 0, coins: 1234, items: ["head:kalle", "head:yuki", "head:bolt", "ball:klassik", "arena:stadion"], stats: { games: 9 } };
const sessionOf = page => page.evaluate(k => JSON.parse(localStorage.getItem(k) || "null"), SESSION);
/** headstars.app in diesem Browser: Gast mit Spielstand, oder mit user ein anderes Konto */
async function webGuest(save, user = {}) {
  site = { ...ME, guest: !user.email };
  const page = await ctx.newPage();
  await page.goto(SITE_URL + "captcha.html");
  await page.evaluate(([sk, s, k, p]) => { localStorage.clear(); localStorage.setItem(sk, s); localStorage.setItem(k, p); },
    [SAVE_KEY, JSON.stringify({ tutorial: true, serverSynced: true, extAsked: true, daily: { last: new Date().toISOString().slice(0, 10), streak: 1 }, ...save }), SESSION, JSON.stringify({ ...account("web"), user: { ...account("web").user, ...user }, expires_at: 4e9 })]);
  await page.close();
}
async function freshExt() {
  const { page } = await extPage("leer.html");
  await page.evaluate(() => localStorage.clear());
  await page.goto(`chrome-extension://${id}/index.html`);
  await page.locator("#modalCard.move").waitFor({ timeout: 10000 });
  return page;
}
async function openMove(page) {
  const tab = ctx.waitForEvent("page", { timeout: 10000 });
  await page.click("#modalOk");
  const web = await tab;
  await web.locator("#modalCard.move").waitFor({ timeout: 20000 });
  return web;
}

test("Umzug: erster Start fragt, headstars.app zeigt den Stand, danach gehört die Sitzung nur noch der Erweiterung", async () => {
  await webGuest({ level: 7, coins: 1234 });
  const page = await freshExt();
  sent.length = 0;
  assert.match(await page.innerText("#modalCard"), /Schon auf headstars\.app gespielt\?[\s\S]*Nutzungsbedingungen und Datenschutz/);
  tokens.length = 0;
  const web = await openMove(page);
  assert.match(await web.innerText("#modalCard"), /Level 7, 1234 Münzen, Köpfe: 3[\s\S]*fängt headstars\.app danach neu an/);
  assert.equal(new URL(web.url()).search, "", "Kennung nicht mehr in der Adresse");
  assert.equal((await sessionOf(web)).user.id, "uweb", "vor dem Klick bleibt alles, wie es ist");
  const closed = web.waitForEvent("close", { timeout: 15000 }), loaded = page.waitForEvent("load", { timeout: 15000 });
  await web.click("#modalOk");
  await closed; await loaded;
  await page.waitForSelector("#loading.done", { state: "attached" });
  await until(async () => await page.locator("#lvlNum").innerText() === "7", 8000);
  assert.equal(await page.locator("#lvlNum").innerText(), "7");
  assert.deepEqual([tokens, (await sessionOf(page)).refresh_token], [["rweb"], "neu1"], "einmal erneuert, dann abgegeben");
  assert.ok(await consent(page), "Zustimmung gemerkt");
  assert.ok(!sent.some(s => s.includes("/logout")), "nicht beim Server abgemeldet");
  assert.deepEqual(signups, [], "kein neuer Gast");
  const check = await ctx.newPage();
  await check.goto(SITE_URL + "captcha.html");
  assert.equal(await sessionOf(check), null, "headstars.app hat die Sitzung vergessen");
  assert.equal(await check.evaluate(k => JSON.parse(localStorage.getItem(k)).level, SAVE_KEY), 1);
  await check.close(); await page.close();
});

test("Umzug abgebrochen, fremde Kennung, geschlossene Erweiterung: der Spielstand bleibt auf headstars.app", async () => {
  await webGuest({ level: 7, coins: 1234 });
  const page = await freshExt();
  const web = await openMove(page);
  await web.click("#modalCancel");
  assert.equal((await sessionOf(web)).user.id, "uweb");
  const other = await ctx.newPage();
  await other.goto(SITE_URL + "?umzug=geraten&lang=de");
  await other.locator("#modalCard.move").waitFor({ timeout: 20000 });
  assert.match(await other.innerText("#modalCard"), /wartet nicht mehr/, "falsche Kennung");
  await other.close(); await web.close();
  await page.evaluate(async () => (await import("/js/ui/screens/move.js")).fetchModal());
  const again = await openMove(page);
  await page.close();
  await again.click("#modalOk");
  await until(async () => /wartet nicht mehr/.test(await again.innerText("#modalCard")), 20000);
  assert.match(await again.innerText("#modalCard"), /wartet nicht mehr/, "Tab der Erweiterung ist zu");
  assert.equal((await sessionOf(again)).user.id, "uweb");
  assert.equal(await again.evaluate(k => JSON.parse(localStorage.getItem(k)).level, SAVE_KEY), 7);
  await again.close();
});

test("Umzug: eigener Fortschritt in der Erweiterung wird vorher genannt; „Neu anfangen“ fragt nicht wieder", async () => {
  await webGuest({ level: 7, coins: 1234 });
  const page = await freshExt();
  await page.click("#modalCancel");
  await page.evaluate(async () => { const { S, save } = await import("/js/app/profile.js"); S.level = 3; S.coins = 222; save(); });
  await page.reload(); await page.waitForSelector("#loading.done", { state: "attached" }); await page.waitForTimeout(500);
  assert.equal(await page.locator("#modal").isVisible(), false);
  await page.click("#btnSettings"); await page.click("#btnMove");
  const web = await openMove(page);
  assert.match(await web.innerText("#modalCard"), /ersetzt den Stand in der Erweiterung \(Level 3, 222 Münzen\)/);
  await web.close(); await page.close();
});

test("Anpinnen: einmal nach dem ersten Spiel, nur wenn das Symbol versteckt ist", async () => {
  await forget();
  const page = await game();
  const home = () => page.evaluate(async () => { const { showScreen } = await import("/js/ui/nav.js"); showScreen("tasks"); showScreen("home"); });
  await home(); await page.waitForTimeout(400);
  assert.equal(await page.locator("#modal").isVisible(), false, "noch kein Spiel");
  await page.evaluate(async () => { const { S } = await import("/js/app/profile.js"); S.stats.games = 1; });
  await home(); await page.locator("#modalCard .install-steps").waitFor({ timeout: 3000 });
  assert.match(await page.innerText("#modalCard"), /Puzzleteil[\s\S]*Stecknadel/);
  await page.click("#modalOk"); await home(); await page.waitForTimeout(400);
  assert.equal(await page.locator("#modal").isVisible(), false, "nur einmal");
  await page.close();
});

test("Umzug: Konto mit E-Mail; ein zweiter Tab von headstars.app behält die Sitzung nicht", async () => {
  await webGuest({ level: 7, coins: 1234 }, { is_anonymous: false, email: "a@b.de" });
  blocker = true;   // der zweite Tab lädt neu und will danach einen neuen Gast anlegen: hier ohne Captcha
  const other = await ctx.newPage();
  await other.goto(SITE_URL); await other.waitForSelector("#loading.done", { state: "attached" });
  const page = await freshExt(), web = await openMove(page);
  assert.match(await web.innerText("#modalCard"), /auf headstars\.app danach abgemeldet/);
  const closed = web.waitForEvent("close", { timeout: 15000 }), again = other.waitForEvent("load", { timeout: 20000 });
  await web.click("#modalOk"); await closed;
  await other.bringToFront(); await again;
  await other.waitForSelector("#loading.done", { state: "attached" });
  assert.equal(await sessionOf(other), null, "der andere Tab schreibt die abgegebene Sitzung nicht zurück");
  await until(async () => (await sessionOf(page))?.user.id === "uweb", 5000);
  assert.equal((await sessionOf(page)).user.id, "uweb");
  await other.close(); await page.close();
});

test("Umzug ohne Spielstand auf headstars.app: sagt es, statt einen leeren Gast zu verschieben", async () => {
  await webGuest({});
  site = { ...ME, level: 1, coins: 150, stats: { games: 0 } };
  const page = await freshExt(), web = await openMove(page);
  assert.match(await web.innerText("#modalCard"), /keinen Spielstand/);
  assert.equal(await web.locator("#modalCancel").count(), 0);
  await web.close(); await page.close();
});
