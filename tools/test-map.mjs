// Welche Browser-Tests gehören zu welchen Dateien? Für `npm run test:changed` (nur betroffene Tests).
// Lieber zu viel als zu wenig: Unbekannte Dateien starten alle Tests. Vor dem Schritt auf main läuft ohnehin alles.
import { execFileSync } from "node:child_process";

/** Online-Tests: zwei Tabs, nachgespieltes Netz, Zeitabhängigkeiten. Laufen nacheinander (gegenseitig zu empfindlich). */
export const NET = ["online", "resume", "rollback", "rbresume", "matchmaking", "matchmaking2", "server", "admin", "track", "friends", "rewards", "modi"];
/** Dauer je Datei auf GitHub in Sekunden (Übersicht am Ende eines Laufs), nur zum Verteilen: Fehlendes zählt als 120 */
export const DAUER = {
  layout: 810, matchmaking: 750, matchmaking2: 660, cosmetics: 450, resume: 430, friends: 370, feedback: 270, online: 250, inhalte: 235, audio: 225, emotes: 205, extension: 140, rollback: 135,
  runs: 125, motion: 125, rewards: 120, first: 120, server: 115, ui: 115, modi: 115, controls: 95, rbresume: 85, powerups: 75, career: 65, track: 60, pause: 60, consent: 50,
  admin: 45, replay: 45, i18n: 40, modes: 40, chests: 35, gate: 30, bot: 25, menus: 25, balls: 25, arenas: 60, update: 20, captcha: 75, shoe: 15, install: 15, juggle: 12,
  offline: 12, support: 5, sync: 5,
};
export const dauer = t => DAUER[t] ?? 120;
/** Tests auf n Teile verteilen: Längste zuerst, jeweils in den bis dahin kürzesten Teil. Oberfläche zählt halb, sie läuft zu zweit nebeneinander */
export function teile(tests, n) {
  const l = Array.from({ length: n }, () => ({ s: 0, tests: [] })), last = t => (NET.includes(t) ? dauer(t) : dauer(t) / 2);
  for (const t of [...new Set(tests)].sort((a, b) => last(b) - last(a) || (a < b ? -1 : 1))) { const k = l.reduce((a, b) => (b.s < a.s ? b : a)); k.s += last(t); k.tests.push(t); }
  return l.map(x => x.tests.sort());
}
/** Oberfläche: läuft bei jeder Änderung an Oberfläche, Texten oder Ablauf mit (deckt jeden Modus einmal ab) */
const UI = ["ui", "layout", "menus", "modes", "i18n"];
const PLAY = ["offline", "controls", "career", "shoe", "bot", "powerups", "ui"];

