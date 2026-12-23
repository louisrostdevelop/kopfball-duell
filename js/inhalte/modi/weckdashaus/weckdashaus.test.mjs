// Weck das Haus: Wertung, Serie, Fest und Umzug, eingeklemmter Ball; Bild und Physik meinen dieselben Fenster und Zeiten
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js"), C = await import("../../../content/config.js");
const lies = f => readFileSync(new URL(f, import.meta.url), "utf8");
/** Festwert aus dem Quelltext (Zahl oder Liste): mechanik.js und bild.js dürfen einander nicht laden */
const wert = (f, name) => { const m = lies(f).match(new RegExp(`\\b${name} = (\\[\\[.*?\\]\\]|[\\d.]+)`)); assert.ok(m, `${name} fehlt in ${f}`); return JSON.parse(m[1]); };
const ORTE = wert("mechanik.js", "ORTE");
const neu = (kopf = "kalle") => { const st = P.newMatch({ ...M.modusSpiel("weckdashaus", { rekord: 0 }), chars: [kopf, "yuki"], seed: 3 }); st.ph = "play"; return { st, z: st.ix.arena }; };
/** Ball von links auf Fenster i, der Spieler hat ihn vorher berührt */
function triff({ st, z }, i, selbst = 0) { z.frei = 1; z.selbst = selbst; Object.assign(st.b, { x: C.W / 2 + ORTE[i][0] - 66, y: ORTE[i][1], vx: 300, vy: 0 }); P.tick(st, [{}, {}]); P.tick(st, [{}, {}]); }

test("Bild und Physik: dieselben Orte und Zeiten, dieselbe Feldbreite", () => {
  for (const name of ["ORTE", "RADIUS", "DAUER", "SERIE_ZEIT", "GOLD_ZEIT", "FEST", "UMZUG"]) assert.deepEqual(wert("bild.js", name), wert("mechanik.js", name), name);
  neu(); assert.equal(C.W, wert("bild.js", "BREIT"));
});
test("Treffer wecken, Gold zählt dreifach, die Serie steigt nur mit eigener Berührung", () => {
  const m = neu(), { z } = m; z.gold = 5; triff(m, 0); assert.equal(z.offen, 1); assert.equal(z.punkte, 100);
  z.gold = 5; triff(m, 4); assert.equal(z.ser, 2); assert.equal(z.punkte, 300);
  z.gold = 8; triff(m, 8); assert.equal(z.ser, 3); assert.equal(z.punkte, 1200); assert.notEqual(z.gold, 8);
});
test("Alle wach: Fest hält die Uhr an, danach ein neues Haus, kein Laden schließt auf dem Ball", () => {
  const m = neu(), { st, z } = m; Object.assign(z, { offen: 4095 & ~1, gold: 0, t: 20 }); triff(m, 0);
  assert.ok(z.fest > 0); assert.equal(z.gold, -1); const t = z.t, p = z.punkte; assert.equal(p, 300 + 1200);
  for (let f = 0; f < 150 && z.fest > 0; f++) { Object.assign(st.b, { x: C.W / 2 + ORTE[5][0], y: ORTE[5][1], vx: 0, vy: 0 }); P.tick(st, [{}, {}]); }
  assert.equal(z.haus, 2); assert.equal(z.offen, 0); assert.ok(t - z.t < 0.05); assert.equal(z.zu, 1 << 5, "Laden vor dem Ball wartet"); assert.equal(z.punkte, p);
  st.b.x = 200; P.tick(st, [{}, {}]); assert.equal(z.zu, 0); assert.ok(z.gold >= 0);
});
test("Spieler steht in der Ecke am Ball: er kommt nach gut einer Sekunde von selbst heraus", () => {
  const arten = { halten: (f, d) => ({ r: d > 0, l: d < 0 }), schießen: (f, d) => ({ r: d > 0, l: d < 0, k: f % 20 < 6 }), loslassen: (f, d) => (f < 120 ? { r: d > 0, l: d < 0, k: f % 20 < 6 } : {}) };
  for (const [art, fn] of Object.entries(arten)) for (const d of [1, -1]) for (const kopf of ["kalle", "tank", "flummi"]) {
    const { st } = neu(kopf), wand = d > 0 ? C.W : 0; Object.assign(st.b, { x: wand - d * 30, y: C.G - st.b.r, vx: 0, vy: 0 }); st.p[0].x = wand - d * 170;
    let f = 0; while (f < 600 && Math.abs(st.b.x - wand) < 250) P.tick(st, [fn(f++, d), {}]);
    assert.ok(f < 150, `${art}, ${d > 0 ? "rechts" : "links"}, ${kopf}: ${(f / 60).toFixed(1)} s`);
  }
});
test("Der Hüpfer selbst weckt niemanden: ohne eigene Berührung zählt kein Treffer", () => {
  const m = neu(); triff(m, 4, 1); assert.equal(m.z.offen, 0);
  const { st, z } = neu(); st.p[0].x = 60; Object.assign(st.b, { x: 500, y: C.G - st.b.r, vx: 0 }); for (let f = 0; f < 60 * 44; f++) P.tick(st, [{}, {}]);
  assert.ok(z.punkte <= 400, `${z.punkte} Punkte ohne Zutun`);
});
