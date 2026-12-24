// Bühne des Labors: das echte Spiel (Physik und Zeichnung) ohne Menüs, von außen gesteuert über window.labor.
// labor.js zeigt sie in einem Rahmen beliebiger Größe, tools/labor.mjs und tests/e2e/inhalte.test.mjs fahren sie ab.
import { COL, G, GOAL_W, SUPERS, W, charById } from "/js/content/config.js";
import { cosById } from "/js/content/cosmetics.js";
import { jeder } from "/js/content/bestand.js";
import { setLang } from "/js/content/i18n.js";
import { modusById } from "/js/core/modi.js";
import { superMech } from "/js/core/sim/supers.js";
import { emote, fireSuper, newMatch, tick } from "/js/core/physics.js";
import { bild } from "/js/ui/render/inhalt-bilder.js";
import { drawFrame } from "/js/ui/render/frames.js";
import { avatarCanvas, drawBall, emoteCanvas, drawHead, drawShoe, drawWornShoe, shoeCanvas } from "/js/ui/render/art.js";
import { arenaThumb, buehnenBild, fx, initRender, render, resize, setBand, setMatchCos, setQuality, viewInfo } from "/js/ui/render/render.js";
import { reducedMotion } from "/js/ui/motion.js";
import { layerPixels } from "/js/ui/render/layers.js";

const TEAM = [COL.p1, COL.p2], NIX = [{}, {}], cv = document.getElementById("cv");
const cosId = (art, id) => { const kind = { schuhe: "shoes", tore: "goalfx", emotes: "emote", emojis: "emoji", rahmen: "frame" }[art], d = jeder(art).find(x => x.id === id); return d ? `${kind}:${d.nr ?? d.id}` : null; };
const B = { st: null, t: 0, w: {}, tasten: {}, an: false, letzte: [] };

