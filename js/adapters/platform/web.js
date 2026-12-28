// Plattform Webseite (auch als installierte App): Adresse aus der Seite, Captcha mit Cloudflare Turnstile,
// Service Worker für offline und Updates, Installation: am Rechner in Chromium die Erweiterung, sonst
// System-Dialog bzw. iPhone-Anleitung.
import { turnstileToken } from "../server/turnstile.js";

// Service Worker nur über https (sw=1: Test ohne https)
const swOk = () => "serviceWorker" in navigator && (location.protocol === "https:" || /[?&]sw=1/.test(location.search));
const standalone = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;   // i18n-ok: Medienabfrage
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);   // i18n-ok: Gerätekennung

// Chrome, Edge, Brave, Opera am Rechner. any-pointer: Android mit „Desktopwebsite“ nennt sich dort nicht mobil
const desktopChromium = () => { const d = navigator.userAgentData; return !!d && !d.mobile && d.platform !== "Android" && (d.brands || []).some(b => b.brand === "Chromium") && matchMedia("(any-pointer: fine)").matches; };   // i18n-ok: Gerätekennung

const GIVE_MS = 2500;
/** Nachricht an die Erweiterung (extension/background.js, extension-move.js). null: fehlt, zu alt oder keine Antwort */
const tell = (id, msg, ms = 3000) => new Promise(ok => {
  const rt = globalThis.chrome && globalThis.chrome.runtime;
  if (!rt || !rt.sendMessage) { ok(null); return; }
  const limit = setTimeout(() => ok(null), ms);
  try { rt.sendMessage(id, msg, r => { void rt.lastError; clearTimeout(limit); ok(r || null); }); } catch (_) { clearTimeout(limit); ok(null); }
});

/**
 * @param {string[]} [origins]   Herkünfte der Erweiterung (js/bridge/origins.js), die erste ist die aus dem Store
 * @returns {import("../../ports/platform.js").Platform}
 */
export function webPlatform(origins = []) {
  const ids = origins.map(o => new URL(o).host);
  let ext = false, mover = null;   // ext: Erweiterung installiert; mover: ID, die auf den Umzug wartet
  const first = async (msg, ms) => { for (const id of ids) { const r = await tell(id, msg, ms); if (r && r.ok) return { id, r }; } return null; };
  let deferred = null;   // beforeinstallprompt: System-Dialog, solange der Browser ihn anbietet
  // steuerte schon ein Service Worker die Seite? Sonst ist ein Wechsel nur die erste Übernahme, keine neue Version
  const hadCtl = swOk() && !!navigator.serviceWorker.controller;
  return {
    publicUrl: () => location.origin + location.pathname,
    siteBase: () => "",
    consentBeforeData: false,
    captcha: turnstileToken,
    start() {
      if (!swOk()) return;
      navigator.serviceWorker.register("sw.js").then(reg => {
        // neue Version suchen, wenn die App wieder nach vorne kommt (eine offene App läuft sonst tagelang mit der alten)
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
      }).catch(() => {});
    },
    onUpdate(cb) {
      if (!swOk()) return;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadCtl) return;
        cb(() => location.reload());
      });
    },
    timerWorker: () => new Worker(new URL("./ticker-worker.js", import.meta.url)),
    standalone,
    installMode: () => (standalone() ? null : ids.length && desktopChromium() ? (ext ? null : "store") : deferred ? "prompt" : isIOS() ? "ios" : null),
    openStore() { window.open("https://chromewebstore.google.com/detail/" + ids[0] + "?utm_source=headstars.app", "_blank", "noopener"); },
    async moveAsk(nonce) { const f = await first({ t: "move-ask", nonce }); mover = f && f.id; return f && { own: f.r.own || null }; },
    async moveGive(nonce, session) { 
      // Keine Antwort heißt nicht, dass nichts ankam: nochmal fragen, solange die Erweiterung wartet (DONE_MS in extension-move.js).
      // Behielten beide die Sitzung, sperrte der Server sie irgendwann
      const msg = { t: "move", nonce, session }, r = mover && (await tell(mover, msg, GIVE_MS) || await tell(mover, msg, GIVE_MS));
      return !!(r && r.ok);
    },
    moveDone(nonce) { if (mover) tell(mover, { t: "move-done", nonce }); },
    async promptInstall() {
      const d = deferred;
      if (!d) return;
      deferred = null;
      d.prompt();
      try { await d.userChoice; } catch (_) { /* abgebrochen */ }
    },
    onInstallChange(cb) {
      addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; cb(false); });
      addEventListener("appinstalled", () => { deferred = null; cb(true); });
      if (!ids.length || !desktopChromium()) return;
      // beim Laden und bei jeder Rückkehr (z. B. aus dem Store) nachsehen
      const look = async () => { const on = !!await first({ t: "ping" }); if (on !== ext) { ext = on; cb(false); } };
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") look(); });
      look();
    },
  };
}
