// Mimik der Köpfe (reine Anzeige): ändert den Spielstand nie, ist nach Schnitten und Korrekturen robust, flackert nicht und hält die Rangfolge ein.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { W } from "../../js/content/config.js";
import { newMatch } from "../../js/core/physics.js";
import { bilder } from "../../js/ui/render/inhalt-bilder.js";
import { drawStyledHead } from "../../js/ui/render/kopf-werkzeug.js";
import { MIENEN, RUHE, grob, werte } from "../../js/ui/render/mienen.js";
import { blinzeln, leereMimik, mimik, pfostenMimik, superMimik } from "../../js/ui/render/mimik.js";

const DT = 1 / 60, match = () => Object.assign(newMatch({ chars: ["kalle", "nala"], arena: "stadion", dur: 90, pus: false }), { ph: "play", el: 5 });
let t;
/** sek Sekunden Anzeige; liefert die Mimik von Spieler i je Bild */
function lauf(st, sek, i = 0, o = {}) { const aus = []; for (let k = 0; k < Math.round(sek / DT); k++) { t += DT; st.el += DT; const m = st.p.map(p => mimik(st, p, t, o)); aus.push(m[i]); } return aus; }
const letzte = l => l[l.length - 1], staerke = (m, n) => Math.max(0, ...m.teile.filter(q => q[0] === n).map(q => q[1]));
beforeEach(() => { leereMimik(); t = 10; });

test("der Spielstand bleibt unberührt", () => {
  const st = match(); mimik(st, st.p[0], t); const vorher = JSON.stringify(st);
  pfostenMimik(1); superMimik(0); for (const p of st.p) mimik(st, p, t + DT);
  assert.equal(JSON.stringify(st), vorher);
});

test("Pfosten: Schütze entsetzt mit Händen am Kopf, Gegner erleichtert, beides klingt ab", () => {
  const st = match(); lauf(st, 0.2); pfostenMimik(1);
  const l = lauf(st, 0.2); assert.equal(letzte(l).mood, "pfosten"); assert.ok(letzte(l).haende.kopf > 0.9);
  assert.equal(mimik(st, st.p[1], t).mood, "erleichtert");
  assert.equal(staerke(letzte(lauf(st, 2)), "pfosten"), 0);
});

test("Super: Schütze kämpferisch, Gegner erschrocken; ein Tor geht vor", () => {
  const st = match(); lauf(st, 0.1); superMimik(1); lauf(st, 0.2);
  assert.equal(mimik(st, st.p[1], t).mood, "kampf"); assert.equal(mimik(st, st.p[0], t).mood, "schreck");
  st.p[0].mood = "happy"; st.p[1].mood = "sad"; const l = lauf(st, 0.3);
  assert.equal(letzte(l).mood, "jubel"); assert.ok(letzte(l).haende.hoch > 0.9); assert.equal(mimik(st, st.p[1], t).mood, "traurig");
  assert.equal(letzte(lauf(st, 2.4)).haende.hoch, 0);
});

test("Wiederholung zeigt die Reaktion an derselben Stelle, vorher nichts", () => {
  const st = match(); lauf(st, 0.5); pfostenMimik(1); lauf(st, 3);
  const alt = { ...st, el: st.el - 3.3 };
  assert.equal(staerke(letzte(lauf(alt, 0.2, 0, { live: false })), "pfosten"), 0);
  assert.equal(letzte(lauf(alt, 0.4, 0, { live: false })).mood, "pfosten");
});

test("Rollback: dieselbe Meldung noch einmal startet nicht neu", () => {
  const st = match(); lauf(st, 0.2); pfostenMimik(1); lauf(st, 0.8); const st2 = match(); Object.assign(st2, { el: st.el - 0.75 });
  lauf(st2, 0.1); pfostenMimik(1); assert.equal(staerke(letzte(lauf(st2, 1.4)), "pfosten"), 0);
});

