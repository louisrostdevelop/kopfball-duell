// Vertrag der Inhalte (docs/inhalte.md), geprüft an jedem Ordner in js/inhalte, auch auf Vorrat: Daten und Texte,
// Rückfall bei unbekannten ids, dazu Determinismus, Rollback und Korrektur für alles mit eigener Mechanik.
// Nur einen Inhalt: KD_INHALT=koepfe/oma node --test tests/sim/inhalte.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { inhalte } from "../../tools/inhalte/lesen.mjs";
import { pruefe } from "../../tools/inhalte/pruefen.mjs";
import { rolle, spiele } from "../lib/inhalte.mjs";

const P = await import("../../js/core/physics.js"), RB = await import("../../js/core/rollback.js");
const { fixOk } = await import("../../js/core/rbfix.js"), { gameTick } = await import("../../js/core/rbgame.js");
const { fireSuper, superMech } = await import("../../js/core/sim/supers.js");
const { eigenBall, eigenOk } = await import("../../js/core/sim/eigen.js"), { obsBall } = await import("../../js/core/sim/obstacles.js");
const { ballEnv, ballPath } = await import("../../js/core/bot/world.js");
const { MECHANIK } = await import("../../js/inhalte/_erzeugt/mechanik.js");
const { jeder, imSpiel } = await import("../../js/content/bestand.js");
const C = await import("../../js/content/config.js"), K = await import("../../js/content/cosmetics.js"), L = await import("../../js/content/layouts.js");

const NUR = process.env.KD_INHALT || "", dran = (art, id) => !NUR || NUR === `${art}/${id}`;
const J = o => JSON.parse(JSON.stringify(o)), NIX = [{}, {}];
const endlich = o => (typeof o === "number" ? Number.isFinite(o) : o === null || typeof o !== "object" || Object.values(o).every(endlich));

test("Ordner, Daten und Texte jedes Inhalts sind vollständig", async () => assert.deepEqual(await pruefe(), []));

test("im Spiel sind nur aktive Inhalte, der Vorrat lässt sich nachschlagen", () => {
  for (const x of inhalte()) {
    const da = imSpiel(x.art).some(d => d.id === x.id); assert.equal(da, x.status === "aktiv", x.pfad);
    assert.ok(jeder(x.art).some(d => d.id === x.id), x.pfad + ": npm run inhalte");
  }
  for (const c of jeder("koepfe")) assert.equal(C.charById(c.id).id, c.id);
  for (const a of jeder("arenen")) { assert.equal(C.arenaById(a.id).id, a.id); assert.equal(L.layoutsFor(a.id).length, 3); }
  for (const m of jeder("modi")) { assert.equal(C.arenaById(m.id).id, m.id); assert.ok(!C.ARENAS.some(a => a.id === m.id), "Bühne eines Modus ist keine wählbare Arena"); }
  for (const list of [C.CHARS, C.ARENAS, C.BALLS, K.COSMETICS, K.FRAMES]) assert.equal(new Set(list.map(x => x.id)).size, list.length);
});

test("unbekannte ids: erster Eintrag, spielbar, kein Absturz", () => {
  assert.equal(C.charById("gibtsnicht").id, "kalle"); assert.equal(C.arenaById("constructor").id, "stadion"); assert.equal(K.cosById("goalfx:gibtsnicht"), undefined);
  const st = P.newMatch({ chars: ["gibtsnicht", "__proto__"], arena: "gibtsnicht", dur: 60, seed: 3, rules: { obs: 1 }, bots: [2, 2] });
  for (let f = 0; f < 600; f++) gameTick(st, [0, 0]);
  assert.ok(endlich(J(st)));
  fireSuper(st, st.p[0], "gibtsnicht"); for (let f = 0; f < 300; f++) gameTick(st, [0, 0]);
  assert.ok(endlich(J(st)) && !st.b.fx, "unbekannter Super endet");
});

