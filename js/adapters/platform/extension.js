// Plattform Chrome-Erweiterung (MV3): feste Adresse https://headstars.app, Captcha über die Brücke captcha.html auf
// headstars.app (Erweiterungsseiten dürfen kein fremdes Skript laden; Protokoll im Kopf von js/bridge/captcha.js),
// Updates vom Browser (chrome.runtime), kein Service Worker, keine Installation.
const SITE = "https://headstars.app/";
const BRIDGE = SITE + "captcha.html";
const READY_MS = 20000, ANSWER_MS = 150000;         // bis captcha-ready; Antwort (Brücke selbst: höchstens ca. 140 s)
const BACKOFF_MS = 60000, BACKOFF_MAX = 15 * 60000;  // im Hintergrund gescheitert: erst nach einer Pause wieder (wie turnstile.js)
// Platz für das Kästchen: Brücke verlangt mindestens ca. 332×80 px; unten mittig über allem wie in turnstile.js
const FRAME_CSS = "position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:332px;max-width:calc(100vw - 16px);height:80px;border:0;background:transparent;z-index:2000";

const within = (p, ms, msg) => {
  let t;
  return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error(msg)), ms); })]).finally(() => clearTimeout(t));
};

/**
 * Captcha über ein verstecktes iframe mit der Brücke. Fehlercodes wie turnstile.js: captcha, captcha_timeout,
 * captcha_load_timeout, captcha_blocked, captcha_no_key, captcha_needs_click, captcha_backoff.
 * Die Brücke fragt immer mit user = true; Pause nach Fehlern und „Klick gerade unpassend“ regelt dieser Adapter.
 * @param {{ doc?: Document, win?: Window, url?: string, now?: () => number }} [env]   für Tests
 * @returns {import("../../ports/platform.js").Platform["captcha"]}
 */
export function bridgeCaptcha({ doc = globalThis.document, win = globalThis.window, url = BRIDGE, now = Date.now } = {}) {
  const origin = new URL(url).origin;
  // _siteKey: den Site-Key kennt die Brücke selbst (content/backend.js auf headstars.app)
  return (_siteKey, { allowInteraction = () => true, onBlocked = () => {} } = {}) => {
    let frame = null, ready = null, onReady = null, cur = null, nonce = 0, queue = Promise.resolve();
    let backoff = BACKOFF_MS, notBefore = 0;

    const show = on => { if (frame) frame.style.visibility = on ? "visible" : "hidden"; };
    // iframe weg (nach Fehlern, unpassendem Klick): die nächste Anfrage lädt die Brücke frisch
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
      if (d.t === "captcha-show") {
        // Klick nötig, aber gerade unpassend (im Spiel): Brücke neu laden (bricht ihre Prüfung ab), später nochmal
        if (!cur.user && !allowInteraction()) { drop(); cur.no(new Error("captcha_needs_click")); } else show(true);
      } else if (d.nonce === cur.nonce && d.t === "captcha-token" && typeof d.token === "string") { show(false); cur.ok(d.token); }
      else if (d.nonce === cur.nonce && d.t === "captcha-error") { show(false); cur.no(new Error(String(d.code || "captcha"))); }
    });

    async function ask(user) {
      if (!user && now() < notBefore) throw new Error("captcha_backoff");
      try {
        if (globalThis.navigator?.onLine === false) throw new Error("captcha_blocked");   // ohne Netz lädt die Brücke nicht
        await within(open(), READY_MS, "captcha_load_timeout");
        const n = ++nonce;
        const tok = await within(new Promise((ok, no) => {
          cur = { nonce: n, user, ok, no };
          frame.contentWindow.postMessage({ t: "captcha", nonce: n }, origin);
        }), ANSWER_MS, "captcha_timeout");
        backoff = BACKOFF_MS; notBefore = 0;
        return tok;
      } catch (e) {
        const code = e && e.message;
        // Brücke hängt oder lädt nicht: frisch laden. Ihre eigenen Fehler (captcha, captcha_blocked …) lassen sie stehen
        if (code === "captcha_timeout" || code === "captcha_load_timeout") drop();
        show(false);
        if (code === "captcha_blocked") onBlocked();
        if (!user) { notBefore = now() + backoff; backoff = Math.min(backoff * 2, BACKOFF_MAX); }
        throw e;
      } finally { cur = null; }
    }

    // Anfragen nacheinander (die Brücke beantwortet ohnehin eine nach der anderen; neu laden darf keine zweite verlieren)
    return ({ user = false } = {}) => {
      const p = queue.then(() => ask(user));
      queue = p.catch(() => {});
      return p;
    };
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
    captcha: bridgeCaptcha({ doc, win }),
    start() {},
    onUpdate(cb) {
      const ev = c && c.runtime && c.runtime.onUpdateAvailable;
      if (ev) ev.addListener(() => cb(() => c.runtime.reload()));
    },
    standalone: () => false,
    installMode: () => null,
    async promptInstall() {},
    onInstallChange() {},
  };
}
