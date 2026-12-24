// Vertrag der Inhalte (docs/inhalte.md), geprüft an jedem Ordner in js/inhalte, auch auf Vorrat: Daten und Texte,
// Rückfall bei unbekannten ids, dazu Determinismus, Rollback und Korrektur für alles mit eigener Mechanik.
// Nur einen Inhalt: KD_INHALT=koepfe/oma node --test tests/sim/inhalte.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { inhalte } from "../../tools/inhalte/lesen.mjs";
import { pruefe } from "../../tools/inhalte/pruefen.mjs";
import { prng, rolle, spiele } from "../lib/inhalte.mjs";

const P = await import("../../js/core/physics.js"), RB = await import("../../js/core/rollback.js");
const { fixOk } = await import("../../js/core/rbfix.js"), { gameTick } = await import("../../js/core/rbgame.js");
const { fireSuper, superMech } = await import("../../js/core/sim/supers.js");
const { eigenBall, eigenOk } = await import("../../js/core/sim/eigen.js"), { obsBall } = await import("../../js/core/sim/obstacles.js");
const { ballEnv, ballPath } = await import("../../js/core/bot/world.js");
const { MECHANIK } = await import("../../js/inhalte/_erzeugt/mechanik.js");
const { jeder, imSpiel } = await import("../../js/content/bestand.js");
const C = await import("../../js/content/config.js"), K = await import("../../js/content/cosmetics.js"), L = await import("../../js/content/layouts.js");

const I18N = await import("../../js/content/i18n.js"), { TOENE } = await import("../../js/inhalte/_erzeugt/toene.js");
if (process.env.KD_INHALT && !inhalte().some(x => `${x.art}/${x.id}` === process.env.KD_INHALT)) throw new Error("KD_INHALT gibt es nicht: " + process.env.KD_INHALT);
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

