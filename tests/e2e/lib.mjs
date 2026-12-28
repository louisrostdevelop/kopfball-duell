// Hilfen für Browser-Tests: eigener statischer Server, Chromium, Seiten mit vorbereitetem Spielstand
import { serve } from "../../tools/serve.mjs";
import { inhalte } from "../../tools/inhalte/lesen.mjs";

/** So viele Inhalte dieser Art sind freigegeben (js/inhalte): Tests zählen damit mit, wenn neue dazukommen */
export const aktiv = art => inhalte().filter(x => x.art === art && x.status === "aktiv").length;

export async function playwright() {
  try { return await import("playwright"); }
  catch { return await import(process.env.PW_MODULE || "/opt/npm-tools/node_modules/playwright/index.mjs"); }
}

// Tests prüfen deutsche Texte: Browser auf Deutsch (die Sprache kommt sonst vom Gerät)
export const VIEW = {
  desktop: { viewport: { width: 1366, height: 768 }, locale: "de-DE" },
  phone: { viewport: { width: 780, height: 360 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "de-DE" },
  portrait: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: "de-DE" },
};

/**
 * KD_E2E_DROSSEL=4: jede Seite rechnet nur mit einem Viertel der CPU (CDP), wie auf einem langsamen Rechner. Findet Tests, die an
 * festen Zeiten hängen; auf GitHub von Hand über den Workflow „Tests“ (Eingabe „drossel“). Sonst ohne Wirkung.
 */
const DROSSEL = Number(process.env.KD_E2E_DROSSEL) || 1;
const drosseln = async (ctx, page) => {
  if (DROSSEL <= 1) return;
  try { await (await ctx.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: DROSSEL }); } catch (e) { if (!page.isClosed()) throw e; }
};

/** Uhr des Spiels in ms (simT in js/app/loop.js) und ob gerade online gespielt wird; null auf Seiten ohne Spiel und in verdeckten Tabs */
const uhr = page => page.evaluate(async () => (window.__kd && document.visibilityState !== "hidden" ? { t: (await import("/js/app/loop.js")).simT * 1000, online: !!window.__kd.rb } : null)).catch(() => null);
/**
 * Alle Tests rechnen in Spielzeit: Auf langsamen Rechnern läuft das Spiel in Zeitlupe (höchstens 50 ms je Bild), nach fester
 * echter Zeit wäre es noch nicht so weit. Auf schnellen Rechnern ist beides gleich.
 * - waitForTimeout(ms): mindestens ms echte Zeit UND ms auf der Uhr des Spiels. Seiten ohne Spiel oder ohne Bilder: nur echte Zeit,
 *   ebenso im Online-Spiel (es holt nach einem Hänger auf und läuft deshalb nach echter Zeit)
 * - waitForFunction, waitForSelector mit timeout: Die Frist endet erst, wenn auch im Spiel so viel Zeit vergangen ist
 * Außerdem wartet waitForFunction auch auf async-Bedingungen (Playwright hält deren Promise sofort für erfüllt).
 */
function spielzeit(page) {
  const echt = page.waitForTimeout.bind(page);
  page.waitForTimeout = async ms => {
    const von = await uhr(page); await echt(ms); if (!von) return;
    // steht die Uhr 3 s still, kommen keine Bilder mehr: nicht ewig warten
    for (let u = await uhr(page), zuletzt = -1, seit = performance.now(); u && !u.online && u.t >= von.t && u.t - von.t < ms - 1; u = await uhr(page)) {
      if (u.t !== zuletzt) { zuletzt = u.t; seit = performance.now(); } else if (performance.now() - seit > 3000) return;
      await echt(Math.max(5, ms - (u.t - von.t)));
    }
  };
  const direkt = page.waitForFunction.bind(page);
  page.waitForFunction = async (f, arg, o) => {
    if (typeof f !== "function" || f.constructor.name !== "AsyncFunction") return direkt(f, arg, o);
    for (const ende = performance.now() + ((o && o.timeout) || 30000); ;) {
      if (await page.evaluate(f, arg)) return null;
      if (performance.now() > ende) throw Object.assign(new Error("waitForFunction: Bedingung nicht erfüllt: " + f), { name: "TimeoutError" });
      await echt(50);
    }
  };
  for (const [name, stelle] of [["waitForFunction", 2], ["waitForSelector", 1]]) {
    const warten = page[name].bind(page);
    page[name] = async (...a) => {
      const o = a[stelle], frist = o && o.timeout; if (!frist) return warten(...a);
      const von = await uhr(page); let jetzt = von, rest = frist;
      for (;;) {
        try { a[stelle] = { ...o, timeout: rest }; return await warten(...a); }
        catch (e) {
          const vorher = jetzt; jetzt = await uhr(page); if (e.name !== "TimeoutError" || !von || !jetzt || jetzt.t === vorher.t) throw e;
          rest = frist - (jetzt.t - von.t); if (rest < 20) throw e;
        }
      }
    };
  }
}

