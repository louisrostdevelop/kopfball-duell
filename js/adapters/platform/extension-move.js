// Umzug des Spielstands, Seite der Erweiterung (Ablauf: app/move.js). Zuhören muss der Spiel-Tab, nicht background.js: nur er
// kommt an localStorage. Ansprechen darf uns laut Manifest (externally_connectable) nur headstars.app. Die Einmal-Kennung
// sorgt dafür, dass ein fremder Link auf ?umzug= nichts auslöst: sie gilt nur, solange dieser Tab den Umzug begonnen hat.
//   { t: "move-ask", nonce } -> { ok, own }   { t: "move", nonce, session } -> { ok }   { t: "move-done", nonce }
const SITE = "https://headstars.app";
const DONE_MS = 5000;   // Spielstand ist da, aber „fertig“ bleibt aus (Tab geschlossen): trotzdem neu laden

/** @param {any} c   chrome */
export function saveFetcher(c) {
  let job = null;   // { nonce, own, take, moved, taken }
  function finish(sender) {
    const { moved } = job;
    clearTimeout(job.limit); job = null;
    const tab = sender && sender.tab && sender.tab.id;
    c.tabs.getCurrent().then(me => me && c.tabs.update(me.id, { active: true })).catch(() => {})
      .then(() => tab && c.tabs.remove(tab)).catch(() => {}).then(moved);
  }
  function hear(msg, sender, reply) {
    if (!job || !msg || sender.origin !== SITE || msg.nonce !== job.nonce) return false;
    if (msg.t === "move-ask" && !job.taken) { reply({ ok: true, own: job.own() }); return false; }
    if (msg.t === "move" && !job.taken) {
      const mine = job; mine.taken = true;
      Promise.resolve(mine.take(msg.session)).catch(() => false).then(ok => {
        reply({ ok: !!ok });
        if (ok) mine.limit = setTimeout(() => { if (job === mine) finish(null); }, DONE_MS); else mine.moved();
      });
      return true;   // Antwort kommt später
    }
    if (msg.t === "move-done" && job.taken) { reply({ ok: true }); finish(sender); }
    return false;
  }
  return ({ lang, ...o }) => {
    if (job && job.taken) return;   // gerade unterwegs
    if (!job) c.runtime.onMessageExternal.addListener(hear);
    job = { ...o, nonce: crypto.randomUUID(), taken: false, limit: 0 };
    c.tabs.create({ url: `${SITE}/?umzug=${job.nonce}&lang=${lang}` });
  };
}
