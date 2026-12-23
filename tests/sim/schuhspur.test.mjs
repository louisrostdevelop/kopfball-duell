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
