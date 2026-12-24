// Vertrag der Rückmeldungen aus dem Spiel („Schreib uns“): gilt für die Oberfläche (js/ui/feedback.js), den Ablauf
// (js/app/feedback.js) und den Versand (workers/support/worker.js). Die Adressprüfung nutzt auch die Support-Seite.
export const KINDS = ["broken", "idea", "annoying", "great"];
/** Zeichen; picture: JPEG als Base64 ohne „data:“-Vorsatz */
export const LIMITS = { message: 1000, email: 254, picture: 160000 };
/** Technische Angaben bei „kaputt“ und ihre größte Länge. Andere Angaben nimmt der Versand nicht an */
export const DETAILS = { version: 40, screen: 40, browser: 60, lang: 10, place: 80, errors: 1500 };

const JPEG = /^\/9j\/[A-Za-z0-9+/]+={0,2}$/;
export const validPicture = s => s.length <= LIMITS.picture && JPEG.test(s);

// Genau ein @ und ein Punkt in der Domain; keine Zeichen, die in Reply-To Namen oder Adresslisten bilden
const PART = String.raw`[^\s@\p{Cc}<>(),;:"\\[\]]+`;
const EMAIL = new RegExp(String.raw`^${PART}@${PART}\.${PART}$`, "u");
export const validEmail = s => s.length <= LIMITS.email && EMAIL.test(s);