test("Mitfiebern wächst stufenlos mit der Ballnähe und springt nie", () => {
  const st = match(); Object.assign(st.b, { x: W / 2, vx: 0, y: 400 }); lauf(st, 0.5);
  let vor = 0; for (let k = 0; k < 240; k++) {
    st.b.x = Math.max(60, W / 2 - k * 4 + (k % 2 ? 12 : -12)); const a = staerke(lauf(st, DT)[0], "angst"); assert.ok(Math.abs(a - vor) < 0.1); vor = a;
  }
  assert.ok(vor > 0.5); assert.ok(staerke(mimik(st, st.p[1], t), "gespannt") > 0.5);
});

test("Blinzeln: kurz, unregelmäßig, je Spieler versetzt, nicht während einer starken Reaktion", () => {
  const zeiten = i => { const z = []; let zu = false; for (let q = 0; q < 60; q += DT) { const k = blinzeln(q, i); assert.ok(k >= 0 && k <= 1); if (k > 0.5 && !zu) z.push(q); zu = k > 0.5; } return z; };
  const [a, b] = [zeiten(0), zeiten(1)]; assert.ok(a.length >= 20 && a.length < 45); assert.ok(a.filter(x => b.some(y => Math.abs(x - y) < 0.1)).length < a.length / 3);
  const st = match(); st.p[0].mood = "happy"; lauf(st, 0.3); assert.ok(lauf(st, 8).every(m => m.lid === 0));
});

test("Mienen: jede kennt nur bekannte Werte, eigene Mienen der Köpfe auch, und die Menü-Stimmungen passen", () => {
  const ok = z => Object.keys(z).forEach(k => assert.ok(k in RUHE, k));
  Object.values(MIENEN).forEach(ok);
  for (const [id, { kopf }] of Object.entries(bilder("koepfe"))) for (const [n, z] of Object.entries(kopf.mienen || kopf.face?.mienen || {})) {
    if (n === "regung") Object.keys(z).forEach(m => assert.ok(MIENEN[m], `${id}: ${m}`)); else { assert.ok(n === "ruhe" || MIENEN[n], `${id}: ${n}`); ok(z); }
  }
  assert.equal(werte({ mood: "happy" }).bogen, 1); assert.equal(werte({ blink: true }).oben, 1); assert.equal(grob({ mood: "angry" }), "angry");
});

test("Blick nach oben: das Lid geht mit, Blinzeln und geschlossene Mienen bleiben zu", () => {
  const e = { ruhe: { oben: 0.15 } }; assert.ok(werte({}, e, 0.85).oben < werte({}, e).oben / 2);
  assert.equal(werte({ blink: true }, e, 1).oben, 1); assert.equal(werte({ mood: "erleichtert" }, e, 1).oben, 1);
});

test("Kopf nach altem Vertrag: jede Augen- und Brauenart zeichnet, der Kopf bekommt nur happy, sad, angry und blink", () => {
  let tiefe = 0; const c = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === "getTransform" ? () => ({ a: 1, b: 0 }) : () => { tiefe += k === "save" ? 1 : k === "restore" ? -1 : 0; return { addColorStop() {} }; }) });
  globalThis.Path2D = class { constructor() { return c; } };
  const d = { skin: "#f2c79b", hair: "#2b1a12", acc: "#ff3b30" }, st = match(), gesehen = {}; st.p[0].mood = "happy"; const m = letzte(lauf(st, 0.3));
  for (const eye of ["std", "side", "dot", "socket", "shades", "slim"]) for (const brow of ["std", "heavy", "dots", "flat", "none"]) for (const o of [{}, { blink: true }, { lid: 0.4 }, { mimik: m }, ...Object.keys(MIENEN).map(mood => ({ mood }))]) {
    drawStyledHead(c, d, { face: { eye, brow, lid: 0.3 }, front(...a) { gesehen[o.mood || (o.mimik ? "mimik" : "")] = a[7]; } }, 0, 0, 40, o);
    assert.equal(tiefe, 0);
  }
  assert.equal(gesehen.schreck.mood, "sad"); assert.equal(gesehen.anstrengung.mood, "angry"); assert.equal(gesehen.mimik.mood, "happy"); assert.equal(gesehen.mimik.blink, false); assert.ok(Number.isFinite(gesehen.mimik.look));
});
