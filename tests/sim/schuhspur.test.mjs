// Laufspur der Schuhe: Fußpunkte nur beim Laufen am Boden, begrenzt, ohne Strich nach einem Sprung der Figur
import { test } from "node:test";
import assert from "node:assert/strict";
import { SPUR, schuhSpur, schuhSpurLeer } from "../../js/ui/render/schuh-spur.js";

const figur = o => ({ i: 0, ch: "kalle", x: 0, y: 586, vx: 400, dir: 1, onG: true, slide: 0, sc: 1, bigT: 0, miniT: 0, ...o });
const laufe = (p, n, t0 = 0, hz = 60) => { let pts = []; for (let k = 0; k < n; k++) { p.x += p.vx / hz; pts = schuhSpur(p, t0 + k / hz); } return pts; };

test("Spur beim Laufen: neueste zuerst, höchstens SPUR alt, bei 120 Hz nicht dichter", () => {
  schuhSpurLeer(); const a = laufe(figur(), 200);
  assert.ok(a.length > 25 && a.length <= 35, String(a.length)); assert.ok(a.every((q, i) => q.age <= SPUR + 0.02 && (!i || q.age > a[i - 1].age)));
  schuhSpurLeer(); assert.ok(laufe(figur(), 400, 0, 120).length <= 35);
});
test("keine Spur im Stand, in der Luft und nach einem Sprung der Figur quer übers Feld", () => {
  for (const o of [{ vx: 0 }, { onG: false }]) { schuhSpurLeer(); assert.equal(laufe(figur(o), 60).length, 0); }
  schuhSpurLeer(); const p = figur(); laufe(p, 40); p.x += 900; assert.equal(schuhSpur(p, 1).length, 1);
});
test("zu zweit: jeder zählt für sich, so sieht der Rechte dieselben Muster (id % 4) wie der Linke", () => {
  schuhSpurLeer(); const a = figur(), b = figur({ i: 1, x: 900 }), reste = [new Set(), new Set()];
  for (let k = 0; k < 60; k++) for (const p of [a, b]) { p.x += p.vx / 60; for (const q of schuhSpur(p, k / 60)) reste[p.i].add(q.id % 4); }
  assert.deepEqual(reste.map(r => r.size), [4, 4]);
});
test("steht das Spiel (Pause), kommt nichts dazu und die Spur klingt aus; danach geht sie weiter", () => {
  schuhSpurLeer(); const p = figur(), vorher = laufe(p, 40); let pts = vorher;
  for (let k = 0; k < 10; k++) pts = schuhSpur(p, 40 / 60 + k / 60);
  assert.equal(pts[0].id, vorher[0].id); assert.ok(pts.length < vorher.length);
  for (let k = 10; k < 50; k++) pts = schuhSpur(p, 40 / 60 + k / 60);
  assert.equal(pts.length, 0); assert.ok(laufe(p, 20, 2).length > 15);
});