// [Muster, Tests]. "*" = alle. Mehrere Treffer werden zusammengezählt.
const RULES = [
  [/^(.*\.md$|LICENSE|\.gitignore$)/, []],
  [/^tests\/sim\//, []],                                   // Unit-Tests laufen bei test:changed sowieso alle
  [/^tests\/e2e\/(\w+)\.test\.mjs$/, m => [m[1]]],
  [/^tests\/e2e\/matchmaking-lib\.mjs$/, ["matchmaking", "matchmaking2"]],
  [/^tests\/e2e\/(lib\.mjs|frist\.mjs|mockpeer\.js)$/, "*"],
  [/^tools\/(e2e|test-map)\.mjs$/, "*"],
  [/^tools\/(serve|dev-backend)\.mjs$/, "*"],
  [/^(package(-lock)?\.json|eslint\.config\.js|\.stylelintrc.*)$/, "*"],
  [/^\.github\/workflows\/tests\.yml$/, "*"],              // Browser-Job selbst geändert: alles prüfen
  [/^\.github\//, []],
  [/^tools\/(balance|sound-lab|goal-lab|brand)\/|^tools\/botlab(\.mjs$|\/)|^supabase\/ops\//, []],   // Werkzeuge, nicht ausgeliefert
  [/^supabase\//, ["server", "matchmaking", "matchmaking2", "admin", "track"]],
  [/^supabase\/functions\/_shared\/http\.ts$/, ["extension"]],   // erlaubte Herkünfte: Relay-Zugangsdaten für die Erweiterung
  [/^(admin\.html$|js\/admin\/|css\/admin\.css$)/, ["admin"]],   // Admin-Dashboard, eigene Seite
  // Spiellogik und Netzcode: alles, was spielt
  [/^js\/core\/(sim\/|bot\/|physics|rollback|rbpeer|rbgame)|^js\/content\/(dmath|config|tuning)/, [...NET, ...PLAY]],
  [/^js\/app\/(online|rbnet|netcode|session|game|loop|results|state)\.js$/, [...NET, "offline", "ui"]],   // state.js: Online-Protokoll (VERSION)
  [/^js\/(app|ui\/screens)\/(friends|online)\.js$|^supabase\/migrations\/\d+_friend/, ["friends"]],
  [/^js\/app\/(matchmaking|activity|warmup)\.js$/, ["matchmaking", "matchmaking2", "server", "modes", "ui"]],
  [/^js\/(app|core|ui)\/(first|coach)\.js$|^js\/core\/bot\/levels\.js$/, ["first"]],   // geführtes erstes Spiel, Hinweise zur Steuerung
  [/^js\/ui\/warmhud\.js$/, ["matchmaking", "matchmaking2", "layout", "ui"]],   // Aufwärmen: Tafel, Einblendungen, Fund
  [/^js\/(app\/(account|services)|adapters\/|ports\/)/, ["server", "matchmaking", "matchmaking2", "menus", "ui", "admin", "captcha"]],
  [/^js\/(app\/(online-gate|account)|adapters\/(auth|server)\/|adapters\/captcha-wait|ui\/(modals|screens\/account))/, ["gate"]],   // Werbeblocker: Hinweis erst beim Online-Tipp
  [/^js\/(ui\/captcha|adapters\/server\/turnstile)\.js$/, ["captcha", "gate"]],
  [/^(captcha\.html$|js\/bridge\/|js\/adapters\/captcha-wait\.js$)/, ["captcha", "extension"]],   // Captcha-Brücke für die Erweiterung (origins.js: Dev-ID)
  [/^js\/app\/track\.js$/, ["server", "admin", "track"]],
  [/^js\/(content\/career|core\/career|ui\/screens\/career)/, ["career", "server", "ui"]],
  [/^js\/core\/economy\.js$/, ["career", "server", "chests", "offline", "menus", "cosmetics", "ui"]],
  [/^js\/(app\/cosmetics|content\/cosmetics|ui\/screens\/locker)|^js\/ui\/render\/(frames|shoes|schuh-spur|goalfx)/, ["cosmetics", "online", "ui"]],
  [/^js\/ui\/(motion|volume|stage-juggle)\.js$|^js\/ui\/render\/|^js\/app\/effects\.js$|^css\/style\.css$|^tools\/motion\//, ["motion"]],   // Weniger Bewegung, Blitze
  [/^js\/ui\/render\/parts\.js$/, ["cosmetics", "powerups", "ui"]],
  [/^js\/ui\/render\/balls/, ["balls", "ui"]],
  [/^js\/ui\/render\/(powerup-|render\.js$|art\.js$)|^js\/app\/(effects|loop|rbnet)\.js$|^js\/adapters\/audio\//, ["powerups"]],   // Power-ups: Darstellung und Ton
  [/^js\/((app|core|ui\/screens)\/modi|app\/(online|results|game|loop|modes|session)|ui\/(controls|hud|screens\/(setup|online|career)))\.js$|^js\/inhalte\/modi\//, ["modi"]],   // Spielmodi, Minispiele, Bosse, Freunde-Serie
  [/^js\/inhalte\/_erzeugt\//, []],   // erzeugt: zählt über die Inhalte selbst
  [/^js\/inhalte\/[a-z]+\/[^/]+\/(bild|ton|daten|texte)\.js$|^tools\/(labor|inhalte)/, ["inhalte", "ui"]],
  [/^js\/inhalte\/([a-z]+\/[^/]+\/mechanik|werkzeug)\.js$/, ["inhalte", "ui", "bot", "rollback"]],
  [/^js\/(inhalte\/zeichnen|ui\/render\/.*-werkzeug|ui\/render\/(figuren|inhalt-bilder|super-trails|layers)|content\/bestand)\.js$/, ["inhalte", "arenas", "balls", "cosmetics", "ui"]],
  [/^js\/inhalte\/.*\.test\.mjs$/, []],
  [/^js\/(content\/layouts|core\/sim\/obstacles)|^js\/ui\/render\/(arena|field)/, ["arenas", "ui"]],
  [/^js\/(ui|app|ports|content|adapters\/server)\/feedback\.js$|^js\/app\/(diagnostics|field-picture|loop)\.js$|^js\/ui\/(dom|nav|controls)\.js$|^js\/main\.js$|^workers\/|^tools\/dev-support\.mjs$/, ["feedback"]],   // „Schreib uns“
  [/^js\/(core\/chests|ui\/screens\/chests)/, ["chests", "server", "ui"]],
  [/^js\/(ui\/controls|adapters\/input)/, ["controls", "ui"]],
  [/^js\/(ui\/(emotes|controls|hud|dom)\.js$|app\/(emote-state|game|loop|effects)\.js$|adapters\/input\/|main\.js$)/, ["emotes"]],
  [/^js\/(ui\/(controls|hud|dom)\.js$|adapters\/input\/|app\/(game|loop)\.js$|main\.js$)/, ["pause"]],
  [/^js\/(app\/(results|modes|profile|game|loop)|core\/economy|ui\/(hud|screens\/(run|end)))\.js$/, ["runs", "first"]],   // Endlos, Cup, Challenge, Wertung
  [/^js\/(app\/(receipt|results|account|profile)|ui\/(volume|screens\/(end|pass|chests|select|locker|tasks|profile|settings)))\.js$/, ["rewards"]],   // Abrechnung, Pass, Wege zu Belohnungen
  [/^js\/(app\/(recorder|loop|effects)|core\/sim\/match)\.js$/, ["replay"]],
  [/^js\/(adapters\/audio\/|ui\/(volume|screens\/settings)\.js$|core\/(volume|economy)\.js$|main\.js$)/, ["audio"]],   // Ton: Mischpult und Regler
  [/^js\/(app|ui\/screens)\/move\.js$/, ["extension", "install"]],   // Spielstand in die Erweiterung holen
  [/^js\/(ui\/install\.js$|adapters\/platform\/|ports\/platform\.js$|main\.js$)/, ["install", "update"]],   // Plattform: Installieren, neue Version
  [/^(index\.html$|js\/main\.js$|js\/adapters\/platform\/|js\/ports\/platform\.js$)/, ["extension"]],   // Spiel als Erweiterungsseite: Meta-CSP, Captcha, Links, Updates
  [/^js\/(main\.js$|app\/|ports\/platform\.js$|adapters\/platform\/|ui\/screens\/(home|run|account)\.js$)|^supabase\//, ["consent"]],   // Datenhinweis: vor dem ersten Klick auf „Spielen“ geht nichts raus
  [/^sw\.js$/, ["update"]],
  [/^js\/ui\/screens\/(online|search)\.js$/, ["online", "matchmaking", "matchmaking2", "layout", "ui"]],
  [/^js\/content\/i18n/, ["i18n", ...UI]],
  [/^(css\/|index\.html$|js\/ui\/|js\/main\.js$|js\/app\/)/, UI],
  [/^js\/content\//, UI],
  [/^(sw\.js|manifest\.webmanifest)$/, ["offline", "ui"]],
  [/^(fonts|icons|audio|legal|vendor)\//, ["ui"]],
  [/^(support|workers)\/|^legal\/style\.css$|^tools\/gen-support\.mjs$|^js\/(adapters\/server\/post-json|content\/feedback)\.js$/, ["support"]],   // Support-Seite, eigene Seite
  [/^(og\.jpg|CNAME)$/, []],
  [/^extension\/|^tools\/(build-extension|extension-code|files)\.mjs$/, ["extension"]],   // Chrome-Erweiterung: Paket im echten Chromium
  [/^tools\/build-site\.mjs$/, []],   // Webseite bauen: Spieldateien unverändert
  [/^(de|en|landing)\/|^(robots\.txt|sitemap\.xml)$|^tools\/gen-(seo|landing-media)\.mjs$/, []],   // Infoseiten ohne Spiel: Unit-Test seo
];

/** Tests (Namen ohne .test.mjs) für geänderte Dateien; all = alle Testnamen. Liefert { tests, why } */
export function testsFor(files, all) {
  const set = new Set(), why = [];
  for (const f of files) {
    let hit = false, every = false; const mine = new Set();
    for (const [re, t] of RULES) {
      const m = re.exec(f); if (!m) continue;
      hit = true;
      if (t === "*") { every = true; break; }
      (typeof t === "function" ? t(m) : t).forEach(x => mine.add(x));
    }
    if (!hit || every) all.forEach(x => mine.add(x));
    mine.forEach(x => set.add(x));
    why.push(`${f} → ${!hit ? "alle (unbekannt)" : every ? "alle" : [...mine].join(", ") || "keine"}`);
  }
  return { tests: all.filter(x => set.has(x)), why };
}

/** Lohnt der zweite Lauf auf einem Kern (findet Zeitfehler im Netzcode)? Nur bei Netzcode und Spiellogik */
export const needsStress = files => files.some(f => /^js\/core\/(sim\/|bot\/|physics|rollback|rbpeer|rbgame)|^js\/content\/(dmath|config)\.js$|^js\/app\/(online|rbnet|netcode|session|loop)\.js$|^tests\/e2e\/(mockpeer|lib)/.test(f));

/** geänderte Dateien gegen ref (Commits seit dem gemeinsamen Stand) plus Arbeitsstand und neue Dateien */
export function changedFiles(cwd, ref = "origin/main") {
  const git = (...a) => execFileSync("git", a, { cwd, encoding: "utf8" }).split("\n").filter(Boolean);
  const base = git("merge-base", ref, "HEAD")[0];
  return [...new Set([...git("diff", "--name-only", "--no-renames", base), ...git("ls-files", "--others", "--exclude-standard")])].sort();
}
