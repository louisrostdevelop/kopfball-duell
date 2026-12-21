// Captcha-Brücke für die Browser-Erweiterung: welcher Site-Key, welche Herkünfte dürfen fragen.
// Live: Site-Key aus content/backend.js, Herkünfte aus content/extension.js. Nur wenn die Brücke selbst auf localhost
// läuft (Tests, Entwicklung): ?sitekey=<Key> und ?allow=<lokale Herkunft> (mehrfach möglich). Live wirkt beides nicht.
import { BACKEND } from "../content/backend.js";
import { EXTENSION_ORIGINS } from "../content/extension.js";

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** loc: window.location. Liefert { siteKey, origins }; siteKey leer = kein Captcha möglich */
export function bridgeConfig(loc) {
  const q = new URLSearchParams(loc.search);
  const local = LOCAL_HOST.test(loc.hostname);
  const key = local ? q.get("sitekey") : null;
  return {
    siteKey: key && /^[\w-]+$/.test(key) ? key : BACKEND.captchaSiteKey || "",
    origins: [...EXTENSION_ORIGINS, ...(local ? q.getAll("allow").filter(o => LOCAL_ORIGIN.test(o)) : [])],
  };
}