/** Jede Seite dieses Kontexts bekommt Spielzeit und Drossel, auch selbst geöffnete */
export function vorbereiten(ctx) {
  const fertig = new WeakMap(), an = p => { if (!fertig.has(p)) { spielzeit(p); fertig.set(p, drosseln(ctx, p)); } return fertig.get(p); };
  const neu = ctx.newPage.bind(ctx);
  ctx.newPage = async () => { const p = await neu(); await an(p); return p; };
  ctx.on("page", an); ctx.pages().forEach(an);
  return ctx;
}

/** gebaut: Seite wie ausgeliefert, mit gebündelten Inhalten (offline, neue Version) */
export async function start({ gebaut = false } = {}) {
  const { chromium } = await playwright();
  const { server, url } = await serve(0, { gebaut });
  const browser = await chromium.launch();
  // am Prototyp: einzelne Tests überschreiben newContext und löschen es wieder
  const B = Object.getPrototypeOf(browser), neu = B.newContext;
  if (!neu.vorbereitet) { B.newContext = async function (...a) { return vorbereiten(await neu.apply(this, a)); }; B.newContext.vorbereitet = true; }
  return { browser, url, ctxs: [], async close() { await browser.close(); server.close(); } };
}

/**
 * Alle Seiten der bisherigen Tests schließen (afterEach): laufende Spiele im Hintergrund bremsen sonst die folgenden.
 * t: Test-Kontext; nach Teil-Tests (t.test) nicht, die gehören noch zum laufenden Test
 */
export async function closeAll(env, t) {
  if (t && String(t.fullName || "").includes(" > ")) return;
  const list = env.ctxs.splice(0);
  for (const c of list) { try { await c.close(); } catch (_) { /* schon zu */ } }
}

const today = () => new Date().toISOString().slice(0, 10);
export const SAVE_KEY = "kopfball-duell-save-v2";

// Neue Seite mit Spielstand (Tutorial gesehen, Tagesbonus schon abgeholt, damit kein Dialog stört)
export async function openPage(env, view, { save = {}, init = [], query = "" } = {}) {
  // Weniger Bewegung: Animationen (z. B. Kisten öffnen) laufen kurz, die Tests sind schneller
  const ctx = await env.browser.newContext({ locale: "de-DE", reducedMotion: "reduce", ...view });
  if (env.ctxs) env.ctxs.push(ctx);
  for (const s of init) await ctx.addInitScript(s);
  await ctx.route("**/vendor/peerjs.min.js", r => r.fulfill({ body: "", contentType: "text/javascript" }));
  // Nur ein leeres Gerät füllen: eine zweite Seite im selben Browser (Gast, App-Neustart) teilt den Speicher wie in echt
  await ctx.addInitScript(([key, val]) => { if (!sessionStorage.getItem("seeded") && localStorage.getItem(key) === null) { localStorage.setItem(key, val); sessionStorage.setItem("seeded", "1"); } },
    [SAVE_KEY, JSON.stringify({ tutorial: true, extAsked: true, daily: { last: today(), streak: 1 }, ...save })]);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push("Seitenfehler: " + e.message + " " + (e.stack || "").split("\n")[1]));
  page.on("console", m => { if (m.type() === "error") errors.push("Konsole: " + m.text()); });
  await page.goto(env.url + "/index.html" + query);
  await page.waitForSelector("#loading.done", { state: "attached" });
  await page.waitForTimeout(300);
  return { page, ctx, errors };
}

