// Abgleich mit dem Server (js/app/account.js): alter lokaler Spielstand wird übernommen statt überschrieben,
// verspätete Antworten überschreiben keinen neueren Stand, abgelehnte Käufe werden nur zurückgedreht, solange kein
// neuerer Server-Stand angekommen ist.
import { test } from "node:test";
import assert from "node:assert/strict";
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const svc = await import("../../js/app/services.js");
const prof = await import("../../js/app/profile.js");
const acc = await import("../../js/app/account.js");

const defer = () => { let r, j; const p = new Promise((a, b) => { r = a; j = b; }); return { p, r, j }; };
const tick = () => new Promise(r => { setTimeout(r, 5); });
let waiting = 0;   // Spielmeldungen, die noch nicht durch sind
const calls = { buy: [], state: [], importLocal: [] };
const server = {
  buy: () => { const d = defer(); calls.buy.push(d); return d.p; },
  state: () => { const d = defer(); calls.state.push(d); return d.p; },
  importLocal: () => { const d = defer(); calls.importLocal.push(d); return d.p; },
  pending: () => waiting,
};
svc.provide({ server, auth: { user: () => ({ guest: true }), onChange() {}, init: async () => {} } });
acc.initAccount();
const S = prof.S;
const err = (code, status) => Object.assign(new Error(code), { code, status });
// Anfrage-Nummer wie vom Server-Adapter vergeben
const REQ = Symbol.for("headstars.request");
let n = 1000;
const st = (o, read = false) => Object.defineProperty(o, REQ, { value: { n: ++n, read } });
const reset = () => { for (const k in calls) calls[k].length = 0; };

test("frisches Profil: gilt sofort als abgeglichen, ein vor der Anmeldung gespieltes Spiel wird nicht übernommen", async () => {
  reset();
  assert.equal(S.serverSynced, true, "beim Einstecken markiert");
  assert.equal(acc.syncStatus(), "syncing", "noch kein Server-Stand");
  S.coins = 190;
  acc.applyState(st({ coins: 150, imported: false }));
  assert.equal(calls.importLocal.length, 0, "keine Übernahme: sonst zählte das Spiel doppelt");
  assert.equal(S.coins, 150, "Server-Stand gilt, die Spielmeldung bringt die 40 Münzen nach");
  assert.equal(acc.syncStatus(), "ok");
});

test("Sync-Status: Abruf scheitert -> offline, nächster Stand -> ok; jeder Wechsel wird einmal gemeldet", async () => {
  reset();
  const seen = [];
  acc.onSyncStatus(s => seen.push(s));
  const p = acc.syncOnStart().catch(() => null);
  calls.state[0].j(err("offline", 0)); await p;
  assert.equal(acc.syncStatus(), "offline");
  acc.applyState(st({ coins: 150 }, true));
  assert.equal(acc.syncStatus(), "ok");
  assert.deepEqual(seen, ["offline", "ok"]);
});

test("alter lokaler Spielstand: Server-Stand überschreibt ihn nicht, Übernahme einmal (mit Sperre), danach nachholen", async () => {
  reset(); S.serverSynced = false; S.coins = 2000;
  acc.applyState(st({ coins: 150, imported: false }));
  acc.applyState(st({ coins: 160 }));   // kurzer Stand (z. B. Tagesbonus) während der Übernahme
  assert.equal(S.coins, 2000, "nicht überschrieben");
  assert.equal(calls.importLocal.length, 1, "nur eine Übernahme");
  calls.importLocal[0].r(st({ coins: 1650, imported: true }));
  await tick();
  assert.equal(S.coins, 1650); assert.equal(S.serverSynced, true);
  assert.equal(calls.state.length, 1, "während der Übernahme verworfener Stand: nachgeholt");
  calls.state[0].r(st({ coins: 1660, imported: true }, true)); await tick();
  assert.equal(S.coins, 1660);
});

