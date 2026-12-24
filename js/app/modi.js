// Spielmodi, Minispiele, Bosse und Freunde-Serie im Ablauf: starten, Auftritt, Rekord, Serienstand (Regeln: core/modi.js)
import { CHARS } from "../content/config.js";
import { andersherum, bossVon, ergaenze, modiVon, modusById, modusSpiel, neueSerie, pruefeSerie, serieAus, serieRegel, serieSpiel, siege } from "../core/modi.js";
import { easeIn } from "../core/first.js";
import { beginMatch } from "./game.js";
import { cpuNames } from "./modes.js";
import { S, save } from "./profile.js";
import { settlePending } from "./results.js";
import { App } from "./state.js";
import { audio as A } from "./services.js";
import { matchStarted } from "./track.js";
import { t } from "../content/i18n.js";
import { reducedMotion } from "../ui/motion.js";

/** Regelsatz gegen den Computer; für Belohnung und Meldung ein gewöhnliches schnelles Spiel */
export function startRegelsatz(id) {
  const pool = CHARS.filter(c => c.id !== S.char), opp = pool[Math.floor(Math.random() * pool.length)].id;
  beginMatch({ mode: "cpu", ...modusSpiel(id), chars: [S.char, opp], diff: S.diff, bot: easeIn(S.level, S.diff, {}).bot, names: cpuNames(opp), labels: [t("hud.you"), null], ball: S.ball, auftritt: true });
}

// ---------- Minispiele ----------
export const rekord = id => (S.minis && S.minis[id]) || 0;
/** nochmal: gleich weiter, ohne Karte und mit kurzem Countdown */
export function startMini(id, nochmal = false) {
  settlePending();   // ein eben beendetes zählt noch für den Rekord
  beginMatch({ mode: "train", mini: id, ...modusSpiel(id, { rekord: rekord(id) }), chars: [S.char, CHARS.find(c => c.id !== S.char).id], names: [S.name || t("ui.you"), ""], labels: [null, null], ball: S.ball, auftritt: !nochmal, nochmal });
}
/** Abgepfiffen: Rekord auf diesem Gerät festhalten. Das erste Ergebnis wird still gemerkt; neu (gefeiert) ist erst, wer es überbietet. Bringt keine Münzen und geht nicht an den Server */
export function miniErgebnis() {
  const id = App.cfg.mini, punkte = Math.max(0, Math.floor(App.st.ix.arena.punkte)), alt = rekord(id), neu = alt > 0 && punkte > alt;
  if (punkte > alt) { S.minis = { ...S.minis, [id]: punkte }; save(); }
  A.sfx(neu ? "win" : "whistle1");
  return { id, punkte, alt, neu };
}

// ---------- Bosse ----------
/** Karriere-Spiel als Boss-Spiel: Kopf und Stärke bleiben, wie sie der Server für diese Stufe kennt */
export function bossSpiel(stufe) { const b = bossVon(stufe); return b ? { ...modusSpiel(b.id), auftritt: true } : null; }

// ---------- Auftritt vor dem Anpfiff ----------
const KARTE_S = 2.2;
/** Offline steht das Spiel, bis der Auftritt vorbei ist oder jemand tippt */
export function beginneAuftritt(cfg) {
  const m = cfg.auftritt && modusById(cfg.arena);
  App.auftritt = m ? { t: 0, dauer: reducedMotion() ? KARTE_S : m.auftritt || KARTE_S } : null;
  if (m) A.sfx(`obs-${m.id}-auftritt`);
  return !!m;
}
/** Je Bild; true, solange der Auftritt läuft */
export function auftrittLaeuft(dt) {
  const a = App.auftritt; if (!a) return false;
  a.t += dt;
  if (a.t < a.dauer) return true;
  beendeAuftritt(); return false;
}
/** Anpfiff. Dauer (Buchung) und Statistik zählen ab hier: Wer schon auf der Karte geht, hat kein Spiel begonnen */
export function beendeAuftritt() {
  if (!App.auftritt) return;
  App.auftritt = null; App.t0 = Date.now(); matchStarted(App.mode); A.sfx("count");
}

// ---------- Freunde: Regelsatz und Serie in der Lobby ----------
/** Bühne der Serie, falls es sie in dieser Fassung gibt */
export const serienBuehne = () => modiVon("serie")[0] || null;
/** Was diese Seite kennt; geht im „hello“ mit, damit der Gastgeber nichts anpfeift, was beim Gast fehlt */
export const meineModi = () => [...modiVon("regeln"), ...modiVon("serie")].map(m => m.id);
export const sauberModi = v => (Array.isArray(v) ? v.filter(x => typeof x === "string" && x.length <= 24).slice(0, 60) : []);
/** Kennt der Gast den Modus? Ohne Gast (oder als Gast): noch offen, also ja */
export const gastKennt = id => !App.opp || !App.opp.modi || App.opp.modi.includes(id);

