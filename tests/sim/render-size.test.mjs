// Fenster ohne Höhe (eingeklappt, Größe noch unbekannt): render() bricht ab, statt endlos Zuschauer zu zeichnen.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newMatch } from "../../js/core/physics.js";

let striche = 0;
const ctx = () => new Proxy({}, {
  get: (o, k) => (k in o ? o[k] : (...a) => {
    if (++striche > 200000) throw new Error("zeichnet endlos");
    if (k === "getTransform") return { a: 1, b: 0 };
    if (k === "measureText") return { width: 10 * String(a[0]).length };
    return k.startsWith?.("create") ? { addColorStop() {} } : undefined;
  }),
});
const leinwand = () => { const c = ctx(); return { width: 0, height: 0, style: {}, getContext: () => c, addEventListener() {} }; };
const fenster = { innerWidth: 844, innerHeight: 0, devicePixelRatio: 1, addEventListener() {} };
globalThis.window = fenster;
globalThis.Path2D = class { constructor() { return ctx(); } };
globalThis.document = {
  createElement: () => Object.assign(leinwand(), { getBoundingClientRect: () => ({ height: 0 }), remove() {} }),
  body: { append() {}, classList: { toggle() {} }, dataset: {} }, documentElement: {},
};
const { initRender, render, resize } = await import("../../js/ui/render/render.js");

test("Höhe 0: nichts wird gezeichnet, mit Höhe wieder alles", () => {
  initRender(leinwand());
  for (const arena of ["stadion", "strand"]) {
    const st = Object.assign(newMatch({ chars: ["kalle", "yuki"], arena, dur: 90, pus: false }), { ph: "play" });
    fenster.innerHeight = 0; resize(); striche = 0; render(st, 1, { dt: 1 / 60, noHud: true });
    assert.equal(striche, 0, arena);
    fenster.innerHeight = 390; resize(); render(st, 1, { dt: 1 / 60, noHud: true });
    assert.ok(striche > 100, arena);
  }
});
