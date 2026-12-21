// Updates der Chrome-Erweiterung. Solange ein Spiel-Tab offen ist, installiert Chrome ein bereitliegendes Update nicht,
// auch nicht nach F5. Darum übernimmt es das Spiel selbst im Menü: chrome.runtime.reload() installiert, schließt aber alle
// Tabs der Erweiterung; extension/background.js öffnet danach einen wieder. Klappt das nicht (anderer Tab spielt noch),
// installiert Chrome von allein, wenn alle Tabs zu sind.
//   https://developer.chrome.com/docs/extensions/develop/concepts/extensions-update-lifecycle
// Merkzettel in der Cache API: teilen sich Seite und Hintergrund-Skript ohne Berechtigung. Entweder { version } = Update
// liegt bereit (Chrome meldet es nur einmal, nicht nach F5) oder { at, tab } = nach dem Update diesen Tab wieder öffnen.
// Name und Adresse stehen auch in extension/background.js; die Adresse ist nur ein Schlüssel, geladen wird sie nie.
const CACHE = "update", NOTE = "https://headstars.app/update";
const LOCK = "spiel-tab";
const TOUCH = ["pointerdown", "keydown", "focus"];

const write = async note => (await caches.open(CACHE)).put(NOTE, new Response(JSON.stringify(note)));
const read = async () => { const r = await caches.match(NOTE, { cacheName: CACHE }); return r ? r.json() : null; };

/**
 * @param {any} c   chrome
 * @param {(apply: () => void) => void} cb   wie Platform.onUpdate: apply erst aufrufen, wenn dieser Tab nicht stört
 */
export function watchUpdate(c, cb) {
  // Jeder Tab hält eine geteilte Sperre, solange er gebraucht wird. Exklusiv bekommt sie nur, wer der letzte ist
  let release, held;
  const hold = () => {
    const done = new Promise(ok => { release = ok; });
    held = navigator.locks.request(LOCK, { mode: "shared" }, () => done);
  };
  hold();

  async function reload(lock) {
    if (!lock) return;   // ein anderer Tab spielt noch: der übernimmt, sobald er im Menü ist
    const own = await Promise.all((await c.runtime.getContexts({ contextTypes: ["TAB"] })).map(x => c.tabs.get(x.tabId)));
    const { windowId, index, active, pinned } = own.find(t => t.active) || own[0];
    await write({ at: Date.now(), tab: { windowId, index, active, pinned } });
    c.runtime.reload();
  }
  let idle = null;
  async function apply() {
    // Bereit, bis hier wieder jemand etwas tut: dann zählt der Tab wieder als gebraucht und fragt kurz darauf neu.
    // Nur ein Satz Zuhörer (Chrome kann eine noch neuere Version melden): zwei hielten zwei Sperren, frei würde nur eine
    idle?.abort();
    const mine = idle = new AbortController();
    for (const e of TOUCH) addEventListener(e, () => { mine.abort(); hold(); setTimeout(ready, 5000); }, { capture: true, signal: mine.signal });
    release();
    await held;
    await navigator.locks.request(LOCK, { ifAvailable: true }, reload);
  }

  const ready = () => cb(() => { apply().catch(() => {}); });
  // erst schreiben, dann freigeben: sonst überschriebe dieser Zettel den zum Wiederöffnen
  c.runtime.onUpdateAvailable.addListener(({ version }) => { write({ version }).catch(() => {}).then(ready); });
  read().then(n => { if (n && n.version && n.version !== c.runtime.getManifest().version) ready(); }).catch(() => {});
}
