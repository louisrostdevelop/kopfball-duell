// Macht aus den Spieldateien Code für die Chrome-Erweiterung und prüft das fertige Paket (tools/build-extension.mjs).
// Der Chrome Web Store verbietet Code, der nicht im Paket liegt, auch wenn er nie läuft:
//   https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code
// Darum fehlen Web-Adapter und Turnstile im Paket (tools/files.mjs), und hier verschwinden die Verweise darauf. Das Captcha
// kommt in der Erweiterung aus der Brücke auf headstars.app.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { parse } from "acorn";
import { simple } from "acorn-walk";
import { PRELOAD } from "./sw-files.mjs";

const CAPTCHA_HOST = "challenges.cloudflare.com";
// Text bei gesperrtem Captcha: hier lädt erst headstars.app, darin Cloudflare. „und“ je Sprache
const AND = { de: "und", en: "and", es: "y", pt: "e", ru: "и", uk: "та" };

// Datei → [alt, neu, wie oft]
const EDITS = {
  "js/main.js": [
    ['import { webPlatform } from "./adapters/platform/web.js";\n', "", 1],
    ['location.protocol === "chrome-extension:" ? extensionPlatform() : webPlatform()', "extensionPlatform()", 1],
  ],
  "index.html": [
    [" https://" + CAPTCHA_HOST, "", 2],   // Meta-CSP: script-src, frame-src
    ["<title>Headstars – Kopfball-Fußball online gegen Freunde</title>", "<title>Headstars</title>", 1],   // deutscher Titel für Suchmaschinen, im Tab zählt der Name
  ],
  ...Object.fromEntries(Object.entries(AND).map(([l, and]) => [`js/content/i18n/${l}.js`, [[CAPTCHA_HOST, `headstars.app ${and} cloudflare.com`, 1]]])),
};

/** Inhalt der Datei für die Erweiterung. Passt eine Stelle nicht mehr zum Quellcode, bricht der Build ab */
export function adapt(file, text) {
  for (const [from, to, n] of EDITS[file] || []) {
    const found = text.split(from).length - 1;
    if (found !== n) throw new Error(`tools/extension-code.mjs: ${file}: ${found}-mal statt ${n}-mal gefunden: ${from.trim()}`);
    text = text.replaceAll(from, to);
  }
  if (file === "index.html") text = text.replace(PRELOAD, "");   // alles liegt schon auf der Platte, und web.js fehlt im Paket
  return text;
}

// Einzige fremde Adressen im Paket. Von keiner lädt es Code (die Regel „fremde Skript-Adresse“ gilt auch hier): eigene Seite,
// Server und Vermittlung für Online-Spiele, dazu bloße Kennungen und Links in Texten
const HOSTS = [
  "headstars.app", /^([\w-]+|\*)\.supabase\.co$/, /^([\w-]+\.|\*\.)?peerjs\.com$/, "localhost", "127.0.0.1",
  "www.w3.org", "schema.org",                 // Namensräume (SVG, JSON-LD)
  "github.com", "opencollective.com",         // Links in vendor/peerjs.min.js
];
const allowed = host => HOSTS.some(h => (typeof h === "string" ? h === host : h.test(host)));
const URLS = /(?:\b(?:https?|wss?):)?\/\/([\w*][\w.*-]*)/gi;
/** Fremde Adressen in einem Text. „//name“ ohne Protokoll zählt nur am Anfang (sonst wäre jeder doppelte Schrägstrich eine) */
const foreign = (text, bare = false) => [...text.matchAll(URLS)]
  .filter(m => (m[0].startsWith("//") ? bare && m.index === 0 && m[1].includes(".") : true) && !allowed(m[1].toLowerCase())).map(m => m[0]);