test("Übernahme scheitert am Server (503, 429) oder offline: lokaler Stand bleibt, beim nächsten Stand nochmal", async () => {
  for (const e of [err("http_503", 503), err("over_request_rate_limit", 429), err("offline", 0)]) {
    reset(); S.serverSynced = false; S.coins = 3000;
    acc.applyState(st({ coins: 150, imported: false, items: ["head:kalle"] }));
    calls.importLocal[0].j(e); await tick();
    assert.equal(S.coins, 3000, e.code); assert.equal(S.serverSynced, false, e.code);
    acc.applyState(st({ coins: 150, imported: false }));
    assert.equal(calls.importLocal.length, 2, e.code + ": wieder versucht");
    calls.importLocal[1].r(st({ coins: 1500, imported: true })); await tick();
    assert.equal(S.serverSynced, true);
  }
});

test("schon übernommen, mit kurzem Stand (ohne Besitz): Server-Stand gilt, voller Stand wird geholt", async () => {
  reset(); S.serverSynced = false; S.coins = 3000; S.chars = ["kalle", "rocco", "flummi", "nala"];
  acc.applyState(st({ coins: 200, level: 2 }));
  calls.importLocal[0].j(err("already_imported", 400)); await tick();
  assert.equal(S.coins, 200); assert.equal(S.serverSynced, true);
  assert.equal(calls.state.length, 1, "voller Stand angefordert");
  calls.state[0].r(st({ coins: 200, items: ["head:kalle"], imported: true }, true)); await tick();
  assert.deepEqual(S.chars, ["kalle"], "Besitz vom Server");
});

test("verspätete Antwort (ältere Anfrage) überschreibt keinen neueren Stand; hat sie etwas geändert, wird nachgeholt", async () => {
  reset(); S.serverSynced = true;
  const alt = st({ coins: 100, gems: 0 }), neu = st({ coins: 3100, gems: 600 }, true);
  acc.applyState(neu);
  acc.applyState(alt);   // z. B. claim_daily, früher abgeschickt, später angekommen
  assert.deepEqual([S.coins, S.gems], [3100, 600], "nicht überschrieben");
  await tick();
  assert.equal(calls.state.length, 1, "änderte etwas: frischer Stand angefordert");
  acc.applyState(st({ coins: 50 }, true)); acc.applyState(neu); await tick();
  assert.equal(calls.state.length, 1, "verspätete reine Abfrage: nichts nachzuholen");
});

test("zwei abgelehnte Käufe: Server-Stand dazwischen -> der zweite wird nicht nochmal zurückgedreht", async tt => {
  const dom = toasts(); tt.after(dom.off);
  reset(); S.serverSynced = true; S.coins = 99999; S.level = 99;
  assert.ok(prof.buy("chars", "flummi", 2000)); assert.ok(prof.buy("chars", "nala", 1800));
  calls.buy[0].j(err("not_enough_coins", 400)); await tick();
  assert.equal(S.coins, 98199, "erster zurückgedreht (noch kein Server-Stand)");
  calls.state[0].r(st({ coins: 85, items: ["head:kalle"] }, true)); await tick();
  assert.equal(S.coins, 85);
  calls.buy[1].j(err("not_enough_coins", 400)); await tick();
  assert.equal(S.coins, 85, "zweiter nicht mehr auf den Server-Stand addiert");
  calls.state[1].j(err("offline", 0)); await tick();
  assert.equal(S.coins, 85, "auch wenn der nächste Abruf scheitert");
  assert.ok(!S.chars.includes("nala") && !S.chars.includes("flummi"));
});

/** Hinweise mitlesen (ohne Browser gibt es kein DOM) */
function toasts() {
  const said = [], el = () => ({ style: {}, remove() {}, set innerHTML(v) { said.push(v.replace(/<[^>]*>/g, "")); } });
  globalThis.document = { createElement: el, getElementById: () => ({ append() {}, children: [] }) };
  return { said, off() { delete globalThis.document; } };
}