test("gebündelte Listen (Auslieferung) enthalten dieselben Module, ohne Vorrat", async () => {
  const { listen } = await import("../../tools/inhalte/erzeugen.mjs"), L2 = await listen({ aktiv: true, gebuendelt: true }), quer = new Set(inhalte().filter(x => x.status === "vorrat").map(x => `${x.art}/${x.id}`));
  for (const [datei, name] of [["mechanik", "MECHANIK"], ["bilder", "BILDER"], ["toene", "TOENE"]]) {
    const text = L2[`js/inhalte/_erzeugt/${datei}.js`]; assert.doesNotMatch(text, /^import (?!\{)/m);
    const mod = await import("data:text/javascript," + encodeURIComponent(text.replace(/from "\.\.\/(\w+\.js)"/, (_, f) => `from "${new URL("../../js/inhalte/" + f, import.meta.url).href}"`)));
    const echt = (await import(`../../js/inhalte/_erzeugt/${datei}.js`))[name];
    for (const art of Object.keys(echt)) { assert.deepEqual(Object.keys(mod[name][art]), Object.keys(echt[art]).filter(id => !quer.has(`${art}/${id}`)), art); for (const id of Object.keys(mod[name][art])) assert.deepEqual(form(mod[name][art][id]), form(echt[art][id]), `${art}/${id}`); }
  }
});
const form = o => (typeof o === "function" ? String(o) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, form(v)])) : o);

for (const d of jeder("koepfe")) if (dran("koepfe", d.id)) test(`Kopf ${d.id}: Super fliegt von beiden Seiten, endet, ist abwehrbar und deterministisch`, () => {
  const kind = d.super || d.id, M = superMech(kind);
  assert.ok(M && typeof M.start === "function" && typeof M.flug === "function", "mechanik.js: super.start und super.flug");
  let tore = 0;
  for (const i of [0, 1]) for (const x of [0.3, 0.5, 0.7]) for (const arena of ["stadion", "mond"]) {
    const st = P.newMatch({ chars: [d.id, d.id], arena, dur: 90, seed: 11, pus: false }); Object.assign(st, { ph: "play", pt: 0 });
    const p = st.p[i], q = st.p[1 - i], X = i ? C.W * (1 - x) : C.W * x;
    p.x = X - p.dir * 80; q.x = i ? C.W - 60 : 60; Object.assign(st.b, { x: X, y: 540, vx: 0, vy: 0 });
    fireSuper(st, p, kind); const st2 = J(st); let n = 0;
    while (st.b.fx && st.ph === "play" && n < 360) { P.tick(st, NIX); P.tick(st2, NIX); n++; assert.ok(endlich(J(st)), "nur endliche Werte"); }
    assert.ok(n < 360, "Super endet nach höchstens 6 s"); assert.equal(RB.hashState(st), RB.hashState(st2), "gleicher Stand, gleiches Ergebnis (auch nach JSON)");
    for (let k = 0; k < 90 && st.ph === "play"; k++) P.tick(st, NIX);
    if (st.s[i]) tore++; assert.equal(st.s[1 - i], 0, "kein Eigentor aus freiem Schuss");
  }
  assert.ok(tore >= 6, `ohne Gegner fällt meistens ein Tor (${tore} von 12)`);
  // Abwehr: der Ball fliegt dem Gegner an den Kopf; danach ist der Super vorbei oder der Vertrag sagt, dass er weiterläuft
  const st = P.newMatch({ chars: [d.id, "kalle"], arena: "stadion", dur: 90, seed: 5, pus: false }); Object.assign(st, { ph: "play", pt: 0 });
  Object.assign(st.b, { x: C.W * 0.45, y: 540, vx: 0, vy: 0 }); st.p[0].x = C.W * 0.4; fireSuper(st, st.p[0], kind);
  for (let n = 0; n < 20; n++) P.tick(st, NIX);
  if (st.b.fx) {
    Object.assign(st.b, { x: st.p[1].x - 60, y: st.p[1].y, vx: 700, vy: 0, fxT: Math.max(st.b.fxT, 0.3) });
    for (let n = 0; n < 240 && st.ph === "play"; n++) { P.tick(st, NIX); assert.ok(endlich(J(st))); }
    assert.ok(!st.b.fx || st.ph !== "play", "nach der Berührung kommt der Super zum Ende");
  }
  if (M.wirkung) { assert.ok(M.wirkung.dauer > 0 && M.wirkung.dauer <= 2, "wirkung: höchstens 2 s"); assert.ok((M.wirkung.tempo ?? 1) >= 0.3, "wirkung: nie ganz festhalten"); }
});