const RULES = [
  [new RegExp(CAPTCHA_HOST.replaceAll(".", "\\.")), "Captcha-Skript von Cloudflare"],
  [/(?:https?:)?\/\/[\w.-]+\.[a-z]+\/[^\s"'`<>]*\.(?:m?js|wasm)\b/i, "fremde Skript-Adresse"],
  [/<script\b[^>]*\ssrc\s*=\s*["']?\s*(?:https?:)?\/\//i, "Skript von fremder Adresse"],
  [/<script\b(?![^>]*\s(?:src=|type="application\/ld\+json"))[^>]*>/i, "Inline-Skript"],
  [/<[a-z][^<>]*\son[a-z]+\s*=\s*["']/i, "Inline-Skript (on…=)"],
  [/\b(?:script|worker|default)-src(?:-elem|-attr)?(?! 'self'\s*[;"])\s[^;"]*/, "CSP erlaubt mehr als eigene Skripte"],
];

// Namen, die Code aus Text oder von anderswo ausführen. Gesperrt ist schon die Erwähnung: window.eval, (0, eval)(s), const f = Function
const NAMES = { eval: "Code aus Text", Function: "Code aus Text", WebAssembly: "WebAssembly", Worker: "Worker", SharedWorker: "Worker", importScripts: "nachgeladenes Skript" };
const TIMERS = ["setTimeout", "setInterval"];
const isText = n => !!n && (n.type === "TemplateLiteral" || (n.type === "Literal" && typeof n.value === "string") || (n.type === "BinaryExpression" && (isText(n.left) || isText(n.right))));
const fixed = n => (n?.type === "Literal" ? n.value : n?.type === "TemplateLiteral" && !n.expressions.length ? n.quasis[0].value.cooked : null);
/** Name einer Variablen oder Eigenschaft: eval, window.eval, window["eval"] */
const nameOf = n => (n.type === "Identifier" ? n.name : n.type === "MemberExpression" ? (n.computed ? fixed(n.property) : n.property.name) : n.type === "ChainExpression" ? nameOf(n.expression) : null);

/** JavaScript: Verstöße und Adressen aller Importe. Kommentare zählen nicht */
function readCode(text) {
  const bad = [], imports = [];
  const hit = (n, what) => bad.push(`${what}: ${text.slice(n.start, n.end).slice(0, 120)}`);
  let ast;
  try { ast = parse(text, { ecmaVersion: "latest", sourceType: "module" }); }
  catch (_) { try { ast = parse(text, { ecmaVersion: "latest", sourceType: "script" }); } catch (e) { return { bad: ["nicht lesbar: " + e.message], imports }; } }
  const name = n => { const k = nameOf(n); if (Object.hasOwn(NAMES, k)) hit(n, NAMES[k]); };
  // start: der Text steht am Anfang (dann zählt auch „//name“)
  const string = (n, v, start = true) => {
    if (/(^|\W)https?:\/\/$/i.test(v)) hit(n, "zusammengesetzte Adresse");
    foreign(v, start).forEach(u => bad.push("fremde Adresse: " + u));
  };
  const source = n => {
    if (!n) return;
    const v = fixed(n);
    if (typeof v !== "string") hit(n, "import() ohne festen Text");
    else if (!/^\.{0,2}\//.test(v) || v.startsWith("//")) hit(n, "Import von fremder Adresse");
    else imports.push(v);
  };
  const call = n => {
    const f = nameOf(n.callee), [first, second] = n.arguments;
    if (TIMERS.includes(f) && isText(first)) hit(n, "Code aus Text");
    if (f === "constructor" && n.arguments.some(isText)) hit(n, "Code aus Text");
    if (/^createElement(NS)?$/.test(f) && /^script$/i.test(fixed(f === "createElementNS" ? second : first) ?? "")) hit(n, "nachgeladenes Skript");
  };
  simple(ast, {
    ObjectPattern: n => n.properties.forEach(p => { if (p.key && !p.computed) name(p.key); }),   // const { eval: f } = window
    Identifier: name, MemberExpression: name, CallExpression: call, NewExpression: call,
    ImportDeclaration: n => source(n.source), ExportNamedDeclaration: n => source(n.source), ExportAllDeclaration: n => source(n.source), ImportExpression: n => source(n.source),
    Literal: n => { if (typeof n.value === "string") string(n, n.value); },
    TemplateLiteral: n => n.quasis.forEach((q, k) => string(n, q.value.cooked ?? q.value.raw, k === 0)),
  });
  return { bad: [...new Set(bad)], imports };
}
const isJs = file => /\.m?js$/.test(file);

/** Verstöße in einer Datei des Pakets (Text) */
export const remoteCode = (file, text) => [
  ...RULES.flatMap(([re, what]) => { const m = re.exec(text); return m ? [`${what}: ${m[0].slice(0, 120)}`] : []; }),
  ...(isJs(file) ? readCode(text).bad : foreign(text).map(u => "fremde Adresse: " + u)),
  ...(file === "js/main.js" && /\bwebPlatform\b/.test(text) ? ["Web-Adapter: webPlatform"] : []),
].map(p => `${file}: ${p}`);

// Links in index.html, die das Spiel umschreibt (auf headstars.app) oder in der Erweiterung nie zeigt (Admin)
const REWRITTEN = /\sdata-(?:legal|info)=|\sid="btnAdmin"/;
/** Adressen im HTML, die im Paket liegen müssen */
const linked = html => [...html.matchAll(/<[a-z][^<>]*?\s(?:href|src|poster)\s*=\s*["']([^"']*)["'][^<>]*>/gi)]
  .filter(m => !REWRITTEN.test(m[0]) && !/^(?:#|$|[a-z][\w+.-]*:|\/\/)/i.test(m[1])).map(m => m[1].replace(/[?#].*$/, ""));

/** Prüft das Paket: kein fremder Code, jeder Import und jede im HTML verlinkte Datei liegt darin */
export function problems(dir) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter(d => d.isFile())
    .map(d => join(d.parentPath, d.name)).filter(f => /\.(m?js|html|css|json|webmanifest|svg)$/.test(f));
  return files.flatMap(f => {
    const text = readFileSync(f, "utf8"), name = f.slice(dir.length + 1).split("\\").join("/");
    const at = p => (p.startsWith("/") ? join(dir, p) : join(dirname(f), p));
    const missing = (list, what) => list.filter(p => !existsSync(at(p))).map(p => `${name}: ${what} fehlt im Paket: ${p}`);
    return [...remoteCode(name, text), ...(isJs(f) ? missing(readCode(text).imports, "Import") : []), ...(/\.html$/.test(f) ? missing(linked(text), "verlinkte Datei") : [])];
  });
}
