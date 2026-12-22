// Nutzungsstatistik: kleine Ereignisse an den Server (api.track). Nur mit Server,
// nur mit Netz, ohne Warten und ohne Fehler: die Statistik darf das Spiel nie aufhalten.
import { auth, has, net as Net, server } from "./services.js";
import { onSync, reachable } from "./account.js";
import { App, myIdx, vsCpu } from "./state.js";

export function track(kind, data = {}) {
  try {
    if (!has("server") || !server.track || !reachable()) return;
    server.track(kind, data).catch(() => {});
  } catch (_) { /* Statistik ist nie wichtiger als das Spiel */ }
}

// Spielmodus für die Statistik (wie api.track ihn kennt); online aus der Gegnersuche oder unter Freunden
const MODE = { cpu: "cpu", cup: "cup", career: "career", endless: "endless", daily: "daily", train: "training", local: "local" };
export const statMode = (mode = App.mode) => (mode === "host" || mode === "guest" ? (App.mm ? App.mm.mode : "friends") : MODE[mode] || "other");

let open = null;   // Modus des laufenden Spiels, bis match_end gemeldet ist
let side = -1, t0 = 0;   // eigene Seite (-1: keine, zu zweit an einem Gerät) und Anpfiff des laufenden Spiels
let diff = null;   // Stärke des Computergegners (0 Locker … 3 Legende); null ohne Computer und im Training (fester Torwart)
/**
 * Spiel beginnt. resume: nach Wiederverbinden oder Neustart dasselbe Spiel, zählt nicht neu (nach einem App-Neustart
 * fehlt dann auch das Ende, so bleiben beendete nie mehr als begonnene)
 */
export function matchStarted(mode, resume = false) {
  if (resume) return;
  if (open) matchEnded(false);   // ohne Abpfiff neu begonnen (Neustart, Revanche nach Abbruch)
  if (mode === "warm") return;   // Aufwärmen in der Gegnersuche ist kein Spiel
  open = statMode(mode);
  side = myIdx(); t0 = Date.now();
  diff = vsCpu() && App.mode !== "train" && App.cfg ? clamp(App.cfg.diff ?? 1, 0, 3) : null;
  track("match_start", diff === null ? { mode: open } : { mode: open, diff });
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
/**
 * done: regulär abgepfiffen; false: vorher verlassen. Dazu Spielstand aus eigener Sicht (nur mit eigener Seite) und
 * Dauer seit dem Anpfiff in Sekunden (mit Pausen). App.st ist hier noch das Spiel, das endet.
 */
export function matchEnded(done) {
  if (!open) return;
  const data = { mode: open, done: !!done, dur_s: clamp((Date.now() - t0) / 1000, 0, 3600) };
  const s = App.st && App.st.s;
  if (side >= 0 && s) { data.goals = clamp(s[side], 0, 99); data.conceded = clamp(s[1 - side], 0, 99); }
  if (diff !== null) data.diff = diff;
  track("match_end", data);
  open = null;
}

const EXT = "chrome-extension";
/**
 * Herkunft melden (first_visit, einmal je Konto und Gerät), danach „visit“ (der Server zählt nur den ersten je Tag).
 * Erst mit Stand vom Server, sonst legte die Meldung selbst einen Gast an; scheitert die erste Verbindung oder die
 * Meldung, beim nächsten Stand nochmal, und neu, wenn der Gast abgelaufen war und ein neues Konto entstanden ist.
 * Spieler der Erweiterung erscheinen im Admin-Bereich nie einzeln: Das Kennzeichen setzt api.track bei jedem first_visit
 * mit dieser Quelle, darum dort bei jedem Start. Der Live-Verlauf zeigt Spieler erst ab first_visit oder visit, darum
 * geht „visit“ erst raus, wenn das Kennzeichen steht.
 * href: Adresse beim Start (main.js räumt ?join= danach weg)
 */
export function reportOrigin(href = location.href) {
  let u; try { u = new URL(href); } catch (_) { u = location; }
  const from = origin(u);
  let told = null;
  onSync(async () => {
    const id = auth.user()?.id;
    if (!id || told === id || !has("server") || !server.track || !reachable()) return;
    told = id;
    const key = "kopfball-duell-fv-" + id;
    let seen = true;
    try { seen = !!localStorage.getItem(key); } catch (_) { /* ohne Speicher: lieber gar nicht als bei jedem Start */ }
    try {
      if (!seen || from.src === EXT) {
        await server.track("first_visit", from);
        try { localStorage.setItem(key, "1"); } catch (_) { /* dann beim nächsten Start nochmal */ }
      }
      await server.track("visit", {});
    } catch (_) { if (told === id) told = null; }
  });
}

const HOSTS = [["reddit", /(^|\.)reddit\.com$|^redd\.it$/], ["google", /(^|\.)google\.[a-z.]+$/], ["bing", /(^|\.)bing\.com$/],
  ["duckduckgo", /(^|\.)duckduckgo\.com$/], ["youtube", /(^|\.)youtube\.com$|^youtu\.be$/], ["tiktok", /(^|\.)tiktok\.com$/],
  ["instagram", /(^|\.)instagram\.com$/], ["facebook", /(^|\.)facebook\.com$|^fb\.me$|(^|\.)messenger\.com$/],
  ["x", /^(www\.|mobile\.)?(x|twitter)\.com$|^t\.co$/], ["discord", /(^|\.)discord(app)?\.(com|gg)$/]];
/**
 * Herkunft: ?src= aus dem Link (nur einfache Kennungen), sonst grob aus der verweisenden Seite; nie die Adresse selbst.
 * Die Chrome-Erweiterung ist eine eigene Quelle: src "chrome-extension" (api.track kennt src frei, ref nur aus fester Liste)
 */
export function origin(loc = location, referrer = document.referrer) {
  const q = new URLSearchParams(loc.search);
  const src = loc.protocol === "chrome-extension:" ? EXT : (q.get("src") || "").toLowerCase();
  let ref = "direct";
  if (q.get("join") || q.get("friend") || /^#[A-Za-z0-9]{4}$/.test(loc.hash || "")) ref = "invite";
  else if (referrer) {
    let host = "";
    try { host = new URL(referrer).hostname.toLowerCase(); } catch (_) { /* kaputt: wie andere */ }
    if (host && host !== loc.hostname) ref = (HOSTS.find(([, re]) => re.test(host)) || ["other"])[0];
  }
  return /^[a-z0-9_-]{1,40}$/.test(src) ? { src, ref } : { ref };
}

/** Online-Verbindung steht: Weg melden (direkt oder über das Relay); unbekannt = nichts */
export function netOpened(mode) {
  try {
    if (!Net.path) return;
    // kurz warten: direkt nach dem Öffnen ist das Kandidatenpaar manchmal noch nicht gewählt
    setTimeout(() => { Net.path().then(p => { if (p) track("net_result", { mode, path: p }); }).catch(() => {}); }, 1500);
  } catch (_) { /* ohne Statistik weiter */ }
}
export const netFailed = mode => track("net_result", { mode, path: "failed" });
