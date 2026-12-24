// Spielereignisse in Effekte, Sound und Vibration übersetzen
import { CELEB, clamp, COL, G, GOAL_W, KOEPFE, POWERUPS, SUPERS, W } from "../content/config.js";
import { emote } from "../core/physics.js";
import { goalfxAt } from "./cosmetics.js";
import { cosById } from "../content/cosmetics.js";
import { fx, isMuted, viewInfo } from "../ui/render/render.js";
import { emoteTip } from "../ui/emotes.js";
import { simT } from "./loop.js";
import { replayOf } from "./recorder.js";
import { App, isHuman, myIdx, vsCpu } from "./state.js";
import { audio as A, input as I } from "./services.js";
import { has, t } from "../content/i18n.js";
import { BAUTEILE } from "../content/layouts.js";
import { hushWarm, warmHints } from "../ui/warmhud.js";
import { coachOn } from "./first.js";

/** Eigener Klang zur Wirkung beim Einsammeln (dazu der Akkord der Familie) */
const PU_SND = { boot: "puBoing", head: "puBoing", goal: "puBoing", mini: "puPuff", float: "puFloat", wind: "puWind", time: "puTime" };

/** Ball oder Kopf trifft die Mechanik der Arena: Hindernis, das aufleuchtet, Klang, Lautstärke, Partikel, ab welchem Tempo es wackelt */
const HIT = { jelly: ["jelly", "bumper", 0.5, "head"], stone: ["pend", "wallhit", undefined, "post", 500], tramp: ["tramp", "bumper", 0.45, "head"], wheel: ["wheel", "pop", 0.6, "head"], toss: ["wheel", "swing", undefined, "head"] };

/** Arenen mit eigener Umgebung: so viele Sekunden zwischen zwei Klängen „amb-<arena>“ (synth.js) */
const AMBIENT = { dach: 6, jahrmarkt: 8 };
let ambientAt = 0, caughtAt = 0;
let tipFor = 0;   // Spiel (App.t0), in dem nach dem nächsten Anstoß der Emote-Hinweis kommt
/** Leise Umgebung der Arena, solange der Ball rollt (loop.js, je Bild) */
export function ambient(st) {
  if (!AMBIENT[st.arena] || st.ph !== "play" || simT < ambientAt) return;
  ambientAt = simT + AMBIENT[st.arena]; A.sfx("amb-" + st.arena);
}

export const PHRASES = [0, 1, 2, 3, 4, 5, 6, 7].map(i => "fx.phrase." + i);   // Schlüssel, übersetzt beim Anzeigen

