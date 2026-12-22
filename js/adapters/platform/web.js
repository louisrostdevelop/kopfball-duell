// Plattform Webseite (auch als installierte App): Adresse aus der Seite, Captcha mit Cloudflare Turnstile,
// Service Worker für offline und Updates, Installation über den System-Dialog bzw. die iPhone-Anleitung.
import { turnstileToken } from "../server/turnstile.js";

// Service Worker nur über https (sw=1: Test ohne https)
const swOk = () => "serviceWorker" in navigator && (location.protocol === "https:" || /[?&]sw=1/.test(location.search));
const standalone = () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;   // i18n-ok: Medienabfrage
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);   // i18n-ok: Gerätekennung

/** @returns {import("../../ports/platform.js").Platform} */
export function webPlatform() {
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
    installMode: () => (standalone() ? null : deferred ? "prompt" : isIOS() ? "ios" : null),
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
    },
  };
}