// Köpfe und Arenen mit eigener Mechanik (Zustand, Bauteile, Haken) und alle Supers: Bot-Spiele, Rollback, Korrektur
const FAELLE = [
  ...jeder("koepfe").filter(d => dran("koepfe", d.id)).map(d => ({ name: `Kopf ${d.id}`, eigen: MECHANIK.koepfe[d.id], chars: [d.id, "kalle"], arena: "stadion", rules: {}, mod: "superfast" })),
  ...jeder("arenen").filter(d => dran("arenen", d.id)).flatMap(d => [0, 1, 2].map(i => ({ name: `Arena ${d.id}, Layout ${i + 1}`, eigen: MECHANIK.arenen[d.id], chars: ["tank", "bolt"], arena: d.id, rules: { obs: i } }))),
  ...jeder("modi").filter(d => dran("modi", d.id)).map(d => ({ name: `Modus ${d.id}`, eigen: MECHANIK.modi[d.id], chars: ["tank", "bolt"], arena: d.id, rules: d.regeln, train: d.typ === "mini" })),
];
for (const c of FAELLE) {
  test(`${c.name}: zwei Rechnungen und ein Umweg über JSON ergeben dasselbe Spiel, der Zustand bleibt im Rahmen`, () => {
    const a = spiele(c, 1200, 77, { pruefe: st => (c.train ? assert.ok(eigenOk(st, J(st)), "Zustand außerhalb von grenzen: " + JSON.stringify(st.ix)) : assert.ok(fixOk(st, J(st), [], {}), "eigener Stand gilt als Korrektur: " + grund(st))) });
    const b = spiele(c, 1200, 77, { json: true });
    assert.equal(a.hash, b.hash); assert.ok(endlich(a.st));
  });
  test(`${c.name}: Rollback mit späten Eingaben ergibt dasselbe Spiel`, () => { const r = rolle(c, 900, 31); assert.ok(r.rollbacks > 20, "Rückspulen kam vor"); assert.equal(r.a, r.soll); assert.equal(r.b, r.soll); });
}
const grund = st => { const w = []; fixOk(st, J(st), [], { why: w }); return w.join(); };

for (const [art, mods] of [["koepfe", MECHANIK.koepfe], ["arenen", MECHANIK.arenen], ["modi", MECHANIK.modi]]) for (const [id, m] of Object.entries(mods)) {
  if (!dran(art, id) || !(m.zustand || m.ball || m.hindernisse)) continue;
  test(`${art}/${id}: eigener Zustand steht in grenzen, ball() ändert nur den Ball, Fremdes in der Korrektur fällt auf`, () => {
    assert.ok(!m.zustand || m.grenzen, "zustand braucht grenzen");
    const chars = art === "koepfe" ? [id, id] : ["kalle", "yuki"], arena = art === "koepfe" ? "stadion" : id;
    for (const obs of art === "modi" ? ["off"] : ["off", 0, 1, 2]) {
      const st = P.newMatch({ chars, arena, dur: 60, seed: 9, rules: { ...(art === "modi" && jeder(art).find(d => d.id === id).regeln), obs }, bots: [2, 2] });
      for (let f = 0; f < 420; f++) gameTick(st, [0, 0]);
      const vor = J(st), b = { ...st.b };
      eigenBall(st, b, 1 / 120); obsBall({ ...st, ev: [] }, b, 1 / 120); ballPath(ballEnv(st), { ...st.b }, 1.5);
      assert.deepEqual(J({ ...st, ev: [] }), { ...vor, ev: [] }, "Vorausrechnung verändert den Spielstand");
      for (const pfad of [["ix"], ["obs"]]) {
        const f = J(st), q = pfad[0] === "ix" ? f.ix && Object.values(f.ix)[0] : (f.obs.find(o => o.z) || {}).z; if (!q || typeof q !== "object") continue;
        const zahl = Object.keys(q).find(k => typeof q[k] === "number"); if (zahl) { q[zahl] = 1e5; assert.ok(!fixOk(J(st), f), `${pfad}.${zahl} = 1e5 muss auffallen`); }
        const g = J(st), h = pfad[0] === "ix" ? Object.values(g.ix)[0] : g.obs.find(o => o.z).z; h.fremd = 1; assert.ok(!fixOk(J(st), g), "fremdes Feld muss auffallen");
      }
    }
  });
}