test("Kauf wartet, bis der Server die gespielten Spiele kennt; ein Stand dazwischen nimmt ihn in der Anzeige nicht weg", async () => {
  reset(); S.serverSynced = true; S.level = 99; S.coins = 1000; S.balls = ["klassik"]; waiting = 1;
  const sent = defer(); server.flush = () => sent.p;
  try {
    assert.ok(prof.buy("balls", "carbon", 500)); S.ball = "carbon"; await tick();
    assert.equal(calls.buy.length, 0, "erst die Spielmeldung, sonst fehlen dem Server die Münzen daraus");
    waiting = 0; sent.r({ sent: 1, rejected: 0, results: [], left: 0 }); await tick();
    calls.state[0].r(st({ coins: 1000, items: ["head:kalle", "ball:klassik"] }, true)); await tick();
    assert.equal(calls.buy.length, 1, "jetzt der Kauf");
    assert.deepEqual([S.coins, S.balls, S.ball], [500, ["klassik", "carbon"], "carbon"]);
    calls.buy[0].r({ state: st({ coins: 500 }) }); await tick();
    assert.deepEqual([S.coins, S.balls], [500, ["klassik", "carbon"]]);
  } finally { waiting = 0; delete server.flush; }
});

test("Kauf gleich beim Start wartet auf den ersten Stand", async () => {
  reset(); S.serverSynced = true; S.level = 99; S.coins = 1000; S.balls = ["klassik"];
  const p = acc.syncOnStart();
  assert.ok(prof.buy("balls", "carbon", 500)); await tick();
  assert.equal(calls.buy.length, 0);
  calls.state[0].r(st({ coins: 1000, items: ["ball:klassik"] }, true)); await p; await tick();
  assert.equal(calls.buy.length, 1); assert.equal(S.coins, 500);
  calls.buy[0].r({ state: st({ coins: 500 }) }); await tick();
});

test("Abgelehnter Kauf sagt Bescheid: nicht mehr im Spiel, keine Verbindung, alles Übrige", async () => {
  const { t } = await import("../../js/content/i18n.js"), dom = toasts();
  try {
    for (const [e, key] of [[err("unknown_item", 400), "shop.gone"], [err("offline", 0), "sync.buyOffline"], [err("not_enough_coins", 400), "shop.buyFailed"], [err("already_owned", 400), null]]) {
      reset(); dom.said.length = 0; S.serverSynced = true; S.level = 99; S.coins = 1000; S.balls = ["klassik"];
      acc.applyState(st({ coins: 1000 }));
      assert.ok(prof.buy("balls", "carbon", 500)); calls.buy[0].j(e); await tick();
      assert.deepEqual(dom.said, key ? [t(key)] : [], e.code);
      assert.deepEqual([S.coins, S.balls], [1000, ["klassik"]], "zurückgebucht");
      calls.state[0].r(st({ coins: 1000 }, true)); await tick();
    }
  } finally { dom.off(); }
});

test("offener Tab am Saisonwechsel: voller Stand einmal je Saison, verteilt nach dem Ende, nach Fehlschlag später nochmal", async tt => {
  reset(); S.serverSynced = true;
  const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
  const day = 864e5, t0 = Date.parse("2027-01-01T00:00:00Z"), season = (id, end) => ({ id, endsAt: new Date(end).toISOString(), tiers: [] });
  tt.mock.timers.enable({ apis: ["setTimeout", "Date"], now: t0 });
  const go = async ms => { tt.mock.timers.tick(ms); await flush(); };
  acc.applyState(st({ season: season(1, t0 + 28 * day) }, true));
  await go(25 * day); assert.equal(calls.state.length, 0, "28 Tage passen nicht in einen setTimeout: trotzdem nicht zu früh");
  await go(3 * day + 4999); assert.equal(calls.state.length, 0, "nicht alle genau um Mitternacht");
  await go(60001); assert.equal(calls.state.length, 1, "spätestens nach 65 s");
  acc.applyState(st({ coins: 5 })); await go(day);
  assert.equal(calls.state.length, 1, "läuft schon: nicht nochmal");
  calls.state[0].j(err("offline", 0)); await flush(); await go(day);
  assert.equal(calls.state.length, 1, "gescheitert: keine Schleife");
  acc.applyState(st({ coins: 6 })); await go(0);
  assert.equal(calls.state.length, 2, "Server wieder da: nachgeholt");
  calls.state[1].r(st({ season: season(1, t0 + 28 * day) }, true)); await flush();
  acc.applyState(st({ coins: 7 })); await go(day);
  assert.equal(calls.state.length, 2, "immer noch die alte Saison (Uhr geht vor): einmal je Saison genügt");
  acc.applyState(st({ season: season(2, t0 + 56 * day) }, true)); await go(27 * day);
  assert.equal(calls.state.length, 3, "nächster Wechsel wieder");
  calls.state[2].r(st({ season: null }, true)); await flush(); await go(60 * day);
  assert.equal(calls.state.length, 3, "keine Saison: nichts zu holen");
});

