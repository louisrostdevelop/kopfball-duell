// Lokaler Ersatz für den Versand (workers/support/): derselbe Worker, die Mails landen in einer Liste statt im Postfach.
//   node tools/dev-support.mjs [port]     danach das Spiel mit ?feedback=http://127.0.0.1:<port>/feedback öffnen
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import worker, { DailyCounter } from "../workers/support/worker.js";
import { ORIGIN } from "../workers/support/limits.js";

/** Umgebung wie bei Cloudflare, alles im Speicher. sent: verschickte Mails, keys: Schlüssel der Grenze pro Minute */
export function fakeEnv() {
  const sent = [], keys = [], stores = new Map();
  const counter = name => {
    if (!stores.has(name)) stores.set(name, new Map());
    const s = stores.get(name);
    return new DailyCounter({ storage: { get: async k => s.get(k), put: async (k, v) => { s.set(k, v); } } });
  };
  return { sent, keys, stores, env: {
    MAIL_FROM: "form@example.org", MAIL_TO: "owner@example.org", MAIL: { send: async m => { sent.push(m); } },
    LIMITER: { limit: async ({ key }) => { keys.push(key); return { success: true }; } },
    COUNTER: { idFromName: n => n, get: counter } } };
}

/** onMail: bekommt jede Mail. Anfragen von localhost gelten als headstars.app */
export async function startDevSupport({ port = 0, onMail = () => {} } = {}) {
  const fake = fakeEnv();
  fake.env.MAIL = { send: async m => { fake.sent.push(m); onMail(m); } };
  const server = createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const from = req.headers.origin || "", local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from);
    const r = await worker.fetch(new Request("http://" + req.headers.host + req.url, {
      method: req.method, headers: { ...req.headers, origin: local ? ORIGIN : from }, ...(req.method === "POST" ? { body: Buffer.concat(chunks) } : {}) }), fake.env);
    res.writeHead(r.status, { ...Object.fromEntries(r.headers), ...(local ? { "access-control-allow-origin": from } : {}) }).end();
  });
  await new Promise(ok => { server.listen(port, "127.0.0.1", ok); });
  return { ...fake, url: `http://127.0.0.1:${server.address().port}/feedback`, close: () => server.close() };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await startDevSupport({ port: +(process.argv[2] || 8770), onMail: m => console.log(`\n${m.subject}\n${m.text}${m.attachments ? "\n[mit Bild]" : ""}`) });
  console.log("Ersatz läuft: Spiel öffnen mit ?feedback=" + url);
}
