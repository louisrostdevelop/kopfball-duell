// Gewitterschaf: Vorwarnung, Funke, Ausweichen, Ball und Anstoß
import { test } from "node:test";
import assert from "node:assert/strict";

const P = await import("../../../core/physics.js"), M = await import("../../../core/modi.js"), { W, G } = await import("../../../content/config.js");
const DT = 1 / 120, NIX = [{}, {}];
/** Spiel im Lauf, der Funke startet nach der Vorwarnung; Ball aus dem Weg */
function spiel(x0 = 500, x1 = 1200) {
  const st = P.newMatch({ ...M.modusSpiel("gewitterschaf"), chars: ["yuki", "bolt"], seed: 3 });
  st.ph = "play"; st.p[0].x = x0; st.p[1].x = x1; st.pus = false; st.ix.arena.n = 0; weg(st); return st;
}
const weg = st => Object.assign(st.b, { x: W / 2, y: 0, vx: 0, vy: 0 });
/** Bis zur Bedingung rechnen; tasten(st) liefert die Eingaben */
function bis(st, fertig, tasten = () => NIX, ball = weg) { const ev = []; let n = 0; for (; !fertig(st, ev) && n < 2000; n++) { ball(st); P.step(st, DT, tasten(st)); ev.push(...st.ev.splice(0).filter(e => e.t === "modus").map(e => ({ ...e, n }))); } assert.ok(n < 2000, "tritt ein"); return ev; }
const k = (ev, name) => ev.filter(e => e.k === "gewitterschaf-" + name), z = st => st.ix.arena;

test("Vorwarnung: drei Stufen in gleichem Abstand, Bolt bleibt am Boden und steht ab der zweiten; schießen darf er", () => {
  const st = spiel(), alles = { l: true, j: true, d: true, k: true, s: false }; let schwung = false;
  bis(st, s => z(s).ph === 1); const y = st.p[1].y; let x = null;
  const ev = bis(st, s => { schwung ||= s.p[1].lgS > 0; if (z(s).ph === 1) { assert.ok(s.p[1].y === y && !s.p[1].slide); if (z(s).n > 60) { x ??= s.p[1].x; assert.ok(Math.abs(s.p[1].x - x) < 8); } } return z(s).ph === 2; }, () => [{}, alles]);
  assert.deepEqual(k(ev, "puff").map(e => e.v), [2, 3]); assert.equal(k(ev, "puff")[1].n - k(ev, "puff")[0].n, 42); assert.ok(schwung);
});
test("Funke trifft, wer im Gras steht, genau einmal; wer springt, bleibt heil und Bolt schaut traurig", () => {
  const steht = spiel(), a = bis(steht, s => z(s).ph === 0 && z(s).k === 1);
  assert.equal(k(a, "treffer").length, 1); assert.ok(steht.p[0].stun > 0.4);
  const springt = spiel(), b = bis(springt, s => z(s).ph === 0 && z(s).k === 1, s => [{ j: z(s).ph === 2 && z(s).x - s.p[0].x < 160 }, {}]);
  assert.equal(k(b, "treffer").length, 0); assert.equal(k(b, "daneben").length, 1); assert.equal(springt.p[0].stun, 0); assert.equal(springt.p[1].mood, "sad");
});
test("Funke läuft zum Spieler, auch wenn der hinter Bolt steht; Betäubte bleiben verschont", () => {
  const st = spiel(1500, 700); bis(st, s => z(s).ph === 2); assert.equal(z(st).dir, 1);
  st.p[0].stun = 5; assert.equal(k(bis(st, s => z(s).ph === 0), "treffer").length, 0);
});
test("Wer Bolt beim Aufladen betäubt, löscht den Funken", () => {
  const st = spiel(); bis(st, s => z(s).ph === 1 && z(s).n > 30); st.p[1].stun = 0.5; P.step(st, DT, NIX); assert.equal(z(st).ph, 0); assert.equal(z(st).k, 0);
});
test("Ein Ball im Gras hüpft einmal, ein Super bleibt unberührt", () => {
  for (const fx of ["", "thunder"]) {
    const st = spiel(300, 1300); st.p[0].stun = 9; bis(st, s => z(s).ph === 2);
    const ev = bis(st, s => z(s).x < 800, () => NIX, s => { if (!z(s).ball) Object.assign(s.b, { x: 900, y: G - 24, vx: 0, vy: 0, fx, fxO: 1, fxT: 0 }); });
    assert.equal(k(ev, "hops").length, fx ? 0 : 1); if (!fx) assert.ok(st.b.y < G - 60, "in der Luft");
  }
});
test("Tor und Anstoß löschen den Funken, danach ist mindestens drei Sekunden Ruhe", () => {
  const st = spiel(); bis(st, s => z(s).ph === 2); st.ph = "goal"; st.pt = 0.2; bis(st, s => s.ph === "play"); assert.equal(z(st).ph, 0); assert.ok(z(st).n >= 359);
});
