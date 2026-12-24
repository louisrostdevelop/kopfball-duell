// Mehrsprachigkeit: alle Texte stehen in js/content/i18n/<sprache>.js oder bei ihrem Inhalt (js/inhalte), im Code nur Schlüssel.
//   t("shop.buy", { price: 200 })  ->  "Kaufen · 200"   (Platzhalter {price}; Wert darf eine Funktion sein: p => ...)
// Spielinhalte (Modi, Arenen, Erfolge, ...) bekommen ihre Texte über localize(): die Felder werden zu Gettern,
// die beim Lesen übersetzen. So bleibt der übrige Code unverändert (z. B. m.name, a.desc).
// Fehlt ein Schlüssel in einer Sprache, gilt Deutsch; fehlt er ganz, steht der Schlüssel da (fällt im Test auf).
import de from "./i18n/de.js";
import en from "./i18n/en.js";
import es from "./i18n/es.js";
import pt from "./i18n/pt.js";
import uk from "./i18n/uk.js";
import ru from "./i18n/ru.js";
import { TEXTE } from "../inhalte/_erzeugt/texte.js";

export const LANGS = { de, en, es, pt, uk, ru };
// Texte der Inhalte (js/inhalte/<art>/<id>/texte.js) stehen bei ihrem Inhalt
for (const l of Object.keys(LANGS)) Object.assign(LANGS[l], TEXTE[l]);
export const LANG_NAMES = { de: "Deutsch", en: "English", es: "Español", pt: "Português", uk: "Українська", ru: "Русский" };   // i18n-ok: Eigennamen der Sprachen
/** Kürzel im Sprachwähler, wo es vom Sprachcode abweicht (uk = Ukrainisch, gezeigt wie das Landeskürzel) */
export const LANG_SHORT = { uk: "UA" };   // i18n-ok: Kürzel
let cur = "de";

/** Sprache aus dem Link (?lang=de, z. B. von den Infoseiten), sonst die des Geräts, falls wir sie haben, sonst Englisch */
export function detectLang(list = (globalThis.navigator && (navigator.languages || [navigator.language])) || [], search = globalThis.location ? location.search : "") {
  const q = new URLSearchParams(search).get("lang");
  if (q && Object.prototype.hasOwnProperty.call(LANGS, q)) return q;
  for (const l of list) { const k = String(l || "").slice(0, 2).toLowerCase(); if (LANGS[k]) return k; }
  return "en";
}
/** Sprachen, deren Zeichen Lilita One nicht hat: Überschriften dort in Nunito 900 (css/style.css, :lang) */
const NUNITO_DISPLAY = new Set(["uk", "ru"]);
/** Schrift für Überschriften im Canvas (ctx.font = `20px ${displayFont()}`) */
export const displayFont = () => (NUNITO_DISPLAY.has(cur) ? "'Nunito Display', 'Arial Black', sans-serif" : "'Lilita One', Impact, sans-serif");
export function setLang(l) {
  cur = LANGS[l] ? l : "de";
  if (globalThis.document) {
    document.documentElement.lang = cur;
    // Canvas lädt Schriften nicht selbst nach: die Teilmengen dieser Sprache vorab holen
    // (zurück auf eine Latein-Sprache: Lilita One, sonst zeichnet der Canvas kurz in Impact)
    const fonts = NUNITO_DISPLAY.has(cur) ? ["20px 'Nunito Display'", "800 20px Nunito", "900 20px Nunito"] : ["20px 'Lilita One'"];
    if (document.fonts) for (const f of fonts) document.fonts.load(f, NUNITO_DISPLAY.has(cur) ? "Жї" : "Ab").catch(() => {});
  }
  return cur;
}
export const lang = () => cur;
// Seiten der Webseite (Rechtstexte, Infoseiten): relativ zum Spiel, in der Erweiterung auf headstars.app (main.js setzt
// den Anfang aus dem Plattform-Port, siteBase)
let siteBase = "";
export const setSiteBase = b => { siteBase = b || ""; };
/** Link auf eine Seite der Webseite; path relativ zur Startseite (z. B. "en/") */
export const siteHref = path => siteBase + path;
/** Rechtsseite in der Spielsprache (legal/*.html wählt per ?lang= die Fassung, ohne eigene Englisch) */
export const legalHref = doc => siteHref(`legal/${doc}.html?lang=${cur}`);

export function t(key, p) {
  let v = LANGS[cur][key];
  if (v === undefined) v = de[key];
  if (v === undefined) return key;
  if (typeof v === "function") return v(p || {});
  return p ? v.replace(/\{(\w+)\}/g, (m, k) => (p[k] !== undefined ? p[k] : m)) : v;
}
export const has = key => de[key] !== undefined;

/** Zahlen und Geld im Format der Sprache */
export const num = n => new Intl.NumberFormat(cur).format(n);
export const money = (cents, currency = "EUR") => new Intl.NumberFormat(cur, { style: "currency", currency }).format(cents / 100);

/** Felder von Inhalts-Objekten übersetzbar machen: Schlüssel = prefix.id.feld */
export function localize(list, prefix, fields, idKey = "id") {
  for (const o of list) for (const f of fields) {
    const key = `${prefix}.${o[idKey]}.${f}`;
    Object.defineProperty(o, f, { get: () => t(key), enumerable: true, configurable: true });
  }
  return list;
}
/** Objekt { schlüssel: egal } -> jeder Wert wird zu t(prefix.schlüssel) */
export function localizeKeys(obj, prefix) {
  for (const k of Object.keys(obj)) Object.defineProperty(obj, k, { get: () => t(`${prefix}.${k}`), enumerable: true, configurable: true });
  return obj;
}