/** Was von der Lobby-Einstellung c gespielt wird: { modus, serie }; fehlt: der Gast kennt etwas davon nicht, es fällt weg */
export function lobbyWahl(c) {
  const buehne = serienBuehne(), modus = meineModi().includes(c.modus) && modusById(c.modus).typ === "regeln" ? c.modus : "", serie = !!(c.serie && buehne);
  const wahl = { modus: modus && gastKennt(modus) ? modus : "", serie: serie && gastKennt(buehne.id) };
  return { ...wahl, fehlt: wahl.modus !== modus || wahl.serie !== serie };
}
/** Anpfiff mit Freunden: Bühne, Regeln und Länge aus der Lobby-Einstellung; serie: Kennung der Serie, zu der das Spiel gehört */
export function lobbySpiel(c, key) {
  const { modus, serie } = lobbyWahl(c), teil = {};
  if (serie) {
    merkeSerie({ ich: 0, offen: key, stand: App.serie && !serieAus(App.serie.stand) ? App.serie.stand : neueSerie(key) });
    teil.serie = App.serie.stand.id;
  }
  const mehr = serie ? { serie: serieRegel(App.serie.stand) } : {};
  if (modus) return { ...modusSpiel(modus, mehr), ...teil };
  return serie ? { ...modusSpiel(serienBuehne().id, { ...c.rules, ...mehr, obs: "off" }), ...teil } : null;
}

// Serien gehören zu zweien, nicht zum Raum: Jede hat eine Kennung, die nur diese beiden kennen, und beide merken sich den Stand
// auf ihrem Gerät (S.serien, neueste vorn). Kommt der Gast in einen Raum, nennt er seine; kennt der Gastgeber eine davon, geht
// sie weiter, egal wie der Raum heißt und wer ihn geöffnet hat. App.serie und S.serien: { ich: eigene Seite (0 Gastgeber),
// offen: Schlüssel des angepfiffenen, noch nicht gewerteten Spiels (nur Gastgeber), stand }
const SERIEN = 8;
const gemerkt = () => (Array.isArray(S.serien) ? S.serien : []).filter(e => e && pruefeSerie(e.stand));
const alsSeite = (e, ich) => (e.ich === ich ? e.stand : andersherum(e.stand));
function merkeSerie(e) {
  const weg = [e.stand.id, App.serie && App.serie.stand.id];
  App.serie = e; S.serien = [e, ...gemerkt().filter(x => !weg.includes(x.stand.id))].slice(0, SERIEN); save();
}
/** Gast: die eigenen Serien fürs „hello“ */
export const meineSerien = () => gemerkt().map(e => alsSeite(e, 1));
/** Gastgeber: Gast ist da; liste sind seine Serien. Ohne gemeinsame beginnt mit dem Anpfiff eine neue */
export function serieMitGast(liste) {
  App.serie = null;
  for (const v of Array.isArray(liste) ? liste.slice(0, SERIEN) : []) {
    const fremd = pruefeSerie(v), e = fremd && gemerkt().find(x => x.stand.id === fremd.id);
    if (e) { merkeSerie({ ich: 0, offen: e.offen, stand: ergaenze(alsSeite(e, 0), fremd, e.offen) }); return; }
  }
}
/** Gast: der Stand des Gastgebers gilt */
export function serieVomGastgeber(v) {
  const stand = pruefeSerie(v);
  if (stand) merkeSerie({ ich: 1, offen: "", stand }); else App.serie = null;
}
/** Gastgeber nach einem Neustart mitten im Spiel */
export function holeSerie(id) { const e = gemerkt().find(x => x.stand.id === id); App.serie = e ? { ...e, ich: 0, stand: alsSeite(e, 0) } : null; }
/** Spiel bewusst beendet: Es zählt nicht mehr, auch wenn der Gast es später meldet */
export function serieAbbruch() { if (App.serie && App.serie.offen) merkeSerie({ ...App.serie, offen: "" }); }
/** Hat das eben gewertete Spiel die Serie entschieden? Siege [Gastgeber, Gast], sonst null */
export function serienEnde() {
  const s = App.cfg?.serie && App.serie?.stand;
  return s && s.id === App.cfg.serie && serieAus(s) ? siege(s) : null;
}
/** Gewertetes Freunde-Spiel eintragen; zaehlt: Es steht jetzt in der Serie (Gleichstand nie). null: gehört zu keiner */
export function serieWerten(key) {
  if (!App.cfg.serie || !App.serie || App.serie.stand.id !== App.cfg.serie) return null;
  const stand = serieSpiel(App.serie.stand, key, App.st.s, App.st.p.map(p => p.ch));
  merkeSerie({ ...App.serie, offen: "", stand });
  return { stand, zaehlt: !!stand.spiele.length && stand.spiele.at(-1).key === key };
}