// Modus-Wahl: Kachel antippen; liegt sie im anderen Reiter (Online/Offline), erst den Reiter wechseln
export async function pickMode(page, id, wait = 250) {
  const tile = page.locator(`#modeGrid [data-mode=${id}]`);
  if (!(await tile.isVisible())) {
    const side = await tile.evaluate(el => el.closest("[data-side]").dataset.side);
    await page.click(`#modeTabs [data-tab=${side}]`); await page.waitForTimeout(120);
  }
  await tile.click(); await page.waitForTimeout(wait);
}

// Klickt, schließt vorher einen offenen Dialog
export async function click(page, sel, wait = 250) {
  const pm = /^#modeGrid \[data-mode=(\w+)\]$/.exec(sel);
  if (pm) { if (await page.locator("#modal").isVisible()) { await page.click("#modalOk"); await page.waitForTimeout(150); } return pickMode(page, pm[1], wait); }
  if (sel !== "#modalOk" && await page.locator("#modal").isVisible()) { await page.click("#modalOk"); await page.waitForTimeout(150); }
  // Kiste vom Level-Up geht über allem auf: abwarten und schließen
  if (!sel.startsWith("#co") && await page.locator("#chestOpen").isVisible()) { await page.locator("#coDone").waitFor({ state: "visible", timeout: 8000 }); await page.click("#coDone"); await page.waitForTimeout(150); }
  // Ein Dialog kann genau zwischen Prüfung und Klick aufgehen (z. B. Level-Up nach dem Spiel, auf langsamen Rechnern
  // später): dann schließen. Playwright sieht nur nach, solange der Klick noch aussteht
  const dialog = page.locator("#modal #modalOk");
  if (sel !== "#modalOk") await page.addLocatorHandler(dialog, () => dialog.click(), { noWaitAfter: true });
  try { await page.click(sel); } finally { if (sel !== "#modalOk") await page.removeLocatorHandler(dialog); }
  await page.waitForTimeout(wait);
}

// Schnelles Spiel starten und den Gegner ruhigstellen (steht still)
export async function quickMatch(page, { calm = true } = {}) {
  await click(page, "#btnPlay", 200);
  await click(page, "#btnKickoff", 3400);
  // Der Countdown dauert 3 s Spielzeit, auf langsamen Rechnern länger als 3,4 s; bis zum Anpfiff sind Schuss und Laufen gesperrt (hochkant steht das Spiel)
  await page.waitForFunction(() => window.__kd.st.ph !== "cd" || !document.getElementById("rotate").hidden);
  // ruhiger Gegner: Bot aus dem Physikschritt nehmen (ohne Eingabe steht er)
  if (calm) await page.evaluate(() => { window.__kd.st.bot = undefined; });
}

// Spielereignisse mitschreiben ("jump0", "slide1", ...)
export async function logEvents(page) {
  await page.evaluate(() => {
    window.__evlog = []; const st = window.__kd.st; const push = st.ev.push.bind(st.ev);
    st.ev.push = e => { window.__evlog.push(e.t + (e.i ?? "")); return push(e); };
  });
}
export async function takeEvents(page, re, wait = 450) {
  await page.waitForTimeout(wait);
  const all = await page.evaluate(() => { const l = window.__evlog || []; window.__evlog = []; return l; });
  return all.filter(x => re.test(x));
}

// Zeigerereignis direkt auf ein Element (mehrere Finger über pointerId)
export function pointer(page, sel, type, x, y, id) {
  return page.evaluate(([s, ty, px, py, pid]) => {
    document.querySelector(s).dispatchEvent(new PointerEvent(ty, { pointerId: pid, clientX: px, clientY: py, bubbles: true, pointerType: "touch" }));
  }, [sel, type, x, y, id]);
}
/**
 * Gesten im Takt des Spiels: Schritte [ms Spielzeit seit dem vorigen, Element, Zeigerereignis, x, y, Finger], [ms, "keydown"/"keyup", Taste]
 * oder [ms, "pad", gedrückte Knöpfe, Lauf-Achse] (Controller; die Seite braucht dafür PAD aus dieser Datei).
 * Läuft ganz in der Seite: Zwischen zwei Schritten kommt auf langsamen Rechnern höchstens ein Bild dazu, keine Wege zum Test.
 */
