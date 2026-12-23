import { ARENAS, CHARS, COL, G, GOAL_W, HR, SUPERS, W } from "/js/content/config.js";
import { setLang, t as trn } from "/js/content/i18n.js";
import { newMatch } from "/js/core/physics.js";
import { drawBall, drawHead, drawWornShoe } from "/js/ui/render/art.js";
import { BALL_SKINS } from "/js/ui/render/balls.js";
import { DRAW, drawFrame } from "/js/ui/render/frames.js";
import { GFX, REACT } from "/js/ui/render/goalfx.js";
import { MEME_STYLES } from "/js/ui/render/meme-heads.js";
import { SHOE_SKINS } from "/js/ui/render/shoes.js";
import { IDEE, TEILE, fx, initRender, render, setMatchCos } from "/js/ui/render/render.js";
setLang("de");
await Promise.all(["20px 'Lilita One'", "800 20px Nunito"].map(f => document.fonts.load(f)));
const cv = document.getElementById("cv"); initRender(cv);
const INK = COL.ink, saat = n => { Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647; };
const neu = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.lineJoin = x.lineCap = "round"; x.imageSmoothingQuality = "high"; return [c, x]; };
const kopie = () => { const [c, x] = neu(cv.width, cv.height); x.drawImage(cv, 0, 0); return c; };