/** Neue Szene. w: { arena, layout ("off", 0..2), koepfe: [links, rechts], ball, schuhe, tor, emote, hoch, bots } */
function offen(w = {}) {
  B.w = { arena: "stadion", layout: "off", koepfe: ["kalle", "nala"], ball: "klassik", schuhe: null, tor: null, emote: null, hoch: true, bots: null, ...w };
  window.labSaat?.(7); fx.clear(); B.t = 0; B.letzte = []; window.labUhr = 1e6;
  const s = B.w.schuhe && cosId("schuhe", B.w.schuhe); setMatchCos([{ shoes: s }, { shoes: s }]);
  const m = modusById(B.w.arena);
  B.st = newMatch({ chars: B.w.koepfe, arena: B.w.arena, dur: 90, pus: false, seed: 7, golden: false, rules: { obs: B.w.layout, ...m?.regeln, ...B.w.regeln }, train: m?.typ === "mini", bots: B.w.bots });
  Object.assign(B.st, { ph: "play", pt: 0 }); setQuality(B.w.hoch ? "high" : "low"); resize();
  // Kamera, Jubel und Effekte der vorigen Szene ausklingen lassen
  for (let i = 0; i < 4; i++) render(B.st, 0, { dt: 2.5, noHud: true, still: true });
  fx.clear(); zeichne(0);
}
/** Szenen, die ein Modus selbst mitbringt */
const szenenVon = id => bild("modi", id)({}).szenen || [];
/** Ereignisse der Physik, soweit man sie sieht (Ton und Texte macht im Spiel js/app/effects.js) */
function ereignis(e) {
  B.letzte.push(e.t + (e.k ? ":" + e.k : "")); if (B.letzte.length > 200) B.letzte.shift();
  if (e.t === "super") { fx.burst("super", e.x, e.y, { col: SUPERS[e.k].col }); fx.shake(18); fx.super({ i: e.i, k: e.k, x: e.x, y: e.y }); }
  if (e.t === "zap" || e.t === "quake") fx.burst(e.t, e.x, e.y);
  if (e.t === "goal") tor(e.i, e);
  if (e.t === "modus") fx.buehne(e, B.st);
  if (e.t === "obs") { fx.burst("head", e.x, e.y); const own = B.st.obs.filter(o => o.t === e.k || (e.k === "stone" && o.t === "pend")); if (own.length) own.reduce((m, o) => (Math.abs(o.x - e.x) < Math.abs(m.x - e.x) ? o : m)).hitT = B.t; }
}
/** Szene mit w.auftritt: der Auftritt läuft, das Spiel steht so lange (wie js/app/loop.js) */
const imAuftritt = () => !!B.w.auftritt && B.t < (modusById(B.w.arena)?.auftritt || 0);
/** mehr: weitere Angaben für render, z. B. { warm } oder { replay, replayFrac } */
function zeichne(dt = 1 / 60, mehr = {}) { window.labUhr = 1e6 + B.t * 1000; render(B.st, B.t, { dt: dt || 1 / 60, names: B.w.namen || ["Du", "Gegner"], labels: [], ballSkin: B.w.ball, replay: null, noHud: !!B.w.ohneHud, auftritt: imAuftritt() ? B.t : undefined, ...mehr }); }
/** Platz am Handy in px: Knöpfe unter dem Feld und sicherer Bereich oben; gilt ab der nächsten Szene */
function rand(knoepfe = 0, oben = 0) { document.documentElement.style.setProperty("--st", oben + "px"); setBand(knoepfe); }
/** n Takte zu 1/60 s rechnen, zeichnen jeden m-ten; vor(k) läuft vor jedem Takt */
function lauf(n, m = 1, vor = null) {
  for (let k = 1; k <= n; k++) { vor?.(k); if (B.halten) { B.st.ph = "play"; B.st.pt = 0; } if (!imAuftritt()) tick(B.st, B.an ? [B.tasten, NIX[1]] : NIX); B.st.ev.splice(0).forEach(ereignis); B.t += 1 / 60; if (k % m === 0) zeichne(m / 60); }
}
/** Super des Kopfs auf Seite i; block: der Gegner steht im Weg */
function superlos(i = 0, block = false) {
  const st = B.st, p = st.p[i], q = st.p[1 - i];
  p.x = i ? W - 560 : 560; q.x = block ? p.x + p.dir * 520 : i ? 130 : W - 130; if (!block) q.y -= 260;
  Object.assign(st.b, { x: p.x + p.dir * 88, y: 548, vx: 0, vy: 0, fx: "" }); fireSuper(st, p, charById(p.ch).super);
}
/** Tor für Seite i mit der gewählten Torexplosion; meister: die des Kopfs */
function tor(i = 0, e = null, meister = false) {
  const st = B.st, d = i ? 1 : -1, x = i ? GOAL_W / 2 : W - GOAL_W / 2, y = e ? Math.min(e.y, G - 60) : 520;
  if (!e) { Object.assign(st, { ph: "goal", pt: 3.7, slow: 0.9, s: i ? [0, 1] : [1, 0] }); Object.assign(st.p[i], { x: x + d * 460 }); Object.assign(st.p[1 - i], { x: x + d * 700 }); Object.assign(st.b, { x, y, vx: -d * 80, vy: 0 }); }
  Object.assign(st.p[i], { mood: "happy", moodT: 3 }); Object.assign(st.p[1 - i], { mood: "sad", moodT: 3 });
  const id = meister ? "goalfx:m-" + st.p[i].ch : B.w.tor && cosId("tore", B.w.tor);
  if (id) fx.burst("goal", x, y, { col: TEAM[i], fx: id, i, p: st.p });
  fx.net(1 - i, y, 2.2); fx.shake(26); fx.cheer(i); fx.goal({ i, x, y, text: "TOR!", sub: "", ch: st.p[i].ch, mood: "happy", fx: !!id });
}
const jubeln = (i = 0) => emote(B.st, i, cosId(B.w.emote && jeder("emojis").some(d => d.id === B.w.emote) ? "emojis" : "emotes", B.w.emote || "67"));
/** Stellung setzen: a, b (Spieler) und ball mit einzelnen Feldern */
function stelle({ a, b, ball }) { if (a) Object.assign(B.st.p[0], a); if (b) Object.assign(B.st.p[1], b); if (ball) Object.assign(B.st.b, ball); }

