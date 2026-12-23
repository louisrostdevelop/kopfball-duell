// Spielmodi, Minispiele, Bosse und Freunde-Serie im Ablauf: starten, Auftritt, Rekord, Serienstand (Regeln: core/modi.js)
import { CHARS } from "../content/config.js";
import { bossVon, gleicheAb, modiVon, modusById, modusSpiel, neueSerie, pruefeSerie, serieAus, serieRegel, serieSpiel } from "../core/modi.js";
import { beginMatch } from "./game.js";
import { cpuNames } from "./modes.js";
import { S, save } from "./profile.js";
import { App } from "./state.js";
import { audio as A } from "./services.js";
import { t } from "../content/i18n.js";

/** Regelsatz gegen den Computer; für Belohnung und Meldung ein gewöhnliches schnelles Spiel */
export function startRegelsatz(id) {
  const pool = CHARS.filter(c => c.id !== S.char), opp = pool[Math.floor(Math.random() * pool.length)].id;
  beginMatch({ mode: "cpu", ...modusSpiel(id), chars: [S.char, opp], diff: S.diff, names: cpuNames(opp), labels: [t("hud.you"), null], ball: S.ball, auftritt: true });
}

// ---------- Minispiele ----------
export const rekord = id => (S.minis && S.minis[id]) || 0;
export function startMini(id) {
  beginMatch({ mode: "train", mini: id, ...modusSpiel(id, { rekord: rekord(id) }), chars: [S.char, CHARS.find(c => c.id !== S.char).id], names: [S.name || t("ui.you"), ""], labels: [null, null], ball: S.ball, auftritt: true });
}
/** Abgepfiffen: Rekord auf diesem Gerät festhalten. Bringt keine Münzen und geht nicht an den Server */
export function miniErgebnis() {
  const id = App.cfg.mini, punkte = Math.max(0, Math.floor(App.st.ix.arena.punkte)), alt = rekord(id), neu = punkte > alt;
  if (neu) { S.minis = { ...S.minis, [id]: punkte }; save(); }
  A.sfx(neu ? "win" : "whistle1");
  return { id, punkte, rekord: Math.max(alt, punkte), neu };
}

// ---------- Bosse ----------
/** Karriere-Spiel als Boss-Spiel: Kopf und Stärke bleiben, wie sie der Server für diese Stufe kennt */
export function bossSpiel(stufe) { const b = bossVon(stufe); return b ? { ...modusSpiel(b.id), auftritt: true } : null; }

// ---------- Auftritt vor dem Anpfiff ----------
const KARTE_S = 2.2;
/** Offline steht das Spiel, bis der Auftritt vorbei ist oder jemand tippt */
export function beginneAuftritt(cfg) {
  const m = cfg.auftritt && modusById(cfg.arena);
  App.auftritt = m ? { t: 0, dauer: m.auftritt || KARTE_S } : null;
  return !!m;
}
/** Je Bild; true, solange der Auftritt läuft */
export function auftrittLaeuft(dt) {
  const a = App.auftritt; if (!a) return false;
  a.t += dt;
  if (a.t < a.dauer) return true;
  beendeAuftritt(); return false;
}
export function beendeAuftritt() { if (App.auftritt) { App.auftritt = null; A.sfx("count"); } }

// ---------- Freunde: Regelsatz und Serie in der Lobby ----------
/** Bühne der Serie, falls es sie in dieser Fassung gibt */
export const serienBuehne = () => modiVon("serie")[0] || null;
/** Was diese Seite kennt; geht im „hello“ mit, damit der Gastgeber nichts anpfeift, was beim Gast fehlt */
export const meineModi = () => [...modiVon("regeln"), ...modiVon("serie")].map(m => m.id);
export const sauberModi = v => (Array.isArray(v) ? v.filter(x => typeof x === "string" && x.length <= 24).slice(0, 60) : []);
/** Kennt der Gast den Modus? Ohne Gast: noch offen, also ja */
export const gastKennt = id => !App.opp || (App.opp.modi || []).includes(id);

/** Anpfiff mit Freunden: Bühne, Regeln und Länge aus der Lobby-Einstellung; was der Gast nicht kennt, fällt weg */
export function lobbySpiel(c, key) {
  const buehne = serienBuehne(), serie = !!(c.serie && buehne && gastKennt(buehne.id)), modus = c.modus && modusById(c.modus) && gastKennt(c.modus) ? c.modus : null;
  if (serie && (!App.serie || serieAus(App.serie))) merkeSerie(neueSerie(key));
  const mehr = serie ? { serie: serieRegel(App.serie) } : {};
  if (modus) return { ...modusSpiel(modus, mehr), serie };
  return serie ? { ...modusSpiel(buehne.id, { ...c.rules, ...mehr, obs: "off" }), serie } : null;
}
function merkeSerie(s) { App.serie = s; S.serie = s && { code: App.roomCode, stand: s }; save(); }
/** Raum geöffnet oder betreten: gemerkten Stand dieses Raums holen */
export function holeSerie(code) { App.serie = S.serie && S.serie.code === code ? pruefeSerie(S.serie.stand) : null; }
/** Stand der Gegenseite übernehmen (host: ist sie der Gastgeber?) */
export function fremdeSerie(v, host) {
  const s = pruefeSerie(v); if (!s) return;
  const neu = host ? gleicheAb(App.serie, s) : App.serie && gleicheAb(s, App.serie);
  if (neu && neu !== App.serie) merkeSerie(neu);
}
/** Gewertetes Freunde-Spiel eintragen; liefert die Serie, wenn das Spiel zu ihr gehörte */
export function serieWerten(key) {
  if (!App.cfg.serie || !App.serie) return null;
  merkeSerie(serieSpiel(App.serie, key, App.st.s, App.st.p.map(p => p.ch)));
  return App.serie;
}