// ---------- Anmelden ----------
function kopfAn(k, id) {
  SUPERS[id] = { col: k.superFarbe || k.char.acc };
  if (!CHARS.some(c => c.id === id)) CHARS.push({ id, name: k.name, super: id, price: 0, rarity: "episch", spd: 1, jmp: 1, pow: 1, ...k.char, style: id });
  MEME_STYLES[id] = k.stil; return id;
}
function arenaAn(a, id) {
  ARENAS.push({ id, price: 0, g: 1, bounce: 0.7, grip: 1, roll: 0.97, spd: 1, maxB: 1, ballDrag: 0.12 });
  TEILE.PLUS[id] = { bg: a.bg, mid: a.mid || (() => {}), lite: a.mid || (() => {}), obs: a.obs }; TEILE.ARENA_BG[id] = a.bg;
  TEILE.OBS_STYLE[id] = a.farben || TEILE.OBS_STYLE.stadion; return id;
}
// ---------- Spielbild ----------
let st = null, tNow = 0, L = null, skin = "klassik";
const REIZ = { haken: {} };
function stand(t, dt) {
  const l = L ? L(t) : {}; skin = l.b?.skin || REIZ.ball || "klassik";
  st.el = t; st.obs = l.obs || []; st.s = l.stand || st.s;
  (l.p || []).forEach((q, i) => {
    const p = st.p[i], x0 = p.x, y0 = p.y; p.x = q.x; p.y = G - HR * (q.sc || 1) - (q.h || 0); p.sc = q.sc || 1; p.dir = q.dir || (i ? -1 : 1); p.mood = q.mood || ""; p.onG = !(q.h > 0);
    p.vx = q.vx ?? (dt ? (p.x - x0) / dt : 0); p.vy = q.vy ?? (dt ? (p.y - y0) / dt : 0); p.lgD = q.kick || 0; p.armed = q.bereit ? 1 : 0; p.meter = q.meter ?? [70, 45][i]; p.full = !!q.voll; p.stun = q.schwindlig ? 1 : 0; p.frz = q.eis ? 1 : 0;
  });
  if (l.b) { const b = st.b, x0 = b.x, y0 = b.y; b.x = l.b.x; b.y = l.b.y; b.vx = l.b.vx ?? (dt ? (b.x - x0) / dt : 0); b.vy = l.b.vy ?? (dt ? (b.y - y0) / dt : 0); if (l.b.r) b.r = l.b.r; b.alpha = l.b.alpha ?? 1; b.a = l.b.a ?? t * 4; b.fx = l.b.fx || ""; }
}
function start(o) { // o: { arena, chars, lage, hinten, vorn, ganzvorn, schuhe }
  saat(42); fx.clear(); st = newMatch({ chars: o.chars || ["kalle", "nala"], arena: o.arena || "stadion", dur: 90, pus: false, seed: 7 });
  st.obs = []; st.ph = "play"; st.pt = 0; st.t = 47; st.s = [2, 1]; L = o.lage || null; REIZ.ball = o.ball;
  setMatchCos([{ shoes: o.schuhe }, { shoes: undefined }]);
  IDEE.hinten = o.hinten || null; IDEE.vorn = o.vorn || null; IDEE.ganzvorn = o.ganzvorn || null;
}
const einBild = (t, dt = 1 / 60, noHud = false) => { stand(t, dt); render(st, t, { dt, names: ["Du", "Gegner"], labels: [], ballSkin: skin, replay: null, noHud }); };
function bild(o, t, vorlauf = 0.5) { start(o); const n = Math.round(vorlauf * 60); for (let k = n; k >= 0; k--) einBild(t - k / 60, 1 / 60, o.ohneHud); return kopie(); }
// ---------- Tor-Moment ----------
let torT = 0;
function torStart(id, o = {}) {
  start({ chars: o.chars, arena: o.arena, schuhe: o.schuhe }); st.s = [0, 0];
  const i = o.seite || 0, dir = i ? 1 : -1, x = i ? GOAL_W / 2 : W - GOAL_W / 2, y = 520, pos = o.pos || [460, 700]; REIZ.ball = o.ball; skin = o.ball || "klassik";
  torT = 0; for (let k = 0; k < 40; k++) render(st, torT += 1 / 60, { dt: 1 / 60, names: ["Du", "Gegner"], labels: [], ballSkin: skin, replay: null });
  Object.assign(st, { ph: "goal", pt: 3.7, slow: 0.9, s: i ? [0, 1] : [1, 0] });
  Object.assign(st.p[i], { x: x + dir * pos[0], mood: "happy" }); Object.assign(st.p[1 - i], { x: x + dir * pos[1], mood: "sad" }); Object.assign(st.b, { x, y, vx: -dir * 80, vy: 0 });
  saat(42); fx.scene(id, x, y, { i, col: [COL.p1, COL.p2][i], p: st.p, head: st.p[i].ch });
  fx.net(1 - i, y, 2.2); fx.shake(26); fx.hype(1); fx.cheer(i);
  fx.goal({ i, x, y, text: trn("goal.goal"), sub: trn("goal.lead"), ch: st.p[i].ch, mood: "happy", fx: true });
}
const torSchritt = () => { st.pt -= 1 / 60; render(st, torT += 1 / 60, { dt: 1 / 60, names: ["Du", "Gegner"], labels: [], ballSkin: skin, replay: null }); };
function torBilder(id, zeiten, o) { torStart(id, o); const aus = []; let f = 0; for (const z of zeiten) { while (f < Math.round(z * 60)) { torSchritt(); f++; } aus.push(kopie()); } return aus; }
// ---------- Blätter ----------
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
function text(x, s, a, b, px, col = "#fff", o = {}) { x.font = o.fein ? `800 ${px}px Nunito` : `${px}px 'Lilita One'`; x.textAlign = o.mitte ? "center" : "left"; x.textBaseline = "alphabetic"; if (o.rand) { x.lineWidth = o.rand; x.strokeStyle = INK; x.strokeText(s, a, b); } x.fillStyle = col; x.fillText(s, a, b); }
function absatz(x, s, a, b, w, px, zeile, max, col = "#dfe6ff") { x.font = `800 ${px}px Nunito`; const ws = s.split(" "); let z = "", n = 0; x.fillStyle = col; x.textAlign = "left"; for (const q of ws) { if (x.measureText(z + " " + q).width > w && z) { x.fillText(z, a, b + n++ * zeile); z = q; if (n >= max) return; } else z = z ? z + " " + q : q; } x.fillText(z, a, b + n * zeile); }
function kasten(x, img, a, b, w, h, r = 18) { x.save(); rr(x, a, b, w, h, r); x.clip(); x.drawImage(img, a, b, w, h); x.restore(); rr(x, a, b, w, h, r); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); }
function grund(x, w, h, col) { x.fillStyle = "#16265c"; x.fillRect(0, 0, w, h); x.save(); x.globalAlpha = 0.16; x.fillStyle = col; for (let k = -10; k < 40; k += 2) { x.beginPath(); x.moveTo(k * 90, 0); x.lineTo(k * 90 + 90, 0); x.lineTo(k * 90 - 300, h); x.lineTo(k * 90 - 390, h); x.fill(); } x.restore(); }
function kopfzeile(x, w, nr, m, h = 130) { x.fillStyle = INK; x.fillRect(0, 0, w, h); text(x, String(nr).padStart(2, "0"), 40, h * 0.7, h * 0.6, COL.gold); text(x, m.name, 40 + h * 0.85, h * 0.52, h * 0.46); absatz(x, m.satz, 40 + h * 0.85, h * 0.83, w - 200, h * 0.2, 28, 1); }

