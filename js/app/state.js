// Laufzeitzustand der App (Modus, aktuelles Spiel, Online-Puffer) und Abfragen darauf

import { TESTFASSUNG } from "../content/bestand.js";

// Online-Protokoll: beide Seiten müssen gleich sein; erhöhen bei jeder Änderung an Physik, Zustand oder Nachrichten.
// Die Testfassung kennt Inhalte, die anderen fehlen: sie spielt nur mit ihresgleichen
export const VERSION = 18 + (TESTFASSUNG ? 1000 : 0);

export const App = {
  mode: "demo", st: null, cfg: null, acc: 0, paused: false, endShown: false,
  names: ["", ""], labels: [null, null], ball: "klassik", goT: -1,
  rec: [], replay: null, maxDef: 0, screen: "home", stack: [],
  run: null, local2: null, series: {}, lastCfg: null, jug: { i: -1, n: 0 },
  opp: null, pingT: 0, rtt: 0, pings: [], pingUi: 0, netCfg: null, mid: 0, lastRx: 0, lagWarn: false, netLost: null, netWait: null, netBye: false, oppMenu: false, dropTried: false, roomCode: "", joinH: null, netTok: "", guestCfg: null,
  career: null,   // laufendes Karriere-Spiel: { li, gi }
  modeTab: "",   // zuletzt offener Reiter der Modus-Wahl ("on" / "off")
  dailyLater: null, linkLater: null,   // wartet, bis man im Menü ist: Tagesbelohnung, Freundes-Link (home.js laterAtHome)
  afterMatch: null,   // Meldungen vom Endbildschirm (Level, Arena frei …), die erst im Menü kommen (screens/end.js)   // Tagesbelohnung nachholen, sobald man wieder auf der Startseite ist (main.js, home.js)
  rb: null, testPatch: null, matchKey: "", endedKey: "", leaving: null, endPend: null,   // Rollback-Sitzung (app/rbnet.js), Test-Startzustand
  mm: null,   // Gegnersuche: { mode, state, match, role, opp, started, kicked, ask, ownSaves, show } (app/matchmaking.js)
  mmVoid: null, mmBye: null,   // Gegnersuche: Spiel ungültig machen, Grund der Gegenseite (matchmaking.js)
  over: null,   // Stand eines Spiels, das ohne Abpfiff zu Ende ging, weil der Gegner weg ist (results.js oppLeft, netEnded)
  auftritt: null,   // Karte oder Boss-Auftritt vor dem Anpfiff: { t, dauer } (app/modi.js)
  serie: null,   // Freunde-Serie „Bis 5 Siege“ mit diesem Gegenüber: { ich, offen, stand } (app/modi.js)
  pick: null,   // Gast: in der Kopf-Auswahl angetippt, noch nicht übernommen; gilt schon für den Anpfiff (screens/online.js)
  mark: false,   // Spielbeginn online: eigene Figur groß markiert (loop.js)
  fixLog: null, rbSaves: null,   // Korrekturen je Spiel (rbnet.js), gesicherte Stände mit Takt (online.js keepSave)
};

/** Modi gegen den Computer, alle Modi mit laufendem Spiel */
export const CPU_MODES = ["cpu", "cup", "career", "endless", "daily", "train", "warm"];   // warm: Aufwärmen in der Gegnersuche (warmup.js)
export const PLAY_MODES = [...CPU_MODES, "local", "host", "guest"];

/** Bildschirme, hinter denen das Feld scharf zu sehen bleibt (ebenso css/style.css, #cv) */
export const ON_PITCH = ["pause", "end", "mini"];
export const inGame = () => PLAY_MODES.includes(App.mode) && App.screen === null;

export const vsCpu = () => CPU_MODES.includes(App.mode);

export function myIdx() { return App.mode === "guest" ? 1 : App.mode === "local" || App.mode === "demo" ? -1 : 0; }

export function isHuman(i) { if (App.mode === "local") return true; if (App.mode === "demo") return false; return i === myIdx(); }
