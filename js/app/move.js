// Spielstand einmalig von headstars.app in die Chrome-Erweiterung umziehen. Beide speichern getrennt, und Refresh-Tokens
// gelten nur einmal (adapters/server/supabase-rest.js): zwei Besitzer derselben Sitzung sperrten sich gegenseitig aus. Darum
// gibt die Webseite ihre Sitzung ab und vergisst sie, statt sie zu teilen. Der Server merkt davon nichts.
//   Erweiterung: fetchSave() öffnet headstars.app/?umzug=<Einmal-Kennung> und wartet
//   Webseite:    moveInfo() fragt, ob die Kennung gilt, moveOut() gibt ab (Oberfläche: ui/screens/move.js)
import { lang } from "../content/i18n.js";
import { flushEquip, reachable, syncPending } from "./account.js";
import { rememberConsent } from "./consent.js";
import { reset, S, save } from "./profile.js";
import { auth, has, platform, server } from "./services.js";

const played = () => S.level > 1 || !!(S.stats && S.stats.games) || !!(S.srvStats && S.srvStats.games);
const secured = () => { const u = auth.user(); return !!u && !u.guest; };

// ---------- Erweiterung ----------
export const canFetch = () => !!platform.fetchSave;
export function fetchSave() {
  S.moveAsked = true; save();
  platform.fetchSave({
    lang: lang(),
    own: () => (played() ? { level: S.level, coins: S.coins, secured: secured() } : null),
    async take(session) {
      if (!auth.adopt || !auth.adopt(session)) return false;
      rememberConsent();   // Zustimmung: schon auf headstars.app erteilt, der Dialog verweist darauf (ui/screens/move.js)
      await reset({ tutorial: true, moveAsked: true, lang: S.lang });
      return true;
    },
    moved: () => location.reload(),
  });
}

// ---------- Webseite ----------
/** @returns {Promise<{ error: "closed"|"offline"|"none" } | { own: { level: number, coins: number, secured: boolean }|null, guest: boolean }>} */
export async function moveInfo(nonce) {
  const r = platform.moveAsk ? await platform.moveAsk(nonce) : null;
  if (!r) return { error: "closed" };
  if (!has("server") || !reachable()) return { error: "offline" };
  if (!secured() && !played()) return { error: "none" };
  return { own: r.own || null, guest: !secured() };
}

/** Abgeben. Wirft code "offline" (nichts passiert) oder "closed" (Erweiterung antwortet nicht); der Spielstand bleibt dann hier */
export async function moveOut(nonce) {
  const fail = code => Object.assign(new Error(code), { code });
  // Noch nicht Gemeldetes liegt nur in diesem Browser und ginge verloren
  await flushEquip();
  if (server.pending && server.pending()) await syncPending();
  if (server.pendingOnline && server.pendingOnline()) await server.flushOnline();
  if ((server.pending && server.pending()) || (server.pendingOnline && server.pendingOnline())) throw fail("offline");
  let session;
  try { session = await auth.handOver(); } catch (_) { throw fail("offline"); }
  if (!await platform.moveGive(nonce, session)) throw fail("closed");
  auth.release();
  await reset({ tutorial: true, extAsked: true, lang: S.lang });
  platform.moveDone(nonce);
}
