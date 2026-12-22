// Versand des Support-Formulars (headstars.app/support/): Cloudflare Worker auf support-api.headstars.app, schickt jede
// Nachricht per send_email-Binding an MAIL_TO. Er speichert und protokolliert keine Nachricht und liest keine IP-Adresse;
// gezählt wird nur, wie viele Nachrichten heute kamen. Einrichtung: wrangler.toml.
import { HONEYPOT, TOPICS, validEmail, validMessage } from "../../support/form.js";
import { DAILY_LIMIT, MAX_BODY, ORIGIN } from "./limits.js";

const TOPIC_NAMES = { problem: "Problem", account: "Konto", idea: "Idee", other: "Sonstiges" };

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex", Vary: "Origin" };
const CORS = { ...HEADERS, "Access-Control-Allow-Origin": ORIGIN };
const reply = (status, headers = CORS) => new Response(null, { status, headers });

/** Body als Text; null, wenn er größer als MAX_BODY ist (bricht beim Lesen ab) */
async function readBody(request) {
  if (Number(request.headers.get("Content-Length")) > MAX_BODY) return null;
  const chunks = []; let size = 0;
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  return new Blob(chunks).text();
}

/** Geprüfte Nachricht, "spam" (Honeypot ausgefüllt) oder null (ungültig) */
function parse(text) {
  let d;
  try { d = JSON.parse(text); } catch { return null; }
  if (typeof d !== "object" || d === null) return null;
  if (d[HONEYPOT]) return "spam";
  if (typeof d.email !== "string" || typeof d.message !== "string" || !TOPICS.includes(d.topic)) return null;
  const email = d.email.trim(), message = d.message.trim();
  return validEmail(email) && validMessage(message) ? { topic: d.topic, email, message } : null;
}

/** Antworten gehen über Reply-To an den Absender. Seine Adresse steht nicht im Betreff: den protokolliert Cloudflare. */
const mail = (env, m) => ({
  from: { name: "Headstars Support", email: env.MAIL_FROM },
  to: env.MAIL_TO,
  replyTo: m.email,
  subject: `Headstars Support: ${TOPIC_NAMES[m.topic]}`,
  text: `Anliegen: ${TOPIC_NAMES[m.topic]}\nE-Mail: ${m.email}\n\n${m.message}\n\n--\nGesendet über das Formular auf ${ORIGIN}/support/. Antworten gehen direkt an den Absender.`,
});

export default {
  async fetch(request, env) {
    if (request.headers.get("Origin") !== ORIGIN) return reply(403, HEADERS);
    if (request.method === "OPTIONS") return reply(204, { ...CORS, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "7200" });
    if (request.method !== "POST") return reply(405, { ...CORS, Allow: "POST, OPTIONS" });
    if (!env.MAIL || !env.MAIL_FROM || !env.MAIL_TO || !env.LIMITER || !env.COUNTER) return reply(503);
    if (!(request.headers.get("Content-Type") ?? "").startsWith("application/json")) return reply(415);
    const text = await readBody(request);
    if (text === null) return reply(413);
    const message = parse(text);
    if (message === "spam") return reply(204);   // wie angenommen, damit Bots nichts lernen
    if (!message) return reply(400);
    try {
      // Ein Schlüssel für alle Absender: keine IP
      if (!(await env.LIMITER.limit({ key: "support" })).success) return reply(429);
      const counter = env.COUNTER.get(env.COUNTER.idFromName("support"));
      if (!(await counter.fetch("https://counter/", { method: "POST" })).ok) return reply(429);
      await env.MAIL.send(mail(env, message));
      return reply(204);
    } catch { return reply(502); }
  },
};

/** Tageszähler (Durable Object): ein Eintrag mit Tag und Anzahl, der nächste Tag überschreibt ihn */
export class DailyCounter {
  constructor(state) { this.storage = state.storage; }
  async fetch() {
    const day = new Date().toISOString().slice(0, 10), saved = await this.storage.get("today");
    const count = saved?.day === day ? saved.count : 0;
    if (count >= DAILY_LIMIT) return new Response(null, { status: 429 });
    await this.storage.put("today", { day, count: count + 1 });
    return new Response(null, { status: 204 });
  }
}
