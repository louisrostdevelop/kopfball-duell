// Rückmeldungen über den Versand des Support-Formulars (workers/support/). Lokal geht nie etwas an den echten Dienst:
// ohne ?feedback=<url> (Ersatz: tools/dev-support.mjs) gilt er dort als nicht erreichbar.
import { isLocal } from "./config.js";
import { postJson } from "./post-json.js";

const LIVE = "https://support-api.headstars.app/feedback";
const TIMEOUT_MS = 10000;

/** loc: window.location. null = kein Versand */
export function feedbackUrl(loc) {
  if (!isLocal(loc)) return LIVE;
  const u = new URLSearchParams(loc.search).get("feedback");
  return u && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(u) ? u : null;
}

/** @returns {import("../../ports/feedback.js").FeedbackSender} */
export const feedbackSender = (url = feedbackUrl(location)) => ({ send: async m => (url ? postJson(url, m, TIMEOUT_MS) : 0) });
