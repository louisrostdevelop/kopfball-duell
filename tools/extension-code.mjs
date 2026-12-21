// Macht aus den Spieldateien Code für die Chrome-Erweiterung und prüft das fertige Paket (tools/build-extension.mjs).
// Der Chrome Web Store verbietet Code, der nicht im Paket liegt, auch wenn er nie läuft:
//   https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code
// Darum fehlen Web-Adapter und Turnstile im Paket (tools/files.mjs), und hier verschwinden die Verweise darauf. Das Captcha
// kommt in der Erweiterung aus der Brücke auf headstars.app.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const CAPTCHA_HOST = "challenges.cloudflare.com";
// Text bei gesperrtem Captcha: hier lädt erst headstars.app, darin Cloudflare. „und“ je Sprache
const AND = { de: "und", en: "and", es: "y", pt: "e", ru: "и", uk: "та" };

// Datei → [alt, neu, wie oft]
const EDITS = {
  "js/main.js": [
    ['import { webPlatform } from "./adapters/platform/web.js";\n', "", 1],
    ['location.protocol === "chrome-extension:" ? extensionPlatform() : webPlatform()', "extensionPlatform()", 1],
  ],
  "index.html": [[" https://" + CAPTCHA_HOST, "", 2]],   // Meta-CSP: script-src, frame-src
  ...Object.fromEntries(Object.entries(AND).map(([l, and]) => [`js/content/i18n/${l}.js`, [[CAPTCHA_HOST, `headstars.app ${and} cloudflare.com`, 1]]])),
};

/** Inhalt der Datei für die Erweiterung. Passt eine Stelle nicht mehr zum Quellcode, bricht der Build ab */
export function adapt(file, text) {
  for (const [from, to, n] of EDITS[file] || []) {
    const found = text.split(from).length - 1;
    if (found !== n) throw new Error(`tools/extension-code.mjs: ${file}: ${found}-mal statt ${n}-mal gefunden: ${from.trim()}`);
    text = text.replaceAll(from, to);
  }
  return text;
}

const RULES = [
  [new RegExp(CAPTCHA_HOST.replaceAll(".", "\\.")), "Captcha-Skript von Cloudflare"],
  [/(?:https?:)?\/\/[\w.-]+\.[a-z]+\/[^\s"'`<>]*\.m?js\b/i, "fremde Skript-Adresse"],
  [/<script\b[^>]*\ssrc\s*=\s*["']?\s*(?:https?:)?\/\//i, "Skript von fremder Adresse"],
  [/<script\b(?![^>]*\s(?:src=|type="application\/ld\+json"))[^>]*>/i, "Inline-Skript"],
  [/<[a-z][^<>]*\son[a-z]+\s*=\s*["']/i, "Inline-Skript (on…=)"],
  [/\bimport\s*\(?\s*["'`](?:https?:)?\/\/|\bfrom\s*["'](?:https?:)?\/\/|\bimportScripts\s*\(/, "Import von fremder Adresse"],
  [/createElement(?:NS)?\([^)]*["'`]script["'`]/i, "nachgeladenes Skript"],
  [/\beval\s*\(|\bFunction\s*\(\s*["'`]|\bnew\s+Function\b/, "Code aus Text"],
  [/\b(?:script|worker|default)-src(?:-elem|-attr)?(?! 'self'\s*[;"])\s[^;"]*/, "CSP erlaubt mehr als eigene Skripte"],
];

/** Verstöße in einer Datei des Pakets (Text) */
export const remoteCode = (file, text) => RULES.flatMap(([re, what]) => {
  const m = re.exec(text);
  return m ? [`${file}: ${what}: ${m[0].slice(0, 120)}`] : [];
});

/** Prüft das Paket: kein fremder Code, und jeder Import liegt darin */
export function problems(dir) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter(d => d.isFile())
    .map(d => join(d.parentPath, d.name)).filter(f => /\.(m?js|html|css|json|webmanifest|svg)$/.test(f));
  return files.flatMap(f => {
    const text = readFileSync(f, "utf8"), name = f.slice(dir.length + 1).split("\\").join("/");
    const missing = !/\.m?js$/.test(f) ? [] : [...text.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*"(\.[^"]+)"/g)]
      .filter(m => !existsSync(join(dirname(f), m[1]))).map(m => `${name}: Import fehlt im Paket: ${m[1]}`);
    return [...remoteCode(name, text), ...missing];
  });
}
