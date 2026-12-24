// Captcha (Cloudflare Turnstile) für die Gast-Anmeldung (allererster Start) und für „Code schicken“ beim Anmelden.
// Meist unsichtbar; verlangt Turnstile doch einen Klick, steht das Kästchen dort, wo spot es haben will (z-index über dem
// Ladebildschirm und Dialogen), oder ist versteckt und wartet (im Spiel). Ohne Site-Key in content/backend.js wird nichts geladen.
import { within, backoff } from "../captcha-wait.js";

const LOAD_MS = 20000, TOTAL_MS = 120000;           // Skript laden; Prüfung ohne die Zeit, in der sie auf einen Klick wartet
/** Größen, in denen es das Kästchen gibt: [Breite, Höhe] */
const SIZES = { flexible: [320, 65], compact: [150, 140] };
const CSS = "position:fixed;bottom:12px;left:50%;transform:translateX(-50%);max-width:calc(100vw - 16px);z-index:2000;transition:none";   // ohne Übergang: „Weniger Bewegung“ zeigte es sonst ein Bild lang, bevor es sich versteckt
const pause = backoff();
let loading = null;

// Skript nur einmal anhängen. Zu langsam: nur dieser Aufruf gibt auf (Zeitlimit beim Aufrufer), das Laden läuft weiter
// und der nächste Aufruf nutzt es. Neu versucht wird nur nach einem echten Ladefehler (Werbeblocker, Netz).
function load() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading = loading || new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true; s.onload = () => ok(window.turnstile);
    s.onerror = () => { loading = null; s.remove(); fail(new Error("captcha_blocked")); };
    document.head.appendChild(s);
  });
  return loading;
}

/**
 * Ohne Hooks (Captcha-Brücke) steht das Kästchen unten mittig.
 * @param {string} siteKey
 * @param {import("../../ports/platform.js").CaptchaHooks} [hooks]
 * @returns {import("../../ports/platform.js").CaptchaToken}
 */
export function turnstileToken(siteKey, { spot = () => ({}), onMove = () => () => {}, onWaiting = () => {}, onAsk = () => {} } = {}) {
  const token = async ({ user = false } = {}) => {
    pause.check(user);
    if (user) onAsk();
    const failed = e => { pause.failed(user); throw e; };
    let ts;
    try { ts = await within(load(), LOAD_MS, "captcha_load_timeout"); }
    catch (e) { return failed(e); }
    const box = document.createElement("div");
    document.body.appendChild(box);
    let id = null, size = "", asks = false, limit = 0, leave = null;
    const drop = () => { try { if (id != null) ts.remove(id); } catch (_) { /* schon weg */ } id = null; };
    try {
      const tok = await new Promise((ok, no) => {
        const count = () => { clearTimeout(limit); limit = setTimeout(() => no(new Error("captcha_timeout")), TOTAL_MS); };
        const where = () => spot({ asks, sizes: SIZES });
        const draw = s => {
          drop(); size = s; asks = false; count();
          id = ts.render(box, {
            sitekey: siteKey, size, appearance: "interaction-only", callback: ok,
            "error-callback": () => no(new Error("captcha")),
            // nicht rechtzeitig geklickt: Turnstile stellt die Aufgabe selbst neu, gewartet wird weiter
            "refresh-timeout": "auto", "timeout-callback": () => {},
            "before-interactive-callback": () => {
              asks = true; clearTimeout(limit);
              if (!leave) { leave = onMove(place); onWaiting(true); }   // kommt nach Ablauf und neuer Größe wieder
              place();
            },
            "after-interactive-callback": count,
          });
        };
        const place = () => {
          const p = where(), s = (p && p.size) || size;
          box.style.cssText = `${CSS};width:${SIZES[s][0]}px;` + (!p ? "visibility:hidden" : p.left === undefined ? "" : `left:${p.left}px;top:${p.top}px;bottom:auto;transform:none`);
          if (asks && s !== size) draw(s);   // Größe steht beim Zeichnen fest: in der passenden neu
        };
        const first = where();
        size = (first && first.size) || "flexible";
        place(); draw(size);
      });
      pause.ok();
      return tok;
    } catch (e) { return failed(e); } finally {
      clearTimeout(limit);
      if (leave) { leave(); onWaiting(false); }
      drop(); box.remove();
    }
  };
  token.now = onAsk;
  return token;
}