async function lade(pfad) { return (await import(pfad)).default; }
const MACHEN = {
  arena(m) { const id = arenaAn(m.arena, "idee"); return { bild: () => [bild({ ...m, arena: id }, m.zeit ?? 2)] , film: { o: { ...m, arena: id } } }; },
  kopf(m, nr) {
    const id = kopfAn(m, "idee"), S = m.superbild, o = { chars: ["idee", "nala"], ...S, chars_: 0 };
    return { film: { o }, bild() {
      const sup = bild(o, S.zeit ?? 1), [c, x] = neu(1920, 1080); grund(x, 1920, 1080, m.char.acc); kopfzeile(x, 1920, nr, m, 150);
      x.fillStyle = "rgba(255,255,255,.1)"; x.beginPath(); x.arc(345, 500, 285, 0, 7); x.fill(); drawHead(x, id, 350, 530, 158, { dir: 1, mood: "", look: 0, t: 1 });
      [["", "normal"], ["happy", "Jubel"], ["sad", "traurig"], ["angry", "Angriff"]].forEach(([mood, n], k) => { const a = 102 + k * 160; drawHead(x, id, a, 910, 45, { dir: 1, mood, look: 0, t: 1 }); text(x, n, a, 1025, 26, "#fff", { mitte: true, fein: true }); });
      kasten(x, sup, 690, 180, 1200, 675); drawHead(x, id, 1850, 960, 12, { dir: -1, t: 1 }); text(x, m.superName, 700, 935, 52, m.superFarbe || m.char.acc, { rand: 10 }); absatz(x, m.superSatz, 700, 985, 1080, 30, 40, 2);
      return [c, sup];
    } };
  },
  tor(m, nr) {
    GFX.idee = { dur: 1.6, still: 1, hoch: 330, ...m.szene }; if (m.szene.reaktionen) Object.assign(REACT, m.szene.reaktionen);
    return { torfilm: { id: "idee", o: m.probe || {} }, reihe: zeiten => torBilder("idee", zeiten, m.probe), bild() {
      const [a, b, p] = torBilder("idee", m.momente, m.probe), [c, x] = neu(1920, 860); grund(x, 1920, 860, "#ff6b1a"); kopfzeile(x, 1920, nr, m, 130);
      const h = (m.gross ?? 2) === 2 ? [a, b, p] : [b, p, a]; kasten(x, h[0], 14, 146, 612, 344); kasten(x, h[1], 14, 502, 612, 344); kasten(x, h[2], 642, 146, 1262, 700); return [c];
    } };
  },
  welt(m, nr) {
    const ar = arenaAn(m.arena, "weltarena"), ko = kopfAn(m.kopf, "weltkopf"); SHOE_SKINS.weltschuh = m.schuh; BALL_SKINS.weltball = { id: "weltball", trail: BALL_SKINS.klassik.trail, ...m.ball }; DRAW.weltrahmen = m.rahmen;
    GFX.welttor = { dur: 1.6, still: 1, hoch: 330, ...m.tor.szene }; if (m.tor.szene.reaktionen) Object.assign(REACT, m.tor.szene.reaktionen);
    const o = { chars: [ko, "nala"], lage: m.lage, vorn: m.vorn, hinten: m.hinten, ganzvorn: m.ganzvorn, arena: ar, schuhe: "weltschuh", ball: "weltball" }, to = { chars: [ko, "nala"], arena: ar, schuhe: "weltschuh", ball: "weltball", ...m.tor.probe };
    const startseite = t => { const [c, x] = neu(1920, 1080); x.scale(1.5, 1.5); m.start(x, t, { kopf: (a, b, r, q = {}) => { drawHead(x, ko, a, b, r, { dir: 1, mood: "happy", t, ...q }); drawWornShoe(x, "weltschuh", a, b + r * 1.05, r * 0.36, q.dir || 1, "#ff6b1a", 0, t); }, ball: (a, b, r) => drawBall(x, "weltball", a, b, r, t, 1, null, { t }), rahmen: (a, b, r, l) => drawFrame(x, { style: "weltrahmen", col: m.kopf.char.acc }, a, b, r, t, l) }); spielknopf(x, m); return c; };
    return { film: { o }, torfilm: { id: "welttor", o: to }, startseite, reihe: zeiten => torBilder("welttor", zeiten, to), bild() {
      const ab = bild(o, m.zeit ?? 2), sb = startseite(2), tb = torBilder("welttor", m.tor.momente, to), [c, x] = neu(1920, 1270); grund(x, 1920, 1270, m.kopf.char.acc); kopfzeile(x, 1920, nr, m, 130);
      kasten(x, ab, 14, 146, 1146, 645); kasten(x, sb, 1176, 146, 730, 411);
      const karte = (k, n, fn) => { const a = 1176 + k * 184, b = 573; x.fillStyle = "rgba(255,255,255,.13)"; rr(x, a, b, 178, 218, 16); x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.save(); fn(a + 89, b + 96); x.restore(); text(x, n, a + 89, b + 204, 21, "#fff", { mitte: true, fein: true }); };
      karte(0, "Kopf", (a, b) => drawHead(x, ko, a, b + 8, 50, { dir: 1, mood: "", look: 0, t: 1 })); karte(1, "Schuhe", (a, b) => drawWornShoe(x, "weltschuh", a - 16, b + 6, 38, 1, "#ff6b1a", 0, 1)); karte(2, "Ball", (a, b) => drawBall(x, "weltball", a, b, 52, 0.4, 1, null, { t: 1 }));
      karte(3, "Rahmen", (a, b) => { const f = { style: "weltrahmen", col: m.kopf.char.acc }; drawFrame(x, f, a, b, 46, 1.3, "back"); drawHead(x, ko, a, b + 4, 38, { dir: 1, t: 1 }); drawFrame(x, f, a, b, 46, 1.3, "front"); });
      tb.forEach((q, k) => kasten(x, q, 14 + k * 634, 850, 622, 350)); text(x, "Toranimation: " + m.tor.name, 24, 836, 34, COL.gold); text(x, m.tor.satz, 24, 1243, 27, "#dfe6ff", { fein: true });
      return [c, ab, sb, tb[2]];
    } };
  },
};
/** Logo und Spielen-Knopf über der Startseiten-Stimmung (schlicht, immer gleich) */
function spielknopf(x, m) { x.save(); x.translate(640, 92); x.transform(1, 0, -0.12, 1, 0, 0); text(x, "HEADSTARS", 0, 0, 86, "#fff", { mitte: true, rand: 22 }); x.restore(); const f = m.knopf || COL.gold; rr(x, 500, 618, 280, 82, 24); x.fillStyle = INK; x.fill(); rr(x, 506, 621, 268, 68, 20); x.fillStyle = f; x.fill(); text(x, "SPIELEN", 640, 670, 42, INK, { mitte: true }); }