export function onEvent(e) {
  const demo = App.mode === "demo", st = App.st;
  const snd = (k, v) => { if (!demo) A.sfx(k, v); };
  coachOn(e);
  switch (e.t) {
    case "go": if (st.s[0] + st.s[1] === 0 && App.goT < 0) App.goT = simT; snd(st.gold ? "whistle1" : "go"); if (!demo && st.s[0] + st.s[1] === 0 && !st.gold) snd("whistle1");
      if (tipFor === App.t0) { tipFor = 0; emoteTip(); }
      // erster Anpfiff nach dem Aufwärmen: ab hier ist es ernst
      if (App.rb && App.mm && App.mm.warmed) { App.mm.warmed = false; fx.callout(t("warm.now").toUpperCase(), COL.gold, "", 1.3, legible(0.75)); }
      break;
    case "jump": {
      if (!e.dbl) fx.burst("dust", e.x, e.y, { n: 4, art: "sprung" }); snd("jump");
      if (e.dbl) { fx.pu(e, st); snd("puWing"); }   // Doppelsprung mit Flügelschuhen: Federn
      const jp = st.p[e.i]; if (jp && jp.miniT > 0) { fx.pu({ t: "piep", x: e.x, y: jp.y - 60 }, st); snd("piep"); }
      break;
    }
    case "land": fx.burst("dust", e.x, e.y, { n: 6, kraft: (e.v - 500) / 900 }); snd("land"); break;
    case "swing": snd("swing"); break;
    case "kick": {
      if (App.jug.n >= 3 && App.jug.i === e.i) fx.burst("text", e.x, e.y - 76, { text: t("fx.direct"), col: "#fff", size: 24 });
      App.jug.n = 0;
      const kp = st.p[e.i], dir = kp ? kp.dir : 1;
      // Wucht nach tatsächlichem Balltempo: Tipp knallt, Hammer explodiert
      const spd = e.spd || 1000, sv = clamp((spd - 700) / 1400, 0, 1.3), hammer = spd > 1750, juice = Math.max(e.pow, 1 + sv * 0.7);
      const ang = Math.atan2(st.b.vy, st.b.vx);
      fx.burst("kick", e.x, e.y, { pow: juice, dir, ang, hammer }); snd(e.kind === "lob" ? "chip" : hammer ? "hammer" : "kick", juice);
      fx.shake(e.kind === "lob" ? 2 : 2 + 6 * sv);
      fx.ballHit(ang, 0.6 + sv * 0.5);
      if (kp) fx.swoosh(kp.x, kp.y, dir, juice);
      if (sv > 0.5) fx.punch(0.008 + 0.014 * sv);
      if (hammer) fx.flash("#ffffff", 0.12 + 0.12 * clamp((spd - 1750) / 900, 0, 1), e.x, e.y);
      // frei über dem Kopf des Schützen, neben Knall und Flugbahn
      const T = (text, col, size) => fx.burst("text", (kp || e).x - dir * 24, (kp || e).y - 104, { text, col, size });
      if (spd > 2300) T(t("fx.hammer"), "#fff", 46);
      else if (e.c > 0.85 && e.q > 0.75 && e.kind !== "lob") T(t("fx.bullseye"), "#fff", 40);
      else if (e.kind === "lob") T(t("fx.lob"), "#bfe9ff", 28);
      else if (e.kind === "volley" && spd > 1500) T(t("fx.volley"), "#fff", 34);
      else if (hammer) T(t("fx.wham"), "#fff", 42);
      if (isHuman(e.i)) I.vibrate(hammer ? [20, 20, 40] : juice > 1.4 ? 30 : 16);
      break;
    }
    case "head": {
      fx.burst("head", e.x, e.y, { ang: Math.atan2(st.b.vy, st.b.vx), kraft: clamp((e.v - 300) / 900, 0, 1) }); snd("head", 1); if (e.v > 700) fx.shake(3);
      fx.squash(e.i); fx.ballHit(Math.atan2(st.b.vy, st.b.vx), 0.5);
      const j = App.jug; if (j.i === e.i) j.n++; else { j.i = e.i; j.n = 1; }
      if (j.n >= 3) { fx.burst("text", e.x, e.y - 50, { text: t("fx.juggle", { n: j.n }), col: j.n >= 5 ? COL.gold : "#fff", size: 22 + Math.min(14, j.n * 2) }); if (j.n === 5 || j.n === 8) snd("full"); }
      break;
    }
    case "bounce": App.jug.n = 0; if (e.v > 300) fx.ballHit(Math.PI / 2, e.v / 1400); if (e.v > 400) fx.burst("dust", e.x, e.y, { n: 4, art: "ball", kraft: (e.v - 400) / 900 }); snd("bounce", e.v); break;
    case "post": {
      const links = e.x < W / 2, raus = links ? 1 : -1;   // raus: vom Tor ins Feld
      fx.bar(links ? 0 : 1); fx.burst("post", e.x, e.y, { tor: true }); snd("post"); snd("ohh"); fx.shake(7);
      // Wort über dem Tor, auf der Seite, zu der der Ball nicht wegspringt
      fx.burst("text", (links ? GOAL_W : W - GOAL_W) + raus * (st.b.vx * raus > 0 ? -50 : 130), e.y - 104, { text: t("fx.bar"), col: "#fff", size: 38 });
      break;
    }
    case "goal": onGoal(e); break;
    case "super": {
      const sc = SUPERS[e.k].col;
      fx.burst("super", e.x, e.y, { col: sc }); snd("super"); snd("super-" + st.p[e.i].ch); fx.shake(18);   // eigener Klang des Kopfs dazu (ton.js)
      if (!demo) fx.super({ i: e.i, k: e.k, x: e.x, y: e.y });
      if (isHuman(e.i)) I.vibrate(60);
      break;
    }
    case "arm": snd("arm"); { const p = st.p[e.i]; fx.burst("text", p.x, p.y - 90, { text: t("fx.superReady"), col: COL.gold, size: 22 }); } break;
    case "full": if (isHuman(e.i) || App.mode === "local") { snd("full"); const p = st.p[e.i]; fx.burst("text", p.x, p.y - 80, { text: t("fx.super"), col: COL.gold, size: 26 }); } break;
    case "launch": snd("launch"); break;
    case "zap": fx.burst("zap", e.x, e.y); snd("zap"); break;
    // Power-ups (Darstellung powerup-fx.js): Akkord je Familie, Banner, Symbol fliegt zum Betroffenen
    case "pu": {
      fx.pu(e, st, { tint: isHuman(e.i) });
      snd("pu-" + (e.fam || POWERUPS[e.k].fam));
      if (PU_SND[e.k]) snd(PU_SND[e.k]);
      if (isHuman(e.i)) I.vibrate(25);
      break;
    }
    case "puSpawn": snd("puSpawn"); break;
    case "puGone": fx.pu(e, st); snd("puPop"); break;
    case "wallcrack": fx.pu(e, st); snd("crack"); break;
    case "wallbreak": fx.pu(e, st); snd("shatter"); fx.shake(4); break;
    case "shield": fx.pu(e, st); snd("shatter", 0.7); break;
    case "clonehit": fx.pu(e, st); snd("crack"); break;
    case "clonebreak": fx.pu(e, st); snd("shatter"); break;
    case "icetap": fx.pu(e, st); snd("crack", 0.6); break;
    case "icebreak": fx.pu(e, st); snd("shatter"); break;
    case "portal": fx.pu(e, st); snd("portal"); break;
    case "magnet": fx.pu(e, st); snd("magnet"); break;
    case "freeze": fx.burst("freeze", e.x, e.y); snd("freeze"); break;
    case "burn": snd("burn"); fx.shake(9); break;
    case "sad": snd("freeze"); fx.burst("text", e.x, e.y - 70, { text: t("fx.sad"), col: "#7fd0ff", size: 24 }); break;
    case "blind": snd("zap"); fx.burst("pu", e.x, e.y, { col: "#ffe14d" }); fx.burst("text", e.x, e.y - 70, { text: t("fx.blind"), col: "#ffe14d", size: 24 }); break;
    case "bass": snd("quake"); fx.shake(10); fx.burst("text", e.x, e.y - 70, { text: t("fx.bass"), col: "#5effc8", size: 24 }); break;
    case "yarn": snd("puPuff"); fx.burst("text", e.x, e.y - 70, { text: t("fx.yarn"), col: "#ff8fbb", size: 24 }); break;
    case "prick": snd("bump", 1.2); fx.burst("text", e.x, e.y - 70, { text: t("fx.prick"), col: "#7fe08f", size: 26 }); break;
    // Nachwirkung eines Supers aus js/inhalte: Klang des Schützen, Wort aus seinen Texten (super.<id>.treffer)
    case "wirkung": {
      const kopf = KOEPFE.find(c => c.super === e.k), wort = `super.${e.k}.treffer`;
      snd("head"); snd("treffer-" + kopf.id);
      if (has(wort)) fx.burst("text", e.x, e.y - 70, { text: t(wort), col: SUPERS[e.k].col, size: 24 });
      break;
    }
    case "stuck": snd("pound", 0.5); fx.burst("dust", e.x, e.y, { n: 8, art: "ball", kraft: 1 }); break;
    case "lag": snd("tick"); fx.burst("text", e.x, e.y - 70, { text: t("fx.lag"), col: "#ff3d6e", size: 26 }); break;
    case "rug": snd("bump", 1.2); fx.burst("dust", e.x, G, { n: 10 }); fx.burst("text", e.x, e.y - 70, { text: t("fx.rug"), col: "#ff3d6e", size: 24 }); break;
    case "charm": snd("emote"); fx.burst("text", e.x, e.y - 70, { text: t("fx.charm"), col: "#ff4f9a", size: 24 }); break;
    case "drop": fx.burst("text", e.x, e.y - 50, { text: t("fx.drop"), col: "#5effc8", size: 22 }); break;
    case "stomp": fx.burst("stomp", e.x, e.y); snd(e.bomb ? "pound" : "stomp", e.bomb ? 1 : undefined); if (e.bomb) fx.shake(6 + 6 * e.k); fx.burst("text", e.x, e.y - 30, { text: e.bomb ? t("fx.bomb") : t("fx.boing"), col: e.bomb ? COL.gold : "#fff", size: 28 }); break;
    case "quake":
      if (e.i !== undefined) { fx.pu(e, st); snd("quake"); fx.shake(16); if (isHuman(1 - e.i)) I.vibrate([30, 30, 30]); break; }   // Erdbeben-Power-up
      fx.burst("quake", e.x, e.y); snd("quake"); fx.shake(22); break;
    case "save": snd("head"); fx.burst("text", e.x, e.y - 40, { text: t("fx.save"), col: "#8ef3ff", size: 28 }); break;
    case "wallhit": snd("wallhit"); fx.burst("post", e.x, e.y); break;
    case "ten": if (!demo) { fx.callout(t("fx.tenSec"), "#ff5a5a", "", 1.1, 0.55); snd("tick"); } break;
    case "golden": snd("whistle"); break;
    case "end": snd("whistle"); break;
    case "emote": { if (isMuted(e.i)) break; snd("emote"); const c = cosById(st.p[e.i]?.emo); if (c?.kind === "emote") snd("emote-" + c.fx); break; }
    case "bump": fx.burst("stomp", e.x, e.y); snd("bump", e.pow); fx.shake(3 + 4 * (e.pow - 1)); if (e.pow > 1.6) fx.burst("text", e.x, e.y - 40, { text: t("fx.shove"), col: "#fff", size: 24 }); if (isHuman(1 - e.i)) I.vibrate(20); break;
    case "pop": fx.burst("dust", e.x, e.y + 10, { n: 10, col: "rgba(255,255,255,.45)" }); snd("pop"); break;
    case "obs":
      if (e.k === "bump") {
        snd("bumper", e.v / 1200); fx.burst("head", e.x, e.y); fx.shake(3);
        let best = null, bd = 1e9; for (const o of st.obs || []) if (o.t === "bump") { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; best = o; } }
        if (best) best.hitT = simT;
      } else if (HIT[e.k]) {
        const [typ, klang, laut, bild, wucht = Infinity] = HIT[e.k]; snd(klang, laut); fx.burst(bild, e.x, e.y); if (e.v > wucht) fx.shake(4);
        const own = (st.obs || []).filter(o => o.t === typ); if (own.length) own.reduce((m, o) => (Math.abs(o.x - e.x) < Math.abs(m.x - e.x) ? o : m)).hitT = simT;
        // sagt es dazu, aber nicht bei jeder Fahrt
        if (e.k === "wheel" && simT > caughtAt) { caughtAt = simT + 12; fx.burst("text", e.x, e.y - 60, { text: t("fx.caught"), col: "#ffe14d", size: 34 }); }
      } else if (e.k === "geyser") fx.burst("dust", e.x, e.y, { n: 6, col: "rgba(255,200,160,.5)" });
      else if (e.k === "ramp") { snd("grind", e.v / 900); fx.burst("dust", e.x, e.y, { n: 5, col: "rgba(255,255,255,.45)" }); }
      else if (!BAUTEILE.has(e.k)) {   // eigenes Bauteil einer Arena: eigener Klang, das nächste leuchtet auf (hitT)
        snd("obs-" + e.k, e.v / 900); fx.burst("head", e.x, e.y);
        const own = (st.obs || []).filter(o => o.t === e.k); if (own.length) own.reduce((m, o) => (Math.abs(o.x - e.x) < Math.abs(m.x - e.x) ? o : m)).hitT = simT;
      } else { snd("wallhit"); if (e.v > 700) fx.burst("post", e.x, e.y); }
      break;
    case "vent": if (e.x <= W / 2) snd("puWind");   // zwei Schächte blasen zugleich: ein Klang
      fx.burst("dust", e.x, e.y, { n: 8, col: "rgba(200,240,255,.6)" }); break;
    case "geyser": snd("geyser"); fx.burst("geyser", e.x, e.y); fx.shake(4); break;
    case "noclip": {
      snd("noclip"); fx.burst("noclip", e.x, e.y); fx.burst("noclip", e.x2, e.y);
      for (const o of st.obs || []) if (o.t === "portal" && (Math.abs(o.x - e.x) < 2 || Math.abs(o.x - e.x2) < 2)) o.hitT = simT;
      break;
    }
    case "bonk": snd("bump", 0.8); fx.burst("stomp", e.x, e.y); break;
    case "slide": fx.burst("dust", e.x, e.y, { n: 8, art: "rutsch", dir: e.dir }); snd("slide"); break;
    case "bomb": snd("bomb"); break;
    case "pound": fx.burst("dust", e.x, e.y, { n: 8 + Math.round(10 * e.k), kraft: 0.6 + 0.4 * e.k }); fx.shake(3 + 6 * e.k); snd("pound", e.k); if (isHuman(e.i)) I.vibrate(15); break;
    case "squash": {
      fx.burst("kick", e.x, e.y, { pow: 1.3 + e.k * 0.6, dir: Math.sign(st.b.vx) || 1 }); fx.burst("dust", e.x, G, { n: 14, kraft: e.k });
      fx.ballHit(Math.atan2(st.b.vy, st.b.vx), 0.9 + e.k); fx.shake(6 + 10 * e.k); fx.punch(0.02 + 0.03 * e.k); snd("squash", e.k);
      if (e.k > 0.7) fx.burst("text", e.x, e.y - 60, { text: t("fx.squashed"), col: COL.gold, size: 30 });
      if (isHuman(e.i)) I.vibrate(35); App.jug.n = 0; break;
    }
    case "smash": fx.burst("kick", e.x, e.y, { pow: 1.2 + e.k * 0.5, dir: 1 }); fx.shake(5 + 6 * e.k); snd("squash", e.k * 0.7); if (e.k > 0.7) fx.burst("text", e.x, e.y - 50, { text: t("fx.smash"), col: "#fff", size: 26 }); App.jug.n = 0; break;
    case "poke": fx.burst("kick", e.x, e.y, { pow: 1, dir: Math.sign(st.b.vx) || 1 }); snd("kick", 0.9); App.jug.n = 0; break;
    case "trip": fx.burst("stomp", e.x, e.y); fx.burst("dust", e.x, G, { n: 10 }); snd("bump", 1.3); fx.shake(4); fx.burst("text", e.x, e.y - 70, { text: t("fx.slide"), col: "#fff", size: 24 }); if (isHuman(1 - e.i)) I.vibrate(25); break;
  }
}

