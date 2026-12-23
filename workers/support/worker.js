// Versand für das Support-Formular (headstars.app/support/) und die Rückmeldungen aus dem Spiel („Schreib uns“, Pfad
// /feedback): Cloudflare Worker auf support-api.headstars.app, schickt jede Nachricht per send_email-Binding an MAIL_TO.
// Er speichert und protokolliert keine Nachricht und liest keine IP-Adresse; gezählt wird nur, wie viele Nachrichten
// heute kamen. Einrichtung: wrangler.toml.
import { HONEYPOT, TOPICS, validEmail, validMessage } from "../../support/form.js";
import { DETAILS, KINDS, LIMITS, validPicture } from "../../js/content/feedback.js";
import { FEEDBACK, ORIGIN, ORIGINS, SUPPORT } from "./limits.js";

const TOPIC_NAMES = { problem: "Problem", account: "Konto", idea: "Idee", other: "Sonstiges" };
const KIND_NAMES = { broken: "Etwas ist kaputt", idea: "Idee", annoying: "Das nervt", great: "Das ist super" };
const DETAIL_NAMES = { version: "Version", screen: "Bildschirm", browser: "Browser", lang: "Sprache", place: "Wo im Spiel", errors: "Letzte Fehler" };

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", Vary: "Origin" };

/** Body als Text; null, wenn er größer als max ist (bricht beim Lesen ab) */
async function readBody(request, max) {
  if (Number(request.headers.get("Content-Length")) > max) return null;
  const chunks = []; let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > max) return null;
    chunks.push(chunk);
  }
  return new Blob(chunks).text();
}

/** JSON-Objekt oder null */
function parse(text) {
  try { const d = JSON.parse(text); return typeof d === "object" ? d : null; } catch { return null; }
}

/** Support-Formular: geprüfte Nachricht, "spam" (Honeypot ausgefüllt) oder null (ungültig) */
function checkSupport(d) {
  if (d[HONEYPOT]) return "spam";
  if (typeof d.email !== "string" || typeof d.message !== "string" || !TOPICS.includes(d.topic)) return null;
  const email = d.email.trim(), message = d.message.trim();
  return validEmail(email) && validMessage(message) ? { topic: d.topic, email, message } : null;
}

/** Antworten gehen über Reply-To an den Absender. Seine Adresse steht nicht im Betreff: den protokolliert Cloudflare. */
const supportMail = (env, m) => ({
  from: { name: "Headstars Support", email: env.MAIL_FROM },
  to: env.MAIL_TO,
  replyTo: m.email,
  subject: `Headstars Support: ${TOPIC_NAMES[m.topic]}`,
  text: `Anliegen: ${TOPIC_NAMES[m.topic]}\nE-Mail: ${m.email}\n\n${m.message}\n\n--\nGesendet über das Formular auf ${ORIGIN}/support/. Antworten gehen direkt an den Absender.`,
});

/** Rückmeldung aus dem Spiel: geprüfte Nachricht oder null. Unbekannte technische Angaben fallen weg, zu lange werden gekürzt */
function checkFeedback(d) {
  if (typeof d.message !== "string" || !KINDS.includes(d.kind)) return null;
  const message = d.message.trim();
  if (!message || message.length > LIMITS.message) return null;
  if (d.email !== undefined && !(typeof d.email === "string" && validEmail(d.email))) return null;
  if (d.picture !== undefined && !(typeof d.picture === "string" && validPicture(d.picture))) return null;
  const details = Object.entries(DETAILS).filter(([k]) => typeof d.details?.[k] === "string" && d.details[k]).map(([k, max]) => [k, d.details[k].slice(0, max)]);
  return { kind: d.kind, message, email: d.email, picture: d.picture, details };
}

const feedbackMail = (env, m) => ({
  from: { name: "Headstars Feedback", email: env.MAIL_FROM },
  to: env.MAIL_TO,
  ...(m.email ? { replyTo: m.email } : {}),
  subject: `Headstars Feedback: ${KIND_NAMES[m.kind]}`,
  text: [m.message, ...(m.details.length ? [m.details.map(([k, v]) => `${DETAIL_NAMES[k]}: ${v}`).join("\n")] : []),
    `--\nGesendet aus dem Spiel. ${m.email ? "Antworten gehen direkt an den Absender." : "Der Absender möchte keine Antwort."}`].join("\n\n"),
  ...(m.picture ? { attachments: [{ disposition: "attachment", filename: "spielfeld.jpg", type: "image/jpeg", content: Uint8Array.from(atob(m.picture), c => c.charCodeAt(0)) }] } : {}),
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!ORIGINS.includes(origin)) return new Response(null, { status: 403, headers: HEADERS });
    const reply = (status, headers = {}) => new Response(null, { status, headers: { ...HEADERS, "Access-Control-Allow-Origin": origin, ...headers } });
    if (request.method === "OPTIONS") return reply(204, { "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "7200" });
    if (request.method !== "POST") return reply(405, { Allow: "POST, OPTIONS" });
    if (!env.MAIL || !env.MAIL_FROM || !env.MAIL_TO || !env.LIMITER || !env.COUNTER) return reply(503);
    if (!(request.headers.get("Content-Type") ?? "").startsWith("application/json")) return reply(415);
    const [limits, check, mail] = new URL(request.url).pathname === "/feedback" ? [FEEDBACK, checkFeedback, feedbackMail] : [SUPPORT, checkSupport, supportMail];
    const text = await readBody(request, limits.body);
    if (text === null) return reply(413);
    const data = parse(text), message = data && check(data);
    if (message === "spam") return reply(204);   // wie angenommen, damit Bots nichts lernen
    if (!message) return reply(400);
    try {
      // Ein Schlüssel für alle Absender: keine IP
      if (!(await env.LIMITER.limit({ key: limits.key })).success) return reply(429);
      const counter = env.COUNTER.get(env.COUNTER.idFromName(limits.key));
      if (!(await counter.fetch(new Request(`https://counter/?max=${limits.daily}`, { method: "POST" }))).ok) return reply(429);
      await env.MAIL.send(mail(env, message));
      return reply(204);
    } catch { return reply(502); }
  },
};

/** Tageszähler (Durable Object): ein Eintrag mit Tag und Anzahl, der nächste Tag überschreibt ihn. ?max=: so viele am Tag */
export class DailyCounter {
  constructor(state) { this.storage = state.storage; }
  async fetch(request) {
    const max = Number(new URL(request.url).searchParams.get("max"));
    const day = new Date().toISOString().slice(0, 10), saved = await this.storage.get("today");
    const count = saved?.day === day ? saved.count : 0;
    if (count >= max) return new Response(null, { status: 429 });
    await this.storage.put("today", { day, count: count + 1 });
    return new Response(null, { status: 204 });
  }
}
