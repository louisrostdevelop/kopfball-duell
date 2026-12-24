// Eine Nachricht an den Versand (workers/support/) schicken. Genutzt vom Spiel und von der Support-Seite.

/** Liefert den HTTP-Status, 0 = keine Antwort (kein Netz, blockiert, Zeit um). Wirft nie */
export async function postJson(url, data, ms) {
  const abort = new AbortController(), timer = setTimeout(() => abort.abort(), ms);
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), signal: abort.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    return r.status;
  } catch { return 0; }
  finally { clearTimeout(timer); }
}