let A = null;
const alsUrl = (c, q = 0.9) => c.toDataURL("image/jpeg", q);
window.I = {
  async laden(pfad, art, nr) { const m = await lade(pfad); A = MACHEN[art](m, nr); A.zeit = m.zeit ?? m.superbild?.zeit ?? 2; A.momente = m.momente || m.tor?.momente; return { szenen: m.szenen, momente: A.momente, filmdauer: m.filmdauer, name: m.name, satz: m.satz, superName: m.superName, superSatz: m.superSatz, tor: m.tor && { name: m.tor.name, satz: m.tor.satz } }; },
  blatt: () => A.bild().map(c => alsUrl(c)),
  /** Bogen aus Zeitpunkten, um Bewegung zu prüfen */
  bogen(zeiten, tor, breite = 640, sp = 3) {
    const l = tor && A.reihe ? A.reihe(zeiten) : zeiten.map(t => bild(A.film.o, t, 0.4)), h = breite * 9 / 16, [c, x] = neu(sp * breite, Math.ceil(l.length / sp) * h);
    l.forEach((q, k) => { x.drawImage(q, (k % sp) * breite, Math.floor(k / sp) * h, breite, h); text(x, zeiten[k].toFixed(2), (k % sp) * breite + 8, Math.floor(k / sp) * h + h - 8, 20, "#fff", { rand: 6 }); }); return alsUrl(c);
  },
  vorhanden: (arena, t = 2) => { start({ arena }); for (let k = 30; k >= 0; k--) einBild(t - k / 60); return alsUrl(kopie()); },
  /** Sieger: einzelne Szenen (Zeitpunkte aus szenen bzw. momente) als Bilder */
  szenen(zeiten, tor) { return (tor ? A.reihe(zeiten) : zeiten.map(t => bild(A.film.o, t, 0.5))).map(c => alsUrl(c)); },
  handy() { return A.film ? alsUrl(bild(A.film.o, A.zeit, 0.5)) : alsUrl(A.reihe([A.momente[2]])[0]); },
  startseite: t => alsUrl(A.startseite(t)),
  filmStart(tor, o = {}) { A.modus = tor; A.f = 0; A.langsam = o.langsam; if (tor === "tor") torStart(A.torfilm.id, { ...A.torfilm.o, ...o }); else if (tor !== "start") { start(A.film.o); for (let k = 20; k > 0; k--) einBild(-k / 60); } },
  /** ein Filmbild (30 je Sekunde) */
  filmBild() { const t = A.f++ / 30; let c = cv; if (A.modus === "tor") { torSchritt(); if (!A.langsam) torSchritt(); } else if (A.modus === "start") c = A.startseite(t); else { einBild(t, 1 / 60); einBild(t + 1 / 60, 1 / 60); } return alsUrl(c, 0.88); },
};
