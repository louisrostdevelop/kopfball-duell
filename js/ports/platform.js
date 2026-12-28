// Schnittstelle: Wo läuft das Spiel? Adresse nach außen, Captcha, Offline-Speicher, Updates, Installation.
// Umgesetzt von adapters/platform/web.js (Webseite und installierte App) und adapters/platform/extension.js
// (Chrome-Erweiterung: feste Adresse https://headstars.app, Captcha über eine eingebettete Seite, Updates vom Browser,
// kein Service Worker und keine Installation, installMode() liefert null). Umzug des Spielstands: app/move.js.

/**
 * Liefert ein frisches Captcha-Token; user = auf Knopfdruck (keine Pause abwarten). Verlangt das Captcha einen Klick, wartet
 * das Versprechen darauf, auch während das Kästchen versteckt ist.
 * now(): auf eine laufende Anfrage aus dem Hintergrund wartet jetzt jemand, wie auf Knopfdruck.
 * @typedef {((o?: { user?: boolean }) => Promise<string>) & { now?: () => void }} CaptchaToken
 */
/**
 * @typedef {Object} CaptchaHooks
 * @property {(o: { asks: boolean, sizes: Record<string, [number, number]> }) => ({ size?: string, left?: number, top?: number }|null)} [spot]
 *   Platz für das Kästchen in einer der Größen sizes ([Breite, Höhe]); null = gerade nicht zeigen (im Spiel), ohne left/top
 *   unten mittig. asks: es wartet auf einen Klick (sonst nur die Frage nach der Größe)
 * @property {(cb: () => void) => (() => void)} [onMove]   cb, wenn spot etwas anderes liefern könnte; gibt das Abmelden zurück
 * @property {() => void} [onAsk]   Knopfdruck: jemand wartet auf das Token
 * @property {(on: boolean) => void} [onWaiting]   true: ab jetzt fehlt ein Klick des Spielers, false: erledigt oder gescheitert
 */
/**
 * @typedef {Object} Platform
 * @property {() => string} publicUrl   Adresse des Spiels für Links nach außen (Einladung, Teilen, Link in der Mail),
 *   mit Pfad, ohne Suchteil und Anker (z. B. "https://headstars.app/"; Aufrufer hängen "?join=…" an)
 * @property {() => string} siteBase   Anfang für Links auf Seiten der Webseite (Rechtstexte, Infoseiten): "" = sie liegen
 *   neben dem Spiel (relativ), sonst die Adresse der Webseite (Erweiterung: dort gibt es sie nicht)
 * @property {boolean} consentBeforeData   true: vor dem ersten Klick auf „Spielen“ geht nichts an Server, Captcha oder
 *   PeerJS, der Klick gilt als Zustimmung (app/consent.js; ebenso „Anpfiff“ der Tages-Challenge). false: Verbindung schon beim Laden. Fehlt der Wert, gilt true
 * @property {(siteKey: string, hooks?: CaptchaHooks) => CaptchaToken} captcha
 * @property {() => void} start   beim Start: Offline-Speicher einrichten und nach neuen Versionen sehen, soweit die
 *   Plattform das hat (sonst nichts)
 * @property {(cb: (apply: () => void) => void) => void} onUpdate   neue Version liegt bereit; apply übernimmt sie
 *   (lädt neu). Der Aufrufer entscheidet, wann (nicht mitten im Spiel)
 * @property {() => Worker} [timerWorker]   Zeitgeber in einem Worker, den der Browser im verdeckten Tab nicht drosselt
 *   (app/ticker.js). Fehlt in der Erweiterung: ihre Prüfung lässt keine Worker zu
 * @property {() => boolean} standalone   läuft als installierte App
 * @property {() => "store"|"prompt"|"ios"|null} installMode   wie sich das Spiel gerade installieren lässt: System-Dialog,
 *   Erweiterung im Chrome Web Store (Chromium am Rechner, solange sie fehlt), Anleitung fürs iPhone/iPad (Teilen → Zum Home-Bildschirm) oder gar nicht (auch: läuft schon als App)
 * @property {() => Promise<void>} promptInstall   System-Dialog zeigen (nur bei installMode() === "prompt")
 * @property {() => void} [openStore]   Chrome Web Store in neuem Tab (nur bei installMode() === "store")
 * @property {(cb: (installed: boolean) => void) => void} onInstallChange   installMode() hat sich geändert;
 *   installed = eben installiert
 * @property {(nonce: string) => Promise<{ own: object|null }|null>} [moveAsk]   Webseite: wartet die Erweiterung auf diesen
 *   Umzug? own = Fortschritt, der dort ersetzt würde; null = nein
 * @property {(nonce: string, session: object) => Promise<boolean>} [moveGive]   Webseite: Sitzung übergeben; true = angekommen
 * @property {(nonce: string) => void} [moveDone]   Webseite: hier ist alles vergessen, die Erweiterung schließt den Tab
 * @property {(o: { lang: string, own: () => object|null, take: (session: object) => Promise<boolean>, moved: () => void }) => void} [fetchSave]
 *   Erweiterung: headstars.app öffnen und auf den Spielstand warten; moved = fertig, neu laden
 * @property {() => Promise<boolean>} [pinned]   Erweiterung: Symbol steht sichtbar in der Leiste
 */
export {};