/** Größe einer Einblendung (1 = 88 Einheiten): auf kleinen Bildschirmen mindestens 32 px hoch */
const legible = size => Math.max(size, 32 / (88 * viewInfo().s));

/** Tor beim Aufwärmen: kurz und locker, ohne Stand, Wiederholung und Wettkampf-Texte, gleich wieder Anstoß */
function warmGoal(e) {
  const st = App.st, side = e.i === 0 ? 1 : 0, col = [COL.p1, COL.p2][e.i];
  hushWarm();
  fx.burst("goal", side ? W - GOAL_W / 2 : GOAL_W / 2, Math.min(e.y, G - 60), { col, fx: null, i: e.i });
  fx.net(side, e.y, 1.4); fx.shake(8);
  A.sfx("goal", 0.3);
  if (isHuman(e.i)) I.vibrate(40);
  fx.callout(t("warm.goal").toUpperCase(), col, "", 0.9, legible(1));
  App.replay = null; st.slow = 0; st.pt = 1;
  if (e.i === myIdx() && e.kind !== "own") emoteTip(text => warmHints([{ text, icon: "i-smile" }]));   // hier kommen Hinweise nur einzeln
}

export function onGoal(e) {
  if (App.mode === "warm") { warmGoal(e); return; }
  const st = App.st, demo = App.mode === "demo";
  const side = e.i === 0 ? 1 : 0;
  const gx = side ? W - GOAL_W / 2 : GOAL_W / 2;
  // unbekannte Torexplosion (neuer als diese Seite): normales Tor
  const gc = e.kind !== "own" ? goalfxAt(App.cfg?.cos?.[e.i], e.s[e.i]) : null, gfx = gc?.id;
  if (gfx) fx.burst("goal", gx, Math.min(e.y, G - 60), { col: [COL.p1, COL.p2][e.i], fx: gfx, i: e.i, p: st.p });
  if (gfx && gc.fx && !demo) A.sfx(gc.mastery ? "gfx-m-" + gc.head : "gfx-" + gc.fx);
  fx.net(side, e.y, 2.2);
  fx.shake(26); fx.cheer(e.i);
  App.replay = replayOf(App.rec);
  if (!demo) A.sfx("goal", e.gold || e.lastSec || e.kind === "super" || e.long ? 1 : 0.6);
  if (isHuman(e.i)) I.vibrate([60, 40, 120]);
  let text = t("goal.goal");
  if (e.gold) text = t("goal.golden");
  else if (e.kind === "own") text = t("goal.own");
  else if (e.lastSec) text = t("goal.lastSec");
  else if (e.kind === "super") text = t("goal.super");
  else if (e.long) text = t("goal.long");
  else if (e.kind === "head") text = t("goal.head");
  else if (e.kind === "bomb") text = t("goal.bomb");
  else if (e.kind === "slide") text = t("goal.slide");
  let sub;
  if (st.stats[e.i].goals === 3 && e.kind !== "own") sub = t("goal.hattrick");
  else if (e.s[0] === e.s[1]) sub = t("goal.equalizer");
  else if (Math.abs(e.s[0] - e.s[1]) === 1 && e.s[e.i] > e.s[1 - e.i]) sub = t("goal.lead");
  else sub = Math.random() < 0.5 ? (App.names[e.i] || "").toUpperCase() : t(PHRASES[Math.floor(Math.random() * PHRASES.length)]);
  // Tor-Moment mit dem Kopf des Schützen, beim Eigentor mit dem des Unglücksraben
  const own = e.kind === "own";
  if (!demo) fx.goal({ i: e.i, x: gx, y: Math.min(e.y, G - 60), text, sub, ch: st.p[own ? 1 - e.i : e.i].ch, name: own ? text : (App.names[e.i] || "").toUpperCase() || text, mood: own ? "sad" : "happy", gold: !!e.gold || sub === t("goal.hattrick"), fx: !!gfx });
  if (!demo && e.i === myIdx() && e.kind !== "own") tipFor = App.t0;   // erst nach dem Anstoß: vorher läge der Hinweis auf dem großen Stand
  // Torjubel als Emote; wer seit dem Tor selbst eins gesendet hat, behält seins. Rollback: nur der Schütze selbst, über seine Eingaben (beide Seiten sehen ihn im selben Takt)
  if (App.rb) { const rb = App.rb, ch = st.p[e.i].ch, f = rb.goalF; if (e.i === rb.me && e.kind !== "own") setTimeout(() => { if (App.rb === rb && !rb.emo && rb.emoF < f) rb.emo = CELEB[ch] || "🔥"; }, 350); }
  else if (e.kind !== "own") { const sc = st.p[e.i], at = performance.now(); setTimeout(() => { if (App.st === st && !(e.i === myIdx() && App.emoT >= at)) emote(st, e.i, CELEB[sc.ch] || "🔥"); }, 350); }
  if (vsCpu() && e.i === 0 && Math.random() < 0.6) setTimeout(() => { if (App.st === st) emote(st, 1, ["😤", "😤", "🤡", "GG"][Math.floor(Math.random() * 4)]); }, 1100);
}
