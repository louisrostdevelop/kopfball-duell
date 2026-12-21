// Plattform Webseite (auch als installierte App): Adresse aus der Seite, Captcha mit Cloudflare Turnstile,
// Service Worker für offline und Updates, Installation über den System-Dialog bzw. die iPhone-Anleitung.
import { turnstileToken } from "../server/turnstile.js";

// Service Worker nur über https (sw=1: Test ohne https)
const swOk = () => "serviceWorker" in navigator && (location.protocol === "https:" || /[?&]sw=1/.test(location.search));
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);   // i18n-ok: Gerätekennung

/** @returns {import("../../ports/platform.js").Platform} */
export function webPlatform() {
  let deferred = null;   // beforeinstallprompt: System-Dialog, solange der Browser ihn anbietet
  return {
    publicUrl: () => location.origin + location.pathname,
    captcha: turnstileToken,
    registerWorker() {
      if (!swOk()) return;
      navigator.serviceWorker.register("sw.js").then(reg => {
        // neue Version suchen, wenn die App wieder nach vorne kommt (eine offene App läuft sonst tagelang mit der alten)
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
      }).catch(() => {});
    },
    onUpdate(cb) {
      if (!swOk()) return;
      // neue Version übernommen; beim allerersten Start (noch kein Service Worker) gibt es nichts nachzuladen
      const hadCtl = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadCtl) return;
        cb(() => location.reload());
      });
    },
    standalone: () => matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true,   // i18n-ok: Medienabfrage
    installMode: () => (deferred ? "prompt" : isIOS() ? "ios" : null),
    async promptInstall() {
      const d = deferred;
      if (!d) return;
      deferred = null;
      d.prompt();
      try { const r = await d.userChoice; if (r && r.outcome !== "accepted") deferred = null; } catch (_) { /* abgebrochen */ }
    },
    onInstallChange(cb) {
      addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; cb(false); });
      addEventListener("appinstalled", () => { deferred = null; cb(true); });
    },
  };
}