export const geste = (page, schritte) => page.evaluate(async liste => {
  const spiel = await import("/js/app/loop.js"); let soll = spiel.simT;
  for (const [ms, ziel, ...rest] of liste) {
    soll += ms / 1000; while (spiel.simT < soll) await new Promise(ok => { requestAnimationFrame(ok); });
    if (ziel.startsWith("key")) { window.dispatchEvent(new KeyboardEvent(ziel, { code: rest[0], bubbles: true, cancelable: true })); continue; }
    if (ziel === "pad") { const [an, x = 0] = rest; window.__pad = { connected: true, axes: [x, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: an.includes(i), value: +an.includes(i) })) }; continue; }
    const [typ, x, y, id] = rest; document.querySelector(ziel).dispatchEvent(new PointerEvent(typ, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: "touch" }));
  }
}, schritte);
/** Nachgespielter Controller (init): window.__pad ist sein Stand */
export const PAD = `window.__pad = null; navigator.getGamepads = () => [window.__pad];`;
/** Taste halten: Spielzeit statt echter Zeit */
export const tippe = (page, code, ms = 60) => geste(page, [[0, "keydown", code], [ms, "keyup", code]]);
export async function center(page, sel) {
  const b = await page.locator(sel).boundingBox();
  return [b.x + b.width / 2, b.y + b.height / 2];
}

// Höhe des Spielers 0 während fn() messen
export async function measureJump(page, fn) {
  await page.waitForFunction(() => window.__kd.st.p[0].onG);   // nicht mitten im letzten Sprung anfangen
  await page.evaluate(() => { const p = window.__kd.st.p[0]; window.__y0 = p.y; window.__ymin = p.y; window.__ht = setInterval(() => { window.__ymin = Math.min(window.__ymin, window.__kd.st.p[0].y); }, 5); });
  await fn();
  return page.evaluate(() => { clearInterval(window.__ht); return Math.round(window.__y0 - window.__ymin); });
}

/**
 * Tab verdecken bzw. wieder zeigen wie im echten Browser: visibilityState wechselt, und solange er verdeckt ist, gibt es
 * keine Bilder (requestAnimationFrame). Timer und Nachrichten laufen weiter.
 */
export const setHidden = (page, on) => page.evaluate(h => {
  if (!window.__raf) {
    const real = window.requestAnimationFrame.bind(window); window.__raf = { real, held: [] };
    window.requestAnimationFrame = f => (document.visibilityState === "hidden" ? window.__raf.held.push(f) : real(f));
  }
  for (const [k, v] of [["visibilityState", h ? "hidden" : "visible"], ["hidden", h]]) Object.defineProperty(document, k, { value: v, configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
  if (!h) window.__raf.held.splice(0).forEach(f => window.__raf.real(f));
}, on);
/** Ab jetzt alle Hinweise (#toasts) mitschreiben: Sie verschwinden nach kurzer Zeit. Liefert das Warten auf einen Text */
export async function merkeHinweise(page) {
  await page.evaluate(() => { window.__hinweise = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) window.__hinweise.push(n.textContent); }).observe(document.getElementById("toasts"), { childList: true }); });
  return (re, ms = 8000) => page.waitForFunction(r => window.__hinweise.some(x => new RegExp(r).test(x)), re.source, { timeout: ms });
}
/** Ab jetzt mitschreiben, ob das Spiel auf die Gegenseite gewartet hat: Das Wiederverbinden kann schneller sein als der Test. Liefert das Warten darauf */
export async function merkeWarten(page) {
  await page.evaluate(() => { window.__gewartet = false; const f = () => { if (window.__kd.netWait) window.__gewartet = true; else setTimeout(f, 4); }; f(); });
  return () => page.waitForFunction(() => window.__gewartet, null, { timeout: 12000 });
}
/** Absturz oder Netz weg, ohne dass die Verbindung schließt: von diesem Tab kommt nichts mehr an (mockpeer.js) */
export const goSilent = page => page.evaluate(() => { BroadcastChannel.prototype.postMessage = () => {}; });
