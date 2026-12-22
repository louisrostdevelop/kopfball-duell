// Lautstärke: Kurve der Regler, stumm und zurück, Übernahme der alten Schalter
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AREAS, cleanVolume, dragVolume, shownVolume, volumeGain, volumeGains } from "../../js/core/volume.js";
import { defaultProfile, migrateProfile } from "../../js/core/economy.js";
import { areaOf } from "../../js/adapters/audio/webaudio.js";

const shown = p => Object.fromEntries(AREAS.map(a => [a, shownVolume(p.vol[a])]));
const db = x => 20 * Math.log10(x);

test("Kurve: 100 % = Standard, 0 = still, je Halbierung 10 dB leiser, stetig steigend", () => {
  assert.equal(volumeGain(100), 1); assert.equal(volumeGain(0), 0); assert.equal(volumeGain(-5), 0); assert.equal(volumeGain(250), 1);
  assert.ok(Math.abs(db(volumeGain(50)) + 10) < 1e-9); assert.ok(Math.abs(db(volumeGain(25)) + 20) < 1e-9);
  for (let v = 1; v <= 100; v++) assert.ok(volumeGain(v) > volumeGain(v - 1));
});

test("alte Schalter: aus bleibt stumm, an steht auf 100", () => {
  assert.deepEqual(shown(migrateProfile({ sfx: false, music: true })), { all: 100, music: 100, game: 0, crowd: 0, menu: 0 });
  assert.deepEqual(shown(migrateProfile({ sfx: true, music: false })), { all: 100, music: 0, game: 100, crowd: 100, menu: 100 });
  assert.deepEqual(shown(migrateProfile({ coins: 5 })), shown(defaultProfile()));
  assert.equal(migrateProfile({ sfx: false }).vol.game.v, 100, "wieder an geht auf den Standard");
});

test("gespeicherte Regler gehen vor die alten Schalter und überstehen das Laden", () => {
  const p = migrateProfile({ sfx: false, music: false }); p.vol.game = { v: 40, off: false };
  const q = migrateProfile(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(shown(q), { all: 100, music: 0, game: 40, crowd: 0, menu: 0 });
  assert.equal(shownVolume(migrateProfile({ sfx: false, vol: { ...q.vol } }).vol.game), 40, "Schalter eines alten Stands zählt nicht mehr");
});

test("Rückweg auf eine ältere Fassung: Speichern schreibt die alten Schalter passend mit, geladen zählt nur vol", async () => {
  const P = await import("../../js/app/profile.js");
  let data = { sfx: false, music: true };
  await P.initProfile({ load: async () => data, save: p => { data = JSON.parse(JSON.stringify(p)); } });
  const old = (...off) => { for (const a of AREAS) P.S.vol[a] = { v: 60, off: off.includes(a) }; P.save(); return [data.sfx, data.music]; };
  P.save(); assert.deepEqual([data.sfx, data.music], [false, true], "übernommene Schalter bleiben");
  assert.deepEqual(old(), [true, true]);
  assert.deepEqual(old("music"), [true, false]);
  assert.deepEqual(old("game", "crowd", "menu"), [false, true]);
  assert.deepEqual(old("menu"), [true, true], "ein Teil noch zu hören");
  assert.deepEqual(old("all"), [false, false]);
  assert.deepEqual(shown(migrateProfile({ ...data, vol: cleanVolume({ game: { v: 40 } }) })), { all: 100, music: 100, game: 40, crowd: 100, menu: 100 }, "alte Schalter zählen nicht neben vol");
});

test("Gegner gefunden: eigener Ton im Bereich Spiel, stumme Klicks verschlucken ihn nicht", () => {
  const kind = /A\.alert\("([^"]+)"\)/.exec(readFileSync(new URL("../../js/app/matchmaking.js", import.meta.url), "utf8"))[1];
  assert.equal(areaOf(kind), "game", kind);
});

test("kaputte Werte werden Standard", () => {
  for (const x of [null, 5, {}, { v: "x" }, { v: 0 }, { v: 1e9 }, { v: NaN }]) assert.deepEqual(cleanVolume({ all: x }).all, { v: 100, off: false });
  assert.deepEqual(cleanVolume({ all: { v: 33.4, off: "ja" } }).all, { v: 33, off: false });
});

test("auf 0 gezogen = stumm, zurück geht es auf den Wert davor", () => {
  assert.deepEqual(dragVolume(30, 80), { v: 30, off: false });
  const x = dragVolume(0, 80); assert.equal(shownVolume(x), 0); assert.equal(shownVolume({ ...x, off: false }), 80);
  assert.equal(volumeGains(cleanVolume({ game: x })).game, 0);
});

test("jeder Ton gehört zu einem Bereich", () => {
  for (const k of ["click", "focus", "coin", "chest-open", "levelup"]) assert.equal(areaOf(k), "menu", k);
  for (const k of ["ohh", "roar", "crowd"]) assert.equal(areaOf(k), "crowd", k);
  for (const k of ["kick", "post", "goal", "super", "pu-atk", "tick", "whistle", "gfx-ko"]) assert.equal(areaOf(k), "game", k);
});
