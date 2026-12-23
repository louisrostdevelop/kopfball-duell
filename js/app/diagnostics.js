// Technische Angaben für „Etwas ist kaputt“ (ui/feedback.js): Version, Bildschirm, Browser, Sprache, wo im Spiel, letzte
// Fehler. Nie Name, Konto, Raumcode oder Adressen: clean nimmt sie aus Fehlermeldungen heraus.
import { lang } from "../content/i18n.js";
import { S } from "./profile.js";
import { platform } from "./services.js";
import { App, VERSION } from "./state.js";

const KEEP = 5;
const errors = [];

/** Text ohne Personenbezug; known: Namen und Codes, die nie mitgehen */
export function clean(text, known = []) {
  let s = String(text);
  // nur ganze Wörter: ein Name wie „E“ machte sonst die Meldung unlesbar
  for (const k of known) if (k) s = s.replace(new RegExp(`(^|[^\\p{L}\\p{N}])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "gu"), "$1…");
  return s
    .replace(/\b[a-z-]+:\/\/[^\s)]*?([\w-]+\.m?js)(?:\?[^\s:)]*)?((?::\d+)*)/gi, "$1$2")   // eigene Dateien: nur Name und Zeile
    .replace(/\b[a-z-]+:\/\/[^\s)]+/gi, "[url]")
    .replace(/[^\s@<>"']+@[^\s@<>"']+/g, "[mail]")
    .replace(/\b(?=[\w-]*\d)[\w-]{12,}\b/g, "[id]");   // Konto- und Sitzungskennungen, Raum beim Vermittler
}

/** Fehler merken (auch abgefangene, z. B. aus der Hauptschleife); gleiche nur einmal */
export function noteError(e) {
  const at = /[\w-]+\.m?js[^\s)]*:\d+/.exec(String(e?.stack || "").replace(String(e?.message), ""));
  const line = clean((e?.message || e) + (at ? ` (${at[0].replace(/\?[^:]*/, "")})` : ""), [S.name, App.roomCode, ...App.names, App.opp?.name]).slice(0, 250);
  if (errors.includes(line)) return;
  errors.push(line);
  if (errors.length > KEEP) errors.shift();
}

export function watchErrors() {
  window.addEventListener("error", e => { if (e.error || e.message) noteError(e.error || e.message); });
  window.addEventListener("unhandledrejection", e => noteError(e.reason));
}

/* i18n-ok: Eigennamen */ const BROWSERS = [["Edge", /Edg(?:A|iOS)?\/(\d+)/], ["Samsung Internet", /SamsungBrowser\/(\d+)/], ["Opera", /OPR\/(\d+)/], ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/], ["Chrome", /(?:Chrome|CriOS)\/(\d+)/], ["Safari", /Version\/(\d+).*Safari/]];
/* i18n-ok: Eigennamen */ const SYSTEMS = [["iOS", /(?:iPhone|CPU) OS (\d+)/], ["Android", /Android (\d+)/], ["Windows", /Windows/], ["ChromeOS", /CrOS/], ["macOS", /Mac OS X/], ["Linux", /Linux/]];
/** Browser und Gerät grob: Name und Hauptversion statt der ganzen Kennung */
export function browserName(ua) {
  const first = list => { for (const [name, re] of list) { const m = re.exec(ua); if (m) return m[1] ? `${name} ${m[1]}` : name; } return "?"; };
  return `${first(BROWSERS)}, ${first(SYSTEMS)}`;
}

/** Bildschirm, Modus und Arena in Kürzeln; im Menü das letzte Spiel */
function place() {
  const on = App.mode !== "demo", cfg = on ? App.cfg : App.lastCfg;
  return [App.screen, cfg && `${on ? "" : "last "}${cfg.mode} ${cfg.arena}`].filter(Boolean).join(", ");
}

/** Angaben nach content/feedback.js (DETAILS) */
export const details = () => ({
  version: `${VERSION} ${platform.siteBase() ? "extension" : "web"}`,
  screen: `${innerWidth}x${innerHeight} @${devicePixelRatio}`,
  browser: browserName(navigator.userAgent),
  lang: lang(),
  place: place(),
  errors: errors.join("\n"),
});