for (const aktiv of [true, false]) test(`gebündelte Listen (${aktiv ? "Auslieferung ohne Vorrat" : "Testfassung mit Vorrat, so wie nach dem Freigeben"}) enthalten dieselben Module`, async () => {
  const { listen } = await import("../../tools/inhalte/erzeugen.mjs"), L2 = await listen({ aktiv, gebuendelt: true }), quer = new Set(inhalte().filter(x => aktiv && x.status === "vorrat").map(x => `${x.art}/${x.id}`));
  for (const [datei, name] of [["mechanik", "MECHANIK"], ["bilder", "BILDER"], ["toene", "TOENE"]]) {
    const text = L2[`js/inhalte/_erzeugt/${datei}.js`]; assert.doesNotMatch(text, /^import (?!\{)/m);
    const mod = await import("data:text/javascript," + encodeURIComponent(text.replace(/from "\.\.\/(\w+\.js)"/, (_, f) => `from "${new URL("../../js/inhalte/" + f, import.meta.url).href}"`)));
    const echt = (await import(`../../js/inhalte/_erzeugt/${datei}.js`))[name];
    for (const art of Object.keys(echt)) { assert.deepEqual(Object.keys(mod[name][art]), Object.keys(echt[art]).filter(id => !quer.has(`${art}/${id}`)), art); for (const id of Object.keys(mod[name][art])) assert.deepEqual(form(mod[name][art][id]), form(echt[art][id]), `${art}/${id}`); }
  }
});
test("gebündelt gilt auch, was ein Modul erst nach „export default“ festlegt", async () => {
  const { listen } = await import("../../tools/inhalte/erzeugen.mjs"), text = (await listen({ gebuendelt: true }))["js/inhalte/_erzeugt/bilder.js"];
  const { BILDER } = await import("data:text/javascript," + encodeURIComponent(text.replace(/from "\.\.\/(\w+\.js)"/, (_, f) => `from "${new URL("../../js/inhalte/" + f, import.meta.url).href}"`)));
  const kit = { pitch() {}, fieldLines() {}, front() {}, srand() {}, FT: 238 };   // render.js ruft beim Start jede Bühne so auf
  for (const art of ["arenen", "modi"]) for (const [id, f] of Object.entries(BILDER[art])) assert.equal(typeof f(kit).bg, "function", `${art}/${id}`);
});
// Ein Haken, den niemand aufruft, malt oder rechnet nie, ohne dass es auffällt: jeder Name muss im Spiel gelesen werden
test("jeden Haken in bild.js und mechanik.js ruft das Spiel auf", async () => {
  const { parse } = await import("acorn"), { full } = await import("acorn-walk"), { readFileSync, readdirSync } = await import("node:fs");
  const { BILDER } = await import("../../js/inhalte/_erzeugt/bilder.js"), ROOT = new URL("../../", import.meta.url);
  /** Namen, die der Code dort liest: x.name, haken("name") und a[teil] mit teil = … ? "name" : "name" */
  const gelesen = (...orte) => {
    const namen = new Set(), dateien = orte.flatMap(o => (o.endsWith(".js") ? [o] : readdirSync(new URL(o, ROOT), { recursive: true }).filter(f => f.endsWith(".js")).map(f => o + f.replaceAll("\\", "/"))));
    for (const f of dateien) full(parse(readFileSync(new URL(f, ROOT), "utf8"), { ecmaVersion: "latest", sourceType: "module" }), n => {
      if (n.type === "MemberExpression" && !n.computed) namen.add(n.property.name);
      if (n.type === "CallExpression" && n.callee.name === "haken") namen.add(n.arguments[0].value);
      if (n.type === "VariableDeclarator" && n.init?.type === "ConditionalExpression") for (const q of [n.init.consequent, n.init.alternate]) if (typeof q.value === "string") namen.add(q.value);
      if (n.type === "ObjectPattern") for (const q of n.properties) if (q.key) namen.add(q.key.name);
    });
    return namen;
  };
  const buehne = gelesen("js/ui/render/render.js", "js/ui/screens/modi.js", "tools/labor/buehne.js"), zeichnung = gelesen("js/ui/"), kern = gelesen("js/core/").add("lage"), stumm = [];   // lage: nur für den Test daneben (arenen/kinderzimmer)
  const pruefen = (wo, o, namen) => { for (const k of Object.keys(o || {})) if (!namen.has(k)) stumm.push(`${wo}: ${k}`); };
  for (const [art, l] of Object.entries(BILDER)) for (const [id, b] of Object.entries(l)) {
    const alsBuehne = art === "arenen" || art === "modi", o = alsBuehne ? b({}) : b;
    if (typeof o !== "function") { pruefen(`${art}/${id}/bild.js`, o, alsBuehne ? buehne : zeichnung); pruefen(`${art}/${id}/bild.js kopf`, o.kopf, zeichnung); }
  }
  for (const [art, l] of Object.entries(MECHANIK)) for (const [id, m] of Object.entries(l)) {
    pruefen(`${art}/${id}/mechanik.js`, m, kern); pruefen(`${art}/${id}/mechanik.js super`, m.super, kern);
    for (const [k, h] of Object.entries(m.hindernisse || {})) pruefen(`${art}/${id}/mechanik.js ${k}`, h, kern);
  }
  assert.deepEqual(stumm, []);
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
  // Spiegelbild: derselbe Schuss von rechts ist bis auf Rundung derselbe von links
  const [l, r] = [0, 1].map(i => { const q = P.newMatch({ chars: [d.id, d.id], arena: "stadion", dur: 90, seed: 11, pus: false }); Object.assign(q, { ph: "play", pt: 0 }); q.p[i].x = i ? C.W - 500 : 500; q.p[1 - i].x = i ? 60 : C.W - 60; Object.assign(q.b, { x: i ? C.W - 590 : 590, y: 540, vx: 0, vy: 0 }); fireSuper(q, q.p[i], kind); return q; });
  for (let n = 0; n < 200 && l.b.fx && r.b.fx && l.ph === "play" && r.ph === "play"; n++) { P.tick(l, NIX); P.tick(r, NIX); assert.ok(Math.abs(l.b.x - (C.W - r.b.x)) < 0.5 && Math.abs(l.b.y - r.b.y) < 0.5, `nicht spiegelbildlich nach ${n + 1} Takten: links ${l.b.x.toFixed(1)}, rechts ${(C.W - r.b.x).toFixed(1)}`); }
  if (M.wirkung) {
    assert.ok(I18N.has(`super.${kind}.treffer`), "wirkung braucht den Text super.treffer"); assert.ok(M.wirkung.dauer > 0 && M.wirkung.dauer <= 2, "wirkung: höchstens 2 s"); assert.ok((M.wirkung.tempo ?? 1) >= 0.3, "wirkung: nie ganz festhalten"); }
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
const fz = o => { if (o && typeof o === "object") { Object.values(o).forEach(fz); Object.freeze(o); } return o; };
const grund = st => { const w = []; fixOk(st, J(st), [], { why: w }); return w.join(); };

for (const [art, mods] of [["koepfe", MECHANIK.koepfe], ["arenen", MECHANIK.arenen], ["modi", MECHANIK.modi]]) for (const [id, m] of Object.entries(mods)) {
  if (!dran(art, id) || !(m.zustand || m.ball || m.hindernisse)) continue;
  test(`${art}/${id}: eigener Zustand steht in grenzen, ball() ändert nur den Ball, Fremdes in der Korrektur fällt auf`, () => {
    assert.ok(!m.zustand || m.grenzen, "zustand braucht grenzen");
    const chars = art === "koepfe" ? [id, id] : ["kalle", "yuki"], arena = art === "koepfe" ? "stadion" : id;
    for (const obs of art === "modi" ? ["off"] : ["off", 0, 1, 2]) {
      const st = P.newMatch({ chars, arena, dur: 60, seed: 9, rules: { ...(art === "modi" && jeder(art).find(d => d.id === id).regeln), obs }, bots: [2, 2] });
      for (let k = 0; k < 10; k++) {   // zehnmal in 50 s, jedes Mal quer über das Feld
        for (let f = 0; f < 300; f++) gameTick(st, [0, 0]);
        const fest = fz(J(st)), umfeld = { ...fest, ev: [] };   // eingefroren: wer in ball() etwas anderes als den Ball ändert, fällt auf
        for (let x = 60; x < C.W; x += 90) for (const y of [200, 420, 600]) { const b = { ...st.b, x, y, vx: 300, vy: 200, fx: "" }; eigenBall(umfeld, b, 1 / 120); obsBall(umfeld, b, 1 / 120); assert.ok(endlich(b)); }
        const vor = J({ ...st, ev: [] }); ballPath(ballEnv(st), { ...st.b }, 1.5); assert.deepEqual(J({ ...st, ev: [] }), vor, "Vorausrechnung verändert den Spielstand");
      }
      for (const pfad of [["ix"], ["obs"]]) {
        const f = J(st), q = pfad[0] === "ix" ? f.ix && Object.values(f.ix)[0] : (f.obs.find(o => o.z) || {}).z; if (!q || typeof q !== "object") continue;
        const zahl = Object.keys(q).find(k => typeof q[k] === "number"); if (zahl) { q[zahl] = 1e5; assert.ok(!fixOk(J(st), f), `${pfad}.${zahl} = 1e5 muss auffallen`); }
        const g = J(st), h = pfad[0] === "ix" ? Object.values(g.ix)[0] : g.obs.find(o => o.z).z; h.fremd = 1; assert.ok(!fixOk(J(st), g), "fremdes Feld muss auffallen");
      }
    }
  });
}

// Zustand je Layout: Jeder Wert, den grenzen zulässt, muss sich rechnen lassen, auch wenn er zum Layout nicht passt (Nummer eines
// Bauteils, das es dort nicht gibt, krumme Zahl, kürzere Liste). Fester Zufall: gleiche Fälle bei jedem Lauf
function streue(v, g, r) {
  const wahl = a => a[Math.floor(r() * a.length)];
  if (Array.isArray(g)) { const x = g[0] + (g[1] - g[0]) * r(); return Math.min(g[1], Math.max(g[0], wahl([g[0], g[1], Math.round(x), x, Math.min(g[1], g[0] + Math.floor(r() * 8)), v ?? x]))); }
  if (g === true) return wahl([true, false, 0, 1]);
  if (g.eins) return wahl(g.eins);
  if (g.liste !== undefined) return Array.from({ length: r() < 0.7 && v ? v.length : Math.floor(r() * (g.liste + 1)) }, (_, i) => streue(v?.[i], g.von, r));
  return Object.fromEntries(Object.keys(g).map(k => [k, v && r() < 0.5 ? v[k] : streue(v?.[k], g[k], r)]));
}
for (const [art, mods] of [["koepfe", MECHANIK.koepfe], ["arenen", MECHANIK.arenen], ["modi", MECHANIK.modi]]) for (const [id, m] of Object.entries(mods)) {
  const teile = m.hindernisse || {}; if (!dran(art, id) || !(m.grenzen || Object.values(teile).some(t => t.grenzen))) continue;
  test(`${art}/${id}: jeder Zustand innerhalb von grenzen rechnet weiter, in jedem Layout`, () => {
    const d = jeder(art).find(x => x.id === id), chars = art === "koepfe" ? [id, id] : ["kalle", "yuki"], arena = art === "koepfe" ? "stadion" : id, r = prng(+process.env.KD_SAAT || 17), N = +process.env.KD_FAELLE || 6;
    for (const obs of art === "arenen" ? ["off", 0, 1, 2] : ["off"]) {
      const st = P.newMatch({ chars, arena, dur: 60, seed: 9, pus: false, train: d.typ === "mini", rules: { ...(art === "modi" && d.regeln), obs }, bots: [2, 2] });
      for (let n = 0; n < N; n++) {
        for (let f = 0; f < 60; f++) gameTick(st, [0, 0]);
        const f = J(st);
        if (f.ix) for (const key of Object.keys(f.ix)) f.ix[key] = streue(f.ix[key], m.grenzen, r);
        for (const o of f.obs || []) if (o.z && teile[o.t]?.grenzen) o.z = streue(o.z, teile[o.t].grenzen, r);
        assert.ok(eigenOk(st, f), "der Zustand liegt in grenzen"); const vor = JSON.stringify([f.ix, (f.obs || []).map(o => o.z)]);
        try { for (let k = 0; k < 150; k++) { gameTick(f, [0, 0]); if (!endlich(f)) throw new Error(`keine Zahl mehr nach ${k + 1} Takten`); } } catch (e) { throw new Error(`Hindernisse ${obs}: ${e.message} mit ${vor}`, { cause: e }); }
      }
    }
  });
}

for (const [art, d] of [...jeder("arenen").map(x => ["arenen", x]), ...jeder("modi").filter(x => x.typ === "regeln").map(x => ["modi", x])]) if (dran(art, d.id)) test(`${art}/${d.id}: Bauteile bekannt, eigene Mechanik für beide Seiten gleich`, () => {
  const m = MECHANIK[art][d.id] || {}, eigene = Object.keys(m.hindernisse || {});
  for (const t of eigene) assert.ok(!L.BAUTEILE.has(t) && t.startsWith(d.id), `eigenes Bauteil „${t}“ muss mit der id beginnen`);
  for (const l of d.layouts || []) for (const it of l.items) assert.ok(L.BAUTEILE.has(it.t) || eigene.includes(it.t), `Bauteil „${it.t}“ gibt es nicht`);
  if (!m.zustand && !m.ball && !eigene.length) return;
  for (const obs of d.layouts ? ["off", 0, 1, 2] : ["off"]) for (const [x, y, vx] of [[0.3, 260, 380], [0.42, 420, -260], [0.2, 560, 700]]) {
    const [l, r] = [0, 1].map(i => { const st = P.newMatch({ chars: ["kalle", "kalle"], arena: d.id, dur: 90, seed: 4, pus: false, rules: { ...d.regeln, obs } }); Object.assign(st, { ph: "play", pt: 0 }); st.p[0].x = 60; st.p[1].x = C.W - 60; Object.assign(st.b, { x: i ? C.W * (1 - x) : C.W * x, y, vx: i ? -vx : vx, vy: 0 }); return st; }), rng = l.rng;
    for (let n = 0; n < 1200 && l.ph === "play" && r.ph === "play"; n++) {
      P.tick(l, NIX); P.tick(r, NIX); if (l.rng !== rng || r.rng !== rng) break;   // ab hier entscheidet der Zufall
      if (Math.abs(l.b.x - (C.W - r.b.x)) > 1 || Math.abs(l.b.y - r.b.y) > 1) assert.fail(`Hindernisse ${obs}: nicht spiegelbildlich nach ${(n / 60).toFixed(1)} s (links ${l.b.x.toFixed(0)}, rechts ${(C.W - r.b.x).toFixed(0)}). Wechselt die Seite mit Absicht, dann über rnd(st)`);
    }
  }
});

test("jeder Klang lässt sich spielen: bekannte Werkzeuge, endliche Werte", () => {
  let n = 0; const wert = a => a.forEach(v => { if (v && typeof v === "object") wert(Object.values(v)); else if (typeof v === "number") assert.ok(Number.isFinite(v)); else assert.ok(["string", "undefined"].includes(typeof v)); });
  const kasten = Object.fromEntries(["osc", "noise", "tone", "fm", "hiss"].map(k => [k, (...a) => { n++; wert(a); }]));
  const spiel = (f, wo) => { const g = typeof f === "function" ? f : f && f.spiel; assert.equal(typeof g, "function", wo); n = 0; g(kasten, 1); assert.ok(n > 0, wo + ": kein Ton"); };
  for (const [art, mods] of Object.entries(TOENE)) for (const [id, m] of Object.entries(mods)) {
    if (!dran(art, id)) continue; const wo = `${art}/${id}/ton.js`;
    if (art === "toene") {
      assert.ok(m.publikum === undefined || (m.publikum >= 0 && m.publikum <= 1), wo + ": publikum 0 bis 1");
      if (m.takt) { assert.ok(m.dauer >= 0.5, wo + ": dauer (Sekunden) fehlt"); for (let k = 0; k < 8; k++) m.takt(kasten, k); }
    } else if (art === "koepfe") for (const k of Object.keys(m)) { assert.ok(["super", "treffer", "meister"].includes(k), `${wo}: ${k} gibt es nicht`); spiel(m[k], `${wo}: ${k}`); }
    else if (art === "arenen") for (const k of Object.keys(m)) { assert.ok(k in (MECHANIK.arenen[id]?.hindernisse || {}), `${wo}: ${k} ist kein eigenes Bauteil`); spiel(m[k], `${wo}: ${k}`); }
    else if (art === "modi") for (const k of Object.keys(m)) { assert.ok(k.startsWith(id + "-"), `${wo}: ${k} muss mit der id beginnen`); spiel(m[k], `${wo}: ${k}`); }
    else spiel(m, wo);
  }
});
