// Schnittstelle: Rückmeldungen der Spieler verschicken. Umgesetzt von adapters/server/feedback.js.

/**
 * @typedef {Object} FeedbackMessage   Grenzen und erlaubte Werte: content/feedback.js
 * @property {string} kind
 * @property {string} message
 * @property {Record<string, string>} [details]   technische Angaben, nur bei „kaputt“ und wenn erlaubt
 * @property {string} [picture]   Bild vom Spielfeld, nur wenn der Spieler es anhakt
 * @property {string} [email]   nur wenn der Spieler eine Antwort möchte
 */
/**
 * @typedef {Object} FeedbackSender
 * @property {(m: FeedbackMessage) => Promise<number>} send   HTTP-Status (204 = angekommen), 0 = keine Antwort
 */
export {};
