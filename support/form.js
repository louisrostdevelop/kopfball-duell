// Vertrag des Support-Formulars: gilt für die Seite (support/support.js, tools/gen-support.mjs) und den Versand
// (workers/support/worker.js).
import { LIMITS as FEEDBACK } from "../js/content/feedback.js";

export { validEmail } from "../js/content/feedback.js";
export const TOPICS = ["problem", "account", "idea", "other"];
export const LIMITS = { email: FEEDBACK.email, message: 4000 };
/** Für Menschen unsichtbares Feld; ist es ausgefüllt, war es ein Bot */
export const HONEYPOT = "website";

export const validMessage = s => s.length > 0 && s.length <= LIMITS.message;
