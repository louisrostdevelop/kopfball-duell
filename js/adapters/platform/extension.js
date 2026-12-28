// Plattform Chrome-Erweiterung (MV3): feste Adresse https://headstars.app, Captcha über die Brücke captcha.html auf
// headstars.app (Erweiterungsseiten dürfen kein fremdes Skript laden; Protokoll im Kopf von js/bridge/captcha.js),
// Updates vom Browser (extension-update.js), kein Service Worker, keine Installation.
import { within, backoff } from "../captcha-wait.js";
import { saveFetcher } from "./extension-move.js";
import { watchUpdate } from "./extension-update.js";

const SITE = "https://headstars.app/";
const BRIDGE = SITE + "captcha.html";
const READY_MS = 20000, ANSWER_MS = 150000;         // bis captcha-ready; Antwort ohne die Zeit bis zum Klick (Brücke selbst: höchstens ca. 140 s)
// Platz für das Kästchen: Brücke verlangt mindestens ca. 332×80 px; ohne Ort von spot unten mittig über allem wie in turnstile.js.
const SIZES = { flexible: [332, 80] };
// color-scheme wie die Brücke (hell): bei verschiedenen Schemata malt Chrome den Rahmen sonst deckend weiß
const FRAME_CSS = "position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:332px;max-width:calc(100vw - 16px);height:80px;border:0;background:transparent;color-scheme:light;z-index:2000";

/**
 * Captcha über ein verstecktes iframe mit der Brücke. Fehlercodes wie turnstile.js: captcha, captcha_timeout,
 * captcha_load_timeout, captcha_blocked, captcha_no_key, captcha_backoff.
 * Die Brücke fragt immer mit user = true; Pause nach Fehlern und den Ort des Kästchens regelt dieser Adapter.
 * @param {{ doc?: Document, win?: Window, url?: string, now?: () => number }} [env]   für Tests
 * @returns {import("../../ports/platform.js").Platform["captcha"]}
 */
export function bridgeCaptcha({ doc = globalThis.document, win = globalThis.window, url = BRIDGE, now = Date.now } = {}) {
  const origin = new URL(url).origin;
  // _siteKey: den Site-Key kennt die Brücke selbst (content/backend.js auf headstars.app)
  return (_siteKey, { spot = () => ({}), onMove = () => () => {}, onWaiting = () => {}, onAsk = () => {} } = {}) => {
    let frame = null, ready = null, onReady = null, cur = null, nonce = 0, queue = Promise.resolve();
    const pause = backoff(now);

    let asks = false, leave = null;
    const place = () => {
      if (!frame) return;
      const p = asks && cur ? spot({ asks, sizes: SIZES }) : null;
      Object.assign(frame.style, p && p.left !== undefined ? { left: p.left + "px", top: p.top + "px", bottom: "auto", transform: "none" } : { left: "50%", top: "auto", bottom: "12px", transform: "translateX(-50%)" });
      frame.style.visibility = p ? "visible" : "hidden";
    };
    // Klick nötig (show) oder erledigt: dazwischen läuft keine Frist
    const show = on => {
      if (on !== asks) {
        asks = on;
        if (cur) { clearTimeout(cur.limit); if (!on) cur.count(); }
        if (on) leave = onMove(place); else if (leave) { leave(); leave = null; }
        onWaiting(on);
      }
      place();
    };
    // iframe weg (nach Fehlern): die nächste Anfrage lädt die Brücke frisch
    const drop = () => { if (frame) frame.remove(); frame = null; ready = null; onReady = null; };
    function open() {
      if (ready) return ready;
      const f = frame = doc.createElement("iframe");
      f.title = "Captcha";   // i18n-ok: Rahmen ohne sichtbaren Text
      f.style.cssText = FRAME_CSS + ";visibility:hidden";
      // nicht auf load warten: das feuert auch bei Fehlerseiten (404, kein Netz)
      ready = new Promise(ok => { onReady = ok; });
      f.src = url;
      doc.body.appendChild(f);
      return ready;
    }

    win.addEventListener("message", e => {
      if (!frame || e.origin !== origin || e.source !== frame.contentWindow) return;
      const d = e.data;
      if (!d || typeof d !== "object") return;
      if (d.t === "captcha-ready") { onReady(); return; }
      if (d.t === "captcha-hide") { show(false); return; }
      if (!cur) return;
      if (d.t === "captcha-show") show(true);
      else if (d.nonce === cur.nonce && d.t === "captcha-token" && typeof d.token === "string") { show(false); cur.ok(d.token); }
      else if (d.nonce === cur.nonce && d.t === "captcha-error") { show(false); cur.no(new Error(String(d.code || "captcha"))); }
    });

    async function ask(user) {
      pause.check(user);
      if (user) onAsk();
      try {
        if (globalThis.navigator?.onLine === false) throw new Error("captcha_blocked");   // ohne Netz lädt die Brücke nicht
        await within(open(), READY_MS, "captcha_load_timeout");
        const n = ++nonce;
        const tok = await new Promise((ok, no) => {
          const count = () => { cur.limit = setTimeout(() => no(new Error("captcha_timeout")), ANSWER_MS); };
          cur = { nonce: n, ok, no, count, limit: 0 };
          count();
          frame.contentWindow.postMessage({ t: "captcha", nonce: n }, origin);
        });
        pause.ok();
        return tok;
      } catch (e) {
        const code = e && e.message;
        // Brücke hängt oder lädt nicht: frisch laden. Ihre eigenen Fehler (captcha, captcha_blocked …) lassen sie stehen
        if (code === "captcha_timeout" || code === "captcha_load_timeout") drop();
        pause.failed(user);
        throw e;
      } finally { show(false); if (cur) clearTimeout(cur.limit); cur = null; }
    }

    // Anfragen nacheinander (die Brücke beantwortet ohnehin eine nach der anderen; neu laden darf keine zweite verlieren)
    const token = ({ user = false } = {}) => {
      const p = queue.then(() => ask(user));
      queue = p.catch(() => {});
      return p;
    };
    token.now = onAsk;
    return token;
  };
}

/**
 * @param {{ chrome?: any, doc?: Document, win?: Window }} [env]   für Tests
 * @returns {import("../../ports/platform.js").Platform}
 */
export function extensionPlatform({ chrome: c = globalThis.chrome, doc, win } = {}) {
  return {
    publicUrl: () => SITE,
    siteBase: () => SITE,
    consentBeforeData: true,
    captcha: bridgeCaptcha({ doc, win }),
    start() {},
    onUpdate: cb => watchUpdate(c, cb),
    standalone: () => false,
    installMode: () => null,
    async promptInstall() {},
    onInstallChange() {},
    fetchSave: saveFetcher(c),
    pinned: () => c.action.getUserSettings().then(s => s.isOnToolbar, () => true),   // unbekannt: nicht nachfragen
  };
}