test("Wartet noch ein Spiel, nimmt ein Stand ohne dieses Spiel nichts zurück; danach gilt der Server", () => {
  reset(); S.serverSynced = true; waiting = 1; S.coins = 300; S.level = 2; S.xp = 10;
  acc.applyState(st({ coins: 258, level: 1, xp: 90 }));
  assert.deepEqual([S.coins, S.level, S.xp], [300, 2, 10]);
  waiting = 0; acc.applyState(st({ coins: 258, level: 1, xp: 90 }));
  assert.deepEqual([S.coins, S.level, S.xp], [258, 1, 90]);
});

test("Aufgaben und Erfolge kommen vom Server: angezeigt wird genau das, gemeldet nur Neues", () => {
  reset(); S.serverSynced = true;
  const news = []; acc.onNews(x => news.push(x));
  const day = [{ id: "online", n: 1, prog: 0, done: false, reward: 70 }, { id: "wins", n: 2, prog: 1, done: false, reward: 65 }];
  acc.applyState(st({ id: "a", level: 2, xp: 0, tasks: day, achievements: { firstwin: "x" }, stats: { goals: 5 } }));
  news.length = 0;
  assert.deepEqual(prof.tasks().map(x => [x.id, x.prog]), [["online", 0], ["wins", 1]]);
  const c0 = S.coins;
  assert.deepEqual(prof.taskProgress({ online: 1 }), [], "zahlt und meldet der Server");
  assert.deepEqual(prof.checkAch({ win: true, conceded: 0, mode: "online" }), []); assert.equal(S.coins, c0);
  acc.applyState(st({ id: "a", level: 3, xp: 5, tasks: [{ ...day[0], prog: 1, done: true }, day[1]], achievements: { firstwin: "x", online: "y" } }));
  assert.equal(news.length, 1);
  assert.deepEqual([news[0].tasks.map(x => x.id), news[0].achs], [["online"], ["online"]]);
  acc.applyState(st({ id: "a", level: 3, xp: 5, tasks: [{ ...day[0], prog: 1, done: true }, day[1]], achievements: { firstwin: "x", online: "y" } }));
  acc.applyState(st({ id: "b", level: 9, xp: 5, achievements: { cup: "y" } }));
  assert.equal(news.length, 1, "nichts Neues bzw. anderes Konto");
});

test("Freunde-Spiele: ein Server, der sie nicht bucht, wird erkannt", () => {
  assert.equal(acc.serverMode("host"), "friend"); assert.equal(acc.serverMode("guest"), "friend");
  acc.applyState(st({ items: ["head:kalle"] }, true)); assert.equal(acc.friendGames(), false);
  acc.applyState(st({ items: ["head:kalle"], friendGames: true }, true)); assert.equal(acc.friendGames(), true);
});

test("Saison-Pass: die ersten Punkte stehen gleich da, auch ohne Pass-Eintrag im vollen Stand", () => {
  acc.applyState(st({ season: { id: 7, tiers: [{ points: 0, free: {}, premium: {} }], pass: null } }, true));
  assert.equal(acc.passView().points, 0);
  acc.applyState(st({ passPoints: 5 })); assert.equal(acc.passView().points, 5);
  acc.applyState(st({ passPoints: 15 })); assert.equal(acc.passView().points, 15);
  acc.applyState(st({ season: null }, true));
});
