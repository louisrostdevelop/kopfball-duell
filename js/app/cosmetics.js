// Ausrüstung: was der Spieler trägt (Schuhe, Torexplosion, Titel, Rahmen, 4 Emote-Plätze). Nur Aussehen, kein Einfluss aufs Spiel.
import { EMOTES } from "../content/config.js";
import { cosById, GOALFX_NONE, GOALFX_RANDOM } from "../content/cosmetics.js";
import { S, saveEquip } from "./profile.js";

const owns = id => !!id && S.cos.includes(id);

const SHUFFLE_MAX = 12;   // so viele Toranimationen reisen bei „Jedes Tor eine andere“ höchstens mit

// ---------- Toranimation: eine gemeinsame, dazu je Kopf eine eigene Wahl ----------
/** Alle eigenen Toranimationen */
export const myGoalfx = () => S.cos.filter(id => cosById(id)?.kind === "goalfx");
const canPick = id => id === GOALFX_NONE || (id === GOALFX_RANDOM ? myGoalfx().length > 0 : owns(id));
/** Eigene Wahl dieses Kopfes, null: es gilt die gemeinsame (auch wenn er sie nicht mehr besitzt) */
export const headGoalfx = head => { const id = S.equip.heads?.[head]?.goalfx; return canPick(id) ? id : null; };
/** Was in der Auswahl steht: die eigene Wahl des Kopfes, ohne Kopf die gemeinsame */
export const pickedGoalfx = head => (head ? headGoalfx(head) : goalfxOf(null));
/** Was bei diesem Kopf gilt: id, GOALFX_RANDOM oder null (normales Tor). head null: die gemeinsame Wahl */
export function goalfxOf(head) {
  const id = (head && headGoalfx(head)) || S.equip.goalfx;
  return id === GOALFX_NONE || !canPick(id) ? null : id;
}
/** Wahl setzen. head null: für alle Köpfe; id null: keine (für alle) bzw. wieder die gemeinsame (Kopf) */
export function setGoalfx(id, head = null) {
  if (id && !canPick(id)) return false;
  if (!head) S.equip.goalfx = id === GOALFX_NONE ? null : id;
  else if (id) S.equip.heads[head] = { goalfx: id };
  else delete S.equip.heads[head];
  saveEquip();
  return true;
}

/** Was mit diesem Kopf zum Anpfiff mitgeschickt wird (nur Besessenes). goalfxs: Reihenfolge bei „Jedes Tor eine andere“;
 *  Seiten, die sie nicht kennen, zeigen bei jedem Tor die erste (goalfx) */
export function myCos(head = S.char) {
  const e = S.equip, o = k => (owns(e[k]) ? e[k] : null), fx = goalfxOf(head), all = fx === GOALFX_RANDOM ? shuffle(myGoalfx()).slice(0, SHUFFLE_MAX) : null;
  return { shoes: o("shoes"), goalfx: all ? all[0] : fx, ...(all && { goalfxs: all }), title: o("title"), frame: o("frame"), emotes: emoteSlots() };
}
function shuffle(l) {
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
/** Toranimation fürs n-te Tor (ab 1) aus der mitgeschickten Kosmetik; null = normales Tor */
export function goalfxAt(cos, n) {
  const l = cos?.goalfxs, c = cosById(l?.length ? l[(n - 1) % l.length] : cos?.goalfx);
  return c?.kind === "goalfx" ? c : null;
}

/** Darf auf einem Emote-Platz liegen: ein Standard-Emote oder etwas Eigenes */
export const slotOk = e => EMOTES.includes(e) || owns(e);
/** Die 4 Emote-Plätze; leere mit den Standard-Emotes aufgefüllt, die noch auf keinem liegen */
export function emoteSlots() {
  const slots = (S.equip?.emotes || []).slice(0, 4);
  const free = EMOTES.filter(e => !slots.includes(e));
  return [0, 1, 2, 3].map(i => (slotOk(slots[i]) ? slots[i] : free.shift()));
}

/** Ausrüsten / ablegen. Emotes: in Platz slot, von einem anderen Platz tauschen beide; Toranimation: dort, wo sie für den gewählten Kopf gerade gilt */
export function equip(id, slot = 0) {
  const c = cosById(id); if (!c || !owns(id)) return false;
  if (c.kind === "emote" || c.kind === "emoji") {
    // Gemerkt werden alle vier, auch die Standard-Emotes: sonst rückten sie bei jeder Änderung auf andere Plätze
    const em = emoteSlots(), at = em.indexOf(id);
    if (at >= 0) em[at] = em[slot];
    em[slot] = at === slot ? null : id;
    S.equip.emotes = em; S.equip.emotes = emoteSlots();
  } else if (c.kind === "goalfx") return setGoalfx(goalfxOf(S.char) === id ? null : id, headGoalfx(S.char) ? S.char : null);
  else S.equip[c.kind] = S.equip[c.kind] === id ? null : id;
  saveEquip();
  return true;
}
export const isEquipped = id => { const c = cosById(id); if (!c) return false; return c.kind === "emote" || c.kind === "emoji" ? (S.equip.emotes || []).includes(id) : (c.kind === "goalfx" ? goalfxOf(S.char) : S.equip[c.kind]) === id; };

/** Gültiges Emote? Standard-Emote oder Emote/Emoji aus der Kosmetik */
export const validEmote = e => EMOTES.includes(e) || ["emote", "emoji"].includes(cosById(e)?.kind);

/** Kosmetik eines Gegners prüfen (nur bekannte IDs der passenden Art) */
export function cleanCos(o) {
  const ok = (id, k) => (id && cosById(id)?.kind === k ? id : null);
  if (!o || typeof o !== "object") return {};
  // unbekannte (neuer als diese Seite) bleiben als Lücke stehen: beide Seiten zeigen beim selben Tor dieselbe
  const goalfxs = Array.isArray(o.goalfxs) ? o.goalfxs.slice(0, SHUFFLE_MAX).map(id => ok(id, "goalfx")) : null;
  return { shoes: ok(o.shoes, "shoes"), goalfx: ok(o.goalfx, "goalfx"), ...(goalfxs?.length && { goalfxs }), title: ok(o.title, "title"), frame: ok(o.frame, "frame"), emotes: Array.isArray(o.emotes) ? o.emotes.filter(validEmote).slice(0, 4) : [] };
}
