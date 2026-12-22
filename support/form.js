// Vertrag des Support-Formulars: gilt für die Seite (support/support.js, tools/gen-support.mjs) und den Versand
// (workers/support/worker.js).
export const TOPICS = ["problem", "account", "idea", "other"];
export const LIMITS = { email: 254, message: 4000 };
/** Für Menschen unsichtbares Feld; ist es ausgefüllt, war es ein Bot */
export const HONEYPOT = "website";

// Genau ein @ und ein Punkt in der Domain; keine Zeichen, die in Reply-To Namen oder Adresslisten bilden
const PART = String.raw`[^\s@\p{Cc}<>(),;:"\\[\]]+`;
const EMAIL = new RegExp(String.raw`^${PART}@${PART}\.${PART}$`, "u");
export const validEmail = s => s.length <= LIMITS.email && EMAIL.test(s);
export const validMessage = s => s.length > 0 && s.length <= LIMITS.message;
