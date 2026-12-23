// Schnittstelle: Spiel-Server für alles, was zählt (Münzen, Juwelen, Käufe, Level, Belohnungen).
// Ist kein Server eingesteckt, rechnet das Spiel lokal wie bisher. Umgesetzt von adapters/server/supabase.js.

/**
 * Zustand vom Server: { level, xp, coins, gems, items: ["head:kalle", ...], heads: { "head:kalle": { level, xp } }, name, guest, ... }
 * @typedef {Object} ServerState
 */
/**
 * @typedef {Object} GameServer
 * @property {() => Promise<ServerState>} state                        voller Zustand (beim Start)
 * @property {(r: object) => Promise<{ coins: number, state: object }>} reportMatch   Spiel gegen den Computer melden (nach allen noch wartenden Meldungen)
 * @property {(item: string, currency: "coins"|"gems") => Promise<{ state: object }>} buy
 * @property {() => Promise<{ amount: number, streak: number, state?: object }|null>} claimDaily   null = heute schon abgeholt
 * @property {(profile: object) => Promise<object>} importLocal        einmalig: lokalen Spielstand übernehmen
 * @property {() => Promise<object>} deleteAccount                   Konto und Spielerdaten löschen (DSGVO)
 * @property {() => Promise<object[]>} shop                             Echtgeld-Produkte
 * @property {() => Promise<{ iceServers: object[], ttl: number }>} [turn]   kurzlebige Zugangsdaten für den Relay-Server (TURN), ttl in Sekunden
 * @property {(product: string, lang?: string) => Promise<string>} checkout  URL zur Bezahlseite (lang: Sprache der Bezahlseite)
 * @property {() => Promise<{ sent: number, rejected: number, results: object[], left: number }>} flush   offline Gespieltes nachschicken
 * @property {() => number} [pending]                                    wie viele Meldungen noch warten
 * @property {(item: string) => Promise<object>} [upgradeHead]
 * @property {(tier: number, premium: boolean) => Promise<object>} claimPass   Pass-Stufe abholen, gibt vollen Zustand
 * @property {() => Promise<object>} buyPassWithGems
 * @property {(chest: string) => Promise<{ result: object, state: object }>} openChest   Kiste öffnen (Server würfelt)
 * @property {(item: string) => Promise<{ state: object }>} craftItem                    Kosmetik mit Splittern herstellen
 * @property {(head: string) => Promise<{ state: object, shards: number, xp: number }>} shardsToHeadXp  fehlende Kopf-XP mit Splittern füllen
 * @property {(mode: "casual"|"ranked", head: string, cos?: object, version?: number) => Promise<object>} queueJoin   in die Warteschlange (Kosmetik prüft der Server; gepaart wird nur mit gleicher Version, ohne Version nur untereinander)
 * @property {() => Promise<{ matched: boolean, waited?: number, match?: string, role?: "host"|"guest", opponent?: object }>} queuePoll
 * @property {(o?: { closing?: boolean }) => Promise<object>} queueLeave   austragen; schon gepaart, aber noch nicht angepfiffen: das Spiel ist ungültig, die andere Seite sucht weiter. closing: Seite wird geschlossen
 * @property {() => Promise<{ active: number, casual: number, ranked: number, playing: number }>} [activity]   Wie viele gerade suchen, spielen, aktiv sind
 * @property {(match: string, why?: "ping"|"connect"|"away"|"gone"|"start") => Promise<{ status: string }>} matchAbort   Spiel vor dem Anpfiff abbrechen. Nur nach schlechter Messung (ping) werden die zwei 15 min nicht mehr gepaart, nach gescheiterter Verbindung (connect, start) 1 min
 * @property {(match: string) => Promise<{ status: string }>} matchStarted Anpfiff melden: danach kein Abbruch mehr
 * @property {(match: string, r: { score?: number[], duration?: number, forfeit?: boolean, desync?: "self" | "peer" }, info?: object) => Promise<{ status: string, result?: object }>} reportOnline   info.from: erst ab diesem Zeitpunkt (ms) senden, bis dahin gemerkt (auch über ein Neuladen). desync: Spiel nicht synchron (beide: ungültig), selbst erkannt oder von der Gegenseite gemeldet
 * @property {() => number} [pendingOnline]   Ergebnisse der Gegnersuche, die noch nicht ankamen
 * @property {() => Promise<{ match: string, info: object, t: number, res: { status: string, result?: object } }[]>} [flushOnline]   diese nachreichen (info: wie bei reportOnline mitgegeben, t: Zeitpunkt der Meldung in ms). „Gegner weg“ (forfeit) wird bei eigenem Netzausfall verworfen, nicht nachgereicht
 * @property {(match: string) => Promise<{ status: string, result?: object }>} matchStatus
 * @property {(board: "endless") => Promise<object[]>} leaderboard          Bestenliste (Top 50)
 * @property {(board: "endless") => Promise<{ rank: number|null, score?: number }>} myRank
 * @property {(board: "endless", score: number) => Promise<object>} submitScore
 * @property {() => Promise<object[]>} rankedBoard
 * @property {() => Promise<{ rank: number|null, mmr?: number }>} myRankedRank
 * @property {() => Promise<{ friends: object[], incoming: string[] }>} friends
 * @property {(name: string) => Promise<{ status: string }>} friendRequest
 * @property {(name: string) => Promise<object>} friendRemove
 * @property {(fn: "sync"|"ask"|"request"|"drop"|"link"|"link_use"|"visible"|"invite"|"answer"|"invite_end"|"result", args?: object, o?: { keepalive?: boolean }) => Promise<object>} [friend]   Freunde (app/friends.js): Server-Funktion api.friend_<fn>; 404 = Server kennt sie noch nicht
 * @property {(prefs: object) => Promise<object>} [setPrefs]   Einstellungen im Konto (heute: equip = Ausrüstung), ersetzt alle; kommen mit dem vollen Zustand zurück
 * @property {(name: string) => Promise<object>} setName
 * @property {() => Promise<boolean>} [amAdmin]   darf dieses Konto das Admin-Dashboard sehen (Gäste: immer false)
 * @property {(kind: string, data?: object) => Promise<object>} [track]   Nutzungsereignis melden (app/track.js; Arten und Felder prüft api.track)
 */
export {};