// ---------- Szenen je Art: für Kontaktbogen, Einzelbilder, Film und die Browser-Prüfung ----------
// Szene: { name, w (wie bei offen), los(), bild: Takt des Fotos, takte: Länge im Film }
const flug = (id, i, block) => ({ name: `super-${i ? "rechts" : "links"}${block ? "-abwehr" : ""}`, w: { koepfe: i ? ["kalle", id] : [id, "kalle"] }, los: () => superlos(i, block), bild: block ? 40 : 26, takte: 130 });
const rahmenBlatt = f => {   // Rahmen sieht man nur in den Menüs: große Avatare statt des Spiels
  const c = cv.getContext("2d"), { cw, ch } = viewInfo(), k = cv.width / cw; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#16265a"; c.fillRect(0, 0, cw, ch);
  [["kalle", 0.5, 0.62], ["oma", 0.17, 0.36], ["moai", 0.83, 0.36]].forEach(([h, x, q]) => { const r = ch * q * 0.36, X = cw * x, Y = ch * 0.54; drawFrame(c, f, X, Y, r, B.t, "back"); drawHead(c, h, X, Y, r / 1.13, { t: B.t }); drawFrame(c, f, X, Y, r, B.t, "front"); });
};
const grund = () => { const c = cv.getContext("2d"), { cw, ch } = viewInfo(), k = cv.width / cw; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#2f8f4e"; c.fillRect(0, 0, cw, ch); return { c, cw, ch }; };
/** Schuh und Ball groß, sonst sieht man ihre Zeichnung kaum */
const schuhGross = id => { const { c, cw, ch } = grund(), s = cosId("schuhe", id); [[0.27, 1, 0], [0.72, -1, 0.5]].forEach(([x, dir, rot]) => drawWornShoe(c, s, cw * x, ch * 0.5, ch * 0.16, dir, COL.p1, rot, B.t)); drawShoe(c, cw * 0.5, ch * 0.85, ch * 0.05, 1, COL.p2, 0); };
const ballGross = id => { const { c, cw, ch } = grund(), a = B.t * 2; drawBall(c, id, cw * 0.32, ch * 0.5, ch * 0.3, a, 1, null, { t: B.t, vx: 0, vy: 0, hit: 9 }); drawBall(c, id, cw * 0.68, ch * 0.5, ch * 0.12, a, 1, null, { t: B.t, vx: 0, vy: 0, hit: 9 }); drawBall(c, id, cw * 0.84, ch * 0.5, 24, a, 1, null, { t: B.t, vx: 0, vy: 0, hit: 9 }); };
/** Karte einer Serie (karte in bild.js) statt des Spiels */
const karteZeigen = (id, o) => { const c = cv.getContext("2d"), { cw, ch } = viewInfo(), k = cv.width / cw; c.setTransform(k, 0, 0, k, 0, 0); buehnenBild(id).karte(c, cw, ch, { t: B.t, calm: reducedMotion(), ...o }); };
const SZENEN = {
  arenen: id => [
    { name: "frei", w: { arena: id, layout: "off" }, bild: 150, takte: 240 },
    ...[0, 1, 2].map(l => ({ name: "layout" + (l + 1), w: { arena: id, layout: l, koepfe: ["tank", "bolt"], bots: [2, 2] }, bild: 200, takte: 300 })),
    ...[0, 1].map(i => ({ name: "tor-" + (i ? "rechts" : "links"), w: { arena: id, layout: i }, los: () => tor(i), bild: 60, takte: 150 })),
  ],
  // eigene Szenen eines Modus: szenen in bild.js [{ name, w, stelle(st, W), bild, takte }]
  modi: id => [
    { name: "spiel", w: { arena: id, koepfe: ["tank", "bolt"], bots: modusById(id).typ === "mini" ? null : [2, 2] }, bild: 300, takte: 600 },
    ...szenenVon(id).map(s => ({ takte: 240, ...s, w: { arena: id, ...s.w }, los: () => s.stelle?.(B.st, W), ...(s.karte && { statt: () => karteZeigen(id, s.karte) }) })),
    ...(modusById(id).ohneTore ? [] : [0, 1]).map(i => ({ name: "tor-" + (i ? "rechts" : "links"), w: { arena: id }, los: () => tor(i), bild: 60, takte: 150 })),
  ],
  koepfe: id => [
    { name: "stand", w: { koepfe: [id, id] }, los: () => { stelle({ a: { x: W * 0.38 }, b: { x: W * 0.62 }, ball: { x: W / 2, y: 300, vy: -300 } }); B.st.p[0].mood = "happy"; B.st.p[0].moodT = 9; }, bild: 20, takte: 90 },
    flug(id, 0, false), flug(id, 1, false), flug(id, 0, true),
    ...(superMech(jeder("koepfe").find(d => d.id === id).super || id).wirkung ? [{ name: "wirkung", w: { koepfe: ["kalle", "nala"] }, los: () => { const k = charById(id).super; B.st.p.forEach((p, i) => { p.x = W * (0.4 + 0.2 * i); p.wk = { k, t: superMech(k).wirkung.dauer }; }); }, bild: 20, takte: 80 }] : []),
    { name: "meister-tor", w: { koepfe: [id, "kalle"] }, los: () => tor(0, null, true), bild: 50, takte: 150 },
  ],
  tore: id => [0, 1].map(i => ({ name: "tor-" + (i ? "rechts" : "links"), w: { tor: id }, los: () => tor(i), bild: i ? 66 : Math.round((bild("tore", id).still ?? 0.73) * 60), takte: 150 })),
  schuhe: id => [{ name: "gross", w: {}, bild: 30, takte: 120, statt: () => schuhGross(id) }, { name: "spiel", w: { schuhe: id, bots: [2, 2] }, los: () => stelle({ a: { x: W * 0.4 }, b: { x: W * 0.6 } }), bild: 40, takte: 240 }],
  baelle: id => [{ name: "gross", w: {}, bild: 30, takte: 120, statt: () => ballGross(id) }, { name: "flug", w: { ball: id }, los: () => stelle({ ball: { x: W * 0.35, y: 520, vx: 1100, vy: -900 } }), bild: 26, takte: 200 }, { name: "nah", w: { ball: id, bots: [2, 2] }, bild: 60, takte: 200 }],
  rahmen: id => [{ name: "menue", w: {}, bild: 60, takte: 240, statt: () => rahmenBlatt(cosById("frame:" + id)) }],
  emotes: id => [0, 1].map(i => ({ name: "seite" + i, w: { emote: id }, los: () => { stelle({ a: { x: W * 0.4 }, b: { x: W * 0.6 } }); jubeln(i); }, bild: 40, takte: 140 })),
  emojis: id => [{ name: "blase", w: { emote: id }, los: () => { stelle({ a: { x: W * 0.4 } }); jubeln(0); }, bild: 30, takte: 120 }],
  toene: () => [],
};
/** Szenen eines Inhalts, dazu die eigenen aus daten.js: labor: [{ name, nach (Sekunden), layout }] */
const szenen = (art, id) => [...SZENEN[art](id), ...(jeder(art).find(d => d.id === id)?.labor || []).map(l => ({
  name: l.name, bild: 24, takte: 150, w: { ...(art === "arenen" ? { arena: id, layout: l.layout ?? 0 } : art === "koepfe" ? { koepfe: [id, id] } : {}) },
  los: () => { for (let k = 0; k < l.nach * 60; k++) { Object.assign(B.st.b, { x: W / 2, y: 300, vx: 0, vy: 0 }); tick(B.st, NIX); B.st.ev.splice(0); B.t += 1 / 60; } } }))];
/** Szene öffnen (hoch, ... überschreibt w) und starten */
function beginne(s, mehr = {}) { offen({ ...s.w, ...mehr }); s.los?.(); }
/** n Takte weiter; mit statt zeichnet die Szene selbst */
function weiter(s, n = 1, m = 1) { if (!s.statt) { lauf(n, m); return; } for (let k = 0; k < n; k++) B.t += 1 / 60; s.statt(); }
/** Stehendes Bild wie in Karten und Listen: ohne Zeit */
function standbild(art, id) {
  if (art === "schuhe") shoeCanvas(id, 60);
  if (art === "koepfe") avatarCanvas(id, 60);
  if (art === "emotes") emoteCanvas(cosById(cosId(art, id)), 60, "kalle");
  if (art === "rahmen") { const c = document.createElement("canvas").getContext("2d"); for (const e of ["back", "front"]) drawFrame(c, cosById("frame:" + id), 60, 60, 30, undefined, e); }
}
/** Bis zum Foto der Szene laufen */
function foto(s, mehr) { beginne(s, mehr); weiter(s, s.bild, 2); }

initRender(cv); setLang(new URLSearchParams(location.search).get("lang") || "de"); addEventListener("resize", resize);
await Promise.all(["20px 'Lilita One'", "800 20px Nunito", "900 20px Nunito"].map(f => document.fonts.load(f)));
window.labor = { B, offen, zeichne, rand, arenaThumb, lauf, super: superlos, tor, emote: jubeln, stelle, jeder, szenen, beginne, weiter, foto, standbild, viewInfo, layerPixels, cv };
offen();
