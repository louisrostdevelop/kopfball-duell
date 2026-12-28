// Klick aufs Symbol: Spiel in einem neuen Tab öffnen
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
});

// headstars.app fragt, ob es die Erweiterung schon gibt (dann wirbt sie nicht mehr dafür). Alles zum Umzug des Spielstands
// beantwortet der Spiel-Tab (js/adapters/platform/extension-move.js)
chrome.runtime.onMessageExternal.addListener((msg, sender, reply) => {
  if (msg && msg.t === "ping") reply({ ok: true });
});

// Nach einem Update aus dem offenen Spiel heraus: Tab wieder öffnen. Den Merkzettel schreibt
// js/adapters/platform/extension-update.js kurz vor dem Neuladen; ohne ihn (kein Tab war offen) öffnet sich nichts.
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason !== "update") return;
  const r = await caches.match("https://headstars.app/update", { cacheName: "update" });
  const note = r && await r.json();
  await caches.delete("update");
  if (!note || !note.tab || Date.now() - note.at > 60000) return;
  const url = chrome.runtime.getURL("index.html");
  // Fenster inzwischen zu: im zuletzt benutzten
  await chrome.tabs.create({ url, ...note.tab }).catch(() => chrome.tabs.create({ url, active: note.tab.active }));
});
